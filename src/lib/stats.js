import { addDays, getWeekdayIndex } from './dates.js';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function getGoodCompletionCountsByDate(habits, logs) {
  const goodHabitIds = new Set(
    habits.filter((habit) => habit.type === 'good').map((habit) => habit.id),
  );
  const counts = new Map();

  for (const log of logs) {
    if (!goodHabitIds.has(log.habitId)) {
      continue;
    }
    counts.set(log.logDate, (counts.get(log.logDate) ?? 0) + 1);
  }

  return counts;
}

export function getWeekDays(countsByDate, today) {
  const monday = addDays(today, -getWeekdayIndex(today));

  return WEEKDAY_LABELS.map((label, index) => {
    const date = addDays(monday, index);
    const count = date > today ? 0 : (countsByDate.get(date) ?? 0);

    return {
      date,
      label,
      count,
      isToday: date === today,
    };
  });
}

export function getBreakdown(habits, logs) {
  const typeById = new Map(habits.map((habit) => [habit.id, habit.type]));
  let good = 0;
  let bad = 0;

  for (const log of logs) {
    const type = typeById.get(log.habitId);
    if (type === 'good') {
      good += 1;
    } else if (type === 'bad') {
      bad += 1;
    }
  }

  const total = good + bad;
  const goodPercent = total === 0 ? 0 : Math.round((good / total) * 100);
  const badPercent = total === 0 ? 0 : 100 - goodPercent;

  return { good, bad, total, goodPercent, badPercent };
}

export function getLast30Days(countsByDate, today) {
  const days = [];

  for (let i = 0; i < 30; i += 1) {
    const date = addDays(today, i - 29);
    days.push({
      date,
      count: countsByDate.get(date) ?? 0,
      isToday: date === today,
    });
  }

  const leadingBlanks = getWeekdayIndex(days[0].date);

  return { days, leadingBlanks };
}
