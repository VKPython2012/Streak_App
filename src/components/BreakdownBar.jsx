function BreakdownBar({ breakdown }) {
  const { good, bad, total, goodPercent, badPercent } = breakdown;

  return (
    <div>
      <h2 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-sky-50">
        Good vs. Bad
      </h2>
      {total === 0 ? (
        <>
          <div className="h-3 w-full overflow-hidden rounded-full bg-sky-100 dark:bg-sky-900/50" />
          <p className="mt-2 text-sm text-slate-500 dark:text-sky-100/60">No activity yet</p>
        </>
      ) : (
        <>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-sky-100 dark:bg-sky-900/50">
            {goodPercent > 0 && (
              <div
                className="h-full bg-sky-500 dark:bg-sky-400"
                style={{ width: `${goodPercent}%` }}
              />
            )}
            {badPercent > 0 && (
              <div
                className="h-full bg-rose-400 dark:bg-rose-400"
                style={{ width: `${badPercent}%` }}
              />
            )}
          </div>
          <div className="mt-3 flex flex-col gap-1 font-mono text-xs text-slate-700 dark:text-sky-100/80">
            <p className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500 dark:bg-sky-400"
                aria-hidden="true"
              />
              <span>
                {goodPercent}% good ({good})
              </span>
            </p>
            <p className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-400 dark:bg-rose-400"
                aria-hidden="true"
              />
              <span>
                {badPercent}% bad ({bad})
              </span>
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default BreakdownBar;
