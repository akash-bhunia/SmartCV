import React from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  FileSearch,
  Target,
  ShieldCheck,
  BriefcaseBusiness,
  TrendingUp,
  Info,
} from "lucide-react";
import { formatScoreTone } from "./atsHelpers";

const CATEGORY_CONFIG = [
  {
    key: "structureAndParseability",
    label: "Structure & Parseability",
    description: "Resume structure and ATS readability",
    icon: FileSearch,
  },
  {
    key: "contentDepthAndEvidence",
    label: "Content & Evidence",
    description: "Experience details and supporting evidence",
    icon: BriefcaseBusiness,
  },
  {
    key: "skillsAndKeywordReadiness",
    label: "Skills & Keywords",
    description: "Technical skills and role relevance",
    icon: Target,
  },
  {
    key: "formattingAndReadabilityHygiene",
    label: "Formatting & Readability",
    description: "Formatting quality and text readability",
    icon: ShieldCheck,
  },
];

const clampScore = (value) => Math.max(0, Math.min(100, Number(value) || 0));

function ScoreRing({ score, tone }) {
  const value = clampScore(score);

  return (
    <div
      className="relative grid h-40 w-40 shrink-0 place-items-center rounded-full"
      style={{
        background: `conic-gradient(from -90deg, #6366f1 ${value * 3.6}deg, #e2e8f0 ${value * 3.6}deg)`,
      }}
      role="img"
      aria-label={`ATS score ${value} out of 100`}
    >
      <div className="absolute inset-[9px] grid place-items-center rounded-full bg-white dark:bg-slate-950">
        <div className="text-center">
          <p className={`text-5xl font-bold tracking-tight ${tone.text}`}>
            {value}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            OUT OF 100
          </p>
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ score, tone, height = "h-2" }) {
  return (
    <div
      className={`${height} w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800`}
    >
      <div
        className={`${height} rounded-full transition-all duration-700 ${tone.bar}`}
        style={{ width: `${clampScore(score)}%` }}
      />
    </div>
  );
}

