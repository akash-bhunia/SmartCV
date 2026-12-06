import { env } from "../config/env.js";

export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message =
    err.isOperational || env.nodeEnv === "development"
      ? err.message || "Internal Server Error"
      : "Something went wrong on the server";

  if (env.nodeEnv === "development") {
    const isAuthError = statusCode === 401;

    if (isAuthError) {
      console.warn(
        `[Auth ${statusCode}] ${req.method} ${req.originalUrl} -> ${message}`,
      );
    } else if (err.isOperational) {
      console.warn(
        `[Operational ${statusCode}] ${req.method} ${req.originalUrl} -> ${message}`,
      );
    } else {
      console.error("Error:", err);
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.nodeEnv === "development" && { stack: err.stack }),
  });
};
