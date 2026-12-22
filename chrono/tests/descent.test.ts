/* The way down onto a ground's opening view (field3d/shared/descent.ts; task F-15): one curve out of the sky that ends exactly
   on the view, never through the land, never with a step. */
import { describe, expect, it } from 'vitest';
import { descentAt, descentTo, type P3 } from '../src/field3d/shared/descent';

const flat = (): number => 0;
/* a ridge across the way: a hundred and twenty metres high, two hundred metres behind the place one will stand */
const ridge = (x: number, z: number): number => 120 * Math.exp(-((z - 200) ** 2) / (2 * 60 ** 2)) + 0 * x;
const smoother = (u: number): number => u * u * u * (u * (u * 6 - 15) + 10);
const flown = (eye: P3, aim: P3, ground: (x: number, z: number) => number, n = 240): { d: ReturnType<typeof descentTo>; p: P3[] } => {
  const d = descentTo(eye, aim, ground);
  return { d, p: Array.from({ length: n + 1 }, (_, i) => descentAt(d, smoother(i / n))) };
};

describe('the way down onto a ground', () => {
  /* standing at a man's height, looking north (−z) */
  const eye: P3 = [0, 1.7, 0], aim: P3 = [0, 0.1, -60];

  it('on foot: from 150 m up and 240 m behind, ending exactly where one stands', () => {
    const { d, p } = flown(eye, aim, flat);
    expect(d.path[0]).toEqual([0, 151.7, 240]);
    expect(d.height).toBeCloseTo(150, 6);
    expect(p[0]).toEqual(d.path[0]);
    for (let k = 0; k < 3; k++) expect(p[p.length - 1]![k]).toBeCloseTo(eye[k]!, 9);
    /* it looks at the place one will stand as it starts, and where the view looks as it arrives */
    expect(d.look[0][2]).toBeCloseTo(-30, 6); expect(d.look[0][1]).toBe(0);
    expect(d.look[1]).toEqual(aim);
    expect(d.ms).toBeGreaterThanOrEqual(4200); expect(d.ms).toBeLessThanOrEqual(5600);
  });

  it('comes down all the way: the height never rises again, and it comes in from behind, never past the place', () => {
    const { p } = flown(eye, aim, flat);
    for (let i = 1; i < p.length; i++) {
      expect(p[i]![1]).toBeLessThanOrEqual(p[i - 1]![1] + 1e-9);
      expect(p[i]![2]).toBeLessThanOrEqual(p[i - 1]![2] + 1e-9);   // towards the place (north), never back
      expect(p[i]![2]).toBeGreaterThanOrEqual(-1e-9);              // never past the place
    }
    /* level at first: a tenth of the way on, it has not yet lost a tenth of its height */
    expect(p[Math.round(p.length * 0.25)]![1]).toBeGreaterThan(1.7 + 150 * 0.8);
  });

  it('starts and ends without a step: the first and the last frame move the eye a few centimetres', () => {
    const { p } = flown(eye, aim, flat), step = (a: P3, b: P3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    expect(step(p[0]!, p[1]!)).toBeLessThan(0.05);
    expect(step(p[p.length - 2]!, p[p.length - 1]!)).toBeLessThan(0.05);
    let most = 0;
    for (let i = 1; i < p.length; i++) most = Math.max(most, step(p[i - 1]!, p[i]!));
    /* at sixty frames a second over four and a half seconds no frame moves the eye more than three metres */
    expect(most).toBeLessThan(3);
  });

  it('stays clear of the land: over a ridge behind the place it keeps above it', () => {
    const { d, p } = flown(eye, aim, ridge);
    /* nowhere nearer the land than the eye will stand over it at the end; high over the crest of the ridge */
    const standing = eye[1] - ridge(eye[0], eye[2]);
    for (const q of p) expect(q[1] - ridge(q[0], q[2])).toBeGreaterThanOrEqual(standing - 1e-6);
    for (const q of p.filter((x) => Math.abs(x[2] - 200) < 40)) expect(q[1] - ridge(q[0], q[2])).toBeGreaterThan(25);
    /* the start stands over the ridge's far slope, not in it */
    expect(d.path[0][1] - ridge(d.path[0][0], d.path[0][2])).toBeGreaterThanOrEqual(60);
  });

  it('over a field: higher and farther by the measure of the view, looking at what the view looks at all the way', () => {
    /* an orbit six hundred metres from a landmark, tilted thirty degrees, looking east */
    const landmark: P3 = [0, 0, 0], d0 = 600, e = Math.PI / 6;
    const from: P3 = [-d0 * Math.cos(e), d0 * Math.sin(e), 0];
    const { d, p } = flown(from, landmark, flat);
    expect(d.look[0]).toEqual(landmark); expect(d.look[1]).toEqual(landmark);
    expect(d.height).toBeCloseTo(270, 6);                 // nine tenths of the view's own three hundred metres
    expect(d.path[0][0]).toBeCloseTo(from[0] - 480, 6);   // eight tenths of the six hundred behind
    for (let k = 0; k < 3; k++) expect(p[p.length - 1]![k]).toBeCloseTo(from[k]!, 9);
    for (let i = 1; i < p.length; i++) expect(p[i]![1]).toBeLessThanOrEqual(p[i - 1]![1] + 1e-9);
    /* a view from far and high starts no more than nine hundred metres over it, fifteen hundred behind */
    const far = descentTo([-6000, 4000, 0], landmark, flat);
    expect(far.height).toBe(900);
    expect(far.path[0][0]).toBeCloseTo(-6000 - 1500 * (6000 / Math.hypot(6000, 0)), 6);
  });

  it('looking straight down there is no «behind»: it comes from the south, and still ends on the view', () => {
    const d = descentTo([10, 500, 10], [10, 0, 10], flat);
    expect(d.path[0][2]).toBeGreaterThan(10);
    expect(d.path[3]).toEqual([10, 500, 10]);
    expect(Number.isFinite(d.path[1][0] + d.path[2][1] + d.ms)).toBe(true);
  });

  it('is a function of the view and the land alone', () => {
    expect(descentTo(eye, aim, ridge)).toEqual(descentTo([...eye], [...aim], ridge));
  });
});
