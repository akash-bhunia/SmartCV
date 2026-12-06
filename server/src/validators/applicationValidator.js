import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";
import { APPLICATION_STATUSES } from "../models/JobApplication.js";

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const parseOptionalDate = (rawValue, fieldLabel) => {
  if (rawValue === undefined) return undefined;
  if (rawValue === null || String(rawValue).trim() === "") {
    return null;
  }
  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldLabel} must be a valid date`, 400);
  }
  return date;
};

const parseOptionalResumeId = (rawValue) => {
  if (rawValue === undefined) return undefined;
  if (rawValue === null || String(rawValue).trim() === "") {
    return null;
  }
  const idStr = String(rawValue).trim();
  if (!mongoose.Types.ObjectId.isValid(idStr)) {
    throw new AppError("Invalid linked resume ID", 400);
  }
  return idStr;
};

const parseJobLink = (rawValue) => {
  if (rawValue === undefined) return undefined;
  const trimmed = String(rawValue).trim();
  if (!trimmed) return "";
  if (trimmed.length > 500 || !isValidHttpUrl(trimmed)) {
    throw new AppError(
      "Job link must be a valid http or https URL (up to 500 characters)",
      400,
    );
  }
  return trimmed;
};

export const validateCreateApplicationPayload = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Invalid job application payload", 400);
  }

  const companyName =
    typeof body.companyName === "string" ? body.companyName.trim() : "";
  const jobTitle =
    typeof body.jobTitle === "string" ? body.jobTitle.trim() : "";

  if (!companyName || companyName.length > 140) {
    throw new AppError("Company name is required (up to 140 characters)", 400);
  }

  if (!jobTitle || jobTitle.length > 140) {
    throw new AppError("Job title is required (up to 140 characters)", 400);
  }

  const status =
    typeof body.status === "string" && body.status.trim()
      ? body.status.trim()
      : "Applied";

  if (!APPLICATION_STATUSES.includes(status)) {
    throw new AppError("Unsupported application status selected", 400);
  }

  const salary = typeof body.salary === "string" ? body.salary.trim() : "";
  if (salary.length > 100) {
    throw new AppError("Salary cannot exceed 100 characters", 400);
  }

  const location =
    typeof body.location === "string" ? body.location.trim() : "";
  if (location.length > 140) {
    throw new AppError("Location cannot exceed 140 characters", 400);
  }

  const jobLink = parseJobLink(body.jobLink) ?? "";

  const applicationDate =
    parseOptionalDate(body.applicationDate, "Application date") ?? new Date();
  const interviewDate =
    parseOptionalDate(body.interviewDate, "Interview date") ?? null;

  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  if (notes.length > 3000) {
    throw new AppError("Notes cannot exceed 3000 characters", 400);
  }

  const resumeId = parseOptionalResumeId(body.resumeId) ?? null;

  return {
    companyName,
    jobTitle,
    status,
    salary,
    location,
    jobLink,
    applicationDate,
    interviewDate,
    notes,
    resumeId,
  };
};

export const validateUpdateApplicationPayload = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Invalid job application update payload", 400);
  }

  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, "companyName")) {
    const companyName =
      typeof body.companyName === "string" ? body.companyName.trim() : "";
    if (!companyName || companyName.length > 140) {
      throw new AppError("Company name must be 1 to 140 characters", 400);
    }
    updates.companyName = companyName;
  }

  if (Object.prototype.hasOwnProperty.call(body, "jobTitle")) {
    const jobTitle =
      typeof body.jobTitle === "string" ? body.jobTitle.trim() : "";
    if (!jobTitle || jobTitle.length > 140) {
      throw new AppError("Job title must be 1 to 140 characters", 400);
    }
    updates.jobTitle = jobTitle;
  }

  if (Object.prototype.hasOwnProperty.call(body, "status")) {
    const status = typeof body.status === "string" ? body.status.trim() : "";
    if (!APPLICATION_STATUSES.includes(status)) {
      throw new AppError("Unsupported application status selected", 400);
    }
    updates.status = status;
  }

  if (Object.prototype.hasOwnProperty.call(body, "salary")) {
    const salary = typeof body.salary === "string" ? body.salary.trim() : "";
    if (salary.length > 100) {
      throw new AppError("Salary cannot exceed 100 characters", 400);
    }
    updates.salary = salary;
  }

  if (Object.prototype.hasOwnProperty.call(body, "location")) {
    const location =
      typeof body.location === "string" ? body.location.trim() : "";
    if (location.length > 140) {
      throw new AppError("Location cannot exceed 140 characters", 400);
    }
    updates.location = location;
  }

  if (Object.prototype.hasOwnProperty.call(body, "jobLink")) {
    updates.jobLink = parseJobLink(body.jobLink);
  }

  if (Object.prototype.hasOwnProperty.call(body, "applicationDate")) {
    const parsedAppDate = parseOptionalDate(
      body.applicationDate,
      "Application date",
    );
    updates.applicationDate = parsedAppDate ?? new Date();
  }

  if (Object.prototype.hasOwnProperty.call(body, "interviewDate")) {
    updates.interviewDate = parseOptionalDate(
      body.interviewDate,
      "Interview date",
    );
  }

  if (Object.prototype.hasOwnProperty.call(body, "notes")) {
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    if (notes.length > 3000) {
      throw new AppError("Notes cannot exceed 3000 characters", 400);
    }
    updates.notes = notes;
  }

  if (Object.prototype.hasOwnProperty.call(body, "resumeId")) {
    updates.resumeId = parseOptionalResumeId(body.resumeId);
  }

  return updates;
};

export const validateApplicationQuery = (query) => {
  const safeQuery = query && typeof query === "object" ? query : {};

  const search =
    typeof safeQuery.search === "string" ? safeQuery.search.trim() : "";

  const rawStatus =
    typeof safeQuery.status === "string" ? safeQuery.status.trim() : "";
  const status =
    rawStatus && rawStatus.toLowerCase() !== "all" ? rawStatus : "";

  if (status && !APPLICATION_STATUSES.includes(status)) {
    throw new AppError("Invalid status filter value", 400);
  }

  let resumeId = "";
  if (typeof safeQuery.resumeId === "string" && safeQuery.resumeId.trim()) {
    const candidate = safeQuery.resumeId.trim();
    if (!mongoose.Types.ObjectId.isValid(candidate)) {
      throw new AppError("Invalid resumeId filter format", 400);
    }
    resumeId = candidate;
  }

  const allowedSorts = [
    "newest",
    "oldest",
    "applicationDateDesc",
    "applicationDateAsc",
    "interviewDate",
    "companyAsc",
  ];
  const sortBy =
    typeof safeQuery.sortBy === "string" &&
    allowedSorts.includes(safeQuery.sortBy.trim())
      ? safeQuery.sortBy.trim()
      : "newest";

  return { search, status, resumeId, sortBy };
};
