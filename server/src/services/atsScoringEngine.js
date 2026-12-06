const MIN_JD_LENGTH = 20;

const STANDARD_SECTION_ORDER = [
  "personalInfo",
  "summary",
  "experience",
  "projects",
  "education",
  "skills",
];

const SECTION_HEADING_PATTERNS = [
  {
    key: "summary",
    regex:
      /^(?:summary|professional\s+summary|career\s+summary|objective|profile)\s*:?$/i,
  },
  {
    key: "experience",
    regex:
      /^(?:experience|work\s+experience|employment(?:\s+history)?|internships?)\s*:?$/i,
  },
  {
    key: "projects",
    regex:
      /^(?:projects?|academic\s+projects?|personal\s+projects?|key\s+projects?)\s*:?$/i,
  },
  {
    key: "education",
    regex:
      /^(?:education|academics?|educational\s+background|qualifications?)\s*:?$/i,
  },
  {
    key: "skills",
    regex:
      /^(?:skills?|technical\s+skills?|core\s+skills?|tech\s+stack|competencies)\s*:?$/i,
  },
  {
    key: "certifications",
    regex: /^(?:certifications?|certificates?|licenses?)\s*:?$/i,
  },
  {
    key: "achievements",
    regex: /^(?:achievements?|awards?|honors?|accomplishments?)\s*:?$/i,
  },
  {
    key: "languages",
    regex: /^(?:languages?)\s*:?$/i,
  },
];

const CONTACT_LABEL_PREFIX_REGEX =
  /^(?:name|full\s*name|email|e-mail|phone|mobile|tel|telephone|address|location|city|linkedin|github|portfolio|website|url|link|profile)\s*:/i;

const INSTITUTION_OR_DEGREE_REGEX =
  /\b(?:university|institute|college|school|academy|polytechnic|vidyalaya|b\.?\s*tech|m\.?\s*tech|b\.?\s*sc|m\.?\s*sc|b\.?\s*ca|m\.?\s*ca|b\.?\s*e|m\.?\s*e|b\.?\s*com|m\.?\s*com|b\.?\s*a|m\.?\s*a|mba|bba|ph\.?\s*d|diploma|high\s+school|secondary|higher\s+secondary)\b/i;

const ROLE_TITLE_WORDS = new Set([
  "software",
  "developer",
  "engineer",
  "engineering",
  "programmer",
  "coder",
  "architect",
  "analyst",
  "consultant",
  "specialist",
  "administrator",
  "technician",
  "scientist",
  "intern",
  "internship",
  "trainee",
  "fresher",
  "junior",
  "senior",
  "lead",
  "principal",
  "staff",
  "manager",
  "director",
  "full",
  "stack",
  "fullstack",
  "frontend",
  "front-end",
  "backend",
  "back-end",
  "mern",
  "mean",
  "lamp",
  "devops",
  "cloud",
  "qa",
  "sdet",
  "ui",
  "ux",
  "web",
  "mobile",
  "app",
  "application",
  "data",
  "ai",
  "ml",
]);

const COMPOSITE_ROLE_EXPANSIONS = [
  {
    key: "mern_stack",
    label: "MERN Stack",
    roleRegex: /\bmern(?:\s+stack)?\b/i,
    requiredCanonicals: [
      "JavaScript",
      "React",
      "Node.js",
      "Express",
      "MongoDB",
    ],
  },
  {
    key: "full_stack",
    label: "Full Stack",
    roleRegex: /\bfull\s*-?\s*stack\b/i,
    requiredCanonicals: ["JavaScript", "React", "Node.js", "SQL"],
  },
  {
    key: "frontend",
    label: "Frontend",
    roleRegex: /\bfront\s*-?\s*end\b/i,
    requiredCanonicals: ["HTML", "CSS", "JavaScript", "React"],
  },
  {
    key: "backend",
    label: "Backend",
    roleRegex: /\bback\s*-?\s*end\b/i,
    requiredCanonicals: ["Node.js", "REST APIs", "SQL"],
  },
];

