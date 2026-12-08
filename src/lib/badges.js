export function evaluateBadges({ habits, logs, level, bestStreak, todayDone, todayTotal }) {
  const goodHabitIds = new Set(habits.filter((h) => h.type === 'good').map((h) => h.id));
  const goodTotalLogs = logs.reduce(
    (count, log) => (goodHabitIds.has(log.habitId) ? count + 1 : count),
    0,
  );

  const defs = [
    {
      id: 'first-ripple',
      title: 'First Ripple',
      description: 'Complete your first good habit',
      icon: 'water_drop',
      current: Math.min(goodTotalLogs, 1),
      target: 1,
      unlocked: goodTotalLogs >= 1,
    },
    {
      id: 'spark-3',
      title: 'Streak Spark',
      description: 'Reach a 3-day streak (+5xp tier)',
      icon: 'local_fire_department',
      current: Math.min(bestStreak, 3),
      target: 3,
      unlocked: bestStreak >= 3,
    },
    {
      id: 'tide-7',
      title: 'Tide Rider',
      description: 'Reach a 7-day streak (+10xp tier)',
      icon: 'surfing',
      current: Math.min(bestStreak, 7),
      target: 7,
      unlocked: bestStreak >= 7,
    },
    {
      id: 'deep-14',
      title: 'Deep Diver',
      description: 'Reach a 14-day streak (+15xp max tier)',
      icon: 'scuba_diving',
      current: Math.min(bestStreak, 14),
      target: 14,
      unlocked: bestStreak >= 14,
    },
    {
      id: 'abyss-30',
      title: 'Abyssal Legend',
      description: 'Reach a 30-day streak on one habit',
      icon: 'workspace_premium',
      current: Math.min(bestStreak, 30),
      target: 30,
      unlocked: bestStreak >= 30,
    },
    {
      id: 'perfect-tide',
      title: 'Perfect Tide',
      description: 'Complete every active good habit in one day',
      icon: 'verified',
      current: todayDone,
      target: Math.max(1, todayTotal),
      unlocked: todayTotal > 0 && todayDone === todayTotal,
    },
    {
      id: 'steady-25',
      title: 'Steady Current',
      description: 'Log 25 good habit completions',
      icon: 'waves',
      current: Math.min(goodTotalLogs, 25),
      target: 25,
      unlocked: goodTotalLogs >= 25,
    },
    {
      id: 'explorer-5',
      title: 'Manta Horizon',
      description: 'Reach Level 5 (500 m depth)',
      icon: 'explore',
      current: Math.min(level, 5),
      target: 5,
      unlocked: level >= 5,
    },
    {
      id: 'guardian-8',
      title: 'Whale Sanctuary',
      description: 'Reach Level 8 (800 m depth)',
      icon: 'sailing',
      current: Math.min(level, 8),
      target: 8,
      unlocked: level >= 8,
    },
  ];

  const badges = defs.map((badge) => ({
    ...badge,
    progressPercent: Math.min(100, Math.round((badge.current / badge.target) * 100)),
  }));

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return {
    badges,
    unlockedCount,
    totalCount: badges.length,
  };
}
