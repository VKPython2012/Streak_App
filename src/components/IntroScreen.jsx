import { useEffect, useState } from 'react';
import { usePreferences } from '../hooks/usePreferences';
import PillButton from './PillButton';

const LETTERS = ['S', 'T', 'R', 'E', 'A', 'K', 'S'];

function IntroScreen({ ready, exiting, onEnter, onExited }) {
  const { prefersReducedMotion } = usePreferences();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frameId;
    let startTime = null;
    const duration = 1800;

    function tick(timestamp) {
      if (prefersReducedMotion) {
        setProgress(100);
        return;
      }
      if (startTime === null) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased * 100);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!exiting) {
      return;
    }
    const delay = prefersReducedMotion ? 200 : 900;
    const timeoutId = setTimeout(onExited, delay);
    return () => clearTimeout(timeoutId);
  }, [exiting, prefersReducedMotion, onExited]);

  const exitClasses = prefersReducedMotion
    ? `transition-opacity duration-200 ${exiting ? 'opacity-0' : ''}`
    : `transition-transform duration-[900ms] ease-in-out ${exiting ? '-translate-y-full' : ''}`;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-white px-6 text-slate-900 dark:bg-[#06121f] dark:text-sky-50 ${exitClasses}`}
    >
      <div className="flex" aria-label="Streaks">
        {LETTERS.map((letter, index) => (
          <span key={index} className="block overflow-hidden" aria-hidden="true">
            <span
              className="block animate-letter-in font-display text-[16vw] font-bold leading-[0.85] tracking-tighter motion-reduce:animate-none"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              {letter}
            </span>
          </span>
        ))}
      </div>

      <div className="flex min-h-28 flex-col items-center justify-center">
        {progress >= 100 && ready && (
          <div className="flex animate-toast-in flex-col items-center gap-5 motion-reduce:animate-none">
            <p className="text-center font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
              (Build streaks. Dive deeper.)
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <PillButton variant="primary" className="px-8 py-3 text-lg" onClick={() => onEnter(true)}>
                Enter
              </PillButton>
              <PillButton variant="outline" className="px-8 py-3 text-lg" onClick={() => onEnter(false)}>
                Enter without audio
              </PillButton>
            </div>
          </div>
        )}
      </div>

      <div className="w-full max-w-md">
        <div className="flex items-end justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            (Loading)
          </p>
          <p className="font-display text-4xl font-bold">
            {String(Math.round(progress)).padStart(3, '0')}
          </p>
        </div>
        <div className="mt-2 h-px w-full bg-sky-100 dark:bg-sky-900/50">
          <div className="h-full bg-sky-400" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}

export default IntroScreen;
