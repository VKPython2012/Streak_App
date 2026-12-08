function WeeklyChart({ days }) {
  const maxCount = Math.max(...days.map((d) => d.count), 1);

  return (
    <div>
      <h2 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-sky-50">
        This Week
      </h2>
      <div className="grid grid-cols-7 gap-2">
        {days.map(({ date, label, count, isToday }) => {
          const summary = `${label}: ${count} completed`;
          return (
            <div
              key={date}
              title={summary}
              aria-label={summary}
              className="flex flex-col items-center gap-1.5"
            >
              <span className="font-mono text-xs text-slate-600 dark:text-sky-100/80">
                {count}
              </span>
              <div className="flex h-32 w-full items-end justify-center">
                {count > 0 && (
                  <div
                    className="w-full max-w-8 rounded-t-md bg-sky-500 dark:bg-sky-400"
                    style={{ height: `${(count / maxCount) * 100}%` }}
                  />
                )}
              </div>
              <span
                className={
                  isToday
                    ? 'font-mono text-[11px] font-bold uppercase tracking-wider text-sky-700 underline decoration-2 underline-offset-4 dark:text-sky-300'
                    : 'font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-sky-100/60'
                }
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WeeklyChart;
