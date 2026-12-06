import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "smartcv_theme";

const resolveSystemTheme = () => {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const getInitialPreference = () => {
  if (typeof window === "undefined") return "system";
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark" || saved === "system") {
    return saved;
  }
  return "system";
};

const resolveMode = (preference) => {
  if (preference === "light" || preference === "dark") return preference;
  return resolveSystemTheme();
};

const initialPreference = getInitialPreference();

const themeSlice = createSlice({
  name: "theme",
  initialState: {
    preference: initialPreference, // 'light' | 'dark' | 'system'
    mode: resolveMode(initialPreference), // 'light' | 'dark'
  },
  reducers: {
    toggleTheme: (state) => {
      const nextMode = state.mode === "light" ? "dark" : "light";
      state.preference = nextMode;
      state.mode = nextMode;
      localStorage.setItem(STORAGE_KEY, nextMode);
    },
    setTheme: (state, action) => {
      const nextPref = action.payload;
      if (
        nextPref !== "light" &&
        nextPref !== "dark" &&
        nextPref !== "system"
      ) {
        return;
      }
      state.preference = nextPref;
      state.mode = resolveMode(nextPref);
      localStorage.setItem(STORAGE_KEY, nextPref);
    },
    syncSystemTheme: (state) => {
      if (state.preference === "system") {
        state.mode = resolveSystemTheme();
      }
    },
  },
});

export const { toggleTheme, setTheme, syncSystemTheme } = themeSlice.actions;
export default themeSlice.reducer;
