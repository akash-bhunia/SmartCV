import api from "./api";

export const interviewService = {
  async createSession(payload) {
    const response = await api.post("/interviews", payload);
    return response.data?.data?.session;
  },

  async listSessions() {
    const response = await api.get("/interviews");
    return response.data?.data?.sessions ?? [];
  },

  async getSessionById(sessionId) {
    const response = await api.get(`/interviews/${sessionId}`);
    return response.data?.data?.session;
  },

  async submitAnswer(sessionId, payload) {
    const response = await api.post(`/interviews/${sessionId}/answer`, payload);
    return response.data?.data ?? null;
  },

  async completeSession(sessionId) {
    const response = await api.post(`/interviews/${sessionId}/complete`);
    return response.data?.data?.session;
  },

  async deleteSession(sessionId) {
    const response = await api.delete(`/interviews/${sessionId}`);
    return response.data?.data ?? null;
  },
};
