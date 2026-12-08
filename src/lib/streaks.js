import { addDays, formatDayMonth, getWeekdayIndex } from './dates.js';

const SHORT_WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100];

export function groupDoneDatesByHabit(logs) {
  const map = new Map();
  for (const log of logs) {
    if (!map.has(log.habitId)) {
      map.set(log.habitId, new Set());
    }
    map.get(log.habitId).add(log.logDate);
  }
  return map;
}

export function calculateCurrentStreak(doneDates, today) {
  if (!doneDates || doneDates.size === 0) {
    return 0;
  }

  let currentDate = doneDates.has(today) ? today : addDays(today, -1);
  if (!doneDates.has(currentDate)) {
    return 0;
  }

  let streak = 0;
  while (doneDates.has(currentDate)) {
    streak += 1;
    currentDate = addDays(currentDate, -1);
  }

  return streak;
}

export function getRunLengths(doneDates) {
  if (!doneDates || doneDates.size === 0) {
    return [];
  }

  const sortedDates = Array.from(doneDates).sort();
  const result = [];
  let currentRun = 0;

  for (let i = 0; i < sortedDates.length; i++) {
    const date = sortedDates[i];
    if (i > 0 && addDays(sortedDates[i - 1], 1) === date) {
      currentRun += 1;
    } else {
      currentRun = 1;
    }
    result.push({ date, run: currentRun });
  }

  return result;
}

export function calculateBestStreak(doneDates) {
  const runs = getRunLengths(doneDates);
  if (runs.length === 0) {
    return 0;
  }

  return Math.max(...runs.map((r) => r.run));
}

export function getStreakBonus(streak) {
  if (streak >= 14) {
    return 15;
  }
  if (streak >= 7) {
    return 10;
  }
  if (streak >= 3) {
    return 5;
  }
  return 0;
}

export function getNextBonusTier(streak) {
  if (streak < 3) {
    return { threshold: 3, bonus: 5 };
  }
  if (streak < 7) {
    return { threshold: 7, bonus: 10 };
  }
  if (streak < 14) {
    return { threshold: 14, bonus: 15 };
  }
  return null;
}

export function isStreakMilestone(streak) {
  return STREAK_MILESTONES.includes(streak);
}

export function getRecentDaysStatus(doneDates, today, count = 7) {
  const days = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset);
    days.push({
      date,
      shortLabel: SHORT_WEEKDAYS[getWeekdayIndex(date)],
      dayMonth: formatDayMonth(date),
      isDone: doneDates ? doneDates.has(date) : false,
      isToday: date === today,
    });
  }
  return days;
}
