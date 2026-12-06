import { useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { fetchCurrentUserThunk } from "./features/auth/authSlice";
import { syncSystemTheme } from "./features/theme/themeSlice";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ToastContainer from "./components/ToastContainer";
import ErrorBoundary from "./components/ErrorBoundary";

const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const JobTrackerPage = lazy(() => import("./pages/JobTrackerPage"));
const MockInterviewPage = lazy(() => import("./pages/MockInterviewPage"));
const CoverLetterPage = lazy(() => import("./pages/CoverLetterPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const ResumeEditorPage = lazy(() => import("./pages/ResumeEditorPage"));
const AtsAnalyzerPage = lazy(() => import("./pages/AtsAnalyzerPage"));

function PageFallback() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const mode = useSelector((state) => state.theme.mode);
  const themePreference = useSelector((state) => state.theme.preference);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [mode]);

  useEffect(() => {
    if (themePreference !== "system") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => dispatch(syncSystemTheme());
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [themePreference, dispatch]);

  useEffect(() => {
    dispatch(fetchCurrentUserThunk());
  }, [dispatch]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/job-tracker" element={<JobTrackerPage />} />
              <Route path="/mock-interview" element={<MockInterviewPage />} />
              <Route path="/cover-letter" element={<CoverLetterPage />} />
              <Route path="/editor/:id" element={<ResumeEditorPage />} />
              <Route path="/ats-analyzer" element={<AtsAnalyzerPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <ToastContainer />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
