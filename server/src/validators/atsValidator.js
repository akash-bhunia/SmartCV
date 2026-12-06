import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

const MAX_TEXT_LENGTH = 4000;
const MAX_JD_LENGTH = 12000;
const MAX_RESUME_TEXT_LENGTH = 16000;
const MAX_STRING_ARRAY_ITEMS = 30;
const MAX_TECH_STACK_ITEMS = 25;
const MAX_CURRENT_SKILLS_ITEMS = 40;
const MAX_EXISTING_BULLETS = 15;

const cleanString = (value, maxLength = MAX_TEXT_LENGTH) => {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
};

const cleanStringArray = (value, maxItems, itemMaxLength = 120) => {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const cleaned = item.trim().slice(0, itemMaxLength);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
};

const cleanOptionalObjectId = (value, label) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (
    typeof value !== "string" ||
    !mongoose.Types.ObjectId.isValid(value.trim())
  ) {
    throw new AppError(`Invalid ${label} format`, 400);
  }
  return value.trim();
};

const requireValidObjectId = (value, label) => {
  if (
    typeof value !== "string" ||
    !mongoose.Types.ObjectId.isValid(value.trim())
  ) {
    throw new AppError(`Invalid ${label} format`, 400);
  }
  return value.trim();
};

const cleanPersonalInfo = (personalInfo) => {
  if (
    !personalInfo ||
    typeof personalInfo !== "object" ||
    Array.isArray(personalInfo)
  ) {
    return {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      headline: "",
      website: "",
      linkedin: "",
      github: "",
    };
  }

  return {
    fullName: cleanString(personalInfo.fullName, 160),
    email: cleanString(personalInfo.email, 160),
    phone: cleanString(personalInfo.phone, 60),
    location: cleanString(personalInfo.location, 160),
    headline: cleanString(personalInfo.headline, 200),
    website: cleanString(personalInfo.website, 300),
    linkedin: cleanString(personalInfo.linkedin, 300),
    github: cleanString(personalInfo.github, 300),
  };
};

const cleanEducation = (education) => {
  if (!Array.isArray(education)) return [];
  return education
    .filter((item) => item && typeof item === "object" && !Array.isArray(item))
    .map((entry) => ({
      institution: cleanString(entry.institution, 200),
      degree: cleanString(entry.degree, 160),
      field: cleanString(entry.field, 160),
      startDate: cleanString(entry.startDate, 60),
      endDate: cleanString(entry.endDate, 60),
      score: cleanString(entry.score, 60),
    }))
    .filter(
      (entry) =>
        entry.institution || entry.degree || entry.field || entry.score,
    )
    .slice(0, 15);
};

const cleanCertifications = (certifications) => {
  if (!Array.isArray(certifications)) return [];
  return certifications
    .filter((item) => item && typeof item === "object" && !Array.isArray(item))
    .map((entry) => ({
      title: cleanString(entry.title, 200),
      issuer: cleanString(entry.issuer, 160),
      date: cleanString(entry.date, 60),
      credentialUrl: cleanString(entry.credentialUrl, 300),
    }))
    .filter((entry) => entry.title || entry.issuer)
    .slice(0, 20);
};

const cleanLanguages = (languages) => {
  if (!Array.isArray(languages)) return [];
  return languages
    .filter((item) => item && typeof item === "object" && !Array.isArray(item))
    .map((entry) => ({
      language: cleanString(entry.language, 100),
      proficiency: cleanString(entry.proficiency, 100),
    }))
    .filter((entry) => entry.language || entry.proficiency)
    .slice(0, 15);
};

const cleanCustomSections = (customSections) => {
  if (!Array.isArray(customSections)) return [];
  return customSections
    .filter((item) => item && typeof item === "object" && !Array.isArray(item))
    .map((entry) => ({
      id: cleanString(entry.id, 100),
      title: cleanString(entry.title, 160),
      items: cleanStringArray(entry.items, MAX_STRING_ARRAY_ITEMS, 400),
    }))
    .filter((entry) => entry.title || entry.items.length > 0)
    .slice(0, 15);
};

