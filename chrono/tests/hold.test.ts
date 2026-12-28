/* The musket in the soldier's hands (BOARD L-89): it goes from hold to hold by a movement and is never swapped between two frames; those who wait hold
   it each in his own way and shift it each in his own minute; a battalion shoulders arms before it fires. A function of the second and of the man's
   number, the same in the figures' shader and here. */
import { describe, expect, it } from 'vitest';
import { hash11 } from '../src/field3d/drill';
import { ALL_LOADED, type Held, HOLD, HOLD_GLSL, REST, restAt, roundAt, VOLLEY_AT, volleyAt } from '../src/field3d/shared/hold';
import { ARMY_NOTES } from '../src/field3d/army';

const men = (n: number): number[] => Array.from({ length: n }, (_, i) => hash11(i * 1.618 + 0.37));
/* how much of each hold there is in what he does now */
const of = (h: Held, hold: number): number => (h.from === hold ? 1 - h.k : 0) + (h.to === hold ? h.k : 0);
const apart = (a: Held, b: Held): number => { let m = 0; for (const q of [a.from, a.to, b.from, b.to]) m = Math.max(m, Math.abs(of(a, q) - of(b, q))); return m; };
/* the most a hold may change in a step of dt: the quickest movement (the musket brought to the cheek) at its steepest */
const most = (dt: number): number => (dt / VOLLEY_AT.up) * 1.5 + 1e-3;

/* the shader's own functions, read as they are written there and run here */
type V3 = number[];
const shader = (): { restAt(t: number, s: number, road: boolean): V3; volleyAt(tau: number, s: number, now: number): V3; roundAt(c: number, P: number, s: number): V3 } => {
  const js = HOLD_GLSL
    .replace(/^(?:vec3|float) (\w+)\(([^)]*)\)/gm, (_, n: string, a: string) => `function ${n}(${a.replace(/\b(?:float|bool) /g, '')})`)
    .replace(/\b(?:float|vec3|bool) (?=\w+ =)/g, 'let ').replace(/\brest\.y\b/g, 'rest[1]');
  const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  return new Function('hash11', 'smoothstep', 'mod', 'floor', 'min', 'vec3', `let uTime = 0; ${js}; return { restAt, roundAt, volleyAt: (tau, s, now) => { uTime = now; return volleyAt(tau, s); } };`)(
    hash11, step, (a: number, b: number) => a - b * Math.floor(a / b), Math.floor, Math.min, (a: number, b: number, c: number) => [a, b, c]) as ReturnType<typeof shader>;
};

describe('the musket at rest', () => {
  it('is held in several ways, and shifted by each in his own minute', () => {
    const all = men(400);
    for (const road of [false, true]) {
      const kinds = new Map<number, number>();
      for (const s of all) { const h = restAt(50000, s, road).to; kinds.set(h, (kinds.get(h) ?? 0) + 1); }
      expect(kinds.size).toBe(road ? 3 : 4);
      for (const n of kinds.values()) { expect(n).toBeGreaterThan(all.length * 0.05); expect(n).toBeLessThan(all.length * 0.6); }
    }
    /* at any one second few are shifting it, over a few minutes nearly everyone has */
    const busy = all.filter((s) => { const h = restAt(50000, s); return h.k < 1 && h.from !== h.to; }).length;
    expect(busy).toBeLessThan(all.length * 0.05);
    const changed = all.filter((s) => { const first = restAt(50000, s).to; for (let t = 50000; t < 50900; t += 10) if (restAt(t, s).to !== first) return true; return false; }).length;
    expect(changed).toBeGreaterThan(all.length * 0.9);
  });
  it('goes from one hold to the next by a movement', () => {
    for (const s of men(60)) for (const road of [false, true]) { let was = restAt(40000, s, road), worst = 0; for (let t = 40000.05; t < 40500; t += 0.05) { const h = restAt(t, s, road); worst = Math.max(worst, apart(was, h)); was = h; } expect(worst).toBeLessThan(most(0.05)); }
  });
});

