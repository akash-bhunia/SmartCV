import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./src/config/env.js";
import { connectDB } from "./src/config/db.js";
import { apiLimiter } from "./src/middleware/rateLimiter.js";
import {
  errorHandler,
  notFoundHandler,
} from "./src/middleware/errorMiddleware.js";
import healthRoutes from "./src/routes/healthRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import resumeRoutes from "./src/routes/resumeRoutes.js";
import applicationRoutes from "./src/routes/applicationRoutes.js";
import aiRoutes from "./src/routes/aiRoutes.js";
import interviewRoutes from "./src/routes/interviewRoutes.js";
import atsRoutes from "./src/routes/atsRoutes.js";

const app = express();

// Trust reverse proxy (e.g., Render) for accurate client IP & rate limiting
app.set("trust proxy", 1);

const allowedOrigins = String(env.clientUrl || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const sanitizePayload = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizePayload);
  }
  if (value && typeof value === "object") {
    const cleanObj = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      cleanObj[key] = sanitizePayload(val);
    }
    return cleanObj;
  }
  return value;
};

// Security & parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "3mb" }));
app.use(express.urlencoded({ extended: true, limit: "3mb" }));
app.use(cookieParser());

app.use((req, _res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizePayload(req.body);
  }
  next();
});

// General API rate limiter
app.use("/api", apiLimiter);

// Routes
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/ats", atsRoutes);

// 404 & Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(env.port, () => {
      console.log(
        `SmartCV server running in ${env.nodeEnv} mode on port ${env.port}`,
      );
    });
  } catch (err) {
    console.error("Failed to start SmartCV server:", err);
    process.exit(1);
  }
};

startServer();
