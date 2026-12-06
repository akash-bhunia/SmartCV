import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const DEFAULT_PREFERENCES = {
  defaultTemplate: "Modern Professional",
  defaultTargetRole: "Software Developer",
  autoFillProfile: true,
};

export const signAuthToken = (userId) => {
  return jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

const formatPreferences = (prefs) => ({
  defaultTemplate:
    prefs?.defaultTemplate || DEFAULT_PREFERENCES.defaultTemplate,
  defaultTargetRole:
    typeof prefs?.defaultTargetRole === "string" &&
    prefs.defaultTargetRole.trim()
      ? prefs.defaultTargetRole.trim()
      : DEFAULT_PREFERENCES.defaultTargetRole,
  autoFillProfile:
    typeof prefs?.autoFillProfile === "boolean"
      ? prefs.autoFillProfile
      : DEFAULT_PREFERENCES.autoFillProfile,
});

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  headline: user.headline || "",
  bio: user.bio || "",
  phone: user.phone || "",
  location: user.location || "",
  linkedin: user.linkedin || "",
  github: user.github || "",
  portfolio: user.portfolio || "",
  avatar: user.avatar || "",
  preferences: formatPreferences(user.preferences),
  role: user.role,
  createdAt: user.createdAt,
});

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    preferences: DEFAULT_PREFERENCES,
  });
  const token = signAuthToken(user._id);

  return { user: sanitizeUser(user), token };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signAuthToken(user._id);
  return { user: sanitizeUser(user), token };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return sanitizeUser(user);
};

export const requestPasswordReset = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user) {
    return { resetToken: null };
  }

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  return { resetToken: rawToken };
};

export const resetUserPassword = async ({ token, password }) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select("+password +resetPasswordToken +resetPasswordExpires");

  if (!user) {
    throw new AppError("Invalid or expired password reset token", 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  const authToken = signAuthToken(user._id);
  return { user: sanitizeUser(user), token: authToken };
};

export const updateUserProfileService = async (userId, updates) => {
  const existingUser = await User.findById(userId);
  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  const setPayload = {};

  if (updates.name !== undefined) {
    setPayload.name = updates.name;
  }

  if (updates.email !== undefined) {
    const normalizedEmail = updates.email.trim().toLowerCase();
    if (normalizedEmail !== existingUser.email) {
      const emailOwner = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: userId },
      }).select("_id");
      if (emailOwner) {
        throw new AppError("This email address is already in use", 409);
      }
    }
    setPayload.email = normalizedEmail;
  }

  if (updates.headline !== undefined) {
    setPayload.headline = updates.headline;
  }
  if (updates.bio !== undefined) {
    setPayload.bio = updates.bio;
  }
  if (updates.phone !== undefined) {
    setPayload.phone = updates.phone;
  }
  if (updates.location !== undefined) {
    setPayload.location = updates.location;
  }
  if (updates.linkedin !== undefined) {
    setPayload.linkedin = updates.linkedin;
  }
  if (updates.github !== undefined) {
    setPayload.github = updates.github;
  }
  if (updates.portfolio !== undefined) {
    setPayload.portfolio = updates.portfolio;
  }
  if (updates.avatar !== undefined) {
    setPayload.avatar = updates.avatar;
  }

  if (updates.preferences && typeof updates.preferences === "object") {
    const mergedPrefs = formatPreferences({
      ...existingUser.preferences?.toObject?.(),
      ...existingUser.preferences,
      ...updates.preferences,
    });
    setPayload.preferences = mergedPrefs;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: setPayload },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return sanitizeUser(user);
};
