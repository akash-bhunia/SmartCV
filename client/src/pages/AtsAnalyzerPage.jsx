import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Play,
  RotateCcw,
  History,
  Gauge,
  ScanSearch,
  KeyRound,
  Stethoscope,
  Sparkles,
  FileSignature,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import atsService from "../services/atsService";
import { fetchResumesThunk } from "../features/resumes/resumeSlice";
import { addToast } from "../features/toast/toastSlice";
import ResumeUploadDropzone, {
  validateResumeFileClient,
} from "../components/ats/ResumeUploadDropzone";
import AtsOverviewTab from "../components/ats/AtsOverviewTab";
import {
  AtsParsingTab,
  AtsKeywordsTab,
} from "../components/ats/AtsParsingAndKeywordsTabs";
import AtsDiagnosticsTab from "../components/ats/AtsDiagnosticsTab";
import AtsRecommendationsTab from "../components/ats/AtsRecommendationsTab";
import AtsHistoryTab from "../components/ats/AtsHistoryTab";
import CoverLetterGenerator from "../components/ai/CoverLetterGenerator";

const MAX_ATS_HISTORY_RECORDS = 5;

const TABS = [
  { id: "overview", label: "Overview", icon: Gauge },
  { id: "parsing", label: "Parsing", icon: ScanSearch },
  { id: "keywords", label: "Keywords", icon: KeyRound },
  { id: "diagnostics", label: "Diagnostics", icon: Stethoscope },
  { id: "recommendations", label: "Recommendations", icon: Sparkles },
  { id: "cover-letter", label: "Cover Letter", icon: FileSignature },
  { id: "history", label: "History", icon: History },
];

