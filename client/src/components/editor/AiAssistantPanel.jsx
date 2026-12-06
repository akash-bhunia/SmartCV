import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Sparkles,
  Wand2,
  ListChecks,
  Cpu,
  Briefcase,
  ClipboardCheck,
  Check,
  Plus,
  Copy,
  Target,
  RotateCcw,
} from "lucide-react";
import {
  generateSummaryThunk,
  improveContentThunk,
  generateExperienceBulletsThunk,
  generateProjectBulletsThunk,
  suggestSkillsThunk,
  analyzeJdThunk,
  analyzeResumeThunk,
  clearGeneratedSummary,
  clearImprovedText,
  clearGeneratedBullets,
  clearJdAnalysis,
  clearResumeAnalysis,
} from "../../features/ai/aiSlice";
import {
  updateSummary,
  updateSkillGroup,
  addExperience,
  updateExperience,
  addProject,
  updateProject,
} from "../../features/editor/editorSlice";
import { addToast } from "../../features/toast/toastSlice";

const sanitizeSingleBullet = (raw) => {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/^[•\-*▪▸►●]+\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
};

const buildFreshBulletsList = (incomingList = []) => {
  const seen = new Set();
  const fresh = [];

  for (const raw of Array.isArray(incomingList) ? incomingList : []) {
    const cleaned = sanitizeSingleBullet(raw);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    fresh.push(cleaned);
  }

  return fresh;
};

const parseCleanCommaList = (rawText) => {
  const seen = new Set();
  const result = [];
  for (const token of String(rawText || "").split(",")) {
    const cleaned = token.replace(/\s+/g, " ").trim();
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    result.push(cleaned);
  }
  return result;
};

const asSafeString = (val) => (typeof val === "string" ? val.trim() : "");

const asSafeStringArray = (arr) =>
  Array.isArray(arr)
    ? arr
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

const formatCustomSectionEntry = (sec) => {
  if (!sec || typeof sec !== "object") return "";
  const title = asSafeString(sec.title);
  const directStrings = asSafeStringArray(sec.items);
  const bulletStrings = asSafeStringArray(sec.bullets);
  const objectItems = Array.isArray(sec.items)
    ? sec.items
        .filter((it) => it && typeof it === "object")
        .map((it) =>
          [
            asSafeString(it.title),
            asSafeString(it.subtitle),
            asSafeString(it.description),
            ...asSafeStringArray(it.bullets),
          ]
            .filter(Boolean)
            .join(" - "),
        )
        .filter(Boolean)
    : [];
  const entryText = [
    asSafeString(sec.subtitle),
    asSafeString(sec.description),
    ...directStrings,
    ...bulletStrings,
    ...objectItems,
  ]
    .filter(Boolean)
    .join(" | ");

  if (!title && !entryText) return "";
  return entryText ? `${title || "Section"}: ${entryText}` : title;
};

const formatCategoryLabel = (category = "") => {
  const map = {
    high: "High Priority",
    content: "Content Improvements",
    ats: "ATS Improvements",
    skills: "Skills Improvements",
    structure: "Structure & Sections",
    jd_alignment: "JD Alignment",
  };
  return map[category] || "Recommendations";
};

const formatSectionStatusBadge = (status = "") => {
  const normalized = asSafeString(status).toLowerCase();
  if (normalized === "strong") {
    return {
      label: "Strong",
      className:
        "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/70",
    };
  }
  if (normalized === "missing") {
    return {
      label: "Missing",
      className:
        "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/70",
    };
  }
  return {
    label: normalized ? "Needs Work" : "",
    className:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/70",
  };
};

const ANALYSIS_SECTION_TABS = [
  { id: "resume_overview", label: "Overview" },
  { id: "ats", label: "ATS" },
  { id: "content_quality", label: "Content Quality" },
  { id: "skills_gap", label: "Skills Gap" },
  { id: "recommendations", label: "Recommendations" },
];

const DEFAULT_FOCUS_AREAS = [
  "resume_overview",
  "ats",
  "content_quality",
  "skills_gap",
  "recommendations",
];

