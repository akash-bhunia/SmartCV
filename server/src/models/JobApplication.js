import mongoose from "mongoose";

export const APPLICATION_STATUSES = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Rejected",
  "Offered",
];

const jobApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [140, "Company name cannot exceed 140 characters"],
    },
    jobTitle: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: [140, "Job title cannot exceed 140 characters"],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: "Invalid application status",
      },
      default: "Applied",
      index: true,
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [100, "Salary info cannot exceed 100 characters"],
      default: "",
    },
    location: {
      type: String,
      trim: true,
      maxlength: [140, "Location cannot exceed 140 characters"],
      default: "",
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: [500, "Job link cannot exceed 500 characters"],
      default: "",
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, "Notes cannot exceed 3000 characters"],
      default: "",
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

jobApplicationSchema.index({ user: 1, status: 1, updatedAt: -1 });
jobApplicationSchema.index({ user: 1, interviewDate: 1 });

const JobApplication = mongoose.model("JobApplication", jobApplicationSchema);

export default JobApplication;
