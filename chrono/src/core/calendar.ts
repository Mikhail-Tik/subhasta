/* core/calendar.ts — two calendars and the Russian way of writing a date in both.

   The package keeps dates in the new (Gregorian) style. Russia lived by the old (Julian) style until 1918, and the textbook writes
   both: «26 августа (7 сентября) 1812 г.» — old style first, new style in brackets. The line is built here from the machine date,
   so the two can never disagree. */

import type { HistoricalDate } from '../types/chronoglobe';

export interface Ymd { y: number; m: number; d: number }

const GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const NOM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const f = Math.floor;

export function parseIso(iso: string): Ymd {
  const m = /^(-?\d{1,4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error(`not a date: ${iso}`);
  return { y: +m[1]!, m: +m[2]!, d: +m[3]! };
}
const pad = (n: number, w = 2): string => String(n).padStart(w, '0');
export const toIso = (v: Ymd): string => `${pad(v.y, 4)}-${pad(v.m)}-${pad(v.d)}`;

/** Julian day number of a date of the new style. */
export function gregorianToJdn(v: Ymd): number {
  const a = f((14 - v.m) / 12), y = v.y + 4800 - a, m = v.m + 12 * a - 3;
  return v.d + f((153 * m + 2) / 5) + 365 * y + f(y / 4) - f(y / 100) + f(y / 400) - 32045;
}
export function jdnToGregorian(j: number): Ymd {
  const a = j + 32044, b = f((4 * a + 3) / 146097), c = a - f((146097 * b) / 4), d = f((4 * c + 3) / 1461), e = c - f((1461 * d) / 4), m = f((5 * e + 2) / 153);
  return { d: e - f((153 * m + 2) / 5) + 1, m: m + 3 - 12 * f(m / 10), y: 100 * b + d - 4800 + f(m / 10) };
}
/** The same day by the old style. */
export function jdnToJulian(j: number): Ymd {
  const c = j + 32082, d = f((4 * c + 3) / 1461), e = c - f((1461 * d) / 4), m = f((5 * e + 2) / 153);
  return { d: e - f((153 * m + 2) / 5) + 1, m: m + 3 - 12 * f(m / 10), y: d - 4800 + f(m / 10) };
}
export const isoToJdn = (iso: string): number => gregorianToJdn(parseIso(iso));
export const jdnToIso = (j: number): string => toIso(jdnToGregorian(j));
export const oldStyle = (iso: string): Ymd => jdnToJulian(isoToJdn(iso));

/** Coarser dates carry a representative day for sorting. Only day/hour precision can place evidence on a day. */
export const hasDocumentedDay = (date: HistoricalDate): boolean => date.precision === 'day' || date.precision === 'hour';

export function includesDocumentedDay(date: HistoricalDate, frameDay: number): boolean {
  const day = Math.floor(frameDay);
  return hasDocumentedDay(date) && isoToJdn(date.start) <= day && day <= isoToJdn(date.end ?? date.start);
}

/** Compare both ends of documented intervals. A month or year cannot establish proximity in days. */
export function withinDocumentedDays(a: HistoricalDate, b: HistoricalDate, days: number): boolean {
  return hasDocumentedDay(a) && hasDocumentedDay(b)
    && isoToJdn(a.start) <= isoToJdn(b.end ?? b.start) + days
    && isoToJdn(b.start) <= isoToJdn(a.end ?? a.start) + days;
}

export function dayOfYear(iso: string): number {
  const v = parseIso(iso);
  return isoToJdn(iso) - gregorianToJdn({ y: v.y, m: 1, d: 1 }) + 1;
}
/** "06:30" to 6.5; nothing to null. */
export function hoursOf(time?: string): number | null {
  if (!time) return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) throw new Error(`not a time: ${time}`);
  return +m[1]! + +m[2]! / 60;
}
export const formatHour = (h: number): string => { const t = Math.round(h * 60); return `${pad(f(t / 60) % 24)}:${pad(t % 60)}`; };

export type YearSuffix = ' г.' | ' года' | '';

/** One day in both styles: «26 августа (7 сентября) 1812 г.», «12 (24) июня 1812 г.», «25 декабря 1812 г. (6 января 1813 г.)».
    A cartridge whose calendar is one style (after February 1918, or outside Russia) passes `dual = false`: «7 сентября 1812 г.». */
export function formatDualDay(iso: string, suffix: YearSuffix = ' г.', dual = true): string {
  const n = parseIso(iso), o = oldStyle(iso);
  if (!dual) return `${n.d} ${GEN[n.m - 1]} ${n.y}${suffix}`;
  if (o.y !== n.y) return `${o.d} ${GEN[o.m - 1]} ${o.y}${suffix} (${n.d} ${GEN[n.m - 1]} ${n.y}${suffix})`;
  if (o.m !== n.m) return `${o.d} ${GEN[o.m - 1]} (${n.d} ${GEN[n.m - 1]}) ${n.y}${suffix}`;
  return `${o.d} (${n.d}) ${GEN[o.m - 1]} ${n.y}${suffix}`;
}
const span = (a: Ymd, b: Ymd): string => (a.m === b.m ? `${a.d}–${b.d} ${GEN[a.m - 1]}` : `${a.d} ${GEN[a.m - 1]} — ${b.d} ${GEN[b.m - 1]}`);
/** A day or a run of days in both styles: «4–6 (16–18) августа 1812 г.». */
export function formatDual(start: string, end?: string, suffix: YearSuffix = ' г.', dual = true): string {
  if (!end || end === start) return formatDualDay(start, suffix, dual);
  const n1 = parseIso(start), n2 = parseIso(end), o1 = oldStyle(start), o2 = oldStyle(end);
  if (!dual) return n1.y === n2.y ? `${span(n1, n2)} ${n1.y}${suffix}` : `${formatDualDay(start, suffix, false)} — ${formatDualDay(end, suffix, false)}`;
  if (o1.y !== n2.y || o1.y !== o2.y || n1.y !== n2.y) return `${formatDualDay(start, suffix)} — ${formatDualDay(end, suffix)}`;
  if (o1.m === o2.m && n1.m === n2.m && o1.m === n1.m) return `${o1.d}–${o2.d} (${n1.d}–${n2.d}) ${GEN[o1.m - 1]} ${n1.y}${suffix}`;
  return `${span(o1, o2)} (${span(n1, n2)}) ${n1.y}${suffix}`;
}
/** A month or a run of months, by the old style: «сентябрь — октябрь 1812 г.». */
export function formatMonths(start: string, end?: string, suffix: YearSuffix = ' г.', dual = true): string {
  const a = dual ? oldStyle(start) : parseIso(start), b = dual ? oldStyle(end ?? start) : parseIso(end ?? start);
  if (a.y !== b.y) return `${NOM[a.m - 1]} ${a.y}${suffix} — ${NOM[b.m - 1]} ${b.y}${suffix}`;
  return a.m === b.m ? `${NOM[a.m - 1]} ${a.y}${suffix}` : `${NOM[a.m - 1]} — ${NOM[b.m - 1]} ${a.y}${suffix}`;
}
