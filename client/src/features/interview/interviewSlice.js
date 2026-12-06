import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { interviewService } from "../../services/interviewService";

const getErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

export const createInterviewSessionThunk = createAsyncThunk(
  "interview/createSession",
  async (payload, { rejectWithValue }) => {
    try {
      return await interviewService.createSession(payload);
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to start mock interview."),
      );
    }
  },
);

export const fetchInterviewSessionsThunk = createAsyncThunk(
  "interview/fetchSessions",
  async (_, { rejectWithValue }) => {
    try {
      return await interviewService.listSessions();
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to load interview history."),
      );
    }
  },
);

export const fetchInterviewSessionByIdThunk = createAsyncThunk(
  "interview/fetchSessionById",
  async (sessionId, { rejectWithValue }) => {
    try {
      return await interviewService.getSessionById(sessionId);
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to load interview session."),
      );
    }
  },
);

export const submitInterviewAnswerThunk = createAsyncThunk(
  "interview/submitAnswer",
  async (
    { sessionId, answer, timeSpentSeconds, submissionId },
    { rejectWithValue },
  ) => {
    try {
      return await interviewService.submitAnswer(sessionId, {
        answer,
        timeSpentSeconds,
        submissionId,
      });
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, "Failed to submit answer."));
    }
  },
);

export const completeInterviewSessionThunk = createAsyncThunk(
  "interview/completeSession",
  async (sessionId, { rejectWithValue }) => {
    try {
      return await interviewService.completeSession(sessionId);
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to complete interview session."),
      );
    }
  },
);

export const deleteInterviewSessionThunk = createAsyncThunk(
  "interview/deleteSession",
  async (sessionId, { rejectWithValue }) => {
    try {
      await interviewService.deleteSession(sessionId);
      return sessionId;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to delete interview session."),
      );
    }
  },
);

const upsertSessionSummary = (sessions, session) => {
  if (!session?._id) return sessions;
  const turns = Array.isArray(session.turns) ? session.turns : [];
  const answeredQuestionsCount = turns.filter(
    (t) => Boolean(t.evaluation) || Boolean(t.answer && t.answer.trim()),
  ).length;

  const summary = {
    _id: session._id,
    resumeId: session.resumeId || null,
    config: session.config,
    status: session.status,
    currentQuestionIndex: session.currentQuestionIndex ?? 0,
    questionCount: session.config?.questionCount ?? turns.length,
    generatedQuestionsCount: turns.length,
    answeredQuestionsCount,
    overallScore: session.report?.overallScore ?? null,
    report: session.report || null,
    completedAt: session.completedAt || null,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };

  const exists = sessions.some((item) => item._id === session._id);
  if (exists) {
    return sessions.map((item) => (item._id === session._id ? summary : item));
  }
  return [summary, ...sessions];
};

const initialState = {
  sessions: [],
  currentSession: null,
  selectedReport: null,
  loadingList: false,
  loadingSession: false,
  creating: false,
  submittingAnswer: false,
  completing: false,
  deletingId: null,
  error: null,
  actionError: null,
};

const interviewSlice = createSlice({
  name: "interview",
  initialState,
  reducers: {
    clearInterviewErrors(state) {
      state.error = null;
      state.actionError = null;
    },
    setActiveInterviewSession(state, action) {
      state.currentSession = action.payload || null;
      state.actionError = null;
    },
    setSelectedInterviewReport(state, action) {
      state.selectedReport = action.payload || null;
    },
    resetActiveInterviewSession(state) {
      state.currentSession = null;
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create session
      .addCase(createInterviewSessionThunk.pending, (state) => {
        state.creating = true;
        state.actionError = null;
      })
      .addCase(createInterviewSessionThunk.fulfilled, (state, action) => {
        state.creating = false;
        state.currentSession = action.payload || null;
        state.selectedReport = null;
        state.sessions = upsertSessionSummary(state.sessions, action.payload);
      })
      .addCase(createInterviewSessionThunk.rejected, (state, action) => {
        state.creating = false;
        state.actionError = action.payload;
      })

      // Fetch history list
      .addCase(fetchInterviewSessionsThunk.pending, (state) => {
        state.loadingList = true;
        state.error = null;
      })
      .addCase(fetchInterviewSessionsThunk.fulfilled, (state, action) => {
        state.loadingList = false;
        state.sessions = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchInterviewSessionsThunk.rejected, (state, action) => {
        state.loadingList = false;
        state.error = action.payload;
      })

      // Fetch single session (for recovery or review)
      .addCase(fetchInterviewSessionByIdThunk.pending, (state) => {
        state.loadingSession = true;
        state.actionError = null;
      })
      .addCase(fetchInterviewSessionByIdThunk.fulfilled, (state, action) => {
        state.loadingSession = false;
        state.currentSession = action.payload || null;
        if (action.payload?.report) {
          state.selectedReport = action.payload;
        }
        state.sessions = upsertSessionSummary(state.sessions, action.payload);
      })
      .addCase(fetchInterviewSessionByIdThunk.rejected, (state, action) => {
        state.loadingSession = false;
        state.actionError = action.payload;
      })

      // Submit answer (idempotent)
      .addCase(submitInterviewAnswerThunk.pending, (state) => {
        state.submittingAnswer = true;
        state.actionError = null;
      })
      .addCase(submitInterviewAnswerThunk.fulfilled, (state, action) => {
        state.submittingAnswer = false;
        const session = action.payload?.session || null;
        if (session) {
          state.currentSession = session;
          if (session.report) {
            state.selectedReport = session;
          }
          state.sessions = upsertSessionSummary(state.sessions, session);
        }
      })
      .addCase(submitInterviewAnswerThunk.rejected, (state, action) => {
        state.submittingAnswer = false;
        state.actionError = action.payload;
      })

      // Complete session early
      .addCase(completeInterviewSessionThunk.pending, (state) => {
        state.completing = true;
        state.actionError = null;
      })
      .addCase(completeInterviewSessionThunk.fulfilled, (state, action) => {
        state.completing = false;
        const session = action.payload || null;
        if (session) {
          state.currentSession = session;
          state.selectedReport = session;
          state.sessions = upsertSessionSummary(state.sessions, session);
        }
      })
      .addCase(completeInterviewSessionThunk.rejected, (state, action) => {
        state.completing = false;
        state.actionError = action.payload;
      })

      // Delete session
      .addCase(deleteInterviewSessionThunk.pending, (state, action) => {
        state.deletingId = action.meta.arg;
        state.actionError = null;
      })
      .addCase(deleteInterviewSessionThunk.fulfilled, (state, action) => {
        state.deletingId = null;
        const deletedId = action.payload;
        state.sessions = state.sessions.filter((s) => s._id !== deletedId);
        if (state.currentSession?._id === deletedId) {
          state.currentSession = null;
        }
        if (state.selectedReport?._id === deletedId) {
          state.selectedReport = null;
        }
      })
      .addCase(deleteInterviewSessionThunk.rejected, (state, action) => {
        state.deletingId = null;
        state.actionError = action.payload;
      });
  },
});

export const {
  clearInterviewErrors,
  setActiveInterviewSession,
  setSelectedInterviewReport,
  resetActiveInterviewSession,
} = interviewSlice.actions;

export default interviewSlice.reducer;
