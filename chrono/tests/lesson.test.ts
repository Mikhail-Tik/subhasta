import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { lessonDate, locateStop } from '../src/core/lesson';
import { CARTRIDGES, LESSONS, DEFAULT_CARTRIDGE } from '../src/data/eras';

describe('guided readings', () => {
  const ix = loadEra(CARTRIDGES[DEFAULT_CARTRIDGE]);
  const lesson = LESSONS[DEFAULT_CARTRIDGE]!;
  const stops = lesson.stops.map((s) => locateStop(ix, s));

  it('uses recorded locations and keeps the report date separate from Kutuzov’s location', () => {
    expect(stops[0]!.date).toBe('1812-09-07');
    expect(stops[0]!.node!.date.start).toBe('1812-09-08');
    expect(stops[0]!.lat).toBe(ix.people.get('kutuzov')!.stops![0]!.place.coord.lat);
    expect(stops[0]!.date).toBe(stops[1]!.date);
    expect(stops[0]!.lng).not.toBe(stops[1]!.lng);
    expect(stops[3]!.date).toBe(stops[4]!.date);
    expect(stops[4]!.lng).toBeLessThan(0);
  });
  it('keeps the Gregorian day shared between continents and labels the local calendar', () => {
    expect(lessonDate('1812-09-14', 'en', true)).toBe('14 Sept 1812 · 2 Sept Old Style');
    expect(lessonDate('1812-09-14', 'en', false)).toBe('14 Sept 1812 · Gregorian');
    expect(lessonDate('1812-09-14', 'ru', true)).toContain('1812');
  });
  it('resolves every evidence link from the cartridge and provides feedback in both languages', () => {
    for (const stop of stops) {
      for (const p of stop.citations) expect(ix.source(p.sourceId), p.sourceId).toBeDefined();
      if (stop.thenNow) expect(ix.source(stop.thenNow.sourceId)?.url).toMatch(/^https:/);
      for (const lang of ['ru','en'] as const) for (const key of ['place','voice','reading','text'] as const) expect(stop[key][lang]).toBeTruthy();
    }
    expect(lesson.answers.filter((a) => a.correct)).toHaveLength(1);
    for (const a of lesson.answers) expect(a.feedback.en && a.feedback.ru).toBeTruthy();
  });
});
