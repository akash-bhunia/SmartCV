import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FileText, LogIn, Mail, Lock, ArrowRight } from "lucide-react";
import { loginThunk, clearAuthError } from "../features/auth/authSlice";
import { addToast } from "../features/toast/toastSlice";
import AuthShowcasePanel from "../components/auth/AuthShowcasePanel";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, error } = useSelector((state) => state.auth);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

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

  const clearAnyError = () => {
    if (error) dispatch(clearAuthError());
    if (formError) setFormError("");
  };

  const handleInputFocus = (inputRef) => {
    clearAnyError();

    const el = inputRef.current;
    if (!el) return;

    if (el.readOnly) el.readOnly = false;
    if (el.disabled) el.disabled = false;
  };

  const handleKeyDown = (e) => {
    clearAnyError();

    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      e.stopPropagation();
    }
  };

  const clearInputsImmediately = () => {
    if (emailInputRef.current) {
      emailInputRef.current.value = "";
    }

    if (passwordInputRef.current) {
      passwordInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const rawEmail = emailInputRef.current?.value ?? "";
    const rawPassword = passwordInputRef.current?.value ?? "";
    const trimmedEmail = rawEmail.trim();

    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setFormError("Enter a valid email address");
      emailInputRef.current?.focus();
      return;
    }

    if (!rawPassword) {
      setFormError("Password is required");
      passwordInputRef.current?.focus();
      return;
    }

    clearInputsImmediately();
    setIsSubmitting(true);

    try {
      const result = await dispatch(
        loginThunk({
          email: trimmedEmail,
          password: rawPassword,
        }),
      );

      if (loginThunk.fulfilled.match(result)) {
        dispatch(
          addToast({
            type: "success",
            message: "Welcome back to SmartCV!",
          }),
        );
      } else {
        setFormError(result.payload || "Unable to sign in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = formError || error;

  const inputClassName =
    "relative z-10 w-full cursor-text rounded-xl border border-slate-300/90 bg-slate-50/95 py-2.5 pr-3.5 pl-10 text-sm font-medium text-slate-900 caret-indigo-600 outline-none transition duration-150 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700/90 dark:bg-slate-800/90 dark:text-slate-100 dark:caret-indigo-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#060a14] text-slate-100 lg:grid lg:grid-cols-2">
      <div className="hidden lg:contents">
        <AuthShowcasePanel mode="login" />
      </div>

      <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-10 xl:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.12),transparent_55%)]"
        />

        <div className="relative z-10 w-full max-w-md lg:hidden">
          <AuthShowcasePanel mode="login" />
        </div>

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

            <span className="rounded-full border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300">
              Member Sign In
            </span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h2>

          <p className="mt-1.5 text-sm text-slate-400">
            Sign in to access your resumes, Cover Letter Studio, and ATS
            analyzer.
          </p>

          {displayError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-3 text-xs font-medium text-rose-200"
            >
              {displayError}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            noValidate
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 z-20 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  ref={emailInputRef}
                  id="login-email"
                  name="email"
                  type="email"
                  defaultValue=""
                  autoComplete="off"
                  onFocus={() => handleInputFocus(emailInputRef)}
                  onKeyDown={handleKeyDown}
                  onInput={clearAnyError}
                  placeholder="you@example.com"
                  className={inputClassName}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold tracking-wide text-slate-300 uppercase"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-indigo-400 transition hover:text-indigo-300 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 z-20 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  ref={passwordInputRef}
                  id="login-password"
                  name="password"
                  type="password"
                  defaultValue=""
                  autoComplete="new-password"
                  onFocus={() => handleInputFocus(passwordInputRef)}
                  onKeyDown={handleKeyDown}
                  onInput={clearAnyError}
                  placeholder="••••••••"
                  className={inputClassName}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition duration-150 hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-800/90 pt-5 text-center">
            <p className="text-xs text-slate-400">
              New to SmartCV?{" "}
              <Link
                to="/register"
                className="inline-flex items-center gap-1 font-semibold text-indigo-400 transition hover:text-indigo-300 hover:underline"
              >
                Create a free account
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
