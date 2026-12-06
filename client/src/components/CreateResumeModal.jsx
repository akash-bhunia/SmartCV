import { useState } from "react";
import { useSelector } from "react-redux";
import { X, Sparkles } from "lucide-react";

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

function CreateResumeModalBody({ onClose, onCreate, userPrefs }) {
  const defaultRole = userPrefs?.defaultTargetRole || "Software Developer";
  const defaultTemplate = userPrefs?.defaultTemplate || "Modern Professional";

  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState(defaultRole);
  const [template, setTemplate] = useState(defaultTemplate);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    onCreate({
      title: cleanTitle,
      targetRole: targetRole.trim() || defaultRole,
      template: template || defaultTemplate,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Create New Resume
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a title and starting template
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Resume Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Full Stack Developer 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Target Job Role
            </label>
            <input
              type="text"
              placeholder="e.g., Frontend / MERN Stack Engineer"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Template
            </label>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:focus:bg-slate-800"
            >
              {TEMPLATES.map((tpl) => (
                <option key={tpl} value={tpl}>
                  {tpl}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              Create Resume
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CreateResumeModal({ isOpen, onClose, onCreate }) {
  const userPrefs = useSelector((state) => state.auth.user?.preferences);

  if (!isOpen) return null;

  const modalKey = `${userPrefs?.defaultTargetRole || ""}|${userPrefs?.defaultTemplate || ""}`;

  return (
    <CreateResumeModalBody
      key={modalKey}
      onClose={onClose}
      onCreate={onCreate}
      userPrefs={userPrefs}
    />
  );
}
