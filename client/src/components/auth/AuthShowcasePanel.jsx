import {
  FileText,
  Sparkles,
  PenTool,
  Wand2,
  Briefcase,
  CheckCircle2,
  TrendingUp,
  Layers,
  ShieldCheck,
} from "lucide-react";

const FEATURES = [
  {
    icon: FileText,
    title: "AI Resume Builder",
    description:
      "Structured, ATS-ready layouts tailored to your target engineering or product role.",
  },
  {
    icon: PenTool,
    title: "Cover Letter Studio",
    description:
      "Role-grounded letters drafted directly from your resume and job description.",
  },
  {
    icon: Wand2,
    title: "AI Resume Improvement",
    description:
      "Actionable ATS keyword scoring and bullet-level impact refinements.",
  },
  {
    icon: Briefcase,
    title: "Job Application Tracker",
    description:
      "Organize applications, interview stages, and tailored documents in one workspace.",
  },
];

const CONTENT_BY_MODE = {
  login: {
    badge: "AI Career Workspace",
    headline: "Build Your Career. Make Every Application Count.",
    description:
      "SmartCV unifies ATS-optimized resume building, grounded cover letters, and application tracking so you apply with precision and confidence.",
    footerNote:
      "Synced across all your resumes, ATS scans, and job applications.",
  },
  register: {
    badge: "Free Career Workspace",
    headline: "Your Career Journey Starts Here.",
    description:
      "Create your SmartCV account to craft ATS-friendly resumes, generate tailored cover letters in seconds, and track every opportunity in one place.",
    footerNote:
      "Set up your workspace in under a minute — no credit card required.",
  },
};

export default function AuthShowcasePanel({ mode = "login" }) {
  const copy = CONTENT_BY_MODE[mode] || CONTENT_BY_MODE.login;

  return (
    <>
      {/* Mobile & Tablet Compact Brand Header */}
      <div className="mb-6 w-full max-w-md lg:hidden">
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white">
                  Smart<span className="text-indigo-400">CV</span>
                </span>
                <p className="text-[11px] text-slate-400">{copy.badge}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300">
              <Sparkles className="h-3 w-3" />
              ATS Ready
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            {copy.headline}
          </p>
        </div>
      </div>

      {/* Desktop Left Showcase Column */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-800/80 bg-gradient-to-br from-[#090e1c] via-[#0c1326] to-[#111834] p-10 text-slate-100 lg:flex xl:p-14">
        {/* Subtle Ambient Indigo/Violet Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-indigo-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl"
        />

        {/* Top Brand + Headline */}
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-600/30">
              <FileText className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">
              Smart<span className="text-indigo-400">CV</span>
            </span>
            <span className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-0.5 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              {copy.badge}
            </span>
          </div>

          <h1 className="mt-7 text-3xl leading-tight font-bold tracking-tight text-white xl:text-4xl">
            {copy.headline}
          </h1>
          <p className="mt-3.5 text-sm leading-relaxed text-slate-300 xl:text-base">
            {copy.description}
          </p>

          {/* 4 Core Features Grid */}
          <div className="mt-7 grid grid-cols-2 gap-3.5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-slate-800/90 bg-slate-900/55 p-3.5 backdrop-blur-sm transition duration-200 hover:border-indigo-500/40 hover:bg-slate-900/80"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-500/25 bg-indigo-500/10 text-indigo-400 transition group-hover:bg-indigo-500/20 group-hover:text-indigo-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="text-xs font-semibold text-white xl:text-sm">
                      {feature.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Realistic SmartCV Workspace Preview Card */}
        <div className="relative z-10 mt-8 max-w-xl">
          <div className="rounded-2xl border border-slate-700/70 bg-slate-900/80 p-4 shadow-2xl shadow-black/40 backdrop-blur-md">
            {/* Window Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/75" />
                <span className="ml-2 text-xs font-medium text-slate-400">
                  SmartCV Studio — Full Stack Software Engineer
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                <TrendingUp className="h-3 w-3" />
                ATS Score 94%
              </span>
            </div>

            {/* Preview Content */}
            <div className="mt-3.5 grid grid-cols-12 gap-3">
              {/* Left Mini Document Summary */}
              <div className="col-span-7 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">
                    Tailored Resume &amp; Cover Letter
                  </span>
                  <Layers className="h-3.5 w-3.5 text-indigo-400" />
                </div>
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-slate-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="truncate">
                      React, Node.js, REST APIs &amp; MongoDB matched
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="truncate">
                      Cover letter grounded in verified project metrics
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                    PDF Export
                  </span>
                  <span className="rounded bg-violet-500/15 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                    JD Gap Check
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                    v2.4 Active
                  </span>
                </div>
              </div>

              {/* Right Mini Pipeline Status */}
              <div className="col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div>
                  <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                    Job Pipeline
                  </span>
                  <div className="mt-2 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between rounded-md bg-slate-900/90 px-2 py-1">
                      <span className="text-slate-300">Applied</span>
                      <span className="font-semibold text-white">12</span>
                    </div>
                    <div className="flex items-center justify-between rounded-md bg-indigo-500/10 px-2 py-1">
                      <span className="text-indigo-200">Interview</span>
                      <span className="font-semibold text-indigo-300">4</span>
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span>Grounded AI drafts</span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-3.5 text-xs text-slate-400">{copy.footerNote}</p>
        </div>
      </aside>
    </>
  );
}
