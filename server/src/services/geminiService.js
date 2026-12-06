import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const MODEL_CANDIDATES = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

// Genuine naming aliases only; distinct technologies remain separate.
const SKILL_ALIAS_GROUPS = [
  ["javascript", "js"],
  ["typescript", "ts"],
  ["react", "reactjs", "react.js", "react js"],
  ["node.js", "nodejs", "node js"],
  ["express", "expressjs", "express.js", "express js"],
  ["next.js", "nextjs", "next js"],
  ["vue.js", "vuejs", "vue js"],
  ["postgresql", "postgres"],
  ["rest api", "rest apis", "restful api", "restful apis"],
  ["c++", "cpp"],
  ["c#", "csharp"],
];

const MERN_STACK_SKILL_KEYS = new Set([
  "javascript",
  "js",
  "react",
  "reactjs",
  "react.js",
  "react js",
  "node.js",
  "nodejs",
  "node js",
  "express",
  "expressjs",
  "express.js",
  "express js",
  "mongodb",
]);

const KNOWN_TECHNICAL_SKILLS = [
  { canonical: "JavaScript", patterns: ["javascript", "\\bjs\\b"] },
  { canonical: "TypeScript", patterns: ["typescript", "\\bts\\b"] },
  { canonical: "React", patterns: ["react(?:\\.js|js|\\s+js)?"] },
  { canonical: "Node.js", patterns: ["node(?:\\.js|js|\\s+js)?"] },
  { canonical: "Express", patterns: ["express(?:\\.js|js|\\s+js)?"] },
  { canonical: "Next.js", patterns: ["next(?:\\.js|js|\\s+js)?"] },
  { canonical: "Vue.js", patterns: ["vue(?:\\.js|js|\\s+js)?"] },
  { canonical: "MongoDB", patterns: ["\\bmongodb\\b"] },
  { canonical: "PostgreSQL", patterns: ["postgresql", "\\bpostgres\\b"] },
  { canonical: "SQL", patterns: ["\\bsql\\b"] },
  { canonical: "MySQL", patterns: ["\\bmysql\\b"] },
  { canonical: "SQLite", patterns: ["\\bsqlite\\b"] },
  { canonical: "HTML", patterns: ["\\bhtml5?\\b"] },
  { canonical: "CSS", patterns: ["\\bcss3?\\b"] },
  { canonical: "Tailwind CSS", patterns: ["tailwind(?:\\s*css|css)?"] },
  { canonical: "Java", patterns: ["\\bjava\\b"] },
  { canonical: "Python", patterns: ["\\bpython\\b"] },
  { canonical: "C++", patterns: ["c\\+\\+", "\\bcpp\\b"] },
  { canonical: "C#", patterns: ["c#", "\\bcsharp\\b"] },
  { canonical: "REST APIs", patterns: ["rest(?:ful)?\\s*apis?"] },
  { canonical: "GraphQL", patterns: ["\\bgraphql\\b"] },
];

const KNOWN_TOOL_SKILLS = [
  { canonical: "Git", patterns: ["\\bgit\\b"] },
  { canonical: "GitHub", patterns: ["\\bgithub\\b"] },
  { canonical: "GitLab", patterns: ["\\bgitlab\\b"] },
  { canonical: "Docker", patterns: ["\\bdocker\\b"] },
  { canonical: "Kubernetes", patterns: ["\\bkubernetes\\b", "\\bk8s\\b"] },
  { canonical: "CI/CD", patterns: ["ci\\s*/\\s*cd", "\\bcicd\\b"] },
  { canonical: "Postman", patterns: ["\\bpostman\\b"] },
  { canonical: "Linux", patterns: ["\\blinux\\b"] },
  { canonical: "AWS", patterns: ["\\baws\\b", "amazon web services"] },
  { canonical: "Redis", patterns: ["\\bredis\\b"] },
  { canonical: "Vite", patterns: ["\\bvite\\b"] },
  { canonical: "Webpack", patterns: ["\\bwebpack\\b"] },
];

const TECHNICAL_NAME_KEYS = new Set(
  KNOWN_TECHNICAL_SKILLS.map((t) => t.canonical.toLowerCase()),
);

const TOOL_NAME_KEYS = new Set(
  KNOWN_TOOL_SKILLS.map((t) => t.canonical.toLowerCase()),
);

const ROLE_RELEVANCE_RULES = [
  {
    rolePattern: /\bmern(?:\s+stack)?\b/i,
    skills: [
      "JavaScript",
      "React",
      "Node.js",
      "Express",
      "MongoDB",
      "REST APIs",
      "Git",
    ],
  },
  {
    rolePattern: /\bfrontend(?:\s+developer|\s+engineer)?\b/i,
    skills: [
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "HTML",
      "CSS",
      "Tailwind CSS",
      "Git",
    ],
  },
  {
    rolePattern: /\bbackend(?:\s+developer|\s+engineer)?\b/i,
    skills: [
      "Node.js",
      "Express",
      "REST APIs",
      "SQL",
      "PostgreSQL",
      "MongoDB",
      "Docker",
      "Git",
    ],
  },
  {
    rolePattern: /\bfull\s*-?\s*stack(?:\s+developer|\s+engineer)?\b/i,
    skills: [
      "JavaScript",
      "TypeScript",
      "React",
      "Node.js",
      "Express",
      "MongoDB",
      "PostgreSQL",
      "REST APIs",
      "Git",
    ],
  },
];

const MERGED_PHRASE_REPLACEMENTS = [
  [/\byourresume\b/gi, "your resume"],
  [/\byourformatting\b/gi, "your formatting"],
  [/\bprocessand\b/gi, "process and"],
  [/\bandjob\b/gi, "and job"],
  [/\bexistingskills\b/gi, "existing skills"],
  [/\bwiththe\b/gi, "with the"],
  [/\bbased onprovided\b/gi, "based on provided"],
  [/\bin theresume\b/gi, "in the resume"],
  [/\bafew seconds\b/gi, "a few seconds"],
  [/\busingstrong\b/gi, "using strong"],
  [/\bkeywordand\b/gi, "Keyword and"],
  [/\bwhichis\b/gi, "which is"],
  [/\bthetarget\b/gi, "the target"],
  [/\btoolsand\b/gi, "tools and"],
];

const getAiClient = () => {
  if (!env.geminiApiKey || !env.geminiApiKey.trim()) {
    throw new AppError(
      "Gemini API key is not configured on the server. Add GEMINI_API_KEY in server/.env.",
      503,
    );
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey.trim() });
};

const isRetryableModelError = (err) => {
  const msg = String(err?.message || "").toLowerCase();
  const status = err?.status || err?.statusCode;
  return (
    status === 404 ||
    status === 503 ||
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("not found") ||
    msg.includes("not supported")
  );
};

const mapGeminiError = (err) => {
  if (err instanceof AppError) return err;

  console.error(
    "Gemini SDK raw error:",
    err?.status || err?.statusCode,
    err?.message || err,
  );

  const msg = String(err?.message || "").toLowerCase();
  const status = err?.status || err?.statusCode;

  if (
    status === 429 ||
    msg.includes("429") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("resource_exhausted")
  ) {
    return new AppError(
      "Gemini API rate limit or quota reached. Please wait a moment and try again.",
      429,
    );
  }
  if (
    status === 401 ||
    status === 403 ||
    msg.includes("api key") ||
    msg.includes("permission_denied")
  ) {
    return new AppError(
      "Invalid or unauthorized Gemini API key on server.",
      502,
    );
  }
  if (isRetryableModelError(err)) {
    return new AppError(
      "Gemini models are temporarily busy due to high demand. Please retry in a few seconds.",
      503,
    );
  }
  if (
    msg.includes("token") ||
    msg.includes("too long") ||
    msg.includes("max_tokens")
  ) {
    return new AppError(
      "Input exceeded model token limits. Shorten the text or job description and retry.",
      400,
    );
  }

  return new AppError(
    "AI service is temporarily unavailable. Please try again shortly.",
    502,
  );
};

const callGeminiText = async (prompt, temperature = 0.75) => {
  const ai = getAiClient();
  let lastError = null;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          temperature,
        },
      });

      const text = response?.text;
      if (text && text.trim()) {
        return text.trim();
      }
      lastError = new AppError("Gemini returned an empty response.", 502);
    } catch (err) {
      lastError = err;
      if (isRetryableModelError(err)) {
        continue;
      }
      throw mapGeminiError(err);
    }
  }

  throw mapGeminiError(lastError);
};

const parseJsonSafe = (rawText) => {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError("AI returned an unexpected format. Please retry.", 502);
  }
};

export const normalizeGeneratedText = (text) => {
  if (typeof text !== "string") return "";

  const protectedTokens = [];
  const protectToken = (match) => {
    const idx = protectedTokens.length;
    protectedTokens.push(match);
    return `@@TOKEN_${idx}@@`;
  };

  // Preserve URLs, emails, abbreviations, filenames, version numbers, and technical identifiers.
  let working = text
    .trim()
    .replace(/https?:\/\/[^\s)]+/gi, protectToken)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, protectToken)
    .replace(
      /\b[A-Za-z0-9_-]+\.(?:pdf|docx?|xlsx?|csv|txt|md|json|xml|yaml|yml|js|jsx|ts|tsx|py|java|html|css|sql)\b/gi,
      protectToken,
    )
    .replace(/\bv?\d+(?:\.\d+)+\b/gi, protectToken)
    .replace(/(?<![A-Za-z0-9_])(?:c\+\+|c#)(?![A-Za-z0-9_])/gi, protectToken)
    .replace(
      /\b(?:node\.js|nodejs|react\.js|reactjs|express\.js|expressjs|next\.js|nextjs|vue\.js|vuejs|cpp|csharp|ci\/cd)\b/gi,
      protectToken,
    )
    .replace(
      /(^|[^A-Za-z0-9])(e\.g\.|i\.e\.|etc\.|vs\.|approx\.)(?=$|[^A-Za-z0-9])/gi,
      (_, prefix, abbr) => `${prefix}${protectToken(abbr)}`,
    );

  for (const [pattern, replacement] of MERGED_PHRASE_REPLACEMENTS) {
    working = working.replace(pattern, replacement);
  }

  working = working
    .replace(/([a-zA-Z0-9])([,;:])([A-Za-z])/g, "$1$2 $3")
    .replace(/([.!?])([A-Za-z])/g, "$1 $2")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +([,;:.!?])/g, "$1")
    .trim();

  return working.replace(/@@TOKEN_(\d+)@@/g, (_, index) => {
    return protectedTokens[Number(index)] || "";
  });
};

