import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { normalizeGeneratedText } from "./geminiService.js";

const MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

const getAiClientIfConfigured = () => {
  const apiKey =
    typeof env?.geminiApiKey === "string" ? env.geminiApiKey.trim() : "";
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

const parseJsonSafe = (rawText) => {
  if (typeof rawText !== "string") return null;
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
};

const cleanText = (val, maxLen = 240) => {
  if (typeof val !== "string") return "";
  return normalizeGeneratedText(val).slice(0, maxLen).trim();
};

const buildVerifiedEvidenceCatalog = ({
  resumeSnapshot = null,
  resumeText = "",
  deterministicResult = null,
}) => {
  const items = [];
  const seen = new Set();

  const pushEvidence = (section, field, rawText) => {
    const excerpt = cleanText(rawText, 140);
    if (!excerpt) return;
    const key = `${section}::${field}::${excerpt.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    items.push({ section, field, excerpt });
  };

  const verifiedSkills =
    deterministicResult?.skillsAnalysis?.verifiedSkills || [];
  for (const skill of verifiedSkills) {
    for (const ev of skill?.evidence || []) {
      pushEvidence(
        ev.section || "skills",
        ev.field || "skills",
        ev.excerpt || skill.name,
      );
    }
  }

  if (resumeSnapshot && typeof resumeSnapshot === "object") {
    if (resumeSnapshot.summary) {
      pushEvidence("summary", "summary", resumeSnapshot.summary);
    }
    (resumeSnapshot.workExperience || []).forEach((exp, idx) => {
      const header = [exp?.role, exp?.company].filter(Boolean).join(" at ");
      if (header)
        pushEvidence("workExperience", `workExperience[${idx}]`, header);
      (exp?.bullets || []).forEach((b, bIdx) => {
        pushEvidence(
          "workExperience",
          `workExperience[${idx}].bullets[${bIdx}]`,
          b,
        );
      });
    });
    (resumeSnapshot.projects || []).forEach((proj, idx) => {
      const header = [
        proj?.name,
        Array.isArray(proj?.techStack) && proj.techStack.length
          ? `Stack: ${proj.techStack.join(", ")}`
          : "",
      ]
        .filter(Boolean)
        .join(" | ");
      if (header) pushEvidence("projects", `projects[${idx}]`, header);
      (proj?.bullets || []).forEach((b, bIdx) => {
        pushEvidence("projects", `projects[${idx}].bullets[${bIdx}]`, b);
      });
    });
    (resumeSnapshot.education || []).forEach((ed, idx) => {
      const eduStr = [ed?.degree, ed?.field, ed?.institution, ed?.score]
        .filter(Boolean)
        .join(" | ");
      if (eduStr) pushEvidence("education", `education[${idx}]`, eduStr);
    });
    (resumeSnapshot.certifications || []).forEach((cert, idx) => {
      const certStr = [cert?.title, cert?.issuer, cert?.date]
        .filter(Boolean)
        .join(" | ");
      if (certStr)
        pushEvidence("certifications", `certifications[${idx}]`, certStr);
    });
  }

  if (typeof resumeText === "string" && resumeText.trim()) {
    const lines = resumeText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(
        (l) => l.length >= 12 && !l.includes("@") && !/^https?:\/\//i.test(l),
      );
    lines.slice(0, 20).forEach((line, idx) => {
      pushEvidence("resumeText", `resumeText.line[${idx}]`, line);
    });
  }

  return items.slice(0, 30);
};

// Strictly verifies that a recommendation claim does not introduce unsupported numbers/metrics
// or unverified skills not present in the verified resume text/evidence.
const isClaimGroundedInEvidence = (
  text,
  verifiedEvidence,
  allowedSkillNames,
) => {
  const lower = String(text || "").toLowerCase();
  if (!lower.trim()) return false;

  // Reject fabricated percentage/multiplier/latency/currency metrics not present in verified evidence
  const evidenceJoinedLower = verifiedEvidence
    .map((e) => e.excerpt.toLowerCase())
    .join(" \n ");
  const fabricatedMetricMatches =
    lower.match(
      /\b\d+(?:\.\d+)?\s*(?:%|x|ms|s|sec|secs|k|m|b)\b|\$\s*\d+|₹\s*\d+/gi,
    ) || [];
  for (const metric of fabricatedMetricMatches) {
    if (!evidenceJoinedLower.includes(metric.toLowerCase())) {
      return false;
    }
  }

  // Ensure every skill mentioned in a recommendation exists in verified evidence or allowed skills
  const skillTokens = [
    "react",
    "node.js",
    "nodejs",
    "express",
    "mongodb",
    "postgresql",
    "mysql",
    "sql",
    "docker",
    "kubernetes",
    "aws",
    "typescript",
    "java",
    "python",
    "c++",
    "graphql",
    "redis",
  ];
  for (const tok of skillTokens) {
    const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?<![a-z0-9_])${escaped}(?![a-z0-9_])`, "i").test(lower)) {
      const allowedInResume =
        allowedSkillNames.has(tok) ||
        new RegExp(`(?<![a-z0-9_])${escaped}(?![a-z0-9_])`, "i").test(
          evidenceJoinedLower,
        );
      if (!allowedInResume) {
        return false;
      }
    }
  }

  return true;
};

