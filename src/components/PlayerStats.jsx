import CountUp from './CountUp';

function PlayerStats({ level, xpIntoLevel, xpPerLevel, bestStreak, todayDone, todayTotal }) {
  const xpPercent = Math.min(100, Math.max(0, (xpIntoLevel / xpPerLevel) * 100));

  return (
    <div className="grid grid-cols-2 gap-3 lg:flex lg:h-full lg:flex-col">
      <div className="col-span-2 flex flex-1 items-center gap-4 rounded-2xl bg-sky-50/70 px-4 py-3 dark:bg-white/5 lg:col-auto lg:py-0">
        <div className="relative flex h-20 w-20 shrink-0 flex-col items-center justify-center overflow-hidden rounded-full border-2 border-sky-300 bg-white/40 dark:border-sky-400 dark:bg-white/[0.02]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-sky-300/35 transition-[height] duration-500 motion-reduce:transition-none dark:bg-sky-400/25"
            style={{ height: `${xpPercent}%` }}
          >
            {xpPercent > 0 && xpPercent < 100 && (
              <svg
                viewBox="0 0 160 12"
                preserveAspectRatio="none"
                className="absolute -top-1.5 left-0 h-2.5 w-[200%] animate-wave text-sky-300/45 motion-reduce:animate-none dark:text-sky-400/35"
              >
                <path
                  d="M0 6 Q 20 0 40 6 T 80 6 T 120 6 T 160 6 L 160 12 L 0 12 Z"
                  fill="currentColor"
                />
              </svg>
            )}
          </div>
          <span className="relative z-10 font-display text-3xl font-bold leading-none text-sky-600 dark:text-sky-300">
            {level}
          </span>
          <span className="relative z-10 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            Level
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            XP
          </p>
          <p className="font-display text-2xl font-bold" aria-label={`${xpIntoLevel} of ${xpPerLevel} XP`}>
            <CountUp value={xpIntoLevel} />/{xpPerLevel}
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
          <CountUp value={bestStreak} /> {bestStreak === 1 ? 'Day' : 'Days'}
        </p>
      </div>
      <div className="flex flex-1 flex-col justify-center rounded-2xl bg-sky-50/70 px-4 py-3 dark:bg-white/5 lg:py-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          Today
        </p>
        <p className="font-display text-3xl font-bold">
          <CountUp value={todayDone} />/{todayTotal}{' '}
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            Done
          </span>
        </p>
      </div>
    </div>
  );
}

export default PlayerStats;
