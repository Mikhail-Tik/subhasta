/* tests/hardening.test.ts — the demo's path through 1812 held by tests: the room's addresses, the clock's steps at the ends of the
   film, the same frame by seeking and by playing, every chapter reached by its link, a ground's permanent link refused when it is
   wrong, the dates in one style and across the new year, a cartridge refused when it is not one, and the questions' score. */
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { keyAt, sampleFrame } from '../src/core/frame';
import { Clock } from '../src/core/clock';
import { groundAddress, readGroundAddress } from '../src/core/groundAddress';
import { formatDual, formatDualDay, formatHour, formatMonths, hoursOf } from '../src/core/calendar';
import { award, newScore } from '../src/core/pauses';
import { hashOf, pinsOf, routeOfHash, type Route } from '../src/ui/roomdoor';
import { Resolution } from '../src/field3d/shared/quality';
import { readAddress, readPlace } from '../src/core/address';
import { GROUNDS } from '../src/data/eras';
import { readGrounds } from '../src/field3d/manifest';

const ix = loadEra(era1812);
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

describe('the room’s addresses', () => {
  it('read back every kind of page they write, a comparison included', () => {
    const routes: Route[] = [
      { kind: 'day' }, { kind: 'exam' }, { kind: 'doc', id: 'n-x' }, { kind: 'person', id: 'kutuzov' }, { kind: 'unit', id: 'u-1' },
      { kind: 'weapon', id: 'musket-1808' }, { kind: 'weapon', id: 'musket-1808', with: 'charleville-1777' },
      { kind: 'uniform', id: 'ru-guard-hussar' }, { kind: 'uniform', id: 'ru-guard-hussar', with: 'fr-chasseur' },
      { kind: 'battle', id: 'borodino' }, { kind: 'event', id: 'e-1' }, { kind: 'index', what: 'docs' },
    ];
    for (const r of routes) expect(routeOfHash('#' + hashOf(r))).toEqual(r);
  });
  it('are not taken for the other addresses of the page, nor for a chapter', () => {
    for (const h of ['#plan-borodino', '#ground-borodino-d1812-09-07-1030', '#film-borodino', '#day-borodino', '#scene-x', '#bench', '#p-', ''])
      expect(routeOfHash(h)).toBeNull();
    for (const c of ix.chapters) expect(routeOfHash('#' + c.id)).toBeNull();
  });
  it('decode an id, refuse a broken one, and open the library’s home for an unknown index', () => {
    expect(routeOfHash('#p-%D0%BA')).toEqual({ kind: 'person', id: 'к' });
    expect(routeOfHash('#p-%E0%A4%A')).toBeNull();
    expect(routeOfHash('#i-bogus')).toEqual({ kind: 'index', what: 'home' });
  });
  it('put a pin only where a region speaks, once, and never more pins than documents', () => {
    const regions = new Set(ix.regions.map((r) => r.id));
    ix.chapters.forEach((_, k) => {
      const pins = pinsOf(ix, k);
      expect(new Set(pins.map((p) => p.id)).size).toBe(pins.length);
      for (const p of pins) { expect(p.count).toBeGreaterThan(0); expect(regions.has(p.id)).toBe(true); }
      expect(pins.reduce((s, p) => s + p.count, 0)).toBeLessThanOrEqual(ix.gridOf(k).length);
    });
  });
});

describe('the clock at the ends of the film', () => {
  it('«next» in the last scene goes to the end, never back', () => {
    const last = ix.beats[ix.beats.length - 1]!;
    const c = new Clock(ix, (last.t + 1) / 2);
    c.step(1);
    expect(c.aim).toBe(1);
    const end = new Clock(ix, 1);
    end.step(1);
    expect(end.aim).toBe(1);
    expect(end.busy).toBe(false);
  });
  it('«back» from the middle of a scene goes to its start, and from its start to the scene before', () => {
    /* a scene long enough to have a middle past the clock's restart margin (0.004 of the film): the film grows, so the
       first such scene from the fourth on, and a point just past that margin rather than the scene's half */
    const past = 0.0045;
    const k = ix.beats.findIndex((b, j) => j >= 3 && j + 1 < ix.beats.length && ix.beats[j + 1]!.t - b.t > past + 0.0005);
    expect(k).toBeGreaterThanOrEqual(3);
    const b3 = ix.beats[k]!.t;
    const mid = new Clock(ix, b3 + past);
    mid.step(-1);
    expect(mid.aim).toBe(b3);
    const at = new Clock(ix, b3);
    at.step(-1);
    expect(at.aim).toBe(ix.beats[k - 1]!.t);
    const first = new Clock(ix, 0);
    first.step(-1);
    expect(first.aim).toBe(0);
    expect(first.busy).toBe(false);
  });
  it('plays again from the start once it has reached the end', () => {
    const c = new Clock(ix, 1);
    c.play();
    expect(c.t).toBe(0);
    expect(c.playing).toBe(true);
  });
});

