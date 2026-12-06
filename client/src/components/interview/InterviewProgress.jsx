import { CheckCircle2, CircleDot, Circle } from "lucide-react";

export default function InterviewProgress({
  currentIndex = 0,
  totalQuestions = 5,
  turns = [],
}) {
  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const currentStep = Math.min(
    safeTotal,
    Math.max(1, Number(currentIndex) + 1),
  );
  const evaluatedCount = (Array.isArray(turns) ? turns : []).filter((t) =>
    Boolean(t?.evaluation),
  ).length;
  const progressPercent = Math.min(
    100,
    Math.round((evaluatedCount / safeTotal) * 100),
  );

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="text-slate-800 dark:text-slate-200">
          Question {currentStep} of {safeTotal}
        </span>
        <span className="text-indigo-600 dark:text-indigo-400">
          {evaluatedCount} / {safeTotal} Evaluated ({progressPercent}%)
        </span>
      </div>

      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {Array.from({ length: safeTotal }).map((_, idx) => {
          const turn = turns[idx];
          const isEvaluated = Boolean(turn?.evaluation);
          const isCurrent = idx === currentIndex && !isEvaluated;

          return (
            <span
              key={idx}
              title={`Q${idx + 1}: ${
                isEvaluated ? "Evaluated" : isCurrent ? "Current" : "Pending"
              }`}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium ${
                isEvaluated
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : isCurrent
                    ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-300 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-700"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {isEvaluated ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : isCurrent ? (
                <CircleDot className="h-3 w-3" />
              ) : (
                <Circle className="h-3 w-3" />
              )}
              Q{idx + 1}
            </span>
          );
        })}
      </div>
    </div>
  );
}
