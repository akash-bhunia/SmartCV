import crypto from "crypto";
import mongoose from "mongoose";
import Resume from "../models/Resume.js";
import ResumeVersion from "../models/ResumeVersion.js";
import { AppError } from "../utils/AppError.js";

const AUTO_RETENTION_LIMIT = 20;
const PRE_RESTORE_RETENTION_LIMIT = 10;

const SNAPSHOT_FIELDS = [
  "title",
  "targetRole",
  "template",
  "sectionOrder",
  "personalInfo",
  "summary",
  "workExperience",
  "projects",
  "education",
  "skills",
  "certifications",
  "achievements",
  "languages",
  "customSections",
  "isPublic",
];

const ensureValidObjectId = (id, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} format`, 400);
  }
};

const deepClone = (value) => {
  if (value === null || value === undefined) return value;
  return JSON.parse(JSON.stringify(value));
};

const sortKeysDeep = (value) => {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }

  if (value && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        if (value[key] !== undefined) {
          acc[key] = sortKeysDeep(value[key]);
        }
        return acc;
      }, {});
  }

  return value;
};

export const buildCanonicalSnapshot = (sourceDocOrObj = {}) => {
  const plain =
    typeof sourceDocOrObj?.toObject === "function"
      ? sourceDocOrObj.toObject({ depopulate: true })
      : sourceDocOrObj;

  const snapshot = {};

  for (const field of SNAPSHOT_FIELDS) {
    if (plain[field] !== undefined) {
      snapshot[field] = deepClone(plain[field]);
    }
  }

  return snapshot;
};

export const computeSnapshotHash = (snapshot) => {
  const normalized = sortKeysDeep(buildCanonicalSnapshot(snapshot));
  const serialized = JSON.stringify(normalized);

  return crypto.createHash("sha256").update(serialized).digest("hex");
};

// Transaction helper with diagnostic logging
export const runWithOptionalTransaction = async (workFn) => {
  const session = await mongoose.startSession();
  let useTransaction = false;

  const transactionId = new mongoose.Types.ObjectId().toString();

  console.log(`[Transaction ${transactionId}] START`);

  try {
    session.startTransaction();
    useTransaction = true;

    console.log(`[Transaction ${transactionId}] WORK START`);

    const result = await workFn(session);

    console.log(`[Transaction ${transactionId}] COMMIT START`);

    await session.commitTransaction();

    console.log(`[Transaction ${transactionId}] COMMIT SUCCESS`);

    return result;
  } catch (err) {
    console.error(`[Transaction ${transactionId}] FAILED`, {
      message: err?.message,
      code: err?.code,
      codeName: err?.codeName,
      errorLabels: err?.errorLabels,
      transactionState: session.transaction?.state,
    });

    if (useTransaction && session.inTransaction()) {
      await session.abortTransaction().catch((abortError) => {
        console.error(
          `[Transaction ${transactionId}] ABORT FAILED`,
          abortError.message,
        );
      });
    }

    const message = String(err?.message || "");

    const unsupportedTransaction =
      message.includes(
        "Transaction numbers are only allowed on a replica set member or mongos",
      ) || message.includes("not supported for standalone mongod");

    if (useTransaction && unsupportedTransaction) {
      console.warn(
        `[Transaction ${transactionId}] RETRYING WITHOUT TRANSACTION`,
      );

      return await workFn(null);
    }

    throw err;
  } finally {
    await session.endSession().catch((err) => {
      console.error(
        `[Transaction ${transactionId}] SESSION END FAILED`,
        err.message,
      );
    });

    console.log(`[Transaction ${transactionId}] SESSION ENDED`);
  }
};

const getNextVersionNumber = async (resumeId, session = null) => {
  const latest = await ResumeVersion.findOne({ resume: resumeId })
    .sort({ versionNumber: -1 })
    .select("versionNumber")
    .session(session || null)
    .lean();

  return (latest?.versionNumber || 0) + 1;
};

const pruneVersionsBySource = async ({
  resumeId,
  userId,
  source,
  maxKeep,
  session = null,
}) => {
  if (source !== "auto" && source !== "pre_restore") {
    return;
  }

  const docs = await ResumeVersion.find({
    resume: resumeId,
    user: userId,
    source,
    isProtected: { $ne: true },
  })
    .sort({ createdAt: -1, versionNumber: -1, _id: -1 })
    .select("_id")
    .session(session || null)
    .lean();

  if (docs.length <= maxKeep) return;

  const idsToDelete = docs.slice(maxKeep).map((d) => d._id);

  if (idsToDelete.length > 0) {
    await ResumeVersion.deleteMany(
      {
        _id: { $in: idsToDelete },
        resume: resumeId,
        user: userId,
        isProtected: { $ne: true },
      },
      session ? { session } : undefined,
    );
  }
};

const createVersionEntry = async ({
  resumeId,
  userId,
  name,
  notes = "",
  source,
  snapshotInput,
  session = null,
}) => {
  const snapshot = buildCanonicalSnapshot(snapshotInput);
  const snapshotHash = computeSnapshotHash(snapshot);

  const latestAny = await ResumeVersion.findOne({
    resume: resumeId,
    user: userId,
  })
    .sort({ versionNumber: -1 })
    .select("snapshotHash")
    .session(session || null)
    .lean();

  if (
    source !== "initial" &&
    latestAny &&
    latestAny.snapshotHash === snapshotHash
  ) {
    return null;
  }

  const versionNumber = await getNextVersionNumber(resumeId, session);
  const isProtected = source === "initial";

  const [created] = await ResumeVersion.create(
    [
      {
        resume: resumeId,
        user: userId,
        versionNumber,
        name:
          String(name || "")
            .trim()
            .slice(0, 120) || `Version ${versionNumber}`,
        notes: String(notes || "")
          .trim()
          .slice(0, 500),
        source,
        isProtected,
        snapshotHash,
        snapshot,
      },
    ],
    session ? { session } : undefined,
  );

  if (source === "auto") {
    await pruneVersionsBySource({
      resumeId,
      userId,
      source: "auto",
      maxKeep: AUTO_RETENTION_LIMIT,
      session,
    });
  } else if (source === "pre_restore") {
    await pruneVersionsBySource({
      resumeId,
      userId,
      source: "pre_restore",
      maxKeep: PRE_RESTORE_RETENTION_LIMIT,
      session,
    });
  }

  return created;
};

export const createInitialVersionForResume = async (
  resumeDoc,
  userId,
  session = null,
) => {
  return createVersionEntry({
    resumeId: resumeDoc._id,
    userId,
    name: "Original Resume",
    notes: "Initial snapshot created when resume was initialized.",
    source: "initial",
    snapshotInput: resumeDoc,
    session,
  });
};

export const recordPreUpdateSnapshotIfMeaningful = async ({
  existingResumeDoc,
  proposedUpdates = {},
  userId,
  session = null,
}) => {
  const currentSnapshot = buildCanonicalSnapshot(existingResumeDoc);
  const currentHash = computeSnapshotHash(currentSnapshot);

  const nextSnapshot = buildCanonicalSnapshot({
    ...currentSnapshot,
    ...proposedUpdates,
  });

  const nextHash = computeSnapshotHash(nextSnapshot);

  if (currentHash === nextHash) {
    return null;
  }

  const label = existingResumeDoc.title
    ? `Before Update - ${existingResumeDoc.title}`
    : "Previous Update";

  return createVersionEntry({
    resumeId: existingResumeDoc._id,
    userId,
    name: label.slice(0, 120),
    notes: "Automatic snapshot before saving changes.",
    source: "auto",
    snapshotInput: currentSnapshot,
    session,
  });
};

export const createNamedVersionForUser = async ({
  userId,
  resumeId,
  name,
  notes = "",
}) => {
  ensureValidObjectId(resumeId, "resume ID");

  return runWithOptionalTransaction(async (session) => {
    const resume = await Resume.findOne({
      _id: resumeId,
      user: userId,
    }).session(session || null);

    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    const currentSnapshot = buildCanonicalSnapshot(resume);
    const currentHash = computeSnapshotHash(currentSnapshot);

    const latestVersion = await ResumeVersion.findOne({
      resume: resumeId,
      user: userId,
    })
      .sort({ versionNumber: -1 })
      .session(session || null)
      .lean();

    if (latestVersion && latestVersion.snapshotHash === currentHash) {
      throw new AppError(
        "No content changes detected since the latest snapshot. Edit the resume before saving a new copy.",
        409,
      );
    }

    const created = await createVersionEntry({
      resumeId: resume._id,
      userId,
      name: String(name || "").trim(),
      notes: String(notes || "").trim(),
      source: "manual",
      snapshotInput: currentSnapshot,
      session,
    });

    if (!created) {
      throw new AppError("Duplicate snapshot skipped", 409);
    }

    return created;
  });
};

export const listVersionsForUser = async (
  userId,
  resumeId,
  { page = 1, limit = 20 } = {},
) => {
  ensureValidObjectId(resumeId, "resume ID");

  const resume = await Resume.findOne({ _id: resumeId, user: userId })
    .select("_id title")
    .lean();

  if (!resume) {
    throw new AppError("Resume not found", 404);
  }

  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);

  const safeLimit = Math.min(
    100,
    Math.max(1, Number.parseInt(limit, 10) || 20),
  );

  const skip = (safePage - 1) * safeLimit;

  const [versions, total, latest] = await Promise.all([
    ResumeVersion.find({ resume: resumeId, user: userId })
      .sort({ versionNumber: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),

    ResumeVersion.countDocuments({ resume: resumeId, user: userId }),

    ResumeVersion.findOne({ resume: resumeId, user: userId })
      .sort({ versionNumber: -1 })
      .select("_id")
      .lean(),
  ]);

  return {
    versions,
    latestVersionId: latest?._id ?? null,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

export const getVersionByIdForUser = async (userId, resumeId, versionId) => {
  ensureValidObjectId(resumeId, "resume ID");
  ensureValidObjectId(versionId, "version ID");

  const version = await ResumeVersion.findOne({
    _id: versionId,
    resume: resumeId,
    user: userId,
  }).lean();

  if (!version) {
    throw new AppError("Resume version not found", 404);
  }

  return version;
};

export const renameResumeVersionForUser = async ({
  userId,
  resumeId,
  versionId,
  name,
  notes,
}) => {
  ensureValidObjectId(resumeId, "resume ID");
  ensureValidObjectId(versionId, "version ID");

  const version = await ResumeVersion.findOne({
    _id: versionId,
    resume: resumeId,
    user: userId,
  });

  if (!version) {
    throw new AppError("Resume version not found", 404);
  }

  if (version.isProtected || version.source === "initial") {
    throw new AppError(
      "Original Resume is protected and cannot be renamed.",
      403,
    );
  }

  if (typeof name === "string" && name.trim()) {
    version.name = name.trim().slice(0, 120);
  }

  if (typeof notes === "string") {
    version.notes = notes.trim().slice(0, 500);
  }

  await version.save();

  return version.toObject();
};

export const deleteResumeVersionForUser = async ({
  userId,
  resumeId,
  versionId,
}) => {
  ensureValidObjectId(resumeId, "resume ID");
  ensureValidObjectId(versionId, "version ID");

  return runWithOptionalTransaction(async (session) => {
    const version = await ResumeVersion.findOne({
      _id: versionId,
      resume: resumeId,
      user: userId,
    }).session(session || null);

    if (!version) {
      const remaining = await ResumeVersion.find({
        resume: resumeId,
        user: userId,
      })
        .sort({ versionNumber: -1 })
        .lean();

      return {
        deletedVersionId: versionId,
        alreadyDeleted: true,
        versions: remaining,
      };
    }

    if (version.isProtected || version.source === "initial") {
      throw new AppError(
        "Original Resume is protected and cannot be deleted.",
        403,
      );
    }

    await ResumeVersion.deleteOne(
      { _id: versionId, resume: resumeId, user: userId },
      session ? { session } : undefined,
    );

    const remaining = await ResumeVersion.find({
      resume: resumeId,
      user: userId,
    })
      .sort({ versionNumber: -1 })
      .lean();

    return {
      deletedVersionId: versionId,
      versions: remaining,
    };
  });
};

const normalizeArrayForDiff = (arr) => (Array.isArray(arr) ? arr : []);

const diffScalarOrArraySection = (beforeVal, afterVal) => {
  const bStr = JSON.stringify(sortKeysDeep(beforeVal ?? null));
  const aStr = JSON.stringify(sortKeysDeep(afterVal ?? null));

  if (bStr === aStr) {
    return { status: "unchanged" };
  }

  return {
    status: "modified",
    before: beforeVal,
    after: afterVal,
  };
};

const diffListByKey = (beforeList = [], afterList = [], labelResolver) => {
  const bArr = normalizeArrayForDiff(beforeList);
  const aArr = normalizeArrayForDiff(afterList);

  const bMap = new Map();
  const aMap = new Map();

  bArr.forEach((item, idx) => {
    const key = `${labelResolver(item, idx)}::${idx}`;
    bMap.set(key, item);
  });

  aArr.forEach((item, idx) => {
    const key = `${labelResolver(item, idx)}::${idx}`;
    aMap.set(key, item);
  });

  const added = [];
  const removed = [];
  const modified = [];

  const maxLen = Math.max(bArr.length, aArr.length);

  for (let i = 0; i < maxLen; i += 1) {
    const bItem = bArr[i];
    const aItem = aArr[i];

    if (bItem === undefined && aItem !== undefined) {
      added.push(aItem);
    } else if (aItem === undefined && bItem !== undefined) {
      removed.push(bItem);
    } else {
      const bHash = JSON.stringify(sortKeysDeep(bItem));
      const aHash = JSON.stringify(sortKeysDeep(aItem));

      if (bHash !== aHash) {
        modified.push({ before: bItem, after: aItem });
      }
    }
  }

  let status = "unchanged";

  if (added.length > 0 || removed.length > 0 || modified.length > 0) {
    if (bArr.length === 0 && aArr.length > 0) {
      status = "added";
    } else if (aArr.length === 0 && bArr.length > 0) {
      status = "removed";
    } else {
      status = "modified";
    }
  }

  return { status, added, removed, modified };
};

export const compareVersionsForUser = async (
  userId,
  resumeId,
  fromVersionId,
  toVersionId,
) => {
  ensureValidObjectId(resumeId, "resume ID");
  ensureValidObjectId(fromVersionId, "base version ID");
  ensureValidObjectId(toVersionId, "target version ID");

  if (fromVersionId === toVersionId) {
    throw new AppError("Please choose two different versions to compare", 400);
  }

  const [fromVer, toVer] = await Promise.all([
    ResumeVersion.findOne({
      _id: fromVersionId,
      resume: resumeId,
      user: userId,
    }).lean(),

    ResumeVersion.findOne({
      _id: toVersionId,
      resume: resumeId,
      user: userId,
    }).lean(),
  ]);

  if (!fromVer || !toVer) {
    throw new AppError("One or both versions were not found", 404);
  }

  const bSnap = buildCanonicalSnapshot(fromVer.snapshot);
  const aSnap = buildCanonicalSnapshot(toVer.snapshot);

  const personalChanges = {};
  const bPersonal = bSnap.personalInfo || {};
  const aPersonal = aSnap.personalInfo || {};

  const personalKeys = new Set([
    ...Object.keys(bPersonal),
    ...Object.keys(aPersonal),
  ]);

  for (const k of personalKeys) {
    if (String(bPersonal[k] ?? "") !== String(aPersonal[k] ?? "")) {
      personalChanges[k] = {
        before: bPersonal[k] ?? "",
        after: aPersonal[k] ?? "",
      };
    }
  }

  const skillGroups = {};
  const bSkills = bSnap.skills || {};
  const aSkills = aSnap.skills || {};

  for (const group of ["technical", "tools", "soft"]) {
    const bSet = new Set(Array.isArray(bSkills[group]) ? bSkills[group] : []);

    const aSet = new Set(Array.isArray(aSkills[group]) ? aSkills[group] : []);

    const added = [...aSet].filter((x) => !bSet.has(x));
    const removed = [...bSet].filter((x) => !aSet.has(x));

    skillGroups[group] = { added, removed };
  }

  const hasSkillChange = Object.values(skillGroups).some(
    (g) => g.added.length > 0 || g.removed.length > 0,
  );

  const metaChanges = {};

  for (const metaField of ["title", "targetRole", "template", "isPublic"]) {
    if (
      JSON.stringify(bSnap[metaField] ?? null) !==
      JSON.stringify(aSnap[metaField] ?? null)
    ) {
      metaChanges[metaField] = {
        before: bSnap[metaField],
        after: aSnap[metaField],
      };
    }
  }

  if (
    JSON.stringify(bSnap.sectionOrder || []) !==
    JSON.stringify(aSnap.sectionOrder || [])
  ) {
    metaChanges.sectionOrder = {
      before: bSnap.sectionOrder || [],
      after: aSnap.sectionOrder || [],
    };
  }

  const sections = {
    personalInfo: {
      status:
        Object.keys(personalChanges).length > 0 ? "modified" : "unchanged",
      changes: personalChanges,
    },

    summary: diffScalarOrArraySection(bSnap.summary || "", aSnap.summary || ""),

    skills: {
      status: hasSkillChange ? "modified" : "unchanged",
      groups: skillGroups,
    },

    workExperience: diffListByKey(
      bSnap.workExperience,
      aSnap.workExperience,
      (item, i) => item?.company || item?.role || `exp-${i}`,
    ),

    projects: diffListByKey(
      bSnap.projects,
      aSnap.projects,
      (item, i) => item?.name || `proj-${i}`,
    ),

    education: diffListByKey(
      bSnap.education,
      aSnap.education,
      (item, i) => item?.institution || item?.degree || `edu-${i}`,
    ),

    certifications: diffListByKey(
      bSnap.certifications,
      aSnap.certifications,
      (item, i) => item?.title || `cert-${i}`,
    ),

    achievements: diffListByKey(
      bSnap.achievements,
      aSnap.achievements,
      (item, i) => String(item || `ach-${i}`),
    ),

    languages: diffListByKey(
      bSnap.languages,
      aSnap.languages,
      (item, i) => item?.language || `lang-${i}`,
    ),

    customSections: diffListByKey(
      bSnap.customSections,
      aSnap.customSections,
      (item, i) => item?.title || item?.id || `custom-${i}`,
    ),

    metadataAndLinks: {
      status: Object.keys(metaChanges).length > 0 ? "modified" : "unchanged",
      changes: metaChanges,
    },
  };

  const changedSections = Object.entries(sections)
    .filter(([, diff]) => diff.status !== "unchanged")
    .map(([key]) => key);

  return {
    from: {
      _id: fromVer._id,
      versionNumber: fromVer.versionNumber,
      name: fromVer.name,
      source: fromVer.source,
      createdAt: fromVer.createdAt,
    },

    to: {
      _id: toVer._id,
      versionNumber: toVer.versionNumber,
      name: toVer.name,
      source: toVer.source,
      createdAt: toVer.createdAt,
    },

    changedSections,
    sections,
  };
};

export const restoreVersionForUser = async (userId, resumeId, versionId) => {
  ensureValidObjectId(resumeId, "resume ID");
  ensureValidObjectId(versionId, "version ID");

  return runWithOptionalTransaction(async (session) => {
    const [resume, targetVersion] = await Promise.all([
      Resume.findOne({ _id: resumeId, user: userId }).session(session || null),

      ResumeVersion.findOne({
        _id: versionId,
        resume: resumeId,
        user: userId,
      }).session(session || null),
    ]);

    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    if (!targetVersion) {
      throw new AppError("Target version not found", 404);
    }

    const currentSnapshot = buildCanonicalSnapshot(resume);
    const currentHash = computeSnapshotHash(currentSnapshot);

    const targetSnapshot = buildCanonicalSnapshot(targetVersion.snapshot);
    const targetHash = computeSnapshotHash(targetSnapshot);

    if (currentHash !== targetHash) {
      await createVersionEntry({
        resumeId: resume._id,
        userId,
        name: `Before Restore - ${resume.title || "Resume"}`.slice(0, 120),
        notes: `Automatic recovery snapshot before restoring v${targetVersion.versionNumber} (${targetVersion.name}).`,
        source: "pre_restore",
        snapshotInput: currentSnapshot,
        session,
      });
    }

    const restoreFields = {};

    for (const field of SNAPSHOT_FIELDS) {
      if (targetSnapshot[field] !== undefined) {
        restoreFields[field] = deepClone(targetSnapshot[field]);
      }
    }

    const updatedResume = await Resume.findOneAndUpdate(
      { _id: resumeId, user: userId },
      { $set: restoreFields },
      {
        new: true,
        runValidators: true,
        ...(session ? { session } : {}),
      },
    );

    const updatedVersions = await ResumeVersion.find({
      resume: resumeId,
      user: userId,
    })
      .sort({ versionNumber: -1 })
      .lean();

    return {
      resume: updatedResume,
      restoredVersion: targetVersion.toObject(),
      versions: updatedVersions,
    };
  });
};

export const deleteVersionsForResume = async (
  userId,
  resumeId,
  session = null,
) => {
  ensureValidObjectId(resumeId, "resume ID");

  await ResumeVersion.deleteMany(
    { resume: resumeId, user: userId },
    session ? { session } : undefined,
  );
};
