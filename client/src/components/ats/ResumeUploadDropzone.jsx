import React, { useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  Trash2,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

export function validateResumeFileClient(file) {
  if (!file) {
    return "Please choose a PDF or DOCX file.";
  }
  const lowerName = String(file.name || "").toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    return "Unsupported file type. Please upload a PDF (.pdf) or Word (.docx) resume.";
  }
  if (typeof file.size === "number" && file.size <= 0) {
    return "The selected file is empty.";
  }
  if (typeof file.size === "number" && file.size > MAX_FILE_BYTES) {
    return "File size exceeds the 5 MB limit.";
  }
  return "";
}

export function formatFileSize(bytes = 0) {
  if (typeof bytes !== "number" || Number.isNaN(bytes) || bytes <= 0) {
    return "0 KB";
  }
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeUploadDropzone({
  uploadedMeta,
  uploading,
  uploadError,
  onFileSelected,
  onClearUpload,
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const openFilePicker = () => {
    if (uploading) return;
    inputRef.current?.click();
  };

  const handleFiles = (fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    void onFileSelected(file);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (uploading) return;
    handleFiles(e.dataTransfer?.files);
  };

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          Upload Resume (PDF or DOCX)
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Max 5 MB • Text extracted on server before analysis
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        disabled={uploading}
        aria-label="Upload PDF or DOCX resume"
        onChange={(e) => handleFiles(e.target.files)}
        style={{
          position: "fixed",
          top: "-9999px",
          left: "-9999px",
          width: "1px",
          height: "1px",
          opacity: 0,
        }}
      />

      <div
        role="button"
        tabIndex={uploading ? -1 : 0}
        aria-disabled={uploading}
        onClick={openFilePicker}
        onKeyDown={(e) => {
          if (uploading) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFilePicker();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mt-2.5 flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition ${
          uploading ? "cursor-not-allowed opacity-75" : "cursor-pointer"
        } ${
          dragActive
            ? "border-indigo-500 bg-indigo-500/10"
            : "border-slate-300 bg-white hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-indigo-500"
        }`}
      >
        {uploading ? (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              Uploading and extracting resume text...
            </p>
          </>
        ) : (
          <>
            <UploadCloud className="h-6 w-6 text-indigo-500" />
            <p className="mt-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
              Drag and drop your PDF or DOCX resume here, or{" "}
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                browse files
              </span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Extracts text only — click “Run ATS Analysis” after extraction to
              score.
            </p>
          </>
        )}
      </div>

      {uploadedMeta && !uploading && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <FileText className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
            <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
              {uploadedMeta.fileName}
            </span>
            <span className="shrink-0 text-slate-500 dark:text-slate-400">
              ({formatFileSize(uploadedMeta.sizeBytes)} •{" "}
              {uploadedMeta.characterCount} chars extracted)
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={openFilePicker}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RefreshCw className="h-3 w-3" />
              Replace
            </button>
            <button
              type="button"
              onClick={onClearUpload}
              className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-white px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-300"
            >
              <Trash2 className="h-3 w-3" />
              Remove
            </button>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
}