function InsightCard({ title, items, icon: Icon, variant, emptyText }) {
  const styles = {
    success: {
      wrapper:
        "border-emerald-200/70 bg-emerald-50/60 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06]",
      icon: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
      heading: "text-emerald-800 dark:text-emerald-300",
      bullet: "bg-emerald-500",
    },
    warning: {
      wrapper:
        "border-amber-200/70 bg-amber-50/60 dark:border-amber-500/20 dark:bg-amber-500/[0.06]",
      icon: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
      heading: "text-amber-800 dark:text-amber-300",
      bullet: "bg-amber-500",
    },
    danger: {
      wrapper:
        "border-rose-200/70 bg-rose-50/60 dark:border-rose-500/20 dark:bg-rose-500/[0.06]",
      icon: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
      heading: "text-rose-800 dark:text-rose-300",
      bullet: "bg-rose-500",
    },
  };

  const style = styles[variant];
  const safeItems = Array.isArray(items) ? items : [];

  return (
    <div className={`rounded-2xl border p-5 ${style.wrapper}`}>
      <div className="flex items-center gap-3">
        <div
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${style.icon}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h4 className={`text-sm font-bold ${style.heading}`}>{title}</h4>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {safeItems.length} {safeItems.length === 1 ? "finding" : "findings"}
          </p>
        </div>
      </div>

      {safeItems.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {safeItems.map((item, index) => (
            <li
              key={`${title}-${index}`}
              className="flex gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
            >
              <span
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${style.bullet}`}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {emptyText}
        </p>
      )}
    </div>
  );
}

export default function AtsOverviewTab({ simulation }) {
  if (!simulation) return null;

  const overallTone = formatScoreTone(simulation.overallAtsScore);
  const hasJd = Boolean(
    simulation.hasJobDescription && typeof simulation.jdMatchScore === "number",
  );
  const jdScore = hasJd ? simulation.jdMatchScore : null;
  const jdTone = formatScoreTone(jdScore ?? 0);
  const breakdown = simulation.categoryBreakdown || {};
  const semantic = simulation.semanticAnalysis || {};
  const skills = simulation.skillsAnalysis || {};

  const coverage =
    typeof skills.keywordCoverageRatio === "number"
      ? Math.round(skills.keywordCoverageRatio * 100)
      : null;

  const findings = [
    {
      label: "Strengths",
      items: semantic.strengths,
      icon: CheckCircle2,
      variant: "success",
      empty: "Your analysis has not reported specific strengths yet.",
    },
    {
      label: "Missing Evidence",
      items: semantic.missingEvidence,
      icon: FileSearch,
      variant: "warning",
      empty: "No missing evidence items were reported.",
    },
    {
      label: "Improvement Areas",
      items: semantic.confirmedDeficiencies,
      icon: AlertTriangle,
      variant: "danger",
      empty: "No critical improvement areas were flagged.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Main score section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-indigo-500/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-violet-500/[0.06] blur-3xl" />

        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
                  Analysis complete
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your resume performance report
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                ATS Score Overview
              </h2>
              <span
                className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${overallTone.badge}`}
              >
                {overallTone.label || "Overall score"}
              </span>
            </div>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Your resume has been evaluated for structure, content quality,
              technical skills and ATS readability.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Target role
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {simulation.targetRole || "Not specified"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Scoring engine
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {simulation.engineVersion || "Deterministic"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-6 dark:border-slate-800 dark:bg-slate-950/40 sm:flex-row sm:gap-6">
            <ScoreRing score={simulation.overallAtsScore} tone={overallTone} />
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                <TrendingUp className="h-3 w-3" />
                Overall performance
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                {clampScore(simulation.overallAtsScore)} / 100 points
              </p>
              <p className="mt-1 max-w-[190px] text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Based on the available resume content and ATS scoring criteria.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Job description match */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Job Description Match
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                How well your resume aligns with the target job
              </p>
            </div>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${hasJd ? jdTone.badge : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"}`}
          >
            {hasJd ? "JD evaluated" : "No JD provided"}
          </span>
        </div>

        {hasJd ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="min-w-[112px]">
              <p className={`text-4xl font-bold tracking-tight ${jdTone.text}`}>
                {jdScore}
                <span className="ml-1 text-base font-medium text-slate-400">
                  /100
                </span>
              </p>
              <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                JD match score
              </p>
            </div>
            <div>
              <ScoreBar score={jdScore} tone={jdTone} height="h-3" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Keyword coverage
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {coverage !== null ? `${coverage}%` : "N/A"}
                </span>
              </div>
              {coverage !== null && (
                <ScoreBar
                  score={coverage}
                  tone={formatScoreTone(coverage)}
                  height="h-1.5"
                />
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 flex gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/40">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              No job description was evaluated. Your overall ATS score is not
              penalized for leaving the job description empty. Add a target job
              description when you want to evaluate keyword alignment.
            </p>
          </div>
        )}
      </section>

      {/* Category breakdown */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Score Breakdown
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Performance across four evaluation categories
            </p>
          </div>
          <span className="text-[10px] font-medium text-slate-400">
            Weighted scoring
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {CATEGORY_CONFIG.map((category) => {
            const cat = breakdown[category.key];
            const score = cat?.score ?? 0;
            const weight =
              typeof cat?.weight === "number"
                ? Math.round(cat.weight * 100)
                : null;
            const tone = formatScoreTone(score);
            const Icon = category.icon;

            return (
              <div
                key={category.key}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-indigo-500/10 dark:group-hover:text-indigo-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  {weight !== null && (
                    <span className="rounded-lg bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {weight}% weight
                    </span>
                  )}
                </div>

                <p className="mt-4 text-xs font-bold leading-relaxed text-slate-800 dark:text-slate-200">
                  {category.label}
                </p>
                <p className="mt-1 min-h-8 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {category.description}
                </p>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span
                    className={`text-3xl font-bold tracking-tight ${tone.text}`}
                  >
                    {score}
                  </span>
                  <span className="text-xs text-slate-400">/ 100</span>
                </div>
                <div className="mt-3">
                  <ScoreBar score={score} tone={tone} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Semantic summary */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  AI Analysis Summary
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Evidence-based findings from your resume
                </p>
              </div>
            </div>
            {semantic.source && (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {semantic.source}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
            {semantic.summary ||
              "Your ATS simulation has been completed. Review the findings below to understand your resume performance."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-3 sm:p-5">
          {findings.map((item) => (
            <InsightCard
              key={item.label}
              title={item.label}
              items={item.items}
              icon={item.icon}
              variant={item.variant}
              emptyText={item.empty}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