const cleanStringList = (list, limit = 15, itemMax = 120) => {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const val =
      typeof item === "string"
        ? normalizeGeneratedText(item).slice(0, itemMax)
        : "";
    if (!val) continue;
    const key = val.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(val);
    if (out.length >= limit) break;
  }
  return out;
};

const normalizeSkillKey = (skill) =>
  String(skill || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const getSkillAliasSet = (skill) => {
  const norm = normalizeSkillKey(skill);
  const aliases = new Set([norm]);
  for (const group of SKILL_ALIAS_GROUPS) {
    if (group.includes(norm)) {
      for (const alias of group) {
        aliases.add(alias);
      }
    }
  }
  return aliases;
};

const buildSkillAliasLookup = (skills = []) => {
  const lookup = new Set();
  for (const skill of skills) {
    for (const alias of getSkillAliasSet(skill)) {
      lookup.add(alias);
    }
  }
  return lookup;
};

const hasMatchingAlias = (skill, aliasLookup) => {
  for (const alias of getSkillAliasSet(skill)) {
    if (aliasLookup.has(alias)) return true;
  }
  return false;
};

const matchesTextToken = (text, pattern) => {
  if (!text) return false;

  const regex = new RegExp(`(^|[^a-z0-9+#.])${pattern}([^a-z0-9+#]|$)`, "i");

  return regex.test(text);
};

const isGenericDefaultRole = (targetRole = "") =>
  String(targetRole || "")
    .trim()
    .toLowerCase() === "software developer";

const hasExplicitRoleOrJdFilter = (targetRole = "", jobDescription = "") => {
  const roleTrimmed = String(targetRole || "").trim();
  const jdTrimmed = String(jobDescription || "").trim();
  if (jdTrimmed.length > 0) return true;
  if (!roleTrimmed || isGenericDefaultRole(roleTrimmed)) return false;
  return true;
};

// Catalog-first classification; unknown skills default consistently to "technical".
const resolveCatalogCategory = (skill) => {
  const aliases = getSkillAliasSet(skill);

  for (const alias of aliases) {
    if (TECHNICAL_NAME_KEYS.has(alias)) return "technical";
    if (TOOL_NAME_KEYS.has(alias)) return "tools";
  }

  for (const item of KNOWN_TECHNICAL_SKILLS) {
    if (item.patterns.some((p) => matchesTextToken(skill, p))) {
      return "technical";
    }
  }

  for (const item of KNOWN_TOOL_SKILLS) {
    if (item.patterns.some((p) => matchesTextToken(skill, p))) {
      return "tools";
    }
  }

  return "technical";
};

const isKnownSoftwareCatalogSkill = (skill) => {
  const aliases = getSkillAliasSet(skill);
  for (const alias of aliases) {
    if (TECHNICAL_NAME_KEYS.has(alias) || TOOL_NAME_KEYS.has(alias)) {
      return true;
    }
  }
  for (const item of [...KNOWN_TECHNICAL_SKILLS, ...KNOWN_TOOL_SKILLS]) {
    if (item.patterns.some((p) => matchesTextToken(skill, p))) {
      return true;
    }
  }
  return false;
};

const isSkillRelevantToContext = (
  skill,
  targetRole = "",
  jobDescription = "",
) => {
  const roleText = String(targetRole || "").trim();
  const jdText = String(jobDescription || "").trim();
  if (!hasExplicitRoleOrJdFilter(roleText, jdText)) {
    return true;
  }

  const combined = `${roleText}\n${jdText}`;
  const aliases = getSkillAliasSet(skill);

  if (/\bmern(?:\s+stack)?\b/i.test(combined)) {
    for (const alias of aliases) {
      if (MERN_STACK_SKILL_KEYS.has(alias)) {
        return true;
      }
    }
  }

  for (const alias of aliases) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (matchesTextToken(combined, escaped)) {
      return true;
    }
  }

  for (const item of [...KNOWN_TECHNICAL_SKILLS, ...KNOWN_TOOL_SKILLS]) {
    if (
      aliases.has(item.canonical.toLowerCase()) ||
      item.patterns.some((p) =>
        aliases.has(p.replace(/\\b/g, "").toLowerCase()),
      )
    ) {
      if (item.patterns.some((p) => matchesTextToken(combined, p))) {
        return true;
      }
    }
  }

  return false;
};

const isMissingSkillRelevantToContext = (
  skill,
  targetRole = "",
  jobDescription = "",
) => {
  const roleText = String(targetRole || "").trim();
  const jdText = String(jobDescription || "").trim();

  if (!jdText && !roleText) {
    return false;
  }

  if (!jdText && isGenericDefaultRole(roleText)) {
    return isKnownSoftwareCatalogSkill(skill);
  }

  if (isSkillRelevantToContext(skill, roleText, jdText)) {
    return true;
  }

  const aliases = getSkillAliasSet(skill);
  for (const rule of ROLE_RELEVANCE_RULES) {
    if (rule.rolePattern.test(roleText)) {
      const ruleLookup = buildSkillAliasLookup(rule.skills);
      for (const alias of aliases) {
        if (ruleLookup.has(alias)) {
          return true;
        }
      }
    }
  }

  return false;
};

const extractMentionedCatalogSkills = (
  targetRole = "",
  jobDescription = "",
) => {
  const roleText = String(targetRole || "").trim();
  const jdText = String(jobDescription || "").trim();
  if (!hasExplicitRoleOrJdFilter(roleText, jdText)) {
    return { technical: [], tools: [] };
  }

  const combined = `${roleText}\n${jdText}`.trim();
  const technical = [];
  const tools = [];

  if (/\bmern(?:\s+stack)?\b/i.test(combined)) {
    for (const mernSkill of [
      "JavaScript",
      "React",
      "Node.js",
      "Express",
      "MongoDB",
    ]) {
      technical.push(mernSkill);
    }
  }

  for (const entry of KNOWN_TECHNICAL_SKILLS) {
    if (entry.patterns.some((p) => matchesTextToken(combined, p))) {
      technical.push(entry.canonical);
    }
  }

  for (const entry of KNOWN_TOOL_SKILLS) {
    if (entry.patterns.some((p) => matchesTextToken(combined, p))) {
      tools.push(entry.canonical);
    }
  }

  return { technical, tools };
};

const computeDeterministicSkillGap = ({
  currentSkills = [],
  targetRole = "",
  jobDescription = "",
  aiMatchedSkills = [],
  aiMissingTechnical = [],
  aiMissingTools = [],
  aiSuggestedTechnical = [],
  aiSuggestedTools = [],
}) => {
  const currentAliasLookup = buildSkillAliasLookup(currentSkills);
  const mentioned = extractMentionedCatalogSkills(targetRole, jobDescription);

  const matchedSkills = [];
  const matchedKeys = new Set();

  const addMatched = (label) => {
    const cleaned = normalizeGeneratedText(label).slice(0, 80);
    if (!cleaned) return;
    const key = normalizeSkillKey(cleaned);
    if (matchedKeys.has(key)) return;
    matchedKeys.add(key);
    matchedSkills.push(cleaned);
  };

  for (const skill of currentSkills) {
    if (isSkillRelevantToContext(skill, targetRole, jobDescription)) {
      addMatched(skill);
    }
  }

  for (const aiSkill of aiMatchedSkills) {
    if (
      hasMatchingAlias(aiSkill, currentAliasLookup) &&
      isSkillRelevantToContext(aiSkill, targetRole, jobDescription)
    ) {
      const original = currentSkills.find((s) =>
        hasMatchingAlias(s, getSkillAliasSet(aiSkill)),
      );
      addMatched(original || aiSkill);
    }
  }

  const missingTechnicalSkills = [];
  const missingTechKeys = new Set();
  const missingTools = [];
  const missingToolKeys = new Set();

  const tryAddMissing = (rawSkill) => {
    const cleaned = normalizeGeneratedText(rawSkill).slice(0, 80);
    if (!cleaned) return;
    if (hasMatchingAlias(cleaned, currentAliasLookup)) return;

    const key = normalizeSkillKey(cleaned);
    if (matchedKeys.has(key)) return;
    if (!isMissingSkillRelevantToContext(cleaned, targetRole, jobDescription)) {
      return;
    }

    const category = resolveCatalogCategory(cleaned);

    if (category === "tools") {
      if (
        !missingToolKeys.has(key) &&
        !missingTechKeys.has(key) &&
        missingTools.length < 10
      ) {
        missingToolKeys.add(key);
        missingTools.push(cleaned);
      }
    } else if (
      !missingTechKeys.has(key) &&
      !missingToolKeys.has(key) &&
      missingTechnicalSkills.length < 10
    ) {
      missingTechKeys.add(key);
      missingTechnicalSkills.push(cleaned);
    }
  };

  for (const tech of mentioned.technical) {
    tryAddMissing(tech);
  }
  for (const tool of mentioned.tools) {
    tryAddMissing(tool);
  }
  for (const skill of [
    ...aiMissingTechnical,
    ...aiMissingTools,
    ...aiSuggestedTechnical,
    ...aiSuggestedTools,
  ]) {
    tryAddMissing(skill);
  }

  return {
    suggestions: {
      technical: missingTechnicalSkills.slice(0, 8),
      tools: missingTools.slice(0, 8),
    },
    skillGap: {
      matchedSkills: matchedSkills.slice(0, 15),
      missingTechnicalSkills,
      missingTools,
    },
  };
};

