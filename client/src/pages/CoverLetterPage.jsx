import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FileSignature } from "lucide-react";
import { fetchResumesThunk } from "../features/resumes/resumeSlice";
import CoverLetterGenerator from "../components/ai/CoverLetterGenerator";

export default function CoverLetterPage() {
  const dispatch = useDispatch();

  const {
    list: resumes,
    loading: resumesLoading,
    hasFetched: resumesHasFetched,
  } = useSelector((state) => state.resumes);

  useEffect(() => {
    if (!resumesHasFetched && !resumesLoading) {
      dispatch(fetchResumesThunk());
    }
  }, [dispatch, resumesHasFetched, resumesLoading]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/90">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Cover Letter Studio
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <FileSignature className="h-3.5 w-3.5" />
              Grounded AI Drafting
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
            Create, refine, and edit cover letters tailored to your target role
            without inventing facts beyond your resume.
          </p>
        </div>

        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {resumes.length} {resumes.length === 1 ? "resume" : "resumes"}{" "}
          available
        </div>
      </div>

      <CoverLetterGenerator />
    </div>
  );
}
