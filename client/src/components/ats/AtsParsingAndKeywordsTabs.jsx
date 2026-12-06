import React from "react";
import {
  Check,
  HelpCircle,
  XCircle,
  Layers,
  KeyRound,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Search,
  Sparkles,
  Code2,
  ArrowRight,
  Activity,
} from "lucide-react";

const SECTION_LABELS = [
  ["personalInfo", "Contact / Personal Info"],
  ["summary", "Summary"],
  ["workExperience", "Work Experience"],
  ["projects", "Projects"],
  ["education", "Education"],
  ["skills", "Skills"],
];

const cardClass =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30 dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none";

const headingClass =
  "text-sm font-semibold tracking-tight text-slate-900 dark:text-white";

const mutedClass = "text-xs text-slate-500 dark:text-slate-400";

function PanelHeader({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <h3 className={headingClass}>{title}</h3>
          {description && <p className={`mt-1 ${mutedClass}`}>{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

function EmptyState({ icon: Icon = FileText, children }) {
  return (
    <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center dark:border-slate-700 dark:bg-slate-800/30">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm dark:bg-slate-800 dark:text-slate-500">
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
        {children}
      </p>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, tone = "indigo", helper }) {
  const tones = {
    indigo:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
    emerald:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    amber:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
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
        <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </span>
      </div>
      <p className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </p>
      {helper && <p className={`mt-1 ${mutedClass}`}>{helper}</p>}
    </div>
  );
}

function SectionCard({ title, count, icon: Icon, tone, children, empty }) {
  const tones = {
    emerald:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
  };

  return (
    <section className={`${cardClass} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${tones[tone]}`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <h3 className={headingClass}>{title}</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {count}
        </span>
      </div>
      {children || <p className={`mt-4 ${mutedClass}`}>{empty}</p>}
    </section>
  );
}

export function AtsParsingTab({ simulation }) {
  if (!simulation) return null;

  const sections = simulation.parsingSimulation?.parsedSections || {};
  const orderEval = sections.sectionOrderEvaluation || {};

  const formattingDiags = (simulation.diagnostics?.warnings || [])
    .concat(simulation.diagnostics?.suggestions || [])
    .filter(
      (d) =>
        d.section === "formatting" ||
        d.section === "sectionOrder" ||
        d.code === "LONG_BULLET_LINES",
    );

  const detectedSections = SECTION_LABELS.filter(([key]) =>
    Boolean(sections[key]?.present),
  );

  const missingSections = SECTION_LABELS.filter(
    ([key]) => !sections[key]?.present,
  );

  const evidenceCount = simulation.parsingSimulation?.evidenceItemCount ?? 0;

  const inputSources = simulation.parsingSimulation?.inputSources || {};

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Resume Parsing Analysis
          </h2>
          <p className={`mt-1 ${mutedClass}`}>
            Understand how an ATS reads and identifies your resume sections.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
          <Activity className="h-3.5 w-3.5" />
          Parsing Report
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard
          title="Detected Sections"
          count={detectedSections.length}
          icon={Check}
          tone="emerald"
          empty="No standard resume sections were detected."
        >
          {detectedSections.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {detectedSections.map(([key, label]) => (
                <div
                  key={key}
                  className="flex items-center gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3 py-2.5 dark:border-emerald-500/15 dark:bg-emerald-500/5"
                >
                  <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Missing Sections"
          count={missingSections.length}
          icon={XCircle}
          tone="rose"
          empty="All core resume sections are present."
        >
          {missingSections.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {missingSections.map(([key, label]) => (
                <div
                  key={key}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800/50"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <section className={`${cardClass} overflow-hidden`}>
        <div className="border-b border-slate-100 p-5 dark:border-slate-800">
          <PanelHeader
            icon={Layers}
            title="Section Order & Parse Telemetry"
            description="How your resume content is structured and processed."
          />
        </div>

        <div className="space-y-5 p-5">
          <div>
            <p className="mb-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
              Observed Section Order
            </p>

            {Array.isArray(orderEval.observedOrder) &&
            orderEval.observedOrder.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {orderEval.observedOrder.map((sec, idx) => (
                  <React.Fragment key={`${sec}-${idx}`}>
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {sec}
                    </span>
                    {idx < orderEval.observedOrder.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                Not enough ordered sections to evaluate sequence.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
              <p className={mutedClass}>Evidence Items Indexed</p>
              <p className="mt-2 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {evidenceCount}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
              <p className={mutedClass}>Structured Resume</p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                {inputSources.usedStructuredResume ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-slate-400" />
                )}
                {inputSources.usedStructuredResume ? "Used" : "Not Used"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
              <p className={mutedClass}>Plain Text Input</p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                {inputSources.usedResumeText ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-slate-400" />
                )}
                {inputSources.usedResumeText ? "Used" : "Not Used"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${cardClass} p-5`}>
        <PanelHeader
          icon={AlertTriangle}
          title="Parsing & Formatting Notes"
          description="Potential formatting and section-order issues identified during analysis."
          action={
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              {formattingDiags.length}{" "}
              {formattingDiags.length === 1 ? "Note" : "Notes"}
            </span>
          }
        />

        {formattingDiags.length > 0 ? (
          <div className="mt-5 space-y-3">
            {formattingDiags.map((item, idx) => (
              <div
                key={`${item.code}-${idx}`}
                className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-4 dark:border-amber-500/15 dark:bg-amber-500/5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span className="font-mono text-xs font-bold text-amber-800 dark:text-amber-300">
                    {item.code}
                  </span>
                  {item.field && (
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-[10px] text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                      {item.field}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-700 dark:text-slate-300">
                  {item.message}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={ShieldCheck}>
            No formatting or section-order warnings detected. Your resume
            structure has no flagged issues in this analysis.
          </EmptyState>
        )}
      </section>
    </div>
  );
}

export function AtsKeywordsTab({ simulation }) {
  if (!simulation) return null;

  const skillsAnalysis = simulation.skillsAnalysis || {};
  const matched = skillsAnalysis.matchedJdKeywords || [];
  const missing = skillsAnalysis.missingKeywords || [];
  const unverified = skillsAnalysis.unverifiedSkills || [];
  const verifiedSkills = skillsAnalysis.verifiedSkills || [];
  const softSkills = skillsAnalysis.softSkills || [];

  const hasCoverage =
    simulation.hasJobDescription &&
    typeof skillsAnalysis.keywordCoverageRatio === "number";

  const coverage = hasCoverage
    ? Math.round(skillsAnalysis.keywordCoverageRatio * 100)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Keyword Intelligence
          </h2>
          <p className={`mt-1 ${mutedClass}`}>
            See how your resume skills align with the job description.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
          <Search className="h-3.5 w-3.5" />
          Keyword Analysis
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard
          icon={KeyRound}
          label="JD Keyword Coverage"
          value={hasCoverage ? `${coverage}%` : "No JD"}
          tone="indigo"
          helper={
            hasCoverage
              ? "Verified keyword coverage"
              : "Add a job description to compare"
          }
        />
        <MetricCard
          icon={Check}
          label="Matched JD Keywords"
          value={matched.length}
          tone="emerald"
          helper="Keywords supported by resume evidence"
        />
        <MetricCard
          icon={AlertTriangle}
          label="Missing / Unverified"
          value={missing.length + unverified.length}
          tone="amber"
          helper="Items that need your attention"
        />
      </div>

      <section className={`${cardClass} p-5`}>
        <PanelHeader
          icon={Check}
          title="Matched JD Keywords"
          description="Job description keywords supported by evidence in your resume."
          action={
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              {matched.length} Matched
            </span>
          }
        />

        {matched.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {matched.map((item, idx) => (
              <div
                key={`${item.keyword}-${idx}`}
                className="rounded-xl border border-emerald-200/70 bg-emerald-50/30 p-4 transition-colors hover:bg-emerald-50/70 dark:border-emerald-500/15 dark:bg-emerald-500/[0.04] dark:hover:bg-emerald-500/[0.08]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                      {item.keyword}
                    </span>
                  </div>
                  {item.category && (
                    <span className="rounded-md bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
                      {item.category}
                    </span>
                  )}
                </div>

                {Array.isArray(item.evidence) && item.evidence.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-emerald-200/60 pt-3 dark:border-emerald-500/15">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700/70 dark:text-emerald-400/70">
                      Resume Evidence
                    </p>
                    {item.evidence.map((ev, eIdx) => (
                      <div
                        key={eIdx}
                        className="rounded-lg bg-white/80 px-3 py-2 dark:bg-slate-900/50"
                      >
                        <p className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          [{ev.field || ev.section}]
                        </p>
                        <p className="mt-1 break-words text-xs leading-5 text-slate-700 dark:text-slate-300">
                          {ev.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Search}>
            {simulation.hasJobDescription
              ? "No JD keywords matched verified resume evidence."
              : "Provide a job description to compare matched keywords."}
          </EmptyState>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={`${cardClass} p-5`}>
          <PanelHeader
            icon={XCircle}
            title="Missing JD Keywords"
            description="Keywords found in the job description but not verified in your resume."
            action={
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                {missing.length} Missing
              </span>
            }
          />

          {missing.length > 0 ? (
            <div className="mt-4 space-y-3">
              {missing.map((item, idx) => (
                <div
                  key={`${item.keyword}-${idx}`}
                  className="rounded-xl border border-rose-200/70 bg-rose-50/30 p-3.5 dark:border-rose-500/15 dark:bg-rose-500/[0.04]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                      {item.keyword}
                    </span>
                    {item.category && (
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        {item.category}
                      </span>
                    )}
                  </div>

                  {item.reason && (
                    <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {item.reason}
                    </p>
                  )}

                  {Array.isArray(item.informationalContext) &&
                    item.informationalContext.length > 0 && (
                      <div className="mt-3 rounded-lg bg-white/80 p-3 dark:bg-slate-900/50">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Related Evidenced Skills
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.informationalContext.map((c, cIdx) => (
                            <span
                              key={`${c.relatedSkill}-${cIdx}`}
                              className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {c.relatedSkill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={ShieldCheck}>
              No missing keywords reported.
            </EmptyState>
          )}
        </section>

        <section className={`${cardClass} p-5`}>
          <PanelHeader
            icon={HelpCircle}
            title="Unverified Mentions"
            description="Skills mentioned in the resume without sufficient supporting evidence."
            action={
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                {unverified.length} Unverified
              </span>
            }
          />

          {unverified.length > 0 ? (
            <div className="mt-4 space-y-3">
              {unverified.map((item, idx) => (
                <div
                  key={`${item.skill}-${idx}`}
                  className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-3.5 dark:border-amber-500/15 dark:bg-amber-500/[0.04]"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                      {item.skill}
                    </span>
                  </div>

                  {item.reason && (
                    <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {item.reason}
                    </p>
                  )}

                  {item.contextExcerpt && (
                    <div className="mt-3 rounded-lg bg-white/80 p-3 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Context Excerpt
                      </p>
                      <p className="mt-1 break-words font-mono text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                        “{item.contextExcerpt}”
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={ShieldCheck}>
              No unverified skill mentions flagged.
            </EmptyState>
          )}
        </section>
      </div>

      <section className={`${cardClass} p-5`}>
        <PanelHeader
          icon={Code2}
          title="Verified Technical & Tool Skills"
          description="Hard skills extracted and supported by your resume evidence."
          action={
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              {verifiedSkills.length} Verified
            </span>
          }
        />

        {verifiedSkills.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {verifiedSkills.map((sk) => (
              <span
                key={`${sk.category}-${sk.name}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200/70 bg-indigo-50/60 px-3 py-2 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100/70 dark:border-indigo-500/20 dark:bg-indigo-500/[0.08] dark:text-indigo-300 dark:hover:bg-indigo-500/15"
              >
                <Check className="h-3.5 w-3.5 text-indigo-500" />
                {sk.name}
                <span className="font-normal text-indigo-600/70 dark:text-indigo-400/70">
                  ({sk.category})
                </span>
              </span>
            ))}
          </div>
        ) : (
          <EmptyState icon={Code2}>
            No verified hard skills extracted.
          </EmptyState>
        )}

        {softSkills.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-slate-400" />
                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Soft Skills
                </h4>
              </div>
              <span className={mutedClass}>{softSkills.length} Identified</span>
            </div>

            <p className={`mt-1 ${mutedClass}`}>
              Separated from technical keyword scoring.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {softSkills.map((sf) => (
                <span
                  key={sf.name}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {sf.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