// Build lookup exclusively from actual resumeSnapshot and resumeText evidence.
const extractResumeSkillLookup = (resumeSnapshot = null, resumeText = "") => {
  const evidenceItems = [];

  if (resumeSnapshot && typeof resumeSnapshot === "object") {
    const tech = resumeSnapshot.skills?.technical || [];
    const tools = resumeSnapshot.skills?.tools || [];
    const soft = resumeSnapshot.skills?.soft || [];
    evidenceItems.push(...tech, ...tools, ...soft);

    for (const proj of resumeSnapshot.projects || []) {
      evidenceItems.push(...(proj?.techStack || []));
    }
  }

  const extraSectionsText =
    resumeSnapshot && typeof resumeSnapshot === "object"
      ? [
          ...(resumeSnapshot.education || []).map((e) =>
            [e?.institution, e?.degree, e?.field, e?.score]
              .filter(Boolean)
              .join(" "),
          ),
          ...(resumeSnapshot.certifications || []).map((c) =>
            [c?.title, c?.issuer].filter(Boolean).join(" "),
          ),
          ...(resumeSnapshot.achievements || []),
          ...(resumeSnapshot.languages || []).map((l) =>
            [l?.language, l?.proficiency].filter(Boolean).join(" "),
          ),
          ...(resumeSnapshot.customSections || []).map((cs) =>
            [cs?.title, ...(cs?.items || [])].filter(Boolean).join(" "),
          ),
        ].join("\n")
      : "";

  const combinedText = `${
    resumeSnapshot?.headline || ""
  }\n${resumeSnapshot?.summary || ""}\n${(resumeSnapshot?.workExperience || [])
    .map(
      (e) =>
        `${e?.role || ""} ${e?.company || ""} ${(e?.bullets || []).join(" ")}`,
    )
    .join("\n")}\n${(resumeSnapshot?.projects || [])
    .map((p) => `${p?.name || ""} ${(p?.bullets || []).join(" ")}`)
    .join("\n")}\n${extraSectionsText}\n${resumeText || ""}`.trim();

  if (combinedText) {
    // MERN Stack is evidence of its core technologies.
    // Do not infer REST APIs, Git, or GitHub from MERN alone.
    if (/\bmern(?:\s+stack)?\b/i.test(combinedText)) {
      evidenceItems.push(
        "JavaScript",
        "React",
        "Node.js",
        "Express",
        "MongoDB",
      );
    }

    for (const entry of [...KNOWN_TECHNICAL_SKILLS, ...KNOWN_TOOL_SKILLS]) {
      if (entry.patterns.some((p) => matchesTextToken(combinedText, p))) {
        evidenceItems.push(entry.canonical);
      }
    }

    for (const group of SKILL_ALIAS_GROUPS) {
      if (
        group.some((alias) => {
          const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          return matchesTextToken(combinedText, escaped);
        })
      ) {
        evidenceItems.push(group[0]);
      }
    }
  }

  return {
    lookup: buildSkillAliasLookup(evidenceItems),
    combinedText,
  };
};

const isKeywordPresentInJobDescription = (keyword, jobDescription = "") => {
  const jdText = String(jobDescription || "").trim();
  if (!keyword || !jdText) return false;

  const aliases = getSkillAliasSet(keyword);
  for (const alias of aliases) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (matchesTextToken(jdText, escaped)) {
      return true;
    }
  }

  for (const item of [...KNOWN_TECHNICAL_SKILLS, ...KNOWN_TOOL_SKILLS]) {
    const itemAliases = new Set([
      item.canonical.toLowerCase(),
      ...item.patterns.map((p) => p.replace(/\\b/g, "").toLowerCase()),
    ]);
    const sharesToken = [...aliases].some((a) => itemAliases.has(a));
    if (sharesToken && item.patterns.some((p) => matchesTextToken(jdText, p))) {
      return true;
    }
  }

  const normalized = normalizeSkillKey(keyword);
  if (normalized) {
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (matchesTextToken(jdText, escaped)) {
      return true;
    }
  }

  return false;
};

const validateExtractedKeywords = (candidateExtracted, jobDescription = "") => {
  const out = [];
  const seen = new Set();
  for (const raw of candidateExtracted || []) {
    const cleaned = normalizeGeneratedText(raw).slice(0, 80);
    if (!cleaned) continue;
    if (!isKeywordPresentInJobDescription(cleaned, jobDescription)) {
      continue;
    }
    const key = normalizeSkillKey(cleaned);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= 15) break;
  }
  return out;
};

const isKeywordEvidencedInResume = (
  keyword,
  resumeAliasLookup,
  combinedResumeText = "",
) => {
  if (!keyword) return false;
  if (hasMatchingAlias(keyword, resumeAliasLookup)) {
    return true;
  }
  const normalized = normalizeSkillKey(keyword);
  if (normalized && combinedResumeText) {
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (matchesTextToken(combinedResumeText, escaped)) {
      return true;
    }
  }
  return false;
};

const validateMatchedKeywords = (
  candidateKeywords,
  resumeAliasLookup,
  combinedResumeText = "",
  jobDescription = "",
) => {
  const out = [];
  const seen = new Set();
  const matchedAliasLookup = new Set();

  const tryAddMatched = (rawKeyword) => {
    if (out.length >= 15) return;
    const cleaned = normalizeGeneratedText(rawKeyword).slice(0, 80);
    if (!cleaned) return;
    if (
      !isKeywordEvidencedInResume(
        cleaned,
        resumeAliasLookup,
        combinedResumeText,
      ) ||
      !isKeywordPresentInJobDescription(cleaned, jobDescription)
    ) {
      return;
    }
    const key = normalizeSkillKey(cleaned);
    if (seen.has(key) || hasMatchingAlias(cleaned, matchedAliasLookup)) {
      return;
    }
    seen.add(key);
    for (const alias of getSkillAliasSet(cleaned)) {
      matchedAliasLookup.add(alias);
    }
    out.push(cleaned);
  };

  for (const raw of candidateKeywords || []) {
    tryAddMatched(raw);
    if (out.length >= 15) break;
  }

  for (const entry of [...KNOWN_TECHNICAL_SKILLS, ...KNOWN_TOOL_SKILLS]) {
    if (out.length >= 15) break;
    tryAddMatched(entry.canonical);
  }

  return out;
};

const validateMissingKeywords = (
  candidateMissing,
  resumeAliasLookup,
  combinedResumeText = "",
  jobDescription = "",
  validatedMatchedKeywords = [],
) => {
  const matchedAliasLookup = buildSkillAliasLookup(validatedMatchedKeywords);
  const out = [];
  const seen = new Set();

  for (const raw of candidateMissing || []) {
    const cleaned = normalizeGeneratedText(raw).slice(0, 80);
    if (!cleaned) continue;
    if (!isKeywordPresentInJobDescription(cleaned, jobDescription)) {
      continue;
    }
    if (
      isKeywordEvidencedInResume(
        cleaned,
        resumeAliasLookup,
        combinedResumeText,
      ) ||
      hasMatchingAlias(cleaned, matchedAliasLookup)
    ) {
      continue;
    }
    const key = normalizeSkillKey(cleaned);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= 15) break;
  }

  return out;
};