describe('a link gives the frame that playing gives', () => {
  const settle = (c: Clock): void => { for (let i = 0; i < 400 && c.busy; i++) c.update(0.05); };
  it('seeking to a moment draws the same frame as the moment itself', () => {
    const c = new Clock(ix, 0);
    c.scrubTo(0.37);
    settle(c);
    expect(c.t).toBeCloseTo(0.37, 6);
    expect(JSON.stringify(c.frame)).toBe(JSON.stringify(sampleFrame(ix, c.t)));
  });
  it('a seek in the middle of a flight leaves nothing of the flight in the frame', () => {
    const c = new Clock(ix, 0);
    c.flyTo(0.8);
    for (let i = 0; i < 10; i++) c.update(1 / 30);
    c.scrubTo(0.37);
    settle(c);
    expect(JSON.stringify(c.frame)).toBe(JSON.stringify(sampleFrame(ix, c.t)));
  });
  it('every chapter is reached by its own start', () => {
    ix.chapters.forEach((ch, k) => {
      expect(sampleFrame(ix, ch.timelineStart).chapterIndex).toBe(k);
      expect(keyAt(ix, ch.timelineStart)).toBe(ix.beats.findIndex((b) => b.chapterIndex === k));
    });
  });
});

describe('a ground’s permanent link', () => {
  const b = ix.fields.get('borodino')!;
  it('is written and read back, eyes or none', () => {
    expect(groundAddress(b, 630, 'kutuzov')).toBe('#ground-borodino-d1812-09-07-1030-kutuzov');
    expect(groundAddress(b, 630, '')).toBe('#ground-borodino-d1812-09-07-1030');
    expect(readGroundAddress('#ground-borodino-d1812-09-07-1030', ix.fields)).toMatchObject({ id: 'borodino', minutes: 630, eyes: '' });
    expect(groundAddress(b, -0.5, '')).toBe('#ground-borodino-d1812-09-06-2359');
  });
  it('is refused when its day, hour or battle is not one', () => {
    for (const h of ['#ground-borodino-d1812-02-30-1030', '#ground-borodino-d1812-09-07-2400', '#ground-nowhere-d1812-09-07-1030', '#ground-borodino-1030-visitor'])
      expect(readGroundAddress(h, ix.fields)).toBeUndefined();
  });
});

describe('dates', () => {
  it('in one style, and across the new year in both', () => {
    expect(formatDualDay('1812-09-07', ' г.', false)).toBe('7 сентября 1812 г.');
    expect(formatDual('1812-09-10', '1812-09-14', ' г.', false)).toBe('10–14 сентября 1812 г.');
    expect(formatDual('1812-08-29', '1812-09-02', ' г.', false)).toBe('29 августа — 2 сентября 1812 г.');
    expect(formatDual('1812-12-30', '1813-01-02', ' г.', false)).toBe('30 декабря 1812 г. — 2 января 1813 г.');
    expect(formatDual('1812-12-30', '1813-01-10')).toBe('18 (30) декабря 1812 г. — 29 декабря 1812 г. (10 января 1813 г.)');
    expect(formatMonths('1812-09-05')).toBe('август 1812 г.');
    expect(formatMonths('1812-09-05', undefined, ' г.', false)).toBe('сентябрь 1812 г.');
  });
  it('hours never read 24:00', () => {
    expect(formatHour(5.3)).toBe('05:18');
    expect(formatHour(23.9999)).toBe('00:00');
    expect(hoursOf('6:30')).toBe(6.5);
    expect(hoursOf(undefined)).toBeNull();
    expect(() => hoursOf('6.30')).toThrow(/not a time/);
  });
});

describe('a cartridge that is not one', () => {
  it('is refused with a sentence, not drawn half', () => {
    expect(() => loadEra(null as never)).toThrow(/Картридж не прочитан/);
    expect(() => loadEra(Object.assign(copy(era1812) as object, { schemaVersion: '9.9' }) as never)).toThrow(/Картридж не прочитан/);
    expect(() => loadEra(Object.assign(copy(era1812) as object, { chapters: [] }) as never)).toThrow(/Картридж не прочитан/);
  });
});

