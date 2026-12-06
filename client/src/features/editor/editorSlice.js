import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { resumeService } from "../../services/resumeService";

export const DEFAULT_SECTION_ORDER = [
  "personalInfo",
  "summary",
  "experience",
  "projects",
  "education",
  "skills",
  "certifications",
  "achievements",
  "languages",
  "customSections",
];

const MAX_UNDO_HISTORY = 10;

const normalizeResume = (doc) => ({
  ...doc,
  title: doc.title || "Untitled Resume",
  targetRole: doc.targetRole || "Software Developer",
  template: doc.template || "Modern Professional",
  sectionOrder:
    Array.isArray(doc.sectionOrder) && doc.sectionOrder.length > 0
      ? doc.sectionOrder
      : DEFAULT_SECTION_ORDER,
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    headline: "",
    website: "",
    linkedin: "",
    github: "",
    ...(doc.personalInfo || {}),
  },
  summary: doc.summary || "",
  workExperience: Array.isArray(doc.workExperience) ? doc.workExperience : [],
  projects: Array.isArray(doc.projects) ? doc.projects : [],
  education: Array.isArray(doc.education) ? doc.education : [],
  skills: {
    technical: Array.isArray(doc.skills?.technical) ? doc.skills.technical : [],
    tools: Array.isArray(doc.skills?.tools) ? doc.skills.tools : [],
    soft: Array.isArray(doc.skills?.soft) ? doc.skills.soft : [],
  },
  certifications: Array.isArray(doc.certifications) ? doc.certifications : [],
  achievements: Array.isArray(doc.achievements) ? doc.achievements : [],
  languages: Array.isArray(doc.languages) ? doc.languages : [],
  customSections: Array.isArray(doc.customSections) ? doc.customSections : [],
});

const pushUndoSnapshot = (state) => {
  if (!state.currentResume) return;
  const snapshot = JSON.parse(JSON.stringify(state.currentResume));
  state.undoStack = [
    ...state.undoStack.slice(-(MAX_UNDO_HISTORY - 1)),
    snapshot,
  ];
};

