import { AppError } from "../utils/AppError.js";

const ALLOWED_TEMPLATES = [
  "Classic ATS",
  "Modern Professional",
  "Minimal",
  "Executive",
  "Creative",
  "Developer",
  "Two Column",
  "Elegant",
];

const sanitizeBulletString = (raw) => {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/^[•\-*▪▸►●]+\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
};

const cleanBulletsArray = (bullets) => {
  if (!Array.isArray(bullets)) return [];
  const seen = new Set();
  const output = [];

  for (const raw of bullets) {
    const cleaned = sanitizeBulletString(raw);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    output.push(cleaned);
  }

  return output;
};

const cleanWorkExperienceArray = (workExperience) => {
  if (!Array.isArray(workExperience)) return [];
  return workExperience.map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return entry;
    }
    return {
      ...entry,
      bullets: cleanBulletsArray(entry.bullets),
    };
  });
};

const cleanProjectsArray = (projects) => {
  if (!Array.isArray(projects)) return [];
  return projects.map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return entry;
    }
    return {
      ...entry,
      bullets: cleanBulletsArray(entry.bullets),
    };
  });
};

export const validateCreateResumePayload = (body) => {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const targetRole =
    typeof body.targetRole === "string" && body.targetRole.trim()
      ? body.targetRole.trim()
      : "Software Developer";
  const template =
    typeof body.template === "string" &&
    ALLOWED_TEMPLATES.includes(body.template)
      ? body.template
      : "Modern Professional";

  if (!title || title.length > 120) {
    throw new AppError("Resume title is required (up to 120 characters)", 400);
  }

  return { title, targetRole, template };
};

export const validateUpdateResumePayload = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Invalid resume update payload", 400);
  }

  const allowedFields = [
    "title",
    "targetRole",
    "template",
    "sectionOrder",
    "personalInfo",
    "summary",
    "education",
    "workExperience",
    "projects",
    "skills",
    "certifications",
    "achievements",
    "languages",
    "customSections",
    "isPublic",
  ];

  const updates = {};

  for (const key of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      if (key === "title") {
        const cleanTitle =
          typeof body.title === "string" ? body.title.trim() : "";
        if (!cleanTitle || cleanTitle.length > 120) {
          throw new AppError("Resume title must be 1 to 120 characters", 400);
        }
        updates.title = cleanTitle;
      } else if (key === "template") {
        if (!ALLOWED_TEMPLATES.includes(body.template)) {
          throw new AppError("Unsupported resume template selected", 400);
        }
        updates.template = body.template;
      } else if (key === "workExperience") {
        updates.workExperience = cleanWorkExperienceArray(body.workExperience);
      } else if (key === "projects") {
        updates.projects = cleanProjectsArray(body.projects);
      } else {
        updates[key] = body[key];
      }
    }
  }

  return updates;
};
