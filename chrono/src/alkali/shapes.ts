import * as T from 'three';

/* The things that move, as solids: a pressed stick of sodium and the slice off its end, a pair of steel tweezers, a small knife.
   Metres. The stick lies along +x of its own axes, its cut end at x = 0; z is up. */
export const STICK = { wide: .0047, high: .0043, slice: .0040, long: .030 };

const wave = (a: number, b: number, c: number): number => Math.sin(a * 1.7 + b * 2.3 + c) * .5 + Math.sin(a * 3.1 - b * 1.3 + c * 2.1) * .3 + Math.sin(a * 5.3 + b * 4.1 - c * 1.4) * .2;
/** half of the stick's width at an angle and a place along it: round, a little squared by the press, dented by fingers of tools */
interface Form { square: number; uneven: number }
function girth(t: number, x: number, form: Form): number {
  const c = Math.cos(t), s = Math.sin(t), p = form.square, u = form.uneven;
  const r = (Math.abs(c / STICK.wide) ** p + Math.abs(s / STICK.high) ** p) ** (-1 / p);
  const k = x * 420;
  return r * (1 + u * (.030 * wave(t * 1., k * .30, .7) + .016 * wave(2 * t, k * 1.1, 3.1) + .007 * wave(5 * t, k * 2.7, 1.9)));
}

function solid(x0: number, x1: number, end0: (y: number, z: number) => number, steps: number, cut: 0 | 1, form: Form): T.BufferGeometry {
  const A = 160, pos: number[] = [], face: number[] = [], index: number[] = [];
  const put = (x: number, y: number, z: number, f: number): number => { pos.push(x, y, z); face.push(f); return pos.length / 3 - 1; };
  const ring = (row: (a: number) => [number, number, number], f: number): number => { const at = pos.length / 3; for (let i = 0; i <= A; i++) put(...row(i / A * Math.PI * 2), f); return at; };
  const sew = (p: number, q: number, flip: boolean): void => { for (let i = 0; i < A; i++) { const a = p + i, b = p + i + 1, c = q + i, d = q + i + 1; index.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); } };
  /* the sides, a hair rounded where they meet an old end, sharp where the knife has been */
  let last = -1;
  for (let j = 0; j <= steps; j++) {
    const x = x0 + (x1 - x0) * j / steps, old = cut ? x - x0 : x1 - x, round = 1 - .16 * Math.exp(-(((old) / .0007) ** 1.4));
    const at = ring((a) => { const r = girth(a, x, form) * round; return [x, r * Math.cos(a), r * Math.sin(a)]; }, 0);
    if (last >= 0) sew(last, at, false); last = at;
  }
  for (const [x, f, out] of [[x0, cut ? 0 : 1, -1], [x1, cut ? 1 : 0, 1]] as const) {
    const M = 26, round = f ? 1 : .84; let was = -1;
    for (let j = 0; j <= M; j++) {
      const k = 1 - j / M;
      const at = ring((a) => { const r = girth(a, x, form) * round * k, y = r * Math.cos(a), z = r * Math.sin(a); return [f ? x : x + out * end0(y, z) * (1 - k ** 6), y, z]; }, f);
      if (was >= 0) sew(was, at, out < 0); was = at;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('fresh', new T.Float32BufferAttribute(face, 1)); g.setIndex(index);
  g.computeVertexNormals();
  /* the seam of every ring looks the way its twin does */
  const n = g.getAttribute('normal') as T.BufferAttribute;
  for (let i = 0; i < n.count; i += A + 1) { const x = n.getX(i) + n.getX(i + A), y = n.getY(i) + n.getY(i + A), z = n.getZ(i) + n.getZ(i + A), l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); n.setXYZ(i + A, x / l, y / l, z / l); }
  return g;
}
const dent = (y: number, z: number): number => .00030 * (1 + .6 * wave(y * 380, z * 380, .4)) * (1 - (y * y + z * z) / .00003);
export const stick = (form: Form): T.BufferGeometry => solid(0, STICK.long, dent, 60, 0, form);
export const slice = (form: Form): T.BufferGeometry => solid(-STICK.slice, 0, dent, 22, 1, form);

