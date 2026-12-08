import RoundButton from './RoundButton';
import SectionLabel from './SectionLabel';

function BadgesModal({ onClose, badges, unlockedCount, totalCount }) {
  const overallPercent = totalCount === 0 ? 0 : Math.round((unlockedCount / totalCount) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ocean trophies and streak badges"
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm dark:bg-[#040d17]/65"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-2xl animate-toast-in flex-col gap-5 overflow-y-auto rounded-3xl border border-sky-200 bg-white/95 p-6 shadow-xl backdrop-blur-md motion-reduce:animate-none dark:border-sky-800/70 dark:bg-[#091e34]/95 dark:shadow-black/50"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <SectionLabel index="04">Expedition Trophies</SectionLabel>
            <h2 className="font-display text-3xl font-bold tracking-tight">Streak Badges</h2>
          </div>
          <RoundButton size="sm" label="Close badges" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              close
            </span>
          </RoundButton>
        </div>

        <div className="rounded-2xl bg-sky-50/80 p-4 dark:bg-white/5">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
              Collection Progress
            </span>
            <span className="font-display text-lg font-bold text-sky-600 dark:text-sky-300">
              {unlockedCount} / {totalCount} Unlocked
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-sky-100 dark:bg-sky-900/50">
            <div
              className="h-full rounded-full bg-sky-400 transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition ${
                badge.unlocked
                  ? 'border-sky-300 bg-sky-50/90 shadow-sm dark:border-sky-400/60 dark:bg-sky-400/10'
                  : 'border-sky-100 bg-white/50 opacity-75 dark:border-sky-900/50 dark:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                    badge.unlocked
                      ? 'bg-sky-300 text-sky-950 dark:bg-sky-400'
                      : 'bg-sky-100 text-slate-400 dark:bg-white/10 dark:text-sky-100/40'
                  }`}
                >
                  <span className="material-symbols-outlined text-[24px]!" aria-hidden="true">
                    {badge.icon}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                    badge.unlocked
                      ? 'bg-sky-200/80 font-semibold text-sky-900 dark:bg-sky-400/20 dark:text-sky-200'
                      : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-sky-100/50'
                  }`}
                >
                  {badge.unlocked ? 'Unlocked' : `${badge.current}/${badge.target}`}
                </span>
              </div>

              <div>
                <h3 className="font-display text-base font-bold">{badge.title}</h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-sky-100/60">
                  {badge.description}
                </p>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-100 dark:bg-sky-900/50">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${
                    badge.unlocked ? 'bg-sky-500 dark:bg-sky-300' : 'bg-sky-300/70 dark:bg-sky-400/40'
                  }`}
                  style={{ width: `${badge.progressPercent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default BadgesModal;
