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

const RUBRIC_KEYS = [
  "technicalAccuracy",
  "answerRelevance",
  "clarity",
  "completeness",
  "problemSolving",
  "communicationQuality",
];

const RUBRIC_LABELS = {
  technicalAccuracy: "Technical Accuracy",
  answerRelevance: "Answer Relevance",
  clarity: "Clarity",
  completeness: "Completeness",
  problemSolving: "Problem Solving",
  communicationQuality: "Communication Quality",
};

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
    "Interview Gemini SDK raw error:",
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
      "Input exceeded model token limits. Shorten your response and retry.",
      400,
    );
  }

  return new AppError(
    "AI service is temporarily unavailable. Please try again shortly.",
    502,
  );
};

const callGeminiJson = async (prompt, temperature = 0.5) => {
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

      const rawText = response?.text;
      if (!rawText || !rawText.trim()) {
        lastError = new AppError("Gemini returned an empty response.", 502);
        continue;
      }

      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      try {
        const parsed = JSON.parse(cleaned);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          lastError = new AppError(
            "AI returned an unexpected JSON structure. Please retry.",
            502,
          );
          continue;
        }
        return parsed;
      } catch {
        lastError = new AppError(
          "AI returned an unexpected format. Please retry.",
          502,
        );
        continue;
      }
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

const parseStrictRubricScore = (val, fieldName) => {
  if (
    typeof val !== "number" ||
    !Number.isInteger(val) ||
    val < 0 ||
    val > 100
  ) {
    throw new AppError(
      `Invalid score for ${fieldName}: expected an integer between 0 and 100. Please retry.`,
      502,
    );
  }
  return val;
};

const readExistingScore = (val, fallback = 0) => {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return num;
};

const cleanList = (arr, limit = 5, maxLen = 240) => {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (typeof item !== "string") continue;
    const cleaned = normalizeGeneratedText(item).slice(0, maxLen);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= limit) break;
  }
  return out;
};

export const buildImmutableResumeSnapshot = (resume) => {
  if (!resume) return null;

  return {
    sourceResumeId: resume._id,
    title: normalizeGeneratedText(resume.title || "").slice(0, 140),
    targetRole: normalizeGeneratedText(resume.targetRole || "").slice(0, 140),
    headline: normalizeGeneratedText(resume.personalInfo?.headline || "").slice(
      0,
      180,
    ),
    summary: normalizeGeneratedText(resume.summary || "").slice(0, 1200),
    skills: {
      technical: cleanList(resume.skills?.technical || [], 30, 80),
      tools: cleanList(resume.skills?.tools || [], 30, 80),
      soft: cleanList(resume.skills?.soft || [], 20, 80),
    },
    workExperience: Array.isArray(resume.workExperience)
      ? resume.workExperience.slice(0, 12).map((exp) => ({
          company: normalizeGeneratedText(exp?.company || "").slice(0, 120),
          role: normalizeGeneratedText(exp?.role || "").slice(0, 120),
          location: normalizeGeneratedText(exp?.location || "").slice(0, 100),
          startDate: normalizeGeneratedText(exp?.startDate || "").slice(0, 40),
          endDate: normalizeGeneratedText(exp?.endDate || "").slice(0, 40),
          current: Boolean(exp?.current),
          bullets: cleanList(exp?.bullets || [], 8, 300),
        }))
      : [],
    projects: Array.isArray(resume.projects)
      ? resume.projects.slice(0, 12).map((proj) => ({
          name: normalizeGeneratedText(proj?.name || "").slice(0, 140),
          techStack: cleanList(proj?.techStack || [], 20, 60),
          bullets: cleanList(proj?.bullets || [], 8, 300),
        }))
      : [],
    education: Array.isArray(resume.education)
      ? resume.education.slice(0, 8).map((edu) => ({
          institution: normalizeGeneratedText(edu?.institution || "").slice(
            0,
            140,
          ),
          degree: normalizeGeneratedText(edu?.degree || "").slice(0, 120),
          field: normalizeGeneratedText(edu?.field || "").slice(0, 120),
          startDate: normalizeGeneratedText(edu?.startDate || "").slice(0, 40),
          endDate: normalizeGeneratedText(edu?.endDate || "").slice(0, 40),
          score: normalizeGeneratedText(edu?.score || "").slice(0, 40),
        }))
      : [],
    certifications: Array.isArray(resume.certifications)
      ? resume.certifications.slice(0, 10).map((cert) => ({
          title: normalizeGeneratedText(cert?.title || "").slice(0, 140),
          issuer: normalizeGeneratedText(cert?.issuer || "").slice(0, 120),
          date: normalizeGeneratedText(cert?.date || "").slice(0, 40),
        }))
      : [],
    achievements: cleanList(resume.achievements || [], 10, 240),
    capturedAt: new Date(),
  };
};

