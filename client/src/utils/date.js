const DAY_MS = 24 * 60 * 60 * 1000;
const pad = (n) => String(n).padStart(2, '0');

/** Date -> 'YYYY-MM-DD' in the user's local time (for <input type="date">). */
export function toInputDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 'YYYY-MM-DD' -> ISO string at local midnight, so the day doesn't shift across timezones. */
export function fromInputDate(value) {
  return new Date(`${value}T00:00:00`).toISOString();
}

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

/** Whole days from today to `value` (negative = in the past). */
export function daysFromToday(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(value);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / DAY_MS);
}

export function relativeDay(value) {
  const days = daysFromToday(value);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days} days`;
  const overdue = -days;
  return `${overdue} day${overdue === 1 ? '' : 's'} overdue`;
}
