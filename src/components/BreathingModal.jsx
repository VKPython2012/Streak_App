import { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../hooks/usePreferences';
import { playSound } from '../lib/sound';
import PillButton from './PillButton';
import RoundButton from './RoundButton';
import SectionLabel from './SectionLabel';

const PHASES = [
  { name: 'Inhale', duration: 4000, scale: 1.25 },
  { name: 'Hold', duration: 4000, scale: 1.25 },
  { name: 'Exhale', duration: 6000, scale: 0.85 },
];

const CYCLE_MS = PHASES.reduce((sum, p) => sum + p.duration, 0);

function getPhaseInfo(elapsedMs) {
  const cycleMs = elapsedMs % CYCLE_MS;
  let offset = 0;

  for (let i = 0; i < PHASES.length; i += 1) {
    const phase = PHASES[i];
    if (cycleMs < offset + phase.duration) {
      const remainingMs = offset + phase.duration - cycleMs;
      return {
        index: i,
        name: phase.name,
        scale: phase.scale,
        duration: phase.duration,
        secondsLeft: Math.ceil(remainingMs / 1000),
        cyclesCompleted: Math.floor(elapsedMs / CYCLE_MS),
      };
    }
    offset += phase.duration;
  }

  return {
    index: 0,
    name: 'Inhale',
    scale: 1.25,
    duration: 4000,
    secondsLeft: 4,
    cyclesCompleted: 0,
  };
}

function BreathingModal({ onClose }) {
  const { soundOn, prefersReducedMotion } = usePreferences();
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const lastPhaseIndexRef = useRef(0);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const intervalId = setInterval(() => {
      setElapsedMs((prev) => prev + 100);
    }, 100);

    return () => clearInterval(intervalId);
  }, [isPaused]);

  const phase = getPhaseInfo(elapsedMs);

  useEffect(() => {
    if (lastPhaseIndexRef.current !== phase.index) {
      lastPhaseIndexRef.current = phase.index;
      playSound('click', soundOn);
    }
  }, [phase.index, soundOn]);

  function handleReset() {
    setElapsedMs(0);
    setIsPaused(false);
    lastPhaseIndexRef.current = 0;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ocean breathing exercise"
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-md dark:bg-[#040d17]/70"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-md animate-toast-in flex-col items-center gap-6 rounded-3xl border border-sky-200 bg-white/95 p-7 text-center shadow-xl backdrop-blur-md motion-reduce:animate-none dark:border-sky-800/70 dark:bg-[#091e34]/95 dark:shadow-black/50"
      >
        <div className="flex w-full items-center justify-between">
          <div className="text-left">
            <SectionLabel index="4·4·6">Breathe</SectionLabel>
            <h2 className="font-display text-2xl font-bold tracking-tight">Calm the Current</h2>
          </div>
          <RoundButton size="sm" label="Close breathing mode" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              close
            </span>
          </RoundButton>
        </div>

        <div className="relative flex h-56 w-56 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute h-40 w-40 rounded-full border-2 border-sky-300 bg-sky-200/40 shadow-inner dark:border-sky-400/70 dark:bg-sky-400/15"
            style={{
              transform: prefersReducedMotion ? 'scale(1)' : `scale(${phase.scale})`,
              transition: prefersReducedMotion
                ? 'none'
                : `transform ${phase.duration}ms ease-in-out`,
            }}
          />
          <div className="relative z-10 flex flex-col items-center">
            <p className="font-display text-3xl font-bold">{phase.name}</p>
            <p className="font-mono text-sm uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300">
              {phase.secondsLeft}s
            </p>
          </div>
        </div>

        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          Cycles completed: {phase.cyclesCompleted}
        </p>

        <div className="flex items-center gap-3">
          <PillButton
            variant="primary"
            className="px-6 py-2 text-sm"
            onClick={() => setIsPaused((prev) => !prev)}
          >
            {isPaused ? 'Resume' : 'Pause'}
          </PillButton>
          <PillButton variant="outline" className="px-5 py-2 text-sm" onClick={handleReset}>
            Reset
          </PillButton>
        </div>
      </div>
    </div>
  );
}

export default BreathingModal;
