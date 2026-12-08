import { getRunLengths, getStreakBonus, groupDoneDatesByHabit } from './streaks.js';

export const GOOD_BASE_XP = 10;
export const BAD_SLIP_XP = -5;
export const XP_PER_LEVEL = 100;

export function calculateTotalXP(habits, logs) {
  const doneDatesByHabit = groupDoneDatesByHabit(logs);
  let sum = 0;

  for (const habit of habits) {
    const doneDates = doneDatesByHabit.get(habit.id);
    if (!doneDates || doneDates.size === 0) {
      continue;
    }

    if (habit.type === 'bad') {
      sum += doneDates.size * BAD_SLIP_XP;
    } else if (habit.type === 'good') {
      const runs = getRunLengths(doneDates);
      for (const { run } of runs) {
        sum += GOOD_BASE_XP + getStreakBonus(run);
      }
    }
  }

  return Math.max(0, sum);
}

export function calculateLevel(totalXP) {
  return Math.max(0, Math.floor(totalXP / XP_PER_LEVEL));
}

export function calculateXPIntoLevel(totalXP) {
  return totalXP % XP_PER_LEVEL;
}
