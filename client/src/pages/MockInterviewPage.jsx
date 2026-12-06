import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MessageSquareCode, AlertCircle, Loader2 } from "lucide-react";
import { fetchResumesThunk } from "../features/resumes/resumeSlice";
import {
  createInterviewSessionThunk,
  fetchInterviewSessionsThunk,
  fetchInterviewSessionByIdThunk,
  submitInterviewAnswerThunk,
  completeInterviewSessionThunk,
  deleteInterviewSessionThunk,
  resetActiveInterviewSession,
  clearInterviewErrors,
} from "../features/interview/interviewSlice";
import InterviewSetup from "../components/interview/InterviewSetup";
import InterviewSession from "../components/interview/InterviewSession";
import InterviewHistory from "../components/interview/InterviewHistory";

export default function MockInterviewPage() {
  const dispatch = useDispatch();

  const resumes = useSelector((state) => state.resumes?.list ?? []);
  const resumesLoading = useSelector(
    (state) => state.resumes?.loading ?? false,
  );
  const resumesHasFetched = useSelector(
    (state) => state.resumes?.hasFetched ?? false,
  );

  const {
    sessions,
    currentSession,
    loadingList,
    loadingSession,
    creating,
    submittingAnswer,
    completing,
    deletingId,
    error,
    actionError,
  } = useSelector((state) => state.interview);

  useEffect(() => {
    if (!resumesHasFetched && !resumesLoading) {
      dispatch(fetchResumesThunk());
    }
  }, [dispatch, resumesHasFetched, resumesLoading]);

  useEffect(() => {
    dispatch(fetchInterviewSessionsThunk());
  }, [dispatch]);

  const handleStartInterview = (payload) => {
    dispatch(createInterviewSessionThunk(payload));
  };

  const handleResumeOrOpenSession = (sessionId) => {
    dispatch(clearInterviewErrors());
    dispatch(fetchInterviewSessionByIdThunk(sessionId));
  };

  const handleSubmitAnswer = ({
    sessionId,
    answer,
    timeSpentSeconds,
    submissionId,
  }) => {
    dispatch(
      submitInterviewAnswerThunk({
        sessionId,
        answer,
        timeSpentSeconds,
        submissionId,
      }),
    );
  };

  const handleEndEarly = (sessionId) => {
    dispatch(completeInterviewSessionThunk(sessionId));
  };

  const handleDeleteSession = (sessionId) => {
    dispatch(deleteInterviewSessionThunk(sessionId));
  };

  const handleBackToSetupAndHistory = () => {
    dispatch(resetActiveInterviewSession());
    dispatch(fetchInterviewSessionsThunk());
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/90">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-600/20">
            <MessageSquareCode className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              AI Mock Interview
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              Practice role- and resume-grounded interviews with rubric scoring
              and detailed feedback.
            </p>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {(error || actionError) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{actionError || error}</span>
        </div>
      )}

      {/* Active Session Loading State */}
      {loadingSession && !currentSession ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-10 text-center shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
          <p className="mt-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
            Restoring interview session...
          </p>
        </div>
      ) : currentSession ? (
        <InterviewSession
          session={currentSession}
          submittingAnswer={submittingAnswer}
          completing={completing}
          onSubmitAnswer={handleSubmitAnswer}
          onEndEarly={handleEndEarly}
          onBackToSetup={handleBackToSetupAndHistory}
          onStartNewInterview={handleBackToSetupAndHistory}
        />
      ) : (
        <>
          <InterviewSetup
            resumes={resumes}
            creating={creating}
            onStartInterview={handleStartInterview}
          />

          <InterviewHistory
            sessions={sessions}
            loading={loadingList}
            deletingId={deletingId}
            onResumeSession={handleResumeOrOpenSession}
            onViewReport={handleResumeOrOpenSession}
            onDeleteSession={handleDeleteSession}
          />
        </>
      )}
    </div>
  );
}
