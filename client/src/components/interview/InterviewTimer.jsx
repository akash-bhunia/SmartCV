import { Clock } from "lucide-react";

export function formatElapsedTime(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function InterviewTimer({ seconds = 0, isPaused = false }) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums ${
        isPaused
          ? "border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
          : "border-indigo-200/80 bg-indigo-50/70 text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
      }`}
      title="Time spent on current question"
    >
      <Clock className="h-3.5 w-3.5" />
      <span>{formatElapsedTime(seconds)}</span>
    </div>
  );
}
