import {
  calculateBestStreak,
  calculateCurrentStreak,
  getRecentDaysStatus,
} from '../lib/streaks';
import { calculateHabitXP } from '../lib/xp';
import RoundButton from './RoundButton';
import SectionLabel from './SectionLabel';

const TIER_MILESTONES = [
  { days: 3, label: '+5 XP' },
  { days: 7, label: '+10 XP' },
  { days: 14, label: '+15 XP' },
  { days: 30, label: 'Legend' },
];

function HabitDetailModal({ habit, doneDates, today, onToggleDate, onClose }) {
  const isGood = habit.type === 'good';
  const currentStreak = isGood ? calculateCurrentStreak(doneDates, today) : 0;
  const bestStreak = isGood ? calculateBestStreak(doneDates) : 0;
  const totalCount = doneDates.size;
  const xpImpact = calculateHabitXP(habit.type, doneDates);
  const last7 = getRecentDaysStatus(doneDates, today, 7);
  const last30 = getRecentDaysStatus(doneDates, today, 30);
  const last30Count = last30.filter((d) => d.isDone).length;
  const consistencyPercent = Math.round((last30Count / 30) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${habit.name} insights`}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm dark:bg-[#040d17]/65"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-xl animate-toast-in flex-col gap-5 overflow-y-auto rounded-3xl border border-sky-200 bg-white/95 p-6 shadow-xl backdrop-blur-md motion-reduce:animate-none dark:border-sky-800/70 dark:bg-[#091e34]/95 dark:shadow-black/50"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <SectionLabel index={isGood ? 'Good' : 'Bad'}>Habit Dive Log</SectionLabel>
            <h2 className="truncate font-display text-3xl font-bold tracking-tight">
              {habit.name}
            </h2>
          </div>
          <RoundButton size="sm" label="Close habit insights" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              close
            </span>
          </RoundButton>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-sky-50/80 p-3 dark:bg-white/5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 dark:text-sky-100/60">
              {isGood ? 'Current' : 'Total Slips'}
            </p>
            <p className="mt-1 flex items-center gap-1 font-display text-2xl font-bold">
              {isGood && currentStreak >= 3 && (
                <span
                  className="material-symbols-outlined text-[20px]! text-orange-500 dark:text-orange-400"
                  aria-hidden="true"
                >
                  local_fire_department
                </span>
              )}
              {isGood ? `${currentStreak}d` : totalCount}
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50/80 p-3 dark:bg-white/5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 dark:text-sky-100/60">
              {isGood ? 'Best Run' : '30d Slips'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold">
              {isGood ? `${bestStreak}d` : last30Count}
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50/80 p-3 dark:bg-white/5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 dark:text-sky-100/60">
              {isGood ? '30d Rate' : 'Slip-Free 30d'}
            </p>
            <p className="mt-1 font-display text-2xl font-bold">
              {isGood ? `${consistencyPercent}%` : `${100 - consistencyPercent}%`}
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50/80 p-3 dark:bg-white/5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 dark:text-sky-100/60">
              XP Impact
            </p>
            <p
              className={`mt-1 font-display text-2xl font-bold ${
                xpImpact >= 0
                  ? 'text-sky-600 dark:text-sky-300'
                  : 'text-rose-500 dark:text-rose-400'
              }`}
            >
              {xpImpact > 0 ? `+${xpImpact}` : xpImpact}
            </p>
          </div>
        </div>

        {isGood && (
          <div className="flex flex-col gap-2">
            <SectionLabel index="01">Bonus Tiers</SectionLabel>
            <div className="grid grid-cols-4 gap-2">
              {TIER_MILESTONES.map((tier) => {
                const reached = currentStreak >= tier.days;
                return (
                  <div
                    key={tier.days}
                    className={`rounded-xl border px-3 py-2 text-center ${
                      reached
                        ? 'border-sky-300 bg-sky-100/80 text-sky-900 dark:border-sky-400/60 dark:bg-sky-400/15 dark:text-sky-200'
                        : 'border-sky-100 bg-white/50 text-slate-500 dark:border-sky-900/50 dark:bg-white/[0.03] dark:text-sky-100/50'
                    }`}
                  >
                    <p className="font-display text-base font-bold">{tier.days}d</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider">{tier.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <SectionLabel index={isGood ? '02' : '01'}>Quick Log — Past 7 Days</SectionLabel>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400 dark:text-sky-100/45">
              Tap a day to toggle
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {last7.map((day) => {
              const activeClass = day.isDone
                ? isGood
                  ? 'border-sky-400 bg-sky-300 text-sky-950 dark:bg-sky-400'
                  : 'border-rose-400 bg-rose-400/25 text-rose-700 dark:text-rose-200'
                : 'border-sky-100 bg-white/60 text-slate-600 hover:border-sky-300 dark:border-sky-900/50 dark:bg-white/[0.03] dark:text-sky-100/70 dark:hover:border-sky-400';

              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => onToggleDate(habit.id, day.date)}
                  aria-pressed={day.isDone}
                  aria-label={`${day.dayMonth}: ${day.isDone ? 'logged' : 'not logged'}`}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border py-2 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${activeClass} ${
                    day.isToday ? 'ring-2 ring-sky-500/60 dark:ring-sky-300/70' : ''
                  }`}
                >
                  <span className="font-mono text-[10px] uppercase">{day.shortLabel}</span>
                  <span className="material-symbols-outlined text-[18px]!" aria-hidden="true">
                    {day.isDone ? (isGood ? 'check_circle' : 'cancel') : 'radio_button_unchecked'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel index={isGood ? '03' : '02'}>Last 30 Days ({last30Count}/30)</SectionLabel>
          <div className="grid grid-cols-10 gap-1.5">
            {last30.map((day) => {
              const cellClass = day.isDone
                ? isGood
                  ? 'bg-sky-400 text-slate-950 dark:bg-sky-400'
                  : 'bg-rose-400/80 text-white'
                : 'bg-sky-100/60 text-slate-400 dark:bg-white/5 dark:text-sky-100/40';

              return (
                <div
                  key={day.date}
                  title={`${day.dayMonth}: ${day.isDone ? (isGood ? 'completed' : 'slip') : 'none'}`}
                  className={`flex h-8 items-center justify-center rounded-lg font-mono text-[10px] font-medium ${cellClass} ${
                    day.isToday ? 'ring-2 ring-slate-900 dark:ring-sky-300' : ''
                  }`}
                >
                  {day.dayMonth.split(' ')[0]}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HabitDetailModal;
