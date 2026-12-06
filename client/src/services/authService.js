import api from "./api";

export const authService = {
  register: async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    return data.data;
  },
  login: async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    return data.data;
  },
  logout: async () => {
    await api.post("/auth/logout");
  },
  getMe: async () => {
    const { data } = await api.get("/auth/me");
    return data.data.user;
  },
  updateProfile: async (payload) => {
    const { data } = await api.patch("/auth/profile", payload);
    return data.data.user;
  },
  forgotPassword: async (payload) => {
    const { data } = await api.post("/auth/forgot-password", payload);
    return data;
  },
  resetPassword: async (payload) => {
    const { data } = await api.post("/auth/reset-password", payload);
    return data.data;
  },
};
