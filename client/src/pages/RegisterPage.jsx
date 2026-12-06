import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  FileText,
  UserPlus,
  User,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { registerThunk, clearAuthError } from "../features/auth/authSlice";
import { addToast } from "../features/toast/toastSlice";
import AuthShowcasePanel from "../components/auth/AuthShowcasePanel";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, status, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = async (values) => {
    reset({ name: "", email: "", password: "" });

    const result = await dispatch(registerThunk(values));
    if (registerThunk.fulfilled.match(result)) {
      dispatch(addToast({ type: "success", message: "Account created!" }));
    }
  };

  const inputClassName =
    "relative z-10 w-full rounded-xl border border-slate-300/90 bg-slate-50/95 py-2.5 pr-3.5 pl-10 text-sm font-medium text-slate-900 caret-indigo-600 outline-none transition duration-150 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100 dark:caret-indigo-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#060a14] text-slate-100 lg:grid lg:grid-cols-2">
      {/* Product Introduction & Workspace Preview */}
      <div className="hidden lg:contents">
        <AuthShowcasePanel mode="register" />
      </div>

      {/* Right Registration Form Panel */}
      <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-10 xl:px-14">
        {/* Subtle Radial Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,58,237,0.12),transparent_55%)]"
        />

        {/* Mobile / Tablet Compact Header */}
        <div className="relative z-10 w-full max-w-md lg:hidden">
          <AuthShowcasePanel mode="register" />
        </div>

        {/* Form Card */}
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-800/90 bg-slate-900/90 p-7 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-9">
          <div className="mb-6 flex items-center justify-between gap-2">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500/40 focus:outline-none"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25">
                <FileText className="h-4 w-4" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Smart<span className="text-indigo-400">CV</span>
              </span>
            </Link>
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300">
              Get Started Free
            </span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white">
            Create your account
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Start building job-ready resumes, tailored cover letters, and an
            organized application pipeline.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-3 text-xs font-medium text-rose-200"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            autoComplete="off"
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="register-name"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 z-20 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="register-name"
                  type="text"
                  placeholder="Akash Bhunia"
                  autoComplete="off"
                  {...register("name")}
                  className={inputClassName}
                />
              </div>
              {errors.name && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 z-20 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="register-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="off"
                  {...register("email")}
                  className={inputClassName}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 z-20 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="register-password"
                  type="password"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  {...register("password")}
                  className={inputClassName}
                />
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-rose-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={status === "loading"}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition duration-150 hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {status === "loading" ? "Creating account..." : "Create Account"}
            </button>
          </form>

          {/* Compact Value Reassurance */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              ATS Resume Builder
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Cover Letter Studio
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Job Tracker
            </span>
          </div>

          <div className="mt-5 border-t border-slate-800/90 pt-5 text-center">
            <p className="text-xs text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="inline-flex items-center gap-1 font-semibold text-indigo-400 transition hover:text-indigo-300 hover:underline"
              >
                Sign in
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
