import mongoose from "mongoose";

const DEFAULT_SECTION_ORDER = [
  "personalInfo",
  "summary",
  "experience",
  "projects",
  "education",
  "skills",
  "certifications",
  "achievements",
  "languages",
  "customSections",
];

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Resume title is required"],
      trim: true,
      maxlength: [120, "Resume title cannot exceed 120 characters"],
    },
    targetRole: {
      type: String,
      trim: true,
      maxlength: [120, "Target role cannot exceed 120 characters"],
      default: "Software Developer",
    },
    template: {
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
    sectionOrder: {
      type: [String],
      default: DEFAULT_SECTION_ORDER,
    },
    personalInfo: {
      fullName: { type: String, trim: true, default: "" },
      email: { type: String, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" },
      location: { type: String, trim: true, default: "" },
      headline: { type: String, trim: true, default: "" },
      website: { type: String, trim: true, default: "" },
      linkedin: { type: String, trim: true, default: "" },
      github: { type: String, trim: true, default: "" },
    },
    summary: {
      type: String,
      trim: true,
      default: "",
    },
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
        liveUrl: { type: String, trim: true, default: "" },
        repoUrl: { type: String, trim: true, default: "" },
        bullets: { type: [String], default: [] },
      },
    ],
    skills: {
      technical: { type: [String], default: [] },
      tools: { type: [String], default: [] },
      soft: { type: [String], default: [] },
    },
    certifications: [
      {
        title: { type: String, trim: true, default: "" },
        issuer: { type: String, trim: true, default: "" },
        date: { type: String, trim: true, default: "" },
        credentialUrl: { type: String, trim: true, default: "" },
      },
    ],
    achievements: {
      type: [String],
      default: [],
    },
    languages: [
      {
        language: { type: String, trim: true, default: "" },
        proficiency: { type: String, trim: true, default: "" },
      },
    ],
    customSections: [
      {
        id: { type: String, trim: true, default: "" },
        title: { type: String, trim: true, default: "" },
        items: { type: [String], default: [] },
      },
    ],
    isPublic: {
      type: Boolean,
      default: false,
    },
    shareSlug: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

const Resume = mongoose.model("Resume", resumeSchema);
export default Resume;
