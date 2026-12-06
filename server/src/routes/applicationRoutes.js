import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createApplication,
  getApplications,
  getApplicationStats,
  updateApplication,
  deleteApplication,
} from "../controllers/applicationController.js";

const router = Router();

router.use(protect);

router.get("/stats", getApplicationStats);
router.route("/").get(getApplications).post(createApplication);
router
  .route("/:id")
  .put(updateApplication)
  .patch(updateApplication)
  .delete(deleteApplication);

export default router;
