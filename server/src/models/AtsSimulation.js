import mongoose from "mongoose";

const evidenceRefSchema = new mongoose.Schema(
  {
    section: { type: String, trim: true, default: "" },
    field: { type: String, trim: true, default: "" },
    excerpt: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const diagnosticItemSchema = new mongoose.Schema(
  {
    code: { type: String, trim: true, required: true },
    section: { type: String, trim: true, default: "" },
    field: { type: String, trim: true, default: "" },
    message: { type: String, trim: true, required: true },
  },
  { _id: false },
);

const recommendationItemSchema = new mongoose.Schema(
  {
    recommendationId: { type: String, trim: true, required: true },
    title: { type: String, trim: true, required: true },
    category: {
      type: String,
      enum: ["content", "ats", "skills", "structure", "jd_alignment"],
      default: "ats",
    },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium",
    },
    action: { type: String, trim: true, required: true },
    groundedIn: { type: String, trim: true, default: "" },
    evidenceRefs: { type: [evidenceRefSchema], default: [] },
    targetField: { type: String, trim: true, default: "" },
    proposedValue: { type: mongoose.Schema.Types.Mixed, default: null },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    decidedAt: { type: Date, default: null },
  },
  { _id: false },
);

const atsSimulationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
      index: true,
    },
    resumeVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    resumeSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    resumeText: {
      type: String,
      default: "",
    },
    targetRole: {
      type: String,
      trim: true,
      default: "",
    },
    jobDescription: {
      type: String,
      default: "",
    },
    engineVersion: {
      type: String,
      trim: true,
      default: "1.4.0-deterministic",
    },
    overallAtsScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    jdMatchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    hasJobDescription: {
      type: Boolean,
      default: false,
    },
    categoryBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    parsingSimulation: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    diagnostics: {
      critical: { type: [diagnosticItemSchema], default: [] },
      warnings: { type: [diagnosticItemSchema], default: [] },
      suggestions: { type: [diagnosticItemSchema], default: [] },
    },
    skillsAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    semanticAnalysis: {
      source: { type: String, trim: true, default: "deterministic-only" },
      summary: { type: String, trim: true, default: "" },
      strengths: { type: [String], default: [] },
      missingEvidence: { type: [String], default: [] },
      confirmedDeficiencies: { type: [String], default: [] },
      notes: { type: [String], default: [] },
    },
    recommendations: {
      type: [recommendationItemSchema],
      default: [],
    },
    workflowStatus: {
      type: String,
      enum: ["simulated", "reviewed", "applied"],
      default: "simulated",
    },
    appliedResumeVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    appliedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

atsSimulationSchema.index({ user: 1, createdAt: -1 });
atsSimulationSchema.index({ user: 1, resume: 1, createdAt: -1 });

const AtsSimulation = mongoose.model("AtsSimulation", atsSimulationSchema);
export default AtsSimulation;