describe('the questions’ score', () => {
  it('a run of right answers is worth at most half as much again, and speed at most half', () => {
    let s = newScore(1);
    for (let i = 0; i < 7; i++) s = award(s, 1000, true, 0, 20);
    expect(s.points).toEqual([9000]);
    expect(award(newScore(1), 1000, true, 99, 20).points).toEqual([1500]);
    expect(award(newScore(1), 1000, true, -5, 20).points).toEqual([1000]);
    const wrong = award(award(newScore(2), 1000, true, 0, 20), 1000, false, 0, 20);
    expect(wrong.streak).toEqual([1, 0]);
    expect(wrong.turn).toBe(0);
  });
});

describe('the picture on a desktop', () => {
  it('is drawn at the screen’s own size by «auto», and falls back to the old budget only when the GPU is slow', () => {
    const r = new Resolution('auto', false, false);
    expect(r.tier).toBe('mid');
    expect(r.ratio(1920, 1080, 1)).toBe(1);
    expect(r.ratio(2560, 1440, 2)).toBeCloseTo(Math.sqrt(3_700_000 / (2560 * 1440)), 6);
    expect(r.ratio(3008, 1692, 2)).toBeCloseTo(Math.sqrt(3_700_000 / (3008 * 1692)), 6);
    for (let i = 0; i < 40; i++) r.sample(40);
    expect(r.scale).toBeCloseTo(0.6, 6);
    const worst = (r.ratio(1920, 1080, 1) * r.scale) ** 2 * 1920 * 1080;
    expect(worst).toBeLessThanOrEqual(1_350_000 * 1.05);
  });
  it('keeps the phone, the tablet, a software renderer and a chosen tier as they were', () => {
    expect(new Resolution('auto', false, true).ratio(1170, 2532, 3)).toBeCloseTo(Math.sqrt(800_000 / (1170 * 2532)), 6);
    expect(new Resolution('auto', true, false).ratio(1920, 1080, 1)).toBeCloseTo(Math.sqrt(220_000 / (1920 * 1080)), 6);
    expect(new Resolution('mid', false, false).ratio(1920, 1080, 1)).toBeCloseTo(Math.sqrt(1_350_000 / (1920 * 1080)), 6);
  });
});

describe('the other forms of a link', () => {
  const battles = readGrounds(GROUNDS['war-1812']).map((g) => g.battleId);
  it('name every measured battlefield, the ones with a season in their id too', () => {
    expect(battles).toEqual(expect.arrayContaining(['borodino', 'paris-1812', 'senate-1825']));
    for (const id of battles) {
      expect(readAddress(`#ground-${id}`)).toEqual({ kind: 'ground', battle: id, eyes: '' });
      expect(readAddress(`#ground-${id}-1030-kutuzov`)).toEqual({ kind: 'ground', battle: id, time: '1030', eyes: 'kutuzov' });
      expect(readAddress(`#plan-${id}`)).toEqual({ kind: 'plan', battle: id });
      expect(readAddress(`#plan-${id}-0600`)).toEqual({ kind: 'plan', battle: id, time: '0600' });
      expect(readPlace(`#film-${id}`)).toEqual({ kind: 'place', how: 'film', id });
      expect(readPlace(`#read-${id}`)).toEqual({ kind: 'place', how: 'read', id });
    }
  });
  it('read «Связи», a film, a scene, and nothing else', () => {
    expect(readAddress('#links-person-kutuzov')).toEqual({ kind: 'links', ref: { kind: 'person', id: 'kutuzov' } });
    expect(readAddress('#film')).toEqual({ kind: 'film' });
    expect(readAddress('#film-borodino')).toEqual({ kind: 'film', battle: 'borodino' });
    expect(readAddress('#ground')).toEqual({ kind: 'ground', eyes: '' });
    expect(readAddress('#scene-raevsky-battery')).toEqual({ kind: 'scene', id: 'raevsky-battery' });
    for (const h of ['', '#', '#borodino', '#p-kutuzov', '#plan-', '#ground-borodino-d1812-09-07-1030', '#scene-', '#links-person-', '#film-Borodino', '#plan-borodino-10:30'])
      expect(readAddress(h)).toBeNull();
    expect(readPlace('#read-')).toBeNull();
    expect(readPlace('#film')).toBeNull();
  });
});
