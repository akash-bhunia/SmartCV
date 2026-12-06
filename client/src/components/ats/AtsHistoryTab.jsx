import React from "react";
import {
  Clock,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileText,
  History,
  Target,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { formatScoreTone } from "./atsHelpers";

const MAX_HISTORY_RECORDS = 5;

export default function AtsHistoryTab({
  simulations = [],
  pagination = { page: 1, totalPages: 1, total: 0 },
  activeSimulationId,
  loading,
  error,
  onSelectSimulation,
  onPageChange,
  onRefresh,
}) {
  const visibleSimulations = simulations.slice(0, MAX_HISTORY_RECORDS);
  const total = Math.min(
    MAX_HISTORY_RECORDS,
    pagination.total ?? simulations.length,
  );
  const currentPage = pagination.page ?? 1;
  const totalPages = pagination.totalPages ?? 1;

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10">
          <RefreshCw className="h-5 w-5 animate-spin text-indigo-600 dark:text-indigo-400" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
          Loading analysis history
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Fetching your saved ATS simulation reports...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center dark:border-rose-500/20 dark:bg-rose-500/5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 dark:bg-rose-500/10">
          <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
          Unable to load history
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-rose-700 dark:text-rose-300">
          {error}
        </p>

        <button
          type="button"
          onClick={onRefresh}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </button>
      </div>
    );
  }

  if (!visibleSimulations.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
          <History className="h-6 w-6 text-slate-400" />
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
          No analysis history yet
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
          Your saved ATS simulation reports will appear here. Run an analysis
          above to create your first report.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* History Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
              <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Saved Reports
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your previous ATS analysis results
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {visibleSimulations.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {total}
            </span>{" "}
            reports
          </span>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Simulation List: Maximum 5 records */}
      <div className="space-y-3">
        {visibleSimulations.map((sim) => {
          const isCurrent = String(sim._id) === String(activeSimulationId);
          const tone = formatScoreTone(sim.overallAtsScore);

          const createdDate = sim.createdAt
            ? new Date(sim.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })
            : "—";

          const score = sim.overallAtsScore ?? 0;

          return (
            <div
              key={sim._id}
              className={`group relative overflow-hidden rounded-2xl border p-4 transition-all duration-200 sm:p-5 ${
                isCurrent
                  ? "border-indigo-300 bg-indigo-50/40 shadow-sm shadow-indigo-100/50 dark:border-indigo-500/40 dark:bg-indigo-500/[0.06] dark:shadow-none"
                  : "border-slate-200/80 bg-white shadow-sm shadow-slate-200/30 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-100/30 dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none dark:hover:border-indigo-500/30"
              }`}
            >
              {isCurrent && (
                <div className="absolute inset-y-0 left-0 w-1 bg-indigo-500" />
              )}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                {/* Report Details */}
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="max-w-full truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {sim.targetRole || "Untitled Role Analysis"}
                    </h4>

                    <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[10px] font-semibold capitalize text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {sim.workflowStatus || "simulated"}
                    </span>

                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[10px] font-semibold text-white">
                        <CheckCircle2 className="h-3 w-3" />
                        Active Report
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {createdDate}
                    </span>

                    {sim.resume && (
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate font-mono text-[11px]">
                          Resume: {String(sim.resume)}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Score and Action */}
                <div className="flex items-center justify-between gap-4 border-t border-slate-200/70 pt-3 sm:justify-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        ATS Score
                      </p>
                      <p
                        className={`mt-0.5 text-2xl font-bold tracking-tight ${tone.text}`}
                      >
                        {score}
                        <span className="ml-0.5 text-xs font-medium text-slate-400">
                          /100
                        </span>
                      </p>
                    </div>

                    <div className="hidden h-10 w-px bg-slate-200 sm:block dark:bg-slate-700" />

                    <div className="text-right sm:min-w-[76px]">
                      <p className="inline-flex items-center justify-end gap-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        <Target className="h-3 w-3" />
                        JD Match
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {sim.hasJobDescription &&
                        typeof sim.jdMatchScore === "number"
                          ? `${sim.jdMatchScore}%`
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectSimulation(sim._id)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all duration-200 hover:bg-indigo-700 active:scale-[0.97]"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span className="hidden xs:inline">Open Report</span>
                    <span className="xs:hidden">Open</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/70">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Page{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {currentPage}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {totalPages}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
