import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FileText,
  Sparkles,
  PenTool,
  Briefcase,
  FolderKanban,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Layers,
  ShieldCheck,
  Target,
  Zap,
  Clock,
} from "lucide-react";
import LandingNavbar from "../components/landing/LandingNavbar";

const FEATURES = [
  {
    icon: FileText,
    title: "AI Resume Builder",
    description:
      "Build clean, ATS-friendly resumes with guided structure, live A4 formatting, and role-focused sections.",
  },
  {
    icon: Sparkles,
    title: "AI Resume Assistant",
    description:
      "Analyze ATS alignment against target job descriptions, spot missing keywords, and sharpen impact statements.",
  },
  {
    icon: PenTool,
    title: "Cover Letter Studio",
    description:
      "Generate, refine, copy, and export role-tailored cover letters grounded in your resume and job requirements.",
  },
  {
    icon: Briefcase,
    title: "Job Application Tracker",
    description:
      "Track roles, application statuses, interview stages, and follow-ups in one organized pipeline.",
  },
  {
    icon: FolderKanban,
    title: "Resume Management",
    description:
      "Maintain multiple tailored resume versions for different roles and export polished PDF/DOCX documents.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create or Upload Your Resume",
    description:
      "Start from SmartCV's structured resume editor or bring an existing resume to organize your experience and skills.",
  },
  {
    step: "02",
    title: "Tailor for Each Job Description",
    description:
      "Use AI Resume Assistant and Cover Letter Studio to align your resume and draft a targeted cover letter for the role.",
  },
  {
    step: "03",
    title: "Track & Iterate Every Application",
    description:
      "Log applications in Job Application Tracker and keep refined resume versions ready for every opportunity.",
  },
];

const BENEFITS = [
  {
    icon: Target,
    title: "Role-Specific Precision",
    description:
      "Stop sending generic applications. Tailor your resume summary, skills, and cover letter to match each job.",
  },
  {
    icon: Zap,
    title: "Faster Workflow, Less Friction",
    description:
      "Move seamlessly between resume editing, ATS review, cover letter drafting, and application tracking in one app.",
  },
  {
    icon: Clock,
    title: "Organized Job Search Momentum",
    description:
      "Keep every target company, role status, and tailored resume version structured without scattered spreadsheets.",
  },
  {
    icon: ShieldCheck,
    title: "Grounded, Practical Drafting",
    description:
      "Keep drafts anchored to your actual background and target job details so every line stays credible.",
  },
];

export default function LandingPage() {
  const { user } = useSelector((state) => state.auth);
  const isAuthenticated = Boolean(user);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#060a14] text-slate-100">
      <LandingNavbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-800/70 pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-violet-600/15 blur-3xl"
          />

          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
            {/* Hero Copy + CTAs */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Career Platform
              </div>

              <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight text-white sm:text-5xl xl:text-[3.35rem]">
                Build Your Career. Make Every Application Count.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Create professional ATS-friendly resumes, generate personalized
                cover letters, improve your resume with AI, and manage your job
                applications in one place.
              </p>

              {/* Primary CTA Row */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500"
                    >
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                    >
                      Login
                    </Link>
                  </>
                )}
                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  Explore Features
                </a>
              </div>

              {/* Quick Highlights */}
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ATS-friendly resume structure
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Tailored cover letters &amp; PDF export
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Unified application tracking
                </span>
              </div>
            </div>

            {/* Hero Product / Dashboard Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900/95 to-[#0b1122] p-5 shadow-2xl shadow-black/50 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-medium text-slate-300">
                      SmartCV Workspace Overview
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    ATS Match 92%
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
                  {/* Resume & Cover Letter Preview */}
                  <div className="rounded-xl border border-slate-800/90 bg-slate-950/75 p-4 sm:col-span-7">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        Full Stack Developer Resume
                      </span>
                      <Layers className="h-4 w-4 text-indigo-400" />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Optimized keywords &amp; structured project impact
                    </p>

                    <div className="mt-4 space-y-2.5">
                      <div className="rounded-lg border border-slate-800/80 bg-slate-900/70 p-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">
                            AI Resume Assistant
                          </span>
                          <span className="text-[11px] font-medium text-indigo-300">
                            3 suggestions
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Aligns core stack skills and measurable outcomes with
                          the role description.
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-800/80 bg-slate-900/70 p-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">
                            Cover Letter Studio
                          </span>
                          <span className="text-[11px] font-medium text-violet-300">
                            Ready to export
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Drafts a tailored letter from your active resume and
                          target company details.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Application Pipeline Preview */}
                  <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-950/75 p-4 sm:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">
                          Job Tracker
                        </span>
                        <Briefcase className="h-4 w-4 text-indigo-400" />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Active applications
                      </p>

                      <div className="mt-3.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/80 px-3 py-2">
                          <span className="text-slate-300">Applied</span>
                          <span className="font-semibold text-white">14</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-3 py-2">
                          <span className="text-indigo-200">Interviews</span>
                          <span className="font-semibold text-indigo-300">
                            5
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2">
                          <span className="text-emerald-200">
                            Offers / Next
                          </span>
                          <span className="font-semibold text-emerald-300">
                            2
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-400" />
                      <span>Multi-version resume management</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="scroll-mt-20 border-b border-slate-800/70 py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">
                Platform Features
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Everything you need from resume draft to job offer
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                SmartCV brings together structured resume creation, AI-guided
                refinement, cover letter generation, and application tracking
                without switching between disconnected tools.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-6 transition hover:border-indigo-500/40 hover:bg-slate-900/90"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How SmartCV Works & About */}
        <section
          id="about"
          className="scroll-mt-20 border-b border-slate-800/70 bg-[#080d1a] py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">
                How SmartCV Works
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                A clear workflow for focused job applications
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Built for students, developers, and professionals who want every
                resume version, cover letter, and application status organized
                in one workspace.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6"
                >
                  <span className="inline-flex rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-300">
                    Step {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Product Benefits */}
            <div className="mt-16">
              <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Why candidates use SmartCV
              </h3>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div
                      key={benefit.title}
                      className="rounded-2xl border border-slate-800/80 bg-slate-900/45 p-5"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h4 className="mt-3.5 text-sm font-semibold text-white">
                        {benefit.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {benefit.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Final Call to Action */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-[#101830] to-[#151836] p-8 text-center shadow-2xl shadow-indigo-950/30 sm:p-12">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to make every job application count?
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Build tailored resumes, generate role-grounded cover letters,
                and keep your job search organized in SmartCV.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500"
                    >
                      Create Account
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                    >
                      Login
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#050811] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <FileText className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-bold text-white">
              Smart<span className="text-indigo-400">CV</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            {isAuthenticated ? (
              <Link to="/dashboard" className="transition hover:text-white">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="transition hover:text-white">
                  Login
                </Link>
                <Link to="/register" className="transition hover:text-white">
                  Create Account
                </Link>
              </>
            )}
          </div>

          <p>AI Resume Builder &amp; Career Workspace</p>
        </div>
      </footer>
    </div>
  );
}
