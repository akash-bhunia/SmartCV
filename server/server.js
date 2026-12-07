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

// Trust reverse proxy (e.g., Render).
app.set("trust proxy", 1);

// Normalize and validate configured frontend origins.
const allowedOrigins = String(env.clientUrl || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)
  .map((origin) => {
    try {
      return new URL(origin).origin;
    } catch {
      return null;
    }
  })
  .filter(Boolean);

// Sanitize MongoDB operator and dotted-key injection.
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

// Security headers.
app.use(helmet());

// Credential-based CORS.
// Only explicitly configured frontend origins are allowed.
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. health checks).
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

// Request parsing.
app.use(express.json({ limit: "3mb" }));
app.use(express.urlencoded({ extended: true, limit: "3mb" }));

// Required for HttpOnly cookie authentication.
app.use(cookieParser());

// Request payload sanitization.
app.use((req, _res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizePayload(req.body);
  }

  next();
});

// General API rate limiter.
app.use("/api", apiLimiter);

// Routes.
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/ats", atsRoutes);

// 404 and centralized error handling.
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(env.port, () => {
      console.log(
        `SmartCV server running in ${env.nodeEnv} mode on port ${env.port}`,
      );

      console.log(
        `Allowed frontend origins: ${allowedOrigins.join(", ") || "NONE"}`,
      );
    });
  } catch (err) {
    console.error("Failed to start SmartCV server:", err);
    process.exit(1);
  }
};

startServer();
