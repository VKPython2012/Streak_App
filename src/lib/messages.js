const DAILY_MESSAGES = [
  'Small currents carve deep canyons. Show up today.',
  'Calm waters still move forward — one check at a time.',
  'Consistency is the tide that lifts every level.',
  'Miss a wave, catch the next. Never quit the swim.',
  'Depth comes from days stacked quietly together.',
  'Steady strokes beat frantic sprints.',
  'Every habit logged today echoes into tomorrow.',
];

export function getDailyMessage(dateString) {
  let hash = 0;
  for (let i = 0; i < dateString.length; i += 1) {
    hash = (hash * 31 + dateString.charCodeAt(i)) >>> 0;
  }
  return DAILY_MESSAGES[hash % DAILY_MESSAGES.length];
}
