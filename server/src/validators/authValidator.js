import { AppError } from "../utils/AppError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegisterPayload = (body) => {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 2 || name.length > 80) {
    throw new AppError("Name must be between 2 and 80 characters", 400);
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }
  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters long", 400);
  }

  return { name, email, password };
};

export const validateLoginPayload = (body) => {
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!EMAIL_REGEX.test(email) || !password) {
    throw new AppError("Valid email and password are required", 400);
  }

  return { email, password };
};

export const validateForgotPasswordPayload = (body) => {
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }
  return { email };
};

export const validateResetPasswordPayload = (body) => {
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!token) {
    throw new AppError("Reset token is required", 400);
  }
  if (password.length < 8) {
    throw new AppError("New password must be at least 8 characters long", 400);
  }

  return { token, password };
};