const validateJdSkillGap = ({
  rawSkillGap,
  jobDescription,
  resumeAliasLookup,
  combinedResumeText,
  matchedKeywords,
  missingKeywords,
}) => {
  const verifiedMatched = validateMatchedKeywords(
    [...matchedKeywords, ...(rawSkillGap?.matchedSkills || [])],
    resumeAliasLookup,
    combinedResumeText,
    jobDescription,
  );
  const verifiedMatchedKeys = new Set(
    verifiedMatched.map((s) => normalizeSkillKey(s)),
  );
  const verifiedMatchedAliases = buildSkillAliasLookup(verifiedMatched);

  const verifiedMissingKeywords = validateMissingKeywords(
    missingKeywords,
    resumeAliasLookup,
    combinedResumeText,
    jobDescription,
    verifiedMatched,
  );

  const missingTechnicalSkills = [];
  const missingTechKeys = new Set();
  const missingTools = [];
  const missingToolKeys = new Set();

  const tryAddJdMissing = (rawItem) => {
    const cleaned = normalizeGeneratedText(rawItem).slice(0, 80);
    if (!cleaned) return;
    if (
      isKeywordEvidencedInResume(
        cleaned,
        resumeAliasLookup,
        combinedResumeText,
      ) ||
      hasMatchingAlias(cleaned, verifiedMatchedAliases)
    ) {
      return;
    }

    const key = normalizeSkillKey(cleaned);
    if (verifiedMatchedKeys.has(key)) return;

    const directlyInJd = isKeywordPresentInJobDescription(
      cleaned,
      jobDescription,
    );
    const matchesVerifiedMissingAlias = verifiedMissingKeywords.some(
      (mk) =>
        normalizeSkillKey(mk) === key ||
        hasMatchingAlias(mk, getSkillAliasSet(cleaned)),
    );
    if (!directlyInJd && !matchesVerifiedMissingAlias) return;

    const category = resolveCatalogCategory(cleaned);
    if (category === "tools") {
      if (
        !missingToolKeys.has(key) &&
        !missingTechKeys.has(key) &&
        missingTools.length < 10
      ) {
        missingToolKeys.add(key);
        missingTools.push(cleaned);
      }
    } else if (
      !missingTechKeys.has(key) &&
      !missingToolKeys.has(key) &&
      missingTechnicalSkills.length < 10
    ) {
      missingTechKeys.add(key);
      missingTechnicalSkills.push(cleaned);
    }
  };

  for (const mk of verifiedMissingKeywords) {
    tryAddJdMissing(mk);
  }
  for (const item of [
    ...(rawSkillGap?.missingTechnicalSkills || []),
    ...(rawSkillGap?.missingTools || []),
  ]) {
    tryAddJdMissing(item);
  }

  const validMissingKeys = new Set([...missingTechKeys, ...missingToolKeys]);
  const prioritizedGaps = Array.isArray(rawSkillGap?.prioritizedGaps)
    ? rawSkillGap.prioritizedGaps
        .slice(0, 8)
        .map((gap) => {
          const skill =
            typeof gap?.skill === "string"
              ? normalizeGeneratedText(gap.skill).slice(0, 80)
              : "";
          if (!skill) return null;
          if (
            isKeywordEvidencedInResume(
              skill,
              resumeAliasLookup,
              combinedResumeText,
            ) ||
            hasMatchingAlias(skill, verifiedMatchedAliases)
          ) {
            return null;
          }

          const key = normalizeSkillKey(skill);
          const matchesValidatedMissing =
            validMissingKeys.has(key) ||
            [...validMissingKeys].some((mk) =>
              hasMatchingAlias(mk, getSkillAliasSet(skill)),
            );
          if (!matchesValidatedMissing) return null;

          const category = resolveCatalogCategory(skill);
          const impRaw = String(gap?.importance || "").toLowerCase();
          const importance =
            impRaw === "high" || impRaw === "medium" || impRaw === "low"
              ? impRaw
              : "medium";
          const reason =
            typeof gap?.reason === "string"
              ? normalizeGeneratedText(gap.reason).slice(0, 220)
              : "";
          return { skill, category, importance, reason };
        })
        .filter(Boolean)
    : [];

  return {
    matchedSkills: verifiedMatched,
    missingTechnicalSkills,
    missingTools,
    prioritizedGaps,
  };
};

const clampScore = (val, fallback = 0) => {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
};

const buildVariationNote = (variationSeed) =>
  variationSeed
    ? `Regeneration ID: ${variationSeed}. Adopt a clearly different opening, sentence rhythm, and focus while staying strictly grounded in the input and avoiding generic resume clichés like "results-driven", "passionate", "robust", "scalable, high-performance", or "leveraging".`
    : `Avoid generic resume clichés like "results-driven", "passionate", "robust", "scalable, high-performance", or "leveraging".`;

const formatResumeSnapshotForPrompt = (resumeSnapshot, resumeText) => {
  const parts = [];

  if (resumeSnapshot && typeof resumeSnapshot === "object") {
    const info = resumeSnapshot.personalInfo || {};
    const contactParts = [
      info.fullName && `Name: ${info.fullName}`,
      info.email && `Email: ${info.email}`,
      info.phone && `Phone: ${info.phone}`,
      info.location && `Location: ${info.location}`,
      info.linkedin && `LinkedIn: ${info.linkedin}`,
      info.github && `GitHub: ${info.github}`,
      info.website && `Website: ${info.website}`,
    ].filter(Boolean);
    if (contactParts.length) {
      parts.push(`Personal Information:\n- ${contactParts.join("\n- ")}`);
    }

    if (resumeSnapshot.headline || info.headline) {
      parts.push(`Headline: ${resumeSnapshot.headline || info.headline}`);
    }
    if (resumeSnapshot.targetRole) {
      parts.push(`Target Role: ${resumeSnapshot.targetRole}`);
    }
    if (resumeSnapshot.summary) {
      parts.push(`Summary: ${resumeSnapshot.summary}`);
    }
    if (
      Array.isArray(resumeSnapshot.sectionOrder) &&
      resumeSnapshot.sectionOrder.length
    ) {
      parts.push(`Section Order: ${resumeSnapshot.sectionOrder.join(" -> ")}`);
    }

    const tech = resumeSnapshot.skills?.technical || [];
    const tools = resumeSnapshot.skills?.tools || [];
    const soft = resumeSnapshot.skills?.soft || [];
    if (tech.length) parts.push(`Technical Skills: ${tech.join(", ")}`);
    if (tools.length) parts.push(`Tools: ${tools.join(", ")}`);
    if (soft.length) parts.push(`Soft Skills: ${soft.join(", ")}`);

    if (
      Array.isArray(resumeSnapshot.workExperience) &&
      resumeSnapshot.workExperience.length
    ) {
      const expLines = resumeSnapshot.workExperience.map((exp) => {
        const dates = [exp.startDate, exp.current ? "Present" : exp.endDate]
          .filter(Boolean)
          .join(" - ");
        const header =
          [exp.role, exp.company, exp.location, dates && `(${dates})`]
            .filter(Boolean)
            .join(" | ") || "Role";
        const bullets = (exp.bullets || []).filter(Boolean).join(" | ");
        return bullets ? `${header}: ${bullets}` : header;
      });
      parts.push(`Experience:\n- ${expLines.join("\n- ")}`);
    }

    if (
      Array.isArray(resumeSnapshot.projects) &&
      resumeSnapshot.projects.length
    ) {
      const projLines = resumeSnapshot.projects.map((proj) => {
        const stack = (proj.techStack || []).filter(Boolean).join(", ");
        const links = [
          proj.liveUrl && `Live: ${proj.liveUrl}`,
          proj.repoUrl && `Repo: ${proj.repoUrl}`,
        ]
          .filter(Boolean)
          .join(", ");
        const bullets = (proj.bullets || []).filter(Boolean).join(" | ");
        const meta = [
          proj.name || "Project",
          stack && `[${stack}]`,
          links && `(${links})`,
        ]
          .filter(Boolean)
          .join(" ");
        return bullets ? `${meta}: ${bullets}` : meta;
      });
      parts.push(`Projects:\n- ${projLines.join("\n- ")}`);
    }

    if (
      Array.isArray(resumeSnapshot.education) &&
      resumeSnapshot.education.length
    ) {
      const eduLines = resumeSnapshot.education.map((edu) => {
        const dates = [edu.startDate, edu.endDate].filter(Boolean).join(" - ");
        const degreeField = [edu.degree, edu.field]
          .filter(Boolean)
          .join(" in ");
        return (
          [
            degreeField,
            edu.institution,
            edu.score && `Score: ${edu.score}`,
            dates && `(${dates})`,
          ]
            .filter(Boolean)
            .join(" | ") || "Education"
        );
      });
      parts.push(`Education:\n- ${eduLines.join("\n- ")}`);
    }

    if (
      Array.isArray(resumeSnapshot.certifications) &&
      resumeSnapshot.certifications.length
    ) {
      const certLines = resumeSnapshot.certifications.map((cert) =>
        [cert.title, cert.issuer, cert.date].filter(Boolean).join(" | "),
      );
      parts.push(`Certifications:\n- ${certLines.join("\n- ")}`);
    }

    if (
      Array.isArray(resumeSnapshot.achievements) &&
      resumeSnapshot.achievements.length
    ) {
      parts.push(
        `Achievements:\n- ${resumeSnapshot.achievements.join("\n- ")}`,
      );
    }

    if (
      Array.isArray(resumeSnapshot.languages) &&
      resumeSnapshot.languages.length
    ) {
      const langLines = resumeSnapshot.languages.map((lang) =>
        [lang.language, lang.proficiency && `(${lang.proficiency})`]
          .filter(Boolean)
          .join(" "),
      );
      parts.push(`Languages:\n- ${langLines.join("\n- ")}`);
    }

    if (
      Array.isArray(resumeSnapshot.customSections) &&
      resumeSnapshot.customSections.length
    ) {
      const customLines = resumeSnapshot.customSections.map((sec) => {
        const items = (sec.items || []).filter(Boolean).join(" | ");
        return items
          ? `${sec.title || "Section"}: ${items}`
          : sec.title || "Section";
      });
      parts.push(`Custom Sections:\n- ${customLines.join("\n- ")}`);
    }
  }

  if (resumeText) {
    parts.push(`Additional Resume Text:\n${resumeText}`);
  }

  return parts.join("\n\n").trim();
};

export const generateSummaryWithGemini = async ({
  targetRole,
  skills,
  context,
  jobDescription = "",
  variationSeed,
}) => {
  const variationNote = buildVariationNote(variationSeed);
  const jdBlock = jobDescription
    ? `\nTarget Job Description (align terminology only where supported by the candidate's actual skills and context):\n"""\n${jobDescription}\n"""`
    : "";

  const prompt = `
You are an expert technical resume writer. Write a concise, ATS-friendly professional summary (2 to 3 sentences, max 65 words) grounded specifically in the candidate's target role, listed skills, and background context.
Use proper spaces between all words and proper punctuation. Never merge words together.
Never invent fake years of experience, companies, roles, degrees, or metrics not present in the input.
${variationNote}
Target Role: ${targetRole}
Skills: ${skills.join(", ") || "Not specified"}
Background Context: ${context || "Not specified"}${jdBlock}

Return ONLY a valid JSON object with:
- "summary": string (the tailored summary paragraph with clear spacing)
- "addressedKeywords": array of up to 8 keywords or skills from the input and job description actually reflected in the summary

No markdown fences.
`.trim();

  const raw = await callGeminiText(prompt, 0.75);
  try {
    const parsed = parseJsonSafe(raw);
    const summary = normalizeGeneratedText(
      typeof parsed?.summary === "string" && parsed.summary.trim()
        ? parsed.summary
        : raw,
    );
    return {
      summary,
      beforeSummary: context || "",
      addressedKeywords: cleanStringList(parsed?.addressedKeywords, 8, 60),
    };
  } catch {
    return {
      summary: normalizeGeneratedText(raw),
      beforeSummary: context || "",
      addressedKeywords: [],
    };
  }
};

