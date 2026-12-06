import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  History,
  X,
  BookmarkPlus,
  GitCompare,
  RotateCcw,
  Check,
  AlertTriangle,
  Clock,
  FileText,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Eye,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  Printer,
} from "lucide-react";
import {
  fetchResumeVersionsThunk,
  createNamedVersionThunk,
  renameResumeVersionThunk,
  deleteResumeVersionThunk,
  compareResumeVersionsThunk,
  restoreResumeVersionThunk,
  clearVersionComparison,
  clearVersionError,
} from "../../features/versions/versionSlice";
import { resumeService } from "../../services/resumeService";
import { addToast } from "../../features/toast/toastSlice";
import { formatDate } from "../../utils/dateFormatter";
import ResumeDocument from "../preview/ResumeDocument";

const PRESET_VERSION_LABELS = [
  "Original Resume",
  "Saved Copy - Software Developer",
  "Saved Copy - Frontend Role",
  "Saved Copy - Updated Projects",
  "Saved Copy - AI Tailored",
];

const SECTION_LABELS = {
  personalInfo: "Personal Info",
  summary: "Summary",
  skills: "Skills",
  workExperience: "Work Experience",
  projects: "Projects",
  education: "Education",
  certifications: "Certifications",
  achievements: "Achievements",
  languages: "Languages",
  customSections: "Custom Sections",
  metadataAndLinks: "Metadata & Links",
};