const formatResumeSnapshotText = (snapshot) => {
  if (!snapshot) return "No resume attached.";

  const parts = [];
  if (snapshot.title) parts.push(`Resume Title: ${snapshot.title}`);
  if (snapshot.headline) parts.push(`Headline: ${snapshot.headline}`);
  if (snapshot.targetRole)
    parts.push(`Resume Target Role: ${snapshot.targetRole}`);
  if (snapshot.summary) parts.push(`Summary: ${snapshot.summary}`);

  const tech = snapshot.skills?.technical || [];
  const tools = snapshot.skills?.tools || [];
  const soft = snapshot.skills?.soft || [];
  if (tech.length) parts.push(`Technical Skills: ${tech.join(", ")}`);
  if (tools.length) parts.push(`Tools: ${tools.join(", ")}`);
  if (soft.length) parts.push(`Soft Skills: ${soft.join(", ")}`);

  if (snapshot.workExperience?.length) {
    const expLines = snapshot.workExperience.map((exp) => {
      const roleLine = [exp.role, exp.company].filter(Boolean).join(" at ");
      const bullets = (exp.bullets || []).join(" | ");
      return bullets ? `${roleLine}: ${bullets}` : roleLine;
    });
    parts.push(`Experience:\n- ${expLines.join("\n- ")}`);
  }

  if (snapshot.projects?.length) {
    const projLines = snapshot.projects.map((proj) => {
      const stack = (proj.techStack || []).join(", ");
      const bullets = (proj.bullets || []).join(" | ");
      const head = stack ? `${proj.name} [${stack}]` : proj.name;
      return bullets ? `${head}: ${bullets}` : head;
    });
    parts.push(`Projects:\n- ${projLines.join("\n- ")}`);
  }

  if (snapshot.education?.length) {
    const eduLines = snapshot.education.map((edu) => {
      const deg = [edu.degree, edu.field].filter(Boolean).join(" in ");
      return [deg, edu.institution, edu.score && `Score: ${edu.score}`]
        .filter(Boolean)
        .join(" | ");
    });
    parts.push(`Education:\n- ${eduLines.join("\n- ")}`);
  }

  if (snapshot.achievements?.length) {
    parts.push(`Achievements:\n- ${snapshot.achievements.join("\n- ")}`);
  }

  return parts.join("\n\n").trim() || "No resume details available.";
};

const buildPreviousTurnsSummary = (turns = []) => {
  if (!Array.isArray(turns) || turns.length === 0) {
    return "None yet.";
  }

  return turns
    .map((t, idx) => {
      const q = `Q${idx + 1} (${t.topic || "General"}, ${
        t.isFollowUp ? "Follow-up" : "Main"
      }): ${t.question}`;
      const a = t.answer
        ? `Candidate Answer: ${String(t.answer).slice(0, 350)}`
        : "Candidate Answer: Unanswered";
      const score =
        t.evaluation?.scores?.totalScore !== undefined
          ? `Score: ${t.evaluation.scores.totalScore}/100`
          : "";
      return [q, a, score].filter(Boolean).join("\n");
    })
    .join("\n---\n");
};