export const improveContentWithGemini = async ({
  content,
  targetRole,
  jobDescription = "",
  variationSeed,
}) => {
  const variationNote = buildVariationNote(variationSeed);
  const jdBlock = jobDescription
    ? `\nReference Job Description (align phrasing only where truthful to the original content):\n"""\n${jobDescription}\n"""`
    : "";

  const prompt = `
You are an expert resume editor. Rewrite the resume content below for clarity, strong action verbs, and ATS readability while preserving every factual detail.
Use proper spacing between all words and proper punctuation. Never merge words together.
Never invent numbers, dates, tools, or claims not present in the original content.
${variationNote}
Target Role: ${targetRole || "General Software Role"}
Original Content:
"""
${content}
"""${jdBlock}

Return ONLY a valid JSON object with:
- "improvedContent": string with clear spacing and punctuation
- "changesSummary": string (1 concise sentence with proper spacing explaining the grounded edit)

No markdown fences.
`.trim();

  const raw = await callGeminiText(prompt, 0.7);
  try {
    const parsed = parseJsonSafe(raw);
    const improvedContent = normalizeGeneratedText(
      typeof parsed?.improvedContent === "string" &&
        parsed.improvedContent.trim()
        ? parsed.improvedContent
        : raw,
    );
    return {
      improvedContent,
      beforeContent: content,
      changesSummary:
        typeof parsed?.changesSummary === "string"
          ? normalizeGeneratedText(parsed.changesSummary).slice(0, 240)
          : "",
    };
  } catch {
    return {
      improvedContent: normalizeGeneratedText(raw),
      beforeContent: content,
      changesSummary: "",
    };
  }
};

export const generateBulletsWithGemini = async (
  {
    title,
    organization,
    techStack,
    notes,
    existingBullets = [],
    jobDescription = "",
    variationSeed,
  },
  kind = "experience",
) => {
  const isProject = kind === "project";
  const label = isProject ? "software project" : "work experience role";
  const variationNote = buildVariationNote(variationSeed);

  const existingBlock = existingBullets.length
    ? `\nExisting Bullets:\n- ${existingBullets.join("\n- ")}`
    : "";

  const jdBlock = jobDescription
    ? `\nTarget Job Description (use matching terminology only when supported by the candidate's actual work and the inputs below):\n"""\n${jobDescription}\n"""`
    : "";

  const experienceInstructions = `
EXPERIENCE-SPECIFIC RULES:
- Write bullets as genuine work contributions for the stated role, not as generic project descriptions.
- Start each bullet with a precise, varied action verb that matches the responsibility actually described.
- Explain what the candidate personally did, the relevant technology or process used, and the purpose or outcome only when that outcome is supplied.
- Prefer concrete responsibilities such as developing, implementing, maintaining, debugging, testing, documenting, supporting, or coordinating only when the notes support them.
- Do not claim leadership, ownership, collaboration, client interaction, deployment, production usage, mentoring, or independent decision-making unless explicitly stated.
- Do not turn a personal, academic, or portfolio project into employment or internship experience. Do not invent an employer, designation, dates, employment type, team, client, or business context.
- Do not add numerical impact, percentages, scale, revenue, performance gains, or other results unless the exact fact is present in the notes or existing bullets.
- Avoid vague filler such as "worked on various tasks", "responsible for", "helped the team", "improved efficiency", and "successfully completed".
- If the input is limited, write fewer specific bullets rather than padding the response with generic or unsupported claims. Return at least 1 and at most 4 bullets.
`;

  const projectInstructions = `
PROJECT-SPECIFIC RULES:
- Describe the actual software product, features, implementation, and technical decisions supported by the inputs.
- Use action verbs and name relevant technologies only when supplied.
- Do not describe the project as employment, client work, or a production business unless explicitly stated.
- Do not invent users, revenue, scale, metrics, deployment, security guarantees, or business outcomes.
`;

  const prompt = `
You are an expert technical resume writer. Generate concise, specific, ATS-friendly resume bullet points for a ${label}.
Use proper spaces between all words and proper punctuation. Never merge words together.
Never invent metrics, percentages, user counts, latency numbers, dates, tools, achievements, responsibilities, or outcomes. Every claim must be directly supported by the provided title, organization/context, tech stack, notes, or existing bullets.
${isProject ? projectInstructions : experienceInstructions}
${variationNote}
Role / Project Title: ${title || "Not specified"}
Organization / Context: ${organization || "Not specified"}
Relevant Skills / Tech Stack: ${(techStack || []).join(", ") || "Not specified"}
Actual Work Details / Project Notes:
"""
${notes || "Not specified"}
"""${existingBlock}${jdBlock}

Write bullets that are:
- Specific to the supplied information, not reusable generic resume statements.
- Clear, concise, professional, and suitable for an ATS-friendly resume.
- Distinct from one another, without repeating the same responsibility in different words.
- Grammatically complete and written in consistent past tense for completed work.

Return ONLY a valid JSON object with:
- "bullets": array of 1 to 4 strings
- "targetedKeywords": array of up to 8 relevant skills or terms explicitly grounded in the inputs

No markdown fences.
`.trim();

  const raw = await callGeminiText(prompt, isProject ? 0.55 : 0.35);
  const parsed = parseJsonSafe(raw);
  const rawBullets = Array.isArray(parsed) ? parsed : parsed?.bullets;

  if (!Array.isArray(rawBullets)) {
    throw new AppError("AI did not return a valid list of bullet points.", 502);
  }

  const bullets = cleanStringList(rawBullets, 4, 300);

  if (!bullets.length) {
    throw new AppError("AI returned empty bullet points. Please retry.", 502);
  }

  return {
    bullets,
    beforeBullets: existingBullets,
    targetedKeywords: cleanStringList(parsed?.targetedKeywords, 8, 60),
  };
};

export const suggestSkillsWithGemini = async ({
  targetRole,
  currentSkills,
  jobDescription = "",
  variationSeed,
}) => {
  const variationNote = buildVariationNote(variationSeed);
  const jdBlock = jobDescription
    ? `\nJob Description Context:\n"""\n${jobDescription}\n"""`
    : "";

  const prompt = `
You are a career coach and technical recruiter. Based on the target role, current skills, and optional job description, suggest relevant technical skills and tools that complement the candidate's existing skills without duplicating or listing existing skills as missing.
Use proper spaces between all words and proper punctuation. Never merge words together.
Never claim that the candidate possesses a skill that is not present in their actual input.
${variationNote}
Target Role: ${targetRole}
Current Skills: ${currentSkills.join(", ") || "None listed"}${jdBlock}

Return ONLY a valid JSON object with:
- "technical": array of up to 8 concise technical skill names not already in Current Skills (strings)
- "tools": array of up to 8 concise tool or platform names not already in Current Skills (strings)
- "matchedSkills": array of up to 15 skills from Current Skills that align with the role and job description (strings)
- "missingTechnicalSkills": array of up to 10 relevant technical skills not in Current Skills (strings)
- "missingTools": array of up to 10 relevant tools not in Current Skills (strings)

No markdown fences.
`.trim();

  let parsed = {};
  try {
    const raw = await callGeminiText(prompt, 0.35);
    parsed = parseJsonSafe(raw);
  } catch (err) {
    if (!currentSkills.length && !jobDescription) {
      throw err;
    }
    parsed = {};
  }

  return computeDeterministicSkillGap({
    currentSkills,
    targetRole,
    jobDescription,
    aiMatchedSkills: cleanStringList(parsed?.matchedSkills, 15, 80),
    aiMissingTechnical: cleanStringList(parsed?.missingTechnicalSkills, 10, 80),
    aiMissingTools: cleanStringList(parsed?.missingTools, 10, 80),
    aiSuggestedTechnical: cleanStringList(parsed?.technical, 8, 80),
    aiSuggestedTools: cleanStringList(parsed?.tools, 8, 80),
  });
};

