import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FileText, ArrowRight, Menu, X } from "lucide-react";

export default function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const isAuthenticated = Boolean(user);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060a14]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: SmartCV Branding / Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25">
            <FileText className="h-4 w-4" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Smart<span className="text-indigo-400">CV</span>
          </span>
        </Link>

        {/* Center: Features & About Navigation */}
        <nav
          aria-label="Primary landing navigation"
          className="hidden items-center gap-8 md:flex"
        >
          <a
            href="#features"
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Features
          </a>
          <a
            href="#about"
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            About
          </a>
        </nav>

        {/* Right: Auth / Dashboard Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          className="inline-flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-800/80 bg-[#090e1c] px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-3">
            <a
              href="#features"
              onClick={closeMenu}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/60 hover:text-white"
            >
              Features
            </a>
            <a
              href="#about"
              onClick={closeMenu}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/60 hover:text-white"
            >
              About
            </a>
            <div className="border-t border-slate-800 pt-3">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25"
                >
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/25"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
