import { describe, expect, it } from 'vitest';
import { dayOfYear, formatDual, formatDualDay, formatMonths, includesDocumentedDay, isoToJdn, jdnToIso, oldStyle, withinDocumentedDays } from '../src/core/calendar';
import { declination, sunAltitude, sunriseSunset } from '../src/core/sun';
import { distanceKm, lerpAngle, llToVec, slerp, vecToLl } from '../src/core/math';

describe('the calendar', () => {
  it('turns the new style into the old', () => {
    expect(oldStyle('1812-09-07')).toEqual({ y: 1812, m: 8, d: 26 });
    expect(oldStyle('1812-06-24')).toEqual({ y: 1812, m: 6, d: 12 });
    expect(oldStyle('1813-01-06')).toEqual({ y: 1812, m: 12, d: 25 });
    expect(oldStyle('1917-11-07')).toEqual({ y: 1917, m: 10, d: 25 });   // thirteen days by the twentieth century
  });
  it('goes there and back', () => {
    for (const d of ['1812-02-29', '1812-12-31', '1813-01-01', '1380-09-16', '2022-12-31']) expect(jdnToIso(isoToJdn(d))).toBe(d);
  });
  it('writes a day as the textbook does', () => {
    expect(formatDualDay('1812-09-07')).toBe('26 августа (7 сентября) 1812 г.');
    expect(formatDualDay('1812-06-24')).toBe('12 (24) июня 1812 г.');
    expect(formatDualDay('1813-01-06')).toBe('25 декабря 1812 г. (6 января 1813 г.)');
    expect(formatDualDay('1812-10-24', '')).toBe('12 (24) октября 1812');
  });
  it('writes a run of days and of months', () => {
    expect(formatDual('1812-08-16', '1812-08-18')).toBe('4–6 (16–18) августа 1812 г.');
    expect(formatDual('1812-09-13', '1812-09-14')).toBe('1–2 (13–14) сентября 1812 г.');
    expect(formatDual('1812-09-10', '1812-09-14')).toBe('29 августа — 2 сентября (10–14 сентября) 1812 г.');
    expect(formatMonths('1812-09-14', '1812-10-18')).toBe('сентябрь — октябрь 1812 г.');
  });
  it('uses documented days for film links and same-day evidence', () => {
    const first = '1812-07-01', jdn = isoToJdn(first);
    const day = { start: first, precision: 'day' } as const;
    const range = { ...day, end: '1812-07-04' } as const;
    for (const precision of ['month', 'season', 'year'] as const) {
      const approximate = { start: first, precision } as const;
      expect(includesDocumentedDay(approximate, jdn)).toBe(false);
      expect(withinDocumentedDays(day, approximate, 2)).toBe(false);
      expect(withinDocumentedDays(approximate, day, 2)).toBe(false);
    }
    expect(includesDocumentedDay(day, jdn + 0.99)).toBe(true);
    expect(includesDocumentedDay(day, jdn + 1)).toBe(false);
    expect(includesDocumentedDay(range, jdn + 3.75)).toBe(true);
    expect(withinDocumentedDays(range, { start: '1812-07-06', precision: 'hour' }, 2)).toBe(true);
    expect(withinDocumentedDays(range, { start: '1812-07-07', precision: 'day' }, 2)).toBe(false);
  });
  it('counts the days of a year', () => {
    expect(dayOfYear('1812-01-01')).toBe(1);
    expect(dayOfYear('1812-09-07')).toBe(251);      // a leap year
  });
});

describe('the sun', () => {
  it('stands where the season puts it', () => {
    expect(declination(172)).toBeGreaterThan(23);   // midsummer
    expect(Math.abs(declination(265))).toBeLessThan(1.5);   // the autumn equinox
  });
  it('rises over Borodino when the record says', () => {
    const { rise, set } = sunriseSunset(251, 55.52);
    expect(rise).toBeGreaterThan(5.1); expect(rise).toBeLessThan(5.6);     // the record: 05:18
    expect(set).toBeGreaterThan(18.4); expect(set).toBeLessThan(18.9);     // the record: 18:37
    expect(Math.abs(sunAltitude(251, rise, 55.52, 35.82))).toBeLessThan(0.5);
    expect(sunAltitude(251, 12, 55.52, 35.82)).toBeGreaterThan(38);
  });
});

describe('the sphere', () => {
  it('keeps places where they are', () => {
    const p = vecToLl(llToVec(55.5258, 35.8211));
    expect(p.lat).toBeCloseTo(55.5258, 6); expect(p.lng).toBeCloseTo(35.8211, 6);
    expect(distanceKm({ lat: 55.752, lng: 37.6175 }, { lat: 55.5258, lng: 35.8211 })).toBeGreaterThan(105);
    expect(distanceKm({ lat: 55.752, lng: 37.6175 }, { lat: 55.5258, lng: 35.8211 })).toBeLessThan(125);
  });
  it('goes the short way round', () => {
    expect(lerpAngle(350, 10, 0.5)).toBeCloseTo(360, 6);
    expect(lerpAngle(10, 350, 0.5)).toBeCloseTo(0, 6);
    const mid = vecToLl(slerp(llToVec(0, 0), llToVec(0, 90), 0.5));
    expect(mid.lng).toBeCloseTo(45, 6);
  });
});
