import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  FileText,
  Copy,
  Trash2,
  Pencil,
  Calendar,
  Clock,
  FolderOpen,
  Briefcase,
  ArrowUpRight,
  History,
} from "lucide-react";
import {
  fetchResumesThunk,
  createResumeThunk,
  duplicateResumeThunk,
  deleteResumeThunk,
} from "../features/resumes/resumeSlice";
import { fetchApplicationStatsThunk } from "../features/applications/applicationsSlice";
import { addToast } from "../features/toast/toastSlice";
import { formatDate } from "../utils/dateFormatter";
import CreateResumeModal from "../components/CreateResumeModal";
import ResumeCardSkeleton from "../components/ResumeCardSkeleton";
import VersionHistoryDrawer from "../components/versions/VersionHistoryDrawer";

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    list: resumes,
    loading,
    hasFetched,
    error,
  } = useSelector((state) => state.resumes);

  const trackerStats = useSelector((state) => state.applications?.stats);

  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedHistoryResume, setSelectedHistoryResume] = useState(null);

  useEffect(() => {
    if (!hasFetched && !loading) {
      dispatch(fetchResumesThunk());
    }
  }, [dispatch, hasFetched, loading]);

  useEffect(() => {
    dispatch(fetchApplicationStatsThunk());
  }, [dispatch]);

  const filteredResumes = resumes.filter(
    (resume) =>
      resume.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (resume.targetRole || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase()),
  );

  const handleCreate = async (data) => {
    const result = await dispatch(createResumeThunk(data));

    if (createResumeThunk.fulfilled.match(result)) {
      dispatch(
        addToast({ type: "success", message: "New resume saved to database!" }),
      );
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Failed to create resume",
        }),
      );
    }
  };

  const handleDuplicate = async (id) => {
    const result = await dispatch(duplicateResumeThunk(id));

    if (duplicateResumeThunk.fulfilled.match(result)) {
      dispatch(addToast({ type: "info", message: "Resume duplicated!" }));
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Failed to duplicate",
        }),
      );
    }
  };

  const handleDelete = async (id) => {
    const result = await dispatch(deleteResumeThunk(id));

    if (deleteResumeThunk.fulfilled.match(result)) {
      dispatch(addToast({ type: "error", message: "Resume deleted." }));
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Failed to delete",
        }),
      );
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            My Resumes
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create, customize, and optimize ATS-friendly resumes with AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/job-tracker")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:bg-slate-50 hover:text-indigo-600 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700/90 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/60 dark:hover:bg-slate-800/80 dark:hover:text-indigo-400"
          >
            <Briefcase className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Job Tracker</span>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-300">
              {trackerStats?.total ?? 0}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            New Resume
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-slate-700">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Total Resumes
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {resumes.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-slate-700">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Available Templates
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
            8 Pro Layouts
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-slate-700">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            AI Engine Status
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Ready (Gemini API)
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          aria-label="Search resumes by title or role"
          placeholder="Search resumes by title or role..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-slate-200/90 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 shadow-2xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <ResumeCardSkeleton key={n} />
          ))}
        </div>
      ) : filteredResumes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white/70 px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-200/70 bg-indigo-50 text-indigo-600 dark:border-indigo-900/60 dark:bg-indigo-950/70 dark:text-indigo-400">
            <FolderOpen className="h-6 w-6" />
          </div>

          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No resumes found
          </h3>

          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {searchQuery
              ? "Try clearing your search filter or create a new resume."
              : "Get started by creating your first ATS-optimized resume."}
          </p>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none"
          >
            <Plus className="h-4 w-4" />
            Create Your First Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredResumes.map((resume) => (
            <div
              key={resume._id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-indigo-500/50 dark:hover:shadow-black/30"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/70 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/70 dark:text-indigo-300">
                    <FileText className="h-3 w-3 shrink-0" />
                    <span className="truncate">{resume.template}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedHistoryResume(resume)}
                      title="Version History"
                      aria-label={`Version history for ${resume.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                    >
                      <History className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicate(resume._id)}
                      title="Duplicate Resume"
                      aria-label={`Duplicate ${resume.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <Copy className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(resume._id)}
                      title="Delete Resume"
                      aria-label={`Delete ${resume.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:ring-2 focus:ring-rose-500/25 focus:outline-none dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <h3 className="line-clamp-1 text-base font-semibold text-slate-900 transition group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {resume.title}
                </h3>

                <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                  {resume.targetRole}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800/90">
                <div className="mb-3 flex items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                  <span className="flex items-center gap-1 truncate">
                    <Calendar className="h-3 w-3 shrink-0" />
                    Created {formatDate(resume.createdAt)}
                  </span>

                  <span className="flex items-center gap-1 truncate">
                    <Clock className="h-3 w-3 shrink-0" />
                    Updated {formatDate(resume.updatedAt)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/editor/${resume._id}`)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-600 hover:bg-indigo-600 hover:text-white focus:ring-2 focus:ring-indigo-500/25 focus:outline-none dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-indigo-600 dark:hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Resume
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateResumeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreate}
      />

      <VersionHistoryDrawer
        isOpen={Boolean(selectedHistoryResume)}
        onClose={() => setSelectedHistoryResume(null)}
        resumeId={selectedHistoryResume?._id}
        resumeTitle={selectedHistoryResume?.title}
        onRestored={() => dispatch(fetchResumesThunk())}
      />
    </div>
  );
}
