export function ApplicationCardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="flex items-center gap-1.5">
          <div className="h-6 w-6 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-6 w-6 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800/70" />

      <div className="mt-4 flex flex-wrap gap-2">
        <div className="h-5 w-20 rounded-md bg-slate-100 dark:bg-slate-800/70" />
        <div className="h-5 w-24 rounded-md bg-slate-100 dark:bg-slate-800/70" />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="h-3 w-24 rounded bg-slate-100 dark:bg-slate-800/70" />
        <div className="h-6 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

export function ApplicationKanbanSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
      {[1, 2, 3, 4, 5].map((col) => (
        <div
          key={col}
          className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
        >
          <div className="flex items-center justify-between px-1">
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-6 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
          <ApplicationCardSkeleton />
          <ApplicationCardSkeleton />
        </div>
      ))}
    </div>
  );
}

export function ApplicationTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {[1, 2, 3, 4, 5].map((row) => (
          <div
            key={row}
            className="flex animate-pulse items-center justify-between gap-4 px-5 py-4"
          >
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="hidden h-6 w-20 rounded-full bg-slate-200 sm:block dark:bg-slate-800" />
            <div className="hidden h-4 w-28 rounded bg-slate-100 md:block dark:bg-slate-800/70" />
            <div className="h-7 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
