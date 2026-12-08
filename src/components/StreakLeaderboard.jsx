import { calculateBestStreak, calculateCurrentStreak } from '../lib/streaks';

function StreakLeaderboard({ habits, doneDatesByHabit, today, onSelectHabit }) {
  const goodHabits = habits
    .filter((h) => h.active && h.type === 'good')
    .map((habit) => {
      const doneDates = doneDatesByHabit.get(habit.id) ?? new Set();
      return {
        id: habit.id,
        name: habit.name,
        current: calculateCurrentStreak(doneDates, today),
        best: calculateBestStreak(doneDates),
        isDoneToday: doneDates.has(today),
      };
    })
    .sort((a, b) => b.current - a.current || b.best - a.best);

  const scaleMax = Math.max(14, ...goodHabits.map((h) => h.current));

  return (
    <div>
      <h2 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-sky-50">
        Streak Momentum
      </h2>
      {goodHabits.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-sky-100/60">
          Add a good habit to start building streak momentum.
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {goodHabits.map((item, idx) => {
            const widthPercent = item.current === 0 ? 0 : Math.max(8, (item.current / scaleMax) * 100);
            const atRisk = item.current >= 1 && !item.isDoneToday;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectHabit?.(item.id)}
                className="group flex cursor-pointer flex-col gap-1 rounded-xl p-1.5 text-left transition hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 dark:hover:bg-white/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 dark:text-sky-100/50">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate font-display text-sm font-semibold group-hover:text-sky-600 dark:group-hover:text-sky-300">
                      {item.name}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-slate-700 dark:text-sky-100/90">
                    {item.current >= 3 && (
                      <span
                        className="material-symbols-outlined text-[15px]! text-orange-500 dark:text-orange-400"
                        aria-hidden="true"
                      >
                        local_fire_department
                      </span>
                    )}
                    {item.current}d
                    {atRisk && (
                      <span className="ml-1 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        Due
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-100 dark:bg-sky-900/50">
                  {widthPercent > 0 && (
                    <div
                      className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${
                        atRisk
                          ? 'bg-amber-400 dark:bg-amber-400'
                          : 'bg-sky-500 dark:bg-sky-400'
                      }`}
                      style={{ width: `${widthPercent}%` }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StreakLeaderboard;