export const analyzeJobDescriptionWithGemini = async ({
  targetRole = "",
  resumeText = "",
  resumeSnapshot = null,
  jobDescription,
}) => {
  const formattedResume = formatResumeSnapshotForPrompt(
    resumeSnapshot,
    resumeText,
  );

  const prompt = `
You are an ATS keyword, resume alignment, and skill-gap assistant. Compare the candidate's resume against the job description objectively and strictly based on provided facts.
Use proper spacing between all words and proper punctuation in every text field. Never merge words together.
Never fabricate skills, experience, achievements, or metrics not present in the resume.
Clearly note that keyword and AI alignment helps tailor resumes but does not guarantee selection.
${targetRole ? `\nTarget Role: ${targetRole}` : ""}

Resume:
"""
${formattedResume}
"""

Job Description:
"""
${jobDescription}
"""

Return ONLY a valid JSON object with:
- "overallMatchScore": integer 0 to 100
- "atsScore": {
    "overall": integer 0 to 100,
    "breakdown": {
      "keywordAlignment": integer 0 to 100,
      "roleAndExperienceRelevance": integer 0 to 100,
      "skillsCoverage": integer 0 to 100,
      "sectionAndFormattingClarity": integer 0 to 100
    },
    "methodologyNote": string with proper spacing
  }
- "extractedKeywords": array of up to 15 important skills or keywords from the job description (strings)
- "matchedKeywords": array of up to 15 job description keywords clearly evidenced in the resume (strings)
- "missingKeywords": array of up to 15 job description keywords not clearly evidenced in the resume (strings)
- "skillGap": {
    "matchedSkills": array of up to 15 matched skills (strings),
    "missingTechnicalSkills": array of up to 10 missing technical skills (strings),
    "missingTools": array of up to 10 missing tools or platforms (strings),
    "prioritizedGaps": array of up to 8 objects with { "skill": string, "category": "technical" | "tools" | "other", "importance": "high" | "medium" | "low", "reason": string with proper spacing }
  }
- "suggestions": array of up to 6 actionable, grounded resume tailoring recommendations based on the job description (strings with proper spacing)

No markdown fences.
`.trim();

  const raw = await callGeminiText(prompt, 0.2);
  const parsed = parseJsonSafe(raw);

  const { lookup: resumeAliasLookup, combinedText: combinedResumeText } =
    extractResumeSkillLookup(resumeSnapshot, resumeText);

  const extractedKeywords = validateExtractedKeywords(
    parsed?.extractedKeywords,
    jobDescription,
  );
  const matchedKeywords = validateMatchedKeywords(
    parsed?.matchedKeywords,
    resumeAliasLookup,
    combinedResumeText,
    jobDescription,
  );
  const missingKeywords = validateMissingKeywords(
    parsed?.missingKeywords,
    resumeAliasLookup,
    combinedResumeText,
    jobDescription,
    matchedKeywords,
  );

  const computedFallbackScore = extractedKeywords.length
    ? clampScore((matchedKeywords.length / extractedKeywords.length) * 100, 0)
    : 0;

  const overallMatchScore = clampScore(
    parsed?.overallMatchScore,
    computedFallbackScore,
  );

  const breakdown = {
    keywordAlignment: clampScore(
      parsed?.atsScore?.breakdown?.keywordAlignment,
      computedFallbackScore,
    ),
    roleAndExperienceRelevance: clampScore(
      parsed?.atsScore?.breakdown?.roleAndExperienceRelevance,
      overallMatchScore,
    ),
    skillsCoverage: clampScore(
      parsed?.atsScore?.breakdown?.skillsCoverage,
      computedFallbackScore,
    ),
    sectionAndFormattingClarity: clampScore(
      parsed?.atsScore?.breakdown?.sectionAndFormattingClarity,
      70,
    ),
  };

  const atsOverall = clampScore(
    parsed?.atsScore?.overall,
    Math.round(
      (breakdown.keywordAlignment +
        breakdown.roleAndExperienceRelevance +
        breakdown.skillsCoverage +
        breakdown.sectionAndFormattingClarity) /
        4,
    ),
  );

  const skillGap = validateJdSkillGap({
    rawSkillGap: parsed?.skillGap,
    jobDescription,
    resumeAliasLookup,
    combinedResumeText,
    matchedKeywords,
    missingKeywords,
  });

  const suggestions = cleanStringList(parsed?.suggestions, 6, 260);

  const methodologyNote =
    typeof parsed?.atsScore?.methodologyNote === "string" &&
    parsed.atsScore.methodologyNote.trim()
      ? normalizeGeneratedText(parsed.atsScore.methodologyNote).slice(0, 240)
      : "Estimated alignment based on provided resume content and job description; does not guarantee selection.";

  return {
    source: "gemini-ai",
    overallMatchScore,
    atsScore: {
      overall: atsOverall,
      breakdown,
      methodologyNote,
    },
    keywords: {
      extracted: extractedKeywords,
      matched: matchedKeywords,
      missing: missingKeywords,
    },
    skillGap,
    tailoringRecommendations: suggestions,
    extractedKeywords,
    matchedKeywords,
    missingKeywords,
    suggestions,
  };
};

const collectResumeSkillsFromSnapshot = (
  resumeSnapshot = null,
  resumeText = "",
) => {
  const skills = [];
  if (resumeSnapshot && typeof resumeSnapshot === "object") {
    skills.push(
      ...(resumeSnapshot.skills?.technical || []),
      ...(resumeSnapshot.skills?.tools || []),
      ...(resumeSnapshot.skills?.soft || []),
    );
    for (const proj of resumeSnapshot.projects || []) {
      skills.push(...(proj?.techStack || []));
    }
  }
  const { lookup } = extractResumeSkillLookup(resumeSnapshot, resumeText);
  for (const entry of [...KNOWN_TECHNICAL_SKILLS, ...KNOWN_TOOL_SKILLS]) {
    if (hasMatchingAlias(entry.canonical, lookup)) {
      skills.push(entry.canonical);
    }
  }
  return cleanStringList(skills, 40, 80);
};

