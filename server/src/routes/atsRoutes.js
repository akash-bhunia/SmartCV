import { Router } from "express";
import multer from "multer";
import { protect } from "../middleware/authMiddleware.js";
import { AppError } from "../utils/AppError.js";
import {
  simulateAts,
  listAtsSimulations,
  getAtsSimulationById,
  decideRecommendation,
  applyApprovedRecommendations,
  extractUploadedResume,
} from "../controllers/atsController.js";
import { MAX_RESUME_FILE_BYTES } from "../services/resumeFileExtractor.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_FILE_BYTES,
    files: 1,
  },
});

const handleResumeUpload = (req, res, next) => {
  upload.single("resumeFile")(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") {
      return next(
        new AppError("Resume file exceeds the 5 MB size limit.", 400),
      );
    }
    if (err instanceof multer.MulterError) {
      return next(new AppError(`Upload error: ${err.message}`, 400));
    }
    return next(err);
  });
};

router.use(protect);

router.post("/extract-resume", handleResumeUpload, extractUploadedResume);
router.post("/simulate", simulateAts);
router.get("/simulations", listAtsSimulations);
router.get("/simulations/:simulationId", getAtsSimulationById);
router.patch(
  "/simulations/:simulationId/recommendations/:recommendationId",
  decideRecommendation,
);
router.post("/simulations/:simulationId/apply", applyApprovedRecommendations);

export default router;
