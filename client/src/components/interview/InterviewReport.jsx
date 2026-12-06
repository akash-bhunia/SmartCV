import { useState } from "react";
import {
  Trophy,
  TrendingUp,
  AlertTriangle,
  Compass,
  BookMarked,
  RotateCcw,
  ListChecks,
  Award,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Sparkles,
  BookOpen,
  Code2,
  ChevronDown,
  ChevronUp,
  Layers,
} from "lucide-react";

const CATEGORY_METRICS = [
  { key: "technicalAccuracy", label: "Technical Accuracy" },
  { key: "answerRelevance", label: "Answer Relevance" },
  { key: "clarity", label: "Clarity" },
  { key: "completeness", label: "Completeness" },
  { key: "problemSolving", label: "Problem Solving" },
  { key: "communicationQuality", label: "Communication Quality" },
];

const LONG_ANSWER_THRESHOLD = 420;

const normalizeText = (val) => (typeof val === "string" ? val.trim() : "");

const normalizePoints = (list) => {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const cleaned = normalizeText(item);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
};

const formatStatusLabel = (status) => {
  if (!status) return "Completed";
  return String(status)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getScoreBadgeClass = (score = 0) => {
  if (score >= 80) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60";
  }
  if (score >= 55) {
    return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60";
  }
  return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60";
};