export const analyzeResumeWithGemini = async ({
  targetRole = "",
  resumeText = "",
  resumeSnapshot = null,
  jobDescription = "",
  focusAreas = [],
  variationSeed = "",
}) => {
  const trimmedJd = String(jobDescription || "").trim();
  if (trimmedJd) {
    const jdResult = await analyzeJobDescriptionWithGemini({
      targetRole,
      resumeText,
      resumeSnapshot,
      jobDescription: trimmedJd,
    });

    const formattedResume = formatResumeSnapshotForPrompt(
      resumeSnapshot,
      resumeText,
    );
    const effectiveRole =
      targetRole || resumeSnapshot?.targetRole || "Software Developer";
    const variationNote = buildVariationNote(variationSeed);
    const focusBlock = focusAreas.length
      ? `\nRequested Focus Areas: ${focusAreas.join(", ")}`
      : "";

    const prompt = `
You are a senior technical resume reviewer and ATS evaluation assistant. Review the candidate's resume strictly against facts present in the resume and the provided job description.
Use proper spacing between all words and proper punctuation. Never merge words together.
Never invent experience, companies, roles, dates, degrees, certifications, skills, achievements, or metrics not present in the resume.
Clearly distinguish between missing evidence/details in the resume vs. confirmed content or alignment gaps.
${variationNote}
Target Role: ${effectiveRole}${focusBlock}

Resume:
"""
${formattedResume}
"""

Job Description:
"""
${trimmedJd}
"""

Return ONLY a valid JSON object with:
- "resumeOverview": {
    "summary": string (2-3 factual sentences grounded in the resume),
    "strengths": array of up to 5 factual strengths evidenced in the resume,
    "missingEvidence": array of up to 5 factual gaps or unstated details in the resume (never invent facts),
    "confirmedDeficiencies": array of up to 5 concrete structural or content issues visible in the resume
  }
- "contentQuality": {
    "score": integer 0 to 100,
    "clarityNotes": array of up to 5 concise observations on phrasing, action verbs, and readability,
    "sectionNotes": array of up to 6 objects with { "section": string, "status": "strong" | "needs_work" | "missing", "note": string }
  }
- "recommendations": array of up to 6 objects with { "title": string, "category": "content" | "ats" | "skills" | "structure" | "jd_alignment", "priority": "high" | "medium" | "low", "action": string, "groundedIn": string }

No markdown fences.
`.trim();

    let extra = {};
    try {
      const raw = await callGeminiText(prompt, 0.25);
      extra = parseJsonSafe(raw);
    } catch {
      extra = {};
    }

    const sectionNotes = Array.isArray(extra?.contentQuality?.sectionNotes)
      ? extra.contentQuality.sectionNotes
          .slice(0, 8)
          .map((item) => {
            const section =
              typeof item?.section === "string"
                ? normalizeGeneratedText(item.section).slice(0, 60)
                : "";
            const note =
              typeof item?.note === "string"
                ? normalizeGeneratedText(item.note).slice(0, 220)
                : "";
            if (!section || !note) return null;
            const st = String(item?.status || "").toLowerCase();
            const status =
              st === "strong" || st === "needs_work" || st === "missing"
                ? st
                : "needs_work";
            return { section, status, note };
          })
          .filter(Boolean)
      : [];

    const recommendations = Array.isArray(extra?.recommendations)
      ? extra.recommendations
          .slice(0, 6)
          .map((rec) => {
            const title =
              typeof rec?.title === "string"
                ? normalizeGeneratedText(rec.title).slice(0, 100)
                : "";
            const action =
              typeof rec?.action === "string"
                ? normalizeGeneratedText(rec.action).slice(0, 240)
                : "";
            if (!title || !action) return null;
            const cat = String(rec?.category || "").toLowerCase();
            const category = [
              "content",
              "ats",
              "skills",
              "structure",
              "jd_alignment",
            ].includes(cat)
              ? cat
              : "jd_alignment";
            const prio = String(rec?.priority || "").toLowerCase();
            const priority =
              prio === "high" || prio === "medium" || prio === "low"
                ? prio
                : "medium";
            const groundedIn =
              typeof rec?.groundedIn === "string"
                ? normalizeGeneratedText(rec.groundedIn).slice(0, 140)
                : "Provided resume and job description";
            return { title, category, priority, action, groundedIn };
          })
          .filter(Boolean)
      : [];

    return {
      ...jdResult,
      mode: "jd_and_resume",
      targetRole: effectiveRole,
      resumeOverview: {
        summary:
          typeof extra?.resumeOverview?.summary === "string" &&
          extra.resumeOverview.summary.trim()
            ? normalizeGeneratedText(extra.resumeOverview.summary).slice(0, 400)
            : `Alignment review for ${effectiveRole} based on provided resume details and job description.`,
        strengths: cleanStringList(extra?.resumeOverview?.strengths, 5, 180),
        missingEvidence: cleanStringList(
          extra?.resumeOverview?.missingEvidence,
          5,
          180,
        ),
        confirmedDeficiencies: cleanStringList(
          extra?.resumeOverview?.confirmedDeficiencies,
          5,
          180,
        ),
      },
      contentQuality: {
        score: clampScore(
          extra?.contentQuality?.score,
          jdResult.atsScore.breakdown.sectionAndFormattingClarity,
        ),
        clarityNotes: cleanStringList(
          extra?.contentQuality?.clarityNotes,
          5,
          200,
        ),
        sectionNotes,
      },
      recommendations,
    };
  }

  // Standalone resume analysis (works without a job description).
  const formattedResume = formatResumeSnapshotForPrompt(
    resumeSnapshot,
    resumeText,
  );
  const effectiveRole =
    targetRole || resumeSnapshot?.targetRole || "Software Developer";
  const currentSkills = collectResumeSkillsFromSnapshot(
    resumeSnapshot,
    resumeText,
  );
  const variationNote = buildVariationNote(variationSeed);
  const focusBlock = focusAreas.length
    ? `\nRequested Focus Areas: ${focusAreas.join(", ")}`
    : "";

  const prompt = `
You are a senior technical resume reviewer, ATS specialist, and content quality analyst. Evaluate the candidate's resume objectively based strictly on the provided resume content.
Use proper spacing between all words and proper punctuation in every text field. Never merge words together.
Never invent experience, companies, roles, dates, degrees, certifications, skills, achievements, or metrics not present in the resume.
Clearly distinguish between missing evidence/details in the resume vs. confirmed content or quality deficiencies.
Note that ATS compatibility guidance helps improve readability and keyword clarity but does not guarantee selection.
${variationNote}
Target Role: ${effectiveRole}${focusBlock}

Resume:
"""
${formattedResume}
"""

Return ONLY a valid JSON object with:
- "overallScore": integer 0 to 100
- "resumeOverview": {
    "summary": string (2-3 factual sentences grounded in the resume),
    "strengths": array of up to 5 factual strengths evidenced in the resume,
    "missingEvidence": array of up to 5 factual gaps or unstated details in the resume (never invent facts),
    "confirmedDeficiencies": array of up to 5 concrete structural or content issues visible in the resume
  }
- "atsScore": {
    "overall": integer 0 to 100,
    "breakdown": {
      "keywordAlignment": integer 0 to 100,
      "roleAndExperienceRelevance": integer 0 to 100,
      "skillsCoverage": integer 0 to 100,
      "sectionAndFormattingClarity": integer 0 to 100
    },
    "methodologyNote": string with proper spacing
  }
- "contentQuality": {
    "score": integer 0 to 100,
    "clarityNotes": array of up to 5 concise observations on phrasing, action verbs, and readability,
    "sectionNotes": array of up to 7 objects with { "section": string, "status": "strong" | "needs_work" | "missing", "note": string }
  }
- "skillGap": {
    "matchedSkills": array of up to 15 relevant skills evidenced in the resume,
    "missingTechnicalSkills": array of up to 8 relevant technical skills for the target role not in the resume,
    "missingTools": array of up to 8 relevant tools for the target role not in the resume
  }
- "recommendations": array of up to 6 objects with { "title": string, "category": "content" | "ats" | "skills" | "structure", "priority": "high" | "medium" | "low", "action": string, "groundedIn": string }

No markdown fences.
`.trim();

  const raw = await callGeminiText(prompt, 0.25);
  const parsed = parseJsonSafe(raw);

  const deterministicGap = computeDeterministicSkillGap({
    currentSkills,
    targetRole: effectiveRole,
    jobDescription: "",
    aiMatchedSkills: cleanStringList(parsed?.skillGap?.matchedSkills, 15, 80),
    aiMissingTechnical: cleanStringList(
      parsed?.skillGap?.missingTechnicalSkills,
      8,
      80,
    ),
    aiMissingTools: cleanStringList(parsed?.skillGap?.missingTools, 8, 80),
  });

  const contentQualityScore = clampScore(parsed?.contentQuality?.score, 70);
  const breakdown = {
    keywordAlignment: clampScore(
      parsed?.atsScore?.breakdown?.keywordAlignment,
      70,
    ),
    roleAndExperienceRelevance: clampScore(
      parsed?.atsScore?.breakdown?.roleAndExperienceRelevance,
      70,
    ),
    skillsCoverage: clampScore(parsed?.atsScore?.breakdown?.skillsCoverage, 70),
    sectionAndFormattingClarity: clampScore(
      parsed?.atsScore?.breakdown?.sectionAndFormattingClarity,
      contentQualityScore,
    ),
  };

  const atsOverall = clampScore(
    parsed?.atsScore?.overall,
    Math.round(
      (breakdown.keywordAlignment +
        breakdown.roleAndExperienceRelevance +
        breakdown.skillsCoverage +
        breakdown.sectionAndFormattingClarity) /
        4,
    ),
  );

  const overallScore = clampScore(
    parsed?.overallScore,
    Math.round((atsOverall + contentQualityScore) / 2),
  );

  const sectionNotes = Array.isArray(parsed?.contentQuality?.sectionNotes)
    ? parsed.contentQuality.sectionNotes
        .slice(0, 8)
        .map((item) => {
          const section =
            typeof item?.section === "string"
              ? normalizeGeneratedText(item.section).slice(0, 60)
              : "";
          const note =
            typeof item?.note === "string"
              ? normalizeGeneratedText(item.note).slice(0, 220)
              : "";
          if (!section || !note) return null;
          const st = String(item?.status || "").toLowerCase();
          const status =
            st === "strong" || st === "needs_work" || st === "missing"
              ? st
              : "needs_work";
          return { section, status, note };
        })
        .filter(Boolean)
    : [];

  const recommendations = Array.isArray(parsed?.recommendations)
    ? parsed.recommendations
        .slice(0, 6)
        .map((rec) => {
          const title =
            typeof rec?.title === "string"
              ? normalizeGeneratedText(rec.title).slice(0, 100)
              : "";
          const action =
            typeof rec?.action === "string"
              ? normalizeGeneratedText(rec.action).slice(0, 240)
              : "";
          if (!title || !action) return null;
          const cat = String(rec?.category || "").toLowerCase();
          const category = ["content", "ats", "skills", "structure"].includes(
            cat,
          )
            ? cat
            : "content";
          const prio = String(rec?.priority || "").toLowerCase();
          const priority =
            prio === "high" || prio === "medium" || prio === "low"
              ? prio
              : "medium";
          const groundedIn =
            typeof rec?.groundedIn === "string"
              ? normalizeGeneratedText(rec.groundedIn).slice(0, 140)
              : "Provided resume content";
          return { title, category, priority, action, groundedIn };
        })
        .filter(Boolean)
    : [];

  const methodologyNote =
    typeof parsed?.atsScore?.methodologyNote === "string" &&
    parsed.atsScore.methodologyNote.trim()
      ? normalizeGeneratedText(parsed.atsScore.methodologyNote).slice(0, 240)
      : "Estimated ATS readability and resume quality based on provided content; does not guarantee selection.";

  return {
    source: "gemini-ai",
    mode: "standalone",
    targetRole: effectiveRole,
    overallScore,
    resumeOverview: {
      summary:
        typeof parsed?.resumeOverview?.summary === "string" &&
        parsed.resumeOverview.summary.trim()
          ? normalizeGeneratedText(parsed.resumeOverview.summary).slice(0, 400)
          : `Resume analysis for ${effectiveRole} based on provided sections.`,
      strengths: cleanStringList(parsed?.resumeOverview?.strengths, 5, 180),
      missingEvidence: cleanStringList(
        parsed?.resumeOverview?.missingEvidence,
        5,
        180,
      ),
      confirmedDeficiencies: cleanStringList(
        parsed?.resumeOverview?.confirmedDeficiencies,
        5,
        180,
      ),
    },
    atsScore: {
      overall: atsOverall,
      breakdown,
      methodologyNote,
    },
    contentQuality: {
      score: contentQualityScore,
      clarityNotes: cleanStringList(
        parsed?.contentQuality?.clarityNotes,
        5,
        200,
      ),
      sectionNotes,
    },
    skillGap: deterministicGap.skillGap,
    recommendations,
    suggestions: recommendations.map((r) => `${r.title}: ${r.action}`),
  };
};

const buildCoverLetterToneInstruction = (tone = "professional") => {
  switch (tone) {
    case "concise":
      return "Use crisp, direct, low-fluff prose that gets straight to relevant evidence and role fit.";
    case "enthusiastic":
      return "Use genuine, energetic interest in the role and company without exclamation-mark spam or fabricated claims.";
    case "technical":
      return "Emphasize concrete technical skills, architecture/project details, and engineering workflows strictly present in the candidate's resume.";
    default:
      return "Use a clear, poised, professional tone suitable for a hiring manager or recruiter.";
  }
};

const buildCoverLetterLengthInstruction = (length = "standard") => {
  switch (length) {
    case "short":
      return "Keep the cover letter concise (around 160-220 words across 2 short body paragraphs).";
    case "detailed":
      return "Write a thorough cover letter (around 320-420 words across 3 well-structured body paragraphs) while staying strictly grounded in provided facts.";
    default:
      return "Write a standard-length cover letter (around 220-310 words across 2 to 3 focused body paragraphs).";
  }
};

