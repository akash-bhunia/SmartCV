import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { resumeService } from "../../services/resumeService";

const extractErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

export const fetchResumeVersionsThunk = createAsyncThunk(
  "versions/fetchList",
  async ({ resumeId, page = 1, limit = 20 }, { rejectWithValue }) => {
    try {
      return await resumeService.listResumeVersions(resumeId, { page, limit });
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Failed to load version history"),
      );
    }
  },
);

export const createNamedVersionThunk = createAsyncThunk(
  "versions/createNamed",
  async ({ resumeId, name, notes = "" }, { rejectWithValue }) => {
    try {
      return await resumeService.createNamedResumeVersion(resumeId, {
        name,
        notes,
      });
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Failed to save named version"),
      );
    }
  },
);

export const renameResumeVersionThunk = createAsyncThunk(
  "versions/rename",
  async ({ resumeId, versionId, name, notes }, { rejectWithValue }) => {
    try {
      return await resumeService.renameResumeVersion(resumeId, versionId, {
        name,
        notes,
      });
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Failed to rename version"),
      );
    }
  },
);

export const deleteResumeVersionThunk = createAsyncThunk(
  "versions/delete",
  async ({ resumeId, versionId }, { rejectWithValue }) => {
    try {
      return await resumeService.deleteResumeVersion(resumeId, versionId);
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Failed to delete version"),
      );
    }
  },
);

export const compareResumeVersionsThunk = createAsyncThunk(
  "versions/compare",
  async ({ resumeId, fromId, toId }, { rejectWithValue }) => {
    try {
      return await resumeService.compareResumeVersions(resumeId, fromId, toId);
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Failed to compare versions"),
      );
    }
  },
);

export const restoreResumeVersionThunk = createAsyncThunk(
  "versions/restore",
  async ({ resumeId, versionId }, { rejectWithValue }) => {
    try {
      return await resumeService.restoreResumeVersion(resumeId, versionId);
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, "Failed to restore version"),
      );
    }
  },
);

const versionSlice = createSlice({
  name: "versions",
  initialState: {
    items: [],
    latestVersionId: null,
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
    comparison: null,
    loading: false,
    savingNamed: false,
    renamingId: null,
    deletingId: null,
    comparing: false,
    restoring: false,
    error: null,
    comparisonError: null,
  },
  reducers: {
    clearVersionComparison: (state) => {
      state.comparison = null;
      state.comparisonError = null;
    },
    clearVersionError: (state) => {
      state.error = null;
      state.comparisonError = null;
    },
    resetVersionState: (state) => {
      state.items = [];
      state.latestVersionId = null;
      state.pagination = { page: 1, limit: 20, total: 0, totalPages: 1 };
      state.comparison = null;
      state.loading = false;
      state.savingNamed = false;
      state.renamingId = null;
      state.deletingId = null;
      state.comparing = false;
      state.restoring = false;
      state.error = null;
      state.comparisonError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResumeVersionsThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchResumeVersionsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.versions ?? [];
        state.latestVersionId = action.payload?.latestVersionId ?? null;
        state.pagination = action.payload?.pagination ?? state.pagination;
      })
      .addCase(fetchResumeVersionsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createNamedVersionThunk.pending, (state) => {
        state.savingNamed = true;
        state.error = null;
      })
      .addCase(createNamedVersionThunk.fulfilled, (state, action) => {
        state.savingNamed = false;
        if (action.payload) {
          state.items = [action.payload, ...state.items];
          state.latestVersionId = action.payload._id;
          state.pagination = {
            ...state.pagination,
            total: (state.pagination?.total ?? 0) + 1,
          };
        }
      })
      .addCase(createNamedVersionThunk.rejected, (state, action) => {
        state.savingNamed = false;
        state.error = action.payload;
      })
      .addCase(renameResumeVersionThunk.pending, (state, action) => {
        state.renamingId = action.meta.arg?.versionId ?? null;
        state.error = null;
      })
      .addCase(renameResumeVersionThunk.fulfilled, (state, action) => {
        state.renamingId = null;
        const updated = action.payload;
        if (updated?._id) {
          state.items = state.items.map((item) =>
            item._id === updated._id ? { ...item, ...updated } : item,
          );
        }
      })
      .addCase(renameResumeVersionThunk.rejected, (state, action) => {
        state.renamingId = null;
        state.error = action.payload;
      })
      .addCase(deleteResumeVersionThunk.pending, (state, action) => {
        state.deletingId = action.meta.arg?.versionId ?? null;
        state.error = null;
      })
      .addCase(deleteResumeVersionThunk.fulfilled, (state, action) => {
        state.deletingId = null;
        const deletedId = action.payload?.deletedVersionId;
        if (Array.isArray(action.payload?.versions)) {
          state.items = action.payload.versions;
          state.latestVersionId = action.payload.versions[0]?._id ?? null;
        } else if (deletedId) {
          state.items = state.items.filter((item) => item._id !== deletedId);
        }
        state.pagination = {
          ...state.pagination,
          total: Math.max(0, (state.pagination?.total ?? 1) - 1),
        };
      })
      .addCase(deleteResumeVersionThunk.rejected, (state, action) => {
        state.deletingId = null;
        state.error = action.payload;
      })
      .addCase(compareResumeVersionsThunk.pending, (state) => {
        state.comparing = true;
        state.comparisonError = null;
      })
      .addCase(compareResumeVersionsThunk.fulfilled, (state, action) => {
        state.comparing = false;
        state.comparison = action.payload;
      })
      .addCase(compareResumeVersionsThunk.rejected, (state, action) => {
        state.comparing = false;
        state.comparisonError = action.payload;
      })
      .addCase(restoreResumeVersionThunk.pending, (state) => {
        state.restoring = true;
        state.error = null;
      })
      .addCase(restoreResumeVersionThunk.fulfilled, (state, action) => {
        state.restoring = false;
        if (Array.isArray(action.payload?.versions)) {
          state.items = action.payload.versions;
          state.latestVersionId = action.payload.versions[0]?._id ?? null;
        }
      })
      .addCase(restoreResumeVersionThunk.rejected, (state, action) => {
        state.restoring = false;
        state.error = action.payload;
      });
  },
});

export const { clearVersionComparison, clearVersionError, resetVersionState } =
  versionSlice.actions;

export default versionSlice.reducer;
