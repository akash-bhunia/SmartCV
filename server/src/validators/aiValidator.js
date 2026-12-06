import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

const MAX_TEXT_LENGTH = 4000;
const MAX_JD_LENGTH = 12000;
const MAX_RESUME_TEXT_LENGTH = 16000;
const MAX_COVER_LETTER_LENGTH = 12000;
const MAX_STRING_ARRAY_ITEMS = 30;
const MAX_TECH_STACK_ITEMS = 25;
const MAX_CURRENT_SKILLS_ITEMS = 40;
const MAX_EXISTING_BULLETS = 15;
const MAX_FOCUS_AREAS = 8;

const ALLOWED_COVER_LETTER_TONES = new Set([
  "professional",
  "concise",
  "enthusiastic",
  "technical",
]);

const ALLOWED_COVER_LETTER_LENGTHS = new Set(["short", "standard", "detailed"]);

const ALLOWED_COVER_LETTER_ACTIONS = new Set([
  "generate",
  "regenerate",
  "improve",
  "shorten",
  "simplify",
]);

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

const cleanOptionalResumeId = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (
    typeof value !== "string" ||
    !mongoose.Types.ObjectId.isValid(value.trim())
  ) {
    throw new AppError("Invalid resume ID format", 400);
  }
  return value.trim();
};