const cleanResumeSnapshot = (snapshot) => {
  if (snapshot === undefined || snapshot === null) {
    return null;
  }
  if (typeof snapshot !== "object" || Array.isArray(snapshot)) {
    throw new AppError("Resume snapshot must be an object", 400);
  }

  const skillsObj =
    snapshot.skills &&
    typeof snapshot.skills === "object" &&
    !Array.isArray(snapshot.skills)
      ? snapshot.skills
      : {};

  const workExperience = Array.isArray(snapshot.workExperience)
    ? snapshot.workExperience
        .filter(
          (item) => item && typeof item === "object" && !Array.isArray(item),
        )
        .map((entry) => ({
          company: cleanString(entry.company, 160),
          role: cleanString(entry.role, 160),
          location: cleanString(entry.location, 160),
          startDate: cleanString(entry.startDate, 60),
          endDate: cleanString(entry.endDate, 60),
          current: Boolean(entry.current),
          bullets: cleanStringArray(entry.bullets, MAX_EXISTING_BULLETS, 500),
        }))
        .filter(
          (entry) => entry.company || entry.role || entry.bullets.length > 0,
        )
        .slice(0, 20)
    : [];

  const projects = Array.isArray(snapshot.projects)
    ? snapshot.projects
        .filter(
          (item) => item && typeof item === "object" && !Array.isArray(item),
        )
        .map((entry) => ({
          name: cleanString(entry.name, 160),
          techStack: cleanStringArray(
            entry.techStack,
            MAX_TECH_STACK_ITEMS,
            80,
          ),
          liveUrl: cleanString(entry.liveUrl, 300),
          repoUrl: cleanString(entry.repoUrl, 300),
          bullets: cleanStringArray(entry.bullets, MAX_EXISTING_BULLETS, 500),
        }))
        .filter(
          (entry) =>
            entry.name ||
            entry.techStack.length > 0 ||
            entry.bullets.length > 0,
        )
        .slice(0, 20)
    : [];

  const personalInfo = cleanPersonalInfo(snapshot.personalInfo);
  const education = cleanEducation(snapshot.education);
  const certifications = cleanCertifications(snapshot.certifications);
  const achievements = cleanStringArray(snapshot.achievements, 20, 300);
  const languages = cleanLanguages(snapshot.languages);
  const customSections = cleanCustomSections(snapshot.customSections);
  const sectionOrder = cleanStringArray(snapshot.sectionOrder, 20, 60);

  return {
    title: cleanString(snapshot.title, 120),
    targetRole: cleanString(snapshot.targetRole, 120),
    headline: cleanString(snapshot.headline || personalInfo.headline, 200),
    summary: cleanString(snapshot.summary, MAX_TEXT_LENGTH),
    personalInfo,
    education,
    skills: {
      technical: cleanStringArray(
        skillsObj.technical,
        MAX_CURRENT_SKILLS_ITEMS,
        80,
      ),
      tools: cleanStringArray(skillsObj.tools, MAX_CURRENT_SKILLS_ITEMS, 80),
      soft: cleanStringArray(skillsObj.soft, MAX_CURRENT_SKILLS_ITEMS, 80),
    },
    workExperience,
    projects,
    certifications,
    achievements,
    languages,
    customSections,
    sectionOrder,
  };
};

const hasMeaningfulSnapshot = (snapshot) => {
  if (!snapshot) return false;
  const info = snapshot.personalInfo || {};
  return Boolean(
    snapshot.headline ||
    snapshot.summary ||
    info.fullName ||
    info.email ||
    info.phone ||
    info.location ||
    info.headline ||
    info.website ||
    info.linkedin ||
    info.github ||
    snapshot.skills?.technical?.length ||
    snapshot.skills?.tools?.length ||
    snapshot.skills?.soft?.length ||
    snapshot.workExperience?.some(
      (exp) => exp.role || exp.company || exp.bullets?.length,
    ) ||
    snapshot.projects?.some(
      (proj) => proj.name || proj.techStack?.length || proj.bullets?.length,
    ) ||
    snapshot.education?.length ||
    snapshot.certifications?.length ||
    snapshot.achievements?.length ||
    snapshot.languages?.length ||
    snapshot.customSections?.some((sec) => sec.title || sec.items?.length),
  );
};

