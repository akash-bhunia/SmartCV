import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import {
  createInterviewSession,
  listInterviewSessions,
  getInterviewSessionById,
  submitInterviewAnswer,
  completeInterviewSession,
  deleteInterviewSession,
} from "../controllers/interviewController.js";

const router = Router();

router.use(protect);
router.use(aiLimiter);

router.post("/", createInterviewSession);
router.get("/", listInterviewSessions);
router.get("/:id", getInterviewSessionById);
router.post("/:id/answer", submitInterviewAnswer);
router.post("/:id/complete", completeInterviewSession);
router.delete("/:id", deleteInterviewSession);

export default router;
