import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FileText,
  Sparkles,
  RefreshCw,
  Wand2,
  Minimize2,
  Feather,
  Copy,
  Check,
  Download,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Info,
} from "lucide-react";
import {
  generateCoverLetterThunk,
  setCompanyName,
  setJobTitle,
  setJobDescription,
  setResumeSourceMode,
  setSelectedResumeId,
  setPastedResumeText,
  setAdditionalContext,
  setTone,
  setLength,
  setLetterText,
  clearCoverLetterError,
  resetCoverLetterDraft,
} from "../../features/coverLetter/coverLetterSlice";
import { addToast } from "../../features/toast/toastSlice";
import atsService from "../../services/atsService";
import { exportCoverLetterToPdf } from "../../utils/coverLetterPdf";
import ResumeUploadDropzone, {
  validateResumeFileClient,
} from "../ats/ResumeUploadDropzone";

const TONE_OPTIONS = [
  { value: "professional", label: "Professional" },
  { value: "concise", label: "Concise" },
  { value: "enthusiastic", label: "Enthusiastic" },
  { value: "technical", label: "Technical" },
];

const LENGTH_OPTIONS = [
  { value: "short", label: "Short" },
  { value: "standard", label: "Standard" },
  { value: "detailed", label: "Detailed" },
];

export default function CoverLetterGenerator({
  initialResumeId = "",
  initialResumeSnapshot = null,
  initialTargetRole = "",
  initialJobDescription = "",
}) {
  const dispatch = useDispatch();
  const resumesState = useSelector((state) => state.resumes);
  const coverLetterState = useSelector((state) => state.coverLetter);

  const resumes = useMemo(() => {
    if (Array.isArray(resumesState?.items)) return resumesState.items;
    if (Array.isArray(resumesState?.list)) return resumesState.list;
    if (Array.isArray(resumesState?.resumes)) return resumesState.resumes;
    return [];
  }, [resumesState]);

  const [instruction, setInstruction] = useState("");
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [uploadedMeta, setUploadedMeta] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const {
    companyName,
    jobTitle,
    jobDescription,
    resumeSourceMode,
    selectedResumeId,
    pastedResumeText,
    additionalContext,
    tone,
    length,
    letterText,
    grounding,
    loading,
    error,
  } = coverLetterState;

  useEffect(() => {
    if (initialResumeId && !selectedResumeId) {
      dispatch(setSelectedResumeId(initialResumeId));
    }
  }, [initialResumeId, selectedResumeId, dispatch]);

  useEffect(() => {
    if (!selectedResumeId && resumes.length > 0) {
      const defaultId =
        initialResumeId || resumes[0]._id || resumes[0].id || "";
      if (defaultId) {
        dispatch(setSelectedResumeId(String(defaultId)));
      }
    }
  }, [selectedResumeId, resumes, initialResumeId, dispatch]);

  useEffect(() => {
    if (initialTargetRole && !jobTitle) {
      dispatch(setJobTitle(initialTargetRole));
    }
  }, [initialTargetRole, jobTitle, dispatch]);

  useEffect(() => {
    if (initialJobDescription && !jobDescription) {
      dispatch(setJobDescription(initialJobDescription));
    }
  }, [initialJobDescription, jobDescription, dispatch]);

  const activeResume = useMemo(() => {
    if (!selectedResumeId) return null;
    return (
      resumes.find(
        (item) => String(item._id || item.id) === String(selectedResumeId),
      ) || null
    );
  }, [resumes, selectedResumeId]);

  const handleFileSelected = async (file) => {
    setUploadError("");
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

      dispatch(setPastedResumeText(extractedText));
      setUploadedMeta({
        fileName: extracted?.fileName || file.name,
        sizeBytes: extracted?.sizeBytes ?? file.size,
        characterCount: extracted?.characterCount ?? extractedText.length,
      });

      dispatch(
        addToast({
          type: "success",
          message: `Extracted resume text from ${extracted?.fileName || file.name}.`,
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
    dispatch(setPastedResumeText(""));
  };

  const buildPayload = (actionType = "generate") => {
    const isPastedOrUploadMode =
      resumeSourceMode === "pasted" || resumeSourceMode === "upload";
    const resolvedResumeId =
      !isPastedOrUploadMode && selectedResumeId
        ? String(selectedResumeId)
        : undefined;
    const resolvedResumeText = isPastedOrUploadMode
      ? pastedResumeText
      : !resolvedResumeId
        ? pastedResumeText
        : undefined;
    const resolvedSnapshot =
      !isPastedOrUploadMode && initialResumeSnapshot && !resolvedResumeId
        ? initialResumeSnapshot
        : undefined;

    const seed =
      actionType === "generate" || actionType === "regenerate"
        ? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        : undefined;

    return {
      companyName,
      jobTitle,
      jobDescription,
      resumeId: resolvedResumeId,
      resumeText: resolvedResumeText,
      resumeSnapshot: resolvedSnapshot,
      additionalContext,
      existingLetter: actionType === "generate" ? "" : letterText,
      instruction,
      tone,
      length,
      action: actionType,
      variationSeed: seed,
    };
  };

  const handleRunAction = async (actionType = "generate") => {
    if (loading || uploading) return;

    const trimmedCompany = companyName.trim();
    const trimmedRole = jobTitle.trim();
    const trimmedJd = jobDescription.trim();

    if (!trimmedCompany) {
      dispatch(
        addToast({
          type: "error",
          message: "Please enter the target company name.",
        }),
      );
      return;
    }

    if (!trimmedRole) {
      dispatch(
        addToast({
          type: "error",
          message: "Please enter the target job title.",
        }),
      );
      return;
    }

    if (trimmedJd.length < 20) {
      dispatch(
        addToast({
          type: "error",
          message: "Please paste a job description of at least 20 characters.",
        }),
      );
      return;
    }

    const hasSavedResume =
      resumeSourceMode === "saved" &&
      Boolean(selectedResumeId || initialResumeSnapshot);
    const hasResumeText = Boolean(pastedResumeText.trim());

    if (!hasSavedResume && !hasResumeText) {
      dispatch(
        addToast({
          type: "error",
          message:
            "Select a saved resume, upload a PDF/DOCX file, or paste resume text before generating.",
        }),
      );
      return;
    }

    if (
      (actionType === "improve" ||
        actionType === "shorten" ||
        actionType === "simplify") &&
      !letterText.trim()
    ) {
      dispatch(
        addToast({
          type: "error",
          message: "Generate or enter a cover letter draft first.",
        }),
      );
      return;
    }

    const actionResult = await dispatch(
      generateCoverLetterThunk(buildPayload(actionType)),
    );

    if (generateCoverLetterThunk.fulfilled.match(actionResult)) {
      dispatch(
        addToast({
          type: "success",
          message:
            actionType === "generate"
              ? "Cover letter generated from your resume and job description."
              : `Cover letter updated (${actionType}).`,
        }),
      );
    } else {
      dispatch(
        addToast({
          type: "error",
          message:
            actionResult.payload ||
            actionResult.error?.message ||
            "Could not generate cover letter.",
        }),
      );
    }
  };

  const handleCopy = async () => {
    if (!letterText.trim()) return;
    try {
      await navigator.clipboard.writeText(letterText);
      setCopied(true);
      dispatch(
        addToast({
          type: "success",
          message: "Cover letter copied to clipboard.",
        }),
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      dispatch(
        addToast({
          type: "error",
          message: "Unable to copy cover letter.",
        }),
      );
    }
  };

  const handleExportPdf = () => {
    if (!letterText.trim() || exportingPdf) return;
    setExportingPdf(true);
    try {
      const savedName = exportCoverLetterToPdf({
        letterText,
        companyName,
        jobTitle,
        fileName: "Akash-Bhunia-Cover-Letter.pdf",
      });
      dispatch(
        addToast({
          type: "success",
          message: `Exported ${savedName}.`,
        }),
      );
    } catch (err) {
      dispatch(
        addToast({
          type: "error",
          message: err?.message || "Unable to export cover letter as PDF.",
        }),
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const usedSkills = grounding?.usedSkills || [];
  const usedProjectsOrExperience = grounding?.usedProjectsOrExperience || [];
  const jdGapsNotInResume = grounding?.jdGapsNotInResume || [];
  const hasGroundingInfo =
    usedSkills.length > 0 ||
    usedProjectsOrExperience.length > 0 ||
    jdGapsNotInResume.length > 0;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Cover Letter Generator
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Generate a tailored, editable cover letter grounded strictly in
              your resume and the target job description.
            </p>
          </div>
          {letterText && (
            <button
              type="button"
              onClick={() => {
                dispatch(resetCoverLetterDraft());
                dispatch(clearCoverLetterError());
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Draft
            </button>
          )}
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="flex-1">{error}</div>
            <button
              type="button"
              onClick={() => dispatch(clearCoverLetterError())}
              className="text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Company *
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => dispatch(setCompanyName(e.target.value))}
              placeholder="e.g., Razorpay, Stripe, Atlassian"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Job Title *
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => dispatch(setJobTitle(e.target.value))}
              placeholder="e.g., Full Stack Software Engineer"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Resume Grounding Source
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => dispatch(setResumeSourceMode("saved"))}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  resumeSourceMode === "saved"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                Saved Resume
              </button>
              <button
                type="button"
                onClick={() => dispatch(setResumeSourceMode("upload"))}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  resumeSourceMode === "upload"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                Upload PDF/DOCX
              </button>
              <button
                type="button"
                onClick={() => dispatch(setResumeSourceMode("pasted"))}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  resumeSourceMode === "pasted"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                Paste Resume Text
              </button>
            </div>
          </div>

          {resumeSourceMode === "saved" ? (
            <div className="mt-3">
              {resumes.length > 0 ? (
                <select
                  value={selectedResumeId}
                  onChange={(e) =>
                    dispatch(setSelectedResumeId(e.target.value))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {resumes.map((item) => {
                    const id = String(item._id || item.id);
                    const label =
                      item.title ||
                      item.targetRole ||
                      item.personalInfo?.fullName ||
                      "Untitled Resume";
                    return (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              ) : resumesState?.loading ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Loading saved resumes...
                </p>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {resumesState?.error
                    ? "Unable to load saved resumes right now. Switch to “Upload PDF/DOCX” or “Paste Resume Text” to provide your resume."
                    : "No saved resumes found. Switch to “Upload PDF/DOCX” or “Paste Resume Text” to provide your resume."}
                </p>
              )}
              {activeResume && (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Using saved resume:{" "}
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {activeResume.title ||
                      activeResume.targetRole ||
                      "Selected Resume"}
                  </span>
                </p>
              )}
            </div>
          ) : resumeSourceMode === "upload" ? (
            <div className="mt-3 space-y-3">
              <ResumeUploadDropzone
                uploadedMeta={uploadedMeta}
                uploading={uploading}
                uploadError={uploadError}
                onFileSelected={handleFileSelected}
                onClearUpload={handleClearUpload}
              />
              {pastedResumeText.trim() && (
                <textarea
                  rows={3}
                  value={pastedResumeText}
                  onChange={(e) =>
                    dispatch(setPastedResumeText(e.target.value))
                  }
                  placeholder="Extracted resume text..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              )}
            </div>
          ) : (
            <div className="mt-3">
              <textarea
                rows={4}
                value={pastedResumeText}
                onChange={(e) => dispatch(setPastedResumeText(e.target.value))}
                placeholder="Paste your resume summary, skills, projects, experience, and education..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          )}
        </div>

        <div className="mt-5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Job Description * (min. 20 characters)
          </label>
          <textarea
            rows={5}
            value={jobDescription}
            onChange={(e) => dispatch(setJobDescription(e.target.value))}
            placeholder="Paste the job description, responsibilities, and required skills..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="mt-4">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Optional Factual Notes (optional)
          </label>
          <input
            type="text"
            value={additionalContext}
            onChange={(e) => dispatch(setAdditionalContext(e.target.value))}
            placeholder="Add factual context not in your resume (e.g., specific project or availability)..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Tone
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {TONE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => dispatch(setTone(opt.value))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    tone === opt.value
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Length
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {LENGTH_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => dispatch(setLength(opt.value))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    length === opt.value
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            disabled={loading || uploading}
            onClick={() => handleRunAction("generate")}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {uploading
              ? "Extracting..."
              : loading
                ? "Working..."
                : "Generate Cover Letter"}
          </button>

          {letterText && (
            <>
              <button
                type="button"
                disabled={loading || uploading}
                onClick={() => handleRunAction("regenerate")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                disabled={loading || uploading}
                onClick={() => handleRunAction("improve")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Improve
              </button>
              <button
                type="button"
                disabled={loading || uploading}
                onClick={() => handleRunAction("shorten")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Shorten
              </button>
              <button
                type="button"
                disabled={loading || uploading}
                onClick={() => handleRunAction("simplify")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Feather className="h-3.5 w-3.5" />
                Simplify
              </button>
            </>
          )}
        </div>

        {letterText && (
          <div className="mt-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Refinement Instruction for Regenerate / Improve / Shorten /
              Simplify (optional)
            </label>
            <input
              type="text"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="e.g., Emphasize my React and Node.js project, keep opening direct..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Editable Cover Letter Draft
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Edit any paragraph directly before copying, exporting to PDF, or
              pasting into your application.
            </p>
          </div>
          {letterText.trim() && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Letter
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={exportingPdf}
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                {exportingPdf ? "Exporting..." : "Export PDF"}
              </button>
            </div>
          )}
        </div>

        <textarea
          rows={14}
          value={letterText}
          onChange={(e) => dispatch(setLetterText(e.target.value))}
          placeholder="Your generated cover letter will appear here. You can also type or edit your draft directly."
          className="mt-4 w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      {hasGroundingInfo && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Grounding Transparency
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Shows resume evidence referenced in the draft versus job description
            items without evidence in your provided resume.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Resume Skills Used
              </div>
              {usedSkills.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {usedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-800"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No specific skill tags matched.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-indigo-200/80 bg-indigo-50/50 p-3.5 dark:border-indigo-900/50 dark:bg-indigo-950/20">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Projects &amp; Experience Referenced
              </div>
              {usedProjectsOrExperience.length > 0 ? (
                <ul className="mt-2.5 space-y-1 text-xs text-indigo-900 dark:text-indigo-200">
                  {usedProjectsOrExperience.map((item) => (
                    <li key={item} className="truncate">
                      - {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No specific project or role labels listed.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/20">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <Info className="h-4 w-4 shrink-0" />
                JD Items Not in Resume
              </div>
              {jdGapsNotInResume.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {jdGapsNotInResume.map((gap) => (
                    <span
                      key={gap}
                      className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:ring-amber-800"
                    >
                      {gap}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No ungrounded JD requirements flagged.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
