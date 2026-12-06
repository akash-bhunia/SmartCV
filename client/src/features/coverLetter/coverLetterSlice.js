import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aiService } from "../../services/aiService";

const initialState = {
  companyName: "",
  jobTitle: "",
  jobDescription: "",
  resumeSourceMode: "saved", // "saved" | "upload" | "pasted"
  selectedResumeId: "",
  pastedResumeText: "",
  additionalContext: "",
  tone: "professional", // "professional" | "concise" | "enthusiastic" | "technical"
  length: "standard", // "short" | "standard" | "detailed"
  letterText: "",
  lastAction: "generate",
  grounding: {
    usedSkills: [],
    usedProjectsOrExperience: [],
    jdGapsNotInResume: [],
  },
  loading: false,
  error: null,
};

export const generateCoverLetterThunk = createAsyncThunk(
  "coverLetter/generate",
  async (payload, { rejectWithValue }) => {
    try {
      const coverLetter = await aiService.generateCoverLetter(payload);
      if (!coverLetter) {
        return rejectWithValue("Empty cover letter response from server.");
      }
      return coverLetter;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to generate cover letter.";
      return rejectWithValue(message);
    }
  },
);

const coverLetterSlice = createSlice({
  name: "coverLetter",
  initialState,
  reducers: {
    setCompanyName: (state, action) => {
      state.companyName = action.payload ?? "";
    },
    setJobTitle: (state, action) => {
      state.jobTitle = action.payload ?? "";
    },
    setJobDescription: (state, action) => {
      state.jobDescription = action.payload ?? "";
    },
    setResumeSourceMode: (state, action) => {
      const mode = ["saved", "upload", "pasted"].includes(action.payload)
        ? action.payload
        : "saved";
      state.resumeSourceMode = mode;
    },
    setSelectedResumeId: (state, action) => {
      state.selectedResumeId = action.payload ?? "";
    },
    setPastedResumeText: (state, action) => {
      state.pastedResumeText = action.payload ?? "";
    },
    setAdditionalContext: (state, action) => {
      state.additionalContext = action.payload ?? "";
    },
    setTone: (state, action) => {
      state.tone = action.payload || "professional";
    },
    setLength: (state, action) => {
      state.length = action.payload || "standard";
    },
    setLetterText: (state, action) => {
      state.letterText = action.payload ?? "";
    },
    clearCoverLetterError: (state) => {
      state.error = null;
    },
    resetCoverLetterDraft: (state) => {
      state.letterText = "";
      state.lastAction = "generate";
      state.grounding = {
        usedSkills: [],
        usedProjectsOrExperience: [],
        jdGapsNotInResume: [],
      };
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateCoverLetterThunk.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        if (action.meta?.arg?.action) {
          state.lastAction = action.meta.arg.action;
        }
      })
      .addCase(generateCoverLetterThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        const data = action.payload || {};
        if (typeof data.fullText === "string") {
          state.letterText = data.fullText;
        }
        if (data.action) {
          state.lastAction = data.action;
        }
        state.grounding = {
          usedSkills: Array.isArray(data.grounding?.usedSkills)
            ? data.grounding.usedSkills
            : [],
          usedProjectsOrExperience: Array.isArray(
            data.grounding?.usedProjectsOrExperience,
          )
            ? data.grounding.usedProjectsOrExperience
            : [],
          jdGapsNotInResume: Array.isArray(data.grounding?.jdGapsNotInResume)
            ? data.grounding.jdGapsNotInResume
            : [],
        };
      })
      .addCase(generateCoverLetterThunk.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          action.error?.message ||
          "Failed to generate cover letter.";
      });
  },
});

export const {
  setCompanyName,
  setJobTitle,
  setJobDescription,
  setResumeSourceMode,
  setSelectedResumeId,
  setPastedResumeText,
  setAdditionalContext,
  setTone,
  setLength,
  setLetterText,
  clearCoverLetterError,
  resetCoverLetterDraft,
} = coverLetterSlice.actions;

export default coverLetterSlice.reducer;
