import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { applicationService } from "../../services/applicationService";

export const APPLICATION_STATUS_LIST = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Rejected",
  "Offered",
];

const DEFAULT_STATS = {
  total: 0,
  activePipeline: 0,
  upcomingInterviewsCount: 0,
  byStatus: {
    Applied: 0,
    Shortlisted: 0,
    Interview: 0,
    Rejected: 0,
    Offered: 0,
  },
  upcomingInterviews: [],
};

export const fetchApplicationsThunk = createAsyncThunk(
  "applications/fetchAll",
  async (overrideFilters = null, { getState, rejectWithValue }) => {
    try {
      const stateFilters = getState().applications.filters;

      const mergedFilters = {
        ...stateFilters,
        ...(overrideFilters && typeof overrideFilters === "object"
          ? overrideFilters
          : {}),
      };

      return await applicationService.listApplications(mergedFilters);
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err.message ||
          "Failed to load applications.",
      );
    }
  },
);

export const fetchApplicationStatsThunk = createAsyncThunk(
  "applications/fetchStats",
  async (_, { rejectWithValue }) => {
    try {
      return await applicationService.getStats();
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err.message ||
          "Failed to load application statistics.",
      );
    }
  },
);

export const createApplicationThunk = createAsyncThunk(
  "applications/create",
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const created = await applicationService.createApplication(payload);

      await Promise.all([
        dispatch(fetchApplicationsThunk()),
        dispatch(fetchApplicationStatsThunk()),
      ]);

      return created;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err.message ||
          "Failed to create application.",
      );
    }
  },
);

export const updateApplicationThunk = createAsyncThunk(
  "applications/update",
  async ({ id, updates }, { dispatch, rejectWithValue }) => {
    try {
      const updated = await applicationService.updateApplication(id, updates);

      await Promise.all([
        dispatch(fetchApplicationsThunk()),
        dispatch(fetchApplicationStatsThunk()),
      ]);

      return updated;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err.message ||
          "Failed to update application.",
      );
    }
  },
);

export const deleteApplicationThunk = createAsyncThunk(
  "applications/delete",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await applicationService.deleteApplication(id);

      await Promise.all([
        dispatch(fetchApplicationsThunk()),
        dispatch(fetchApplicationStatsThunk()),
      ]);

      return id;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err.message ||
          "Failed to delete application.",
      );
    }
  },
);

const initialState = {
  items: [],
  stats: DEFAULT_STATS,

  filters: {
    search: "",
    status: "All",
    resumeId: "",
    sortBy: "newest",
  },

  viewMode: "kanban",
  loading: false,
  statsLoading: false,
  submitting: false,
  error: null,

  // Track the latest request for each fetch operation.
  listRequestId: null,
  statsRequestId: null,
};

const applicationsSlice = createSlice({
  name: "applications",
  initialState,

  reducers: {
    setApplicationFilters: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },

    resetApplicationFilters: (state) => {
      state.filters = {
        search: "",
        status: "All",
        resumeId: "",
        sortBy: "newest",
      };
    },

    setViewMode: (state, action) => {
      if (action.payload === "kanban" || action.payload === "table") {
        state.viewMode = action.payload;
      }
    },

    clearApplications: (state) => {
      state.items = [];
      state.stats = DEFAULT_STATS;
      state.error = null;
      state.loading = false;
      state.statsLoading = false;
      state.submitting = false;
      state.listRequestId = null;
      state.statsRequestId = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch applications list
      .addCase(fetchApplicationsThunk.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.listRequestId = action.meta.requestId;
      })

      .addCase(fetchApplicationsThunk.fulfilled, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
        state.listRequestId = null;
      })

      .addCase(fetchApplicationsThunk.rejected, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.error =
          action.payload ||
          action.error?.message ||
          "Failed to load applications.";
        state.listRequestId = null;
      })

      // Fetch application statistics
      .addCase(fetchApplicationStatsThunk.pending, (state, action) => {
        state.statsLoading = true;
        state.statsRequestId = action.meta.requestId;
      })

      .addCase(fetchApplicationStatsThunk.fulfilled, (state, action) => {
        if (state.statsRequestId !== action.meta.requestId) return;

        state.statsLoading = false;
        state.stats = {
          ...DEFAULT_STATS,
          ...action.payload,
          byStatus: {
            ...DEFAULT_STATS.byStatus,
            ...(action.payload?.byStatus || {}),
          },
          upcomingInterviews: Array.isArray(action.payload?.upcomingInterviews)
            ? action.payload.upcomingInterviews
            : [],
        };
        state.statsRequestId = null;
      })

      .addCase(fetchApplicationStatsThunk.rejected, (state, action) => {
        if (state.statsRequestId !== action.meta.requestId) return;

        state.statsLoading = false;
        state.statsRequestId = null;
      })

      // Create application
      .addCase(createApplicationThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })

      .addCase(createApplicationThunk.fulfilled, (state) => {
        state.submitting = false;
      })

      .addCase(createApplicationThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })

      // Update application
      .addCase(updateApplicationThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })

      .addCase(updateApplicationThunk.fulfilled, (state) => {
        state.submitting = false;
      })

      .addCase(updateApplicationThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })

      // Delete application
      .addCase(deleteApplicationThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })

      .addCase(deleteApplicationThunk.fulfilled, (state) => {
        state.submitting = false;
      })

      .addCase(deleteApplicationThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      });
  },
});

export const {
  setApplicationFilters,
  resetApplicationFilters,
  setViewMode,
  clearApplications,
} = applicationsSlice.actions;

export default applicationsSlice.reducer;