export const loadResumeForEditorThunk = createAsyncThunk(
  "editor/loadResume",
  async (resumeId, { rejectWithValue }) => {
    try {
      const data = await resumeService.getResumeById(resumeId);
      return normalizeResume(data);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const saveResumeThunk = createAsyncThunk(
  "editor/saveResume",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { currentResume } = getState().editor;
      if (!currentResume?._id) {
        throw new Error("No active resume loaded");
      }

      const payload = {
        title: currentResume.title,
        targetRole: currentResume.targetRole,
        template: currentResume.template,
        sectionOrder: currentResume.sectionOrder,
        personalInfo: currentResume.personalInfo,
        summary: currentResume.summary,
        workExperience: currentResume.workExperience,
        projects: currentResume.projects,
        education: currentResume.education,
        skills: currentResume.skills,
        certifications: currentResume.certifications,
        achievements: currentResume.achievements,
        languages: currentResume.languages,
        customSections: currentResume.customSections,
      };

      const updated = await resumeService.updateResume(
        currentResume._id,
        payload,
      );
      return normalizeResume(updated);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

const editorSlice = createSlice({
  name: "editor",
  initialState: {
    currentResume: null,
    undoStack: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    saveStatus: "saved", // 'saved' | 'dirty' | 'saving' | 'error'
    error: null,
    lastSavedAt: null,
  },
  reducers: {
    clearEditorState: (state) => {
      state.currentResume = null;
      state.undoStack = [];
      state.status = "idle";
      state.saveStatus = "saved";
      state.error = null;
      state.lastSavedAt = null;
    },
    clearUndoHistory: (state) => {
      state.undoStack = [];
    },
    applyRestoredResume: (state, action) => {
      if (!action.payload) return;
      state.currentResume = normalizeResume(action.payload);
      state.undoStack = [];
      state.status = "succeeded";
      state.saveStatus = "saved";
      state.error = null;
      state.lastSavedAt = new Date().toISOString();
    },
    undoLastChange: (state) => {
      if (!state.undoStack.length) return;
      const previous = state.undoStack.pop();
      state.currentResume = previous;
      state.saveStatus = "dirty";
    },
    setResumeMeta: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      Object.assign(state.currentResume, action.payload);
      state.saveStatus = "dirty";
    },
    updatePersonalInfo: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.personalInfo = {
        ...state.currentResume.personalInfo,
        ...action.payload,
      };
      state.saveStatus = "dirty";
    },
    updateSummary: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.summary = action.payload;
      state.saveStatus = "dirty";
    },
    moveSectionOrder: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      const { index, direction } = action.payload; // direction: 'up' | 'down'
      const order = [...state.currentResume.sectionOrder];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= order.length) return;
      const [moved] = order.splice(index, 1);
      order.splice(targetIndex, 0, moved);
      state.currentResume.sectionOrder = order;
      state.saveStatus = "dirty";
    },
    removeSectionFromOrder: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.sectionOrder =
        state.currentResume.sectionOrder.filter(
          (key) => key !== action.payload,
        );
      state.saveStatus = "dirty";
    },
    restoreSectionToOrder: (state, action) => {
      if (!state.currentResume) return;
      const key = action.payload;
      if (!state.currentResume.sectionOrder.includes(key)) {
        pushUndoSnapshot(state);
        state.currentResume.sectionOrder.push(key);
        state.saveStatus = "dirty";
      }
    },
    // Work Experience
    addExperience: (state) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.workExperience.push({
        company: "",
        role: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        bullets: [""],
      });
      state.saveStatus = "dirty";
    },
    updateExperience: (state, action) => {
      if (!state.currentResume) return;
      const { index, field, value } = action.payload;
      if (!state.currentResume.workExperience[index]) return;
      state.currentResume.workExperience[index][field] = value;
      state.saveStatus = "dirty";
    },
    removeExperience: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.workExperience.splice(action.payload, 1);
      state.saveStatus = "dirty";
    },
    duplicateExperience: (state, action) => {
      if (!state.currentResume) return;
      const idx = action.payload;
      const item = state.currentResume.workExperience[idx];
      if (!item) return;
      pushUndoSnapshot(state);
      const cloned = JSON.parse(JSON.stringify(item));
      cloned.role = cloned.role ? `${cloned.role} (Copy)` : "Role (Copy)";
      state.currentResume.workExperience.splice(idx + 1, 0, cloned);
      state.saveStatus = "dirty";
    },
    // Projects
    addProject: (state) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.projects.push({
        name: "",
        techStack: [],
        liveUrl: "",
        repoUrl: "",
        bullets: [""],
      });
      state.saveStatus = "dirty";
    },
    updateProject: (state, action) => {
      if (!state.currentResume) return;
      const { index, field, value } = action.payload;
      if (!state.currentResume.projects[index]) return;
      state.currentResume.projects[index][field] = value;
      state.saveStatus = "dirty";
    },
    removeProject: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.projects.splice(action.payload, 1);
      state.saveStatus = "dirty";
    },
    duplicateProject: (state, action) => {
      if (!state.currentResume) return;
      const idx = action.payload;
      const item = state.currentResume.projects[idx];
      if (!item) return;
      pushUndoSnapshot(state);
      const cloned = JSON.parse(JSON.stringify(item));
      cloned.name = cloned.name ? `${cloned.name} (Copy)` : "Project (Copy)";
      state.currentResume.projects.splice(idx + 1, 0, cloned);
      state.saveStatus = "dirty";
    },
    // Education
    addEducation: (state) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.education.push({
        institution: "",
        degree: "",
        field: "",
        startDate: "",
        endDate: "",
        score: "",
      });
      state.saveStatus = "dirty";
    },
    updateEducation: (state, action) => {
      if (!state.currentResume) return;
      const { index, field, value } = action.payload;
      if (!state.currentResume.education[index]) return;
      state.currentResume.education[index][field] = value;
      state.saveStatus = "dirty";
    },
    removeEducation: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.education.splice(action.payload, 1);
      state.saveStatus = "dirty";
    },
    // Skills
    updateSkillGroup: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      const { group, items } = action.payload; // 'technical' | 'tools' | 'soft'
      state.currentResume.skills[group] = items;
      state.saveStatus = "dirty";
    },
    // Certifications
    addCertification: (state) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.certifications.push({
        title: "",
        issuer: "",
        date: "",
        credentialUrl: "",
      });
      state.saveStatus = "dirty";
    },
    updateCertification: (state, action) => {
      if (!state.currentResume) return;
      const { index, field, value } = action.payload;
      if (!state.currentResume.certifications[index]) return;
      state.currentResume.certifications[index][field] = value;
      state.saveStatus = "dirty";
    },
    removeCertification: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.certifications.splice(action.payload, 1);
      state.saveStatus = "dirty";
    },
    // Achievements
    updateAchievementsList: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.achievements = action.payload;
      state.saveStatus = "dirty";
    },
    // Languages
    addLanguage: (state) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.languages.push({
        language: "",
        proficiency: "Fluent",
      });
      state.saveStatus = "dirty";
    },
    updateLanguage: (state, action) => {
      if (!state.currentResume) return;
      const { index, field, value } = action.payload;
      if (!state.currentResume.languages[index]) return;
      state.currentResume.languages[index][field] = value;
      state.saveStatus = "dirty";
    },
    removeLanguage: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.languages.splice(action.payload, 1);
      state.saveStatus = "dirty";
    },
    // Custom Sections
    addCustomSection: (state) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.customSections.push({
        id: `custom_${Date.now()}`,
        title: "Custom Section",
        items: [""],
      });
      const key = "customSections";
      if (!state.currentResume.sectionOrder.includes(key)) {
        state.currentResume.sectionOrder.push(key);
      }
      state.saveStatus = "dirty";
    },
    updateCustomSection: (state, action) => {
      if (!state.currentResume) return;
      const { index, field, value } = action.payload;
      if (!state.currentResume.customSections[index]) return;
      state.currentResume.customSections[index][field] = value;
      state.saveStatus = "dirty";
    },
    removeCustomSection: (state, action) => {
      if (!state.currentResume) return;
      pushUndoSnapshot(state);
      state.currentResume.customSections.splice(action.payload, 1);
      state.saveStatus = "dirty";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadResumeForEditorThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadResumeForEditorThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentResume = action.payload;
        state.undoStack = [];
        state.saveStatus = "saved";
      })
      .addCase(loadResumeForEditorThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(saveResumeThunk.pending, (state) => {
        state.saveStatus = "saving";
      })
      .addCase(saveResumeThunk.fulfilled, (state, action) => {
        state.saveStatus = "saved";
        state.lastSavedAt = new Date().toISOString();
        state.currentResume = {
          ...state.currentResume,
          updatedAt: action.payload.updatedAt,
        };
      })
      .addCase(saveResumeThunk.rejected, (state, action) => {
        state.saveStatus = "error";
        state.error = action.payload;
      });
  },
});

export const {
  clearEditorState,
  clearUndoHistory,
  applyRestoredResume,
  undoLastChange,
  setResumeMeta,
  updatePersonalInfo,
  updateSummary,
  moveSectionOrder,
  removeSectionFromOrder,
  restoreSectionToOrder,
  addExperience,
  updateExperience,
  removeExperience,
  duplicateExperience,
  addProject,
  updateProject,
  removeProject,
  duplicateProject,
  addEducation,
  updateEducation,
  removeEducation,
  updateSkillGroup,
  addCertification,
  updateCertification,
  removeCertification,
  updateAchievementsList,
  addLanguage,
  updateLanguage,
  removeLanguage,
  addCustomSection,
  updateCustomSection,
  removeCustomSection,
} = editorSlice.actions;

export default editorSlice.reducer;
