import { formatDayMonth } from '../lib/dates';

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const INTENSITY_CLASSES = [
  'bg-white/70 text-slate-500 dark:bg-white/[0.04] dark:text-sky-100/60',
  'bg-sky-400/20 text-slate-700 dark:bg-sky-400/20 dark:text-sky-100',
  'bg-sky-400/40 text-slate-900 dark:bg-sky-400/40 dark:text-white',
  'bg-sky-400/60 text-slate-950 dark:bg-sky-400/60 dark:text-slate-950',
  'bg-sky-400/80 text-slate-950 dark:bg-sky-400/80 dark:text-slate-950',
];

function ActivityHeatmap({ days, leadingBlanks }) {
  return (
    <div>
      <h2 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-sky-50">
        Last 30 Days
      </h2>
      <div className="mb-1 grid grid-cols-7 gap-1 text-center font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-sky-100/60">
        {WEEKDAY_HEADERS.map((label) => (
          <div key={label}>{label}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: leadingBlanks }, (_, index) => (
          <div key={`blank-${index}`} aria-hidden="true" />
        ))}
        {days.map((day) => {
          const dateLabel = formatDayMonth(day.date);
          const countText = day.count > 0 ? `${day.count} completed` : 'none completed';
          const summary = `${dateLabel}: ${countText}`;
          const intensityClass = INTENSITY_CLASSES[Math.min(day.count, 4)];
          const todayClass = day.isToday ? 'ring-2 ring-slate-900 dark:ring-sky-300' : '';

          return (
            <div
              key={day.date}
              title={summary}
              aria-label={summary}
              className={`flex min-h-14 flex-col justify-between rounded-lg p-1.5 ${intensityClass} ${todayClass}`}
            >
              <span className="text-[11px] font-medium leading-tight">{dateLabel}</span>
              {day.count > 0 && (
                <span className="mt-0.5 text-[10px] leading-tight opacity-85">
                  {day.count} completed
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ActivityHeatmap;
