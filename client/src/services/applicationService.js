import api from "./api";

const ALLOWED_SORT_VALUES = new Set([
  "newest",
  "oldest",
  "applicationDateDesc",
  "applicationDateAsc",
  "interviewDate",
  "companyAsc",
]);

export const applicationService = {
  async listApplications(filters = {}) {
    const params = {};

    if (typeof filters.search === "string" && filters.search.trim()) {
      params.search = filters.search.trim();
    }

    if (
      typeof filters.status === "string" &&
      filters.status.trim() &&
      filters.status.trim().toLowerCase() !== "all"
    ) {
      params.status = filters.status.trim();
    }

    if (typeof filters.resumeId === "string" && filters.resumeId.trim()) {
      params.resumeId = filters.resumeId.trim();
    }

    const rawSort =
      typeof filters.sortBy === "string" ? filters.sortBy.trim() : "";
    params.sortBy = ALLOWED_SORT_VALUES.has(rawSort) ? rawSort : "newest";

    const res = await api.get("/applications", { params });
    return res.data?.data?.applications ?? [];
  },

  async getStats() {
    const res = await api.get("/applications/stats");
    return (
      res.data?.data?.stats ?? {
        total: 0,
        activePipeline: 0,
        upcomingInterviewsCount: 0,
        byStatus: {
          Applied: 0,
          Shortlisted: 0,
          Interview: 0,
          Rejected: 0,
          Offered: 0,
        },
        upcomingInterviews: [],
      }
    );
  },

  async createApplication(payload) {
    const res = await api.post("/applications", payload);
    return res.data?.data?.application;
  },

  async updateApplication(id, updates) {
    const res = await api.put(`/applications/${id}`, updates);
    return res.data?.data?.application;
  },

  async deleteApplication(id) {
    const res = await api.delete(`/applications/${id}`);
    return res.data;
  },
};
