import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/health", (req, res) => {
  const dbStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  const dbStatus = dbStates[mongoose.connection.readyState] || "unknown";

  res.status(200).json({
    success: true,
    service: "SmartCV API",
    timestamp: new Date().toISOString(),
    database: dbStatus,
  });
});

export default router;
