import {
  validateCreateResumePayload,
  validateUpdateResumePayload,
} from "../validators/resumeValidator.js";
import {
  createResumeForUser,
  listUserResumes,
  getResumeByIdForUser,
  updateResumeByIdForUser,
  duplicateResumeForUser,
  deleteResumeByIdForUser,
} from "../services/resumeService.js";

export const createResume = async (req, res, next) => {
  try {
    const cleanPayload = validateCreateResumePayload(req.body);
    const resume = await createResumeForUser(req.user._id, cleanPayload);
    res.status(201).json({
      success: true,
      message: "Resume created successfully",
      data: { resume },
    });
  } catch (error) {
    next(error);
  }
};

export const getResumes = async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : "";
    const resumes = await listUserResumes(req.user._id, search);
    res.status(200).json({
      success: true,
      data: { resumes },
    });
  } catch (error) {
    next(error);
  }
};

export const getResumeById = async (req, res, next) => {
  try {
    const resume = await getResumeByIdForUser(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      data: { resume },
    });
  } catch (error) {
    next(error);
  }
};

export const updateResume = async (req, res, next) => {
  try {
    const updates = validateUpdateResumePayload(req.body);
    const resume = await updateResumeByIdForUser(
      req.user._id,
      req.params.id,
      updates,
    );
    res.status(200).json({
      success: true,
      message: "Resume updated successfully",
      data: { resume },
    });
  } catch (error) {
    next(error);
  }
};

export const duplicateResume = async (req, res, next) => {
  try {
    const resume = await duplicateResumeForUser(req.user._id, req.params.id);
    res.status(201).json({
      success: true,
      message: "Resume duplicated successfully",
      data: { resume },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteResume = async (req, res, next) => {
  try {
    await deleteResumeByIdForUser(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
