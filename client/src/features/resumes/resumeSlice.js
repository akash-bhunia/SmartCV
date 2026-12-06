import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { resumeService } from "../../services/resumeService";

export const fetchResumesThunk = createAsyncThunk(
  "resumes/fetchAll",
  async (search = "", { rejectWithValue }) => {
    try {
      return await resumeService.listResumes(search);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    condition: (_, { getState }) => {
      const { resumes } = getState();

      // Prevent duplicate requests while another fetch is in progress.
      if (resumes?.loading) {
        return false;
      }

      return true;
    },
  },
);

export const createResumeThunk = createAsyncThunk(
  "resumes/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await resumeService.createResume(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const duplicateResumeThunk = createAsyncThunk(
  "resumes/duplicate",
  async (id, { rejectWithValue }) => {
    try {
      return await resumeService.duplicateResume(id);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const deleteResumeThunk = createAsyncThunk(
  "resumes/delete",
  async (id, { rejectWithValue }) => {
    try {
      await resumeService.deleteResume(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

const resumeSlice = createSlice({
  name: "resumes",
  initialState: {
    list: [],
    loading: false,
    hasFetched: false,
    error: null,
  },
  reducers: {
    clearResumes: (state) => {
      state.list = [];
      state.loading = false;
      state.hasFetched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResumesThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchResumesThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.hasFetched = true;
        state.list = action.payload;
      })
      .addCase(fetchResumesThunk.rejected, (state, action) => {
        state.loading = false;
        state.hasFetched = true;
        state.error = action.payload;
      })
      .addCase(createResumeThunk.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(duplicateResumeThunk.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(deleteResumeThunk.fulfilled, (state, action) => {
        state.list = state.list.filter((r) => r._id !== action.payload);
      });
  },
});

export const { clearResumes } = resumeSlice.actions;
export default resumeSlice.reducer;
