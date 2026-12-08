function PlayerStats({ level, xpIntoLevel, xpPerLevel, bestStreak, todayDone, todayTotal }) {
  const xpPercent = Math.min(100, Math.max(0, (xpIntoLevel / xpPerLevel) * 100));

  return (
    <div className="grid grid-cols-2 gap-3 lg:flex lg:h-full lg:flex-col">
      <div className="col-span-2 flex flex-1 items-center gap-4 rounded-2xl bg-sky-50/70 px-4 py-3 dark:bg-white/5 lg:col-auto lg:py-0">
        <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-sky-300 dark:border-sky-400">
          <span className="font-display text-3xl font-bold leading-none text-sky-600 dark:text-sky-300">
            {level}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            Level
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            XP
          </p>
          <p className="font-display text-2xl font-bold" aria-label={`${xpIntoLevel} of ${xpPerLevel} XP`}>
            {xpIntoLevel}/{xpPerLevel}
          </p>
          <div
            role="progressbar"
            aria-label="XP progress in current level"
            aria-valuemin={0}
            aria-valuemax={xpPerLevel}
            aria-valuenow={xpIntoLevel}
            className="h-3 w-full overflow-hidden rounded-full bg-sky-100 dark:bg-sky-900/50"
          >
            <div
              className="h-full rounded-full bg-sky-300 transition-[width] duration-500 motion-reduce:transition-none dark:bg-sky-400"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-center rounded-2xl bg-sky-50/70 px-4 py-3 dark:bg-white/5 lg:py-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          Best Streak
        </p>
        <p className="font-display text-3xl font-bold lg:text-4xl">
          {bestStreak} {bestStreak === 1 ? 'Day' : 'Days'}
        </p>
      </div>
      <div className="flex flex-1 flex-col justify-center rounded-2xl bg-sky-50/70 px-4 py-3 dark:bg-white/5 lg:py-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          Today
        </p>
        <p className="font-display text-3xl font-bold">
          {todayDone}/{todayTotal}{' '}
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            Done
          </span>
        </p>
      </div>
    </div>
  );
}

export default PlayerStats;
