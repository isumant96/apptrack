import { describe, expect, it } from 'vitest';
import { daysFromToday, formatDate, fromInputDate, relativeDay, toInputDate } from '../utils/date';

describe('date utils', () => {
  it('round-trips a date input value without shifting the day', () => {
    expect(toInputDate(fromInputDate('2026-03-01'))).toBe('2026-03-01');
  });

  it('handles empty and invalid values', () => {
    expect(toInputDate(null)).toBe('');
    expect(toInputDate('not a date')).toBe('');
    expect(formatDate(null)).toBe('—');
  });

  it('describes days relative to today', () => {
    const DAY = 24 * 60 * 60 * 1000;
    expect(daysFromToday(new Date())).toBe(0);
    expect(relativeDay(new Date())).toBe('Today');
    expect(relativeDay(new Date(Date.now() + 3 * DAY))).toBe('In 3 days');
    expect(relativeDay(new Date(Date.now() - DAY))).toBe('1 day overdue');
  });
});
