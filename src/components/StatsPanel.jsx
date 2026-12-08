import { useMemo } from 'react';
import ActivityHeatmap from './ActivityHeatmap';
import BreakdownBar from './BreakdownBar';
import StreakLeaderboard from './StreakLeaderboard';
import WeeklyChart from './WeeklyChart';
import {
  getBreakdown,
  getGoodCompletionCountsByDate,
  getLast30Days,
  getWeekDays,
} from '../lib/stats';

const BOX_CLASSES =
  'rounded-2xl border border-sky-100 bg-sky-50/70 p-4 dark:border-sky-900/50 dark:bg-white/5';

function StatsPanel({ habits, logs, doneDatesByHabit, today, onSelectHabit }) {
  const countsByDate = useMemo(() => getGoodCompletionCountsByDate(habits, logs), [habits, logs]);
  const weekDays = useMemo(() => getWeekDays(countsByDate, today), [countsByDate, today]);
  const breakdown = useMemo(() => getBreakdown(habits, logs), [habits, logs]);
  const last30 = useMemo(() => getLast30Days(countsByDate, today), [countsByDate, today]);

  return (
    <div className="flex flex-col gap-4">
      <div className={BOX_CLASSES}>
        <WeeklyChart days={weekDays} />
      </div>
      <div className={BOX_CLASSES}>
        <BreakdownBar breakdown={breakdown} />
      </div>
      <div className={BOX_CLASSES}>
        <ActivityHeatmap days={last30.days} leadingBlanks={last30.leadingBlanks} />
      </div>
      <div className={BOX_CLASSES}>
        <StreakLeaderboard
          habits={habits}
          doneDatesByHabit={doneDatesByHabit}
          today={today}
          onSelectHabit={onSelectHabit}
        />
      </div>
    </div>
  );
}

export default StatsPanel;
