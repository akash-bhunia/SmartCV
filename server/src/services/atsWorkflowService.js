import mongoose from "mongoose";
import AtsSimulation from "../models/AtsSimulation.js";
import Resume from "../models/Resume.js";
import ResumeVersion from "../models/ResumeVersion.js";
import { AppError } from "../utils/AppError.js";
import { runDeterministicAtsSimulation } from "./atsScoringEngine.js";
import { runGroundedSemanticAnalysis } from "./atsSemanticService.js";
import {
  buildCanonicalSnapshot,
  recordPreUpdateSnapshotIfMeaningful,
  runWithOptionalTransaction,
} from "./resumeVersionService.js";

const MAX_ATS_HISTORY_PER_USER = 5;

const ensureObjectId = (id, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} format`, 400);
  }
};

const ensureAuthenticatedUser = (userId) => {
  if (!userId) {
    throw new AppError("Authentication required", 401);
  }
};

const pruneOldAtsSimulationsForUser = async (userId) => {
  const oldSimulations = await AtsSimulation.find({
    user: userId,
  })
    .sort({ createdAt: -1, _id: -1 })
    .skip(MAX_ATS_HISTORY_PER_USER)
    .select("_id")
    .lean();

  if (oldSimulations.length === 0) {
    return;
  }

  const oldSimulationIds = oldSimulations.map((simulation) => simulation._id);

  await AtsSimulation.deleteMany({
    user: userId,
    _id: { $in: oldSimulationIds },
  });
};

const resolveResumeContext = async ({
  userId,
  resumeId,
  versionId,
  resumeSnapshot,
  resumeText,
}) => {
  let resumeDoc = null;
  let resolvedVersionId = null;

  let effectiveSnapshot =
    resumeSnapshot && typeof resumeSnapshot === "object"
      ? buildCanonicalSnapshot(resumeSnapshot)
      : null;

  if (versionId && !resumeId) {
    throw new AppError(
      "A resume ID is required when using a resume version.",
      400,
    );
  }

  if (resumeId) {
    ensureObjectId(resumeId, "resume ID");

    resumeDoc = await Resume.findOne({
      _id: resumeId,
      user: userId,
    }).lean();

    if (!resumeDoc) {
      throw new AppError("Resume not found", 404);
    }

    if (versionId) {
      ensureObjectId(versionId, "version ID");

      const versionDoc = await ResumeVersion.findOne({
        _id: versionId,
        resume: resumeId,
        user: userId,
      }).lean();

      if (!versionDoc) {
        throw new AppError("Resume version not found", 404);
      }

      resolvedVersionId = versionDoc._id;

      if (!effectiveSnapshot) {
        effectiveSnapshot = buildCanonicalSnapshot(versionDoc.snapshot);
      }
    } else if (!effectiveSnapshot) {
      effectiveSnapshot = buildCanonicalSnapshot(resumeDoc);
    }
  }

  const cleanText = typeof resumeText === "string" ? resumeText.trim() : "";

  if (!effectiveSnapshot && !cleanText) {
    throw new AppError(
      "Provide a resumeId, resumeSnapshot, or resumeText to run an ATS simulation.",
      400,
    );
  }

  return {
    resumeDoc,
    resolvedVersionId,
    effectiveSnapshot,
    cleanText,
  };
};

export const runAtsSimulationForUser = async ({
  userId,
  resumeId = null,
  versionId = null,
  resumeSnapshot = null,
  resumeText = "",
  targetRole = "",
  jobDescription = "",
}) => {
  ensureAuthenticatedUser(userId);

  const { resumeDoc, resolvedVersionId, effectiveSnapshot, cleanText } =
    await resolveResumeContext({
      userId,
      resumeId,
      versionId,
      resumeSnapshot,
      resumeText,
    });

  const effectiveRole =
    String(targetRole || "").trim() ||
    effectiveSnapshot?.targetRole ||
    resumeDoc?.targetRole ||
    "";

  const cleanJd =
    typeof jobDescription === "string" ? jobDescription.trim() : "";

  const deterministicResult = runDeterministicAtsSimulation({
    resumeSnapshot: effectiveSnapshot,
    resumeText: cleanText,
    targetRole: effectiveRole,
    jobDescription: cleanJd,
  });

  const semanticResult = await runGroundedSemanticAnalysis({
    resumeSnapshot: effectiveSnapshot,
    resumeText: cleanText,
    targetRole: effectiveRole,
    jobDescription: cleanJd,
    deterministicResult,
  });

  const simulationDoc = await AtsSimulation.create({
    user: userId,
    resume: resumeDoc ? resumeDoc._id : null,
    resumeVersionId: resolvedVersionId,
    resumeSnapshot: effectiveSnapshot,
    resumeText: cleanText,
    targetRole: deterministicResult.targetRole,
    jobDescription: cleanJd,
    engineVersion: deterministicResult.engineVersion,
    overallAtsScore: deterministicResult.overallAtsScore,
    jdMatchScore: deterministicResult.jdMatchScore,
    hasJobDescription: deterministicResult.hasJobDescription,
    categoryBreakdown: deterministicResult.categoryBreakdown,
    parsingSimulation: deterministicResult.parsingSimulation,
    diagnostics: deterministicResult.diagnostics,
    skillsAnalysis: deterministicResult.skillsAnalysis,
    semanticAnalysis: {
      source: semanticResult.source,
      summary: semanticResult.summary,
      strengths: semanticResult.strengths,
      missingEvidence: semanticResult.missingEvidence,
      confirmedDeficiencies: semanticResult.confirmedDeficiencies,
      notes: semanticResult.notes,
    },
    recommendations: semanticResult.recommendations,
    workflowStatus: "simulated",
  });

  await pruneOldAtsSimulationsForUser(userId);

  return {
    simulation: simulationDoc.toObject(),
    deterministic: deterministicResult,
    semantic: {
      source: semanticResult.source,
      summary: semanticResult.summary,
      strengths: semanticResult.strengths,
      missingEvidence: semanticResult.missingEvidence,
      confirmedDeficiencies: semanticResult.confirmedDeficiencies,
      notes: semanticResult.notes,
    },
    recommendations: simulationDoc.recommendations,
  };
};

export const listAtsSimulationsForUser = async (
  userId,
  { resumeId = null, page = 1, limit = 20 } = {},
) => {
  ensureAuthenticatedUser(userId);

  const filter = { user: userId };

  if (resumeId) {
    ensureObjectId(resumeId, "resume ID");
    filter.resume = resumeId;
  }

  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);

  const safeLimit = Math.min(
    100,
    Math.max(1, Number.parseInt(limit, 10) || 20),
  );

  const skip = (safePage - 1) * safeLimit;

  const [simulations, total] = await Promise.all([
    AtsSimulation.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),

    AtsSimulation.countDocuments(filter),
  ]);

  return {
    simulations,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

export const getAtsSimulationByIdForUser = async (userId, simulationId) => {
  ensureAuthenticatedUser(userId);
  ensureObjectId(simulationId, "simulation ID");

  const sim = await AtsSimulation.findOne({
    _id: simulationId,
    user: userId,
  }).lean();

  if (!sim) {
    throw new AppError("ATS simulation not found", 404);
  }

  return sim;
};

export const updateRecommendationDecisionForUser = async ({
  userId,
  simulationId,
  recommendationId,
  decision,
  proposedValue = undefined,
}) => {
  ensureAuthenticatedUser(userId);
  ensureObjectId(simulationId, "simulation ID");

  if (!["approved", "rejected", "pending"].includes(decision)) {
    throw new AppError("Decision must be approved, rejected, or pending", 400);
  }

  if (typeof recommendationId !== "string" || !recommendationId.trim()) {
    throw new AppError("Invalid recommendation ID", 400);
  }

  const sim = await AtsSimulation.findOne({
    _id: simulationId,
    user: userId,
  });

  if (!sim) {
    throw new AppError("ATS simulation not found", 404);
  }

  if (sim.workflowStatus === "applied") {
    throw new AppError(
      "Recommendations cannot be changed after they have been applied.",
      409,
    );
  }

  const rec = sim.recommendations.find(
    (item) => item.recommendationId === recommendationId,
  );

  if (!rec) {
    throw new AppError("Recommendation not found in this simulation", 404);
  }

  rec.status = decision;
  rec.decidedAt = decision === "pending" ? null : new Date();

  if (proposedValue !== undefined) {
    rec.proposedValue = proposedValue;
  }

  const hasAnyDecision = sim.recommendations.some(
    (item) => item.status !== "pending",
  );

  sim.workflowStatus = hasAnyDecision ? "reviewed" : "simulated";

  await sim.save();

  return sim.toObject();
};

const applyApprovedRecommendationToSnapshot = (snapshot, rec) => {
  const next = buildCanonicalSnapshot(snapshot || {});

  if (!rec || typeof rec !== "object") {
    throw new AppError("Invalid ATS recommendation.", 400);
  }

  if (rec.targetField === "summary" && typeof rec.proposedValue === "string") {
    const proposedSummary = rec.proposedValue.trim();

    if (!proposedSummary || proposedSummary.length > 5000) {
      throw new AppError("Invalid summary recommendation.", 400);
    }

    next.summary = proposedSummary;

    return next;
  }

  if (rec.targetField === "skills.technical") {
    if (
      !Array.isArray(rec.proposedValue) ||
      rec.proposedValue.length === 0 ||
      rec.proposedValue.length > 40
    ) {
      throw new AppError("Invalid technical skills recommendation.", 400);
    }

    const existing = Array.isArray(next.skills?.technical)
      ? next.skills.technical
      : [];

    const merged = [...existing];

    for (const value of rec.proposedValue) {
      if (
        typeof value !== "string" ||
        !value.trim() ||
        value.trim().length > 100
      ) {
        throw new AppError("Invalid skill value in ATS recommendation.", 400);
      }

      const skill = value.trim();

      const alreadyExists = merged.some(
        (item) =>
          typeof item === "string" &&
          item.trim().toLowerCase() === skill.toLowerCase(),
      );

      if (!alreadyExists) {
        merged.push(skill);
      }
    }

    next.skills = {
      technical: merged,
      tools: Array.isArray(next.skills?.tools) ? next.skills.tools : [],
      soft: Array.isArray(next.skills?.soft) ? next.skills.soft : [],
    };

    return next;
  }

  throw new AppError(
    `Unsupported ATS recommendation target: ${String(
      rec.targetField || "unknown",
    )}`,
    400,
  );
};

export const applyApprovedRecommendationsToResume = async ({
  userId,
  simulationId,
  resumeId = null,
}) => {
  ensureAuthenticatedUser(userId);
  ensureObjectId(simulationId, "simulation ID");

  if (resumeId) {
    ensureObjectId(resumeId, "resume ID");
  }

  return runWithOptionalTransaction(async (session) => {
    const sim = await AtsSimulation.findOne({
      _id: simulationId,
      user: userId,
    }).session(session || null);

    if (!sim) {
      throw new AppError("ATS simulation not found", 404);
    }

    if (sim.workflowStatus === "applied" || sim.appliedAt) {
      throw new AppError(
        "These ATS recommendations have already been applied.",
        409,
      );
    }

    // Uploaded-file simulations must never update a saved Resume.
    if (!sim.resume) {
      throw new AppError(
        "This simulation is not linked to a saved resume. Run ATS analysis using a saved resume before applying recommendations.",
        400,
      );
    }

    // A linked simulation can only update its original Resume.
    if (resumeId && String(sim.resume) !== String(resumeId)) {
      throw new AppError(
        "You cannot apply recommendations to a different resume.",
        403,
      );
    }

    const targetResumeId = sim.resume;

    const resumeDoc = await Resume.findOne({
      _id: targetResumeId,
      user: userId,
    }).session(session || null);

    if (!resumeDoc) {
      throw new AppError("Resume not found", 404);
    }

    const approvedRecs = sim.recommendations.filter(
      (recommendation) => recommendation.status === "approved",
    );

    if (approvedRecs.length === 0) {
      throw new AppError(
        "Approve at least one recommendation before applying.",
        400,
      );
    }

    let workingSnapshot = buildCanonicalSnapshot(resumeDoc);

    for (const rec of approvedRecs) {
      workingSnapshot = applyApprovedRecommendationToSnapshot(
        workingSnapshot,
        rec,
      );
    }

    const preUpdateVersion = await recordPreUpdateSnapshotIfMeaningful({
      existingResumeDoc: resumeDoc,
      proposedUpdates: workingSnapshot,
      userId,
      session,
    });

    const updatedResume = await Resume.findOneAndUpdate(
      {
        _id: resumeDoc._id,
        user: userId,
      },
      {
        $set: workingSnapshot,
      },
      {
        new: true,
        runValidators: true,
        ...(session ? { session } : {}),
      },
    );

    if (!updatedResume) {
      throw new AppError("Resume could not be updated. Please try again.", 500);
    }

    sim.workflowStatus = "applied";
    sim.appliedAt = new Date();

    if (preUpdateVersion?._id) {
      sim.appliedResumeVersionId = preUpdateVersion._id;
    }

    await sim.save(session ? { session } : undefined);

    return {
      simulation: sim.toObject(),
      resume: updatedResume,
      approvedCount: approvedRecs.length,
      snapshotVersionCreated: preUpdateVersion?._id || null,
    };
  });
};
