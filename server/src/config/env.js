import dotenv from "dotenv";

dotenv.config();

const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar] || !process.env[envVar].trim()) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

const nodeEnv = process.env.NODE_ENV || "development";

const clientUrl =
  process.env.CLIENT_URL?.trim() ||
  (nodeEnv === "development" ? "http://localhost:5173" : "");

if (nodeEnv === "production" && !clientUrl) {
  throw new Error(
    "CLIENT_URL is required in production. Set your frontend origin in environment variables.",
  );
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  clientUrl,
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
};
