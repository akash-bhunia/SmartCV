export const APPLICABLE_TARGET_FIELDS = new Set([
  "summary",
  "skills.technical",
]);

export const canApplyRecommendationValue = (rec) => {
  if (!rec || !APPLICABLE_TARGET_FIELDS.has(rec.targetField)) return false;
  if (rec.targetField === "summary") {
    return (
      typeof rec.proposedValue === "string" &&
      rec.proposedValue.trim().length > 0
    );
  }
  if (rec.targetField === "skills.technical") {
    return (
      Array.isArray(rec.proposedValue) &&
      rec.proposedValue.some((s) => String(s || "").trim())
    );
  }
  return false;
};

export const formatScoreTone = (score) => {
  if (typeof score !== "number" || Number.isNaN(score)) {
    return {
      text: "text-slate-400 dark:text-slate-500",
      bar: "bg-slate-400",
      badge: "bg-slate-500/15 text-slate-400 border-slate-500/30",
    };
  }
  if (score >= 75) {
    return {
      text: "text-emerald-500 dark:text-emerald-400",
      bar: "bg-emerald-500",
      badge:
        "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
    };
  }
  if (score >= 50) {
    return {
      text: "text-amber-500 dark:text-amber-400",
      bar: "bg-amber-500",
      badge:
        "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30",
    };
  }
  return {
    text: "text-rose-500 dark:text-rose-400",
    bar: "bg-rose-500",
    badge: "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30",
  };
};

export const formatProposedValue = (val) => {
  if (val === null || val === undefined) return "Not directly auto-applicable";
  if (Array.isArray(val)) return val.join(", ");
  return String(val);
};

export const getCurrentResumeFieldValue = (resume, targetField) => {
  if (!resume || !targetField) return null;
  if (targetField === "summary") {
    return resume.summary || "";
  }
  if (targetField === "skills.technical") {
    return Array.isArray(resume.skills?.technical)
      ? resume.skills.technical
      : [];
  }
  return null;
};

export const computeProjectedResumePreview = (
  baseResume,
  approvedRecs = [],
) => {
  const currentSummary = baseResume?.summary ?? "";
  const currentTechnical = Array.isArray(baseResume?.skills?.technical)
    ? [...baseResume.skills.technical]
    : [];

  let nextSummary = currentSummary;
  const nextTechnical = [...currentTechnical];
  const appliedSummaries = [];

  for (const rec of approvedRecs) {
    if (!canApplyRecommendationValue(rec)) continue;
    if (rec.targetField === "summary") {
      const previousSummary = nextSummary;
      nextSummary = String(rec.proposedValue).trim();

      appliedSummaries.push({
        recommendationId: rec.recommendationId,
        title: rec.title,
        before: previousSummary || "(Empty summary)",
        after: nextSummary,
      });
    } else if (rec.targetField === "skills.technical") {
      const beforeList = [...nextTechnical];
      for (const item of rec.proposedValue) {
        const clean = String(item || "").trim();
        if (
          clean &&
          !nextTechnical.some((x) => x.toLowerCase() === clean.toLowerCase())
        ) {
          nextTechnical.push(clean);
        }
      }
      appliedSummaries.push({
        recommendationId: rec.recommendationId,
        title: rec.title,
        before: beforeList.length ? beforeList.join(", ") : "(None)",
        after: nextTechnical.length ? nextTechnical.join(", ") : "(None)",
      });
    }
  }

  return {
    summaryChanged: nextSummary !== currentSummary,
    beforeSummary: currentSummary,
    afterSummary: nextSummary,
    technicalChanged:
      JSON.stringify(nextTechnical.map((s) => s.toLowerCase())) !==
      JSON.stringify(currentTechnical.map((s) => s.toLowerCase())),
    beforeTechnical: currentTechnical,
    afterTechnical: nextTechnical,
    itemDiffs: appliedSummaries,
  };
};
