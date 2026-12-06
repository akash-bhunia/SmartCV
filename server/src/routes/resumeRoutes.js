import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getResumes,
  createResume,
  getResumeById,
  updateResume,
  duplicateResume,
  deleteResume,
} from "../controllers/resumeController.js";
import {
  listResumeVersions,
  createNamedResumeVersion,
  getResumeVersionById,
  renameResumeVersion,
  deleteResumeVersion,
  compareResumeVersions,
  restoreResumeVersion,
} from "../controllers/resumeVersionController.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getResumes).post(createResume);

router.get("/:id/versions/compare", compareResumeVersions);
router
  .route("/:id/versions")
  .get(listResumeVersions)
  .post(createNamedResumeVersion);
router
  .route("/:id/versions/:versionId")
  .get(getResumeVersionById)
  .patch(renameResumeVersion)
  .delete(deleteResumeVersion);
router.post("/:id/versions/:versionId/restore", restoreResumeVersion);

router.post("/:id/duplicate", duplicateResume);
router.route("/:id").get(getResumeById).put(updateResume).delete(deleteResume);

export default router;
