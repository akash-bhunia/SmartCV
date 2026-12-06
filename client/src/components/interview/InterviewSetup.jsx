import { useState, useEffect } from "react";
import {
  Sparkles,
  FileText,
  Briefcase,
  Layers,
  Gauge,
  HelpCircle,
  Loader2,
  Play,
} from "lucide-react";

const EXPERIENCE_LEVELS = ["Fresher", "Intermediate", "Experienced"];

const INTERVIEW_TYPES = [
  "Technical Interview",
  "HR Interview",
  "DSA Interview",
  "Project-Based Interview",
  "Full Mock Interview",
];

const DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"];

const QUESTION_COUNTS = [5, 10, 15];

export default function InterviewSetup({
  resumes = [],
  creating = false,
  onStartInterview,
}) {
  const [resumeId, setResumeId] = useState("");
  const [targetRole, setTargetRole] = useState("Software Developer");
  const [experienceLevel, setExperienceLevel] = useState("Fresher");
  const [interviewType, setInterviewType] = useState("Technical Interview");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(5);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!resumeId) return;
    const matched = resumes.find((r) => r._id === resumeId);
    if (matched?.targetRole) {
      setTargetRole(matched.targetRole);
    }
  }, [resumeId, resumes]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (creating) return;

    const trimmedRole = targetRole.trim();
    if (!trimmedRole) {
      setLocalError("Please enter a target job role.");
      return;
    }

    setLocalError("");
    onStartInterview({
      resumeId: resumeId || null,
      targetRole: trimmedRole,
      experienceLevel,
      interviewType,
      difficulty,
      questionCount: Number(questionCount),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Configure Your Mock Interview
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Attach a saved resume for personalized questions based on your real
            skills and projects, or practice role-based questions directly.
          </p>
        </div>
      </div>

      {localError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
          {localError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Saved Resume Selector */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            <FileText className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Resume Context (Optional)
          </label>
          <select
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
            disabled={creating}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">No resume (Role-based only)</option>
            {resumes.map((resume) => (
              <option key={resume._id} value={resume._id}>
                {resume.title}{" "}
                {resume.targetRole ? `(${resume.targetRole})` : ""}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-400">
            An immutable snapshot of your selected resume is saved when the
            session starts.
          </p>
        </div>

        {/* Target Job Role */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            <Briefcase className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Target Job Role *
          </label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            disabled={creating}
            maxLength={120}
            placeholder="e.g., Full Stack Developer, Backend Engineer"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        {/* Experience Level */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            <Layers className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Experience Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {EXPERIENCE_LEVELS.map((level) => {
              const active = experienceLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={creating}
                  onClick={() => setExperienceLevel(level)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            <Gauge className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Difficulty
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_LEVELS.map((level) => {
              const active = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={creating}
                  onClick={() => setDifficulty(level)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interview Type */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Interview Type
          </label>
          <select
            value={interviewType}
            onChange={(e) => setInterviewType(e.target.value)}
            disabled={creating}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {INTERVIEW_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Question Count */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            <HelpCircle className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Number of Questions
          </label>
          <div className="grid grid-cols-3 gap-2">
            {QUESTION_COUNTS.map((count) => {
              const active = Number(questionCount) === count;
              return (
                <button
                  key={count}
                  type="button"
                  disabled={creating}
                  onClick={() => setQuestionCount(count)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {count} Questions
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-7 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Text-based structured interview with per-answer rubric feedback and a
          final performance report.
        </p>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {creating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Preparing Question 1...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Start Mock Interview
            </>
          )}
        </button>
      </div>
    </form>
  );
}