export const validateSimulatePayload = (body) => {
  if (
    body?.targetRole !== undefined &&
    body?.targetRole !== null &&
    typeof body.targetRole !== "string"
  ) {
    throw new AppError("Target role must be a string", 400);
  }

  if (
    body?.jobDescription !== undefined &&
    body?.jobDescription !== null &&
    typeof body.jobDescription !== "string"
  ) {
    throw new AppError("Job description must be a string", 400);
  }

  if (
    body?.resumeText !== undefined &&
    body?.resumeText !== null &&
    typeof body.resumeText !== "string"
  ) {
    throw new AppError("Resume text must be a string", 400);
  }

  const resumeId = cleanOptionalObjectId(body?.resumeId, "resume ID");
  const versionId = cleanOptionalObjectId(body?.versionId, "version ID");
  const targetRole = cleanString(body?.targetRole, 120);
  const resumeText = cleanString(body?.resumeText, MAX_RESUME_TEXT_LENGTH);
  const resumeSnapshot = cleanResumeSnapshot(body?.resumeSnapshot);
  const jobDescription = cleanString(body?.jobDescription, MAX_JD_LENGTH);

  if (!resumeId && !resumeText && !hasMeaningfulSnapshot(resumeSnapshot)) {
    throw new AppError(
      "Provide a valid resumeId, resumeSnapshot, or resumeText to run an ATS simulation",
      400,
    );
  }

  return {
    resumeId,
    versionId,
    targetRole,
    resumeText,
    resumeSnapshot,
    jobDescription,
  };
};

export const validateSimulationIdParam = (params) => {
  const simulationId = requireValidObjectId(
    params?.simulationId,
    "simulation ID",
  );
  return { simulationId };
};

export const validateSimulationListQuery = (query) => {
  const resumeId = cleanOptionalObjectId(query?.resumeId, "resume ID");
  const rawPage = Number.parseInt(query?.page, 10);
  const rawLimit = Number.parseInt(query?.limit, 10);

  return {
    resumeId,
    page: Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1,
    limit:
      Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(100, rawLimit) : 20,
  };
};

export const validateRecommendationDecisionPayload = (params, body) => {
  const simulationId = requireValidObjectId(
    params?.simulationId,
    "simulation ID",
  );
  const recommendationId = cleanString(params?.recommendationId, 100);
  if (!recommendationId) {
    throw new AppError("Recommendation ID is required", 400);
  }

  const decision = cleanString(body?.decision, 20).toLowerCase();
  if (!["approved", "rejected", "pending"].includes(decision)) {
    throw new AppError(
      "Decision must be one of: approved, rejected, pending",
      400,
    );
  }

  let proposedValue;
  if (body?.proposedValue !== undefined) {
    if (typeof body.proposedValue === "string") {
      proposedValue = cleanString(body.proposedValue, MAX_TEXT_LENGTH);
    } else if (Array.isArray(body.proposedValue)) {
      proposedValue = cleanStringArray(body.proposedValue, 30, 120);
    } else if (body.proposedValue === null) {
      proposedValue = null;
    } else {
      throw new AppError(
        "proposedValue must be a string, string array, or null",
        400,
      );
    }
  }

  return {
    simulationId,
    recommendationId,
    decision,
    proposedValue,
  };
};

export const validateApplySimulationPayload = (params, body) => {
  const simulationId = requireValidObjectId(
    params?.simulationId,
    "simulation ID",
  );
  const resumeId = cleanOptionalObjectId(body?.resumeId, "resume ID");
  return { simulationId, resumeId };
};
