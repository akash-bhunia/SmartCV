import Resume from "../models/Resume.js";
import { AppError } from "../utils/AppError.js";
import {
  validateSummaryPayload,
  validateImproveContentPayload,
  validateBulletsPayload,
  validateSuggestSkillsPayload,
  validateAnalyzeJdPayload,
  validateResumeAnalysisPayload,
  validateCoverLetterPayload,
} from "../validators/aiValidator.js";
import {
  generateSummaryWithGemini,
  improveContentWithGemini,
  generateBulletsWithGemini,
  suggestSkillsWithGemini,
  analyzeJobDescriptionWithGemini,
  analyzeResumeWithGemini,
  generateCoverLetterWithGemini,
} from "../services/geminiService.js";

const assertResumeOwnershipIfProvided = async (userId, resumeId) => {
  if (!resumeId) return;

  if (!userId) {
    throw new AppError("Authentication required", 401);
  }

  const exists = await Resume.exists({
    _id: resumeId,
    user: userId,
  });

  if (!exists) {
    throw new AppError("Resume not found", 404);
  }
};

const buildDatabaseSnapshot = (resume) => {
  const personalInfo = {
    fullName: resume.personalInfo?.fullName || "",
    email: resume.personalInfo?.email || "",
    phone: resume.personalInfo?.phone || "",
    location: resume.personalInfo?.location || "",
    headline: resume.personalInfo?.headline || "",
    website: resume.personalInfo?.website || "",
    linkedin: resume.personalInfo?.linkedin || "",
    github: resume.personalInfo?.github || "",
  };

  return {
    title: resume.title || "",
    targetRole: resume.targetRole || "",
    headline: resume.personalInfo?.headline || "",
    summary: resume.summary || "",
    personalInfo,
    education: resume.education || [],
    skills: resume.skills || {
      technical: [],
      tools: [],
      soft: [],
    },
    workExperience: resume.workExperience || [],
    projects: resume.projects || [],
    certifications: resume.certifications || [],
    achievements: resume.achievements || [],
    languages: resume.languages || [],
    customSections: resume.customSections || [],
    sectionOrder: resume.sectionOrder || [],
  };
};

const mergeResumeSnapshot = (databaseSnapshot, overrideSnapshot) => {
  if (!overrideSnapshot) return databaseSnapshot;

  return {
    ...databaseSnapshot,
    ...overrideSnapshot,
    headline:
      overrideSnapshot.headline ||
      overrideSnapshot.personalInfo?.headline ||
      databaseSnapshot.headline,
    personalInfo: {
      ...databaseSnapshot.personalInfo,
      ...(overrideSnapshot.personalInfo || {}),
    },
    skills: {
      ...databaseSnapshot.skills,
      ...(overrideSnapshot.skills || {}),
    },
  };
};

