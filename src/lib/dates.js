function parseLocalDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function addDays(dateString, days) {
  const date = parseLocalDate(dateString);
  const nextDate = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  return getLocalDateString(nextDate);
}

export function getWeekdayIndex(dateString) {
  const date = parseLocalDate(dateString);
  return (date.getDay() + 6) % 7;
}

export function formatDayMonth(dateString) {
  const date = parseLocalDate(dateString);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

