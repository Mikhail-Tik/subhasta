/* BOARD L-132: the battalion in square and the horse that goes round it (field3d/shared/square.ts): four faces that look outward, nobody in anybody, everybody walks to his place in the
   square from his place in the line and back; the riders part before it and close behind it. */
import { describe, expect, it } from 'vitest';
import { extentOf, hash11, oslotOf, slotOf, stray } from '../src/field3d/drill';
import { halfSquare, ROUND, rounded, SQUARE, SQUARE_GLSL, squareAt, squareOfficer } from '../src/field3d/shared/square';

const G = { files: 139, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 36, men: 417, crewPerGun: 8 }, N = G.men;
const seed = (n: number): number => Math.fround(hash11(n * 1.37 + 0.2)), men = Array.from({ length: N }, (_, n) => n);
type P = { x: number; z: number };
const nearest = (q: P[]): number => { let d = 9; for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) d = Math.min(d, Math.hypot(q[i]!.x - q[j]!.x, q[i]!.z - q[j]!.z)); return d; };

describe('a battalion in square', () => {
  const at = men.map((n) => slotOf('square', n, seed(n), N, G));
  it('has four faces three deep that look outward, and nobody stands in anybody', () => {
    const H = halfSquare(N, G); expect(H).toBeGreaterThan(9); expect(H).toBeLessThan(14); expect(nearest(at)).toBeGreaterThan(0.42);
    for (const [k, turn] of [0, Math.PI / 2, -Math.PI / 2].entries()) { const n = at.filter((q) => Math.abs(q.turn - turn) < 0.01).length; expect(n, String(k)).toBeGreaterThan(N * 0.2); expect(n, String(k)).toBeLessThan(N * 0.3); }
    expect(at.filter((q) => Math.abs(Math.abs(q.turn) - Math.PI) < 0.01).length).toBeGreaterThan(N * 0.2);
    for (const q of at) { const out = Math.sin(q.turn) * q.x - Math.cos(q.turn) * (q.z - H); expect(out).toBeCloseTo(H - q.rank * G.rankSpacing, 0); }
    /* the first face stands where the battalion's line stood — men, not a ruler: it sways by a hand or two, at the corners less */
    const front = at.filter((q) => q.turn === 0 && q.rank === 0).map((q) => q.z); expect(Math.max(...front.map(Math.abs))).toBeLessThan(0.3); expect(Math.max(...front) - Math.min(...front)).toBeGreaterThan(0.1);
    const b = extentOf('square', N, G); for (const q of at) { expect(q.x).toBeGreaterThan(b[0] - 0.1); expect(q.x).toBeLessThan(b[1] + 0.1); expect(q.z).toBeGreaterThan(b[2] - 0.1); expect(q.z).toBeLessThan(b[3] + 0.1); }
  });
  it('has its officers, its sergeants and its colours inside', () => {
    const H = halfSquare(N, G), o = Array.from({ length: 24 + 5 }, (_, k) => oslotOf('square', k, 29, N, G)).filter((q) => q !== null); expect(o.length).toBe(29);
    for (const q of o) expect(Math.max(Math.abs(q.x), Math.abs(q.z - H))).toBeLessThan(H - 2 * G.rankSpacing - 0.5);
    expect(nearest(o)).toBeGreaterThan(0.45); expect(nearest([...o, ...at])).toBeGreaterThan(0.42);
  });
  it('is formed from the line, and goes back into it, without anybody going through anybody', () => {
    const T = SQUARE.form, L = men.map((n) => slotOf('line', n, seed(n), N, G)); let pairs = 0, close = 0;
    for (let t = 0; t <= T; t += 2) {
      /* the shader's place(): each at his own pace, straight to his place */
      const q = men.map((n) => { const a = L[n]!, b = at[n]!, d = Math.hypot(b.x - a.x, b.z - a.z), late = hash11(seed(n) * 19.3) * Math.min(20, 0.25 * T), v = Math.max(0.85, d / Math.max(1, T - late - 4)); expect(v).toBeLessThan(1.9); const k = d < 0.05 ? 1 : Math.min(1, Math.max(0, ((t - late) * v) / d)); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }; });
      for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(q[i]!.x - q[j]!.x, q[i]!.z - q[j]!.z); if (d < 1.2) pairs++; if (d < 0.25) close++; }
    }
    expect(close / pairs).toBeLessThan(0.03);
  });
  it('is no ruled figure, and no man leaves his place in it', () => {
    let d = 0; for (const n of men) { const q = stray('square', n, N, seed(n), 7, at[n]!.x, at[n]!.z, 1, 0, 40000); d = Math.max(d, Math.hypot(q.x, q.z)); expect(Math.abs(q.turn)).toBeLessThan(0.12); } expect(d).toBeGreaterThan(0.05); expect(d).toBeLessThan(0.25);
  });
});

