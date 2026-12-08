import { addDays } from './dates.js';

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