const SOURCE_BADGES = {
  initial: {
    label: "Original Resume",
    classes:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  manual: {
    label: "Saved Copy",
    classes:
      "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300",
  },
  auto: {
    label: "Previous Update",
    classes:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  pre_restore: {
    label: "Before Restore",
    classes:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300",
  },
};

const STATUS_BADGES = {
  added:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300",
  removed: "bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300",
  modified:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300",
  unchanged:
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

const PREVIEW_ZOOM_LEVELS = [0.65, 0.8, 1];

const INPUT_CLASS_NAME =
  "rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:placeholder-slate-400 dark:focus:border-indigo-500 dark:focus:bg-slate-800";

const isProtectedVersion = (version) =>
  Boolean(version?.isProtected || version?.source === "initial");

const renderObjectItemSummary = (item) => {
  if (!item || typeof item !== "object") return String(item ?? "");
  if (item.company || item.role) {
    return [
      item.role,
      item.company,
      item.startDate &&
        `${item.startDate}${item.current ? " - Present" : item.endDate ? ` - ${item.endDate}` : ""}`,
    ]
      .filter(Boolean)
      .join(" · ");
  }
  if (item.name) {
    return [
      item.name,
      Array.isArray(item.techStack) && item.techStack.join(", "),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  if (item.institution || item.degree) {
    return [item.degree, item.field, item.institution]
      .filter(Boolean)
      .join(" · ");
  }
  if (item.title || item.issuer) {
    return [item.title, item.issuer, item.date].filter(Boolean).join(" · ");
  }
  if (item.language) {
    return `${item.language} (${item.proficiency || "Fluent"})`;
  }
  return JSON.stringify(item);
};

function SectionDiffCard({ sectionKey, diff }) {
  const label = SECTION_LABELS[sectionKey] || sectionKey;
  const status = diff?.status || "unchanged";
  const badgeStyle = STATUS_BADGES[status] || STATUS_BADGES.unchanged;

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          {label}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${badgeStyle}`}
        >
          {status}
        </span>
      </div>

      {status === "unchanged" && (
        <p className="mt-1.5 text-[11px] text-slate-400">
          No changes between selected versions.
        </p>
      )}

      {diff?.changes && Object.keys(diff.changes).length > 0 && (
        <div className="mt-2.5 space-y-2 text-xs">
          {Object.entries(diff.changes).map(([field, pair]) => (
            <div
              key={field}
              className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800/60"
            >
              <div className="font-medium text-slate-600 dark:text-slate-300">
                {field}
              </div>
              <div className="mt-1 break-words text-rose-600 line-through dark:text-rose-400">
                {Array.isArray(pair.before)
                  ? pair.before.join(" → ") || "(empty)"
                  : String(pair.before ?? "(empty)")}
              </div>
              <div className="mt-0.5 break-words text-emerald-700 dark:text-emerald-400">
                {Array.isArray(pair.after)
                  ? pair.after.join(" → ") || "(empty)"
                  : String(pair.after ?? "(empty)")}
              </div>
            </div>
          ))}
        </div>
      )}

      {sectionKey === "summary" && status === "modified" && (
        <div className="mt-2.5 space-y-1.5 text-xs">
          <div className="rounded-lg bg-rose-50/70 p-2 text-rose-700 line-through dark:bg-rose-950/30 dark:text-rose-300">
            {diff.before || "(empty)"}
          </div>
          <div className="rounded-lg bg-emerald-50/70 p-2 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
            {diff.after || "(empty)"}
          </div>
        </div>
      )}

      {diff?.groups && (
        <div className="mt-2.5 space-y-2 text-xs">
          {Object.entries(diff.groups).map(([groupName, gDiff]) => {
            const hasGroupDelta =
              (gDiff.added?.length || 0) > 0 ||
              (gDiff.removed?.length || 0) > 0;
            if (!hasGroupDelta) return null;
            return (
              <div
                key={groupName}
                className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800/60"
              >
                <div className="font-medium text-slate-700 capitalize dark:text-slate-200">
                  {groupName}
                </div>
                {gDiff.added?.length > 0 && (
                  <p className="mt-1 text-emerald-700 dark:text-emerald-400">
                    + {gDiff.added.join(", ")}
                  </p>
                )}
                {gDiff.removed?.length > 0 && (
                  <p className="mt-0.5 text-rose-600 dark:text-rose-400">
                    - {gDiff.removed.join(", ")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {Array.isArray(diff?.added) && diff.added.length > 0 && (
        <div className="mt-2 space-y-1 text-xs">
          {diff.added.map((entry, idx) => (
            <div
              key={`add-${idx}`}
              className="rounded-md bg-emerald-50/80 px-2 py-1 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              + {renderObjectItemSummary(entry)}
            </div>
          ))}
        </div>
      )}

      {Array.isArray(diff?.removed) && diff.removed.length > 0 && (
        <div className="mt-2 space-y-1 text-xs">
          {diff.removed.map((entry, idx) => (
            <div
              key={`rem-${idx}`}
              className="rounded-md bg-rose-50/80 px-2 py-1 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            >
              - {renderObjectItemSummary(entry)}
            </div>
          ))}
        </div>
      )}

      {Array.isArray(diff?.modified) && diff.modified.length > 0 && (
        <div className="mt-2 space-y-1.5 text-xs">
          {diff.modified.map((pair, idx) => (
            <div
              key={`mod-${idx}`}
              className="rounded-md bg-amber-50/70 px-2 py-1.5 dark:bg-amber-950/30"
            >
              <div className="text-rose-700 line-through dark:text-rose-400">
                {renderObjectItemSummary(pair.before)}
              </div>
              <div className="mt-0.5 font-medium text-emerald-800 dark:text-emerald-300">
                {renderObjectItemSummary(pair.after)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function VersionHistoryDrawer({
  isOpen,
  onClose,
  resumeId,
  resumeTitle = "",
  onRestored,
}) {
  const dispatch = useDispatch();
  const {
    items: versions = [],
    latestVersionId,
    pagination,
    comparison,
    loading,
    savingNamed,
    renamingId,
    deletingId,
    comparing,
    restoring,
    error,
    comparisonError,
  } = useSelector((state) => state.versions);

  const [activeTab, setActiveTab] = useState("history");
  const [namedTitle, setNamedTitle] = useState("");
  const [namedNotes, setNamedNotes] = useState("");
  const [fromVersionId, setFromVersionId] = useState("");
  const [toVersionId, setToVersionId] = useState("");
  const [pendingRestoreVersion, setPendingRestoreVersion] = useState(null);
  const [pendingDeleteVersion, setPendingDeleteVersion] = useState(null);
  const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);

  const [editingVersionId, setEditingVersionId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const [previewVersion, setPreviewVersion] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewZoomIdx, setPreviewZoomIdx] = useState(1);

  useEffect(() => {
    if (isOpen && resumeId) {
      dispatch(clearVersionError());
      dispatch(fetchResumeVersionsThunk({ resumeId, page: 1, limit: 20 }));
    }
  }, [isOpen, resumeId, dispatch]);

  useEffect(() => {
    if (versions.length >= 2) {
      setToVersionId((prev) => prev || versions[0]._id);
      setFromVersionId(
        (prev) => prev || versions[1]._id || versions[versions.length - 1]._id,
      );
    } else if (versions.length === 1) {
      setToVersionId(versions[0]._id);
      setFromVersionId("");
    }
  }, [versions]);

  if (!isOpen) return null;

  const handleSaveNamedVersion = async (e) => {
    e.preventDefault();
    const trimmedName = namedTitle.trim();
    if (!trimmedName) {
      dispatch(
        addToast({ type: "error", message: "Please enter a version name." }),
      );
      return;
    }

    const result = await dispatch(
      createNamedVersionThunk({
        resumeId,
        name: trimmedName,
        notes: namedNotes.trim(),
      }),
    );

    if (createNamedVersionThunk.fulfilled.match(result)) {
      setNamedTitle("");
      setNamedNotes("");
      dispatch(
        addToast({
          type: "success",
          message: `Saved copy "${result.payload?.name || trimmedName}"`,
        }),
      );
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Could not save named version",
        }),
      );
    }
  };

  const startEditingVersion = (ver) => {
    if (isProtectedVersion(ver)) return;
    setEditingVersionId(ver._id);
    setEditName(ver.name || "");
    setEditNotes(ver.notes || "");
  };

  const cancelEditingVersion = () => {
    setEditingVersionId(null);
    setEditName("");
    setEditNotes("");
  };

  const handleSaveRename = async (versionId) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      dispatch(
        addToast({ type: "error", message: "Version name cannot be empty." }),
      );
      return;
    }

    const result = await dispatch(
      renameResumeVersionThunk({
        resumeId,
        versionId,
        name: trimmed,
        notes: editNotes.trim(),
      }),
    );

    if (renameResumeVersionThunk.fulfilled.match(result)) {
      cancelEditingVersion();
      dispatch(
        addToast({ type: "success", message: "Version renamed successfully." }),
      );
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Could not rename version",
        }),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteVersion || isSubmittingDelete || Boolean(deletingId)) {
      return;
    }

    const target = pendingDeleteVersion;
    setIsSubmittingDelete(true);

    try {
      const result = await dispatch(
        deleteResumeVersionThunk({
          resumeId,
          versionId: target._id,
        }),
      );

      if (deleteResumeVersionThunk.fulfilled.match(result)) {
        setPendingDeleteVersion(null);
        if (previewVersion?._id === target._id) {
          setPreviewVersion(null);
        }
        dispatch(
          addToast({
            type: "info",
            message: `Deleted v${target.versionNumber} (${target.name})`,
          }),
        );
      } else {
        dispatch(
          addToast({
            type: "error",
            message: result.payload || "Could not delete version",
          }),
        );
      }
    } finally {
      setIsSubmittingDelete(false);
    }
  };

  const handleOpenReadOnlyPreview = async (ver) => {
    setLoadingPreview(true);
    setPreviewZoomIdx(1);
    setPreviewVersion(ver);

    try {
      const fullVersion = ver.snapshot
        ? ver
        : await resumeService.getResumeVersionById(resumeId, ver._id);
      setPreviewVersion(fullVersion);
    } catch (err) {
      dispatch(
        addToast({
          type: "error",
          message: err?.message || "Failed to load read-only preview",
        }),
      );
    } finally {
      setLoadingPreview(false);
    }
  };

  const handlePrintPreview = () => {
    const sheetEl = document.getElementById("version-readonly-preview-sheet");

    if (!sheetEl) {
      window.print();
      return;
    }

    const previousTitle = document.title;
    const safeTitle =
      `${resumeTitle || "Resume"}_v${previewVersion?.versionNumber || ""}`
        .trim()
        .replace(/[\\/:*?"<>|]+/g, "_");

    const existingPrintRoot = document.getElementById("smartcv-print-root");
    if (existingPrintRoot) existingPrintRoot.remove();

    const printRoot = document.createElement("div");
    printRoot.id = "smartcv-print-root";

    const cloned = sheetEl.cloneNode(true);
    cloned.id = "smartcv-print-sheet";

    cloned.style.transform = "none";
    cloned.style.display = "block";
    cloned.style.width = "100%";
    cloned.style.maxWidth = "100%";
    cloned.style.minHeight = "0";
    cloned.style.margin = "0";
    cloned.style.padding = "0";
    cloned.style.boxShadow = "none";
    cloned.style.border = "none";
    cloned.style.background = "#ffffff";

    const clonedResume = cloned.querySelector("#resume-a4-preview");

    if (clonedResume) {
      clonedResume.style.transform = "none";
      clonedResume.style.width = "100%";
      clonedResume.style.maxWidth = "100%";
      clonedResume.style.minHeight = "0";
      clonedResume.style.height = "auto";
      clonedResume.style.margin = "0";
      clonedResume.style.boxShadow = "none";
      clonedResume.style.border = "none";
      clonedResume.style.background = "#ffffff";
    }

    printRoot.appendChild(cloned);
    document.body.appendChild(printRoot);
    document.body.classList.add("smartcv-printing");

    let cleaned = false;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;

      document.title = previousTitle;
      document.body.classList.remove("smartcv-printing");

      const node = document.getElementById("smartcv-print-root");
      if (node) node.remove();

      window.removeEventListener("afterprint", cleanup);
    };

    window.addEventListener("afterprint", cleanup);
    document.title = safeTitle;

    requestAnimationFrame(() => {
      window.print();
      setTimeout(cleanup, 1500);
    });
  };

  const handleRunComparison = async (e) => {
    e?.preventDefault();
    if (!fromVersionId || !toVersionId || fromVersionId === toVersionId) {
      dispatch(
        addToast({
          type: "error",
          message: "Select two distinct versions to compare.",
        }),
      );
      return;
    }

    await dispatch(
      compareResumeVersionsThunk({
        resumeId,
        fromId: fromVersionId,
        toId: toVersionId,
      }),
    );
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestoreVersion) return;
    const target = pendingRestoreVersion;
    const result = await dispatch(
      restoreResumeVersionThunk({
        resumeId,
        versionId: target._id,
      }),
    );

    if (restoreResumeVersionThunk.fulfilled.match(result)) {
      setPendingRestoreVersion(null);
      setPreviewVersion(null);
      dispatch(
        addToast({
          type: "success",
          message: `Restored v${target.versionNumber} (${target.name})`,
        }),
      );
      if (typeof onRestored === "function") {
        onRestored(result.payload);
      }
      onClose();
    } else {
      dispatch(
        addToast({
          type: "error",
          message: result.payload || "Failed to restore version",
        }),
      );
    }
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > (pagination?.totalPages || 1)) return;
    dispatch(
      fetchResumeVersionsThunk({
        resumeId,
        page: nextPage,
        limit: pagination?.limit || 20,
      }),
    );
  };

  const previewScale = PREVIEW_ZOOM_LEVELS[previewZoomIdx];
  const previewSnapshot = previewVersion?.snapshot
    ? {
        ...previewVersion.snapshot,
        title: previewVersion.snapshot.title || resumeTitle || "Resume",
      }
    : null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[1px]">
      <div className="relative flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-slate-50 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Version History & Comparison
              </h2>
              <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                {resumeTitle || "Resume"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              dispatch(clearVersionComparison());
              onClose();
            }}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close version history"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-200 bg-white px-5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "history"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Timeline ({pagination?.total ?? versions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("compare")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "compare"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Compare Versions
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </div>
          )}

          {activeTab === "history" ? (
            <>
              <form
                onSubmit={handleSaveNamedVersion}
                className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    <BookmarkPlus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    Save Named Copy
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Kept permanently (never auto-pruned)
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PRESET_VERSION_LABELS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNamedTitle(preset)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={namedTitle}
                    onChange={(e) => setNamedTitle(e.target.value)}
                    placeholder="Saved copy name (e.g. Backend Role)"
                    maxLength={120}
                    className={INPUT_CLASS_NAME}
                  />
                  <input
                    type="text"
                    value={namedNotes}
                    onChange={(e) => setNamedNotes(e.target.value)}
                    placeholder="Optional notes..."
                    maxLength={500}
                    className={INPUT_CLASS_NAME}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingNamed}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {savingNamed ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Save Named Copy
                  </button>
                </div>
              </form>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                </div>
              ) : versions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    No saved versions yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Meaningful edits and saved copies will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {versions.map((ver) => {
                    const isLatest = ver._id === latestVersionId;
                    const protectedItem = isProtectedVersion(ver);
                    const isEditingThis = editingVersionId === ver._id;
                    const srcBadge = SOURCE_BADGES[ver.source] || {
                      label: ver.source,
                      classes:
                        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                    };

                    return (
                      <div
                        key={ver._id}
                        className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40"
                      >
                        {isEditingThis ? (
                          <div className="space-y-2.5">
                            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              Rename v{ver.versionNumber}
                            </div>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              maxLength={120}
                              className={`w-full ${INPUT_CLASS_NAME}`}
                              placeholder="Version name"
                            />
                            <input
                              type="text"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              maxLength={500}
                              className={`w-full ${INPUT_CLASS_NAME}`}
                              placeholder="Optional notes"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={cancelEditingVersion}
                                disabled={renamingId === ver._id}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveRename(ver._id)}
                                disabled={renamingId === ver._id}
                                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                              >
                                {renamingId === ver._id && (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                )}
                                Save Name
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                                  v{ver.versionNumber}
                                </span>
                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {ver.name}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${srcBadge.classes}`}
                                >
                                  {srcBadge.label}
                                </span>
                                {protectedItem && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                    Protected
                                  </span>
                                )}
                                {isLatest && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                                    <Check className="h-3 w-3" />
                                    Latest Snapshot
                                  </span>
                                )}
                              </div>

                              {ver.notes && (
                                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                                  {ver.notes}
                                </p>
                              )}

                              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                                <Clock className="h-3 w-3" />
                                {formatDate(ver.createdAt)}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                              <button
                                type="button"
                                onClick={() => handleOpenReadOnlyPreview(ver)}
                                title="Full Page Read-Only Preview"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                <Eye className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                                Preview
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (versions.length > 1) {
                                    const other = versions.find(
                                      (item) => item._id !== ver._id,
                                    );
                                    setFromVersionId(other?._id || ver._id);
                                    setToVersionId(ver._id);
                                  }
                                  setActiveTab("compare");
                                }}
                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                              >
                                Compare
                              </button>

                              {!protectedItem && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => startEditingVersion(ver)}
                                    title="Rename Version"
                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteVersion(ver)}
                                    disabled={
                                      deletingId === ver._id ||
                                      isSubmittingDelete
                                    }
                                    title="Delete Version"
                                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/50"
                                  >
                                    {deletingId === ver._id ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <Trash2 className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </>
                              )}

                              <button
                                type="button"
                                onClick={() => setPendingRestoreVersion(ver)}
                                disabled={restoring}
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-600 hover:text-white disabled:opacity-50 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-600 dark:hover:text-white"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Restore
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {pagination && pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between pt-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePageChange(pagination.page - 1)}
                          disabled={pagination.page <= 1}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          Prev
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePageChange(pagination.page + 1)}
                          disabled={pagination.page >= pagination.totalPages}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
                        >
                          Next
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <form
                onSubmit={handleRunComparison}
                className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Base Version
                    </label>
                    <select
                      value={fromVersionId}
                      onChange={(e) => setFromVersionId(e.target.value)}
                      className={`w-full ${INPUT_CLASS_NAME}`}
                    >
                      <option value="">Select base version</option>
                      {versions.map((v) => (
                        <option key={v._id} value={v._id}>
                          v{v.versionNumber} — {v.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Target Version
                    </label>
                    <select
                      value={toVersionId}
                      onChange={(e) => setToVersionId(e.target.value)}
                      className={`w-full ${INPUT_CLASS_NAME}`}
                    >
                      <option value="">Select target version</option>
                      {versions.map((v) => (
                        <option key={v._id} value={v._id}>
                          v{v.versionNumber} — {v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={comparing || versions.length < 2}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {comparing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <GitCompare className="h-3.5 w-3.5" />
                    )}
                    Compare Selected
                  </button>
                </div>
              </form>

              {comparisonError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                  {comparisonError}
                </div>
              )}

              {comparison && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/60 px-4 py-2.5 text-xs text-indigo-900 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-200">
                    Comparing{" "}
                    <span className="font-bold">
                      v{comparison.from?.versionNumber} ({comparison.from?.name}
                      )
                    </span>{" "}
                    →{" "}
                    <span className="font-bold">
                      v{comparison.to?.versionNumber} ({comparison.to?.name})
                    </span>{" "}
                    ·{" "}
                    <span>
                      {comparison.changedSections?.length || 0} section(s)
                      changed
                    </span>
                  </div>

                  {comparison.sections &&
                    Object.entries(comparison.sections).map(
                      ([secKey, secDiff]) => (
                        <SectionDiffCard
                          key={secKey}
                          sectionKey={secKey}
                          diff={secDiff}
                        />
                      ),
                    )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Full Page Read-Only Preview Modal */}
        {previewVersion && (
          <div className="fixed inset-0 z-60 flex flex-col bg-slate-950/75 backdrop-blur-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-5 py-3.5 text-white">
              <div className="flex items-center gap-3">
                <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-xs font-bold">
                  v{previewVersion.versionNumber}
                </span>
                <div>
                  <h3 className="text-sm font-bold">
                    {previewVersion.name} — Read-Only Preview
                  </h3>
                  <p className="text-xs text-slate-400">
                    {SOURCE_BADGES[previewVersion.source]?.label ||
                      previewVersion.source}{" "}
                    · {formatDate(previewVersion.createdAt)} · Editing disabled
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewZoomIdx((i) => Math.max(0, i - 1))}
                  disabled={previewZoomIdx === 0}
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-12 text-center text-xs font-semibold text-slate-200">
                  {Math.round(previewScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewZoomIdx((i) =>
                      Math.min(PREVIEW_ZOOM_LEVELS.length - 1, i + 1),
                    )
                  }
                  disabled={previewZoomIdx === PREVIEW_ZOOM_LEVELS.length - 1}
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handlePrintPreview}
                  disabled={!previewSnapshot || loadingPreview}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / PDF
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPendingRestoreVersion(previewVersion);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore This Version
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewVersion(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  aria-label="Close read-only preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6 sm:p-8">
              {loadingPreview && !previewSnapshot ? (
                <div className="flex h-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                </div>
              ) : (
                <div
                  id="version-readonly-preview-sheet"
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: "top center",
                  }}
                  className="flex justify-center transition-transform duration-150"
                >
                  <ResumeDocument resume={previewSnapshot} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {pendingDeleteVersion && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Delete Version v{pendingDeleteVersion.versionNumber}?
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    This will permanently remove{" "}
                    <span className="font-semibold">
                      {pendingDeleteVersion.name}
                    </span>{" "}
                    from version history. This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDeleteVersion(null)}
                  disabled={Boolean(deletingId) || isSubmittingDelete}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={Boolean(deletingId) || isSubmittingDelete}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {(Boolean(deletingId) || isSubmittingDelete) && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Delete Version
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Safe Restore Confirmation Modal */}
        {pendingRestoreVersion && (
          <div className="fixed inset-0 z-70 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Restore Version v{pendingRestoreVersion.versionNumber}?
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    This will replace your current resume content with{" "}
                    <span className="font-semibold">
                      {pendingRestoreVersion.name}
                    </span>
                    . Your current resume state will be saved as a{" "}
                    <span className="font-semibold">Before Restore</span>{" "}
                    recovery snapshot first (up to 10 kept).
                  </p>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingRestoreVersion(null)}
                  disabled={restoring}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRestore}
                  disabled={restoring}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {restoring ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" />
                  )}
                  Confirm Restore
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