function QuestionLearningCard({ turn, index }) {
  const [expandedAnswer, setExpandedAnswer] = useState(false);

  const evaluation = turn?.evaluation;
  if (!evaluation) return null;

  const scores = evaluation.scores || {};
  const totalScore = Math.max(
    0,
    Math.min(100, Number(scores.totalScore ?? 0) || 0),
  );

  const strengths = normalizePoints(evaluation.strengths);
  const gapsOrErrors = normalizePoints(evaluation.gapsOrErrors);
  const suggestions = normalizePoints(evaluation.suggestions);

  const idealAnswerText = normalizeText(evaluation.idealAnswer);
  const sampleImprovedText = normalizeText(evaluation.sampleImprovedAnswer);
  const hasIdealAnswer = Boolean(idealAnswerText);
  const hasLegacySample = Boolean(sampleImprovedText);
  const showSampleSection =
    hasLegacySample &&
    (!hasIdealAnswer ||
      sampleImprovedText.toLowerCase() !== idealAnswerText.toLowerCase());

  const expandableText = idealAnswerText || sampleImprovedText;
  const isLongExpandableText = expandableText.length > LONG_ANSWER_THRESHOLD;

  const keyPoints = normalizePoints(evaluation.keyPoints);
  const practicalExample = normalizeText(evaluation.practicalExample);
  const whyEffective = normalizeText(evaluation.whyEffective);

  const questionNumber =
    typeof turn.questionIndex === "number" ? turn.questionIndex + 1 : index + 1;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 dark:border-slate-800 dark:bg-slate-900/60">
      {/* Question Header & Total Score */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 pb-3.5 dark:border-slate-800">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            <span>Question {questionNumber}</span>
            {turn.topic && <span>• {turn.topic}</span>}
            {turn.isFollowUp && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 normal-case dark:bg-indigo-950/70 dark:text-indigo-300">
                Follow-up
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            {turn.question}
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold tabular-nums sm:text-sm ${getScoreBadgeClass(
            totalScore,
          )}`}
        >
          <Award className="h-4 w-4" />
          <span>{totalScore} / 100</span>
        </div>
      </div>

      {/* Rubric Breakdown */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORY_METRICS.map(({ key, label }) => {
          const val = Math.max(0, Math.min(100, Number(scores[key] ?? 0) || 0));
          return (
            <div
              key={key}
              className="rounded-xl border border-slate-200/70 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-800/60"
            >
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                {val}/100
              </p>
            </div>
          );
        })}
      </div>

      {/* Candidate Submitted Answer */}
      {normalizeText(turn.answer) && (
        <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Your Submitted Answer
          </p>
          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
            {turn.answer}
          </p>
        </div>
      )}

      {/* Strengths, Gaps or Errors, Suggestions */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {strengths.length > 0 && (
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Strengths
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {gapsOrErrors.length > 0 && (
          <div className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-3.5 dark:border-rose-900/50 dark:bg-rose-950/20">
            <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-rose-700 uppercase dark:text-rose-300">
              <AlertCircle className="h-3.5 w-3.5" />
              Gaps or Errors
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {gapsOrErrors.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/40 p-3.5 dark:border-indigo-900/50 dark:bg-indigo-950/20">
            <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-indigo-700 uppercase dark:text-indigo-300">
              <Lightbulb className="h-3.5 w-3.5" />
              Suggestions
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {suggestions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* AI Ideal Answer / Sample Stronger Answer & Coaching Breakdown */}
      {hasIdealAnswer || showSampleSection ? (
        <div className="mt-4 space-y-3 rounded-xl border border-indigo-200/80 bg-white p-4 dark:border-indigo-900/60 dark:bg-slate-900">
          {hasIdealAnswer && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-indigo-800 uppercase dark:text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  AI Ideal Answer
                </h5>

                {isLongExpandableText && (
                  <button
                    type="button"
                    onClick={() => setExpandedAnswer((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/80 bg-indigo-50/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-indigo-950"
                  >
                    {expandedAnswer ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        Show Less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        Read Full Answer
                      </>
                    )}
                  </button>
                )}
              </div>

              <p
                className={`mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-800 sm:text-sm dark:text-slate-200 ${
                  isLongExpandableText && !expandedAnswer ? "line-clamp-4" : ""
                }`}
              >
                {idealAnswerText}
              </p>
            </div>
          )}

          {showSampleSection && (
            <div
              className={
                hasIdealAnswer
                  ? "rounded-lg border border-slate-200/70 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                  : ""
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Sample Stronger Answer
                </h5>

                {!hasIdealAnswer && isLongExpandableText && (
                  <button
                    type="button"
                    onClick={() => setExpandedAnswer((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {expandedAnswer ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        Show Less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        Read Full Answer
                      </>
                    )}
                  </button>
                )}
              </div>

              <p
                className={`mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300 ${
                  !hasIdealAnswer && isLongExpandableText && !expandedAnswer
                    ? "line-clamp-4"
                    : ""
                }`}
              >
                {sampleImprovedText}
              </p>
            </div>
          )}

          {/* Key Points */}
          {keyPoints.length > 0 && (
            <div className="mt-3.5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <h6 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                <ListChecks className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Key Points
              </h6>
              <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {keyPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Practical Example & Why This Answer Is Effective */}
          {(practicalExample || whyEffective) && (
            <div
              className={`mt-3.5 grid grid-cols-1 gap-3 ${
                practicalExample && whyEffective ? "md:grid-cols-2" : ""
              }`}
            >
              {practicalExample && (
                <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                  <h6 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                    <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Practical Example
                  </h6>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {practicalExample}
                  </p>
                </div>
              )}

              {whyEffective && (
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                  <h6 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-800 uppercase dark:text-emerald-300">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Why This Answer Is Effective
                  </h6>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {whyEffective}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-slate-200/70 bg-white p-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Ideal answer is not available for this evaluated question.
        </p>
      )}
    </div>
  );
}

export default function InterviewReport({ session, onStartNew, onBackToList }) {
  const report = session?.report;
  if (!session || !report) return null;

  const turns = Array.isArray(session.turns) ? session.turns : [];
  const evaluatedTurns = turns.filter((t) => Boolean(t?.evaluation));
  const evaluatedCount = evaluatedTurns.length;
  const hasEvaluatedAnswers = evaluatedCount > 0;

  const answeredQuestions =
    typeof report.answeredQuestions === "number"
      ? report.answeredQuestions
      : evaluatedCount;
  const totalQuestions =
    typeof report.totalQuestions === "number"
      ? report.totalQuestions
      : (session.config?.questionCount ?? turns.length);

  const hasOverallScore =
    hasEvaluatedAnswers &&
    report.overallScore !== null &&
    report.overallScore !== undefined &&
    Number.isFinite(Number(report.overallScore));
  const overallScore = hasOverallScore
    ? Math.max(0, Math.min(100, Math.round(Number(report.overallScore))))
    : null;

  // Average score strictly comes from successfully evaluated answers; never 0 when none evaluated.
  const rawAverage = report.averageScore;
  const hasAverageScore =
    hasEvaluatedAnswers &&
    rawAverage !== null &&
    rawAverage !== undefined &&
    Number.isFinite(Number(rawAverage));
  const averageScore = hasAverageScore
    ? Math.max(0, Math.min(100, Math.round(Number(rawAverage))))
    : null;

  const categoryScores = report.categoryScores || {};
  const strongestAreas = hasEvaluatedAnswers
    ? normalizePoints(report.strongestAreas)
    : [];
  const weakestAreas = hasEvaluatedAnswers
    ? normalizePoints(report.weakestAreas)
    : [];
  const conceptsToImprove = hasEvaluatedAnswers
    ? normalizePoints(report.conceptsToImprove)
    : [];
  const recommendations = normalizePoints(report.recommendations);
  const suggestedTopics = normalizePoints(report.suggestedTopics);

  const aggregatedStrengths = normalizePoints(
    evaluatedTurns.flatMap((t) => t.evaluation?.strengths || []),
  );
  const aggregatedAreasToImprove = normalizePoints([
    ...weakestAreas,
    ...evaluatedTurns.flatMap((t) => t.evaluation?.gapsOrErrors || []),
  ]);

  const statusLabel = formatStatusLabel(session.status);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      {/* Header & Overall Interview Summary */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center dark:border-slate-800">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            <Trophy className="h-3.5 w-3.5" />
            Complete Learning Report
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
            {session.config?.targetRole} — {session.config?.interviewType}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {session.config?.experienceLevel} • {session.config?.difficulty} •
            Status: {statusLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/60 px-4 py-3 dark:border-indigo-900/60 dark:bg-indigo-950/40">
            <p className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              Overall Score
            </p>
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
              {hasOverallScore ? (
                <>
                  {overallScore}
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    {" "}
                    / 100
                  </span>
                </>
              ) : (
                <span className="text-base font-bold text-slate-500 dark:text-slate-400">
                  Not available
                </span>
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Average Score
            </p>
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
              {hasAverageScore ? (
                <>
                  {averageScore}
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    {" "}
                    / 100
                  </span>
                </>
              ) : (
                <span className="text-base font-bold text-slate-500 dark:text-slate-400">
                  Not available
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Session Metrics Strip */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Total Questions
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
            {totalQuestions}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Answered & Evaluated
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
            {answeredQuestions} of {totalQuestions}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Interview Status
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {statusLabel}
          </p>
        </div>
      </div>

      {/* Category-Wise Scores */}
      {hasEvaluatedAnswers && (
        <div className="mt-6">
          <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Category-Wise Scores
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_METRICS.map(({ key, label }) => {
              const avg = Math.max(
                0,
                Math.min(100, Number(categoryScores[key] ?? 0) || 0),
              );
              return (
                <div
                  key={key}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">
                      {label}
                    </span>
                    <span className="tabular-nums text-slate-900 dark:text-white">
                      {avg}/100
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${avg}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Performance Analysis: Strongest Areas & Weakest Areas */}
      {(strongestAreas.length > 0 || weakestAreas.length > 0) && (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {strongestAreas.length > 0 && (
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                <TrendingUp className="h-4 w-4" />
                Strongest Areas
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                {strongestAreas.map((area, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {weakestAreas.length > 0 && (
            <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                Weakest Areas
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                {weakestAreas.map((area, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Performance Analysis: Strengths & Areas to Improve */}
      {(aggregatedStrengths.length > 0 ||
        aggregatedAreasToImprove.length > 0) && (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {aggregatedStrengths.length > 0 && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Strengths Demonstrated
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                {aggregatedStrengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {aggregatedAreasToImprove.length > 0 && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-rose-700 uppercase dark:text-rose-300">
                <AlertCircle className="h-4 w-4" />
                Areas to Improve
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                {aggregatedAreasToImprove.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Learning Recommendations, Suggested Topics & Concepts to Improve */}
      {(recommendations.length > 0 ||
        suggestedTopics.length > 0 ||
        conceptsToImprove.length > 0) && (
        <div className="mt-6 space-y-4">
          {recommendations.length > 0 && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                <Compass className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Learning Recommendations
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                {recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {idx + 1}.
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(suggestedTopics.length > 0 || conceptsToImprove.length > 0) && (
            <div
              className={`grid grid-cols-1 gap-4 ${
                suggestedTopics.length > 0 && conceptsToImprove.length > 0
                  ? "md:grid-cols-2"
                  : ""
              }`}
            >
              {suggestedTopics.length > 0 && (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                    <BookMarked className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    Suggested Topics
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {suggestedTopics.map((topic, idx) => (
                      <span
                        key={idx}
                        className="rounded-full border border-indigo-200/80 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {conceptsToImprove.length > 0 && (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                    <Layers className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    Concepts to Improve
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {conceptsToImprove.map((concept, idx) => (
                      <span
                        key={idx}
                        className="rounded-full border border-amber-200/80 bg-white px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-800/70 dark:bg-slate-900 dark:text-amber-300"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Complete Question-Wise Learning Report */}
      {evaluatedTurns.length > 0 && (
        <div className="mt-7 border-t border-slate-100 pt-6 dark:border-slate-800">
          <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Question-Wise Learning Breakdown ({evaluatedTurns.length})
          </h3>
          <div className="mt-4 space-y-4">
            {evaluatedTurns.map((turn, idx) => (
              <QuestionLearningCard
                key={`${turn.questionIndex ?? idx}-${idx}`}
                turn={turn}
                index={idx}
              />
            ))}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-7 flex flex-col items-stretch justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ListChecks className="h-4 w-4" />
          All Sessions
        </button>

        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <RotateCcw className="h-4 w-4" />
          Start Another Mock Interview
        </button>
      </div>
    </div>
  );
}
