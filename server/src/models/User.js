import crypto from "crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: [120, "Headline cannot exceed 120 characters"],
      default: "",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [400, "Bio cannot exceed 400 characters"],
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [25, "Phone number cannot exceed 25 characters"],
      default: "",
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, "Location cannot exceed 120 characters"],
      default: "",
    },
    linkedin: {
      type: String,
      trim: true,
      maxlength: [250, "LinkedIn URL cannot exceed 250 characters"],
      default: "",
    },
    github: {
      type: String,
      trim: true,
      maxlength: [250, "GitHub URL cannot exceed 250 characters"],
      default: "",
    },
    portfolio: {
      type: String,
      trim: true,
      maxlength: [250, "Portfolio URL cannot exceed 250 characters"],
      default: "",
    },
    avatar: {
      type: String,
      default: "",
    },
    preferences: {
      defaultTemplate: {
        type: String,
        enum: [
          "Classic ATS",
          "Modern Professional",
          "Minimal",
          "Executive",
          "Creative",
          "Developer",
          "Two Column",
          "Elegant",
        ],
        default: "Modern Professional",
      },
      defaultTargetRole: {
        type: String,
        trim: true,
        maxlength: [120, "Default target role cannot exceed 120 characters"],
        default: "Software Developer",
      },
      autoFillProfile: {
        type: Boolean,
        default: true,
      },
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.createPasswordResetToken = function () {
  const rawToken = crypto.randomBytes(32).toString("hex");
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");
  this.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  return rawToken;
};

const User = mongoose.model("User", userSchema);
export default User;
