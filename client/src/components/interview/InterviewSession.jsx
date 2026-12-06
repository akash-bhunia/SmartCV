import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ShieldCheck,
  History,
  FileSpreadsheet,
  RefreshCw,
} from "lucide-react";
import InterviewProgress from "./InterviewProgress";
import InterviewQuestion from "./InterviewQuestion";
import AnswerEvaluation from "./AnswerEvaluation";
import InterviewReport from "./InterviewReport";

const createSubmissionKey = (sessionId, turnIndex) => {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `sub_${sessionId || "sess"}_q${turnIndex}_${randomPart}`;
};

export default function InterviewSession({
  session,
  submittingAnswer = false,
  completing = false,
  onSubmitAnswer,
  onEndEarly,
  onBackToSetup,
  onStartNewInterview,
}) {
  const turns = Array.isArray(session?.turns) ? session.turns : [];
  const activeIndex = Math.min(
    Math.max(0, Number(session?.currentQuestionIndex) || 0),
    Math.max(0, turns.length - 1),
  );
  const currentTurn = turns[activeIndex] || null;
  const hasCurrentTurnEvaluation = Boolean(currentTurn?.evaluation);
  const isActiveSession =
    session?.status === "in_progress" && Boolean(currentTurn);
  const canAnswerCurrentTurn = isActiveSession && !hasCurrentTurnEvaluation;

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const submissionIdRef = useRef("");

  // Sync timer and preserve persisted submissionId if the current turn was already evaluated
  useEffect(() => {
    const priorTime = Number(currentTurn?.timeSpentSeconds) || 0;
    setElapsedSeconds(priorTime);

    const persistedSubmissionId =
      typeof currentTurn?.submissionId === "string"
        ? currentTurn.submissionId.trim()
        : "";

    if (currentTurn?.evaluation && persistedSubmissionId) {
      submissionIdRef.current = persistedSubmissionId;
    } else {
      submissionIdRef.current = createSubmissionKey(session?._id, activeIndex);
    }
  }, [
    session?._id,
    activeIndex,
    currentTurn?.evaluation,
    currentTurn?.submissionId,
  ]);

  // Tick timer only while actively answering an unevaluated in-progress turn
  useEffect(() => {
    if (!canAnswerCurrentTurn || submittingAnswer || completing) return;

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [canAnswerCurrentTurn, submittingAnswer, completing]);

  if (!session) return null;

  const evaluatedTurns = turns.filter((t) => Boolean(t?.evaluation));
  const latestEvaluatedTurn =
    evaluatedTurns.length > 0
      ? evaluatedTurns[evaluatedTurns.length - 1]
      : null;

  const persistedAnswer =
    typeof currentTurn?.answer === "string" ? currentTurn.answer : "";
  const persistedSubmissionId =
    typeof currentTurn?.submissionId === "string"
      ? currentTurn.submissionId.trim()
      : "";
  const canResumeProgression =
    isActiveSession &&
    hasCurrentTurnEvaluation &&
    Boolean(persistedAnswer.trim()) &&
    Boolean(persistedSubmissionId);

  const handleAnswerSubmit = (answerText) => {
    if (submittingAnswer || completing || !canAnswerCurrentTurn) return;

    const submissionId =
      submissionIdRef.current ||
      persistedSubmissionId ||
      createSubmissionKey(session._id, activeIndex);
    submissionIdRef.current = submissionId;

    onSubmitAnswer({
      sessionId: session._id,
      answer: answerText,
      timeSpentSeconds: elapsedSeconds,
      submissionId,
    });
  };

  const handleResumeNextQuestion = () => {
    if (submittingAnswer || completing || !canResumeProgression) return;

    const submissionId = persistedSubmissionId || submissionIdRef.current;
    submissionIdRef.current = submissionId;

    onSubmitAnswer({
      sessionId: session._id,
      answer: persistedAnswer,
      timeSpentSeconds: Number(currentTurn?.timeSpentSeconds) || elapsedSeconds,
      submissionId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Session Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Sessions & Setup
          </button>

          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
              {session.config?.targetRole} — {session.config?.interviewType}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {session.config?.experienceLevel} • {session.config?.difficulty} •{" "}
              <span className="capitalize">
                {String(session.status || "").replace("_", " ")}
              </span>
            </p>
          </div>
        </div>

        {session.resumeSnapshot?.title && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
            title="Interview grounded in an immutable snapshot captured when the session started"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Snapshot: {session.resumeSnapshot.title}
          </span>
        )}
      </div>

      {/* In-Progress Flow */}
      {isActiveSession ? (
        <>
          <InterviewProgress
            currentIndex={activeIndex}
            totalQuestions={session.config?.questionCount || turns.length}
            turns={turns}
          />

          {canAnswerCurrentTurn ? (
            <InterviewQuestion
              turn={currentTurn}
              questionNumber={activeIndex + 1}
              totalQuestions={session.config?.questionCount || turns.length}
              elapsedSeconds={elapsedSeconds}
              submitting={submittingAnswer}
              completing={completing}
              onSubmitAnswer={handleAnswerSubmit}
              onEndEarly={() => onEndEarly(session._id)}
            />
          ) : (
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-5 shadow-2xs dark:border-amber-900/60 dark:bg-amber-950/20">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-amber-700 uppercase dark:text-amber-300">
                    Question {activeIndex + 1} Already Evaluated
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    Your answer for this question is saved. Continue to advance
                    to the next question or end the session early.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {canResumeProgression && (
                    <button
                      type="button"
                      onClick={handleResumeNextQuestion}
                      disabled={submittingAnswer || completing}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${
                          submittingAnswer ? "animate-spin" : ""
                        }`}
                      />
                      {submittingAnswer
                        ? "Continuing..."
                        : "Continue to Next Question"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onEndEarly(session._id)}
                    disabled={submittingAnswer || completing}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    End Interview Early
                  </button>
                </div>
              </div>
            </div>
          )}

          {latestEvaluatedTurn && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                <History className="h-3.5 w-3.5" />
                Latest Answer Evaluation & AI Coach
              </div>
              <AnswerEvaluation
                key={
                  latestEvaluatedTurn.questionIndex ?? evaluatedTurns.length - 1
                }
                turn={latestEvaluatedTurn}
              />
            </div>
          )}
        </>
      ) : (
        /* Completed or Ended-Early View */
        <div className="space-y-6">
          {session.report ? (
            <InterviewReport
              session={session}
              onStartNew={onStartNewInterview}
              onBackToList={onBackToSetup}
            />
          ) : (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <FileSpreadsheet className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Session Ended
                </p>
                <button
                  type="button"
                  onClick={onStartNewInterview}
                  className="mt-4 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Start New Mock Interview
                </button>
              </div>

              {evaluatedTurns.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold tracking-wide text-slate-700 uppercase dark:text-slate-300">
                    Evaluated Answers ({evaluatedTurns.length})
                  </h3>
                  {evaluatedTurns.map((t, idx) => (
                    <AnswerEvaluation key={t.questionIndex ?? idx} turn={t} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
