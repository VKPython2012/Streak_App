import { useState } from 'react';

function HabitCard({ index, name, type, isDone, subtitle, streak, onToggle, isDeleteMode, onDelete }) {
  const [popCount, setPopCount] = useState(0);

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
    ariaLabel = `Delete ${name}`;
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

  let cardVariantClasses =
    'border-sky-100 bg-white/70 hover:-translate-y-0.5 hover:border-sky-300 dark:border-sky-900/50 dark:bg-white/[0.04] dark:hover:border-sky-400';
  if (isDeleteMode) {
    cardVariantClasses =
      'cursor-pointer border-sky-100 bg-white/70 hover:border-red-400 dark:border-sky-900/50 dark:bg-white/[0.04] dark:hover:border-red-400';
  } else if (type === 'good' && isDone) {
    cardVariantClasses =
      'border-sky-300 bg-sky-50 hover:-translate-y-0.5 hover:border-sky-300 dark:border-sky-400/60 dark:bg-sky-400/10 dark:hover:border-sky-400';
  }

  let iconColorClasses = 'text-slate-400 dark:text-sky-100/40';
  if (isDeleteMode) {
    iconColorClasses = 'text-red-500 dark:text-red-400';
  } else if (type === 'good' && isDone) {
    iconColorClasses = 'text-sky-600 dark:text-sky-300';
  } else if (isDone) {
    iconColorClasses = 'text-slate-900 dark:text-sky-50';
  }

  const shouldPop = type === 'good' && isDone && popCount > 0;

  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-2xl border px-5 py-3 transition duration-300 ${cardVariantClasses}`}
      onClick={isDeleteMode ? onDelete : undefined}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
          {String(index).padStart(2, '0')}
        </span>
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold">{name}</p>
          <p className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
            {type === 'good' && streak >= 3 && (
              <span
                className="material-symbols-outlined text-[18px]! text-orange-500 dark:text-orange-400"
                aria-hidden="true"
              >
                local_fire_department
              </span>
            )}
            {subtitle}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={isDeleteMode ? undefined : handleToggleClick}
        aria-label={ariaLabel}
        className={`flex cursor-pointer items-center justify-center hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${iconColorClasses}`}
      >
        <span
          key={popCount}
          className={`material-symbols-outlined text-[32px]!${shouldPop ? ' animate-pop motion-reduce:animate-none' : ''}`}
          aria-hidden="true"
        >
          {iconName}
        </span>
      </button>
    </div>
  );
}

export default HabitCard;
