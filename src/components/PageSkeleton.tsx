export function PageSkeleton() {
  return (
    <div
      className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-pulse"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-8 w-48 rounded-lg bg-slate-200 dark:bg-slate-800 mb-4" />
      <div className="h-4 w-full max-w-xl rounded-lg bg-slate-200 dark:bg-slate-800 mb-8" />
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
        <div className="h-12 w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}
