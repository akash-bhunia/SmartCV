import { AppError } from "../utils/AppError.js";
import {
  validateSimulatePayload,
  validateSimulationIdParam,
  validateSimulationListQuery,
  validateRecommendationDecisionPayload,
  validateApplySimulationPayload,
} from "../validators/atsValidator.js";
import {
  runAtsSimulationForUser,
  listAtsSimulationsForUser,
  getAtsSimulationByIdForUser,
  updateRecommendationDecisionForUser,
  applyApprovedRecommendationsToResume,
} from "../services/atsWorkflowService.js";
import { extractResumeTextFromUpload } from "../services/resumeFileExtractor.js";

const requireAuthenticatedUserId = (req) => {
  const userId = req.user?._id;
  if (!userId) {
    throw new AppError("Authentication required", 401);
  }
  return userId;
};

export const simulateAts = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const clean = validateSimulatePayload(req.body);
    const result = await runAtsSimulationForUser({
      userId,
      ...clean,
    });

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const listAtsSimulations = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const query = validateSimulationListQuery(req.query);
    const result = await listAtsSimulationsForUser(userId, query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAtsSimulationById = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const { simulationId } = validateSimulationIdParam(req.params);
    const simulation = await getAtsSimulationByIdForUser(userId, simulationId);

    res.status(200).json({
      success: true,
      data: { simulation },
    });
  } catch (error) {
    next(error);
  }
};

export const decideRecommendation = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const { simulationId, recommendationId, decision, proposedValue } =
      validateRecommendationDecisionPayload(req.params, req.body);

    const simulation = await updateRecommendationDecisionForUser({
      userId,
      simulationId,
      recommendationId,
      decision,
      proposedValue,
    });

    res.status(200).json({
      success: true,
      data: { simulation },
    });
  } catch (error) {
    next(error);
  }
};

export const applyApprovedRecommendations = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const { simulationId, resumeId } = validateApplySimulationPayload(
      req.params,
      req.body,
    );

    const result = await applyApprovedRecommendationsToResume({
      userId,
      simulationId,
      resumeId,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const extractUploadedResume = async (req, res, next) => {
  try {
    if (!req.user?._id) {
      throw new AppError("Not authenticated.", 401);
    }

    const extracted = await extractResumeTextFromUpload(req.file);

    res.status(200).json({
      success: true,
      data: extracted,
    });
  } catch (error) {
    next(error);
  }
};
