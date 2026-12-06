import api from "./api";

export const atsService = {
  async extractResumeFile(file) {
    const formData = new FormData();
    formData.append("resumeFile", file);
    const { data } = await api.post("/ats/extract-resume", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data?.data ?? data;
  },

  async simulate(payload) {
    const { data } = await api.post("/ats/simulate", payload);
    return data?.data ?? data;
  },

  async listSimulations({ resumeId = null, page = 1, limit = 15 } = {}) {
    const params = { page, limit };
    if (resumeId) params.resumeId = resumeId;
    const { data } = await api.get("/ats/simulations", { params });
    return data?.data ?? data;
  },

  async getSimulationById(simulationId) {
    const { data } = await api.get(`/ats/simulations/${simulationId}`);
    return data?.data?.simulation ?? data?.data ?? data;
  },

  async decideRecommendation(simulationId, recommendationId, payload) {
    const { data } = await api.patch(
      `/ats/simulations/${simulationId}/recommendations/${recommendationId}`,
      payload,
    );
    return data?.data?.simulation ?? data?.data ?? data;
  },

  async applyRecommendations(simulationId, payload = {}) {
    const { data } = await api.post(
      `/ats/simulations/${simulationId}/apply`,
      payload,
    );
    return data?.data ?? data;
  },
};

export default atsService;
