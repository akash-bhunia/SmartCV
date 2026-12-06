import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aiService } from "../../services/aiService";

export const generateSummaryThunk = createAsyncThunk(
  "ai/generateSummary",
  async (payload, { rejectWithValue }) => {
    try {
      return await aiService.generateSummary(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const improveContentThunk = createAsyncThunk(
  "ai/improveContent",
  async (payload, { rejectWithValue }) => {
    try {
      return await aiService.improveContentWithDetails(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const generateExperienceBulletsThunk = createAsyncThunk(
  "ai/generateExperienceBullets",
  async (payload, { rejectWithValue }) => {
    try {
      return await aiService.generateExperienceBullets(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const generateProjectBulletsThunk = createAsyncThunk(
  "ai/generateProjectBullets",
  async (payload, { rejectWithValue }) => {
    try {
      return await aiService.generateProjectBullets(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const suggestSkillsThunk = createAsyncThunk(
  "ai/suggestSkills",
  async (payload, { rejectWithValue }) => {
    try {
      return await aiService.suggestSkillsWithGap(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const analyzeJdThunk = createAsyncThunk(
  "ai/analyzeJd",
  async (
    {
      resumeId = null,
      resumeSnapshot = null,
      targetRole = "",
      resumeText = "",
      jobDescription = "",
      focusAreas = [],
    } = {},
    { rejectWithValue },
  ) => {
    try {
      return await aiService.analyzeJobDescription({
        resumeId,
        resumeSnapshot,
        targetRole,
        resumeText,
        jobDescription: String(jobDescription || "").trim(),
        focusAreas,
      });
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const analyzeResumeThunk = createAsyncThunk(
  "ai/analyzeResume",
  async (payload = {}, { rejectWithValue }) => {
    try {
      const safePayload =
        payload && typeof payload === "object" && !Array.isArray(payload)
          ? payload
          : {};
      const normalizedPayload = {
        ...safePayload,
        jobDescription:
          typeof safePayload.jobDescription === "string"
            ? safePayload.jobDescription.trim()
            : "",
      };
      return await aiService.analyzeResume(normalizedPayload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

const aiSlice = createSlice({
  name: "ai",
  initialState: {
    loading: false,
    error: null,
    generatedSummary: "",
    improvedText: "",
    beforeContent: "",
    changesSummary: "",
    generatedBullets: [],
    skillSuggestions: {
      technical: [],
      tools: [],
    },
    skillGap: {
      matchedSkills: [],
      missingTechnicalSkills: [],
      missingTools: [],
    },
    jdAnalysis: null,
    resumeAnalysis: null,
  },
  reducers: {
    clearAiError: (state) => {
      state.error = null;
    },
    clearGeneratedSummary: (state) => {
      state.generatedSummary = "";
    },
    clearImprovedText: (state) => {
      state.improvedText = "";
      state.beforeContent = "";
      state.changesSummary = "";
    },
    clearGeneratedBullets: (state) => {
      state.generatedBullets = [];
    },
    clearJdAnalysis: (state) => {
      state.jdAnalysis = null;
    },
    clearResumeAnalysis: (state) => {
      state.resumeAnalysis = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateSummaryThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.generatedSummary = action.payload;
      })
      .addCase(improveContentThunk.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && typeof action.payload === "object") {
          state.improvedText = action.payload.improvedContent ?? "";
          state.beforeContent = action.payload.beforeContent ?? "";
          state.changesSummary = action.payload.changesSummary ?? "";
        } else {
          state.improvedText = action.payload ?? "";
        }
      })
      .addCase(generateExperienceBulletsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.generatedBullets = action.payload;
      })
      .addCase(generateProjectBulletsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.generatedBullets = action.payload;
      })
      .addCase(suggestSkillsThunk.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.suggestions) {
          state.skillSuggestions = action.payload.suggestions;
          state.skillGap = action.payload.skillGap || {
            matchedSkills: [],
            missingTechnicalSkills: [],
            missingTools: [],
          };
        } else {
          state.skillSuggestions = action.payload || {
            technical: [],
            tools: [],
          };
        }
      })
      .addCase(analyzeJdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.jdAnalysis = action.payload;
      })
      .addCase(analyzeResumeThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.resumeAnalysis = action.payload;
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("ai/") && action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("ai/") && action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.error = action.payload || "AI request failed";
        },
      );
  },
});

export const {
  clearAiError,
  clearGeneratedSummary,
  clearImprovedText,
  clearGeneratedBullets,
  clearJdAnalysis,
  clearResumeAnalysis,
} = aiSlice.actions;

export default aiSlice.reducer;
