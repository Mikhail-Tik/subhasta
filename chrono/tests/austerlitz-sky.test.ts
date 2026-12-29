/* BOARD AU-1: the sky over the man who fell at Austerlitz: the numbers it stands on, his body, the quiet. */
import { describe, expect, it } from 'vitest';
import { breath, eyes, EVENING, glance, lidsOf, look, MORNING, stem, sunAt, SPRINGS } from '../src/austerlitz/look';
import { FLOATS, near } from '../src/austerlitz/near';
import { breaths, evening, FIGHT, fight, HEARS, morning, RATE, VOICE } from '../src/austerlitz/sound';

const dot = (a: readonly number[], b: readonly number[]): number => a.reduce((s, x, i) => s + x * b[i]!, 0);

describe('the sky of 2 December 1805', () => {
  it('has the sun of the hour: behind him on his left in the morning, before his feet in the evening, never in his eyes', () => {
    const m = sunAt(MORNING), e = sunAt(EVENING);
    expect(m.height).toBeGreaterThan(8); expect(m.height).toBeLessThan(12);
    /* x north is his right, z east is behind his brow */
    expect(m.way[0]).toBeLessThan(0); expect(m.way[2]).toBeGreaterThan(0);
    expect(e.height).toBeLessThan(4); expect(e.way[2]).toBeLessThan(0);
    for (const h of [MORNING, 12, EVENING]) expect(sunAt(h).height).toBeLessThan(20);
  });
  it('keeps the axes of the eye square and looks almost straight up', () => {
    for (let t = 0; t < 120; t += 0.37) {
      const l = look(t, 0, 0, 16 / 9);
      for (const v of [l.right, l.up, l.ahead]) expect(Math.hypot(...v)).toBeCloseTo(1, 6);
      expect(Math.abs(dot(l.right, l.up))).toBeLessThan(1e-3); expect(Math.abs(dot(l.right, l.ahead))).toBeLessThan(1e-3); expect(Math.abs(dot(l.up, l.ahead))).toBeLessThan(1e-3);
      expect(l.ahead[1]).toBeGreaterThan(0.94);
    }
  });
  it('moves without a jump: from frame to frame the look turns by less than a fifth of a degree', () => {
    for (let i = 1; i < 60 * 60; i++) { const a = look((i - 1) / 60, 0, 0, 1.78).ahead, b = look(i / 60, 0, 0, 1.78).ahead; expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeLessThan(0.2 * Math.PI / 180); }
  });
  it('is still for one whom moving pictures make ill', () => { const a = look(5, 0, 0, 1.78, undefined, 0), b = look(9, 0, 0, 1.78, undefined, 0); expect(a.ahead).toEqual(b.ahead); });
  it('goes to the evening only behind shut lids, and never back', () => {
    let day = 0;
    for (let t = 0; t < 20; t += 1 / 60) { const e = eyes(t, 2.5, 9.5); expect(e.day).toBeGreaterThanOrEqual(day); if (e.day !== day) expect(e.shut).toBeGreaterThan(0.99); day = e.day; }
    expect(day).toBe(1);
    const m = look(40, 0, 0, 1.78), v = look(40, 1, 0, 1.78);
    /* «с еще выше поднявшимися плывущими облаками» */
    expect(v.deck[0]).toBeGreaterThan(m.deck[0] * 1.3);
  });
});

describe('his body', () => {
  it('breathes slower as he grows quiet, and no two breaths are of a length', () => {
    const b = breaths(60), mean = (a: typeof b): number => a.reduce((s, x) => s + x.long, 0) / a.length;
    expect(mean(b.slice(-4))).toBeGreaterThan(mean(b.slice(0, 3))); for (const x of b) { expect(x.long).toBeGreaterThan(2.8); expect(x.long).toBeLessThan(6.6); }
    for (let i = 1; i < b.length; i++) expect(Math.abs(b[i]!.long - b[i - 1]!.long)).toBeGreaterThan(0.05);
    expect(breath(0.1).n).toBe(0);
    /* the chest has no jump where one breath ends and the next begins */
    for (let t = 1 / 60; t < 60; t += 1 / 60) expect(Math.abs(breath(t).full - breath(t - 1 / 60).full)).toBeLessThan(0.06);
  });
  it('his eyes rest, go over to another thing and rest again; to the stem only after it has stirred', () => {
    expect(glance(7)).toEqual(glance(11)); expect(glance(14)).toEqual(glance(SPRINGS)); expect(glance(22).x).toBeLessThan(glance(SPRINGS).x - 0.03);
  });
  it('the stem lies pressed until it frees itself and comes to rest', () => { expect(stem(SPRINGS - 0.01)).toBeGreaterThan(0.95); expect(Math.abs(stem(SPRINGS + 6))).toBeLessThan(0.01); });
  it('opens the eyes in two seconds and a half and blinks as he looks away', () => { expect(lidsOf(0)).toBe(1); expect(lidsOf(2.7)).toBe(0); let n = 0; for (let t = 3; t < 30; t += 1 / 60) if (lidsOf(t) > 0.5 && lidsOf(t - 1 / 60) <= 0.5) n++; expect(n).toBe(2); });
  it('the things at the edge of sight are whole numbers and few', () => { const n = near(); expect(n.data.length).toBe(n.count * FLOATS); expect(n.data.every(Number.isFinite)).toBe(true); expect(n.count).toBeLessThan(12000); });
});

describe('what he hears', () => {
  const m = morning(30), loud = (a: number, b: number): number => { let s = 0, n = 0; for (const c of m) for (let i = Math.floor(a * RATE); i < b * RATE; i++) { s += c[i]! ** 2; n++; } return 10 * Math.log10(s / n + 1e-18); };
  it('the fight goes away, no louder at any half second than at the one before by more than a shot', () => {
    expect(loud(0, 1)).toBeGreaterThan(-26); expect(loud(2, 3)).toBeLessThan(loud(0, 1) - 12); expect(fight()[0].length / RATE).toBeLessThan(FIGHT + 0.7);
  });
  it('then there is nothing at all, not a hum', () => { for (let i = Math.ceil((FIGHT + 0.7) * RATE); i < HEARS * RATE; i++) if (m[0][i] !== 0 || m[1][i] !== 0) throw new Error(`a sound at ${i / RATE}`); });
  it('his breath can be heard, the stem stands out over it, nothing is cut off at the top', () => {
    /* heard from the loudspeaker of a telephone, and yet below the fight */
    expect(loud(14, 19)).toBeLessThan(loud(0, 1) - 3); expect(loud(14, 19)).toBeGreaterThan(-26); expect(loud(SPRINGS, SPRINGS + 0.5)).toBeGreaterThan(loud(14, 19));
    for (const c of m) for (const x of c) if (Math.abs(x) > 0.89) throw new Error('clipped');
  });
  it('leaves room for the two lines of the novel', () => { for (const v of VOICE) expect(v.to - v.from).toBeGreaterThan(4); });
  it('the evening has only his breath', () => { const e = evening(6); expect(e[0].some((x) => x !== 0)).toBe(true); expect(Math.max(...e[0].slice(0, 2000))).toBeLessThan(0.02); });
});
