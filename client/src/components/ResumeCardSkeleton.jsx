export default function ResumeCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div className="h-5 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="mb-2 h-6 w-3/4 rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="mb-6 h-4 w-1/2 rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-8 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}