/** a bar along a path: superellipse section, half width w and half thickness h at each point, `side` the way its width lies */
export function bar(path: T.Vector3[], w: (t: number) => number, h: (t: number) => number, side: T.Vector3, power = 2.6, round = 20): T.BufferGeometry {
  const pos: number[] = [], index: number[] = [], n = path.length, a = new T.Vector3(), s = new T.Vector3(), u = new T.Vector3();
  const lap = (p: T.Vector3, kw: number, kh: number): void => {
    for (let k = 0; k < round; k++) {
      const t = 2 * Math.PI * k / round, c = Math.cos(t), q = Math.sin(t), r = (Math.abs(c) ** power + Math.abs(q) ** power) ** (-1 / power);
      pos.push(p.x + s.x * c * r * kw + u.x * q * r * kh, p.y + s.y * c * r * kw + u.y * q * r * kh, p.z + s.z * c * r * kw + u.z * q * r * kh);
    }
  };
  for (let i = 0; i < n; i++) {
    a.copy(path[Math.min(n - 1, i + 1)]!).sub(path[Math.max(0, i - 1)]!).normalize(); s.copy(side).addScaledVector(a, -side.dot(a)).normalize(); u.crossVectors(a, s);
    const t = i / (n - 1);
    if (!i) lap(path[0]!.clone().addScaledVector(a, -h(0) * .5), w(0) * .55, h(0) * .4);
    lap(path[i]!, w(t), h(t));
    if (i === n - 1) lap(path[i]!.clone().addScaledVector(a, h(1) * .5), w(1) * .6, h(1) * .4);
  }
  const rows = pos.length / 3 / round;
  for (let i = 0; i < rows - 1; i++) for (let k = 0; k < round; k++) { const j = (k + 1) % round, A = i * round + k, B = i * round + j; index.push(A, B, A + round, B, B + round, A + round); }
  for (let k = 1; k < round - 1; k++) { index.push(0, k + 1, k); const o = (rows - 1) * round; index.push(o, o + k, o + k + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}

const V = (x = 0, y = 0, z = 0): T.Vector3 => new T.Vector3(x, y, z);
/** One arm of the tweezers: the bite at the origin, the length along +z, the inside towards −x. */
export function arm(): T.BufferGeometry[] {
  const L = .150, path: T.Vector3[] = [];
  for (let i = 0; i <= 64; i++) { const t = i / 64; path.push(V(.0004 + .0030 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 1.2 * (t < .52 ? 1 : 1), 0, L * t - .0022)); }
  const body = bar(path, (t) => .00075 + .0031 * Math.min(1, t / .32) ** 1.2, (t) => .00036 + .00040 * Math.min(1, t / .13), V(0, 1, 0), 3.2, 24);
  const ribs: T.BufferGeometry[] = [];
  for (let k = 0; k < 9; k++) { const z = -.0018 + .00052 * k; ribs.push(bar([V(.00002, -.0006, z), V(.00002, .0006, z)], () => .00013, () => .00012, V(0, 0, 1), 2, 8)); }
  /* the grip: a field of cross grooves where the fingers lie */
  for (let k = 0; k < 15; k++) { const z = .050 + .0012 * k, t = (z + .0022) / L, x = .0004 + .0030 * Math.sin(Math.PI * t * 1.05) ** 1.2 + .00078, w = .0029; ribs.push(bar([V(x, -w, z), V(x, w, z)], () => .00022, () => .00012, V(0, 0, 1), 2, 8)); }
  return [body, ...ribs];
}

/** The knife: its edge along x at z = 0, the point at x = 0, the haft beyond. A straight laboratory blade in ebony. */
export function blade(): T.BufferGeometry {
  const pos: number[] = [], index: number[] = [], L = .052, H = .0098, th = .00045, I = 60, J = 14;
  const depth = (x: number): number => H * Math.min(1, (.25 + 1.0 * Math.sqrt(Math.max(0, x) / .012)));     // the drop of the point
  for (const s of [-1, 1]) for (let i = 0; i <= I; i++) for (let j = 0; j <= J; j++) {
    const x = L * i / I, v = j / J, z = depth(x) * v, k = z < .0022 ? z / .0022 * .80 : .80 + .20 * (z - .0022) / (H - .0022);
    pos.push(x, s * th * k * Math.min(1, .3 + x / .01), z);
  }
  const row = J + 1, half = (I + 1) * row;
  for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { const a = i * row + j, b = a + row; index.push(a, b, a + 1, b, b + 1, a + 1); const c = a + half, d = b + half; index.push(c, c + 1, d, d, c + 1, d + 1); }
  for (let i = 0; i < I; i++) { const a = i * row + J, b = a + row; index.push(a, b, a + half, b, b + half, a + half); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}
export const haft = (): { wood: T.BufferGeometry; brass: T.BufferGeometry } => {
  const line = (a: number, b: number, n: number): T.Vector3[] => Array.from({ length: n + 1 }, (_, i) => V(a + (b - a) * i / n, 0, .0060));
  return {
    wood: bar(line(.058, .150, 40), (t) => .0050 + .0016 * Math.sin(Math.PI * Math.min(1, t * 1.3)) + .0006 * t, (t) => .0038 + .0010 * Math.sin(Math.PI * Math.min(1, t * 1.3)), V(0, 0, 1), 2.4, 28),
    brass: bar(line(.0495, .0585, 10), (t) => .0049 + (t > .15 && t < .3 ? .0004 : 0), (t) => .0036 + (t > .15 && t < .3 ? .0004 : 0), V(0, 0, 1), 2.4, 28),
  };
};
