import mongoose from "mongoose";

const rubricScoresSchema = new mongoose.Schema(
  {
    technicalAccuracy: { type: Number, min: 0, max: 100, default: 0 },
    answerRelevance: { type: Number, min: 0, max: 100, default: 0 },
    clarity: { type: Number, min: 0, max: 100, default: 0 },
    completeness: { type: Number, min: 0, max: 100, default: 0 },
    problemSolving: { type: Number, min: 0, max: 100, default: 0 },
    communicationQuality: { type: Number, min: 0, max: 100, default: 0 },
    totalScore: { type: Number, min: 0, max: 100, default: 0 },
  },
  { _id: false },
);

const answerEvaluationSchema = new mongoose.Schema(
  {
    scores: { type: rubricScoresSchema, default: () => ({}) },
    strengths: { type: [String], default: [] },
    gapsOrErrors: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    sampleImprovedAnswer: { type: String, default: "" },
    idealAnswer: { type: String, default: "" },
    keyPoints: { type: [String], default: [] },
    practicalExample: { type: String, default: "" },
    whyEffective: { type: String, default: "" },
    evaluatedAt: { type: Date, default: null },
  },
  { _id: false },
);

const interviewTurnSchema = new mongoose.Schema(
  {
    questionIndex: { type: Number, required: true, min: 0 },
    question: { type: String, required: true, trim: true },
    topic: { type: String, trim: true, default: "" },
    isFollowUp: { type: Boolean, default: false },
    askedAt: { type: Date, default: Date.now },
    answer: { type: String, default: "" },
    answeredAt: { type: Date, default: null },
    timeSpentSeconds: { type: Number, min: 0, default: 0 },
    submissionId: { type: String, trim: true, default: "" },
    evaluation: {
      type: answerEvaluationSchema,
      default: null,
    },
  },
  { _id: false },
);

const immutableResumeSnapshotSchema = new mongoose.Schema(
  {
    sourceResumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },
    title: { type: String, trim: true, default: "" },
    targetRole: { type: String, trim: true, default: "" },
    headline: { type: String, trim: true, default: "" },
    summary: { type: String, default: "" },
    skills: {
      technical: { type: [String], default: [] },
      tools: { type: [String], default: [] },
      soft: { type: [String], default: [] },
    },
    workExperience: [
      {
        company: { type: String, trim: true, default: "" },
        role: { type: String, trim: true, default: "" },
        location: { type: String, trim: true, default: "" },
        startDate: { type: String, trim: true, default: "" },
        endDate: { type: String, trim: true, default: "" },
        current: { type: Boolean, default: false },
        bullets: { type: [String], default: [] },
      },
    ],
    projects: [
      {
        name: { type: String, trim: true, default: "" },
        techStack: { type: [String], default: [] },
        bullets: { type: [String], default: [] },
      },
    ],
    education: [
      {
        institution: { type: String, trim: true, default: "" },
        degree: { type: String, trim: true, default: "" },
        field: { type: String, trim: true, default: "" },
        startDate: { type: String, trim: true, default: "" },
        endDate: { type: String, trim: true, default: "" },
        score: { type: String, trim: true, default: "" },
      },
    ],
    certifications: [
      {
        title: { type: String, trim: true, default: "" },
        issuer: { type: String, trim: true, default: "" },
        date: { type: String, trim: true, default: "" },
      },
    ],
    achievements: { type: [String], default: [] },
    capturedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const interviewReportSchema = new mongoose.Schema(
  {
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    averageScore: { type: Number, min: 0, max: 100, default: null },
    totalQuestions: { type: Number, min: 0, default: 0 },
    answeredQuestions: { type: Number, min: 0, default: 0 },
    categoryScores: {
      technicalAccuracy: { type: Number, min: 0, max: 100, default: 0 },
      answerRelevance: { type: Number, min: 0, max: 100, default: 0 },
      clarity: { type: Number, min: 0, max: 100, default: 0 },
      completeness: { type: Number, min: 0, max: 100, default: 0 },
      problemSolving: { type: Number, min: 0, max: 100, default: 0 },
      communicationQuality: { type: Number, min: 0, max: 100, default: 0 },
    },
    strongestAreas: { type: [String], default: [] },
    weakestAreas: { type: [String], default: [] },
    conceptsToImprove: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    suggestedTopics: { type: [String], default: [] },
    generatedAt: { type: Date, default: null },
  },
  { _id: false },
);

const interviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },
    resumeSnapshot: {
      type: immutableResumeSnapshotSchema,
      default: null,
    },
    config: {
      targetRole: {
        type: String,
        required: [true, "Target job role is required"],
        trim: true,
        maxlength: [120, "Target role cannot exceed 120 characters"],
      },
      experienceLevel: {
        type: String,
        enum: ["Fresher", "Intermediate", "Experienced"],
        required: true,
      },
      interviewType: {
        type: String,
        enum: [
          "Technical Interview",
          "HR Interview",
          "DSA Interview",
          "Project-Based Interview",
          "Full Mock Interview",
        ],
        required: true,
      },
      difficulty: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        required: true,
      },
      questionCount: {
        type: Number,
        enum: [5, 10, 15],
        required: true,
      },
    },
    status: {
      type: String,
      enum: ["in_progress", "completed", "ended_early"],
      default: "in_progress",
      index: true,
    },
    currentQuestionIndex: {
      type: Number,
      min: 0,
      default: 0,
    },
    turns: {
      type: [interviewTurnSchema],
      default: [],
    },
    report: {
      type: interviewReportSchema,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

interviewSessionSchema.index({ user: 1, status: 1, updatedAt: -1 });
interviewSessionSchema.index({ user: 1, createdAt: -1 });

const InterviewSession = mongoose.model(
  "InterviewSession",
  interviewSessionSchema,
);

export default InterviewSession;