const cleanOptionalJobDescription = (body) => {
  if (
    !body ||
    body.jobDescription === undefined ||
    body.jobDescription === null
  ) {
    return "";
  }
  if (typeof body.jobDescription !== "string") {
    throw new AppError("Job description must be a string", 400);
  }
  return body.jobDescription.trim().slice(0, MAX_JD_LENGTH);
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

export const validateSummaryPayload = (body) => {
  const resumeId = cleanOptionalResumeId(body?.resumeId);
  const jobDescription = cleanOptionalJobDescription(body);
  const targetRole = cleanString(body?.targetRole, 120) || "Software Developer";
  const rawSkills = Array.isArray(body?.skills)
    ? body.skills
    : body?.currentSkills;
  const skills = cleanStringArray(rawSkills, MAX_STRING_ARRAY_ITEMS, 80);
  const context = cleanString(body?.context, MAX_TEXT_LENGTH);
  const variationSeed = cleanString(body?.variationSeed, 40);

  if (!resumeId && !skills.length && !context && !jobDescription) {
    throw new AppError(
      "Provide a resume ID, skills, context, or job description to generate a summary",
      400,
    );
  }

  return {
    resumeId,
    targetRole,
    skills,
    context,
    jobDescription,
    variationSeed,
  };
};

export const validateImproveContentPayload = (body) => {
  const resumeId = cleanOptionalResumeId(body?.resumeId);
  const jobDescription = cleanOptionalJobDescription(body);
  const content = cleanString(body?.content, MAX_TEXT_LENGTH);
  const targetRole = cleanString(body?.targetRole, 120);
  const variationSeed = cleanString(body?.variationSeed, 40);

  if (!content) {
    throw new AppError("Content is required for AI improvement", 400);
  }

  return {
    resumeId,
    content,
    targetRole,
    jobDescription,
    variationSeed,
  };
};

export const validateBulletsPayload = (body, kind = "experience") => {
  const resumeId = cleanOptionalResumeId(body?.resumeId);
  const jobDescription = cleanOptionalJobDescription(body);
  const title = cleanString(body?.title, 160);
  const organization = cleanString(body?.organization, 160);
  const techStack = cleanStringArray(body?.techStack, MAX_TECH_STACK_ITEMS, 80);
  const notes = cleanString(body?.notes, MAX_TEXT_LENGTH);
  const existingBullets = cleanStringArray(
    body?.existingBullets,
    MAX_EXISTING_BULLETS,
    500,
  );
  const variationSeed = cleanString(body?.variationSeed, 40);

  if (!title && !notes && !existingBullets.length) {
    const label = kind === "project" ? "project" : "experience";
    throw new AppError(
      `Provide a ${label} title, existing bullets, or notes to generate bullet points`,
      400,
    );
  }

  return {
    resumeId,
    title,
    organization,
    techStack,
    notes,
    existingBullets,
    jobDescription,
    variationSeed,
  };
};

export const validateSuggestSkillsPayload = (body) => {
  const resumeId = cleanOptionalResumeId(body?.resumeId);
  const jobDescription = cleanOptionalJobDescription(body);
  const targetRole = cleanString(body?.targetRole, 120) || "Software Developer";
  const rawSkills = Array.isArray(body?.currentSkills)
    ? body.currentSkills
    : body?.skills;
  const currentSkills = cleanStringArray(
    rawSkills,
    MAX_CURRENT_SKILLS_ITEMS,
    80,
  );
  const variationSeed = cleanString(body?.variationSeed, 40);

  if (!resumeId && !currentSkills.length && !jobDescription) {
    throw new AppError(
      "Provide a resume ID, current skills, or job description to suggest skills",
      400,
    );
  }

  return {
    resumeId,
    targetRole,
    currentSkills,
    jobDescription,
    variationSeed,
  };
};

export const validateAnalyzeJdPayload = (body) => {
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

  const resumeId = cleanOptionalResumeId(body?.resumeId);
  const targetRole = cleanString(body?.targetRole, 120);
  const resumeText = cleanString(body?.resumeText, MAX_RESUME_TEXT_LENGTH);
  const resumeSnapshot = cleanResumeSnapshot(body?.resumeSnapshot);
  const jobDescription =
    typeof body?.jobDescription === "string"
      ? body.jobDescription.trim().slice(0, MAX_JD_LENGTH)
      : "";

  if (!jobDescription || jobDescription.length < 20) {
    throw new AppError(
      "Please provide a job description of at least 20 characters",
      400,
    );
  }

  if (!resumeId && !resumeText && !hasMeaningfulSnapshot(resumeSnapshot)) {
    throw new AppError(
      "Resume content or a valid resumeId is required for job description analysis",
      400,
    );
  }

  return {
    resumeId,
    targetRole,
    resumeText,
    resumeSnapshot,
    jobDescription,
  };
};

export const validateResumeAnalysisPayload = (body) => {
  if (
    body?.targetRole !== undefined &&
    body?.targetRole !== null &&
    typeof body.targetRole !== "string"
  ) {
    throw new AppError("Target role must be a string", 400);
  }

  const resumeId = cleanOptionalResumeId(body?.resumeId);
  const targetRole = cleanString(body?.targetRole, 120);
  const resumeText = cleanString(body?.resumeText, MAX_RESUME_TEXT_LENGTH);
  const resumeSnapshot = cleanResumeSnapshot(body?.resumeSnapshot);
  const jobDescription = cleanOptionalJobDescription(body);
  const focusAreas = cleanStringArray(body?.focusAreas, MAX_FOCUS_AREAS, 60);
  const variationSeed = cleanString(body?.variationSeed, 40);

  if (!resumeId && !resumeText && !hasMeaningfulSnapshot(resumeSnapshot)) {
    throw new AppError(
      "Resume content or a valid resumeId is required for resume analysis",
      400,
    );
  }

  return {
    resumeId,
    targetRole,
    resumeText,
    resumeSnapshot,
    jobDescription,
    focusAreas,
    variationSeed,
  };
};

export const validateCoverLetterPayload = (body) => {
  if (
    body?.companyName !== undefined &&
    body?.companyName !== null &&
    typeof body.companyName !== "string"
  ) {
    throw new AppError("Company name must be a string", 400);
  }

  if (
    body?.jobTitle !== undefined &&
    body?.jobTitle !== null &&
    typeof body.jobTitle !== "string"
  ) {
    throw new AppError("Job title must be a string", 400);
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

  if (
    body?.existingLetter !== undefined &&
    body?.existingLetter !== null &&
    typeof body.existingLetter !== "string"
  ) {
    throw new AppError("Existing cover letter must be a string", 400);
  }

  if (
    body?.instruction !== undefined &&
    body?.instruction !== null &&
    typeof body.instruction !== "string"
  ) {
    throw new AppError("Instruction must be a string", 400);
  }

  const resumeId = cleanOptionalResumeId(body?.resumeId);
  const companyName = cleanString(body?.companyName, 160);
  const jobTitle = cleanString(body?.jobTitle, 160);
  const jobDescription =
    typeof body?.jobDescription === "string"
      ? body.jobDescription.trim().slice(0, MAX_JD_LENGTH)
      : "";
  const resumeText = cleanString(body?.resumeText, MAX_RESUME_TEXT_LENGTH);
  const resumeSnapshot = cleanResumeSnapshot(body?.resumeSnapshot);
  const additionalContext = cleanString(
    body?.additionalContext,
    MAX_TEXT_LENGTH,
  );
  const selectedHighlights = cleanStringArray(
    body?.selectedHighlights,
    MAX_STRING_ARRAY_ITEMS,
    200,
  );
  const existingLetter = cleanString(
    body?.existingLetter,
    MAX_COVER_LETTER_LENGTH,
  );
  const instruction = cleanString(body?.instruction, 600);
  const rawTone = cleanString(body?.tone, 40).toLowerCase();
  const rawLength = cleanString(body?.length, 40).toLowerCase();
  const rawAction = cleanString(body?.action, 40).toLowerCase();
  const variationSeed = cleanString(body?.variationSeed, 40);

  if (!companyName) {
    throw new AppError(
      "Company name is required to generate a cover letter",
      400,
    );
  }

  if (!jobTitle) {
    throw new AppError("Job title is required to generate a cover letter", 400);
  }

  if (!jobDescription || jobDescription.length < 20) {
    throw new AppError(
      "Please provide a job description of at least 20 characters",
      400,
    );
  }

  if (!resumeId && !resumeText && !hasMeaningfulSnapshot(resumeSnapshot)) {
    throw new AppError(
      "Resume content or a valid resumeId is required to generate a cover letter",
      400,
    );
  }

  const tone = ALLOWED_COVER_LETTER_TONES.has(rawTone)
    ? rawTone
    : "professional";
  const length = ALLOWED_COVER_LETTER_LENGTHS.has(rawLength)
    ? rawLength
    : "standard";
  const action = ALLOWED_COVER_LETTER_ACTIONS.has(rawAction)
    ? rawAction
    : "generate";

  if (["improve", "shorten", "simplify"].includes(action) && !existingLetter) {
    throw new AppError(
      "An existing cover letter is required for this action",
      400,
    );
  }

  return {
    resumeId,
    companyName,
    jobTitle,
    jobDescription,
    resumeText,
    resumeSnapshot,
    additionalContext,
    selectedHighlights,
    existingLetter,
    instruction,
    tone,
    length,
    action,
    variationSeed,
  };
};
