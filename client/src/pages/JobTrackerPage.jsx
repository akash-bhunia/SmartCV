import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Columns3,
  Table2,
  Calendar,
  Clock,
  MapPin,
  IndianRupee,
  ExternalLink,
  Pencil,
  Trash2,
  FileText,
  BellRing,
  TrendingUp,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  FolderKanban,
} from "lucide-react";
import {
  APPLICATION_STATUS_LIST,
  fetchApplicationsThunk,
  fetchApplicationStatsThunk,
  createApplicationThunk,
  updateApplicationThunk,
  deleteApplicationThunk,
  setApplicationFilters,
  resetApplicationFilters,
  setViewMode,
} from "../features/applications/applicationsSlice";
import { fetchResumesThunk } from "../features/resumes/resumeSlice";
import { addToast } from "../features/toast/toastSlice";
import { formatDate } from "../utils/dateFormatter";
import ApplicationModal from "../components/ApplicationModal";
import {
  ApplicationKanbanSkeleton,
  ApplicationTableSkeleton,
} from "../components/ApplicationCardSkeleton";

const STATUS_STYLES = {
  Applied: {
    badge:
      "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
  },
  Shortlisted: {
    badge:
      "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
  },
  Interview: {
    badge:
      "bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/60",
    dot: "bg-violet-500",
    bar: "bg-violet-500",
  },
  Rejected: {
    badge:
      "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
  },
  Offered: {
    badge:
      "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
};

const formatInterviewDateTime = (dateValue) => {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getResumeMeta = (resumeField) => {
  if (!resumeField) return null;
  if (typeof resumeField === "object") {
    return {
      id: resumeField._id,
      title: resumeField.title || "Linked Resume",
      targetRole: resumeField.targetRole || "",
    };
  }
  return { id: resumeField, title: "Linked Resume", targetRole: "" };
};

export default function JobTrackerPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items: applications,
    stats,
    filters,
    viewMode,
    loading,
    error,
  } = useSelector((state) => state.applications);

  const {
    list: resumes,
    loading: resumesLoading,
    hasFetched: resumesHasFetched,
  } = useSelector((state) => state.resumes);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [defaultModalStatus, setDefaultModalStatus] = useState("Applied");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    dispatch(fetchApplicationsThunk());
    dispatch(fetchApplicationStatsThunk());
  }, [dispatch]);

  useEffect(() => {
    if (!resumesHasFetched && !resumesLoading) {
      dispatch(fetchResumesThunk());
    }
  }, [dispatch, resumesHasFetched, resumesLoading]);

  const handleFilterChange = (patch) => {
    const nextFilters = { ...filters, ...patch };
    dispatch(setApplicationFilters(patch));
    dispatch(fetchApplicationsThunk(nextFilters));
  };

  const handleResetFilters = () => {
    dispatch(resetApplicationFilters());
    dispatch(
      fetchApplicationsThunk({
        search: "",
        status: "All",
        resumeId: "",
        sortBy: "newest",
      }),
    );
  };

  const openCreateModal = (stage = "Applied") => {
    setEditingApp(null);
    setDefaultModalStatus(stage);
    setModalOpen(true);
  };

  const openEditModal = (app) => {
    setEditingApp(app);
    setDefaultModalStatus(app.status || "Applied");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingApp(null);
  };

  const handleModalSubmit = async (payload) => {
    if (editingApp?._id) {
      const result = await dispatch(
        updateApplicationThunk({ id: editingApp._id, updates: payload }),
      );
      if (updateApplicationThunk.fulfilled.match(result)) {
        dispatch(
          addToast({
            type: "success",
            message: `Updated ${payload.companyName} application.`,
          }),
        );
        closeModal();
      } else {
        dispatch(
          addToast({
            type: "error",
            message: result.payload || "Failed to update application.",
          }),
        );
      }
    } else {
      const result = await dispatch(createApplicationThunk(payload));
      if (createApplicationThunk.fulfilled.match(result)) {
        dispatch(
          addToast({
            type: "success",
            message: `Added ${payload.companyName} to tracker!`,
          }),
        );
        closeModal();
      } else {
        dispatch(
          addToast({
            type: "error",
            message: result.payload || "Failed to create application.",
          }),
        );
      }
    }
  };

  const handleQuickStatusChange = async (app, nextStatus) => {
    if (!app?._id || app.status === nextStatus) return;
    const result = await dispatch(
      updateApplicationThunk({ id: app._id, updates: { status: nextStatus } }),
    );
    if (updateApplicationThunk.fulfilled.match(result)) {
      dispatch(
        addToast({
          type: "info",
          message: `${app.companyName} moved to ${nextStatus}.`,
        }),
      );
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Could not update status.",
        }),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeletingId(deleteTarget._id);
    const result = await dispatch(deleteApplicationThunk(deleteTarget._id));
    setDeletingId(null);

    if (deleteApplicationThunk.fulfilled.match(result)) {
      dispatch(
        addToast({
          type: "error",
          message: `Removed ${deleteTarget.companyName} application.`,
        }),
      );
      setDeleteTarget(null);
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Failed to delete application.",
        }),
      );
    }
  };

  const hasActiveFilters =
    Boolean(filters.search?.trim()) ||
    (filters.status && filters.status !== "All") ||
    Boolean(filters.resumeId) ||
    filters.sortBy !== "newest";

  const totalCount = stats?.total ?? applications.length;
  const activePipelineCount =
    stats?.activePipeline ??
    applications.filter((a) =>
      ["Applied", "Shortlisted", "Interview"].includes(a.status),
    ).length;
  const upcomingInterviews = stats?.upcomingInterviews || [];
  const offerCount = stats?.byStatus?.Offered ?? 0;
  const responseRate =
    totalCount > 0
      ? Math.round(
          (((stats?.byStatus?.Shortlisted ?? 0) +
            (stats?.byStatus?.Interview ?? 0) +
            offerCount) /
            totalCount) *
            100,
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Job Application Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track job applications, link tailored resumes, manage interview
            reminders, and monitor pipeline conversion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
            <button
              type="button"
              onClick={() => dispatch(setViewMode("kanban"))}
              aria-pressed={viewMode === "kanban"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none ${
                viewMode === "kanban"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => dispatch(setViewMode("table"))}
              aria-pressed={viewMode === "table"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none ${
                viewMode === "table"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCreateModal("Applied")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Application</span>
          </button>
        </div>
      </div>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-slate-700">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Total Applications
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {totalCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {offerCount} {offerCount === 1 ? "offer" : "offers"} received
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-slate-700">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Active Pipeline
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
            {activePipelineCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Applied, shortlisted &amp; in interview
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-slate-700">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Upcoming Interviews
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-violet-600 dark:text-violet-400">
            {upcomingInterviews.length}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
            {upcomingInterviews[0]
              ? `Next: ${upcomingInterviews[0].companyName}`
              : "No upcoming interviews scheduled"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-slate-700">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Progression Rate
            </p>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {responseRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Reached shortlist, interview, or offer
          </p>
        </div>
      </div>

      {/* Stage Breakdown & Upcoming Interview Reminders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs lg:col-span-7 dark:border-slate-800/90 dark:bg-slate-900/90">
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Pipeline Distribution
            </h2>
            <span className="text-xs text-slate-400">
              {totalCount} total tracked
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {APPLICATION_STATUS_LIST.map((stage) => {
              const count = stats?.byStatus?.[stage] ?? 0;
              const pct =
                totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              const style = STATUS_STYLES[stage] || STATUS_STYLES.Applied;

              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() =>
                    handleFilterChange({
                      status: filters.status === stage ? "All" : stage,
                    })
                  }
                  className={`rounded-xl border p-3 text-left transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none ${
                    filters.status === stage
                      ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:bg-indigo-950/40"
                      : "border-slate-200/80 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/45 dark:hover:border-slate-700 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {stage}
                    </span>
                    <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  </div>
                  <p className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                    {count}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full ${style.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs lg:col-span-5 dark:border-slate-800/90 dark:bg-slate-900/90">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <BellRing className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <span>Upcoming Interview Reminders</span>
            </h2>
            <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-600 dark:bg-violet-950/60 dark:text-violet-300">
              {upcomingInterviews.length}
            </span>
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="flex h-28 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-center dark:border-slate-800">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                No upcoming interviews on your radar
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Set an interview reminder inside any application card.
              </p>
            </div>
          ) : (
            <div className="saas-scrollbar max-h-36 space-y-2 overflow-y-auto pr-1">
              {upcomingInterviews.map((item) => (
                <div
                  key={item._id}
                  onClick={() => openEditModal(item)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 transition hover:border-violet-200 hover:bg-violet-50/40 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-violet-800/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {item.companyName}{" "}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        • {item.jobTitle}
                      </span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-violet-600 dark:text-violet-400">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>{formatInterviewDateTime(item.interviewDate)}</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-slate-600 shadow-2xs dark:bg-slate-900 dark:text-slate-300">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Search, Filters & Sort Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs md:flex-row md:items-center md:justify-between dark:border-slate-800/90 dark:bg-slate-900/90">
        <div className="relative flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search applications"
            placeholder="Search company, role, location, or notes..."
            value={filters.search}
            onChange={(e) => handleFilterChange({ search: e.target.value })}
            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => handleFilterChange({ status: e.target.value })}
            className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="All">All Stages</option>
            {APPLICATION_STATUS_LIST.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by linked resume"
            value={filters.resumeId}
            onChange={(e) => handleFilterChange({ resumeId: e.target.value })}
            className="max-w-[200px] rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">All Resumes</option>
            {resumes.map((resume) => (
              <option key={resume._id} value={resume._id}>
                {resume.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort applications"
            value={filters.sortBy}
            onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
            className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="newest">Recently Updated</option>
            <option value="oldest">Oldest First</option>
            <option value="applicationDateDesc">Applied: Newest</option>
            <option value="applicationDateAsc">Applied: Oldest</option>
            <option value="interviewDate">Interview Date</option>
            <option value="companyAsc">Company (A–Z)</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => dispatch(fetchApplicationsThunk())}
            className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Content: Loading / Empty / Kanban / Table */}
      {loading ? (
        viewMode === "kanban" ? (
          <ApplicationKanbanSkeleton />
        ) : (
          <ApplicationTableSkeleton />
        )
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/90 bg-white/70 px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-200/70 bg-indigo-50 text-indigo-600 dark:border-indigo-900/60 dark:bg-indigo-950/70 dark:text-indigo-400">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {hasActiveFilters
              ? "No matching job applications"
              : "No job applications tracked yet"}
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {hasActiveFilters
              ? "Try adjusting or resetting your search, stage, or resume filters."
              : "Start logging roles you apply to, attach your tailored resumes, and keep interview reminders in one place."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Clear Filters</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openCreateModal("Applied")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-500 hover:to-violet-500"
            >
              <Plus className="h-4 w-4" />
              <span>Add Your First Application</span>
            </button>
          </div>
        </div>
      ) : viewMode === "kanban" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          {APPLICATION_STATUS_LIST.map((stage) => {
            const stageItems = applications.filter(
              (item) => item.status === stage,
            );
            const style = STATUS_STYLES[stage] || STATUS_STYLES.Applied;

            return (
              <div
                key={stage}
                className="flex min-h-[260px] flex-col rounded-2xl border border-slate-200/90 bg-slate-100/75 p-3 dark:border-slate-800/90 dark:bg-slate-900/55"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                    <h3 className="text-xs font-bold tracking-wide text-slate-800 uppercase dark:text-slate-200">
                      {stage}
                    </h3>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 shadow-2xs dark:bg-slate-800 dark:text-slate-300">
                      {stageItems.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openCreateModal(stage)}
                    title={`Add to ${stage}`}
                    aria-label={`Add application to ${stage}`}
                    className="rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-indigo-600 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 space-y-3">
                  {stageItems.length === 0 ? (
                    <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300/80 px-3 text-center text-xs text-slate-400 dark:border-slate-700/80">
                      No roles in {stage}
                    </div>
                  ) : (
                    stageItems.map((app) => {
                      const linkedResume = getResumeMeta(app.resumeId);
                      return (
                        <div
                          key={app._id}
                          className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition duration-150 hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
                        >
                          <div>
                            <div className="mb-2 flex items-start justify-between gap-2">
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                              >
                                {app.status}
                              </span>

                              <div className="flex items-center gap-0.5">
                                {app.jobLink && (
                                  <a
                                    href={app.jobLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open Job Posting"
                                    className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openEditModal(app)}
                                  title="Edit Application"
                                  aria-label={`Edit ${app.companyName} application`}
                                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(app)}
                                  title="Delete Application"
                                  aria-label={`Delete ${app.companyName} application`}
                                  className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            <h4 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-white">
                              {app.jobTitle}
                            </h4>
                            <p className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                              {app.companyName}
                            </p>

                            <div className="mt-2.5 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                              {app.location && (
                                <p className="flex items-center gap-1.5 truncate">
                                  <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                                  <span className="truncate">
                                    {app.location}
                                  </span>
                                </p>
                              )}
                              {app.salary && (
                                <p className="flex items-center gap-1.5 truncate">
                                  <IndianRupee className="h-3 w-3 shrink-0 text-slate-400" />
                                  <span className="truncate">{app.salary}</span>
                                </p>
                              )}
                              {app.interviewDate && (
                                <p className="flex items-center gap-1.5 font-medium text-violet-600 dark:text-violet-400">
                                  <Clock className="h-3 w-3 shrink-0" />
                                  <span className="truncate">
                                    Interview:{" "}
                                    {formatInterviewDateTime(app.interviewDate)}
                                  </span>
                                </p>
                              )}
                            </div>

                            {linkedResume && (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/editor/${linkedResume.id}`)
                                }
                                title="Open linked resume in Editor"
                                className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-lg bg-indigo-50/90 px-2 py-1 text-[11px] font-medium text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
                              >
                                <FileText className="h-3 w-3 shrink-0" />
                                <span className="truncate">
                                  {linkedResume.title}
                                </span>
                              </button>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                            <span className="flex items-center gap-1 text-[11px] text-slate-400">
                              <Calendar className="h-3 w-3" />
                              {formatDate(app.applicationDate || app.createdAt)}
                            </span>

                            <select
                              aria-label={`Change status for ${app.companyName}`}
                              value={app.status}
                              onChange={(e) =>
                                handleQuickStatusChange(app, e.target.value)
                              }
                              className="rounded-lg border border-slate-200/90 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 outline-none transition focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {APPLICATION_STATUS_LIST.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Company &amp; Role</th>
                  <th className="px-4 py-3.5">Stage</th>
                  <th className="px-4 py-3.5">Location &amp; CTC</th>
                  <th className="px-4 py-3.5">Linked Resume</th>
                  <th className="px-4 py-3.5">Dates</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {applications.map((app) => {
                  const linkedResume = getResumeMeta(app.resumeId);
                  const style =
                    STATUS_STYLES[app.status] || STATUS_STYLES.Applied;

                  return (
                    <tr
                      key={app._id}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {app.companyName}
                          </span>
                          {app.jobLink && (
                            <a
                              href={app.jobLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open Job Posting"
                              className="text-slate-400 transition hover:text-indigo-600 dark:hover:text-indigo-400"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {app.jobTitle}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Stage for ${app.companyName}`}
                          value={app.status}
                          onChange={(e) =>
                            handleQuickStatusChange(app, e.target.value)
                          }
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none ${style.badge}`}
                        >
                          {APPLICATION_STATUS_LIST.map((stage) => (
                            <option
                              key={stage}
                              value={stage}
                              className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                            >
                              {stage}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        <p>{app.location || "—"}</p>
                        {app.salary && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {app.salary}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        {linkedResume ? (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/editor/${linkedResume.id}`)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0" />
                            <span className="max-w-[160px] truncate">
                              {linkedResume.title}
                            </span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                        <p>
                          Applied:{" "}
                          {formatDate(app.applicationDate || app.createdAt)}
                        </p>
                        {app.interviewDate && (
                          <p className="mt-0.5 font-medium text-violet-600 dark:text-violet-400">
                            Interview:{" "}
                            {formatInterviewDateTime(app.interviewDate)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(app)}
                            title="Edit Application"
                            aria-label={`Edit ${app.companyName} application`}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(app)}
                            title="Delete Application"
                            aria-label={`Delete ${app.companyName} application`}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <ApplicationModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
        application={editingApp}
        initialStatus={defaultModalStatus}
      />

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-app-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200/70 bg-rose-50 text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="delete-app-dialog-title"
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  Delete Job Application?
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Remove{" "}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {deleteTarget.companyName} — {deleteTarget.jobTitle}
                  </span>{" "}
                  from your tracker? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{deletingId ? "Deleting..." : "Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