export default function AtsAnalyzerPage() {
  const dispatch = useDispatch();

  const resumesState = useSelector((state) => state.resumes);
  const versionsState = useSelector((state) => state.versions);

  const resumes = useMemo(() => {
    if (Array.isArray(resumesState?.list)) return resumesState.list;
    if (Array.isArray(resumesState?.items)) return resumesState.items;
    if (Array.isArray(resumesState?.resumes)) return resumesState.resumes;
    return [];
  }, [resumesState]);

  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [selectedVersionId, setSelectedVersionId] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [textFromUpload, setTextFromUpload] = useState(false);

  const [uploadedMeta, setUploadedMeta] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [simulation, setSimulation] = useState(null);
  const [running, setRunning] = useState(false);
  const [formError, setFormError] = useState("");
  const [lastAppliedBanner, setLastAppliedBanner] = useState("");

  const [busyDecisionId, setBusyDecisionId] = useState(null);
  const [applying, setApplying] = useState(false);

  const [historyItems, setHistoryItems] = useState([]);
  const [historyPagination, setHistoryPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const historyCount = Math.min(
    MAX_ATS_HISTORY_RECORDS,
    historyPagination.total ?? historyItems.length,
  );

  const isHistoryActive = activeTab === "history";
  const isNewAnalysisActive = !simulation && activeTab === "overview";

  useEffect(() => {
    if (!resumesState?.hasFetched && !resumesState?.loading) {
      dispatch(fetchResumesThunk());
    }
  }, [dispatch, resumesState?.hasFetched, resumesState?.loading]);

  const availableVersions = useMemo(() => {
    if (!selectedResumeId || !Array.isArray(versionsState?.items)) return [];
    return versionsState.items.filter(
      (v) => String(v.resume || v.resumeId || "") === String(selectedResumeId),
    );
  }, [versionsState, selectedResumeId]);

  const selectedResume = useMemo(
    () =>
      resumes.find((r) => String(r._id) === String(selectedResumeId)) || null,
    [resumes, selectedResumeId],
  );

  const loadHistory = useCallback(
    async ({ page = 1, resumeId = "" } = {}, isCancelled = () => false) => {
      if (!isCancelled()) {
        setHistoryLoading(true);
        setHistoryError("");
      }

      try {
        const data = await atsService.listSimulations({
          page,
          limit: MAX_ATS_HISTORY_RECORDS,
          resumeId: resumeId || null,
        });

        if (isCancelled()) return;

        setHistoryItems(
          Array.isArray(data?.simulations)
            ? data.simulations.slice(0, MAX_ATS_HISTORY_RECORDS)
            : [],
        );

        if (data?.pagination) {
          setHistoryPagination({
            ...data.pagination,
            total: Math.min(
              MAX_ATS_HISTORY_RECORDS,
              data.pagination.total ?? 0,
            ),
            totalPages: Math.min(1, data.pagination.totalPages ?? 1),
            page: 1,
          });
        }
      } catch (err) {
        if (isCancelled()) return;

        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load simulation history.";

        setHistoryError(msg);
      } finally {
        if (!isCancelled()) {
          setHistoryLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;
    const isCancelled = () => !active;

    void loadHistory({ page: 1 }, isCancelled);

    return () => {
      active = false;
    };
  }, [loadHistory]);

  const handleResumeChange = (nextId) => {
    setSelectedResumeId(nextId);
    setSelectedVersionId("");
    setFormError("");
    setUploadError("");

    if (nextId) {
      // Clear uploaded file state so saved resume and file upload cannot both stay active.
      setUploadedMeta(null);

      if (textFromUpload) {
        setResumeText("");
        setTextFromUpload(false);
      }

      const found = resumes.find((r) => String(r._id) === String(nextId));

      if (found?.targetRole && !targetRole.trim()) {
        setTargetRole(found.targetRole);
      }
    }
  };

  const handleFileSelected = async (file) => {
    setUploadError("");
    setFormError("");

    const clientValidationError = validateResumeFileClient(file);

    if (clientValidationError) {
      setUploadError(clientValidationError);
      return;
    }

    setUploading(true);

    try {
      const extracted = await atsService.extractResumeFile(file);
      const extractedText = String(extracted?.text || "").trim();

      if (!extractedText) {
        throw new Error(
          "No readable text was extracted from the uploaded file.",
        );
      }

      // Clear any previously selected saved resume so only the uploaded file source is active.
      setSelectedResumeId("");
      setSelectedVersionId("");
      setResumeText(extractedText);
      setTextFromUpload(true);

      setUploadedMeta({
        fileName: extracted?.fileName || file.name,
        sizeBytes: extracted?.sizeBytes ?? file.size,
        characterCount: extracted?.characterCount ?? extractedText.length,
      });

      dispatch(
        addToast({
          type: "success",
          message: `Extracted text from ${extracted?.fileName || file.name}. Click "Run ATS Analysis" to score.`,
        }),
      );
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to upload and extract resume file.";

      setUploadError(msg);
      dispatch(addToast({ type: "error", message: msg }));
    } finally {
      setUploading(false);
    }
  };

  const handleClearUpload = () => {
    setUploadedMeta(null);
    setUploadError("");

    if (textFromUpload) {
      setResumeText("");
      setTextFromUpload(false);
    }
  };

  const handleResumeTextChange = (nextText) => {
    setResumeText(nextText);

    if (!nextText.trim()) {
      setTextFromUpload(false);
      setUploadedMeta(null);
    }
  };

  const handleNewAnalysis = () => {
    setSimulation(null);
    setLastAppliedBanner("");
    setFormError("");
    setUploadError("");
    setUploadedMeta(null);
    setResumeText("");
    setTextFromUpload(false);
    setSelectedResumeId("");
    setSelectedVersionId("");
    setActiveTab("overview");
  };

  const handleRunSimulation = async (e) => {
    e.preventDefault();
    setFormError("");
    setLastAppliedBanner("");

    if (uploading) {
      setFormError("Please wait for resume file extraction to finish.");
      return;
    }

    const cleanJd = jobDescription.trim();

    if (cleanJd && cleanJd.length < 20) {
      setFormError(
        "Job description must be at least 20 characters when provided, or left blank for general ATS scoring.",
      );
      return;
    }

    const hasSavedResume = Boolean(selectedResumeId);
    const hasUploadedOrPastedText = Boolean(resumeText.trim());

    if (!hasSavedResume && !hasUploadedOrPastedText) {
      setFormError(
        "Select a saved resume or upload a PDF/DOCX resume to run an ATS simulation.",
      );
      return;
    }

    setRunning(true);

    try {
      const payload = {
        ...(hasSavedResume ? { resumeId: selectedResumeId } : {}),
        ...(hasSavedResume && selectedVersionId
          ? { versionId: selectedVersionId }
          : {}),
        ...(targetRole.trim() ? { targetRole: targetRole.trim() } : {}),
        ...(!hasSavedResume && hasUploadedOrPastedText
          ? { resumeText: resumeText.trim() }
          : {}),
        ...(cleanJd ? { jobDescription: cleanJd } : {}),
      };

      const data = await atsService.simulate(payload);
      const createdSim = data?.simulation || null;

      setSimulation(createdSim);
      setActiveTab("overview");

      dispatch(
        addToast({ type: "success", message: "ATS simulation completed." }),
      );

      await loadHistory({ page: 1 });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to run ATS simulation.";

      setFormError(msg);
      dispatch(addToast({ type: "error", message: msg }));
    } finally {
      setRunning(false);
    }
  };

  const handleOpenHistorySimulation = async (simulationId) => {
    try {
      const loadedSim = await atsService.getSimulationById(simulationId);

      setSimulation(loadedSim);
      setLastAppliedBanner("");

      // Always synchronize the selected source with the opened simulation.
      // Uploaded-file simulations have no linked saved resume.
      setSelectedResumeId(loadedSim?.resume ? String(loadedSim.resume) : "");
      setSelectedVersionId("");
      setUploadedMeta(null);
      setTextFromUpload(false);
      setResumeText("");

      if (loadedSim?.targetRole && loadedSim.targetRole !== "Not specified") {
        setTargetRole(loadedSim.targetRole);
      }

      setActiveTab("overview");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to open saved simulation.";

      dispatch(addToast({ type: "error", message: msg }));
    }
  };

  const handleDecideRecommendation = async (
    recommendationId,
    decision,
    proposedValue,
  ) => {
    if (!simulation?._id) return;

    setBusyDecisionId(recommendationId);

    try {
      const payload = { decision };

      if (proposedValue !== undefined) {
        payload.proposedValue = proposedValue;
      }

      const updatedSim = await atsService.decideRecommendation(
        simulation._id,
        recommendationId,
        payload,
      );

      setSimulation(updatedSim);

      dispatch(
        addToast({
          type: "success",
          message: `Recommendation marked as ${decision}.`,
        }),
      );
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update recommendation.";

      dispatch(addToast({ type: "error", message: msg }));

      // Let the child component know the save failed so it can keep its editor open.
      throw err;
    } finally {
      setBusyDecisionId(null);
    }
  };

  const handleApplyApproved = async () => {
    if (!simulation?._id) return;

    // Only a simulation linked to a saved resume can apply recommendations.
    // Never fall back to the currently selected resume.
    const targetResumeId = simulation.resume;

    if (!targetResumeId) {
      dispatch(
        addToast({
          type: "error",
          message: "No target resume linked to this simulation.",
        }),
      );
      return;
    }

    setApplying(true);

    try {
      const result = await atsService.applyRecommendations(simulation._id, {
        resumeId: String(targetResumeId),
      });

      if (result?.simulation) {
        setSimulation(result.simulation);
      } else {
        const refreshedSim = await atsService.getSimulationById(simulation._id);
        setSimulation(refreshedSim);
      }

      await dispatch(fetchResumesThunk());
      await loadHistory({ page: 1 });

      const versionNote = result?.snapshotVersionCreated
        ? ` Version snapshot created (${result.snapshotVersionCreated}).`
        : "";

      const msg = `Applied ${result?.approvedCount ?? 0} approved recommendation(s) to resume.${versionNote}`;

      setLastAppliedBanner(msg);
      dispatch(addToast({ type: "success", message: msg }));
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to apply approved recommendations.";

      dispatch(addToast({ type: "error", message: msg }));
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/90">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              ATS Analyzer
            </h1>

            <span className="inline-flex items-center rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              {running
                ? "Running simulation"
                : uploading
                  ? "Extracting resume"
                  : simulation
                    ? `Score: ${simulation.overallAtsScore}/100`
                    : "Ready"}
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Deterministic ATS scoring, evidence-grounded diagnostics, and
            version-safe recommendation updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            aria-pressed={isHistoryActive}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none active:scale-[0.98] ${
              isHistoryActive
                ? "border-indigo-500 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-600/20"
                : "border-slate-200/90 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
            }`}
          >
            <History
              className={`h-3.5 w-3.5 ${
                isHistoryActive ? "text-white" : "text-indigo-500"
              }`}
            />
            History ({historyCount})
          </button>

          <button
            type="button"
            onClick={handleNewAnalysis}
            aria-pressed={isNewAnalysisActive}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none active:scale-[0.98] ${
              isNewAnalysisActive
                ? "border-emerald-500/50 bg-emerald-50 text-emerald-700 shadow-2xs dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-slate-200/90 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-700 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Analysis
          </button>
        </div>
      </div>

      {lastAppliedBanner && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5 text-xs font-medium text-emerald-800 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{lastAppliedBanner}</span>
        </div>
      )}

      <form
        onSubmit={handleRunSimulation}
        className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/90"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="ats-saved-resume"
              className="block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
            >
              Saved Resume
            </label>

            <select
              id="ats-saved-resume"
              value={selectedResumeId}
              onChange={(e) => handleResumeChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100"
            >
              <option value="">
                Choose one source: Saved Resume or File Upload
              </option>

              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.title || "Untitled Resume"}{" "}
                  {r.targetRole ? `— ${r.targetRole}` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ats-target-role"
              className="block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
            >
              Target Job Role
            </label>

            <input
              id="ats-target-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. MERN Stack Developer, Backend Engineer"
              className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100"
            />
          </div>

          {availableVersions.length > 0 && (
            <div>
              <label
                htmlFor="ats-resume-version"
                className="block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
              >
                Resume Version (Optional)
              </label>

              <select
                id="ats-resume-version"
                value={selectedVersionId}
                onChange={(e) => setSelectedVersionId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100"
              >
                <option value="">Current Resume State</option>

                {availableVersions.map((ver) => (
                  <option key={ver._id} value={ver._id}>
                    v{ver.versionNumber ?? ""} — {ver.name || "Snapshot"}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <ResumeUploadDropzone
          uploadedMeta={uploadedMeta}
          uploading={uploading}
          uploadError={uploadError}
          onFileSelected={handleFileSelected}
          onClearUpload={handleClearUpload}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label
              htmlFor="ats-job-description"
              className="block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
            >
              Job Description (Optional)
            </label>

            <textarea
              id="ats-job-description"
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste target job description (20+ chars for JD match scoring)..."
              className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="ats-resume-text"
              className="block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
            >
              Extracted / Raw Resume Text (Optional)
            </label>

            <textarea
              id="ats-resume-text"
              rows={4}
              value={resumeText}
              onChange={(e) => handleResumeTextChange(e.target.value)}
              placeholder="Extracted PDF/DOCX text appears here after upload, or paste/edit resume text directly..."
              className="mt-1.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100"
            />
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/90">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {selectedResume
              ? `Source: Saved resume (${selectedResume.title || "Untitled Resume"})`
              : uploadedMeta
                ? `Source: Uploaded file (${uploadedMeta.fileName})`
                : resumeText.trim()
                  ? "Source: Custom/extracted resume text"
                  : "Choose either a saved resume or a PDF/DOCX file to start."}
          </span>

          <button
            type="submit"
            disabled={running || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? "Running ATS Analysis..." : "Run ATS Analysis"}
          </button>
        </div>
      </form>

      <div
        role="tablist"
        aria-label="ATS analysis sections"
        className="saas-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          const badgeCount =
            tab.id === "recommendations"
              ? (simulation?.recommendations || []).length
              : tab.id === "history"
                ? historyCount
                : null;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none active:scale-[0.98] ${
                isActive
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>

              {typeof badgeCount === "number" && badgeCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/90 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === "cover-letter" ? (
        <CoverLetterGenerator
          initialResumeId={selectedResumeId}
          initialTargetRole={targetRole}
          initialJobDescription={jobDescription}
        />
      ) : activeTab === "history" ? (
        <AtsHistoryTab
          simulations={historyItems}
          pagination={historyPagination}
          activeSimulationId={simulation?._id}
          loading={historyLoading}
          error={historyError}
          onSelectSimulation={handleOpenHistorySimulation}
          onPageChange={(nextPage) => loadHistory({ page: nextPage })}
          onRefresh={() => loadHistory({ page: 1 })}
        />
      ) : running ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-10 text-center text-sm text-slate-500 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/80 dark:text-slate-400">
          Evaluating resume structure, skills evidence, keyword alignment, and
          recommendations...
        </div>
      ) : !simulation ? (
        <div className="rounded-2xl border border-dashed border-slate-300/90 bg-white/80 p-10 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            No Active Simulation Loaded
          </h2>

          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Select a saved resume or upload a PDF/DOCX resume above, then click{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              Run ATS Analysis
            </strong>
            , or open a saved run from the{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              History
            </strong>{" "}
            tab.
          </p>
        </div>
      ) : (
        <div>
          {activeTab === "overview" && (
            <AtsOverviewTab simulation={simulation} />
          )}

          {activeTab === "parsing" && <AtsParsingTab simulation={simulation} />}

          {activeTab === "keywords" && (
            <AtsKeywordsTab simulation={simulation} />
          )}

          {activeTab === "diagnostics" && (
            <AtsDiagnosticsTab simulation={simulation} />
          )}

          {activeTab === "recommendations" && (
            <AtsRecommendationsTab
              simulation={simulation}
              selectedResume={selectedResume}
              busyDecisionId={busyDecisionId}
              applying={applying}
              onDecideRecommendation={handleDecideRecommendation}
              onApplyApproved={handleApplyApproved}
            />
          )}
        </div>
      )}
    </div>
  );
}
