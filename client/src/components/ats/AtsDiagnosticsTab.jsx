import React, { useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle2,
  Activity,
  Filter,
  ChevronRight,
} from "lucide-react";

const SEVERITY_CONFIG = {
  critical: {
    label: "Critical",
    icon: ShieldAlert,
    card: "border-rose-200/80 bg-rose-50/40 dark:border-rose-500/20 dark:bg-rose-500/[0.04]",
    badge:
      "border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300",
    iconBox: "bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    accent: "bg-rose-500",
  },
  warnings: {
    label: "Warning",
    icon: AlertTriangle,
    card: "border-amber-200/80 bg-amber-50/40 dark:border-amber-500/20 dark:bg-amber-500/[0.04]",
    badge:
      "border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300",
    iconBox:
      "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    accent: "bg-amber-500",
  },
  suggestions: {
    label: "Suggestion",
    icon: Info,
    card: "border-indigo-200/80 bg-indigo-50/40 dark:border-indigo-500/20 dark:bg-indigo-500/[0.04]",
    badge:
      "border-indigo-200 bg-indigo-100 text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300",
    iconBox:
      "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
    accent: "bg-indigo-500",
  },
};

const FILTERS = [
  { key: "all", label: "All Diagnostics" },
  { key: "critical", label: "Critical" },
  { key: "warnings", label: "Warnings" },
  { key: "suggestions", label: "Suggestions" },
];

const cardClass =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30 dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none";

function SummaryCard({ icon: Icon, label, count, tone }) {
  const tones = {
    slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    rose: "bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    amber:
      "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    indigo:
      "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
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

export default function AtsDiagnosticsTab({ simulation }) {
  const [filter, setFilter] = useState("all");

  if (!simulation) return null;

  const diags = simulation.diagnostics || {};

  const critical = diags.critical || [];
  const warnings = diags.warnings || [];
  const suggestions = diags.suggestions || [];

  const entries = [
    ...critical.map((d) => ({ ...d, severityKey: "critical" })),
    ...warnings.map((d) => ({ ...d, severityKey: "warnings" })),
    ...suggestions.map((d) => ({
      ...d,
      severityKey: "suggestions",
    })),
  ];

  const filtered =
    filter === "all"
      ? entries
      : entries.filter((e) => e.severityKey === filter);

  const filterCounts = {
    all: entries.length,
    critical: critical.length,
    warnings: warnings.length,
    suggestions: suggestions.length,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Resume Diagnostics
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Review detected issues and recommendations to improve ATS
            compatibility.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
          <Activity className="h-3.5 w-3.5" />
          Diagnostic Report
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          icon={Filter}
          label="Total Findings"
          count={entries.length}
          tone="slate"
        />
        <SummaryCard
          icon={ShieldAlert}
          label="Critical Issues"
          count={critical.length}
          tone="rose"
        />
        <SummaryCard
          icon={AlertTriangle}
          label="Warnings"
          count={warnings.length}
          tone="amber"
        />
        <SummaryCard
          icon={Info}
          label="Suggestions"
          count={suggestions.length}
          tone="indigo"
        />
      </div>

      <section className={`${cardClass} overflow-hidden`}>
        <div className="border-b border-slate-100 p-4 dark:border-slate-800 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Filter Diagnostics
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Select a severity to view specific findings.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {filtered.length} Showing
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {FILTERS.map(({ key, label }) => {
              const active = filter === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? "border-indigo-500 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {label}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {filterCounts[key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {filtered.length > 0 ? (
            <div className="space-y-3">
              {filtered.map((item, idx) => {
                const cfg =
                  SEVERITY_CONFIG[item.severityKey] ||
                  SEVERITY_CONFIG.suggestions;

                const Icon = cfg.icon;

                return (
                  <article
                    key={`${item.code}-${idx}`}
                    className={`relative overflow-hidden rounded-xl border p-4 transition-all duration-200 hover:shadow-sm ${cfg.card}`}
                  >
                    <div
                      className={`absolute bottom-0 left-0 top-0 w-1 ${cfg.accent}`}
                    />

                    <div className="pl-2">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${cfg.iconBox}`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>

                          <div className="min-w-0 pt-0.5">
                            <p className="break-all font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                              {item.code}
                            </p>

                            {item.section && (
                              <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                <ChevronRight className="h-3 w-3" />
                                {item.section}
                              </div>
                            )}
                          </div>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${cfg.badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${cfg.accent}`}
                          />
                          {cfg.label}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
                        {item.message}
                      </p>

                      {item.field && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-700/70">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Affected Field
                          </span>
                          <code className="max-w-full break-all rounded-md bg-white/80 px-2 py-1 font-mono text-[11px] text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
                            {item.field}
                          </code>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-12 text-center dark:border-slate-700 dark:bg-slate-800/30">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-100">
                No Diagnostics Found
              </h3>

              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
                {filter === "all"
                  ? "No issues or recommendations were reported for this resume analysis."
                  : `No ${filter === "critical" ? "critical issues" : filter} found. Try selecting another filter to view other diagnostics.`}
              </p>

              {filter !== "all" && (
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className="mt-4 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-500/20 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                >
                  View All Diagnostics
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