export const generateInterviewQuestion = async ({
  config,
  resumeSnapshot,
  previousTurns = [],
  questionIndex = 0,
}) => {
  const resumeText = formatResumeSnapshotText(resumeSnapshot);
  const historyText = buildPreviousTurnsSummary(previousTurns);
  const isFirst = questionIndex === 0;

  const prompt = `
You are a structured, fair technical and behavioral interviewer conducting a text-based mock interview.
Generate ONE interview question for Question ${questionIndex + 1} of ${config.questionCount}.
Do NOT reveal answers, hints, or solutions inside the question.
Ground personalized questions in the candidate's actual resume snapshot and interview configuration without inventing facts not present in the resume.
Avoid repeating topics or questions already asked in previous turns.

Interview Configuration:
- Target Role: ${config.targetRole}
- Experience Level: ${config.experienceLevel}
- Interview Type: ${config.interviewType}
- Difficulty: ${config.difficulty}
- Question Number: ${questionIndex + 1} of ${config.questionCount}

Candidate Resume Snapshot:
"""
${resumeText}
"""

Previous Questions & Answers:
"""
${historyText}
"""

Rules:
- If Question Number is 1, start with a clear, appropriate opening question aligned with the interview type and candidate's profile/role.
- For later questions, you may set "isFollowUp": true ONLY when probing an incomplete or interesting point from the immediately preceding answer; otherwise set "isFollowUp": false and cover a fresh topic relevant to the role/resume/interviewType.
- Keep the question concise, clear, and answerable in text.

Return ONLY valid JSON with:
{
  "question": "string",
  "topic": "string (short topic label, e.g., React State, SQL Indexing, Behavioral Ownership, Arrays & Hashing)",
  "isFollowUp": boolean
}
No markdown fences.
`.trim();

  const parsed = await callGeminiJson(prompt, isFirst ? 0.55 : 0.65);
  const question = normalizeGeneratedText(parsed?.question || "").slice(0, 900);
  if (!question) {
    throw new AppError(
      "AI could not generate an interview question. Please retry.",
      502,
    );
  }

  const topic =
    normalizeGeneratedText(parsed?.topic || "").slice(0, 80) ||
    config.interviewType;
  const isFollowUp = Boolean(parsed?.isFollowUp) && !isFirst;

  return {
    question,
    topic,
    isFollowUp,
  };
};

export const evaluateInterviewAnswer = async ({
  config,
  resumeSnapshot,
  turn,
  answer,
}) => {
  const resumeText = formatResumeSnapshotText(resumeSnapshot);
  const isFresher =
    String(config?.experienceLevel || "").toLowerCase() === "fresher";

  const prompt = `
You are an objective, constructive technical interviewer and AI Answer Coach evaluating a candidate's text answer and producing a model ideal answer in a single response.
Evaluate strictly against the asked question, the interview configuration, and factual context from the candidate's resume snapshot.
NEVER invent skills, projects, work experience, companies, metrics, or achievements that are not present in the candidate's answer or resume snapshot.
If the candidate is a Fresher, keep the idealAnswer beginner-friendly, clear, easy to understand, and technically accurate without assuming prior full-time industry experience.
Match the length of idealAnswer naturally to the question and complexity—do not make short conceptual questions overly long.

Score every rubric dimension on a 0 to 100 integer scale:
- technicalAccuracy: factual and conceptual correctness for the question and role
- answerRelevance: how directly and on-point the response addresses the specific question
- clarity: structure, readability, and logical flow of the explanation
- completeness: coverage of key aspects, edge cases, or trade-offs expected at the difficulty and experience level
- problemSolving: analytical reasoning, structured breakdown, or debugging/design approach
- communicationQuality: tone, conciseness, and professional articulation

Interview Configuration:
- Target Role: ${config.targetRole}
- Experience Level: ${config.experienceLevel}
- Interview Type: ${config.interviewType}
- Difficulty: ${config.difficulty}

Candidate Resume Snapshot:
"""
${resumeText}
"""

Question (${turn.topic || "General"}):
"""
${turn.question}
"""

Candidate Answer:
"""
${answer}
"""

Return ONLY valid JSON with this exact structure:
{
  "scores": {
    "technicalAccuracy": integer 0-100,
    "answerRelevance": integer 0-100,
    "clarity": integer 0-100,
    "completeness": integer 0-100,
    "problemSolving": integer 0-100,
    "communicationQuality": integer 0-100
  },
  "strengths": ["up to 4 specific things done well in the answer"],
  "gapsOrErrors": ["up to 4 factual gaps, inaccuracies, or missing considerations"],
  "suggestions": ["up to 4 concrete improvements for next time"],
  "idealAnswer": "a clear, interview-ready answer tailored to the question, target role, experience level, and grounded resume facts",
  "keyPoints": ["up to 5 important technical concepts or key points covered in a strong answer"],
  "practicalExample": "a concise practical example when appropriate for the question, or an empty string if not applicable",
  "whyEffective": "a short explanation of why this ideal answer works well in an interview"
}
No markdown fences.
`.trim();

  const parsed = await callGeminiJson(prompt, 0.25);

  const scoresRaw = parsed?.scores;
  if (!scoresRaw || typeof scoresRaw !== "object" || Array.isArray(scoresRaw)) {
    throw new AppError(
      "AI evaluation returned incomplete score details. Please retry.",
      502,
    );
  }

  const technicalAccuracy = parseStrictRubricScore(
    scoresRaw.technicalAccuracy,
    "technicalAccuracy",
  );
  const answerRelevance = parseStrictRubricScore(
    scoresRaw.answerRelevance,
    "answerRelevance",
  );
  const clarity = parseStrictRubricScore(scoresRaw.clarity, "clarity");
  const completeness = parseStrictRubricScore(
    scoresRaw.completeness,
    "completeness",
  );
  const problemSolving = parseStrictRubricScore(
    scoresRaw.problemSolving,
    "problemSolving",
  );
  const communicationQuality = parseStrictRubricScore(
    scoresRaw.communicationQuality,
    "communicationQuality",
  );

  const totalScore = Math.round(
    (technicalAccuracy +
      answerRelevance +
      clarity +
      completeness +
      problemSolving +
      communicationQuality) /
      RUBRIC_KEYS.length,
  );

  const idealAnswer = normalizeGeneratedText(parsed?.idealAnswer || "").slice(
    0,
    1800,
  );
  if (!idealAnswer) {
    throw new AppError(
      "AI could not generate an ideal answer for this question. Please retry.",
      502,
    );
  }

  const keyPoints = cleanList(parsed?.keyPoints, 5, 220);
  const practicalExample = normalizeGeneratedText(
    parsed?.practicalExample || "",
  ).slice(0, 1200);
  const whyEffective = normalizeGeneratedText(parsed?.whyEffective || "").slice(
    0,
    600,
  );
  const strengths = cleanList(parsed?.strengths, 4, 240);
  const gapsOrErrors = cleanList(parsed?.gapsOrErrors, 4, 240);
  const suggestions = cleanList(parsed?.suggestions, 4, 240);

  // Preserve sampleImprovedAnswer for backward compatibility with existing consumers and old records.
  const sampleImprovedAnswer = idealAnswer.slice(0, 1400);

  return {
    scores: {
      technicalAccuracy,
      answerRelevance,
      clarity,
      completeness,
      problemSolving,
      communicationQuality,
      totalScore,
    },
    strengths,
    gapsOrErrors,
    suggestions,
    sampleImprovedAnswer,
    idealAnswer,
    keyPoints,
    practicalExample: isFresher && !practicalExample ? "" : practicalExample,
    whyEffective,
    evaluatedAt: new Date(),
  };
};

