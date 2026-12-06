import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import {
  generateSummary,
  improveContent,
  generateExperienceBullets,
  generateProjectBullets,
  suggestSkills,
  analyzeJobDescription,
  analyzeResume,
  generateCoverLetter,
} from "../controllers/aiController.js";

const router = Router();

router.use(protect);
router.use(aiLimiter);

router.post("/summary", generateSummary);
router.post("/improve", improveContent);
router.post("/experience-bullets", generateExperienceBullets);
router.post("/project-bullets", generateProjectBullets);
router.post("/suggest-skills", suggestSkills);
router.post("/analyze-jd", analyzeJobDescription);
router.post("/analyze", analyzeResume);
router.post("/cover-letter", generateCoverLetter);

export default router;
