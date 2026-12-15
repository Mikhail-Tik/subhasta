import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { sampleFrame } from '../src/core/frame';
import { Clock } from '../src/core/clock';
import { distanceKm } from '../src/core/math';

const ix = loadEra(era1812);
/* a step is about a twenty-third of a second of the film at its own pace (6000 steps for the 256 s of the film of 1812 alone) */
const N = Math.round(ix.seconds * 23.4);

describe('a frame', () => {
  it('shows a place with its own coordinates and runs with the camera between two places', () => {
    for (const key of ix.beats) {
      const held = sampleFrame(ix, key.t + 1e-6);
      expect(held.where.name).toBe(key.where.name);
      expect(held.at).toEqual({ lat: key.where.coord.lat, lng: key.where.coord.lng });
    }
    /* in the middle of a flight no name is up, and the figures are the camera's */
    const a = ix.beats[2]!, b = ix.beats[3]!;
    const mid = sampleFrame(ix, b.t - (b.t - a.t) * 0.46 * 0.5);
    expect(mid.titles).toBe(0);
    expect(distanceKm(mid.at, mid.pose)).toBeLessThan(0.5);
  });
  it('is the same whenever it is asked for', () => {
    expect(JSON.stringify(sampleFrame(ix, 0.4321))).toBe(JSON.stringify(sampleFrame(ix, 0.4321)));
  });
  it('never jumps: the camera moves by small steps along the whole film', () => {
    let prev = sampleFrame(ix, 0).pose, worst = { km: 0, dist: 0, pitch: 0, bearing: 0 };
    for (let i = 1; i <= N; i++) {
      const p = sampleFrame(ix, i / N).pose;
      const km = distanceKm(prev, p), turn = Math.abs(((p.bearing - prev.bearing + 540) % 360) - 180);
      worst = { km: Math.max(worst.km, km), dist: Math.max(worst.dist, Math.abs(p.distance / prev.distance - 1)), pitch: Math.max(worst.pitch, Math.abs(p.pitch - prev.pitch)), bearing: Math.max(worst.bearing, turn) };
      prev = p;
    }
    /* one step is about a twentieth of a second at the film's own pace */
    expect(worst.km).toBeLessThan(18);
    expect(worst.dist).toBeLessThan(0.03);
    expect(worst.pitch).toBeLessThan(0.6);
    expect(worst.bearing).toBeLessThan(3.5);
  });
  it('keeps the camera above the ground and the calendar going forwards', () => {
    let day = -Infinity;
    for (let i = 0; i <= N; i++) {
      const f = sampleFrame(ix, i / N);
      expect(f.pose.distance).toBeGreaterThan(150);
      expect(f.pose.pitch).toBeGreaterThan(10); expect(f.pose.pitch).toBeLessThan(70);
      expect(f.day).toBeGreaterThanOrEqual(day - 1e-9); day = f.day;
      expect(f.titles).toBeGreaterThanOrEqual(0); expect(f.titles).toBeLessThanOrEqual(1);
    }
  });
  it('tells what, where and when at the first and the last second', () => {
    const a = sampleFrame(ix, 0), z = sampleFrame(ix, 1);
    expect(a.when).toBe('24 июля (4 августа) 1789'); expect(a.where.name).toBe('Париж'); expect(a.chapterIndex).toBe(0);
    expect(z.when).toBe('14 (26) сентября 1815'); expect(z.chapterIndex).toBe(ix.chapters.length - 1);
    const ch = (id: string) => ix.chapters.find((c) => c.id === id)!;
    const n = sampleFrame(ix, ch('neman').timelineStart), b = sampleFrame(ix, ix.beats.filter((k) => k.chapter.id === 'berezina').pop()!.t + 1e-6);
    expect(n.when).toBe('12 (24) июня 1812'); expect(n.where.name).toBe('Ковно');
    expect(b.when).toBe('25 декабря 1812 (6 января 1813)');
    expect(sampleFrame(ix, ch('moscow').timelineStart).hour).toBeNull();        // the council at Fili: no authority gave its hour, so none is shown
    expect(a.hour).toBeNull();
  });
});

describe('the clock', () => {
  it('plays the film through at its own pace', () => {
    const c = new Clock(ix);
    c.play();
    let seconds = 0;
    while (c.playing && seconds < 1000) { c.update(1 / 30); seconds += 1 / 30; }
    expect(c.t).toBe(1);
    expect(Math.abs(seconds - ix.seconds)).toBeLessThan(2);
  });
  it('follows a hand without snapping and lands exactly', () => {
    const c = new Clock(ix);
    c.scrubTo(0.5);
    const first = c.update(1 / 60).t;
    expect(first).toBeGreaterThan(0); expect(first).toBeLessThan(0.2);
    for (let i = 0; i < 240; i++) c.update(1 / 60);
    expect(c.t).toBe(0.5);
  });
  it('flies to a chapter on an arc of its own and arrives at the scene', () => {
    const c = new Clock(ix), goal = ix.chapters.find((c) => c.id === 'berezina')!.timelineStart;
    c.flyTo(goal);
    let prev = c.frame.pose, worst = 0;
    for (let i = 0; i < 600; i++) { const p = c.update(1 / 60).pose; worst = Math.max(worst, distanceKm(prev, p)); prev = p; }
    expect(c.t).toBe(goal);
    expect(worst).toBeLessThan(40);
    expect(JSON.stringify(c.frame.pose)).toBe(JSON.stringify(sampleFrame(ix, goal).pose));
  });
});
