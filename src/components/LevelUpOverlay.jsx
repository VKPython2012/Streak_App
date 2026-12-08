import PillButton from './PillButton';

const MILESTONE_BY_LEVEL = {
  1: 'Three ocean fish joined your waters',
  3: 'A school of fish now swims below',
  5: 'A manta ray glides into view',
  8: 'A gentle whale appeared in the deep',
};

function LevelUpOverlay({ level, onDismiss }) {
  const milestone = MILESTONE_BY_LEVEL[level];

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onDismiss}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/20 p-6 backdrop-blur-xs dark:bg-[#040d17]/50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-w-sm animate-toast-in flex-col items-center gap-3 rounded-3xl border border-sky-300 bg-white/95 px-8 py-6 text-center shadow-xl backdrop-blur-md motion-reduce:animate-none dark:border-sky-400/60 dark:bg-[#091e34]/95 dark:shadow-black/50"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300">
          Deeper Waters Unlocked
        </p>
        <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-sky-300 bg-sky-50 dark:border-sky-400 dark:bg-sky-400/15">
          <span className="font-display text-3xl font-bold leading-none text-sky-600 dark:text-sky-300">
            {level}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/70">
            Level
          </span>
        </div>
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Level up! You reached level {level}
        </h2>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          {milestone ?? `Current depth: ${level * 100} m`}
        </p>
        <PillButton variant="primary" className="mt-1 px-6 py-2 text-sm" onClick={onDismiss}>
          Keep diving
        </PillButton>
      </div>
    </div>
  );
}

export default LevelUpOverlay;