export const generateSummary = async (req, res, next) => {
  try {
    const clean = validateSummaryPayload(req.body);
    await assertResumeOwnershipIfProvided(req.user?._id, clean.resumeId);
    const result = await generateSummaryWithGemini(clean);

    res.status(200).json({
      success: true,
      data: {
        summary: result.summary,
        beforeSummary: result.beforeSummary,
        addressedKeywords: result.addressedKeywords,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const improveContent = async (req, res, next) => {
  try {
    const clean = validateImproveContentPayload(req.body);
    await assertResumeOwnershipIfProvided(req.user?._id, clean.resumeId);
    const result = await improveContentWithGemini(clean);

    res.status(200).json({
      success: true,
      data: {
        improvedContent: result.improvedContent,
        beforeContent: result.beforeContent,
        changesSummary: result.changesSummary,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const generateExperienceBullets = async (req, res, next) => {
  try {
    const clean = validateBulletsPayload(req.body, "experience");
    await assertResumeOwnershipIfProvided(req.user?._id, clean.resumeId);
    const result = await generateBulletsWithGemini(clean, "experience");

    res.status(200).json({
      success: true,
      data: {
        bullets: result.bullets,
        beforeBullets: result.beforeBullets,
        targetedKeywords: result.targetedKeywords,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const generateProjectBullets = async (req, res, next) => {
  try {
    const clean = validateBulletsPayload(req.body, "project");
    await assertResumeOwnershipIfProvided(req.user?._id, clean.resumeId);
    const result = await generateBulletsWithGemini(clean, "project");

    res.status(200).json({
      success: true,
      data: {
        bullets: result.bullets,
        beforeBullets: result.beforeBullets,
        targetedKeywords: result.targetedKeywords,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const suggestSkills = async (req, res, next) => {
  try {
    const clean = validateSuggestSkillsPayload(req.body);
    await assertResumeOwnershipIfProvided(req.user?._id, clean.resumeId);
    const result = await suggestSkillsWithGemini(clean);

    res.status(200).json({
      success: true,
      data: {
        suggestions: result.suggestions,
        skillGap: result.skillGap,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const analyzeJobDescription = async (req, res, next) => {
  try {
    const clean = validateAnalyzeJdPayload(req.body);
    let resumeSnapshot = clean.resumeSnapshot;
    const resumeText = clean.resumeText;

    if (clean.resumeId) {
      if (!req.user?._id) {
        throw new AppError("Authentication required", 401);
      }

      const resume = await Resume.findOne({
        _id: clean.resumeId,
        user: req.user._id,
      }).lean();

      if (!resume) {
        throw new AppError("Resume not found", 404);
      }

      const databaseSnapshot = buildDatabaseSnapshot(resume);
      resumeSnapshot = mergeResumeSnapshot(databaseSnapshot, resumeSnapshot);
    }

    const analysis = await analyzeJobDescriptionWithGemini({
      ...clean,
      resumeSnapshot,
      resumeText,
    });

    res.status(200).json({
      success: true,
      data: { analysis },
    });
  } catch (error) {
    next(error);
  }
};

export const analyzeResume = async (req, res, next) => {
  try {
    const clean = validateResumeAnalysisPayload(req.body);
    let resumeSnapshot = clean.resumeSnapshot;
    const resumeText = clean.resumeText;

    if (clean.resumeId) {
      if (!req.user?._id) {
        throw new AppError("Authentication required", 401);
      }

      const resume = await Resume.findOne({
        _id: clean.resumeId,
        user: req.user._id,
      }).lean();

      if (!resume) {
        throw new AppError("Resume not found", 404);
      }

      const databaseSnapshot = buildDatabaseSnapshot(resume);
      resumeSnapshot = mergeResumeSnapshot(databaseSnapshot, resumeSnapshot);
    }

    const analysis = await analyzeResumeWithGemini({
      ...clean,
      resumeSnapshot,
      resumeText,
    });

    res.status(200).json({
      success: true,
      data: { analysis },
    });
  } catch (error) {
    next(error);
  }
};

export const generateCoverLetter = async (req, res, next) => {
  try {
    const clean = validateCoverLetterPayload(req.body);
    let resumeSnapshot = clean.resumeSnapshot;
    const resumeText = clean.resumeText;

    if (clean.resumeId) {
      if (!req.user?._id) {
        throw new AppError("Authentication required", 401);
      }

      const resume = await Resume.findOne({
        _id: clean.resumeId,
        user: req.user._id,
      }).lean();

      if (!resume) {
        throw new AppError("Resume not found", 404);
      }

      const databaseSnapshot = buildDatabaseSnapshot(resume);
      resumeSnapshot = mergeResumeSnapshot(databaseSnapshot, resumeSnapshot);
    }

    const coverLetter = await generateCoverLetterWithGemini({
      ...clean,
      resumeSnapshot,
      resumeText,
    });

    res.status(200).json({
      success: true,
      data: { coverLetter },
    });
  } catch (error) {
    next(error);
  }
};