describe('the musket in a bout of fire', () => {
  /* three volleys, 24 s apart, then a long rest, with the same rule as Army.fired(): the last volley, or the first one shortly before it */
  const bout = (t0: number, sec: number): number => { const n = Math.floor((sec - t0) / 24); return n < 0 ? t0 : t0 + 24 * Math.min(2, n); };
  it('is shouldered before the first volley, raised, primed, loaded and shouldered again, all by movement', () => {
    let broken = 0, seen = 0;
    for (const s of men(120)) {
      const t0 = 41000 + 300 * s, late = 0.5 * s, at = (sec: number): Held => volleyAt(sec - bout(t0, sec) - late, sec, s);
      let was = at(t0 - 30); const kinds = new Set<number>();
      for (let sec = t0 - 30 + 0.05; sec < t0 + 130; sec += 0.05) { const h = at(sec); seen++; if (apart(was, h) > most(0.05)) broken++; if (h.k === 1 && sec > t0 && sec < t0 + 20) kinds.add(h.to); was = h; }
      expect([...kinds].sort((a, b) => a - b)).toEqual([HOLD.shoulder, HOLD.aim, HOLD.load, HOLD.prime]);
      /* the ranks stand with shouldered arms when the word is given, and are loaded when the next is */
      expect(of(at(t0 + late - 0.01), HOLD.shoulder)).toBeCloseTo(1, 6);
      expect(of(volleyAt(ALL_LOADED, t0, s), HOLD.shoulder)).toBeCloseTo(1, 6);
      expect(volleyAt(1.2, t0, s)).toEqual({ from: HOLD.shoulder, to: HOLD.aim, k: 1 });
    }
    /* a man who was shifting it at the very moment of the order: one in some hundreds, no more */
    expect(broken).toBeLessThanOrEqual(6); expect(seen).toBeGreaterThan(300000);
  });
  it('is loaded by each at his own pace', () => {
    const done = men(200).map((s) => { let t: number = VOLLEY_AT.shot; while (volleyAt(t, 0, s).to !== HOLD.shoulder) t += 0.05; return t; });
    expect(Math.max(...done) - Math.min(...done)).toBeGreaterThan(2); expect(Math.max(...done)).toBeLessThan(ALL_LOADED); expect(ALL_LOADED).toBeLessThan(24);
  });
  it('never jumps in a skirmisher\'s round', () => {
    for (const s of men(60)) for (const P of [30, 34.5, 41]) { let was = roundAt(0, P, s), worst = 0; for (let c = 0.02; c < 2 * P; c += 0.02) { const h = roundAt(c % P, P, s); worst = Math.max(worst, apart(was, h)); was = h; } expect(worst).toBeLessThan(most(0.02) * 1.1); }
  });
});

describe('one rule', () => {
  it('is the same in the shader, and the same second gives the same frame', () => {
    const G = shader();
    const same = (h: Held, v: V3): void => { expect(v[0]).toBe(h.from); expect(v[1]).toBe(h.to); expect(v[2]).toBeCloseTo(h.k, 5); };
    for (const s of men(80)) for (let i = 0; i < 40; i++) {
      const t = 30000 + 977.3 * i * (1 + s);
      same(restAt(t, s), G.restAt(t, s, false)); same(restAt(t, s, true), G.restAt(t, s, true)); expect(restAt(t, s)).toEqual(restAt(t, s));
      same(volleyAt(i * 1.7 - 14, t, s), G.volleyAt(i * 1.7 - 14, s, t)); same(roundAt(i * 0.9, 36, s), G.roundAt(i * 0.9, 36, s));
    }
  });
  it('says on the page that it is a reconstruction', () => {
    expect(ARMY_NOTES.some((q) => q.startsWith('Ружьё в руках — реконструкция'))).toBe(true); expect(REST.from).toBeGreaterThan(30);
  });
});
