import { createSlice } from "@reduxjs/toolkit";

const toastSlice = createSlice({
  name: "toast",
  initialState: {
    items: [],
  },
  reducers: {
    addToast: (state, action) => {
      const id = Date.now().toString();
      state.items.push({
        id,
        type: action.payload.type || "info", // 'success' | 'error' | 'info'
        message: action.payload.message,
      });
    },
    removeToast: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export default toastSlice.reducer;
