import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ListOrdered,
  Eye,
  Edit3,
  Sparkles,
  FileSignature,
  Undo2,
  History,
} from "lucide-react";
import {
  loadResumeForEditorThunk,
  saveResumeThunk,
  clearEditorState,
  setResumeMeta,
  undoLastChange,
  applyRestoredResume,
} from "../features/editor/editorSlice";
import { addToast } from "../features/toast/toastSlice";
import { useAutosave } from "../hooks/useAutosave";
import SectionOrderManager from "../components/editor/SectionOrderManager";
import AiAssistantPanel from "../components/editor/AiAssistantPanel";
import CoverLetterGenerator from "../components/ai/CoverLetterGenerator";
import LivePreviewPane from "../components/preview/LivePreviewPane";
import VersionHistoryDrawer from "../components/versions/VersionHistoryDrawer";
import {
  PersonalInfoForm,
  SummaryForm,
  ExperienceForm,
  ProjectsForm,
  EducationForm,
  SkillsForm,
  CertificationsForm,
  AchievementsForm,
  LanguagesForm,
  CustomSectionsForm,
} from "../components/editor/SectionForms";

const TEMPLATES = [
  "Classic ATS",
  "Modern Professional",
  "Minimal",
  "Executive",
  "Creative",
  "Developer",
  "Two Column",
  "Elegant",
];

const SECTION_MAP = {
  personalInfo: PersonalInfoForm,
  summary: SummaryForm,
  experience: ExperienceForm,
  projects: ProjectsForm,
  education: EducationForm,
  skills: SkillsForm,
  certifications: CertificationsForm,
  achievements: AchievementsForm,
  languages: LanguagesForm,
  customSections: CustomSectionsForm,
};