const pickEvidenceRefs = (
  verifiedEvidence,
  count = 2,
  preferredSection = "",
) => {
  if (!Array.isArray(verifiedEvidence) || verifiedEvidence.length === 0)
    return [];
  const preferred = preferredSection
    ? verifiedEvidence.filter((e) => e.section === preferredSection)
    : [];
  const pool =
    preferred.length > 0
      ? [...preferred, ...verifiedEvidence]
      : verifiedEvidence;
  const picked = [];
  const used = new Set();
  for (const item of pool) {
    const key = `${item.section}::${item.field}::${item.excerpt}`;
    if (used.has(key)) continue;
    used.add(key);
    picked.push({
      section: item.section,
      field: item.field,
      excerpt: item.excerpt,
    });
    if (picked.length >= count) break;
  }
  return picked;
};

const buildDeterministicGroundedRecommendations = (
  deterministicResult,
  verifiedEvidence,
) => {
  const recs = [];
  const allDiags = [
    ...(deterministicResult?.diagnostics?.critical || []),
    ...(deterministicResult?.diagnostics?.warnings || []),
    ...(deterministicResult?.diagnostics?.suggestions || []),
  ];

  allDiags.slice(0, 4).forEach((diag, idx) => {
    const refs = pickEvidenceRefs(verifiedEvidence, 2, diag.section);
    recs.push({
      recommendationId: `det-rec-${idx + 1}`,
      title: `Address ${diag.code.replace(/_/g, " ").toLowerCase()}`,
      category:
        diag.section === "skills"
          ? "skills"
          : diag.section === "formatting"
            ? "structure"
            : "ats",
      priority: deterministicResult?.diagnostics?.critical?.some(
        (c) => c.code === diag.code,
      )
        ? "high"
        : "medium",
      action: cleanText(diag.message, 220),
      groundedIn: refs.length
        ? refs.map((r) => `${r.field}: "${r.excerpt}"`).join("; ")
        : `Deterministic diagnostic ${diag.code} on ${diag.section || "resume"}`,
      evidenceRefs: refs,
      targetField: diag.field || "",
      proposedValue: null,
      status: "pending",
      decidedAt: null,
    });
  });

  const missingKeywords =
    deterministicResult?.skillsAnalysis?.missingKeywords || [];
  if (missingKeywords.length > 0 && recs.length < 5) {
    const topMissing = missingKeywords
      .slice(0, 5)
      .map((m) => m.keyword)
      .filter(Boolean);
    if (topMissing.length > 0) {
      const refs = pickEvidenceRefs(verifiedEvidence, 2, "projects");
      recs.push({
        recommendationId: `det-rec-${recs.length + 1}`,
        title: "Review JD keyword alignment against actual experience",
        category: "jd_alignment",
        priority: "medium",
        action: `Check whether you have genuine project or coursework experience with ${topMissing.join(", ")} before adding any keywords to your resume.`,
        groundedIn: refs.length
          ? refs.map((r) => `${r.field}: "${r.excerpt}"`).join("; ")
          : "Evaluated job description vs. verified resume skills",
        evidenceRefs: refs,
        targetField: "skills.technical",
        proposedValue: null,
        status: "pending",
        decidedAt: null,
      });
    }
  }

  return recs;
};

