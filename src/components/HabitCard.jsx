import { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../hooks/usePreferences';
import { getNextBonusTier } from '../lib/streaks';

const HOLD_DURATION_MS = 550;

function HabitCard({
  index,
  name,
  type,
  isDone,
  subtitle,
  streak,
  bestStreak = 0,
  recentDays = [],
  onToggle,
  onEdit,
  onInspect,
  isDeleteMode,
  onDelete,
}) {
  const { prefersReducedMotion } = usePreferences();
  const [popCount, setPopCount] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdFrameRef = useRef(null);
  const holdStartRef = useRef(null);
  const holdTriggeredRef = useRef(false);

  function cancelHold() {
    if (holdFrameRef.current !== null) {
      cancelAnimationFrame(holdFrameRef.current);
      holdFrameRef.current = null;
    }
    holdStartRef.current = null;
    holdTriggeredRef.current = false;
    setHoldProgress(0);
  }

  useEffect(() => {
    return () => {
      if (holdFrameRef.current !== null) {
        cancelAnimationFrame(holdFrameRef.current);
      }
    };
  }, []);

  function startHold(event) {
    if (!isDeleteMode || event.button > 0) {
      return;
    }
    cancelHold();

    if (prefersReducedMotion) {
      holdTriggeredRef.current = true;
      onDelete();
      return;
    }

    function step(timestamp) {
      if (holdStartRef.current === null) {
        holdStartRef.current = timestamp;
      }
      const elapsed = timestamp - holdStartRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setHoldProgress(pct);

      if (pct >= 100 && !holdTriggeredRef.current) {
        holdTriggeredRef.current = true;
        holdFrameRef.current = null;
        setHoldProgress(0);
        onDelete();
        return;
      }

      holdFrameRef.current = requestAnimationFrame(step);
    }

    holdFrameRef.current = requestAnimationFrame(step);
  }

  let iconName = 'radio_button_unchecked';

  if (isDeleteMode) {
    iconName = 'delete';
  } else if (isDone === false) {
    iconName = 'radio_button_unchecked';
  } else if (type === 'good') {
    iconName = 'check_circle';
  } else if (type === 'bad') {
    iconName = 'cancel';
  }

  let ariaLabel = `Mark ${name} as done`;

  if (isDeleteMode) {
    ariaLabel = `Hold or press Enter to delete ${name}`;
  } else if (type === 'good') {
    ariaLabel = isDone ? `Mark ${name} as not done` : `Mark ${name} as done`;
  } else if (type === 'bad') {
    ariaLabel = isDone ? `Undo slip for ${name}` : `Log a slip for ${name}`;
  }

  function handleToggleClick() {
    if (type === 'good' && !isDone) {
      setPopCount((count) => count + 1);
    }
    onToggle();
  }

  function handleDeleteKeyDown(event) {
    if (isDeleteMode && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      onDelete();
    }
  }

  const atRisk = !isDeleteMode && type === 'good' && streak >= 1 && !isDone;
  const nextTier = type === 'good' ? getNextBonusTier(streak) : null;

  let cardVariantClasses =
    'border-sky-100 bg-white/70 hover:-translate-y-0.5 hover:border-sky-300 dark:border-sky-900/50 dark:bg-white/[0.04] dark:hover:border-sky-400';
  if (isDeleteMode) {
    cardVariantClasses =
      'cursor-pointer select-none border-sky-100 bg-white/70 hover:border-red-400 dark:border-sky-900/50 dark:bg-white/[0.04] dark:hover:border-red-400';
  } else if (type === 'good' && isDone) {
    cardVariantClasses =
      'border-sky-300 bg-sky-50 hover:-translate-y-0.5 hover:border-sky-300 dark:border-sky-400/60 dark:bg-sky-400/10 dark:hover:border-sky-400';
  } else if (atRisk) {
    cardVariantClasses =
      'border-amber-300/80 bg-white/75 hover:-translate-y-0.5 hover:border-amber-400 dark:border-amber-400/45 dark:bg-amber-400/[0.04] dark:hover:border-amber-400';
  }

  let iconColorClasses = 'text-slate-400 dark:text-sky-100/40';
  if (isDeleteMode) {
    iconColorClasses = 'text-red-500 dark:text-red-400';
  } else if (type === 'good' && isDone) {
    iconColorClasses = 'text-sky-600 dark:text-sky-300';
  } else if (isDone) {
    iconColorClasses = 'text-slate-900 dark:text-sky-50';
  } else if (atRisk) {
    iconColorClasses = 'text-amber-500 dark:text-amber-300';
  }

  const shouldPop = type === 'good' && isDone && popCount > 0;

  return (
    <div
      className={`relative flex animate-reveal-up items-center justify-between gap-4 overflow-hidden rounded-2xl border px-5 py-3 transition duration-300 motion-reduce:animate-none ${cardVariantClasses}`}
      style={{ animationDelay: `${Math.min(index - 1, 8) * 45}ms` }}
      onPointerDown={isDeleteMode ? startHold : undefined}
      onPointerUp={isDeleteMode ? cancelHold : undefined}
      onPointerLeave={isDeleteMode ? cancelHold : undefined}
      onPointerCancel={isDeleteMode ? cancelHold : undefined}
    >
      {isDeleteMode && holdProgress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 bg-red-400/20 dark:bg-red-400/25"
          style={{ width: `${holdProgress}%` }}
        />
      )}

      <div className="relative z-10 flex min-w-0 flex-1 items-start gap-4">
        <span className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          {String(index).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {onInspect && !isDeleteMode ? (
              <button
                type="button"
                onClick={onInspect}
                className="cursor-pointer truncate text-left font-display text-xl font-semibold transition hover:text-sky-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 dark:hover:text-sky-300"
              >
                {name}
              </button>
            ) : (
              <p className="truncate font-display text-xl font-semibold">{name}</p>
            )}
            {atRisk && (
              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
                Keep alive
              </span>
            )}
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-sky-100/60">
            {isDeleteMode ? (
              <span className="text-red-500 dark:text-red-400">Hold to delete</span>
            ) : (
              <>
                <span className="flex items-center gap-1">
                  {type === 'good' && streak >= 3 && (
                    <span
                      className="material-symbols-outlined text-[18px]! text-orange-500 dark:text-orange-400"
                      aria-hidden="true"
                    >
                      local_fire_department
                    </span>
                  )}
                  {subtitle}
                </span>
                {type === 'good' && nextTier && (
                  <span className="text-[10px] text-sky-600/80 dark:text-sky-300/70">
                    · {streak}/{nextTier.threshold} to +{nextTier.bonus}xp
                  </span>
                )}
                {type === 'good' && bestStreak > 0 && (
                  <span className="text-[10px] text-slate-400 dark:text-sky-100/45">
                    · Best {bestStreak}d
                  </span>
                )}
              </>
            )}
          </div>

          {!isDeleteMode && recentDays.length > 0 && (
            <div className="mt-2 flex items-center gap-1" aria-label="Last 7 days">
              {recentDays.map((day) => {
                let pillClass =
                  'bg-sky-100/70 text-slate-400 dark:bg-white/5 dark:text-sky-100/40';
                if (day.isDone) {
                  pillClass =
                    type === 'good'
                      ? 'bg-sky-300 font-semibold text-sky-950 dark:bg-sky-400'
                      : 'bg-rose-400/80 font-semibold text-white';
                } else if (day.isToday) {
                  pillClass = atRisk
                    ? 'border border-amber-400 text-amber-600 dark:text-amber-300'
                    : 'border border-sky-300 text-sky-600 dark:border-sky-400/70 dark:text-sky-300';
                }

                return (
                  <span
                    key={day.date}
                    title={`${day.dayMonth}: ${day.isDone ? (type === 'good' ? 'done' : 'slip') : 'missed'}`}
                    className={`flex h-5 w-5 items-center justify-center rounded-md font-mono text-[9px] uppercase ${pillClass}`}
                  >
                    {day.shortLabel}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-2">
        {!isDeleteMode && onInspect && (
          <button
            type="button"
            onClick={onInspect}
            aria-label={`View ${name} insights`}
            className="flex cursor-pointer items-center justify-center text-slate-400 transition hover:text-sky-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 dark:text-sky-100/40 dark:hover:text-sky-300"
          >
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              insights
            </span>
          </button>
        )}
        {!isDeleteMode && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${name}`}
            className="flex cursor-pointer items-center justify-center text-slate-400 transition hover:text-sky-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 dark:text-sky-100/40 dark:hover:text-sky-300"
          >
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              edit
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={isDeleteMode ? undefined : handleToggleClick}
          onKeyDown={handleDeleteKeyDown}
          aria-label={ariaLabel}
          className={`relative flex cursor-pointer items-center justify-center hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${iconColorClasses}`}
        >
          {shouldPop && (
            <span
              key={`ripple-${popCount}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-sky-400 animate-ripple motion-reduce:animate-none"
            />
          )}
          <span
            key={popCount}
            className={`material-symbols-outlined text-[32px]!${shouldPop ? ' animate-pop motion-reduce:animate-none' : ''}`}
            aria-hidden="true"
          >
            {iconName}
          </span>
        </button>
      </div>
    </div>
  );
}

export default HabitCard;
