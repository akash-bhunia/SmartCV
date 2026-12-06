import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const protect = async (req, res, next) => {
  try {
    let token = null;

    if (req.cookies && req.cookies.smartcv_token) {
      token = req.cookies.smartcv_token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      throw new AppError("Not authenticated. Please log in to continue.", 401);
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new AppError("User belonging to this token no longer exists.", 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return next(
        new AppError(
          "Invalid or expired session token. Please log in again.",
          401,
        ),
      );
    }
    next(error);
  }
};
