import { useDispatch, useSelector } from "react-redux";
import { ArrowUp, ArrowDown, EyeOff, Plus } from "lucide-react";
import {
  DEFAULT_SECTION_ORDER,
  moveSectionOrder,
  removeSectionFromOrder,
  restoreSectionToOrder,
} from "../../features/editor/editorSlice";

const SECTION_LABELS = {
  personalInfo: "Personal Information",
  summary: "Professional Summary",
  experience: "Work Experience",
  projects: "Projects",
  education: "Education",
  skills: "Technical Skills",
  certifications: "Certifications",
  achievements: "Achievements",
  languages: "Languages",
  customSections: "Custom Sections",
};

export default function SectionOrderManager() {
  const dispatch = useDispatch();
  const order = useSelector(
    (state) => state.editor.currentResume?.sectionOrder || [],
  );

  const hiddenSections = DEFAULT_SECTION_ORDER.filter(
    (key) => !order.includes(key),
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Section Order & Visibility
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Move sections up or down to arrange your resume flow.
        </p>
      </div>

      <div className="space-y-2">
        {order.map((key, index) => (
          <div
            key={key}
            className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/60"
          >
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {index + 1}. {SECTION_LABELS[key] || key}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={index === 0}
                onClick={() =>
                  dispatch(moveSectionOrder({ index, direction: "up" }))
                }
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 dark:hover:bg-slate-700"
                title="Move Up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={index === order.length - 1}
                onClick={() =>
                  dispatch(moveSectionOrder({ index, direction: "down" }))
                }
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 dark:hover:bg-slate-700"
                title="Move Down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              {key !== "personalInfo" && (
                <button
                  type="button"
                  onClick={() => dispatch(removeSectionFromOrder(key))}
                  className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  title="Hide Section"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {hiddenSections.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Hidden Sections
          </p>
          <div className="flex flex-wrap gap-1.5">
            {hiddenSections.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => dispatch(restoreSectionToOrder(key))}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <Plus className="h-3 w-3" />
                {SECTION_LABELS[key] || key}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
