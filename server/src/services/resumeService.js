import mongoose from "mongoose";
import Resume from "../models/Resume.js";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import {
  runWithOptionalTransaction,
  createInitialVersionForResume,
  recordPreUpdateSnapshotIfMeaningful,
  deleteVersionsForResume,
} from "./resumeVersionService.js";

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid resume ID format", 400);
  }
};

export const createResumeForUser = async (userId, payload) => {
  const user = await User.findById(userId).select(
    "name email phone location headline bio linkedin github portfolio preferences",
  );

  const prefs = user?.preferences || {};
  const shouldAutoFill = prefs.autoFillProfile === true;

  const resolvedTemplate =
    payload.template || prefs.defaultTemplate || "Modern Professional";

  const hasExplicitRole =
    typeof payload.targetRole === "string" &&
    payload.targetRole.trim().length > 0 &&
    payload.targetRole.trim() !== "Software Developer";

  const resolvedTargetRole = hasExplicitRole
    ? payload.targetRole.trim()
    : prefs.defaultTargetRole?.trim() ||
      payload.targetRole?.trim() ||
      "Software Developer";

  const resumeData = {
    user: userId,
    title: payload.title,
    targetRole: resolvedTargetRole,
    template: resolvedTemplate,
    personalInfo:
      shouldAutoFill && user
        ? {
            fullName: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            location: user.location || "",
            headline: user.headline || resolvedTargetRole || "",
            website: user.portfolio || "",
            linkedin: user.linkedin || "",
            github: user.github || "",
          }
        : {
            fullName: "",
            email: "",
            phone: "",
            location: "",
            headline: "",
            website: "",
            linkedin: "",
            github: "",
          },
    summary: shouldAutoFill && user?.bio ? user.bio : "",
  };

  let createdResumeId = null;

  try {
    return await runWithOptionalTransaction(async (session) => {
      const [created] = await Resume.create(
        [resumeData],
        session ? { session } : undefined,
      );
      createdResumeId = created._id;

      await createInitialVersionForResume(created, userId, session);
      return created;
    });
  } catch (err) {
    if (createdResumeId) {
      await Resume.deleteOne({ _id: createdResumeId, user: userId }).catch(
        () => {},
      );
    }
    throw err;
  }
};

export const listUserResumes = async (userId, search = "") => {
  const query = { user: userId };

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [{ title: regex }, { targetRole: regex }, { template: regex }];
  }

  return Resume.find(query)
    .select("title targetRole template createdAt updatedAt isPublic shareSlug")
    .sort({ updatedAt: -1 });
};

export const getResumeByIdForUser = async (userId, resumeId) => {
  ensureValidObjectId(resumeId);
  const resume = await Resume.findOne({ _id: resumeId, user: userId });
  if (!resume) {
    throw new AppError("Resume not found", 404);
  }
  return resume;
};

export const updateResumeByIdForUser = async (userId, resumeId, updates) => {
  ensureValidObjectId(resumeId);

  return await runWithOptionalTransaction(async (session) => {
    const existingResume = await Resume.findOne({
      _id: resumeId,
      user: userId,
    }).session(session || null);

    if (!existingResume) {
      throw new AppError("Resume not found", 404);
    }

    await recordPreUpdateSnapshotIfMeaningful({
      existingResumeDoc: existingResume,
      proposedUpdates: updates,
      userId,
      session,
    });

    const updatedResume = await Resume.findOneAndUpdate(
      { _id: resumeId, user: userId },
      { $set: updates },
      {
        new: true,
        runValidators: true,
        ...(session ? { session } : {}),
      },
    );

    if (!updatedResume) {
      throw new AppError("Resume not found", 404);
    }

    return updatedResume;
  });
};

export const duplicateResumeForUser = async (userId, resumeId) => {
  ensureValidObjectId(resumeId);
  const original = await Resume.findOne({ _id: resumeId, user: userId }).lean();
  if (!original) {
    throw new AppError("Resume not found", 404);
  }

  const { _id, createdAt, updatedAt, shareSlug, ...rest } = original;

  let createdCopyId = null;
  try {
    return await runWithOptionalTransaction(async (session) => {
      const [copy] = await Resume.create(
        [
          {
            ...rest,
            user: userId,
            title: `${original.title} (Copy)`.slice(0, 120),
            isPublic: false,
          },
        ],
        session ? { session } : undefined,
      );
      createdCopyId = copy._id;

      await createInitialVersionForResume(copy, userId, session);
      return copy;
    });
  } catch (err) {
    if (createdCopyId) {
      await Resume.deleteOne({ _id: createdCopyId, user: userId }).catch(
        () => {},
      );
    }
    throw err;
  }
};

export const deleteResumeByIdForUser = async (userId, resumeId) => {
  ensureValidObjectId(resumeId);

  const deleted = await runWithOptionalTransaction(async (session) => {
    const doc = await Resume.findOneAndDelete(
      { _id: resumeId, user: userId },
      session ? { session } : undefined,
    );
    if (!doc) {
      throw new AppError("Resume not found", 404);
    }
    await deleteVersionsForResume(userId, resumeId, session);
    return doc;
  });

  return deleted;
};
