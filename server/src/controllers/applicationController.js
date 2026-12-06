import {
  validateCreateApplicationPayload,
  validateUpdateApplicationPayload,
  validateApplicationQuery,
} from "../validators/applicationValidator.js";
import {
  createApplicationForUser,
  listUserApplications,
  getApplicationStatsForUser,
  updateApplicationByIdForUser,
  deleteApplicationByIdForUser,
} from "../services/applicationService.js";

export const createApplication = async (req, res, next) => {
  try {
    const cleanPayload = validateCreateApplicationPayload(req.body);
    const application = await createApplicationForUser(
      req.user._id,
      cleanPayload,
    );
    res.status(201).json({
      success: true,
      message: "Job application added successfully",
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

export const getApplications = async (req, res, next) => {
  try {
    const filters = validateApplicationQuery(req.query);
    const applications = await listUserApplications(req.user._id, filters);
    res.status(200).json({
      success: true,
      data: { applications },
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicationStats = async (req, res, next) => {
  try {
    const stats = await getApplicationStatsForUser(req.user._id);
    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    next(error);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    const updates = validateUpdateApplicationPayload(req.body);
    const application = await updateApplicationByIdForUser(
      req.user._id,
      req.params.id,
      updates,
    );
    res.status(200).json({
      success: true,
      message: "Job application updated successfully",
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    await deleteApplicationByIdForUser(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      message: "Job application deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
