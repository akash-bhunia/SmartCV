import { useState, useEffect } from "react";
import {
  MessageSquareQuote,
  Send,
  Loader2,
  GitBranch,
  StopCircle,
} from "lucide-react";
import InterviewTimer from "./InterviewTimer";

const MAX_ANSWER_LENGTH = 6000;

export default function InterviewQuestion({
  turn,
  questionNumber = 1,
  totalQuestions = 5,
  elapsedSeconds = 0,
  submitting = false,
  completing = false,
  onSubmitAnswer,
  onEndEarly,
}) {
  const [answer, setAnswer] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setAnswer("");
    setValidationError("");
  }, [turn?.questionIndex, turn?.question]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting || completing) return;

    const trimmed = answer.trim();
    if (!trimmed) {
      setValidationError("Please write a response before submitting.");
      return;
    }
    if (trimmed.length > MAX_ANSWER_LENGTH) {
      setValidationError(
        `Answer must be ${MAX_ANSWER_LENGTH.toLocaleString()} characters or fewer.`,
      );
      return;
    }

    setValidationError("");
    onSubmitAnswer(trimmed);
  };

  if (!turn) return null;

  const remainingChars = MAX_ANSWER_LENGTH - answer.length;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            Question {questionNumber} of {totalQuestions}
          </span>

          {turn.topic && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {turn.topic}
            </span>
          )}

          {turn.isFollowUp && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              <GitBranch className="h-3 w-3" />
              Follow-Up
            </span>
          )}
        </div>

        <InterviewTimer seconds={elapsedSeconds} isPaused={submitting} />
      </div>

      <div className="mt-5">
        <p className="text-base leading-relaxed font-medium text-slate-900 sm:text-lg dark:text-white">
          {turn.question}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label
              htmlFor="interview-answer-input"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Your Response (Text)
            </label>
            <span
              className={`tabular-nums ${
                remainingChars < 250
                  ? "font-semibold text-amber-600 dark:text-amber-400"
                  : "text-slate-400"
              }`}
            >
              {answer.length.toLocaleString()} /{" "}
              {MAX_ANSWER_LENGTH.toLocaleString()}
            </span>
          </div>

          <textarea
            id="interview-answer-input"
            rows={7}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (validationError) setValidationError("");
            }}
            disabled={submitting || completing}
            placeholder="Structure your answer clearly: explain your approach, key concepts, trade-offs, or concrete examples..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
          />
        </div>

        {validationError && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {validationError}
          </p>
        )}

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onEndEarly}
            disabled={submitting || completing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50/60 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
          >
            {completing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <StopCircle className="h-3.5 w-3.5" />
                End & Generate Report
              </>
            )}
          </button>

          <button
            type="submit"
            disabled={submitting || completing || !answer.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Evaluating Answer...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Answer
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
