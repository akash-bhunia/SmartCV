import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PlaceholderPage({ title, description }) {
  const { id } = useParams();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
      <Link
        to="/dashboard"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        {title}
      </h1>
      {id && (
        <p className="mt-1 text-xs font-mono text-slate-400">Resume ID: {id}</p>
      )}
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}
