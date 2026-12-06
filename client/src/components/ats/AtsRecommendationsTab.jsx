import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Pencil,
  ArrowRight,
  Send,
  AlertCircle,
  GitCompare,
  X,
  Sparkles,
  ShieldCheck,
  Clock3,
  AlertTriangle,
  FileCheck2,
  ChevronRight,
  Eye,
} from "lucide-react";
import {
  canApplyRecommendationValue,
  computeProjectedResumePreview,
  formatProposedValue,
  getCurrentResumeFieldValue,
} from "./atsHelpers";

const STATUS_STYLES = {
  approved:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300",
  rejected:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300",
  pending:
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const STATUS_ICONS = {
  approved: CheckCircle2,
  rejected: XCircle,
  pending: Clock3,
};

const cardClass =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30 dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none";

function SummaryCard({ icon: Icon, label, count, tone }) {
  const tones = {
    indigo:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
    emerald:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  };

  return (
    <div
      className={`${cardClass} p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div className="flex items-center justify-between gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
          {count}
        </span>
      </div>
      <p className="mt-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const Icon = STATUS_ICONS[status] || Clock3;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${STATUS_STYLES[status] || STATUS_STYLES.pending}`}
    >
      <Icon className="h-3 w-3" />
      {status || "pending"}
    </span>
  );
}

function EmptyState({ children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-800/30">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
        <Sparkles className="h-5 w-5" />
      </div>
      <p className="mt-3 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
        {children}
      </p>
    </div>
  );
}

export default function AtsRecommendationsTab({
  simulation,
  selectedResume,
  busyDecisionId,
  applying,
  onDecideRecommendation,
  onApplyApproved,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftValue, setDraftValue] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const recommendations = useMemo(
    () =>
      Array.isArray(simulation?.recommendations)
        ? simulation.recommendations
        : [],
    [simulation],
  );

  const approvedRecs = useMemo(
    () => recommendations.filter((r) => r.status === "approved"),
    [recommendations],
  );

  const applicableApprovedRecs = useMemo(
    () => approvedRecs.filter((r) => canApplyRecommendationValue(r)),
    [approvedRecs],
  );

  const alreadyApplied = simulation?.workflowStatus === "applied";

  // Only the resume explicitly linked to this simulation can be updated.
  // A separately selected resume must never enable Apply.
  const hasLinkedResume = Boolean(simulation?.resume);

  const preview = useMemo(
    () => computeProjectedResumePreview(selectedResume, approvedRecs),
    [selectedResume, approvedRecs],
  );

  if (!simulation) return null;

  const rejectedCount = recommendations.filter(
    (r) => r.status === "rejected",
  ).length;

  const pendingCount = recommendations.filter(
    (r) => r.status === "pending",
  ).length;

  const startEditing = (rec) => {
    setEditingId(rec.recommendationId);

    if (Array.isArray(rec.proposedValue)) {
      setDraftValue(rec.proposedValue.join(", "));
    } else {
      setDraftValue(
        typeof rec.proposedValue === "string" ? rec.proposedValue : "",
      );
    }
  };

  const saveProposedEdit = async (rec) => {
    const nextProposed =
      rec.targetField === "skills.technical"
        ? draftValue
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : draftValue.trim();

    try {
      await onDecideRecommendation(
        rec.recommendationId,
        rec.status,
        nextProposed,
      );

      // Close the editor only after the parent confirms a successful save.
      setEditingId(null);
    } catch {
      // The parent already displays the error toast.
      // Keep the editor open so the user does not lose the draft.
    }
  };

  const handleConfirmApply = async () => {
    setConfirmOpen(false);
    await onApplyApproved();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Recommendations Review
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Review AI suggestions, make your decisions and selectively update
            your resume.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          AI Recommendations
        </span>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          icon={Sparkles}
          label="Total Recommendations"
          count={recommendations.length}
          tone="indigo"
        />
        <SummaryCard
          icon={CheckCircle2}
          label="Approved"
          count={approvedRecs.length}
          tone="emerald"
        />
        <SummaryCard
          icon={XCircle}
          label="Rejected"
          count={rejectedCount}
          tone="rose"
        />
        <SummaryCard
          icon={Clock3}
          label="Pending Review"
          count={pendingCount}
          tone="slate"
        />
      </div>

      {/* Apply Panel */}
      <section className={`${cardClass} overflow-hidden`}>
        <div className="p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                  <FileCheck2 className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Apply Approved Changes
                </h3>
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                  {simulation.workflowStatus || "simulated"}
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Only approved proposals with supported resume fields can be
                applied automatically.
              </p>

              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Approved:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {approvedRecs.length}
                  </strong>
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  Directly applicable:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {applicableApprovedRecs.length}
                  </strong>
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={
                alreadyApplied ||
                applying ||
                applicableApprovedRecs.length === 0 ||
                !hasLinkedResume
              }
              onClick={() => setConfirmOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:-translate-y-0.5 hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
            >
              <Send className="h-3.5 w-3.5" />
              {alreadyApplied
                ? "Already Applied"
                : applying
                  ? "Applying..."
                  : `Apply Approved (${applicableApprovedRecs.length})`}
            </button>
          </div>
        </div>

        {alreadyApplied && (
          <div className="border-t border-emerald-200 bg-emerald-50/70 px-5 py-4 dark:border-emerald-500/15 dark:bg-emerald-500/[0.06]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="text-xs leading-5 text-emerald-800 dark:text-emerald-200">
                <strong>Resume updated successfully.</strong> Approved
                recommendations from this simulation have already been applied.
                Duplicate application is locked.
                {simulation.appliedResumeVersionId && (
                  <span className="mt-1 block break-all font-mono text-[10px] opacity-80">
                    Snapshot Version ID: {simulation.appliedResumeVersionId}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {!alreadyApplied && !hasLinkedResume && (
          <div className="border-t border-amber-200 bg-amber-50/70 px-5 py-4 dark:border-amber-500/15 dark:bg-amber-500/[0.06]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-xs leading-5 text-amber-800 dark:text-amber-200">
                Link a saved resume to apply approved summary or technical skill
                proposals directly.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Before / After Preview */}
      {approvedRecs.length > 0 && (
        <section className={`${cardClass} p-5`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <GitCompare className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Before & After Preview
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Preview of approved proposals before applying them.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              {preview.itemDiffs.length} Field Changes
            </span>
          </div>

          {preview.itemDiffs.length > 0 ? (
            <div className="mt-5 space-y-3">
              {preview.itemDiffs.map((diff) => (
                <div
                  key={diff.recommendationId}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <Eye className="h-3.5 w-3.5 text-indigo-500" />
                    <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {diff.title}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/40">
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Before
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-slate-600 dark:text-slate-300">
                        {diff.before}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3 dark:border-emerald-500/20 dark:bg-emerald-500/[0.05]">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          Proposed After
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-slate-800 dark:text-slate-100">
                        {diff.after}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              Approved items currently have no direct auto-applicable field
              payload (`proposedValue` is null or targets a non-automated
              field). They remain recorded as approved without modifying resume
              fields.
            </p>
          )}
        </section>
      )}

      {/* Recommendation List */}
      <section className={`${cardClass} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              All Recommendations
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Approve, reject, reset or edit individual proposals.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {recommendations.length} Total
          </span>
        </div>

        <div className="p-4 sm:p-5">
          {recommendations.length > 0 ? (
            <div className="space-y-4">
              {recommendations.map((rec) => {
                const isBusy =
                  busyDecisionId === rec.recommendationId || alreadyApplied;

                const currentVal = getCurrentResumeFieldValue(
                  selectedResume,
                  rec.targetField,
                );

                const applicable = canApplyRecommendationValue(rec);
                const isEditing = editingId === rec.recommendationId;

                return (
                  <article
                    key={rec.recommendationId}
                    className="rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-700 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {rec.title}
                          </h4>

                          <StatusBadge status={rec.status} />

                          {rec.priority && (
                            <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {rec.priority} priority
                            </span>
                          )}

                          {rec.category && (
                            <span className="rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                              {rec.category}
                            </span>
                          )}
                        </div>

                        <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
                          {rec.action}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2 xl:justify-end">
                        <button
                          type="button"
                          disabled={isBusy || rec.status === "approved"}
                          onClick={() =>
                            onDecideRecommendation(
                              rec.recommendationId,
                              "approved",
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>

                        <button
                          type="button"
                          disabled={isBusy || rec.status === "rejected"}
                          onClick={() =>
                            onDecideRecommendation(
                              rec.recommendationId,
                              "rejected",
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>

                        <button
                          type="button"
                          disabled={isBusy || rec.status === "pending"}
                          onClick={() =>
                            onDecideRecommendation(
                              rec.recommendationId,
                              "pending",
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* Grounding and Target */}
                    <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950/40 md:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Evidence Grounding
                        </p>
                        <p className="mt-1.5 text-xs leading-5 text-slate-700 dark:text-slate-300">
                          {rec.groundedIn || "Grounded in simulation"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Target Field
                        </p>
                        <p className="mt-1.5 break-all font-mono text-xs text-slate-700 dark:text-slate-300">
                          {rec.targetField || "Advisory only"}
                        </p>

                        {!applicable && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400">
                            <AlertTriangle className="h-3 w-3" />
                            Manual review / non-auto-applied
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Proposed Value */}
                    {(currentVal !== null ||
                      rec.proposedValue !== null ||
                      isEditing) && (
                      <div className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                              Proposed Value
                            </h5>
                            <p className="mt-1 text-[10px] text-slate-400">
                              Current resume content and suggested update.
                            </p>
                          </div>

                          {applicable && !alreadyApplied && !isEditing && (
                            <button
                              type="button"
                              onClick={() => startEditing(rec)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit Proposal
                            </button>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="mt-3 space-y-3">
                            <textarea
                              rows={rec.targetField === "summary" ? 4 : 3}
                              value={draftValue}
                              onChange={(e) => setDraftValue(e.target.value)}
                              placeholder={
                                rec.targetField === "skills.technical"
                                  ? "Comma-separated skills, e.g. React, Node.js, MongoDB"
                                  : "Updated summary text..."
                              }
                              className="w-full resize-y rounded-xl border border-slate-300 bg-white p-3 text-xs leading-5 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                            />

                            <div className="flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                              >
                                Cancel
                              </button>

                              <button
                                type="button"
                                onClick={() => saveProposedEdit(rec)}
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                              >
                                Save Proposal
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 space-y-3">
                            {currentVal !== null && (
                              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950/50">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Current Value
                                </p>
                                <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-5 text-slate-600 dark:text-slate-300">
                                  {formatProposedValue(currentVal) || "(Empty)"}
                                </p>
                              </div>
                            )}

                            {currentVal !== null &&
                              rec.proposedValue !== null && (
                                <div className="flex items-center justify-center">
                                  <ArrowRight className="h-4 w-4 rotate-90 text-indigo-400 sm:rotate-0" />
                                </div>
                              )}

                            {rec.proposedValue !== null && (
                              <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/50 p-3 dark:border-emerald-500/15 dark:bg-emerald-500/[0.05]">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                  Proposed Update
                                </p>
                                <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-5 text-slate-800 dark:text-slate-100">
                                  {formatProposedValue(rec.proposedValue)}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState>
              No recommendations were generated for this simulation.
            </EmptyState>
          )}
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="presentation"
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ats-apply-confirm-title"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                  <FileCheck2 className="h-4 w-4" />
                </div>
                <div>
                  <h4
                    id="ats-apply-confirm-title"
                    className="text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    Confirm Resume Update
                  </h4>
                  <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    Review changes before applying.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                aria-label="Close confirmation"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[calc(90vh-150px)] overflow-y-auto p-5">
              <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
                This will apply{" "}
                <strong className="text-slate-900 dark:text-white">
                  {applicableApprovedRecs.length}
                </strong>{" "}
                approved recommendation(s) to{" "}
                <strong className="text-slate-900 dark:text-white">
                  {selectedResume?.title || "the linked resume"}
                </strong>{" "}
                and record a pre-update version snapshot in the backend.
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/[0.06]">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <p className="text-[11px] leading-5 text-amber-800 dark:text-amber-200">
                  Please review the changes carefully before confirming.
                </p>
              </div>

              <div className="mt-4 max-h-60 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                {preview.itemDiffs.map((d) => (
                  <div
                    key={d.recommendationId}
                    className="rounded-lg bg-white p-3 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight className="h-3.5 w-3.5 text-indigo-500" />
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {d.title}
                      </p>
                    </div>

                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Before
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {d.before}
                    </p>

                    <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      After
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-slate-800 dark:text-slate-200">
                      {d.after}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-5 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={applying}
                onClick={handleConfirmApply}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {applying ? "Applying..." : "Confirm & Apply"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
