import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authService } from "../../services/authService";

const persistSession = ({ user, token }) => {
  if (token) {
    localStorage.setItem("smartcv_token", token);
  }
  return user;
};

const clearSession = () => {
  localStorage.removeItem("smartcv_token");
};

const isRequestFromCurrentSession = (state, requestId) =>
  state.activeRequests[requestId] === state.sessionVersion;

export const registerThunk = createAsyncThunk(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.register(payload);
      return persistSession(data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const loginThunk = createAsyncThunk(
  "auth/login",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.login(payload);
      return persistSession(data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const fetchCurrentUserThunk = createAsyncThunk(
  "auth/fetchMe",
  async (_, { rejectWithValue, getState, requestId }) => {
    try {
      return await authService.getMe();
    } catch (err) {
      // An older request must not clear a newer account's token.
      const authState = getState().auth;

      if (isRequestFromCurrentSession(authState, requestId)) {
        clearSession();
      }

      return rejectWithValue(err.message);
    }
  },
);

export const updateProfileThunk = createAsyncThunk(
  "auth/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.updateProfile(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  try {
    await authService.logout();
  } finally {
    clearSession();
  }
});

const initialState = {
  user: null,
  status: "idle",
  initialized: false,
  error: null,

  // Tracks account changes and pending API requests.
  sessionVersion: 0,
  activeRequests: {},
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    setUserFromReset: (state, action) => {
      state.user = persistSession(action.payload);
      state.status = "succeeded";
      state.error = null;

      // Password-reset session is a new authenticated session.
      state.sessionVersion += 1;
      state.activeRequests = {};
    },
  },

  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.error = null;

        state.sessionVersion += 1;
        state.activeRequests = {};
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Login
      .addCase(loginThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.error = null;

        state.sessionVersion += 1;
        state.activeRequests = {};
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Fetch Current User
      .addCase(fetchCurrentUserThunk.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchCurrentUserThunk.fulfilled, (state, action) => {
        if (!isRequestFromCurrentSession(state, action.meta.requestId)) {
          return;
        }

        state.user = action.payload;
        state.status = "succeeded";
        state.initialized = true;
      })
      .addCase(fetchCurrentUserThunk.rejected, (state, action) => {
        if (!isRequestFromCurrentSession(state, action.meta.requestId)) {
          return;
        }

        state.user = null;
        state.status = "idle";
        state.initialized = true;
      })

      // Update Profile
      .addCase(updateProfileThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        if (!isRequestFromCurrentSession(state, action.meta.requestId)) {
          return;
        }

        state.user = action.payload;
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(updateProfileThunk.rejected, (state, action) => {
        if (!isRequestFromCurrentSession(state, action.meta.requestId)) {
          return;
        }

        state.status = "failed";
        state.error = action.payload;
      })

      // Logout: invalidate the old session immediately.
      .addCase(logoutThunk.pending, (state) => {
        state.user = null;
        state.status = "idle";
        state.error = null;

        state.sessionVersion += 1;
        state.activeRequests = {};
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        state.error = null;
      })
      .addCase(logoutThunk.rejected, (state) => {
        // Local logout must remain effective even if the server request fails.
        state.user = null;
        state.status = "idle";
        state.error = null;
      })

      // Track all Redux Toolkit async requests.
      .addMatcher(
        (action) =>
          Boolean(action.meta?.requestId) && action.type.endsWith("/pending"),
        (state, action) => {
          state.activeRequests[action.meta.requestId] = state.sessionVersion;
        },
      )
      .addMatcher(
        (action) =>
          Boolean(action.meta?.requestId) &&
          (action.type.endsWith("/fulfilled") ||
            action.type.endsWith("/rejected")),
        (state, action) => {
          delete state.activeRequests[action.meta.requestId];
        },
      );
  },
});

export const { clearAuthError, setUserFromReset } = authSlice.actions;

export default authSlice.reducer;
