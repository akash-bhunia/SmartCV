import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const protect = async (req, res, next) => {
  try {
    // Authentication is accepted only through the device's own cookie.
    const token = req.cookies?.smartcv_token;

    if (!token) {
      throw new AppError("Not authenticated. Please log in to continue.", 401);
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new AppError(
        "User belonging to this session no longer exists.",
        401,
      );
    }

    req.user = user;
    return next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return next(
        new AppError("Invalid or expired session. Please log in again.", 401),
      );
    }

    return next(error);
  }
};
