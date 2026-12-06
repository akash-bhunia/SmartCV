import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Eye, ZoomIn, ZoomOut, Download } from "lucide-react";
import { setResumeMeta } from "../../features/editor/editorSlice";
import { TEMPLATE_LIST } from "./templates/sharedHelpers";
import ResumeDocument from "./ResumeDocument";

const ZOOM_LEVELS = [0.7, 0.85, 1];

export default function LivePreviewPane() {
  const dispatch = useDispatch();
  const resume = useSelector((state) => state.editor.currentResume);
  const [zoomIndex, setZoomIndex] = useState(1);

  const scale = ZOOM_LEVELS[zoomIndex];

  const handleZoomIn = () => {
    setZoomIndex((prev) => Math.min(prev + 1, ZOOM_LEVELS.length - 1));
  };

  const handleZoomOut = () => {
    setZoomIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleDownloadPdf = () => {
    const previewEl = document.getElementById("resume-a4-preview");
    if (!previewEl) {
      window.print();
      return;
    }

    const previousTitle = document.title;
    const rawName =
      resume?.title?.trim() ||
      resume?.personalInfo?.fullName?.trim() ||
      "SmartCV_Resume";
    const safeFileName = rawName.replace(/[\\/:*?"<>|]+/g, "_");

    const existingPrintRoot = document.getElementById("smartcv-print-root");
    if (existingPrintRoot) {
      existingPrintRoot.remove();
    }

    const printRoot = document.createElement("div");
    printRoot.id = "smartcv-print-root";

    const clonedPreview = previewEl.cloneNode(true);
    clonedPreview.id = "smartcv-print-sheet";
    clonedPreview.style.transform = "none";
    clonedPreview.style.width = "100%";
    clonedPreview.style.maxWidth = "100%";
    clonedPreview.style.minHeight = "0";
    clonedPreview.style.margin = "0";
    clonedPreview.style.padding = "0";
    clonedPreview.style.boxShadow = "none";
    clonedPreview.style.border = "none";
    clonedPreview.style.background = "#ffffff";

    printRoot.appendChild(clonedPreview);
    document.body.appendChild(printRoot);
    document.body.classList.add("smartcv-printing");

    let cleanedUp = false;
    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      document.title = previousTitle;
      document.body.classList.remove("smartcv-printing");
      const node = document.getElementById("smartcv-print-root");
      if (node) node.remove();
      window.removeEventListener("afterprint", cleanup);
    };

    window.addEventListener("afterprint", cleanup);
    document.title = safeFileName;

    requestAnimationFrame(() => {
      window.print();
      setTimeout(cleanup, 1500);
    });
  };

  return (
    <div className="no-print flex flex-col rounded-2xl border border-slate-200/90 bg-slate-100/90 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Live A4 Preview
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={resume?.template || "Modern Professional"}
            onChange={(e) =>
              dispatch(setResumeMeta({ template: e.target.value }))
            }
            aria-label="Select template"
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {TEMPLATE_LIST.map((tpl) => (
              <option key={tpl} value={tpl}>
                {tpl}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoomIndex === 0}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-11 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!resume}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="overflow-auto p-4 sm:p-6">
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top center",
          }}
          className="transition-transform duration-150"
        >
          <div className="flex justify-center">
            <ResumeDocument resume={resume} />
          </div>
        </div>
      </div>
    </div>
  );
}
