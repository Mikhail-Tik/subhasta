/* R-10: Russia went over to the new style on 1 (14) February 1918 — from that day a date has one style, whatever the cartridge's calendar. */
import { describe, expect, it } from 'vitest';
import { formatDual, formatDualDay, formatMonths } from '../src/core/calendar';

describe('the calendar reform of 1918', () => {
  it('a day before the reform is in both styles, from the reform in the new one', () => {
    expect(formatDualDay('1918-02-13')).toBe('31 января (13 февраля) 1918 г.');
    expect(formatDualDay('1918-02-14')).toBe('14 февраля 1918 г.');
    expect(formatDualDay('1918-07-17')).toBe('17 июля 1918 г.');
  });
  it('a run across the reform: the old end in both styles, the new end in its one', () => {
    expect(formatDual('1918-01-08', '1918-03-11')).toBe('26 декабря 1917 г. (8 января 1918 г.) — 11 марта 1918 г.');
    expect(formatDual('1918-04-26', '1918-08-02')).toBe('26 апреля — 2 августа 1918 г.');
    expect(formatDual('1918-08-08', '1924-01-21')).toBe('8 августа 1918 г. — 21 января 1924 г.');
  });
  it('months after the reform are the new style\'s', () => {
    expect(formatMonths('1918-07-01', '1918-08-15')).toBe('июль — август 1918 г.');
  });
  it('1812 is untouched', () => {
    expect(formatDual('1812-09-07')).toBe('26 августа (7 сентября) 1812 г.');
  });
});
