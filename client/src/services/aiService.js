import api from "./api";

export const aiService = {
  generateSummary: async (payload) => {
    const { data } = await api.post("/ai/summary", payload);
    return data.data.summary;
  },
  improveContent: async (payload) => {
    const { data } = await api.post("/ai/improve", payload);
    return data.data.improvedContent;
  },
  improveContentWithDetails: async (payload) => {
    const { data } = await api.post("/ai/improve", payload);
    const result = data?.data || {};
    return {
      improvedContent: result.improvedContent ?? "",
      beforeContent: result.beforeContent ?? payload?.content ?? "",
      changesSummary: result.changesSummary ?? "",
    };
  },
  generateExperienceBullets: async (payload) => {
    const { data } = await api.post("/ai/experience-bullets", payload);
    return data.data.bullets;
  },
  generateProjectBullets: async (payload) => {
    const { data } = await api.post("/ai/project-bullets", payload);
    return data.data.bullets;
  },
  suggestSkills: async (payload) => {
    const { data } = await api.post("/ai/suggest-skills", payload);
    return data.data.suggestions;
  },
  suggestSkillsWithGap: async (payload) => {
    const { data } = await api.post("/ai/suggest-skills", payload);
    const result = data?.data || {};
    return {
      suggestions: result.suggestions || { technical: [], tools: [] },
      skillGap: result.skillGap || {
        matchedSkills: [],
        missingTechnicalSkills: [],
        missingTools: [],
      },
    };
  },
  analyzeJobDescription: async (payload) => {
    const { data } = await api.post("/ai/analyze-jd", payload);
    return data.data.analysis;
  },
  analyzeResume: async (payload) => {
    const { data } = await api.post("/ai/analyze", payload);
    return data.data.analysis;
  },
  generateCoverLetter: async (payload) => {
    const { data } = await api.post("/ai/cover-letter", payload);
    return data?.data?.coverLetter || null;
  },
};
