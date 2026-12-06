import { useState } from "react";
import {
  Award,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  BookOpen,
  Sparkles,
  ListChecks,
  Code2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const RUBRIC_ITEMS = [
  { key: "technicalAccuracy", label: "Technical Accuracy" },
  { key: "answerRelevance", label: "Answer Relevance" },
  { key: "clarity", label: "Clarity" },
  { key: "completeness", label: "Completeness" },
  { key: "problemSolving", label: "Problem Solving" },
  { key: "communicationQuality", label: "Communication Quality" },
];

const LONG_TEXT_THRESHOLD = 420;

const getScoreBadgeClass = (score = 0) => {
  if (score >= 80) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60";
  }
  if (score >= 55) {
    return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60";
  }
  return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60";
};

const getBarClass = (score = 0) => {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 55) return "bg-amber-500";
  return "bg-rose-500";
};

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

export default function AnswerEvaluation({ turn }) {
  const [idealExpanded, setIdealExpanded] = useState(false);

  const evaluation = turn?.evaluation;
  if (!turn || !evaluation) return null;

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
  const hasDistinctSampleImproved =
    Boolean(sampleImprovedText) &&
    (!hasIdealAnswer ||
      sampleImprovedText.toLowerCase() !== idealAnswerText.toLowerCase());

  const keyPoints = normalizePoints(evaluation.keyPoints);
  const practicalExample = normalizeText(evaluation.practicalExample);
  const whyEffective = normalizeText(evaluation.whyEffective);

  const isLongIdealAnswer = idealAnswerText.length > LONG_TEXT_THRESHOLD;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Evaluation — Question {Number(turn.questionIndex) + 1}
            {turn.topic ? ` • ${turn.topic}` : ""}
          </p>
          <p className="mt-1 line-clamp-2 text-sm font-medium text-slate-800 dark:text-slate-200">
            {turn.question}
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-bold tabular-nums ${getScoreBadgeClass(
            totalScore,
          )}`}
        >
          <Award className="h-4 w-4" />
          <span>{totalScore} / 100</span>
        </div>
      </div>

      {/* 6 Rubric Metrics */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RUBRIC_ITEMS.map(({ key, label }) => {
          const val = Math.max(0, Math.min(100, Number(scores[key] ?? 0) || 0));
          return (
            <div
              key={key}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">
                  {label}
                </span>
                <span className="tabular-nums text-slate-900 dark:text-white">
                  {val}/100
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all ${getBarClass(val)}`}
                  style={{ width: `${val}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Candidate Submitted Answer */}
      {turn.answer && (
        <div className="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Submitted Answer
          </p>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {turn.answer}
          </p>
        </div>
      )}

      {/* Strengths, Gaps, Suggestions */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Strengths
          </h4>
          {strengths.length ? (
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No specific strengths recorded.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
          <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-rose-700 uppercase dark:text-rose-300">
            <AlertCircle className="h-4 w-4" />
            Gaps & Errors
          </h4>
          {gapsOrErrors.length ? (
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {gapsOrErrors.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No major gaps identified.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
          <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-indigo-700 uppercase dark:text-indigo-300">
            <Lightbulb className="h-4 w-4" />
            Suggestions
          </h4>
          {suggestions.length ? (
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {suggestions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No additional suggestions.
            </p>
          )}
        </div>
      </div>

      {/* AI Ideal Answer & Coaching Breakdown */}
      {hasIdealAnswer && (
        <div className="mt-5 rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4 sm:p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-indigo-800 uppercase dark:text-indigo-300">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              AI Ideal Answer
            </h4>

            {isLongIdealAnswer && (
              <button
                type="button"
                onClick={() => setIdealExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/80 bg-white px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-slate-800"
              >
                {idealExpanded ? (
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
            className={`mt-2.5 whitespace-pre-line text-xs leading-relaxed text-slate-800 sm:text-sm dark:text-slate-200 ${
              isLongIdealAnswer && !idealExpanded ? "line-clamp-4" : ""
            }`}
          >
            {idealAnswerText}
          </p>

          {/* Key Points */}
          {keyPoints.length > 0 && (
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
              <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                <ListChecks className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Key Points
              </h5>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {keyPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Practical Example & Why This Answer Is Effective */}
          {(practicalExample || whyEffective) && (
            <div
              className={`mt-4 grid grid-cols-1 gap-3.5 ${
                practicalExample && whyEffective ? "md:grid-cols-2" : ""
              }`}
            >
              {practicalExample && (
                <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                  <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                    <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Practical Example
                  </h5>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {practicalExample}
                  </p>
                </div>
              )}

              {whyEffective && (
                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                  <h5 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-800 uppercase dark:text-emerald-300">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Why This Answer Is Effective
                  </h5>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {whyEffective}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Sample Stronger Answer (used for legacy records or when distinct from idealAnswer) */}
      {hasDistinctSampleImproved && (
        <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-700 uppercase dark:text-slate-200">
            <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Sample Stronger Answer
          </h4>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
            {sampleImprovedText}
          </p>
        </div>
      )}
    </div>
  );
}
