import { configureStore, combineReducers } from "@reduxjs/toolkit";

import themeReducer from "../features/theme/themeSlice";
import toastReducer from "../features/toast/toastSlice";
import resumeReducer from "../features/resumes/resumeSlice";
import authReducer, {
  loginThunk,
  registerThunk,
  logoutThunk,
} from "../features/auth/authSlice";
import editorReducer from "../features/editor/editorSlice";
import aiReducer from "../features/ai/aiSlice";
import applicationsReducer from "../features/applications/applicationsSlice";
import versionReducer from "../features/versions/versionSlice";
import interviewReducer from "../features/interview/interviewSlice";
import coverLetterReducer from "../features/coverLetter/coverLetterSlice";

const appReducer = combineReducers({
  theme: themeReducer,
  toast: toastReducer,
  resumes: resumeReducer,
  auth: authReducer,
  editor: editorReducer,
  ai: aiReducer,
  applications: applicationsReducer,
  versions: versionReducer,
  interview: interviewReducer,
  coverLetter: coverLetterReducer,
});

const rootReducer = (state, action) => {
  const isAuthAction = action.type.startsWith("auth/");

  // Ignore old API responses from a previous account session.
  const isAsyncCompletion =
    action.type.endsWith("/fulfilled") || action.type.endsWith("/rejected");

  if (state && !isAuthAction && isAsyncCompletion && action.meta?.requestId) {
    const requestSessionVersion =
      state.auth?.activeRequests?.[action.meta.requestId];

    const currentSessionVersion = state.auth?.sessionVersion;

    if (
      requestSessionVersion === undefined ||
      requestSessionVersion !== currentSessionVersion
    ) {
      return state;
    }
  }

  // Clear account-specific Redux data when the authenticated
  // account changes or the user starts logging out.
  const shouldResetUserData =
    loginThunk.fulfilled.match(action) ||
    registerThunk.fulfilled.match(action) ||
    logoutThunk.pending.match(action);

  if (shouldResetUserData && state) {
    state = {
      ...state,
      resumes: undefined,
      editor: undefined,
      ai: undefined,
      applications: undefined,
      versions: undefined,
      interview: undefined,
      coverLetter: undefined,
    };
  }

  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
});
