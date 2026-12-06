import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { removeToast } from "../features/toast/toastSlice";

const ToastItem = ({ toast }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeToast(toast.id));
    }, 3200);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);

  const icons = {
    success: (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-4 w-4" />
      </span>
    ),
    error: (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
        <AlertCircle className="h-4 w-4" />
      </span>
    ),
    info: (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
        <Info className="h-4 w-4" />
      </span>
    ),
  };

  return (
    <div
      role="status"
      className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-3 text-sm font-medium text-slate-800 shadow-lg shadow-slate-900/5 backdrop-blur-md transition duration-150 dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100 dark:shadow-black/30"
    >
      {icons[toast.type] || icons.info}
      <span className="min-w-0 flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={() => dispatch(removeToast(toast.id))}
        aria-label="Dismiss notification"
        className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none dark:hover:bg-slate-800 dark:hover:text-slate-200"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default function ToastContainer() {
  const toasts = useSelector((state) => state.toast.items);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2 sm:right-5 sm:bottom-5 sm:left-auto"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
