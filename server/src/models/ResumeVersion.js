import mongoose from "mongoose";

const resumeVersionSchema = new mongoose.Schema(
  {
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    versionNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    name: {
      type: String,
      required: [true, "Version name is required"],
      trim: true,
      maxlength: [120, "Version name cannot exceed 120 characters"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Version notes cannot exceed 500 characters"],
      default: "",
    },
    source: {
      type: String,
      enum: ["initial", "manual", "auto", "pre_restore"],
      required: true,
    },
    isProtected: {
      type: Boolean,
      default: false,
    },
    snapshotHash: {
      type: String,
      required: true,
      index: true,
    },
    snapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

resumeVersionSchema.index({ resume: 1, versionNumber: -1 }, { unique: true });
resumeVersionSchema.index({ resume: 1, source: 1, createdAt: -1 });

const ResumeVersion = mongoose.model("ResumeVersion", resumeVersionSchema);
export default ResumeVersion;
