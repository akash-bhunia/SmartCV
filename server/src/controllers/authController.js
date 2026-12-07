import { env } from "../config/env.js";
import {
  validateRegisterPayload,
  validateLoginPayload,
  validateForgotPasswordPayload,
  validateResetPasswordPayload,
} from "../validators/authValidator.js";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  requestPasswordReset,
  resetUserPassword,
  updateUserProfileService,
} from "../services/authService.js";
import { AppError } from "../utils/AppError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d()\-\s]{7,25}$/;
const AVATAR_DATA_URL_REGEX =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;
const MAX_AVATAR_LENGTH = 2_100_000;

const ALLOWED_TEMPLATES = [
  "Classic ATS",
  "Modern Professional",
  "Minimal",
  "Executive",
  "Creative",
  "Developer",
  "Two Column",
  "Elegant",
];

const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: env.nodeEnv === "production" ? "none" : "lax",
  path: "/",
};

const attachTokenCookie = (res, token) => {
  // No maxAge or expires: this is a browser-session cookie.
  res.cookie("smartcv_token", token, cookieOptions);
};

const clearTokenCookie = (res) => {
  res.clearCookie("smartcv_token", cookieOptions);
};

const normalizeUrlField = (rawValue, fieldLabel) => {
  if (typeof rawValue !== "string") {
    throw new AppError(`${fieldLabel} must be a valid URL string`, 400);
  }

  const trimmed = rawValue.trim();

  if (!trimmed) {
    return "";
  }

  if (trimmed.length > 250) {
    throw new AppError(`${fieldLabel} cannot exceed 250 characters`, 400);
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Invalid protocol");
    }

    return parsed.toString();
  } catch {
    throw new AppError(`Please enter a valid ${fieldLabel} URL`, 400);
  }
};

export const register = async (req, res, next) => {
  try {
    const cleanData = validateRegisterPayload(req.body);
    const { user, token } = await registerUser(cleanData);

    attachTokenCookie(res, token);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const cleanData = validateLoginPayload(req.body);
    const { user, token } = await loginUser(cleanData);

    attachTokenCookie(res, token);

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  clearTokenCookie(res);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const getMe = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user._id);

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const cleanData = validateForgotPasswordPayload(req.body);
    const { resetToken } = await requestPasswordReset(cleanData);

    res.status(200).json({
      success: true,
      message:
        "If an account with that email exists, a password reset token has been generated.",
      ...(env.nodeEnv !== "production" &&
        resetToken && { devResetToken: resetToken }),
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const cleanData = validateResetPasswordPayload(req.body);
    const { user, token } = await resetUserPassword(cleanData);

    attachTokenCookie(res, token);

    res.status(200).json({
      success: true,
      message: "Password reset successful",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      email,
      headline,
      bio,
      phone,
      location,
      linkedin,
      github,
      portfolio,
      avatar,
      preferences,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 80
      ) {
        throw new AppError("Name must be between 2 and 80 characters", 400);
      }

      updates.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string") {
        throw new AppError("Please provide a valid email address", 400);
      }

      const normalizedEmail = email.trim().toLowerCase();

      if (!EMAIL_REGEX.test(normalizedEmail) || normalizedEmail.length > 160) {
        throw new AppError("Please provide a valid email address", 400);
      }

      updates.email = normalizedEmail;
    }

    if (headline !== undefined) {
      if (typeof headline !== "string" || headline.trim().length > 120) {
        throw new AppError("Headline cannot exceed 120 characters", 400);
      }

      updates.headline = headline.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.trim().length > 400) {
        throw new AppError("Bio cannot exceed 400 characters", 400);
      }

      updates.bio = bio.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== "string") {
        throw new AppError("Phone number must be text", 400);
      }

      const trimmedPhone = phone.trim();

      if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
        throw new AppError("Please provide a valid phone number", 400);
      }

      updates.phone = trimmedPhone;
    }

    if (location !== undefined) {
      if (typeof location !== "string" || location.trim().length > 120) {
        throw new AppError("Location cannot exceed 120 characters", 400);
      }

      updates.location = location.trim();
    }

    if (linkedin !== undefined) {
      updates.linkedin = normalizeUrlField(linkedin, "LinkedIn");
    }

    if (github !== undefined) {
      updates.github = normalizeUrlField(github, "GitHub");
    }

    if (portfolio !== undefined) {
      updates.portfolio = normalizeUrlField(portfolio, "portfolio");
    }

    if (avatar !== undefined) {
      if (typeof avatar !== "string") {
        throw new AppError("Invalid profile photo payload", 400);
      }

      const trimmedAvatar = avatar.trim();

      if (!trimmedAvatar) {
        updates.avatar = "";
      } else {
        if (
          trimmedAvatar.length > MAX_AVATAR_LENGTH ||
          !AVATAR_DATA_URL_REGEX.test(trimmedAvatar)
        ) {
          throw new AppError(
            "Profile photo must be a PNG, JPG, or WebP image under 1.5 MB",
            400,
          );
        }

        updates.avatar = trimmedAvatar;
      }
    }

    if (preferences !== undefined) {
      if (
        typeof preferences !== "object" ||
        preferences === null ||
        Array.isArray(preferences)
      ) {
        throw new AppError("Invalid preferences payload", 400);
      }

      const cleanPrefs = {};

      if (preferences.defaultTemplate !== undefined) {
        if (!ALLOWED_TEMPLATES.includes(preferences.defaultTemplate)) {
          throw new AppError("Invalid default template selected", 400);
        }

        cleanPrefs.defaultTemplate = preferences.defaultTemplate;
      }

      if (preferences.defaultTargetRole !== undefined) {
        if (
          typeof preferences.defaultTargetRole !== "string" ||
          preferences.defaultTargetRole.trim().length > 120
        ) {
          throw new AppError(
            "Default target role cannot exceed 120 characters",
            400,
          );
        }

        cleanPrefs.defaultTargetRole =
          preferences.defaultTargetRole.trim() || "Software Developer";
      }

      if (preferences.autoFillProfile !== undefined) {
        if (typeof preferences.autoFillProfile !== "boolean") {
          throw new AppError("autoFillProfile must be a boolean value", 400);
        }

        cleanPrefs.autoFillProfile = preferences.autoFillProfile;
      }

      updates.preferences = cleanPrefs;
    }

    const updatedUser = await updateUserProfileService(req.user._id, updates);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
};