const buildCoverLetterActionInstruction = ({
  action = "generate",
  existingLetter = "",
  instruction = "",
}) => {
  const customNote = instruction
    ? `Additional user instruction: ${instruction}`
    : "";

  if (action === "improve" && existingLetter) {
    return `Revise and polish the existing cover letter below for stronger clarity, structure, and alignment with the job description while preserving every verified fact and removing any unsupported claims. ${customNote}\nExisting Cover Letter:\n"""\n${existingLetter}\n"""`.trim();
  }
  if (action === "shorten" && existingLetter) {
    return `Tighten and shorten the existing cover letter below so it is more concise and punchy while retaining key grounded highlights and role fit. ${customNote}\nExisting Cover Letter:\n"""\n${existingLetter}\n"""`.trim();
  }
  if (action === "simplify" && existingLetter) {
    return `Simplify the wording and sentence structure of the existing cover letter below so it reads naturally, plainly, and clearly without jargon bloat or invented details. ${customNote}\nExisting Cover Letter:\n"""\n${existingLetter}\n"""`.trim();
  }
  if (action === "regenerate") {
    return `Write a fresh variation of the cover letter with a distinct opening and phrasing while remaining strictly grounded in the resume and job description. ${customNote}`.trim();
  }
  return customNote;
};

const extractResumeEvidenceEntities = (
  resumeSnapshot = null,
  resumeText = "",
) => {
  const projects = [];
  const roles = [];
  const skills = collectResumeSkillsFromSnapshot(resumeSnapshot, resumeText);

  if (resumeSnapshot && typeof resumeSnapshot === "object") {
    for (const proj of resumeSnapshot.projects || []) {
      const name = normalizeGeneratedText(proj?.name || "").slice(0, 120);
      if (name) projects.push(name);
    }
    for (const exp of resumeSnapshot.workExperience || []) {
      const label = [exp?.role, exp?.company]
        .map((v) => normalizeGeneratedText(v || "").slice(0, 120))
        .filter(Boolean)
        .join(" at ");
      if (label) roles.push(label);
    }
  }

  return {
    projects: cleanStringList(projects, 12, 120),
    roles: cleanStringList(roles, 12, 140),
    skills,
  };
};

const filterGroundedEntities = (
  candidates = [],
  resumeAliasLookup,
  combinedResumeText = "",
  fallbackItems = [],
) => {
  const out = [];
  const seen = new Set();

  for (const raw of candidates || []) {
    const cleaned = normalizeGeneratedText(raw).slice(0, 120);
    if (!cleaned) continue;
    const key = normalizeSkillKey(cleaned);
    if (seen.has(key)) continue;

    const inLookup = hasMatchingAlias(cleaned, resumeAliasLookup);
    const inText =
      combinedResumeText &&
      matchesTextToken(
        combinedResumeText,
        key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      );
    const inFallback = fallbackItems.some(
      (item) => normalizeSkillKey(item) === key,
    );

    if (inLookup || inText || inFallback) {
      seen.add(key);
      out.push(cleaned);
    }
    if (out.length >= 12) break;
  }

  for (const fb of fallbackItems) {
    if (out.length >= 8) break;
    const key = normalizeSkillKey(fb);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(fb);
    }
  }

  return out;
};

const composeCoverLetterFullText = ({
  greeting,
  openingParagraph,
  bodyParagraphs,
  closingParagraph,
  signOff,
  candidateName,
}) => {
  const blocks = [
    greeting,
    openingParagraph,
    ...bodyParagraphs,
    closingParagraph,
    [signOff, candidateName].filter(Boolean).join("\n"),
  ]
    .map((b) => String(b || "").trim())
    .filter(Boolean);

  return blocks.join("\n\n").trim();
};

export const generateCoverLetterWithGemini = async ({
  companyName,
  jobTitle,
  jobDescription,
  resumeText = "",
  resumeSnapshot = null,
  additionalContext = "",
  selectedHighlights = [],
  existingLetter = "",
  instruction = "",
  tone = "professional",
  length = "standard",
  action = "generate",
  variationSeed = "",
}) => {
  const formattedResume = formatResumeSnapshotForPrompt(
    resumeSnapshot,
    resumeText,
  );
  const candidateName = normalizeGeneratedText(
    resumeSnapshot?.personalInfo?.fullName || "",
  ).slice(0, 120);
  const variationNote = buildVariationNote(variationSeed);
  const toneNote = buildCoverLetterToneInstruction(tone);
  const lengthNote = buildCoverLetterLengthInstruction(length);
  const actionBlock = buildCoverLetterActionInstruction({
    action,
    existingLetter,
    instruction,
  });
  const highlightsBlock = selectedHighlights.length
    ? `\nCandidate-Selected Focus Highlights (treat strictly as factual notes provided by the candidate):\n- ${selectedHighlights.join("\n- ")}`
    : "";
  const extraContextBlock = additionalContext
    ? `\nAdditional Candidate Notes (factual only):\n${additionalContext}`
    : "";

  const prompt = `
You are an expert career coach and technical writer crafting a grounded, tailored cover letter for a specific role and company.
Use proper spaces between all words and proper punctuation. Never merge words together.
CRITICAL ANTI-FABRICATION RULES:
- Base every claim, skill, project, role, date, education detail, or achievement strictly on the provided Resume, Additional Candidate Notes, Candidate-Selected Focus Highlights, and Job Description.
- Never invent years of experience, employment history, companies, degrees, metrics, percentages, users, revenue, or awards not stated in the input.
- Never claim proficiency in a skill or tool from the Job Description if it is not evidenced in the candidate's input; instead, highlight genuine matching evidence and list JD requirements without resume evidence under "jdGapsNotInResume".
- Never invent a hiring manager's name if not provided; use a clean greeting such as "Dear Hiring Team," or "Dear ${companyName} Hiring Team,".
${toneNote}
${lengthNote}
${variationNote}
${actionBlock ? `\n${actionBlock}` : ""}

Target Company: ${companyName}
Target Job Title: ${jobTitle}

Candidate Resume:
"""
${formattedResume}
"""${highlightsBlock}${extraContextBlock}

Job Description:
"""
${jobDescription}
"""

Return ONLY a valid JSON object with:
- "greeting": string (e.g. "Dear ${companyName} Hiring Team,")
- "openingParagraph": string
- "bodyParagraphs": array of 2 to 3 strings
- "closingParagraph": string
- "signOff": string (e.g. "Sincerely,")
- "usedSkills": array of up to 10 skills/technologies from the resume that were used in the cover letter
- "usedProjectsOrExperience": array of up to 8 project names, roles, or resume highlights referenced in the cover letter
- "jdGapsNotInResume": array of up to 8 concise items describing job description requirements or skills not evidenced in the provided resume (helpful transparency for the candidate)

No markdown fences.
`.trim();

  const temp =
    action === "shorten" || action === "simplify"
      ? 0.35
      : action === "improve"
        ? 0.45
        : variationSeed || action === "regenerate"
          ? 0.75
          : 0.55;

  const raw = await callGeminiText(prompt, temp);
  const parsed = parseJsonSafe(raw);

  const { lookup: resumeAliasLookup, combinedText: combinedResumeText } =
    extractResumeSkillLookup(resumeSnapshot, resumeText);
  const evidenceEntities = extractResumeEvidenceEntities(
    resumeSnapshot,
    resumeText,
  );

  const greeting =
    typeof parsed?.greeting === "string" && parsed.greeting.trim()
      ? normalizeGeneratedText(parsed.greeting).slice(0, 140)
      : `Dear ${companyName} Hiring Team,`;

  const openingParagraph =
    typeof parsed?.openingParagraph === "string" &&
    parsed.openingParagraph.trim()
      ? normalizeGeneratedText(parsed.openingParagraph)
      : "";

  const bodyParagraphs = Array.isArray(parsed?.bodyParagraphs)
    ? parsed.bodyParagraphs
        .map((p) => (typeof p === "string" ? normalizeGeneratedText(p) : ""))
        .filter(Boolean)
        .slice(0, 4)
    : [];

  const closingParagraph =
    typeof parsed?.closingParagraph === "string" &&
    parsed.closingParagraph.trim()
      ? normalizeGeneratedText(parsed.closingParagraph)
      : "";

  const signOff =
    typeof parsed?.signOff === "string" && parsed.signOff.trim()
      ? normalizeGeneratedText(parsed.signOff).slice(0, 80)
      : "Sincerely,";

  const fullText = composeCoverLetterFullText({
    greeting,
    openingParagraph,
    bodyParagraphs,
    closingParagraph,
    signOff,
    candidateName,
  });

  // Greeting and sign-off alone do not count as a complete cover letter.
  const hasMeaningfulBody =
    Boolean(openingParagraph.trim()) ||
    bodyParagraphs.some((paragraph) => paragraph.trim().length > 0) ||
    Boolean(closingParagraph.trim());

  if (!hasMeaningfulBody || !fullText) {
    throw new AppError(
      "AI returned an incomplete cover letter. Please retry.",
      502,
    );
  }

  const usedSkills = filterGroundedEntities(
    parsed?.usedSkills,
    resumeAliasLookup,
    combinedResumeText,
    evidenceEntities.skills,
  ).slice(0, 10);

  const usedProjectsOrExperience = filterGroundedEntities(
    parsed?.usedProjectsOrExperience,
    resumeAliasLookup,
    combinedResumeText,
    [...evidenceEntities.projects, ...evidenceEntities.roles],
  ).slice(0, 8);

  const jdGapsNotInResume = validateMissingKeywords(
    parsed?.jdGapsNotInResume,
    resumeAliasLookup,
    combinedResumeText,
    jobDescription,
    usedSkills,
  ).slice(0, 8);

  return {
    source: "gemini-ai",
    companyName,
    jobTitle,
    tone,
    length,
    action,
    candidateName,
    greeting,
    openingParagraph,
    bodyParagraphs,
    closingParagraph,
    signOff,
    fullText,
    grounding: {
      usedSkills,
      usedProjectsOrExperience,
      jdGapsNotInResume,
    },
  };
};
