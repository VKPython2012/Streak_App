import { usePreferences } from '../hooks/usePreferences';

function OceanMarquee({ items }) {
  const { prefersReducedMotion } = usePreferences();
  const line = items.join('   ·   ');

  if (prefersReducedMotion) {
    return (
      <div className="relative z-10 overflow-hidden rounded-full border border-sky-100 bg-white/50 px-4 py-1.5 backdrop-blur-sm dark:border-sky-900/50 dark:bg-white/[0.03]">
        <p className="truncate text-center font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          {line}
        </p>
      </div>
    );
  }

  return (
    <div className="group relative z-10 overflow-hidden rounded-full border border-sky-100 bg-white/50 py-1.5 backdrop-blur-sm dark:border-sky-900/50 dark:bg-white/[0.03]">
      <div className="flex w-max animate-marquee whitespace-nowrap group-hover:[animation-play-state:paused]">
        <span className="px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          {line}
        </span>
        <span
          aria-hidden="true"
          className="px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60"
        >
          {line}
        </span>
      </div>
    </div>
  );
}

export default OceanMarquee;
