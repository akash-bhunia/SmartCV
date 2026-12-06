import {
  PlayCircle,
  FileText,
  Trash2,
  Loader2,
  Clock,
  Award,
} from "lucide-react";

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusBadge = (status) => {
  if (status === "in_progress") {
    return {
      label: "In Progress",
      className:
        "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
    };
  }
  if (status === "completed") {
    return {
      label: "Completed",
      className:
        "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60",
    };
  }
  return {
    label: "Ended Early",
    className:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  };
};

export default function InterviewHistory({
  sessions = [],
  loading = false,
  deletingId = null,
  onResumeSession,
  onViewReport,
  onDeleteSession,
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
        <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          Loading mock interview sessions...
        </p>
      </div>
    );
  }

  if (!sessions.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <Clock className="mx-auto h-7 w-7 text-slate-400" />
        <h3 className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-200">
          No Mock Interviews Yet
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Configure a session above to practice with tailored questions and
          rubric evaluations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
          Your Mock Interview Sessions ({sessions.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {sessions.map((item) => {
          const badge = getStatusBadge(item.status);
          const isInProgress = item.status === "in_progress";
          const isDeleting = deletingId === item._id;
          const totalQ = item.questionCount ?? 5;
          const answeredQ = item.answeredQuestionsCount ?? 0;

          return (
            <div
              key={item._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-indigo-200 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                    {item.config?.targetRole || "Mock Interview"}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  {typeof item.overallScore === "number" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 tabular-nums dark:bg-indigo-950/70 dark:text-indigo-300">
                      <Award className="h-3 w-3" />
                      {item.overallScore}/100
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.config?.interviewType} • {item.config?.experienceLevel}{" "}
                  • {item.config?.difficulty} • Answered {answeredQ}/{totalQ}
                  {item.updatedAt
                    ? ` • Updated ${formatDate(item.updatedAt)}`
                    : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {isInProgress ? (
                  <button
                    type="button"
                    onClick={() => onResumeSession(item._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    Resume Session
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onViewReport(item._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Report
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onDeleteSession(item._id)}
                  disabled={isDeleting}
                  title="Delete session"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-rose-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
