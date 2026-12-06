import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

const EXPERIENCE_LEVELS = ["Fresher", "Intermediate", "Experienced"];
const INTERVIEW_TYPES = [
  "Technical Interview",
  "HR Interview",
  "DSA Interview",
  "Project-Based Interview",
  "Full Mock Interview",
];
const DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"];
const QUESTION_COUNTS = [5, 10, 15];

const isPlainObject = (val) =>
  Boolean(val) && typeof val === "object" && !Array.isArray(val);

const toCleanString = (val, maxLen = 200) => {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
};

export const assertValidObjectId = (id, label = "ID") => {
  if (!id || typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} format.`, 400);
  }
};

export const validateCreateInterviewPayload = (body) => {
  if (!isPlainObject(body)) {
    throw new AppError("Invalid request payload.", 400);
  }

  const targetRole = toCleanString(body.targetRole, 120);
  if (!targetRole) {
    throw new AppError("Target job role is required.", 400);
  }

  const experienceLevel = toCleanString(body.experienceLevel, 40);
  if (!EXPERIENCE_LEVELS.includes(experienceLevel)) {
    throw new AppError(
      `Experience level must be one of: ${EXPERIENCE_LEVELS.join(", ")}.`,
      400,
    );
  }

  const interviewType = toCleanString(body.interviewType, 60);
  if (!INTERVIEW_TYPES.includes(interviewType)) {
    throw new AppError(
      `Interview type must be one of: ${INTERVIEW_TYPES.join(", ")}.`,
      400,
    );
  }

  const difficulty = toCleanString(body.difficulty, 20);
  if (!DIFFICULTY_LEVELS.includes(difficulty)) {
    throw new AppError(
      `Difficulty must be one of: ${DIFFICULTY_LEVELS.join(", ")}.`,
      400,
    );
  }

  const rawCount =
    typeof body.questionCount === "number"
      ? body.questionCount
      : Number(body.questionCount);
  if (!QUESTION_COUNTS.includes(rawCount)) {
    throw new AppError(
      `Question count must be one of: ${QUESTION_COUNTS.join(", ")}.`,
      400,
    );
  }

  let resumeId = null;
  if (
    body.resumeId !== undefined &&
    body.resumeId !== null &&
    body.resumeId !== ""
  ) {
    const cleanResumeId = toCleanString(String(body.resumeId), 64);
    assertValidObjectId(cleanResumeId, "resume ID");
    resumeId = cleanResumeId;
  }

  return {
    targetRole,
    experienceLevel,
    interviewType,
    difficulty,
    questionCount: rawCount,
    resumeId,
  };
};

export const validateSubmitAnswerPayload = (body) => {
  if (!isPlainObject(body)) {
    throw new AppError("Invalid answer submission payload.", 400);
  }

  const rawAnswer = typeof body.answer === "string" ? body.answer.trim() : "";
  if (!rawAnswer) {
    throw new AppError("Answer cannot be empty.", 400);
  }
  if (rawAnswer.length > 6000) {
    throw new AppError("Answer cannot exceed 6,000 characters.", 400);
  }

  let timeSpentSeconds = 0;
  if (body.timeSpentSeconds !== undefined && body.timeSpentSeconds !== null) {
    const parsedTime = Number(body.timeSpentSeconds);
    if (Number.isFinite(parsedTime) && parsedTime >= 0) {
      timeSpentSeconds = Math.min(Math.round(parsedTime), 86400);
    }
  }

  const submissionId = toCleanString(body.submissionId, 128);

  return {
    answer: rawAnswer,
    timeSpentSeconds,
    submissionId,
  };
};