export default function ResumeEditorPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const {
    currentResume,
    undoStack = [],
    status,
    saveStatus,
    error,
  } = useSelector((state) => state.editor);

  const [showOrderPanel, setShowOrderPanel] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [showCoverLetterPanel, setShowCoverLetterPanel] = useState(false);
  const [showVersionsDrawer, setShowVersionsDrawer] = useState(false);
  const [mobilePane, setMobilePane] = useState("split");

  useAutosave(1500);

  useEffect(() => {
    if (id) {
      dispatch(loadResumeForEditorThunk(id));
    }
    return () => {
      dispatch(clearEditorState());
    };
  }, [id, dispatch]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "z" &&
        !e.shiftKey
      ) {
        const tag = e.target?.tagName?.toLowerCase();
        const isEditable =
          tag === "input" || tag === "textarea" || e.target?.isContentEditable;
        if (!isEditable && undoStack.length > 0) {
          e.preventDefault();
          dispatch(undoLastChange());
          dispatch(addToast({ type: "info", message: "Undid last change" }));
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dispatch, undoStack.length]);

  const handleManualSave = async () => {
    const result = await dispatch(saveResumeThunk());
    if (saveResumeThunk.fulfilled.match(result)) {
      dispatch(addToast({ type: "success", message: "Resume saved!" }));
    } else {
      dispatch(
        addToast({ type: "error", message: result.payload || "Save failed" }),
      );
    }
  };

  const handleUndo = () => {
    if (!undoStack.length) return;
    dispatch(undoLastChange());
    dispatch(addToast({ type: "info", message: "Undid last change" }));
  };

  if (status === "loading" || !currentResume) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white py-20 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="mt-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading resume editor...
        </p>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700 shadow-2xs dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
      >
        <p className="font-semibold">Unable to load resume</p>
        <p className="mt-1 text-sm">{error}</p>
        <Link
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-rose-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100/60 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-200"
          to="/dashboard"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const showEditor = mobilePane === "split" || mobilePane === "editor";
  const showPreview = mobilePane === "split" || mobilePane === "preview";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5 xl:flex-row xl:items-center dark:border-slate-800/90 dark:bg-slate-900/90">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            className="shrink-0 rounded-xl border border-slate-200/90 bg-slate-50/70 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700/90 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
            to="/dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <input
              type="text"
              aria-label="Resume title"
              value={currentResume.title}
              onChange={(e) =>
                dispatch(setResumeMeta({ title: e.target.value }))
              }
              className="w-full truncate rounded-lg bg-transparent px-1 py-0.5 text-base font-bold tracking-tight text-slate-900 outline-none transition focus:bg-slate-50 focus:ring-2 focus:ring-indigo-500/20 dark:text-white dark:focus:bg-slate-800/70"
            />
            <div className="mt-0.5 flex items-center gap-2 px-1 text-xs font-medium">
              {saveStatus === "saving" && (
                <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving...
                </span>
              )}
              {saveStatus === "saved" && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Saved
                </span>
              )}
              {saveStatus === "dirty" && (
                <span className="text-amber-600 dark:text-amber-400">
                  Unsaved changes
                </span>
              )}
              {saveStatus === "error" && (
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-3 w-3" />
                  Save error
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5 xl:hidden dark:border-slate-700/90 dark:bg-slate-800/70">
            <button
              type="button"
              onClick={() => setMobilePane("editor")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                mobilePane === "editor"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Edit3 className="h-3 w-3" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMobilePane("preview")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                mobilePane === "preview"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Eye className="h-3 w-3" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => setMobilePane("split")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                mobilePane === "split"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Both
            </button>
          </div>

          <select
            aria-label="Resume template"
            value={currentResume.template}
            onChange={(e) =>
              dispatch(setResumeMeta({ template: e.target.value }))
            }
            className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200"
          >
            {TEMPLATES.map((tpl) => (
              <option key={tpl} value={tpl}>
                {tpl}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Undo last change (Ctrl/Cmd+Z)"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo ({undoStack.length})
          </button>

          <button
            type="button"
            onClick={() => setShowAiPanel((prev) => !prev)}
            aria-pressed={showAiPanel}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-200 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none ${
              showAiPanel
                ? "border-indigo-300 bg-indigo-50/90 text-indigo-700 shadow-2xs dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 transition-transform duration-300 ${showAiPanel ? "rotate-12 scale-110" : "rotate-0 scale-100"}`}
            />
            AI Copilot
          </button>

          <button
            type="button"
            onClick={() => setShowCoverLetterPanel((prev) => !prev)}
            aria-pressed={showCoverLetterPanel}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-200 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none ${
              showCoverLetterPanel
                ? "border-indigo-300 bg-indigo-50/90 text-indigo-700 shadow-2xs dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                : "border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <FileSignature className="h-3.5 w-3.5" />
            Cover Letter
          </button>

          <button
            type="button"
            onClick={() => setShowOrderPanel((prev) => !prev)}
            aria-pressed={showOrderPanel}
            className={`group inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-200 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none ${
              showOrderPanel
                ? "border-indigo-300 bg-indigo-50/90 text-indigo-700 shadow-2xs ring-1 ring-indigo-200 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-900"
                : "border-slate-200/90 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700 dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-300"
            }`}
          >
            <ListOrdered
              className={`h-3.5 w-3.5 transition-transform duration-300 ${
                showOrderPanel ? "rotate-180 scale-110" : "rotate-0 scale-100"
              }`}
            />
            Sections
            <span
              className={`ml-0.5 h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                showOrderPanel
                  ? "scale-100 bg-indigo-500 opacity-100"
                  : "scale-75 bg-slate-300 opacity-0 dark:bg-slate-600"
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setShowVersionsDrawer(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700/90 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <History className="h-3.5 w-3.5" />
            Versions
          </button>

          <button
            type="button"
            onClick={handleManualSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>

      {showCoverLetterPanel && (
        <CoverLetterGenerator
          initialResumeId={currentResume._id || ""}
          initialResumeSnapshot={currentResume}
          initialTargetRole={currentResume.targetRole || ""}
        />
      )}

      <div
        className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out ${
          showOrderPanel
            ? "mb-0 grid-rows-[1fr] opacity-100"
            : "mb-0 grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`max-w-md origin-top transition-transform duration-300 ease-in-out ${
              showOrderPanel
                ? "translate-y-0 scale-100"
                : "-translate-y-2 scale-95"
            }`}
          >
            <SectionOrderManager />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {showEditor && (
          <div
            className={
              showPreview
                ? "space-y-5 xl:col-span-6"
                : "space-y-5 xl:col-span-12"
            }
          >
            {showAiPanel && <AiAssistantPanel />}

            {currentResume.sectionOrder.map((sectionKey) => {
              const SectionComponent = SECTION_MAP[sectionKey];
              if (!SectionComponent) return null;
              return <SectionComponent key={sectionKey} />;
            })}
          </div>
        )}

        {showPreview && (
          <div className={showEditor ? "xl:col-span-6" : "xl:col-span-12"}>
            <div className="sticky top-20">
              <LivePreviewPane />
            </div>
          </div>
        )}
      </div>

      <VersionHistoryDrawer
        isOpen={showVersionsDrawer}
        onClose={() => setShowVersionsDrawer(false)}
        resumeId={currentResume._id}
        resumeTitle={currentResume.title}
        onRestored={(restoreResult) => {
          if (restoreResult?.resume) {
            dispatch(applyRestoredResume(restoreResult.resume));
          }
        }}
      />
    </div>
  );
}