export const buildSessionReport = async ({ config, resumeSnapshot, turns }) => {
  const totalQuestions = Array.isArray(turns) ? turns.length : 0;
  const evaluatedTurns = (turns || []).filter((t) => Boolean(t?.evaluation));
  const answeredQuestions = evaluatedTurns.length;

  const categoryTotals = {
    technicalAccuracy: 0,
    answerRelevance: 0,
    clarity: 0,
    completeness: 0,
    problemSolving: 0,
    communicationQuality: 0,
  };

  let evaluatedTotalScoreSum = 0;

  for (const turn of evaluatedTurns) {
    const s = turn.evaluation.scores || {};
    for (const key of RUBRIC_KEYS) {
      categoryTotals[key] += readExistingScore(s[key], 0);
    }

    const computedTurnTotal = Math.round(
      RUBRIC_KEYS.reduce((sum, key) => sum + readExistingScore(s[key], 0), 0) /
        RUBRIC_KEYS.length,
    );
    const turnTotal = readExistingScore(s.totalScore, computedTurnTotal);
    evaluatedTotalScoreSum += turnTotal;
  }

  const categoryScores = {};
  for (const key of RUBRIC_KEYS) {
    categoryScores[key] =
      answeredQuestions > 0
        ? Math.round(categoryTotals[key] / answeredQuestions)
        : 0;
  }

  const averageScore =
    answeredQuestions > 0
      ? Math.round(evaluatedTotalScoreSum / answeredQuestions)
      : null;

  const overallScore =
    answeredQuestions > 0
      ? Math.round(
          RUBRIC_KEYS.reduce((sum, key) => sum + categoryScores[key], 0) /
            RUBRIC_KEYS.length,
        )
      : 0;

  const sortedCategories = [...RUBRIC_KEYS].sort(
    (a, b) => categoryScores[b] - categoryScores[a],
  );

  const fallbackStrongest =
    answeredQuestions > 0
      ? sortedCategories
          .slice(0, 2)
          .map((key) => `${RUBRIC_LABELS[key]} (${categoryScores[key]}/100)`)
      : [];

  const fallbackWeakest =
    answeredQuestions > 0
      ? [...sortedCategories]
          .reverse()
          .slice(0, 2)
          .map((key) => `${RUBRIC_LABELS[key]} (${categoryScores[key]}/100)`)
      : [];

  const persistedConcepts = cleanList(
    evaluatedTurns.flatMap((t) => [
      ...(t.evaluation?.keyPoints || []),
      ...(t.topic ? [t.topic] : []),
    ]),
    5,
    120,
  );

  if (answeredQuestions === 0) {
    return {
      overallScore: 0,
      averageScore: null,
      totalQuestions,
      answeredQuestions: 0,
      categoryScores,
      strongestAreas: [],
      weakestAreas: [],
      conceptsToImprove: [],
      recommendations: [
        "No questions were answered in this session. Complete at least a few questions in your next mock session to receive tailored feedback.",
      ],
      suggestedTopics: [config.interviewType, config.targetRole].filter(
        Boolean,
      ),
      generatedAt: new Date(),
    };
  }

  const compactSummary = evaluatedTurns
    .map((t, i) => {
      const sc = t.evaluation?.scores?.totalScore ?? 0;
      const gaps = (t.evaluation?.gapsOrErrors || []).join("; ");
      const strengths = (t.evaluation?.strengths || []).join("; ");
      const keyPts = (t.evaluation?.keyPoints || []).join("; ");
      return `Q${i + 1} [${t.topic || "General"}] Score ${sc}/100 | Strengths: ${
        strengths || "None noted"
      } | Gaps: ${gaps || "None noted"} | Key Points: ${keyPts || "None noted"}`;
    })
    .join("\n");

  const prompt = `
You are summarizing a completed mock interview session based strictly on already persisted evaluation data and rubric scores.
Do NOT invent scores or claim performance on unanswered questions.

Session Context:
- Target Role: ${config.targetRole}
- Experience Level: ${config.experienceLevel}
- Interview Type: ${config.interviewType}
- Difficulty: ${config.difficulty}
- Answered Questions: ${answeredQuestions} of ${totalQuestions}
- Overall Score: ${overallScore}/100
- Average Score Across Evaluated Answers: ${averageScore}/100
- Category Averages: ${JSON.stringify(categoryScores)}
- Resume Context Available: ${resumeSnapshot ? "Yes" : "No"}

Persisted Evaluation Summary:
"""
${compactSummary}
"""

Return ONLY valid JSON with:
{
  "strongestAreas": ["up to 4 grounded strengths across evaluated answers"],
  "weakestAreas": ["up to 4 grounded areas needing improvement"],
  "conceptsToImprove": ["up to 5 technical concepts or topics highlighted in gaps or weak areas"],
  "recommendations": ["up to 5 actionable next-step practice recommendations"],
  "suggestedTopics": ["up to 5 specific technical or interview topics to study next"]
}
No markdown fences.
`.trim();

  let aiSummary = {};
  try {
    aiSummary = await callGeminiJson(prompt, 0.3);
  } catch {
    aiSummary = {};
  }

  const conceptsToImprove = cleanList(aiSummary?.conceptsToImprove, 5, 120);
  const suggestedTopics = cleanList(aiSummary?.suggestedTopics, 5, 100);

  return {
    overallScore,
    averageScore,
    totalQuestions,
    answeredQuestions,
    categoryScores,
    strongestAreas: cleanList(aiSummary?.strongestAreas, 4, 180).length
      ? cleanList(aiSummary?.strongestAreas, 4, 180)
      : fallbackStrongest,
    weakestAreas: cleanList(aiSummary?.weakestAreas, 4, 180).length
      ? cleanList(aiSummary?.weakestAreas, 4, 180)
      : fallbackWeakest,
    conceptsToImprove: conceptsToImprove.length
      ? conceptsToImprove
      : persistedConcepts,
    recommendations: cleanList(aiSummary?.recommendations, 5, 240).length
      ? cleanList(aiSummary?.recommendations, 5, 240)
      : [
          "Review the gaps highlighted in lower-scoring questions and practice explaining trade-offs and edge cases concisely.",
        ],
    suggestedTopics: suggestedTopics.length
      ? suggestedTopics
      : [config.targetRole, config.interviewType].filter(Boolean),
    generatedAt: new Date(),
  };
};