export default function AiAssistantPanel() {
  const dispatch = useDispatch();
  const resume = useSelector((state) => state.editor.currentResume);
  const {
    loading,
    error,
    generatedSummary,
    improvedText,
    beforeContent,
    changesSummary,
    generatedBullets,
    skillSuggestions,
    skillGap,
    jdAnalysis,
    resumeAnalysis,
  } = useSelector((state) => state.ai);

  const [tab, setTab] = useState("summary");
  const [bulletKind, setBulletKind] = useState("experience");
  const [bulletTitle, setBulletTitle] = useState("");
  const [bulletTechStack, setBulletTechStack] = useState("");
  const [bulletCompany, setBulletCompany] = useState("");
  const [bulletExperienceSkills, setBulletExperienceSkills] = useState("");
  const [bulletNotes, setBulletNotes] = useState("");
  const [targetItemIndex, setTargetItemIndex] = useState("new");
  const [improveDraft, setImproveDraft] = useState("");
  const [jdText, setJdText] = useState("");
  const [analysisJdText, setAnalysisJdText] = useState("");
  const [analysisSectionTab, setAnalysisSectionTab] =
    useState("resume_overview");

  if (!resume) return null;

  const resumeId = resume._id || resume.id || null;
  const targetRole =
    asSafeString(resume.targetRole) ||
    asSafeString(resume.personalInfo?.headline) ||
    "Software Developer";
  const currentSkills = [
    ...asSafeStringArray(resume.skills?.technical),
    ...asSafeStringArray(resume.skills?.tools),
  ];

  const existingItems =
    bulletKind === "project"
      ? Array.isArray(resume.projects)
        ? resume.projects
        : []
      : Array.isArray(resume.workExperience)
        ? resume.workExperience
        : [];

  const buildFullResumeSnapshot = () => {
    const info =
      resume.personalInfo && typeof resume.personalInfo === "object"
        ? resume.personalInfo
        : {};
    const skillsObj =
      resume.skills && typeof resume.skills === "object" ? resume.skills : {};

    return {
      title: asSafeString(resume.title),
      targetRole: asSafeString(resume.targetRole),
      headline: asSafeString(info.headline) || asSafeString(resume.headline),
      summary: asSafeString(resume.summary),
      personalInfo: {
        fullName: asSafeString(info.fullName),
        email: asSafeString(info.email),
        phone: asSafeString(info.phone),
        location: asSafeString(info.location),
        headline: asSafeString(info.headline),
        website: asSafeString(info.website),
        linkedin: asSafeString(info.linkedin),
        github: asSafeString(info.github),
      },
      education: Array.isArray(resume.education) ? resume.education : [],
      skills: {
        technical: asSafeStringArray(skillsObj.technical),
        tools: asSafeStringArray(skillsObj.tools),
        soft: asSafeStringArray(skillsObj.soft),
      },
      workExperience: Array.isArray(resume.workExperience)
        ? resume.workExperience
        : [],
      projects: Array.isArray(resume.projects) ? resume.projects : [],
      certifications: Array.isArray(resume.certifications)
        ? resume.certifications
        : [],
      achievements: asSafeStringArray(resume.achievements),
      languages: Array.isArray(resume.languages) ? resume.languages : [],
      customSections: Array.isArray(resume.customSections)
        ? resume.customSections
        : [],
      sectionOrder: asSafeStringArray(resume.sectionOrder),
    };
  };

  const handleCopyText = async (text, label = "Copied to clipboard!") => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      dispatch(addToast({ type: "success", message: label }));
    } catch {
      dispatch(addToast({ type: "error", message: "Unable to copy text." }));
    }
  };

  const handleGenerateSummary = () => {
    dispatch(
      generateSummaryThunk({
        resumeId,
        targetRole,
        skills: currentSkills,
        context: asSafeString(resume.summary),
        variationSeed: Date.now(),
      }),
    );
  };

  const handleApplySummary = () => {
    if (!generatedSummary) return;
    dispatch(updateSummary(generatedSummary));
    dispatch(clearGeneratedSummary());
    dispatch(
      addToast({ type: "success", message: "Summary applied to resume!" }),
    );
  };

  const handleImprove = () => {
    const sourceText = improveDraft.trim() || asSafeString(resume.summary);
    dispatch(
      improveContentThunk({
        resumeId,
        content: sourceText,
        targetRole,
        variationSeed: Date.now(),
      }),
    );
  };

  const handleApplyImproved = () => {
    if (!improvedText) return;
    dispatch(updateSummary(improvedText));
    setImproveDraft("");
    dispatch(clearImprovedText());
    dispatch(
      addToast({
        type: "success",
        message: "Improved text applied to summary!",
      }),
    );
  };

  const resetBulletForm = () => {
    setBulletTitle("");
    setBulletTechStack("");
    setBulletCompany("");
    setBulletExperienceSkills("");
    setBulletNotes("");
    setTargetItemIndex("new");
  };

  const handleGenerateBullets = () => {
    const cleanTitle = bulletTitle.trim();
    const cleanNotes = bulletNotes.trim();
    const cleanCompany = bulletCompany.trim();

    if (bulletKind === "experience" && !cleanTitle && !cleanNotes) {
      dispatch(
        addToast({
          type: "error",
          message:
            "Enter a role title or your work notes to generate experience bullets.",
        }),
      );
      return;
    }

    if (bulletKind === "project" && !cleanTitle && !cleanNotes) {
      dispatch(
        addToast({
          type: "error",
          message:
            "Enter a project name or project notes to generate project bullets.",
        }),
      );
      return;
    }

    const parsedIdx = Number(targetItemIndex);
    const hasValidTarget =
      targetItemIndex !== "new" &&
      Number.isInteger(parsedIdx) &&
      parsedIdx >= 0 &&
      parsedIdx < existingItems.length;

    const selectedTarget = hasValidTarget ? existingItems[parsedIdx] : null;

    if (bulletKind === "project") {
      const projectTech = parseCleanCommaList(bulletTechStack);
      dispatch(
        generateProjectBulletsThunk({
          resumeId,
          title: cleanTitle || asSafeString(selectedTarget?.name) || "Project",
          techStack:
            projectTech.length > 0
              ? projectTech
              : asSafeStringArray(selectedTarget?.techStack),
          notes: cleanNotes,
          existingBullets: [],
          variationSeed: Date.now(),
        }),
      );
    } else {
      const experienceSkills = parseCleanCommaList(bulletExperienceSkills);
      dispatch(
        generateExperienceBulletsThunk({
          resumeId,
          title: cleanTitle || asSafeString(selectedTarget?.role) || targetRole,
          organization: cleanCompany || asSafeString(selectedTarget?.company),
          techStack:
            experienceSkills.length > 0 ? experienceSkills : currentSkills,
          notes: cleanNotes,
          existingBullets: [],
          variationSeed: Date.now(),
        }),
      );
    }
  };

  const handleApplyBullets = () => {
    if (!Array.isArray(generatedBullets) || generatedBullets.length === 0) {
      return;
    }

    const freshBullets = buildFreshBulletsList(generatedBullets);
    if (freshBullets.length === 0) {
      dispatch(
        addToast({
          type: "error",
          message: "No valid bullets were generated to apply.",
        }),
      );
      return;
    }

    if (bulletKind === "project") {
      const currentProjects = Array.isArray(resume.projects)
        ? resume.projects
        : [];

      if (targetItemIndex !== "new") {
        const idx = Number(targetItemIndex);
        if (
          !Number.isInteger(idx) ||
          idx < 0 ||
          idx >= currentProjects.length
        ) {
          dispatch(
            addToast({
              type: "error",
              message: "Selected project is no longer available.",
            }),
          );
          return;
        }

        const existingProj = currentProjects[idx];
        dispatch(
          updateProject({
            index: idx,
            field: "bullets",
            value: freshBullets,
          }),
        );
        dispatch(clearGeneratedBullets());
        resetBulletForm();
        dispatch(
          addToast({
            type: "success",
            message: `Replaced bullets on ${asSafeString(existingProj?.name) || `Project #${idx + 1}`} with ${freshBullets.length} new bullet(s).`,
          }),
        );
        return;
      }

      const newIndex = currentProjects.length;
      const projectTech = parseCleanCommaList(bulletTechStack);
      const cleanName = bulletTitle.trim() || "Project";

      dispatch(addProject());
      dispatch(
        updateProject({
          index: newIndex,
          field: "name",
          value: cleanName,
        }),
      );
      dispatch(
        updateProject({
          index: newIndex,
          field: "techStack",
          value: projectTech,
        }),
      );
      dispatch(
        updateProject({
          index: newIndex,
          field: "bullets",
          value: freshBullets,
        }),
      );
      dispatch(clearGeneratedBullets());
      resetBulletForm();
      dispatch(
        addToast({
          type: "success",
          message:
            "Added new project with filled details and generated bullets.",
        }),
      );
      return;
    }

    const currentExperience = Array.isArray(resume.workExperience)
      ? resume.workExperience
      : [];

    if (targetItemIndex !== "new") {
      const idx = Number(targetItemIndex);
      if (
        !Number.isInteger(idx) ||
        idx < 0 ||
        idx >= currentExperience.length
      ) {
        dispatch(
          addToast({
            type: "error",
            message: "Selected experience entry is no longer available.",
          }),
        );
        return;
      }

      const existingExp = currentExperience[idx];
      dispatch(
        updateExperience({
          index: idx,
          field: "bullets",
          value: freshBullets,
        }),
      );
      dispatch(clearGeneratedBullets());
      resetBulletForm();
      dispatch(
        addToast({
          type: "success",
          message: `Replaced bullets on ${asSafeString(existingExp?.role) || `Experience #${idx + 1}`} with ${freshBullets.length} new bullet(s).`,
        }),
      );
      return;
    }

    const newIndex = currentExperience.length;
    const cleanRole = bulletTitle.trim() || targetRole;
    const cleanCompany = bulletCompany.trim();

    dispatch(addExperience());
    dispatch(
      updateExperience({
        index: newIndex,
        field: "role",
        value: cleanRole,
      }),
    );
    dispatch(
      updateExperience({
        index: newIndex,
        field: "company",
        value: cleanCompany,
      }),
    );
    dispatch(
      updateExperience({
        index: newIndex,
        field: "bullets",
        value: freshBullets,
      }),
    );
    dispatch(clearGeneratedBullets());
    resetBulletForm();
    dispatch(
      addToast({
        type: "success",
        message:
          "Added new experience entry with filled details and generated bullets.",
      }),
    );
  };

  const handleSuggestSkills = () => {
    dispatch(
      suggestSkillsThunk({
        resumeId,
        targetRole,
        currentSkills,
        variationSeed: Date.now(),
      }),
    );
  };

  const handleApplySuggestedSkills = () => {
    const mergedTech = Array.from(
      new Set([
        ...asSafeStringArray(resume.skills?.technical),
        ...asSafeStringArray(skillSuggestions?.technical),
      ]),
    );
    const mergedTools = Array.from(
      new Set([
        ...asSafeStringArray(resume.skills?.tools),
        ...asSafeStringArray(skillSuggestions?.tools),
      ]),
    );
    dispatch(updateSkillGroup({ group: "technical", items: mergedTech }));
    dispatch(updateSkillGroup({ group: "tools", items: mergedTools }));
    dispatch(addToast({ type: "success", message: "Suggested skills added!" }));
  };

  const handleAddMissingKeywordToTechnical = (keyword) => {
    if (typeof keyword !== "string") return;
    const cleanKeyword = keyword.trim();
    if (!cleanKeyword) return;

    const existingTech = asSafeStringArray(resume.skills?.technical);
    const alreadyExists = existingTech.some(
      (item) => item.toLowerCase() === cleanKeyword.toLowerCase(),
    );

    if (alreadyExists) {
      dispatch(
        addToast({
          type: "info",
          message: `"${cleanKeyword}" is already in technical skills.`,
        }),
      );
      return;
    }

    dispatch(
      updateSkillGroup({
        group: "technical",
        items: [...existingTech, cleanKeyword],
      }),
    );
    dispatch(
      addToast({
        type: "success",
        message: `Added "${cleanKeyword}" to technical skills.`,
      }),
    );
  };

  const handleAddAllMissingKeywords = () => {
    const missing = Array.isArray(jdAnalysis?.missingKeywords)
      ? jdAnalysis.missingKeywords
      : [];
    if (!missing.length) return;

    const existingTech = asSafeStringArray(resume.skills?.technical);
    const existingLower = new Set(existingTech.map((k) => k.toLowerCase()));
    const toAdd = [];

    for (const kw of missing) {
      if (typeof kw !== "string") continue;
      const clean = kw.trim();
      if (clean && !existingLower.has(clean.toLowerCase())) {
        existingLower.add(clean.toLowerCase());
        toAdd.push(clean);
      }
    }

    if (!toAdd.length) {
      dispatch(
        addToast({
          type: "info",
          message: "All missing keywords are already in technical skills.",
        }),
      );
      return;
    }

    dispatch(
      updateSkillGroup({
        group: "technical",
        items: [...existingTech, ...toAdd],
      }),
    );
    dispatch(
      addToast({
        type: "success",
        message: `Added ${toAdd.length} missing keyword(s) to technical skills!`,
      }),
    );
  };

  const buildResumeSnapshotText = () => {
    const info =
      resume.personalInfo && typeof resume.personalInfo === "object"
        ? resume.personalInfo
        : {};
    const skillsObj =
      resume.skills && typeof resume.skills === "object" ? resume.skills : {};

    const eduText = Array.isArray(resume.education)
      ? resume.education
          .filter((e) => e && typeof e === "object")
          .map((e) =>
            [
              asSafeString(e.degree),
              asSafeString(e.field),
              asSafeString(e.institution),
              asSafeString(e.score),
            ]
              .filter(Boolean)
              .join(" | "),
          )
          .filter(Boolean)
          .join(" ; ")
      : "";

    const certText = Array.isArray(resume.certifications)
      ? resume.certifications
          .filter((c) => c && typeof c === "object")
          .map((c) =>
            [
              asSafeString(c.title),
              asSafeString(c.issuer),
              asSafeString(c.date),
            ]
              .filter(Boolean)
              .join(" | "),
          )
          .filter(Boolean)
          .join(" ; ")
      : "";

    const projectsText = Array.isArray(resume.projects)
      ? resume.projects
          .filter((p) => p && typeof p === "object")
          .map((p) => {
            const pBullets = asSafeStringArray(p.bullets).join(" ");
            const pName = asSafeString(p.name) || "Project";
            return pBullets ? `${pName}: ${pBullets}` : pName;
          })
          .filter(Boolean)
          .join(" | ")
      : "";

    const expText = Array.isArray(resume.workExperience)
      ? resume.workExperience
          .filter((e) => e && typeof e === "object")
          .map((e) => {
            const role = asSafeString(e.role) || "Role";
            const company = asSafeString(e.company);
            const header = company ? `${role} at ${company}` : role;
            const eBullets = asSafeStringArray(e.bullets).join(" ");
            return eBullets ? `${header}: ${eBullets}` : header;
          })
          .filter(Boolean)
          .join(" | ")
      : "";

    const achievementsList = asSafeStringArray(resume.achievements);
    const languagesText = Array.isArray(resume.languages)
      ? resume.languages
          .filter((l) => l && typeof l === "object")
          .map((l) => {
            const lang = asSafeString(l.language);
            const prof = asSafeString(l.proficiency);
            if (!lang && !prof) return "";
            return prof ? `${lang} (${prof})` : lang;
          })
          .filter(Boolean)
          .join(", ")
      : "";

    const customText = Array.isArray(resume.customSections)
      ? resume.customSections
          .map(formatCustomSectionEntry)
          .filter(Boolean)
          .join(" ; ")
      : "";

    const techList = asSafeStringArray(skillsObj.technical);
    const toolsList = asSafeStringArray(skillsObj.tools);
    const softList = asSafeStringArray(skillsObj.soft);

    return [
      asSafeString(info.fullName) && `Name: ${asSafeString(info.fullName)}`,
      asSafeString(info.headline) && `Headline: ${asSafeString(info.headline)}`,
      asSafeString(resume.targetRole) &&
        `Target Role: ${asSafeString(resume.targetRole)}`,
      asSafeString(resume.summary) &&
        `Summary: ${asSafeString(resume.summary)}`,
      techList.length > 0 && `Technical Skills: ${techList.join(", ")}`,
      toolsList.length > 0 && `Tools: ${toolsList.join(", ")}`,
      softList.length > 0 && `Soft Skills: ${softList.join(", ")}`,
      projectsText && `Projects: ${projectsText}`,
      expText && `Experience: ${expText}`,
      eduText && `Education: ${eduText}`,
      certText && `Certifications: ${certText}`,
      achievementsList.length > 0 &&
        `Achievements: ${achievementsList.join(" | ")}`,
      languagesText && `Languages: ${languagesText}`,
      customText && `Custom Sections: ${customText}`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleAnalyzeJd = () => {
    const cleanedJd = String(jdText || "").trim();
    if (cleanedJd.length < 20) {
      dispatch(
        addToast({
          type: "error",
          message: "Please paste a job description (at least 20 characters).",
        }),
      );
      return;
    }

    dispatch(
      analyzeJdThunk({
        resumeId,
        resumeSnapshot: buildFullResumeSnapshot(),
        targetRole,
        resumeText: buildResumeSnapshotText(),
        jobDescription: cleanedJd,
        focusAreas: DEFAULT_FOCUS_AREAS,
      }),
    );
  };

  const handleRunResumeAnalysis = () => {
    setAnalysisSectionTab("resume_overview");
    dispatch(
      analyzeResumeThunk({
        resumeId,
        resumeSnapshot: buildFullResumeSnapshot(),
        targetRole,
        resumeText: buildResumeSnapshotText(),
        jobDescription: analysisJdText.trim(),
        focusAreas: DEFAULT_FOCUS_AREAS,
        variationSeed: Date.now(),
      }),
    );
  };

  const handleClearResumeAnalysis = () => {
    dispatch(clearResumeAnalysis());
    setAnalysisSectionTab("resume_overview");
  };

  const computeMatchScore = (analysis) => {
    if (!analysis) return null;
    if (typeof analysis.overallMatchScore === "number") {
      return Math.max(0, Math.min(100, Math.round(analysis.overallMatchScore)));
    }
    if (typeof analysis.matchScore === "number") {
      return Math.max(0, Math.min(100, Math.round(analysis.matchScore)));
    }
    const extracted = Array.isArray(analysis.extractedKeywords)
      ? analysis.extractedKeywords
      : [];
    const missing = Array.isArray(analysis.missingKeywords)
      ? analysis.missingKeywords
      : [];
    if (!extracted.length) return null;
    const missingSet = new Set(missing.map((k) => String(k).toLowerCase()));
    const matchedCount = extracted.filter(
      (k) => !missingSet.has(String(k).toLowerCase()),
    ).length;
    return Math.max(
      0,
      Math.min(100, Math.round((matchedCount / extracted.length) * 100)),
    );
  };

  const matchScore = computeMatchScore(jdAnalysis);
  const analysisTabSkillGap = resumeAnalysis
    ? resumeAnalysis.skillGap || {
        matchedSkills: [],
        missingTechnicalSkills: [],
        missingTools: [],
      }
    : skillGap || {
        matchedSkills: [],
        missingTechnicalSkills: [],
        missingTools: [],
      };

  const groupedRecommendations = (() => {
    const recs = Array.isArray(resumeAnalysis?.recommendations)
      ? resumeAnalysis.recommendations
      : [];
    if (!recs.length) return [];
    const groups = new Map();
    for (const rec of recs) {
      if (!rec || typeof rec !== "object") continue;
      const key = rec.priority === "high" ? "high" : rec.category || "content";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(rec);
    }
    return Array.from(groups.entries());
  })();

  const overviewData =
    resumeAnalysis?.resumeOverview &&
    typeof resumeAnalysis.resumeOverview === "object"
      ? resumeAnalysis.resumeOverview
      : null;
  const overviewSummary = asSafeString(overviewData?.summary);
  const overviewStrengths = asSafeStringArray(overviewData?.strengths);
  const overviewMissingEvidence = asSafeStringArray(
    overviewData?.missingEvidence,
  );
  const overviewDeficiencies = asSafeStringArray(
    overviewData?.confirmedDeficiencies,
  );
  const hasOverallScore = typeof resumeAnalysis?.overallScore === "number";
  const hasOverviewContent =
    hasOverallScore ||
    Boolean(overviewSummary) ||
    overviewStrengths.length > 0 ||
    overviewMissingEvidence.length > 0 ||
    overviewDeficiencies.length > 0;

  const atsData =
    resumeAnalysis?.atsScore && typeof resumeAnalysis.atsScore === "object"
      ? resumeAnalysis.atsScore
      : null;
  const atsBreakdown =
    atsData?.breakdown && typeof atsData.breakdown === "object"
      ? atsData.breakdown
      : null;
  const hasAtsOverall = typeof atsData?.overall === "number";
  const atsBreakdownItems = [
    typeof atsBreakdown?.keywordAlignment === "number"
      ? { label: "Keyword Alignment", value: atsBreakdown.keywordAlignment }
      : null,
    typeof atsBreakdown?.roleAndExperienceRelevance === "number"
      ? {
          label: "Role & Experience Relevance",
          value: atsBreakdown.roleAndExperienceRelevance,
        }
      : null,
    typeof atsBreakdown?.skillsCoverage === "number"
      ? { label: "Skills Coverage", value: atsBreakdown.skillsCoverage }
      : null,
    typeof atsBreakdown?.sectionAndFormattingClarity === "number"
      ? {
          label: "Section & Formatting Clarity",
          value: atsBreakdown.sectionAndFormattingClarity,
        }
      : null,
  ].filter(Boolean);
  const atsMethodologyNote = asSafeString(atsData?.methodologyNote);
  const hasAtsContent =
    hasAtsOverall ||
    atsBreakdownItems.length > 0 ||
    Boolean(atsMethodologyNote);

  const qualityData =
    resumeAnalysis?.contentQuality &&
    typeof resumeAnalysis.contentQuality === "object"
      ? resumeAnalysis.contentQuality
      : null;
  const hasQualityScore = typeof qualityData?.score === "number";
  const qualityClarityNotes = asSafeStringArray(qualityData?.clarityNotes);
  const qualitySectionNotes = Array.isArray(qualityData?.sectionNotes)
    ? qualityData.sectionNotes.filter(
        (sec) =>
          sec &&
          typeof sec === "object" &&
          (asSafeString(sec.section) || asSafeString(sec.note)),
      )
    : [];
  const hasQualityContent =
    hasQualityScore ||
    qualityClarityNotes.length > 0 ||
    qualitySectionNotes.length > 0;

  const matchedSkillsList = asSafeStringArray(
    analysisTabSkillGap.matchedSkills,
  );
  const missingTechSkillsList = asSafeStringArray(
    analysisTabSkillGap.missingTechnicalSkills,
  );
  const missingToolsList = asSafeStringArray(analysisTabSkillGap.missingTools);
  const hasSkillsGapContent =
    matchedSkillsList.length > 0 ||
    missingTechSkillsList.length > 0 ||
    missingToolsList.length > 0;

  return (
    <div className="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-sm dark:border-indigo-900/60 dark:bg-slate-900">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Gemini AI Copilot
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Role: {targetRole}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {[
          { id: "summary", label: "Summary", icon: Sparkles },
          { id: "improve", label: "Improve", icon: Wand2 },
          { id: "bullets", label: "Bullets", icon: ListChecks },
          { id: "skills", label: "Skills", icon: Cpu },
          { id: "jd", label: "JD Match", icon: Briefcase },
          { id: "analyze", label: "Analysis", icon: ClipboardCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                tab === item.id
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {tab === "summary" && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate a crisp summary based on your target role and current
            skills.
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateSummary}
            className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Generating with Gemini..." : "Generate Summary"}
          </button>

          {generatedSummary && (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {generatedSummary}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleApplySummary}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Apply to Summary
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(generatedSummary, "Summary copied!")
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "improve" && (
        <div className="space-y-3">
          <textarea
            rows={3}
            value={improveDraft}
            onChange={(e) => setImproveDraft(e.target.value)}
            placeholder={
              resume.summary ||
              "Paste text to polish (defaults to current summary)..."
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            disabled={loading}
            onClick={handleImprove}
            className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Improving..." : "Improve Content"}
          </button>

          {improvedText && (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              {changesSummary && (
                <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                  {changesSummary}
                </p>
              )}
              {beforeContent && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-semibold">Original: </span>
                  {beforeContent}
                </p>
              )}
              <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {improvedText}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleApplyImproved}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Apply Improved Text
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(improvedText, "Improved text copied!")
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "bullets" && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setBulletKind("experience");
                setTargetItemIndex("new");
                dispatch(clearGeneratedBullets());
              }}
              className={`flex-1 rounded-lg py-1.5 text-xs font-medium ${
                bulletKind === "experience"
                  ? "bg-slate-900 text-white dark:bg-indigo-600"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Experience
            </button>
            <button
              type="button"
              onClick={() => {
                setBulletKind("project");
                setTargetItemIndex("new");
                dispatch(clearGeneratedBullets());
              }}
              className={`flex-1 rounded-lg py-1.5 text-xs font-medium ${
                bulletKind === "project"
                  ? "bg-slate-900 text-white dark:bg-indigo-600"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              Project
            </button>
          </div>

          <input
            type="text"
            value={bulletTitle}
            onChange={(e) => setBulletTitle(e.target.value)}
            placeholder={
              bulletKind === "project"
                ? "Project name (e.g., Aavira Fashion)"
                : "Role title (e.g., Frontend Developer)"
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          {bulletKind === "project" ? (
            <input
              type="text"
              value={bulletTechStack}
              onChange={(e) => setBulletTechStack(e.target.value)}
              placeholder="Tech stack (e.g., React.js, Node.js, Express.js, MongoDB)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          ) : (
            <>
              <input
                type="text"
                value={bulletCompany}
                onChange={(e) => setBulletCompany(e.target.value)}
                placeholder="Company / Organization name (optional)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                value={bulletExperienceSkills}
                onChange={(e) => setBulletExperienceSkills(e.target.value)}
                placeholder="Relevant skills/tools (e.g., React.js, JavaScript, HTML5, CSS3)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </>
          )}

          <textarea
            rows={2}
            value={bulletNotes}
            onChange={(e) => setBulletNotes(e.target.value)}
            placeholder={
              bulletKind === "project"
                ? "Project features (e.g., authentication, cart, order management, admin dashboard)..."
                : "Describe only the work you actually performed, tasks handled, features built, and tools used..."
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateBullets}
            className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Generating Bullets..." : "Generate Bullet Points"}
          </button>

          {generatedBullets.length > 0 && (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-200">
                {generatedBullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>

              {existingItems.length > 0 && (
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Insert Destination
                  </label>
                  <select
                    value={targetItemIndex}
                    onChange={(e) => setTargetItemIndex(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="new">
                      Create New{" "}
                      {bulletKind === "project" ? "Project" : "Experience"}
                    </option>
                    {existingItems.map((item, idx) => (
                      <option key={idx} value={String(idx)}>
                        Replace bullets in:{" "}
                        {bulletKind === "project"
                          ? asSafeString(item?.name) || `Project #${idx + 1}`
                          : `${asSafeString(item?.role) || `Role #${idx + 1}`}${asSafeString(item?.company) ? ` (${asSafeString(item.company)})` : ""}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleApplyBullets}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  {targetItemIndex === "new"
                    ? `Add as New ${bulletKind === "project" ? "Project" : "Experience"}`
                    : "Replace Selected Bullets"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      generatedBullets.map((b) => `• ${b}`).join("\n"),
                      "Bullets copied!",
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "skills" && (
        <div className="space-y-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleSuggestSkills}
            className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Finding Skills..." : "Suggest Technical Skills"}
          </button>

          {(asSafeStringArray(skillSuggestions?.technical).length > 0 ||
            asSafeStringArray(skillSuggestions?.tools).length > 0) && (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              {asSafeStringArray(skillSuggestions?.technical).length > 0 && (
                <p className="text-slate-700 dark:text-slate-200">
                  <span className="font-semibold">Tech: </span>
                  {asSafeStringArray(skillSuggestions.technical).join(", ")}
                </p>
              )}
              {asSafeStringArray(skillSuggestions?.tools).length > 0 && (
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Tools: </span>
                  {asSafeStringArray(skillSuggestions.tools).join(", ")}
                </p>
              )}
              <button
                type="button"
                onClick={handleApplySuggestedSkills}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" />
                Merge into Resume Skills
              </button>
            </div>
          )}

          {(asSafeStringArray(skillGap?.matchedSkills).length > 0 ||
            asSafeStringArray(skillGap?.missingTechnicalSkills).length > 0 ||
            asSafeStringArray(skillGap?.missingTools).length > 0) && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              <p className="font-semibold text-slate-800 dark:text-white">
                Skills Gap Breakdown
              </p>
              {asSafeStringArray(skillGap?.matchedSkills).length > 0 && (
                <p className="text-slate-700 dark:text-slate-200">
                  <span className="font-semibold">Matched in Resume: </span>
                  {asSafeStringArray(skillGap.matchedSkills).join(", ")}
                </p>
              )}
              {asSafeStringArray(skillGap?.missingTechnicalSkills).length >
                0 && (
                <div>
                  <p className="mb-1 font-semibold text-slate-700 dark:text-slate-200">
                    Missing Technical Skills:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {asSafeStringArray(skillGap.missingTechnicalSkills).map(
                      (sk, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAddMissingKeywordToTechnical(sk)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
                        >
                          <Plus className="h-3 w-3" />
                          {sk}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              )}
              {asSafeStringArray(skillGap?.missingTools).length > 0 && (
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Missing Tools: </span>
                  {asSafeStringArray(skillGap.missingTools).join(", ")}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "jd" && (
        <div className="space-y-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Job Description
          </label>
          <textarea
            rows={4}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste job description here (at least 20 characters)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleAnalyzeJd}
              className="flex-1 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Analyzing JD..." : "Analyze Job Description"}
            </button>
            {jdAnalysis && (
              <button
                type="button"
                disabled={loading}
                onClick={() => dispatch(clearJdAnalysis())}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          {jdAnalysis && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              {matchScore !== null && (
                <div className="flex items-center justify-between rounded-lg border border-indigo-200/80 bg-white px-3 py-2 dark:border-indigo-900/60 dark:bg-slate-900">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                    <Target className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Estimated Match Score
                  </span>
                  <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {matchScore}%
                  </span>
                </div>
              )}

              {typeof jdAnalysis.atsScore?.overall === "number" && (
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-100">
                    <span>ATS Compatibility Score</span>
                    <span className="text-indigo-600 dark:text-indigo-400">
                      {jdAnalysis.atsScore.overall}%
                    </span>
                  </div>
                  {jdAnalysis.atsScore.breakdown && (
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                      {typeof jdAnalysis.atsScore.breakdown.keywordAlignment ===
                        "number" && (
                        <span>
                          Keywords:{" "}
                          {jdAnalysis.atsScore.breakdown.keywordAlignment}%
                        </span>
                      )}
                      {typeof jdAnalysis.atsScore.breakdown
                        .roleAndExperienceRelevance === "number" && (
                        <span>
                          Role Relevance:{" "}
                          {
                            jdAnalysis.atsScore.breakdown
                              .roleAndExperienceRelevance
                          }
                          %
                        </span>
                      )}
                      {typeof jdAnalysis.atsScore.breakdown.skillsCoverage ===
                        "number" && (
                        <span>
                          Skills: {jdAnalysis.atsScore.breakdown.skillsCoverage}
                          %
                        </span>
                      )}
                      {typeof jdAnalysis.atsScore.breakdown
                        .sectionAndFormattingClarity === "number" && (
                        <span>
                          Structure & Clarity:{" "}
                          {
                            jdAnalysis.atsScore.breakdown
                              .sectionAndFormattingClarity
                          }
                          %
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {asSafeStringArray(jdAnalysis.skillGap?.matchedSkills).length >
                0 && (
                <div>
                  <p className="mb-1 font-semibold text-slate-800 dark:text-white">
                    Matched Skills:
                  </p>
                  <p className="text-slate-700 dark:text-slate-200">
                    {asSafeStringArray(jdAnalysis.skillGap.matchedSkills).join(
                      ", ",
                    )}
                  </p>
                </div>
              )}

              {asSafeStringArray(jdAnalysis.extractedKeywords).length > 0 && (
                <div>
                  <p className="mb-1.5 font-semibold text-slate-800 dark:text-white">
                    JD Keywords:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {asSafeStringArray(jdAnalysis.extractedKeywords).map(
                      (kw, idx) => (
                        <span
                          key={idx}
                          className="rounded-md bg-indigo-100/80 px-2 py-0.5 text-[11px] font-medium text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300"
                        >
                          {kw}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-800 dark:text-white">
                    Missing Keywords (Click to add to Technical Skills):
                  </p>
                  {asSafeStringArray(jdAnalysis.missingKeywords).length > 1 && (
                    <button
                      type="button"
                      onClick={handleAddAllMissingKeywords}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Add All
                    </button>
                  )}
                </div>
                {asSafeStringArray(jdAnalysis.missingKeywords).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {asSafeStringArray(jdAnalysis.missingKeywords).map(
                      (kw, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAddMissingKeywordToTechnical(kw)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
                        >
                          <Plus className="h-3 w-3" />
                          {kw}
                        </button>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="text-slate-500 dark:text-slate-400">
                    None detected
                  </p>
                )}
              </div>

              {(asSafeStringArray(jdAnalysis.tailoringRecommendations).length >
                0 ||
                asSafeStringArray(jdAnalysis.suggestions).length > 0) && (
                <div>
                  <p className="font-semibold text-slate-800 dark:text-white">
                    Suggestions:
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-200">
                    {(asSafeStringArray(jdAnalysis.tailoringRecommendations)
                      .length > 0
                      ? asSafeStringArray(jdAnalysis.tailoringRecommendations)
                      : asSafeStringArray(jdAnalysis.suggestions)
                    ).map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="pt-1 text-[10px] text-slate-400">
                {asSafeString(jdAnalysis.atsScore?.methodologyNote) ||
                  "AI suggestions help tailor your resume; keyword alignment does not guarantee selection."}
              </p>
            </div>
          )}
        </div>
      )}

      {tab === "analyze" && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Analyze your full resume for ATS readiness, content quality, skills
            gaps, and grounded improvements without requiring a job description.
          </p>

          <textarea
            rows={2}
            value={analysisJdText}
            onChange={(e) => setAnalysisJdText(e.target.value)}
            placeholder="Optional Job Description to also evaluate JD alignment..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleRunResumeAnalysis}
              className="flex-1 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Analyzing Resume..." : "Analyze Resume"}
            </button>
            {resumeAnalysis && (
              <button
                type="button"
                disabled={loading}
                onClick={handleClearResumeAnalysis}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Resume Analysis Sections"
            className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1.5 dark:border-slate-800 dark:bg-slate-800/70"
          >
            {ANALYSIS_SECTION_TABS.map((sectionTab) => {
              const isActive = analysisSectionTab === sectionTab.id;
              return (
                <button
                  key={sectionTab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setAnalysisSectionTab(sectionTab.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-white/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900/70 dark:hover:text-white"
                  }`}
                >
                  {sectionTab.label}
                </button>
              );
            })}
          </div>

          {!resumeAnalysis ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
              Run <span className="font-semibold">Analyze Resume</span> to view
              tab-by-tab insights for Overview, ATS, Content Quality, Skills
              Gap, and Recommendations.
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              {analysisSectionTab === "resume_overview" && (
                <div className="space-y-3">
                  {hasOverallScore && (
                    <div className="flex items-center justify-between rounded-xl border border-indigo-200/80 bg-white px-3.5 py-2.5 dark:border-indigo-900/60 dark:bg-slate-900">
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Overall Resume Score
                        </p>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Comprehensive Evaluation
                        </p>
                      </div>
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-base font-bold text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                        {resumeAnalysis.overallScore}%
                      </span>
                    </div>
                  )}

                  {hasOverviewContent ? (
                    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Resume Overview
                      </p>

                      {overviewSummary && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            Resume Summary
                          </p>
                          <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                            {overviewSummary}
                          </p>
                        </div>
                      )}

                      {overviewStrengths.length > 0 && (
                        <div className="space-y-1">
                          <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Evidenced Strengths
                          </p>
                          <ul className="list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-200">
                            {overviewStrengths.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {overviewMissingEvidence.length > 0 && (
                        <div className="space-y-1">
                          <p className="font-semibold text-amber-700 dark:text-amber-400">
                            Missing Evidence / Unstated Details
                          </p>
                          <ul className="list-disc space-y-1 pl-4 text-slate-600 dark:text-slate-300">
                            {overviewMissingEvidence.map((m, i) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {overviewDeficiencies.length > 0 && (
                        <div className="space-y-1">
                          <p className="font-semibold text-rose-700 dark:text-rose-400">
                            Confirmed Deficiencies
                          </p>
                          <ul className="list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-200">
                            {overviewDeficiencies.map((d, i) => (
                              <li key={i}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                      No overview insights were returned for this resume.
                    </div>
                  )}
                </div>
              )}

              {analysisSectionTab === "ats" && (
                <div className="space-y-3">
                  {hasAtsContent ? (
                    <>
                      {hasAtsOverall && (
                        <div className="flex items-center justify-between rounded-xl border border-indigo-200/80 bg-white px-3.5 py-2.5 dark:border-indigo-900/60 dark:bg-slate-900">
                          <div>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              ATS Compatibility
                            </p>
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                              ATS Score
                            </p>
                          </div>
                          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-base font-bold text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                            {atsData.overall}%
                          </span>
                        </div>
                      )}

                      {atsBreakdownItems.length > 0 && (
                        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            ATS Breakdown
                          </p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {atsBreakdownItems.map((metric) => (
                              <div
                                key={metric.label}
                                className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-800/70"
                              >
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                  <span className="font-medium text-slate-600 dark:text-slate-300">
                                    {metric.label}
                                  </span>
                                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                                    {metric.value}%
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {atsMethodologyNote && (
                        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                          <p className="mb-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                            ATS Methodology Note
                          </p>
                          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                            {atsMethodologyNote}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                      No ATS compatibility data was returned for this analysis.
                    </div>
                  )}
                </div>
              )}

              {analysisSectionTab === "content_quality" && (
                <div className="space-y-3">
                  {hasQualityContent ? (
                    <>
                      {hasQualityScore && (
                        <div className="flex items-center justify-between rounded-xl border border-indigo-200/80 bg-white px-3.5 py-2.5 dark:border-indigo-900/60 dark:bg-slate-900">
                          <div>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              Writing & Clarity Evaluation
                            </p>
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                              Content Quality Score
                            </p>
                          </div>
                          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-base font-bold text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                            {qualityData.score}%
                          </span>
                        </div>
                      )}

                      {qualityClarityNotes.length > 0 && (
                        <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Clarity Notes
                          </p>
                          <ul className="list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-200">
                            {qualityClarityNotes.map((note, i) => (
                              <li key={i}>{note}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {qualitySectionNotes.length > 0 && (
                        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Section Notes
                          </p>
                          <div className="space-y-2">
                            {qualitySectionNotes.map((sec, i) => {
                              const secName = asSafeString(sec.section);
                              const secNote = asSafeString(sec.note);
                              const statusBadge = formatSectionStatusBadge(
                                sec.status,
                              );
                              return (
                                <div
                                  key={i}
                                  className="rounded-lg border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/70"
                                >
                                  <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
                                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                                      {secName || "Section"}
                                    </span>
                                    {statusBadge.label && (
                                      <span
                                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${statusBadge.className}`}
                                      >
                                        {statusBadge.label}
                                      </span>
                                    )}
                                  </div>
                                  {secNote && (
                                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                                      {secNote}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                      No content quality notes were returned for this analysis.
                    </div>
                  )}
                </div>
              )}

              {analysisSectionTab === "skills_gap" && (
                <div className="space-y-3">
                  {hasSkillsGapContent ? (
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Skills Gap Analysis
                      </p>

                      {matchedSkillsList.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                            Matched Skills
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {matchedSkillsList.map((skill, idx) => (
                              <span
                                key={idx}
                                className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {missingTechSkillsList.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="font-semibold text-rose-700 dark:text-rose-400">
                            Missing Technical Skills (Click to add)
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {missingTechSkillsList.map((skill, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  handleAddMissingKeywordToTechnical(skill)
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
                              >
                                <Plus className="h-3 w-3" />
                                {skill}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {missingToolsList.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="font-semibold text-amber-700 dark:text-amber-400">
                            Missing Tools
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {missingToolsList.map((tool, idx) => (
                              <span
                                key={idx}
                                className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-300"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                      No skills gaps or matched skill details were detected.
                    </div>
                  )}
                </div>
              )}

              {analysisSectionTab === "recommendations" && (
                <div className="space-y-3">
                  {groupedRecommendations.length > 0 ? (
                    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Improvement Recommendations
                      </p>
                      {groupedRecommendations.map(([groupKey, items]) => (
                        <div
                          key={groupKey}
                          className="space-y-1.5 rounded-lg border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/70"
                        >
                          <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                            {formatCategoryLabel(groupKey)}
                          </p>
                          <ul className="list-disc space-y-1.5 pl-4 text-slate-700 dark:text-slate-200">
                            {items.map((rec, idx) => (
                              <li key={idx}>
                                <span className="font-semibold">
                                  {asSafeString(rec?.title) || "Recommendation"}
                                  :
                                </span>{" "}
                                {asSafeString(rec?.action)}
                                {asSafeString(rec?.groundedIn) && (
                                  <span className="mt-0.5 block text-[10px] text-slate-500 dark:text-slate-400">
                                    Grounded in: {asSafeString(rec.groundedIn)}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                      No improvement recommendations were generated for this
                      analysis.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