describe('the horse round a square', () => {
  it('parts before it, passes clear of it on both sides and closes behind it; nobody jumps aside', () => {
    const r = halfSquare(N, G) + ROUND.clear;
    for (let x = -30; x <= 30; x += 1.7) { let last = NaN; for (let past = 90; past >= -90; past -= 0.5) {
      const q = rounded(x, past, r, x >= 0), at = x + q.x; if (Math.abs(past) <= r) expect(Math.abs(at)).toBeGreaterThanOrEqual(r - 1e-6); if (Math.abs(past) > r + ROUND.over) expect(q.x).toBeCloseTo(0, 9);
      if (!Number.isNaN(last)) { expect(Math.abs(at - last)).toBeLessThan(0.32); expect(Math.tan(q.turn)).toBeCloseTo((last - at) / 0.5, 0); } last = at; } }
    /* who rides beside another stays beside him */
    for (let x = 0; x < 40; x += 1) expect(x + 1 + rounded(x + 1, 0, r, true).x - x - rounded(x, 0, r, true).x).toBeGreaterThan(0.6);
  });
});

it('is the same in the shader', () => {
  const js = SQUARE_GLSL.replace(/\b(?:float|vec[234]) (\w+)\(((?:float|vec4|bool) [^)]*)\) \{/g, (_m, n: string, a: string) => `function ${n}(${a.replace(/(float|vec4|bool) /g, '')}) {`).replace(/\b(?:float|vec[34]) (?=\w+ =)/g, 'let ')
    .replace('return vec4(onFace(', 'return join(onFace(');
  const V = { hash11, vec2: (x: number, y: number) => ({ x, y }), vec3: (x: number, y: number, z: number) => ({ x, y, z }), vec4: (x: number, y: number, z: number, w: number) => ({ x, y, z, w }), join: (a: object, w: number) => ({ ...a, w }), clamp: (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), floor: Math.floor, ceil: Math.ceil, abs: Math.abs, max: Math.max, atan: Math.atan, sin: Math.sin, sign: Math.sign };
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const f = new Function(...Object.keys(V), `${js}; return { squareAt, squareOfficer, rounded };`)(...Object.values(V)) as Record<'squareAt' | 'squareOfficer' | 'rounded', (...a: unknown[]) => { x: number; y: number; z: number; w: number }>;
  for (const count of [417, 412, 380, 96]) {
    const g = { x: 139, y: 3, z: 0.62, w: 0.66 };
    for (let n = 0; n < count; n += 7) { const a = squareAt(n, count, G, 0.3, -0.2), b = f.squareAt(n, count, g, 0.3, -0.2); expect(b.x).toBeCloseTo(a.x, 5); expect(b.y).toBeCloseTo(a.z, 5); expect(b.z).toBeCloseTo(a.turn, 5); expect(b.w).toBe(a.rank); }
    for (let k = 0; k <= 10; k++) for (const role of [0, 3]) { const a = squareOfficer(k / 10, 0.5, role, count, G), b = f.squareOfficer(k / 10, 0.5, role, count, g); expect(b.x).toBeCloseTo(a.x, 5); expect(b.y).toBeCloseTo(a.z, 5); expect(b.z).toBeCloseTo(a.turn, 5); }
  }
  for (let k = 0; k < 200; k++) { const x = (hash11(k) - 0.5) * 80, past = (hash11(k * 1.7) - 0.5) * 220, a = rounded(x, past, 15, x >= 0), b = f.rounded(x, past, 15, x >= 0 ? 1 : -1); expect(b.x).toBeCloseTo(a.x, 4); expect(b.y).toBeCloseTo(a.turn, 4); }
});
