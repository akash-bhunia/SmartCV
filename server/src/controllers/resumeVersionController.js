import {
  listVersionsForUser,
  createNamedVersionForUser,
  getVersionByIdForUser,
  renameResumeVersionForUser,
  deleteResumeVersionForUser,
  compareVersionsForUser,
  restoreVersionForUser,
} from "../services/resumeVersionService.js";
import {
  createNamedVersionSchema,
  renameResumeVersionSchema,
  listVersionsQuerySchema,
  compareVersionsQuerySchema,
} from "../validators/resumeVersionValidator.js";
import { AppError } from "../utils/AppError.js";

const formatZodError = (err) =>
  err.issues?.[0]?.message || "Invalid request payload";

export const listResumeVersions = async (req, res, next) => {
  try {
    const parsedQuery = listVersionsQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      throw new AppError(formatZodError(parsedQuery.error), 400);
    }

    const result = await listVersionsForUser(
      req.user._id,
      req.params.id,
      parsedQuery.data,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const createNamedResumeVersion = async (req, res, next) => {
  try {
    const parsedBody = createNamedVersionSchema.safeParse(req.body);
    if (!parsedBody.success) {
      throw new AppError(formatZodError(parsedBody.error), 400);
    }

    const version = await createNamedVersionForUser({
      userId: req.user._id,
      resumeId: req.params.id,
      name: parsedBody.data.name,
      notes: parsedBody.data.notes,
    });

    res.status(201).json({
      success: true,
      message: "Named resume version saved",
      data: { version },
    });
  } catch (err) {
    next(err);
  }
};

export const getResumeVersionById = async (req, res, next) => {
  try {
    const version = await getVersionByIdForUser(
      req.user._id,
      req.params.id,
      req.params.versionId,
    );

    res.status(200).json({
      success: true,
      data: { version },
    });
  } catch (err) {
    next(err);
  }
};

export const renameResumeVersion = async (req, res, next) => {
  try {
    const parsedBody = renameResumeVersionSchema.safeParse(req.body);
    if (!parsedBody.success) {
      throw new AppError(formatZodError(parsedBody.error), 400);
    }

    const version = await renameResumeVersionForUser({
      userId: req.user._id,
      resumeId: req.params.id,
      versionId: req.params.versionId,
      name: parsedBody.data.name,
      notes: parsedBody.data.notes,
    });

    res.status(200).json({
      success: true,
      message: "Resume version updated",
      data: { version },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteResumeVersion = async (req, res, next) => {
  try {
    const result = await deleteResumeVersionForUser({
      userId: req.user._id,
      resumeId: req.params.id,
      versionId: req.params.versionId,
    });

    res.status(200).json({
      success: true,
      message: "Resume version deleted",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const compareResumeVersions = async (req, res, next) => {
  try {
    const parsedQuery = compareVersionsQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      throw new AppError(formatZodError(parsedQuery.error), 400);
    }

    const comparison = await compareVersionsForUser(
      req.user._id,
      req.params.id,
      parsedQuery.data.from,
      parsedQuery.data.to,
    );

    res.status(200).json({
      success: true,
      data: { comparison },
    });
  } catch (err) {
    next(err);
  }
};

export const restoreResumeVersion = async (req, res, next) => {
  try {
    const result = await restoreVersionForUser(
      req.user._id,
      req.params.id,
      req.params.versionId,
    );

    res.status(200).json({
      success: true,
      message: `Restored resume to version v${result.restoredVersion.versionNumber}`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};