const SKILL_CATALOG = [
  {
    canonical: "JavaScript",
    category: "technical",
    aliases: ["javascript", "js", "ecmascript", "es6", "es6+"],
    pattern:
      /(?<![A-Za-z0-9_])(?:javascript|ecmascript|es6\+?)(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])js(?![A-Za-z0-9_.-])/i,
  },
  {
    canonical: "TypeScript",
    category: "technical",
    aliases: ["typescript", "ts"],
    pattern:
      /(?<![A-Za-z0-9_])typescript(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])ts(?![A-Za-z0-9_.-])/i,
  },
  {
    canonical: "React",
    category: "technical",
    aliases: ["react", "reactjs", "react.js", "react js"],
    pattern: /(?<![A-Za-z0-9_])react(?:\.js|js|\s+js)?(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Node.js",
    category: "technical",
    aliases: ["node.js", "nodejs", "node js", "node"],
    pattern: /(?<![A-Za-z0-9_])node(?:\.js|js|\s+js)?(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Express",
    category: "technical",
    aliases: ["express", "expressjs", "express.js", "express js"],
    pattern:
      /(?<![A-Za-z0-9_])express(?:\.js|js|\s+js)?(?![A-Za-z0-9_])(?!ive\b)/i,
  },
  {
    canonical: "Next.js",
    category: "technical",
    aliases: ["next.js", "nextjs", "next js"],
    pattern: /(?<![A-Za-z0-9_])next(?:\.js|js|\s+js)?(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "MongoDB",
    category: "technical",
    aliases: ["mongodb", "mongo", "mongoose"],
    pattern: /(?<![A-Za-z0-9_])(?:mongodb|mongo|mongoose)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "PostgreSQL",
    category: "technical",
    aliases: ["postgresql", "postgres", "psql"],
    pattern: /(?<![A-Za-z0-9_])(?:postgresql|postgres|psql)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "MySQL",
    category: "technical",
    aliases: ["mysql"],
    pattern: /(?<![A-Za-z0-9_])mysql(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "NoSQL",
    category: "technical",
    aliases: ["nosql"],
    pattern: /(?<![A-Za-z0-9_])nosql(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "SQL",
    category: "technical",
    aliases: ["sql"],
    pattern: /(?<![A-Za-z0-9_])sql(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "HTML",
    category: "technical",
    aliases: ["html", "html5"],
    pattern: /(?<![A-Za-z0-9_])html5?(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "CSS",
    category: "technical",
    aliases: ["css", "css3"],
    pattern: /(?<![A-Za-z0-9_])css3?(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Tailwind CSS",
    category: "technical",
    aliases: ["tailwind", "tailwindcss", "tailwind css"],
    pattern: /(?<![A-Za-z0-9_])tailwind(?:\s*css|css)?(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Java",
    category: "technical",
    aliases: ["java"],
    pattern: /(?<![A-Za-z0-9_])java(?![A-Za-z0-9_.-])/i,
  },
  {
    canonical: "Python",
    category: "technical",
    aliases: ["python"],
    pattern: /(?<![A-Za-z0-9_])python(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "C++",
    category: "technical",
    aliases: ["c++", "cpp"],
    pattern: /(?<![A-Za-z0-9_])(?:c\+\+|cpp)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "REST APIs",
    category: "technical",
    aliases: ["rest api", "rest apis", "restful api", "restful apis", "rest"],
    pattern: /(?<![A-Za-z0-9_])rest(?:ful)?(?:\s+apis?)?(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "GraphQL",
    category: "technical",
    aliases: ["graphql"],
    pattern: /(?<![A-Za-z0-9_])graphql(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Data Structures & Algorithms",
    category: "technical",
    aliases: [
      "dsa",
      "data structures",
      "algorithms",
      "data structures and algorithms",
      "data structures & algorithms",
    ],
    pattern:
      /(?<![A-Za-z0-9_])(?:dsa|data\s+structures(?:\s+(?:and|&)\s+algorithms)?|algorithms)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Git",
    category: "tools",
    aliases: ["git"],
    pattern: /(?<![A-Za-z0-9_])git(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "GitHub",
    category: "tools",
    aliases: ["github"],
    pattern: /(?<![A-Za-z0-9_])github(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Docker",
    category: "tools",
    aliases: ["docker", "containerization"],
    pattern: /(?<![A-Za-z0-9_])(?:docker|containerization)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Kubernetes",
    category: "tools",
    aliases: ["kubernetes", "k8s"],
    pattern: /(?<![A-Za-z0-9_])(?:kubernetes|k8s)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "CI/CD",
    category: "tools",
    aliases: ["ci/cd", "cicd", "github actions", "jenkins"],
    pattern:
      /(?<![A-Za-z0-9_])(?:ci\s*\/\s*cd|cicd|github\s+actions|jenkins)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Postman",
    category: "tools",
    aliases: ["postman"],
    pattern: /(?<![A-Za-z0-9_])postman(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "AWS",
    category: "tools",
    aliases: ["aws", "amazon web services"],
    pattern:
      /(?<![A-Za-z0-9_])(?:aws|amazon\s+web\s+services)(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "EC2",
    category: "tools",
    aliases: ["ec2", "amazon ec2"],
    pattern: /(?<![A-Za-z0-9_])(?:amazon\s+)?ec2(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "S3",
    category: "tools",
    aliases: ["s3", "amazon s3"],
    pattern: /(?<![A-Za-z0-9_])(?:amazon\s+)?s3(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Redis",
    category: "tools",
    aliases: ["redis"],
    pattern: /(?<![A-Za-z0-9_])redis(?![A-Za-z0-9_])/i,
  },
  {
    canonical: "Linux",
    category: "tools",
    aliases: ["linux", "unix"],
    pattern: /(?<![A-Za-z0-9_])(?:linux|unix)(?![A-Za-z0-9_])/i,
  },
];

const INFORMATIONAL_CONTEXT_GROUPS = [
  ["AWS", "EC2", "S3", "Docker", "Kubernetes", "CI/CD"],
  ["MongoDB", "NoSQL", "PostgreSQL", "MySQL", "SQL", "Redis"],
  ["React", "Next.js", "JavaScript", "TypeScript"],
  ["Node.js", "Express", "REST APIs", "GraphQL"],
];

const ACTION_VERBS = new Set([
  "built",
  "developed",
  "engineered",
  "designed",
  "implemented",
  "created",
  "architected",
  "optimized",
  "improved",
  "reduced",
  "automated",
  "integrated",
  "deployed",
  "maintained",
  "refactored",
  "tested",
  "debugged",
  "led",
  "delivered",
  "launched",
  "configured",
  "streamlined",
  "resolved",
  "authored",
]);

const GENERIC_ROLE_STOPWORDS = new Set([
  "software",
  "developer",
  "engineer",
  "engineering",
  "programmer",
  "coder",
  "associate",
  "intern",
  "internship",
  "junior",
  "senior",
  "lead",
  "staff",
  "principal",
  "full",
  "stack",
  "fullstack",
  "role",
  "specialist",
  "consultant",
  "analyst",
  "trainee",
  "fresher",
  "entry",
  "level",
  "the",
  "and",
  "for",
  "with",
  "of",
  "in",
  "to",
]);

const GENERIC_JD_STOPWORDS = new Set([
  ...GENERIC_ROLE_STOPWORDS,
  "that",
  "this",
  "from",
  "have",
  "has",
  "had",
  "are",
  "was",
  "were",
  "been",
  "being",
  "will",
  "would",
  "could",
  "should",
  "may",
  "might",
  "must",
  "can",
  "all",
  "any",
  "both",
  "each",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "only",
  "own",
  "same",
  "than",
  "too",
  "very",
  "into",
  "over",
  "after",
  "before",
  "between",
  "under",
  "above",
  "below",
  "about",
  "through",
  "during",
  "using",
  "used",
  "use",
  "work",
  "working",
  "team",
  "teams",
  "years",
  "year",
  "experience",
  "experiences",
  "candidate",
  "candidates",
  "looking",
  "strong",
  "good",
  "great",
  "excellent",
  "ability",
  "knowledge",
  "skills",
  "skill",
  "requirements",
  "requirement",
  "responsibilities",
  "responsibility",
  "plus",
  "etc",
  "including",
  "across",
  "within",
  "high",
  "new",
  "real",
  "time",
  "world",
  "based",
  "driven",
  "passionate",
  "preferred",
  "required",
  "must",
  "proven",
  "track",
  "record",
  "collaborate",
  "collaborating",
  "collaboration",
  "communicate",
  "communication",
  "problem",
  "solving",
  "solutions",
  "solution",
  "modern",
  "scalable",
  "clean",
  "code",
  "coding",
  "application",
  "applications",
  "system",
  "systems",
  "product",
  "products",
  "environment",
  "environments",
  "fast",
  "paced",
  "self",
  "starter",
  "detail",
  "oriented",
  "degree",
  "computer",
  "science",
  "related",
  "field",
  "position",
  "opportunity",
  "company",
  "organization",
  "deliver",
  "delivering",
  "support",
  "supporting",
  "write",
  "writing",
  "maintain",
  "maintaining",
  "build",
  "building",
  "create",
  "creating",
  "design",
  "designing",
  "develop",
  "developing",
  "implement",
  "implementing",
  "join",
  "joining",
  "help",
  "helping",
  "ensure",
  "ensuring",
  "improve",
  "improving",
  "optimize",
  "optimizing",
  "proficiency",
  "familiarity",
  "understanding",
  "hands",
  "hands-on",
  "end-to-end",
  "bachelor",
  "master",
  "features",
  "feature",
  "services",
  "service",
  "platform",
  "platforms",
  "tools",
  "tool",
  "process",
  "processes",
  "quality",
  "performance",
  "testing",
  "debugging",
  "deployment",
  "deployments",
]);

const clamp = (value, min = 0, max = 100) => {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
};

const roundScore = (value) => Math.round(clamp(value, 0, 100));

const safeStr = (val) => (typeof val === "string" ? val.trim() : "");

const safeArr = (val) => (Array.isArray(val) ? val : []);

const normalizeToken = (val) => safeStr(val).toLowerCase().replace(/\s+/g, " ");

const normalizeBulletForScoring = (text) =>
  safeStr(text)
    .replace(/^(?:[-*•▪▸]+|(?:\d+[.)]))\s*/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const deduplicateBulletsForScoring = (bullets) => {
  const seen = new Set();
  const unique = [];

  for (const bullet of safeArr(bullets)) {
    const key = normalizeBulletForScoring(bullet?.text);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(bullet);
  }

  return unique;
};

const makeExcerpt = (text, maxLen = 110) => {
  const clean = safeStr(text).replace(/\s+/g, " ");
  if (!clean) return "";
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
};

const isMeaningfulEntryText = (text) => {
  const clean = safeStr(text);
  if (!clean || clean.length < 2) return false;
  if (/^[-_.*#~•=+|/\\]+$/.test(clean)) return false;
  if (/^(?:n\/a|na|none|null|undefined|tbd|todo|test)$/i.test(clean)) {
    return false;
  }
  return true;
};

const matchCatalogSkill = (rawLabel) => {
  const norm = normalizeToken(rawLabel);
  if (!norm) return null;

  for (const entry of SKILL_CATALOG) {
    if (entry.aliases.includes(norm) || entry.pattern.test(rawLabel)) {
      return entry;
    }
  }
  return null;
};

const getCanonicalKey = (rawLabel) => {
  const catalogMatch = matchCatalogSkill(rawLabel);
  if (catalogMatch) {
    return `catalog:${catalogMatch.canonical.toLowerCase()}`;
  }
  return `term:${normalizeToken(rawLabel)}`;
};

const getCanonicalDisplay = (rawLabel) => {
  const catalogMatch = matchCatalogSkill(rawLabel);
  if (catalogMatch) return catalogMatch.canonical;
  const cleaned = safeStr(rawLabel);
  if (!cleaned) return "";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

const detectHeadingKey = (line) => {
  const cleaned = safeStr(line);
  if (!cleaned || cleaned.length > 55) return null;
  for (const hp of SECTION_HEADING_PATTERNS) {
    if (hp.regex.test(cleaned)) {
      return hp.key;
    }
  }
  return null;
};

const looksLikeRoleOrHeadline = (line) => {
  const words = safeStr(line)
    .toLowerCase()
    .split(/[\s/,-]+/)
    .filter(Boolean);
  if (words.length === 0) return false;
  const roleMatches = words.filter((w) => ROLE_TITLE_WORDS.has(w)).length;
  return roleMatches >= 1 && roleMatches >= Math.ceil(words.length / 2);
};

const extractLikelyNameFromText = (lines) => {
  for (const line of lines.slice(0, 5)) {
    if (detectHeadingKey(line)) continue;
    if (CONTACT_LABEL_PREFIX_REGEX.test(line)) continue;
    if (
      line.includes("@") ||
      /https?:\/\//i.test(line) ||
      /www\./i.test(line)
    ) {
      continue;
    }
    if (/\d/.test(line)) continue;
    if (INSTITUTION_OR_DEGREE_REGEX.test(line)) continue;
    if (line.length > 45 || line.length < 4) continue;
    if (looksLikeRoleOrHeadline(line)) continue;

    const words = line.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && words.length <= 4) {
      const allNameLike = words.every(
        (w) =>
          !ROLE_TITLE_WORDS.has(w.toLowerCase()) &&
          /^[\p{L}][\p{L}.'-]{0,24}$/u.test(w),
      );
      if (allNameLike) {
        return line;
      }
    }
  }
  return "";
};

const extractLikelyPhoneFromText = (text) => {
  const cleaned = safeStr(text);
  if (!cleaned) return "";

  const candidates =
    cleaned.match(
      /(?:\+91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}\b|(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]){2,4}\d{2,5}\b|\b[6-9]\d{9}\b/g,
    ) || [];

  for (const raw of candidates) {
    const token = raw.trim();
    const digitsOnly = token.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 13) continue;

    if (/^\d{4}\s*[-–/]\s*\d{4}$/.test(token)) continue;
    if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(token)) continue;

    const idx = cleaned.indexOf(token);
    const afterChar = idx >= 0 ? cleaned[idx + token.length] || "" : "";
    if (afterChar === "%") continue;

    const prefixWindow =
      idx >= 0 ? cleaned.slice(Math.max(0, idx - 18), idx).toLowerCase() : "";
    if (
      /\b(?:cgpa|gpa|score|marks|percentage|percent|grade|roll|id)\b[^0-9]*$/i.test(
        prefixWindow,
      )
    ) {
      continue;
    }

    return token;
  }

  return "";
};

const parseStructuredResume = (snapshot) => {
  const empty = {
    hasStructuredData: false,
    title: "",
    targetRole: "",
    template: "",
    sectionOrder: [],
    personalInfo: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      headline: "",
      website: "",
      linkedin: "",
      github: "",
    },
    summary: "",
    workExperience: [],
    projects: [],
    education: [],
    skills: { technical: [], tools: [], soft: [] },
    certifications: [],
    achievements: [],
    languages: [],
    customSections: [],
    evidenceRecords: [],
  };

  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return empty;
  }

  const info =
    snapshot.personalInfo &&
    typeof snapshot.personalInfo === "object" &&
    !Array.isArray(snapshot.personalInfo)
      ? snapshot.personalInfo
      : {};

  const rawFullName = isMeaningfulEntryText(info.fullName)
    ? safeStr(info.fullName)
    : "";
  const validFullName =
    rawFullName &&
    !CONTACT_LABEL_PREFIX_REGEX.test(rawFullName) &&
    !INSTITUTION_OR_DEGREE_REGEX.test(rawFullName) &&
    !looksLikeRoleOrHeadline(rawFullName)
      ? rawFullName
      : "";

  const parsedInfo = {
    fullName: validFullName,
    email: isMeaningfulEntryText(info.email) ? safeStr(info.email) : "",
    phone: isMeaningfulEntryText(info.phone) ? safeStr(info.phone) : "",
    location: isMeaningfulEntryText(info.location)
      ? safeStr(info.location)
      : "",
    headline: isMeaningfulEntryText(info.headline || snapshot.headline)
      ? safeStr(info.headline || snapshot.headline)
      : "",
    website: isMeaningfulEntryText(info.website) ? safeStr(info.website) : "",
    linkedin: isMeaningfulEntryText(info.linkedin)
      ? safeStr(info.linkedin)
      : "",
    github: isMeaningfulEntryText(info.github) ? safeStr(info.github) : "",
  };

  const summary = isMeaningfulEntryText(snapshot.summary)
    ? safeStr(snapshot.summary)
    : "";

  const workExperience = safeArr(snapshot.workExperience)
    .filter((e) => e && typeof e === "object" && !Array.isArray(e))
    .map((e) => ({
      role: isMeaningfulEntryText(e.role) ? safeStr(e.role) : "",
      company: isMeaningfulEntryText(e.company) ? safeStr(e.company) : "",
      location: isMeaningfulEntryText(e.location) ? safeStr(e.location) : "",
      startDate: safeStr(e.startDate),
      endDate: safeStr(e.endDate),
      current: Boolean(e.current),
      bullets: safeArr(e.bullets).map(safeStr).filter(isMeaningfulEntryText),
    }))
    .filter((e) => e.role || e.company || e.bullets.length > 0);

  const projects = safeArr(snapshot.projects)
    .filter((p) => p && typeof p === "object" && !Array.isArray(p))
    .map((p) => ({
      name: isMeaningfulEntryText(p.name) ? safeStr(p.name) : "",
      techStack: safeArr(p.techStack)
        .map(safeStr)
        .filter(isMeaningfulEntryText),
      liveUrl: safeStr(p.liveUrl),
      repoUrl: safeStr(p.repoUrl),
      bullets: safeArr(p.bullets).map(safeStr).filter(isMeaningfulEntryText),
    }))
    .filter((p) => p.name || p.techStack.length > 0 || p.bullets.length > 0);

  const education = safeArr(snapshot.education)
    .filter((ed) => ed && typeof ed === "object" && !Array.isArray(ed))
    .map((ed) => ({
      institution: isMeaningfulEntryText(ed.institution)
        ? safeStr(ed.institution)
        : "",
      degree: isMeaningfulEntryText(ed.degree) ? safeStr(ed.degree) : "",
      field: isMeaningfulEntryText(ed.field) ? safeStr(ed.field) : "",
      startDate: safeStr(ed.startDate),
      endDate: safeStr(ed.endDate),
      score: isMeaningfulEntryText(ed.score) ? safeStr(ed.score) : "",
    }))
    .filter((ed) => ed.institution || ed.degree || ed.field || ed.score);

  const rawSkills =
    snapshot.skills &&
    typeof snapshot.skills === "object" &&
    !Array.isArray(snapshot.skills)
      ? snapshot.skills
      : {};

  const skills = {
    technical: safeArr(rawSkills.technical)
      .map(safeStr)
      .filter(isMeaningfulEntryText),
    tools: safeArr(rawSkills.tools).map(safeStr).filter(isMeaningfulEntryText),
    soft: safeArr(rawSkills.soft).map(safeStr).filter(isMeaningfulEntryText),
  };

  const certifications = safeArr(snapshot.certifications)
    .filter((c) => c && typeof c === "object" && !Array.isArray(c))
    .map((c) => ({
      title: isMeaningfulEntryText(c.title) ? safeStr(c.title) : "",
      issuer: isMeaningfulEntryText(c.issuer) ? safeStr(c.issuer) : "",
      date: safeStr(c.date),
      credentialUrl: safeStr(c.credentialUrl),
    }))
    .filter((c) => c.title || c.issuer);

  const achievements = safeArr(snapshot.achievements)
    .map(safeStr)
    .filter(isMeaningfulEntryText);

  const languages = safeArr(snapshot.languages)
    .filter((l) => l && typeof l === "object" && !Array.isArray(l))
    .map((l) => ({
      language: isMeaningfulEntryText(l.language) ? safeStr(l.language) : "",
      proficiency: isMeaningfulEntryText(l.proficiency)
        ? safeStr(l.proficiency)
        : "",
    }))
    .filter((l) => l.language || l.proficiency);

  const customSections = safeArr(snapshot.customSections)
    .filter((cs) => cs && typeof cs === "object" && !Array.isArray(cs))
    .map((cs) => ({
      id: safeStr(cs.id),
      title: isMeaningfulEntryText(cs.title) ? safeStr(cs.title) : "",
      items: safeArr(cs.items).map(safeStr).filter(isMeaningfulEntryText),
    }))
    .filter((cs) => cs.title || cs.items.length > 0);

  const sectionOrder = safeArr(snapshot.sectionOrder)
    .map(safeStr)
    .filter(Boolean);

  const evidenceRecords = [];

  if (parsedInfo.fullName) {
    evidenceRecords.push({
      section: "personalInfo",
      field: "personalInfo.fullName",
      text: parsedInfo.fullName,
      isContactOrLink: false,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  }
  if (parsedInfo.email) {
    evidenceRecords.push({
      section: "personalInfo",
      field: "personalInfo.email",
      text: parsedInfo.email,
      isContactOrLink: true,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  }
  if (parsedInfo.phone) {
    evidenceRecords.push({
      section: "personalInfo",
      field: "personalInfo.phone",
      text: parsedInfo.phone,
      isContactOrLink: true,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  }
  if (parsedInfo.headline) {
    evidenceRecords.push({
      section: "personalInfo",
      field: "personalInfo.headline",
      text: parsedInfo.headline,
      isContactOrLink: false,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  }
  for (const linkField of ["linkedin", "github", "website"]) {
    if (parsedInfo[linkField]) {
      evidenceRecords.push({
        section: "personalInfo",
        field: `personalInfo.${linkField}`,
        text: parsedInfo[linkField],
        isContactOrLink: true,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    }
  }
  if (summary) {
    evidenceRecords.push({
      section: "summary",
      field: "summary",
      text: summary,
      isContactOrLink: false,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  }

  for (const s of skills.technical) {
    evidenceRecords.push({
      section: "skills",
      field: "skills.technical",
      text: s,
      isContactOrLink: false,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  }
  for (const t of skills.tools) {
    evidenceRecords.push({
      section: "skills",
      field: "skills.tools",
      text: t,
      isContactOrLink: false,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  }
  for (const sf of skills.soft) {
    evidenceRecords.push({
      section: "skills",
      field: "skills.soft",
      text: sf,
      isContactOrLink: false,
      isSoftSkill: true,
      isVerifiedSection: true,
    });
  }

  workExperience.forEach((exp, idx) => {
    const dates = [exp.startDate, exp.current ? "Present" : exp.endDate]
      .filter(Boolean)
      .join(" - ");
    const header = [exp.role, exp.company, dates && `(${dates})`]
      .filter(Boolean)
      .join(" | ");
    if (header) {
      evidenceRecords.push({
        section: "workExperience",
        field: `workExperience[${idx}]`,
        text: header,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    }
    exp.bullets.forEach((b, bIdx) => {
      evidenceRecords.push({
        section: "workExperience",
        field: `workExperience[${idx}].bullets[${bIdx}]`,
        text: b,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    });
  });

  projects.forEach((proj, idx) => {
    if (proj.name) {
      evidenceRecords.push({
        section: "projects",
        field: `projects[${idx}].name`,
        text: proj.name,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    }
    proj.techStack.forEach((tech, tIdx) => {
      evidenceRecords.push({
        section: "projects",
        field: `projects[${idx}].techStack[${tIdx}]`,
        text: tech,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    });
    proj.bullets.forEach((b, bIdx) => {
      evidenceRecords.push({
        section: "projects",
        field: `projects[${idx}].bullets[${bIdx}]`,
        text: b,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    });
  });

  education.forEach((ed, idx) => {
    const dates = [ed.startDate, ed.endDate].filter(Boolean).join(" - ");
    const label = [ed.degree, ed.field, ed.institution, dates && `(${dates})`]
      .filter(Boolean)
      .join(" - ");
    if (label) {
      evidenceRecords.push({
        section: "education",
        field: `education[${idx}]`,
        text: label,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    }
  });

  certifications.forEach((cert, idx) => {
    const label = [cert.title, cert.issuer, cert.date]
      .filter(Boolean)
      .join(" - ");
    if (label) {
      evidenceRecords.push({
        section: "certifications",
        field: `certifications[${idx}]`,
        text: label,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    }
  });

  achievements.forEach((ach, idx) => {
    evidenceRecords.push({
      section: "achievements",
      field: `achievements[${idx}]`,
      text: ach,
      isContactOrLink: false,
      isSoftSkill: false,
      isVerifiedSection: true,
    });
  });

  languages.forEach((lang, idx) => {
    const label = [lang.language, lang.proficiency && `(${lang.proficiency})`]
      .filter(Boolean)
      .join(" ");
    if (label) {
      evidenceRecords.push({
        section: "languages",
        field: `languages[${idx}]`,
        text: label,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    }
  });

  customSections.forEach((cs, idx) => {
    if (cs.title) {
      evidenceRecords.push({
        section: "customSections",
        field: `customSections[${idx}].title`,
        text: cs.title,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    }
    cs.items.forEach((item, iIdx) => {
      evidenceRecords.push({
        section: "customSections",
        field: `customSections[${idx}].items[${iIdx}]`,
        text: item,
        isContactOrLink: false,
        isSoftSkill: false,
        isVerifiedSection: true,
      });
    });
  });

  return {
    hasStructuredData: evidenceRecords.length > 0,
    title: safeStr(snapshot.title),
    targetRole: safeStr(snapshot.targetRole),
    template: safeStr(snapshot.template),
    sectionOrder,
    personalInfo: parsedInfo,
    summary,
    workExperience,
    projects,
    education,
    skills,
    certifications,
    achievements,
    languages,
    customSections,
    evidenceRecords,
  };
};

const parsePlainResumeText = (rawText) => {
  const text = safeStr(rawText);
  if (!text) {
    return {
      hasText: false,
      lines: [],
      bullets: [],
      detectedName: "",
      email: "",
      phone: "",
      links: [],
      detectedHeadings: [],
      sectionContentLines: {
        summary: [],
        experience: [],
        projects: [],
        education: [],
        skills: [],
        certifications: [],
        achievements: [],
        languages: [],
      },
      evidenceRecords: [],
    };
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(isMeaningfulEntryText);

  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phone = extractLikelyPhoneFromText(text);
  const linkMatches = text.match(/https?:\/\/[^\s)]+|www\.[^\s)]+/gi) || [];
  const detectedName = extractLikelyNameFromText(lines);

  const detectedHeadings = [];
  const sectionContentLines = {
    summary: [],
    experience: [],
    projects: [],
    education: [],
    skills: [],
    certifications: [],
    achievements: [],
    languages: [],
  };

  let activeSection = "unclassifiedText";
  const evidenceRecords = [];
  const bullets = [];

  lines.forEach((line, idx) => {
    const headingKey = detectHeadingKey(line);
    if (headingKey) {
      activeSection = headingKey;
      if (!detectedHeadings.includes(headingKey)) {
        detectedHeadings.push(headingKey);
      }
      return;
    }

    const isContactLine =
      CONTACT_LABEL_PREFIX_REGEX.test(line) ||
      line.includes("@") ||
      /https?:\/\//i.test(line) ||
      /www\./i.test(line) ||
      (phone && line.includes(phone));

    const hasKnownSection = Object.prototype.hasOwnProperty.call(
      sectionContentLines,
      activeSection,
    );

    if (!isContactLine && hasKnownSection) {
      sectionContentLines[activeSection].push(line);
    }

    evidenceRecords.push({
      section: activeSection,
      field: `resumeText.line[${idx}]`,
      text: line,
      isContactOrLink: isContactLine,
      isSoftSkill: false,
      isVerifiedSection: hasKnownSection && !isContactLine,
    });

    const hasBulletPrefix = /^(?:[-*•▪▸]|(?:\d+[.)]))\s+/.test(line);
    const cleanedLine = line.replace(/^(?:[-*•▪▸]|(?:\d+[.)]))\s+/, "").trim();

    if (
      cleanedLine.length >= 15 &&
      !isContactLine &&
      (hasBulletPrefix ||
        activeSection === "experience" ||
        activeSection === "projects")
    ) {
      bullets.push(cleanedLine);
    }
  });

  return {
    hasText: true,
    lines,
    bullets,
    detectedName,
    email: emailMatch ? emailMatch[0] : "",
    phone,
    links: [...new Set(linkMatches)],
    detectedHeadings,
    sectionContentLines,
    evidenceRecords,
  };
};

const mergeDeduplicatedEvidence = (structuredRecords, textRecords) => {
  const seen = new Set();
  const merged = [];

  for (const rec of [...structuredRecords, ...textRecords]) {
    const normText = normalizeToken(rec.text);
    if (!normText) continue;
    const dedupKey = `${normText}::${rec.isSoftSkill ? "soft" : "nonsoft"}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    merged.push(rec);
  }

  return merged;
};

const hasMetricEvidence = (text) =>
  /\b\d+(?:\.\d+)?\s*(?:%|x|ms|s|sec|secs|k|m|b|\+|yrs?|years?|months?)\b|\$\s*\d+|₹\s*\d+/i.test(
    text,
  );

const startsWithActionVerb = (line) => {
  const cleaned = safeStr(line)
    .replace(/^[-*•▪▸\d.)\s]+/, "")
    .trim();
  const firstWord = cleaned
    .split(/\s+/)[0]
    ?.toLowerCase()
    .replace(/[^a-z]/g, "");
  return Boolean(firstWord && ACTION_VERBS.has(firstWord));
};

const collectUniqueSkillsWithEvidence = (
  structured,
  mergedEvidenceRecords,
  targetRole,
) => {
  const technicalMap = new Map();
  const toolMap = new Map();
  const softMap = new Map();

  const registerHardSkill = (
    rawSkill,
    forcedCategory,
    section,
    field,
    excerpt,
  ) => {
    const cleaned = safeStr(rawSkill);
    if (!cleaned || cleaned.length > 80) return;

    const catalogEntry = matchCatalogSkill(cleaned);
    const category =
      forcedCategory === "tools" || catalogEntry?.category === "tools"
        ? "tools"
        : "technical";
    const key = getCanonicalKey(cleaned);
    const display = getCanonicalDisplay(cleaned);
    const targetMap = category === "tools" ? toolMap : technicalMap;

    if (!targetMap.has(key)) {
      targetMap.set(key, {
        key,
        name: display,
        category,
        evidence: [
          {
            section,
            field,
            excerpt: makeExcerpt(excerpt || cleaned),
          },
        ],
      });
    } else {
      const existing = targetMap.get(key);
      const alreadyHasField = existing.evidence.some(
        (ev) => ev.section === section && ev.field === field,
      );
      if (!alreadyHasField && existing.evidence.length < 3) {
        existing.evidence.push({
          section,
          field,
          excerpt: makeExcerpt(excerpt || cleaned),
        });
      }
    }
  };

  const registerSoftSkill = (rawSoft, section, field, excerpt) => {
    const cleaned = safeStr(rawSoft);
    if (!cleaned || cleaned.length > 80) return;
    const key = `soft:${normalizeToken(cleaned)}`;
    if (!softMap.has(key)) {
      softMap.set(key, {
        key,
        name: cleaned,
        category: "soft",
        evidence: [
          {
            section,
            field,
            excerpt: makeExcerpt(excerpt || cleaned),
          },
        ],
      });
    }
  };

  for (const s of structured.skills.technical) {
    registerHardSkill(
      s,
      "technical",
      "skills",
      "skills.technical",
      `Technical skill: ${s}`,
    );
  }
  for (const t of structured.skills.tools) {
    registerHardSkill(t, "tools", "skills", "skills.tools", `Tool: ${t}`);
  }
  for (const sf of structured.skills.soft) {
    registerSoftSkill(sf, "skills", "skills.soft", `Soft skill: ${sf}`);
  }

  structured.projects.forEach((proj, pIdx) => {
    for (const tech of proj.techStack) {
      registerHardSkill(
        tech,
        null,
        "projects",
        `projects[${pIdx}].techStack`,
        `Project "${proj.name || "Untitled"}" stack: ${tech}`,
      );
    }
  });

  for (const rec of mergedEvidenceRecords) {
    if (rec.isContactOrLink || rec.isSoftSkill) continue;
    for (const entry of SKILL_CATALOG) {
      if (entry.pattern.test(rec.text)) {
        registerHardSkill(
          entry.canonical,
          entry.category,
          rec.section,
          rec.field,
          rec.text,
        );
      }
    }
  }

  const technicalSkills = [...technicalMap.values()];
  const toolSkills = [...toolMap.values()];
  const softSkills = [...softMap.values()];
  const allSkills = [...technicalSkills, ...toolSkills];

  const roleEvidenceRecords = mergedEvidenceRecords.filter(
    (rec) => !rec.isContactOrLink,
  );

  let roleAlignment = {
    evaluated: false,
    score: null,
    mode: "none",
    roleLabel: "",
    requiredItems: [],
    matchedItems: [],
    missingItems: [],
    formula:
      "Not evaluated when target role is omitted or has no evaluable criteria.",
  };

  const roleStr = safeStr(targetRole);
  if (roleStr) {
    const compositeExpansion = COMPOSITE_ROLE_EXPANSIONS.find((exp) =>
      exp.roleRegex.test(roleStr),
    );

    if (compositeExpansion) {
      const matchedItems = [];
      const missingItems = [];
      for (const reqCanonical of compositeExpansion.requiredCanonicals) {
        const found = allSkills.find(
          (s) => s.name.toLowerCase() === reqCanonical.toLowerCase(),
        );
        if (found) {
          matchedItems.push(found.name);
        } else {
          missingItems.push(reqCanonical);
        }
      }
      roleAlignment = {
        evaluated: true,
        score: roundScore(
          (matchedItems.length / compositeExpansion.requiredCanonicals.length) *
            100,
        ),
        mode: "composite_role",
        roleLabel: compositeExpansion.label,
        requiredItems: compositeExpansion.requiredCanonicals,
        matchedItems,
        missingItems,
        formula: `round((${matchedItems.length} directly evidenced required skills / ${compositeExpansion.requiredCanonicals.length} ${compositeExpansion.label} benchmark skills) * 100)`,
      };
    } else {
      const meaningfulTokens = [
        ...new Set(
          roleStr
            .toLowerCase()
            .split(/[^a-z0-9+#.]+/)
            .map((t) => t.replace(/^[./-]+|[./-]+$/g, ""))
            .filter(
              (tok) => tok.length > 1 && !GENERIC_ROLE_STOPWORDS.has(tok),
            ),
        ),
      ];

      if (meaningfulTokens.length > 0) {
        const combinedText = roleEvidenceRecords
          .map((r) => r.text.toLowerCase())
          .join(" ");
        const matchedTokens = [];
        const missingTokens = [];
        for (const tok of meaningfulTokens) {
          const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          if (
            new RegExp(`(?<![a-z0-9_])${escaped}(?![a-z0-9_])`, "i").test(
              combinedText,
            )
          ) {
            matchedTokens.push(tok);
          } else {
            missingTokens.push(tok);
          }
        }
        roleAlignment = {
          evaluated: true,
          score: roundScore(
            (matchedTokens.length / meaningfulTokens.length) * 100,
          ),
          mode: "token_match",
          roleLabel: roleStr,
          requiredItems: meaningfulTokens,
          matchedItems: matchedTokens,
          missingItems: missingTokens,
          formula: `round((${matchedTokens.length} matched role tokens / ${meaningfulTokens.length} specific role tokens) * 100)`,
        };
      }
    }
  }

  return {
    allSkills,
    technicalSkills,
    toolSkills,
    softSkills,
    roleAlignment,
  };
};

const extractJdKeywords = (jobDescription) => {
  const jd = safeStr(jobDescription);
  const keywordMap = new Map();

  for (const entry of SKILL_CATALOG) {
    if (entry.pattern.test(jd)) {
      const key = `catalog:${entry.canonical.toLowerCase()}`;
      if (!keywordMap.has(key)) {
        keywordMap.set(key, {
          key,
          keyword: entry.canonical,
          category: entry.category,
        });
      }
    }
  }

  const words = jd.match(/[A-Za-z][A-Za-z0-9+#./-]{1,28}/g) || [];
  for (const w of words) {
    const clean = w.replace(/^[./-]+|[./-]+$/g, "");
    const lower = clean.toLowerCase();
    if (
      clean.length < 2 ||
      GENERIC_JD_STOPWORDS.has(lower) ||
      /^\d+$/.test(clean)
    ) {
      continue;
    }

    const catalogMatch = matchCatalogSkill(clean);
    const isExplicitTechIdentifier =
      Boolean(catalogMatch) ||
      /[+#/.]/.test(clean) ||
      (/\d/.test(clean) && !/^\d+(?:st|nd|rd|th)$/i.test(clean)) ||
      /^[A-Z]{2,8}$/.test(clean);

    if (!isExplicitTechIdentifier) continue;

    const key = getCanonicalKey(clean);
    const display = getCanonicalDisplay(clean);

    const alreadyCovered = [...keywordMap.values()].some((existing) => {
      if (existing.key === key) return true;
      const a = existing.keyword.toLowerCase();
      const b = display.toLowerCase();
      return (
        a.length > b.length &&
        new RegExp(
          `(?<![a-z0-9_])${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9_])`,
          "i",
        ).test(a)
      );
    });

    if (!alreadyCovered && !keywordMap.has(key)) {
      keywordMap.set(key, {
        key,
        keyword: display,
        category: catalogMatch ? catalogMatch.category : "domain_keyword",
      });
    }
  }

  return [...keywordMap.values()];
};

const collectInformationalContext = (kw, skillByKey) => {
  const canonicalName = getCanonicalDisplay(kw.keyword);
  const relatedNotes = [];

  for (const group of INFORMATIONAL_CONTEXT_GROUPS) {
    if (!group.includes(canonicalName)) continue;
    for (const neighbor of group) {
      if (neighbor === canonicalName) continue;
      const found = skillByKey.get(`catalog:${neighbor.toLowerCase()}`);
      if (found && found.evidence.length > 0) {
        relatedNotes.push({
          relatedSkill: found.name,
          excerpt: found.evidence[0].excerpt,
        });
      }
    }
  }

  return relatedNotes.slice(0, 3);
};

const evaluateJobDescriptionMatch = (
  jobDescription,
  mergedEvidenceRecords,
  skillSummary,
) => {
  const jdTrimmed = safeStr(jobDescription);
  if (!jdTrimmed || jdTrimmed.length < MIN_JD_LENGTH) {
    return {
      hasJobDescription: false,
      jdMatchScore: null,
      insufficientJdKeywords: false,
      matchedKeywords: [],
      missingKeywords: [],
      unverifiedSkills: [],
      keywordCoverageRatio: null,
      componentContributions: null,
    };
  }

  const jdKeywords = extractJdKeywords(jdTrimmed);
  if (jdKeywords.length < 2) {
    return {
      hasJobDescription: true,
      jdMatchScore: null,
      insufficientJdKeywords: true,
      matchedKeywords: [],
      missingKeywords: jdKeywords.map((kw) => ({
        keyword: kw.keyword,
        category: kw.category,
        status: "missing",
        reason: "No supporting evidence found in the provided resume.",
        informationalContext: [],
      })),
      unverifiedSkills: [],
      keywordCoverageRatio: null,
      componentContributions: null,
    };
  }

  const skillByKey = new Map(skillSummary.allSkills.map((s) => [s.key, s]));
  const matchedKeywords = [];
  const missingKeywords = [];
  const unverifiedSkills = [];

  for (const kw of jdKeywords) {
    const directSkill = skillByKey.get(kw.key);
    if (directSkill) {
      matchedKeywords.push({
        keyword: kw.keyword,
        category: kw.category,
        status: "matched",
        evidence: directSkill.evidence,
      });
      continue;
    }

    const catalogEntry = SKILL_CATALOG.find(
      (e) => `catalog:${e.canonical.toLowerCase()}` === kw.key,
    );
    const pattern = catalogEntry
      ? catalogEntry.pattern
      : new RegExp(
          `(?<![a-z0-9_])${kw.keyword
            .toLowerCase()
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9_])`,
          "i",
        );

    const eligibleRecords = mergedEvidenceRecords.filter(
      (rec) =>
        !rec.isContactOrLink && !rec.isSoftSkill && pattern.test(rec.text),
    );

    const verifiedRecords = eligibleRecords.filter(
      (rec) => rec.isVerifiedSection,
    );
    const unverifiedRecords = eligibleRecords.filter(
      (rec) => !rec.isVerifiedSection,
    );

    if (verifiedRecords.length > 0) {
      matchedKeywords.push({
        keyword: kw.keyword,
        category: kw.category,
        status: "matched",
        evidence: verifiedRecords.slice(0, 3).map((rec) => ({
          section: rec.section,
          field: rec.field,
          excerpt: makeExcerpt(rec.text),
        })),
      });
      continue;
    }

    if (unverifiedRecords.length > 0) {
      unverifiedSkills.push({
        skill: kw.keyword,
        category: kw.category,
        status: "unverified",
        reason:
          "Appears only in unclassified or header resume text without verified section or skill evidence.",
        contextExcerpt: makeExcerpt(unverifiedRecords[0].text),
      });
      continue;
    }

    missingKeywords.push({
      keyword: kw.keyword,
      category: kw.category,
      status: "missing",
      reason: "No supporting evidence found in the provided resume.",
      informationalContext: collectInformationalContext(kw, skillByKey),
    });
  }

  const totalEvaluated =
    matchedKeywords.length + missingKeywords.length + unverifiedSkills.length;
  const keywordCoverageScore =
    totalEvaluated > 0
      ? ((matchedKeywords.length + unverifiedSkills.length * 0.25) /
          totalEvaluated) *
        100
      : 0;

  const jdSkillItems = jdKeywords.filter(
    (k) => k.category !== "domain_keyword",
  );
  const jdMatchedSkillItems = matchedKeywords.filter(
    (k) => k.category !== "domain_keyword",
  );
  const relevantSkillDepthScore =
    jdSkillItems.length > 0
      ? clamp((jdMatchedSkillItems.length / jdSkillItems.length) * 100, 0, 100)
      : null;

  const rawComponents = [
    {
      key: "keywordCoverage",
      label: "JD Keyword Coverage",
      rawWeight: 0.65,
      score: roundScore(keywordCoverageScore),
      detail: `${matchedKeywords.length} matched, ${unverifiedSkills.length} unverified out of ${totalEvaluated} analyzed JD keywords`,
    },
    relevantSkillDepthScore !== null
      ? {
          key: "relevantJdSkillDepth",
          label: "JD-Relevant Skill Match",
          rawWeight: 0.25,
          score: roundScore(relevantSkillDepthScore),
          detail: `${jdMatchedSkillItems.length}/${jdSkillItems.length} JD catalog skills directly evidenced`,
        }
      : null,
    skillSummary.roleAlignment.evaluated
      ? {
          key: "roleAlignment",
          label: "Target Role Alignment",
          rawWeight: 0.1,
          score: roundScore(skillSummary.roleAlignment.score),
          detail: skillSummary.roleAlignment.formula,
        }
      : null,
  ].filter(Boolean);

  const totalWeight = rawComponents.reduce((sum, c) => sum + c.rawWeight, 0);
  const componentContributions = rawComponents.map((c) => {
    const normalizedWeight = Number((c.rawWeight / totalWeight).toFixed(4));
    return {
      key: c.key,
      label: c.label,
      score: c.score,
      normalizedWeight,
      weightedPoints: Number((c.score * normalizedWeight).toFixed(2)),
      detail: c.detail,
    };
  });

  const jdMatchScore =
    componentContributions.length > 0
      ? roundScore(
          componentContributions.reduce((sum, c) => sum + c.weightedPoints, 0),
        )
      : null;

  return {
    hasJobDescription: true,
    jdMatchScore,
    insufficientJdKeywords: false,
    matchedKeywords,
    missingKeywords,
    unverifiedSkills,
    keywordCoverageRatio: Number((keywordCoverageScore / 100).toFixed(3)),
    componentContributions,
  };
};

const evaluateSectionOrder = (structured, textParsed) => {
  const orderList =
    structured.sectionOrder.length > 0
      ? structured.sectionOrder
      : textParsed.detectedHeadings;

  const presentStandard = orderList.filter((sec) =>
    STANDARD_SECTION_ORDER.includes(sec),
  );

  if (presentStandard.length < 2) {
    return {
      evaluated: false,
      score: null,
      orderRiskDetected: false,
      observedOrder: presentStandard,
    };
  }

  const firstIdx = presentStandard.indexOf("personalInfo");
  const lastIdx = presentStandard.length - 1;
  const buriedContact = firstIdx > 0 && firstIdx === lastIdx;

  return {
    evaluated: true,
    score: buriedContact ? 75 : 100,
    orderRiskDetected: buriedContact,
    observedOrder: presentStandard,
  };
};

export const FORMULA_SPECIFICATION = Object.freeze({
  version: "1.4.1-deterministic",
  overallScoreFormula:
    "round(0.30 * structureAndParseability + 0.30 * contentDepthAndEvidence + 0.25 * skillsAndKeywordReadiness + 0.15 * formattingAndReadabilityHygiene)",
  categoryWeights: Object.freeze({
    structureAndParseability: 0.3,
    contentDepthAndEvidence: 0.3,
    skillsAndKeywordReadiness: 0.25,
    formattingAndReadabilityHygiene: 0.15,
  }),
  jdMatchScoreRule:
    "Returns null when jobDescription is omitted, shorter than 20 characters, or has fewer than 2 analyzable keywords; absence of JD never lowers Overall ATS Score. When evaluated, active weights (keywordCoverage 0.65, relevantJdSkillDepth 0.25, roleAlignment 0.10 when evaluated) are renormalized across evaluated dimensions.",
});

export const runDeterministicAtsSimulation = ({
  resumeSnapshot = null,
  resumeText = "",
  targetRole = "",
  jobDescription = "",
} = {}) => {
  const structured = parseStructuredResume(resumeSnapshot);
  const textParsed = parsePlainResumeText(resumeText);
  const mergedEvidence = mergeDeduplicatedEvidence(
    structured.evidenceRecords,
    textParsed.evidenceRecords,
  );
  const effectiveRole = safeStr(targetRole) || structured.targetRole || "";

  const diagnostics = {
    critical: [],
    warnings: [],
    suggestions: [],
  };

  const addDiagnostic = (bucket, code, section, field, message) => {
    diagnostics[bucket].push({
      code,
      section,
      field,
      message,
    });
  };

  const fullName = structured.personalInfo.fullName || textParsed.detectedName;
  const email = structured.personalInfo.email || textParsed.email;
  const phone = structured.personalInfo.phone || textParsed.phone;
  const hasLink = Boolean(
    structured.personalInfo.linkedin ||
    structured.personalInfo.github ||
    structured.personalInfo.website ||
    textParsed.links.length > 0,
  );

  let structurePoints = 0;
  if (fullName) {
    structurePoints += 12;
  } else {
    addDiagnostic(
      "critical",
      "MISSING_FULL_NAME",
      "personalInfo",
      "personalInfo.fullName",
      "Candidate name could not be identified in the resume.",
    );
  }

  if (email) {
    structurePoints += 14;
  } else {
    addDiagnostic(
      "critical",
      "MISSING_EMAIL",
      "personalInfo",
      "personalInfo.email",
      "No contact email address detected in the resume.",
    );
  }

  if (phone || hasLink) {
    structurePoints += 10;
  } else {
    addDiagnostic(
      "warnings",
      "MISSING_PHONE_OR_LINK",
      "personalInfo",
      "personalInfo.phone",
      "Add a phone number or portfolio/LinkedIn/GitHub link so recruiters can reach you.",
    );
  }

  const summaryText =
    structured.summary || textParsed.sectionContentLines.summary.join(" ");
  const hasSummaryContent = summaryText.length >= 15;
  if (hasSummaryContent) {
    structurePoints += 14;
  } else {
    addDiagnostic(
      "suggestions",
      "MISSING_SUMMARY",
      "summary",
      "summary",
      "Adding a concise summary with substantive role details helps establish fit early.",
    );
  }

  const expCount = structured.workExperience.length;
  const projCount = structured.projects.length;
  const textExpLines = textParsed.sectionContentLines.experience.length;
  const textProjLines = textParsed.sectionContentLines.projects.length;
  const hasExpContent = expCount > 0 || textExpLines > 0;
  const hasProjContent = projCount > 0 || textProjLines > 0;
  const hasPracticalEvidence =
    hasExpContent || hasProjContent || textParsed.bullets.length > 0;

  if (hasPracticalEvidence) {
    structurePoints += 22;
  } else {
    addDiagnostic(
      "critical",
      "MISSING_EXPERIENCE_AND_PROJECTS",
      "workExperience",
      "workExperience",
      "No work experience or project entries with content were detected.",
    );
  }

  const hasEducationContent =
    structured.education.length > 0 ||
    textParsed.sectionContentLines.education.length > 0;
  if (hasEducationContent) {
    structurePoints += 14;
  } else {
    addDiagnostic(
      "warnings",
      "MISSING_EDUCATION",
      "education",
      "education",
      "Education details were not found in the resume.",
    );
  }

  const skillSummary = collectUniqueSkillsWithEvidence(
    structured,
    mergedEvidence,
    effectiveRole,
  );
  const hasSkillsContent =
    skillSummary.allSkills.length > 0 ||
    skillSummary.softSkills.length > 0 ||
    textParsed.sectionContentLines.skills.length > 0;

  if (hasSkillsContent) {
    structurePoints += 14;
  } else {
    addDiagnostic(
      "warnings",
      "MISSING_SKILLS",
      "skills",
      "skills.technical",
      "No explicit skills list or recognizable technical/tool keywords detected.",
    );
  }

  const structureScore = roundScore(structurePoints);

  const structuredBullets = [
    ...structured.workExperience.flatMap((e) =>
      e.bullets.map((b, i) => ({
        section: "workExperience",
        field: `workExperience.bullets[${i}]`,
        text: b,
      })),
    ),
    ...structured.projects.flatMap((p) =>
      p.bullets.map((b, i) => ({
        section: "projects",
        field: `projects.bullets[${i}]`,
        text: b,
      })),
    ),
  ];

  const allBullets =
    structuredBullets.length > 0
      ? structuredBullets
      : textParsed.bullets.map((b, i) => ({
          section: "resumeText",
          field: `resumeText.bullets[${i}]`,
          text: b,
        }));

  const scoringBullets = deduplicateBulletsForScoring(allBullets);

  const practicalEntriesCount = expCount + projCount;
  const entriesWithScope =
    structured.workExperience.filter((e) => e.role || e.company).length +
    structured.projects.filter(
      (p) => p.name || p.techStack.length > 0 || p.bullets.length > 0,
    ).length;

  const scopePts =
    practicalEntriesCount > 0
      ? clamp((entriesWithScope / practicalEntriesCount) * 40, 0, 40)
      : hasExpContent || hasProjContent || textParsed.bullets.length > 0
        ? 22
        : 0;

  const actionVerbBullets = scoringBullets.filter((b) =>
    startsWithActionVerb(b.text),
  ).length;
  const bulletPresenceScore =
    scoringBullets.length > 0 ? Math.min(1, scoringBullets.length / 3) : 0;
  const actionVerbRatio =
    scoringBullets.length > 0 ? actionVerbBullets / scoringBullets.length : 0;

  const bulletPts = clamp(
    bulletPresenceScore * 25 + actionVerbRatio * 15,
    0,
    40,
  );

  if (scoringBullets.length > 0 && actionVerbRatio < 0.5) {
    addDiagnostic(
      "suggestions",
      "WEAK_ACTION_VERBS",
      "workExperience",
      "bullets",
      "Start bullet points with clear action verbs describing what you built, implemented, or solved.",
    );
  }

  const hasAnyResumeContent =
    mergedEvidence.length > 0 ||
    hasSummaryContent ||
    hasEducationContent ||
    hasSkillsContent;

  const metricHits = scoringBullets.filter((b) =>
    hasMetricEvidence(b.text),
  ).length;
  const metricPts =
    metricHits > 0
      ? clamp((Math.min(metricHits, 2) / 2) * 20, 0, 20)
      : hasAnyResumeContent
        ? 10
        : 0;

  if (scoringBullets.length > 0 && metricHits === 0) {
    addDiagnostic(
      "suggestions",
      "OPTIONAL_METRICS_TIP",
      "projects",
      "bullets",
      "If you have verified measurements or outcomes from your projects or coursework, adding them can strengthen clarity.",
    );
  }

  const contentScore = roundScore(scopePts + bulletPts + metricPts);

  const techCount = skillSummary.technicalSkills.length;
  const toolCount = skillSummary.toolSkills.length;

  const techPts = clamp((Math.min(techCount, 6) / 6) * 45, 0, 45);
  const toolPts = clamp((Math.min(toolCount, 4) / 4) * 30, 0, 30);
  const rolePts = skillSummary.roleAlignment.evaluated
    ? (skillSummary.roleAlignment.score / 100) * 25
    : hasAnyResumeContent
      ? 15
      : 0;

  const skillsScore = roundScore(techPts + toolPts + rolePts);

  const sectionOrderEval = evaluateSectionOrder(structured, textParsed);
  const orderPts = sectionOrderEval.evaluated
    ? sectionOrderEval.score
    : hasAnyResumeContent
      ? 85
      : 0;

  if (sectionOrderEval.orderRiskDetected) {
    addDiagnostic(
      "suggestions",
      "CONTACT_SECTION_POSITION",
      "sectionOrder",
      "sectionOrder",
      `Informational note: contact details appear late (${sectionOrderEval.observedOrder.join(" -> ")}); placing contact info near the top is recommended for ATS parsers.`,
    );
  }

  const longBullets = scoringBullets.filter((b) => b.text.length > 240).length;
  const lengthPenalty = Math.min(20, longBullets * 7);
  const readabilityPts = hasAnyResumeContent
    ? clamp(35 - lengthPenalty, 0, 35)
    : 0;

  if (longBullets > 0) {
    addDiagnostic(
      "warnings",
      "LONG_BULLET_LINES",
      "workExperience",
      "bullets",
      `${longBullets} bullet point(s) exceed 240 characters; concise bullets parse more reliably.`,
    );
  }

  const structuredTextSample = [
    structured.summary,
    ...structured.workExperience.flatMap((e) => [
      e.role,
      e.company,
      ...e.bullets,
    ]),
    ...structured.projects.flatMap((p) => [p.name, ...p.bullets]),
    ...structured.customSections.flatMap((cs) => [cs.title, ...cs.items]),
  ].join("\n");

  const inspectedText = `${resumeText || ""}\n${structuredTextSample}`;
  const hasControlChars = /[\u0000-\u0008\u000B-\u001F]/.test(inspectedText);
  const hasTabChars = /\t/.test(inspectedText);

  let hygienePts = hasAnyResumeContent ? 30 : 0;
  if (hasControlChars) {
    hygienePts = Math.max(0, hygienePts - 8);
    addDiagnostic(
      "warnings",
      "CONTROL_CHARACTERS_DETECTED",
      "formatting",
      "text",
      "Non-printable control characters were detected in resume fields or text.",
    );
  }
  if (hasTabChars) {
    addDiagnostic(
      "suggestions",
      "POTENTIAL_TAB_LAYOUT_RISK",
      "formatting",
      "text",
      "Tab characters detected; verify that spacing does not rely on multi-column or table alignment that could affect plain-text ATS parsing.",
    );
  }

  const hygieneScore = roundScore(
    orderPts * 0.35 + readabilityPts + hygienePts,
  );

  const overallAtsScore = hasAnyResumeContent
    ? roundScore(
        structureScore *
          FORMULA_SPECIFICATION.categoryWeights.structureAndParseability +
          contentScore *
            FORMULA_SPECIFICATION.categoryWeights.contentDepthAndEvidence +
          skillsScore *
            FORMULA_SPECIFICATION.categoryWeights.skillsAndKeywordReadiness +
          hygieneScore *
            FORMULA_SPECIFICATION.categoryWeights
              .formattingAndReadabilityHygiene,
      )
    : 0;

  const jdEvaluation = evaluateJobDescriptionMatch(
    jobDescription,
    mergedEvidence,
    skillSummary,
  );

  const effectiveExpEntries =
    expCount > 0 ? expCount : textExpLines > 0 ? 1 : 0;
  const effectiveProjEntries =
    projCount > 0 ? projCount : textProjLines > 0 ? 1 : 0;
  const effectiveExpBullets =
    structured.workExperience.reduce((acc, e) => acc + e.bullets.length, 0) +
    (expCount === 0 && activeBulletsFromSection(textParsed, "experience") > 0
      ? activeBulletsFromSection(textParsed, "experience")
      : 0);
  const effectiveProjBullets =
    structured.projects.reduce((acc, p) => acc + p.bullets.length, 0) +
    (projCount === 0 && activeBulletsFromSection(textParsed, "projects") > 0
      ? activeBulletsFromSection(textParsed, "projects")
      : 0);

  const parsedSections = {
    personalInfo: {
      present: Boolean(fullName || email || phone || hasLink),
      fieldsDetected: [
        fullName && "fullName",
        email && "email",
        phone && "phone",
        hasLink && "links",
      ].filter(Boolean),
    },
    summary: {
      present: hasSummaryContent,
      characterCount: summaryText.length,
    },
    workExperience: {
      present: hasExpContent,
      entryCount: effectiveExpEntries,
      bulletCount: effectiveExpBullets,
    },
    projects: {
      present: hasProjContent,
      entryCount: effectiveProjEntries,
      bulletCount: effectiveProjBullets,
    },
    education: {
      present: hasEducationContent,
      entryCount:
        structured.education.length > 0
          ? structured.education.length
          : textParsed.sectionContentLines.education.length > 0
            ? 1
            : 0,
    },
    skills: {
      present: hasSkillsContent,
      uniqueTechnicalCount: techCount,
      uniqueToolCount: toolCount,
      softSkillsCount: skillSummary.softSkills.length,
    },
    detectedHeadings: textParsed.detectedHeadings,
    sectionOrderEvaluation: sectionOrderEval,
    roleAlignment: skillSummary.roleAlignment,
    additionalSections: {
      certificationsCount: structured.certifications.length,
      achievementsCount: structured.achievements.length,
      languagesCount: structured.languages.length,
      customSectionsCount: structured.customSections.length,
      rawTextLines: textParsed.lines.length,
    },
  };

  return {
    engineVersion: FORMULA_SPECIFICATION.version,
    targetRole: effectiveRole || "Not specified",
    inputSources: {
      usedStructuredResume: structured.hasStructuredData,
      usedResumeText: textParsed.hasText,
    },
    overallAtsScore,
    jdMatchScore: jdEvaluation.jdMatchScore,
    hasJobDescription: jdEvaluation.hasJobDescription,
    insufficientJdKeywords: jdEvaluation.insufficientJdKeywords,
    jdComponentContributions: jdEvaluation.componentContributions,
    categoryBreakdown: {
      structureAndParseability: {
        score: structureScore,
        weight: FORMULA_SPECIFICATION.categoryWeights.structureAndParseability,
        maxWeightedContribution: 30,
      },
      contentDepthAndEvidence: {
        score: contentScore,
        weight: FORMULA_SPECIFICATION.categoryWeights.contentDepthAndEvidence,
        maxWeightedContribution: 30,
      },
      skillsAndKeywordReadiness: {
        score: skillsScore,
        weight: FORMULA_SPECIFICATION.categoryWeights.skillsAndKeywordReadiness,
        maxWeightedContribution: 25,
      },
      formattingAndReadabilityHygiene: {
        score: hygieneScore,
        weight:
          FORMULA_SPECIFICATION.categoryWeights.formattingAndReadabilityHygiene,
        maxWeightedContribution: 15,
      },
    },
    formula: FORMULA_SPECIFICATION,
    parsingSimulation: {
      parsedSections,
      evidenceItemCount: mergedEvidence.length,
    },
    diagnostics,
    skillsAnalysis: {
      verifiedSkills: skillSummary.allSkills.map((s) => ({
        name: s.name,
        category: s.category,
        evidence: s.evidence,
      })),
      softSkills: skillSummary.softSkills.map((s) => ({
        name: s.name,
        category: s.category,
        evidence: s.evidence,
      })),
      matchedJdKeywords: jdEvaluation.matchedKeywords,
      missingKeywords: jdEvaluation.missingKeywords,
      unverifiedSkills: jdEvaluation.unverifiedSkills,
      keywordCoverageRatio: jdEvaluation.keywordCoverageRatio,
    },
  };
};

function activeBulletsFromSection(textParsed, sectionKey) {
  const lines = textParsed?.sectionContentLines?.[sectionKey] || [];
  return lines.filter(
    (l) => /^(?:[-*•▪▸]|(?:\d+[.)]))\s+/.test(l) || l.length >= 20,
  ).length;
}