export const runGroundedSemanticAnalysis = async ({
  resumeSnapshot = null,
  resumeText = "",
  targetRole = "",
  jobDescription = "",
  deterministicResult,
}) => {
  if (!deterministicResult || typeof deterministicResult !== "object") {
    throw new AppError(
      "Deterministic ATS result is required for semantic analysis.",
      400,
    );
  }

  const verifiedEvidence = buildVerifiedEvidenceCatalog({
    resumeSnapshot,
    resumeText,
    deterministicResult,
  });

  const allowedSkillNames = new Set(
    (deterministicResult?.skillsAnalysis?.verifiedSkills || []).map((s) =>
      String(s?.name || "").toLowerCase(),
    ),
  );

  const fallbackRecommendations = buildDeterministicGroundedRecommendations(
    deterministicResult,
    verifiedEvidence,
  );

  const verifiedSkillList = (
    deterministicResult?.skillsAnalysis?.verifiedSkills || []
  )
    .map((s) => `${s.name} (${s.category})`)
    .join(", ");

  const fallbackSummary = verifiedSkillList
    ? `Deterministic evaluation verified ${deterministicResult.skillsAnalysis.verifiedSkills.length} technical/tool skill(s): ${verifiedSkillList}.`
    : "Deterministic evaluation completed based strictly on provided resume sections and text.";

  const ai = getAiClientIfConfigured();
  if (!ai) {
    return {
      source: "deterministic-fallback",
      summary: fallbackSummary,
      strengths: (deterministicResult?.skillsAnalysis?.verifiedSkills || [])
        .slice(0, 5)
        .map((s) => `Verified ${s.category} skill: ${s.name}`),
      missingEvidence: (
        deterministicResult?.skillsAnalysis?.missingKeywords || []
      )
        .slice(0, 5)
        .map(
          (m) =>
            `No verified resume evidence found for JD keyword: ${m.keyword}`,
        ),
      confirmedDeficiencies: (deterministicResult?.diagnostics?.critical || [])
        .slice(0, 5)
        .map((d) => d.message),
      notes: [
        "Gemini semantic layer skipped because GEMINI_API_KEY is not configured; deterministic score and grounded checks remain active.",
      ],
      recommendations: fallbackRecommendations,
    };
  }

  const prompt = `
You are a strict, evidence-grounded ATS semantic reviewer.
Analyze ONLY what is present in VERIFIED_EVIDENCE and DETERMINISTIC_SUMMARY.
NEVER invent or fabricate skills, years of experience, companies, roles, metrics, percentages, or outcomes.
Every recommendation MUST reference exact evidence excerpts from VERIFIED_EVIDENCE.
Do not suggest adding skills that are not in VERIFIED_EVIDENCE or required/mentioned in the target role/JD unless framed strictly as a factual gap check.

Target Role: ${targetRole || deterministicResult.targetRole || "Not specified"}
Has Job Description: ${Boolean(jobDescription && jobDescription.trim())}
Deterministic Overall Score: ${deterministicResult.overallAtsScore}
Deterministic JD Match Score: ${deterministicResult.jdMatchScore ?? "null"}
Verified Skills: ${verifiedSkillList || "None"}

VERIFIED_EVIDENCE:
${JSON.stringify(verifiedEvidence, null, 2)}

DIAGNOSTICS:
${JSON.stringify(deterministicResult.diagnostics, null, 2)}

Return ONLY valid JSON (no markdown fences) with:
{
  "summary": "string (max 2 factual sentences)",
  "strengths": ["string"],
  "missingEvidence": ["string"],
  "confirmedDeficiencies": ["string"],
  "notes": ["string"],
  "recommendations": [
    {
      "title": "string",
      "category": "content" | "ats" | "skills" | "structure" | "jd_alignment",
      "priority": "high" | "medium" | "low",
      "action": "string",
      "groundedIn": "string (exact quote/field from VERIFIED_EVIDENCE)",
      "evidenceIndex": 0
    }
  ]
}
`.trim();

  let parsed = null;
  for (const modelName of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: { temperature: 0.2 },
      });
      if (response?.text) {
        parsed = parseJsonSafe(response.text);
        if (parsed) break;
      }
    } catch {
      continue;
    }
  }

  if (!parsed) {
    return {
      source: "deterministic-fallback",
      summary: fallbackSummary,
      strengths: (deterministicResult?.skillsAnalysis?.verifiedSkills || [])
        .slice(0, 5)
        .map((s) => `Verified ${s.category} skill: ${s.name}`),
      missingEvidence: (
        deterministicResult?.skillsAnalysis?.missingKeywords || []
      )
        .slice(0, 5)
        .map(
          (m) =>
            `No verified resume evidence found for JD keyword: ${m.keyword}`,
        ),
      confirmedDeficiencies: (deterministicResult?.diagnostics?.critical || [])
        .slice(0, 5)
        .map((d) => d.message),
      notes: [
        "Gemini semantic response was unavailable or unparseable; grounded deterministic recommendations returned.",
      ],
      recommendations: fallbackRecommendations,
    };
  }

  const groundedRecs = [];
  const rawRecs = Array.isArray(parsed.recommendations)
    ? parsed.recommendations
    : [];

  rawRecs.slice(0, 6).forEach((rec, idx) => {
    const title = cleanText(rec?.title, 100);
    const action = cleanText(rec?.action, 240);
    const groundedIn = cleanText(rec?.groundedIn, 180);
    if (!title || !action || !groundedIn) return;
    if (
      !isClaimGroundedInEvidence(
        `${title} ${action}`,
        verifiedEvidence,
        allowedSkillNames,
      )
    ) {
      return;
    }

    const evIdx =
      typeof rec?.evidenceIndex === "number" &&
      rec.evidenceIndex >= 0 &&
      rec.evidenceIndex < verifiedEvidence.length
        ? rec.evidenceIndex
        : 0;
    const primaryRef = verifiedEvidence[evIdx]
      ? [verifiedEvidence[evIdx]]
      : pickEvidenceRefs(verifiedEvidence, 1);

    const cat = String(rec?.category || "").toLowerCase();
    const category = [
      "content",
      "ats",
      "skills",
      "structure",
      "jd_alignment",
    ].includes(cat)
      ? cat
      : "ats";
    const prio = String(rec?.priority || "").toLowerCase();
    const priority = ["high", "medium", "low"].includes(prio) ? prio : "medium";

    groundedRecs.push({
      recommendationId: `sem-rec-${idx + 1}`,
      title,
      category,
      priority,
      action,
      groundedIn,
      evidenceRefs: primaryRef,
      targetField: primaryRef[0]?.field || "",
      proposedValue: null,
      status: "pending",
      decidedAt: null,
    });
  });

  const finalRecommendations =
    groundedRecs.length > 0 ? groundedRecs : fallbackRecommendations;

  const summary = cleanText(parsed.summary, 360);
  const safeSummary =
    summary &&
    isClaimGroundedInEvidence(summary, verifiedEvidence, allowedSkillNames)
      ? summary
      : fallbackSummary;

  const filterGroundedList = (arr, limit) =>
    (Array.isArray(arr) ? arr : [])
      .map((item) => cleanText(item, 180))
      .filter(
        (item) =>
          item &&
          isClaimGroundedInEvidence(item, verifiedEvidence, allowedSkillNames),
      )
      .slice(0, limit);

  return {
    source: "gemini-grounded",
    summary: safeSummary,
    strengths: filterGroundedList(parsed.strengths, 5),
    missingEvidence: (Array.isArray(parsed.missingEvidence)
      ? parsed.missingEvidence
      : []
    )
      .map((item) => cleanText(item, 180))
      .filter(Boolean)
      .slice(0, 5),
    confirmedDeficiencies: filterGroundedList(parsed.confirmedDeficiencies, 5),
    notes: filterGroundedList(parsed.notes, 4),
    recommendations: finalRecommendations,
  };
};
