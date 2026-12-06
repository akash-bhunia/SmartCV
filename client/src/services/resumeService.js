import api from "./api";

export const resumeService = {
  async listResumes(search = "") {
    const trimmed = typeof search === "string" ? search.trim() : "";
    const config = trimmed ? { params: { search: trimmed } } : undefined;
    const response = await api.get("/resumes", config);
    return response.data?.data?.resumes ?? [];
  },

  async createResume(payload) {
    const response = await api.post("/resumes", payload);
    return response.data?.data?.resume;
  },

  async getResumeById(id) {
    const response = await api.get(`/resumes/${id}`);
    return response.data?.data?.resume;
  },

  async updateResume(id, payload) {
    const response = await api.put(`/resumes/${id}`, payload);
    return response.data?.data?.resume;
  },

  async duplicateResume(id) {
    const response = await api.post(`/resumes/${id}/duplicate`);
    return response.data?.data?.resume;
  },

  async deleteResume(id) {
    const response = await api.delete(`/resumes/${id}`);
    return response.data?.data ?? null;
  },

  async listResumeVersions(id, { page = 1, limit = 20 } = {}) {
    const response = await api.get(`/resumes/${id}/versions`, {
      params: { page, limit },
    });
    return (
      response.data?.data ?? {
        versions: [],
        latestVersionId: null,
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      }
    );
  },

  async createNamedResumeVersion(id, payload) {
    const response = await api.post(`/resumes/${id}/versions`, payload);
    return response.data?.data?.version;
  },

  async getResumeVersionById(id, versionId) {
    const response = await api.get(`/resumes/${id}/versions/${versionId}`);
    return response.data?.data?.version;
  },

  async renameResumeVersion(id, versionId, payload) {
    const response = await api.patch(
      `/resumes/${id}/versions/${versionId}`,
      payload,
    );
    return response.data?.data?.version;
  },

  async deleteResumeVersion(id, versionId) {
    const response = await api.delete(`/resumes/${id}/versions/${versionId}`);
    return response.data?.data ?? null;
  },

  async compareResumeVersions(id, fromId, toId) {
    const response = await api.get(`/resumes/${id}/versions/compare`, {
      params: { from: fromId, to: toId },
    });
    return response.data?.data?.comparison;
  },

  async restoreResumeVersion(id, versionId) {
    const response = await api.post(
      `/resumes/${id}/versions/${versionId}/restore`,
    );
    return response.data?.data;
  },
};
