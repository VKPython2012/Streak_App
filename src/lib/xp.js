import { getRunLengths, getStreakBonus, groupDoneDatesByHabit } from './streaks.js';

export const GOOD_BASE_XP = 10;
export const BAD_SLIP_XP = -5;
export const XP_PER_LEVEL = 100;

export function calculateHabitXP(type, doneDates) {
  if (!doneDates || doneDates.size === 0) {
    return 0;
  }

  if (type === 'bad') {
    return doneDates.size * BAD_SLIP_XP;
  }

  if (type === 'good') {
    let sum = 0;
    for (const { run } of getRunLengths(doneDates)) {
      sum += GOOD_BASE_XP + getStreakBonus(run);
    }
    return sum;
  }

  return 0;
}

export function calculateTotalXP(habits, logs) {
  const doneDatesByHabit = groupDoneDatesByHabit(logs);
  let sum = 0;

  for (const habit of habits) {
    const doneDates = doneDatesByHabit.get(habit.id);
    sum += calculateHabitXP(habit.type, doneDates);
  }

  return Math.max(0, sum);
}

export function calculateLevel(totalXP) {
  return Math.max(0, Math.floor(totalXP / XP_PER_LEVEL));
}

export function calculateXPIntoLevel(totalXP) {
  return totalXP % XP_PER_LEVEL;
}
