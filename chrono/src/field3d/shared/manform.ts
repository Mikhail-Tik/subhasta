/* field3d/shared/manform.ts — BOARD L-37: a man of the armies as a form, not as tubes put end to end. His limbs are skins drawn over rings that
   stand along the leg and along the sleeve, so that a knee and an elbow fold in one cloth; his head is one skin laid on the volumes of a
   skull, a brow, a nose, cheekbones, lips and a chin (shared/form.ts, as the horse's). Heights are those of a man of 1.70 m on level ground,
   facing −z; x > 0 is his right, and what is given here for one side is mirrored for the other. The build is general and ours: no soldier of
   the ranks is a portrait. */
import { egg, limb, reach, slope, step, type Spot, type V3, type Volume } from './form';

/** a ring of a skin that hangs down: its height, its middle (x, z), its half-widths across and along, and how square it is (2 — an ellipse) */
export type Ring = readonly [y: number, x: number, z: number, rx: number, rz: number, square?: number];

const around = (r: Ring, a: number): V3 => {
  const s = Math.sin(a), c = -Math.cos(a), e = 2 / (r[5] ?? 2);
  return [r[1] + Math.sign(s) * Math.abs(s) ** e * r[3], r[0], r[2] + Math.sign(c) * Math.abs(c) ** e * r[4]];
};
/** the direction square to two lines on a skin (each from its first point to its second), turned the way of `out` */
const square = (a: V3, b: V3, c: V3, d: V3, out: V3): V3 => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]] as const, n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const;
  const l = (Math.hypot(...n) || 1) * (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1);
  return [n[0] / l, n[1] / l, n[2] / l];
};
/** The skin over rings given from the top down: `seg` points round each, from the front by the right. */
export function tube(list: readonly Ring[], seg: number, from = 0): Spot[][] {
  return list.map((r, k) => Array.from({ length: seg }, (_, i) => {
    const a = from + (i / seg) * Math.PI * 2, p = around(r, a);
    return { p, n: square(around(r, a - 0.05), around(r, a + 0.05), around(list[Math.max(0, k - 1)]!, a), around(list[Math.min(list.length - 1, k + 1)]!, a), [p[0] - r[1], 0, p[2] - r[2]]) };
  }));
}
/** A ring of a skin along a bent limb: its middle, its half-widths across and along the limb's bend. */
export type Cuff = readonly [at: V3, across: number, deep: number];
/** The skin over rings that stand square to a bent line, given from the top down; `dir` — one direction for all of them (a boot). */
export function sweep(line: readonly Cuff[], seg: number, dir?: V3): Spot[][] {
  const frame = line.map((_, i) => {
    const p = line[Math.max(0, i - 1)]![0], q = line[Math.min(line.length - 1, i + 1)]![0], d = dir ?? [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), t = [d[0] / l, d[1] / l, d[2] / l] as const;
    const k = Math.hypot(1 - t[0] * t[0], t[0] * t[1], t[0] * t[2]), u = [(1 - t[0] * t[0]) / k, (-t[0] * t[1]) / k, (-t[0] * t[2]) / k] as const;
    return { u, v: [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]] as const };
  });
  const on = (k: number, a: number): V3 => { const i = Math.min(line.length - 1, Math.max(0, k)), [m, rx, rz] = line[i]!, { u, v } = frame[i]!, s = Math.sin(a) * rx, c = -Math.cos(a) * rz; return [m[0] + u[0] * s + v[0] * c, m[1] + u[1] * s + v[1] * c, m[2] + u[2] * s + v[2] * c]; };
  return line.map(([m], k) => Array.from({ length: seg }, (_, i) => { const a = (i / seg) * Math.PI * 2, p = on(k, a); return { p, n: square(on(k, a - 0.05), on(k, a + 0.05), on(k - 1, a), on(k + 1, a), [p[0] - m[0], p[1] - m[1], p[2] - m[2]]) }; }));
}
/** every one of a list, or the ones named: what the near figure keeps of the full one's rings */
export const some = <T>(list: readonly T[], which: readonly number[] | null): T[] => (which ? which.map((i) => list[i]!) : [...list]);

/* ───────── the leg: the hip at 0.90, the knee at 0.48, the ankle at 0.08 ───────── */
export const TROUSER: readonly Ring[] = [
  [0.96, 0.084, 0.006, 0.074, 0.09], [0.86, 0.093, 0.007, 0.088, 0.098], [0.74, 0.097, 0.001, 0.08, 0.086], [0.62, 0.098, -0.004, 0.068, 0.073], [0.53, 0.096, -0.008, 0.06, 0.066],
  [0.46, 0.095, -0.009, 0.057, 0.063], [0.41, 0.095, 0.001, 0.052, 0.056], [0.35, 0.095, 0.008, 0.051, 0.055],
];
export const GAITER: readonly Ring[] = [
  [0.418, 0.095, 0.0, 0.0595, 0.0645], [0.39, 0.095, 0.005, 0.0585, 0.0635], [0.31, 0.095, 0.014, 0.0565, 0.0625], [0.21, 0.095, 0.011, 0.046, 0.052], [0.13, 0.095, 0.004, 0.038, 0.044], [0.07, 0.095, -0.012, 0.044, 0.062],
];
/** The shoe, from the heel to the toe: flat below. */
export function shoe(seg: number, which: readonly number[] | null): Spot[][] {
  const cuts = some([[0.083, 0.016, 0.052], [0.066, 0.035, 0.085], [-0.02, 0.041, 0.098], [-0.09, 0.047, 0.062], [-0.145, 0.039, 0.044], [-0.176, 0.014, 0.026]] as const, which);
  const at = (k: number, a: number): V3 => { const [z, rx, top] = cuts[Math.min(cuts.length - 1, Math.max(0, k))]!; return [0.095 + Math.sin(a) * rx, Math.max(0.003, top * (0.42 + 0.58 * Math.cos(a))), z]; };
  return cuts.map(([, , top], k) => Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * Math.PI * 2, p = at(k, a);
    return { p, n: square(at(k, a - 0.05), at(k, a + 0.05), at(k - 1, a), at(k + 1, a), [p[0] - 0.095, p[1] - top * 0.42, 0]) };
  }));
}

/* ───────── the leg of a man in the saddle: the hip under the coat, the knee against the flap, the foot in the stirrup ───────── */
export const ASTRIDE: readonly Cuff[] = [
  [[0.1, 1.725, 0.075], 0.092, 0.1], [[0.158, 1.672, -0.03], 0.094, 0.1], [[0.215, 1.61, -0.14], 0.084, 0.088], [[0.256, 1.556, -0.228], 0.073, 0.076], [[0.277, 1.51, -0.272], 0.066, 0.069], [[0.283, 1.44, -0.262], 0.058, 0.062],
];
/** the high boot, from the inside of its stiff top down to the ankle, and the line it stands on */
export const JACKBOOT: readonly Cuff[] = [
  [[0.28, 1.53, -0.284], 0.07, 0.08], [[0.279, 1.604, -0.302], 0.083, 0.096], [[0.281, 1.5, -0.276], 0.077, 0.086], [[0.284, 1.418, -0.256], 0.063, 0.069], [[0.287, 1.335, -0.235], 0.063, 0.071], [[0.29, 1.245, -0.211], 0.055, 0.061], [[0.292, 1.165, -0.191], 0.044, 0.05], [[0.293, 1.09, -0.176], 0.044, 0.056],
];
export const CALF: V3 = [0.012, -0.43, 0.105];
/** wide trousers from under the skirt of the coat to the foot, and that skirt over the thigh */
export const SHAROVARY: readonly Cuff[] = [
  [[0.185, 1.64, -0.08], 0.09, 0.094], [[0.25, 1.566, -0.215], 0.083, 0.087], [[0.279, 1.502, -0.281], 0.08, 0.083], [[0.284, 1.41, -0.268], 0.077, 0.08], [[0.289, 1.25, -0.222], 0.07, 0.074], [[0.292, 1.09, -0.178], 0.062, 0.074],
];
export const SKIRT: readonly Cuff[] = [[[0.1, 1.76, 0.09], 0.115, 0.115], [[0.172, 1.668, -0.05], 0.112, 0.114], [[0.24, 1.572, -0.198], 0.103, 0.106]];

/* ───────── the arm hanging: the shoulder at 1.41, the elbow at 1.12, the wrist at 0.9 ───────── */
export const SLEEVE: readonly Ring[] = [
  [1.45, 0.114, 0.003, 0.004, 0.02], [1.442, 0.145, 0.003, 0.037, 0.043], [1.415, 0.176, 0.002, 0.053, 0.056], [1.365, 0.195, 0.002, 0.059, 0.062], [1.27, 0.206, 0.003, 0.052, 0.056], [1.165, 0.213, 0.005, 0.046, 0.05],
  [1.08, 0.215, 0.002, 0.0455, 0.049], [1.0, 0.2145, -0.004, 0.042, 0.045], [0.93, 0.2135, -0.008, 0.037, 0.04],
];
export const CUFF: readonly Ring[] = [[0.962, 0.214, -0.006, 0.0455, 0.0485], [0.888, 0.2125, -0.01, 0.0425, 0.0455], [0.89, 0.2125, -0.01, 0.024, 0.028]];
export const PALM: readonly Ring[] = [[0.905, 0.2125, -0.01, 0.0215, 0.027], [0.868, 0.212, -0.012, 0.0185, 0.033], [0.838, 0.21, -0.014, 0.018, 0.036], [0.822, 0.206, -0.014, 0.013, 0.031]];

/** The arm that brings a hand to a point `d` from the shoulder: the swing forward, the bend of the elbow, which stays behind, and the turn of
 *  the whole arm — about the line of sight while it hangs (`low`), about the upright when it reaches forward. The same as `armTo` of
 *  field3d/crowd.ts, which poses the ranks. */
export function armTo(d: V3, side: 1 | -1, low: boolean): V3 {
  const U = 0.291, F = 0.286, x0 = 0.012 * side, q = low ? d[1] : d[2], h = Math.sqrt(Math.max(1e-4, d[0] * d[0] + q * q - x0 * x0)), y = low ? -h : d[1], z = low ? d[2] : -h;
  const D = Math.min(U + F - 0.004, Math.max(0.09, Math.hypot(y, z))), arc = (a: number, b: number, c: number): number => Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - c * c) / (2 * a * b))));
  return [Math.atan2(-z, -y) - arc(U, D, F), Math.PI - arc(U, F, D), Math.atan2(q, d[0]) - Math.atan2(-h, x0)];
}

/* ───────── the trunk in its coat: height, half-width, half-depth, the middle (from below, as `sling` and `plastron` read it) ───────── */
export const MAN: [number, number, number, number][] = [
  [0.84, 0.166, 0.128, 0.006], [0.91, 0.163, 0.122, 0.003], [0.99, 0.147, 0.107, -0.002], [1.08, 0.152, 0.112, -0.006], [1.2, 0.17, 0.124, -0.01], [1.31, 0.183, 0.124, -0.006], [1.385, 0.176, 0.104, 0.001], [1.432, 0.13, 0.08, 0.004], [1.466, 0.07, 0.068, 0.004],
];
/** The seat of the breeches under the coat, between the thighs. */
export const SEAT: [number, number, number, number][] = [[0.79, 0.02, 0.03, 0.012], [0.825, 0.09, 0.066, 0.01], [0.88, 0.148, 0.103, 0.006], [0.95, 0.15, 0.108, 0.0]];
/** One of the two tails behind the coat (the right): from the waist down over the seat, narrowing, its front edge slanting back; `edge` — only
 *  the piece turned back along that edge, nothing at the waist and widest below. */
export function tail(rows: number, cols: number, off = 0.012, edge = false): Spot[][] {
  const at = (t: number, u: number): V3 => {
    const y = 0.975 - 0.4 * t, w = step(0, 0.35, t), front = 1.9 + 0.62 * t, a = front + (3.17 - 0.14 * t - front) * u, rx = 0.15 + 0.022 * w - 0.024 * t, rz = 0.108 + 0.028 * w - 0.004 * t, fold = 0.006 * t * Math.sin(u * 7);
    return [Math.sin(a) * (rx + off + fold), y, 0.004 - Math.cos(a) * (rz + off + fold)];
  };
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_q, i) => {
    const t = r / (rows - 1), u = ((edge ? 0.04 + 0.42 * t : 1) * i) / (cols - 1), p = at(t, u);
    return { p, n: square(at(t, u - 0.02), at(t, u + 0.02), at(t - 0.02, u), at(t + 0.02, u), [p[0], 0, p[2]]) };
  }));
}

/* ───────── the head: the chin at 1.48, the crown at 1.695 ───────── */
const SKULL: readonly Volume[] = [
  egg([0, 1.617, 0.012], [0.075, 0.079, 0.094], 0.05), egg([0, 1.56, -0.03], [0.058, 0.076, 0.058], 0.05), egg([0, 1.519, -0.036], [0.054, 0.035, 0.046], 0.04), egg([0, 1.548, -0.044], [0.04, 0.03, 0.043], 0.035), egg([0, 1.4955, -0.074], [0.024, 0.016, 0.017], 0.025),
];
const FEATURES: readonly Volume[] = [
  ...SKULL, limb([0, 1.623, -0.083], [0.043, 1.619, -0.064], 0.0115, 0.0095, 0.022), limb([0, 1.608, -0.09], [0, 1.568, -0.112], 0.0075, 0.0105, 0.016), egg([0.0095, 1.563, -0.1], [0.0085, 0.0075, 0.011], 0.01),
  egg([0.043, 1.577, -0.062], [0.021, 0.016, 0.02], 0.028), egg([0, 1.5365, -0.0835], [0.022, 0.0045, 0.0075], 0.009), egg([0, 1.527, -0.0825], [0.019, 0.005, 0.0075], 0.009),
];
const MIDDLE: V3 = [0, 1.585, -0.008], RAD = Math.PI / 180;
/** where a ray from the middle of the head meets its skin: `el` degrees up from level, `az` degrees round from the nose to the right */
export function onHead(el: number, az: number, off = 0): Spot {
  const c = Math.cos(el * RAD), dx = Math.sin(az * RAD) * c, dy = Math.sin(el * RAD), dz = -Math.cos(az * RAD) * c, r = reach(FEATURES, MIDDLE, dx, dy, dz, 0.2) + off, p: V3 = [MIDDLE[0] + dx * r, MIDDLE[1] + dy * r, MIDDLE[2] + dz * r];
  return { p, n: slope(FEATURES, ...p, 0.004) };
}
const mirror = (half: Spot[]): Spot[] => [...half, ...half.slice(1, -1).reverse().map(({ p, n }): Spot => ({ p: [-p[0], p[1], p[2]], n: [-n[0], n[1], n[2]] }))];
const FACE = {
  hero: { el: [84, 60, 36, 23, 13, 5, -5, -12.5, -20.5, -27.5, -31.5, -34, -37.5, -46, -58, -78], az: [0, 7, 16, 28, 44, 70, 105, 143, 180] },
  near: { el: [80, 42, 18, 5, -12, -20, -33, -52, -74], az: [0, 12, 32, 62, 115, 180] },
} as const;
const kept = new Map<string, Spot[][]>();
const once = (key: string, f: () => Spot[][]): Spot[][] => { let v = kept.get(key); if (!v) kept.set(key, (v = f())); return v; };
/** The skin of the head; under a hat its rings above the brow are left out. */
export const face = (detail: 'hero' | 'near', hat: boolean): Spot[][] => once(`face ${detail} ${hat}`, () => FACE[detail].el.filter((el) => !hat || el < 40).map((el) => mirror(FACE[detail].az.map((az) => onHead(el, az)))));
/** The hair, cut short as in the armies of 1812, with whiskers before the ears: a sheet round the back of the head from edge to edge. */
export const hair = (detail: 'hero' | 'near', hat: boolean): Spot[][] => once(`hair ${detail} ${hat}`, () => {
  const rows = ([[86, 0], [62, 34], [38, 52], [22, 70], [6, 76], [-7, 74], [-18, 80], [-24, 104], [-38, 124]] as const).filter(([el], i) => (!hat || el < 40) && (detail === 'hero' || i % 2 === 0 || i === 7)), n = detail === 'hero' ? 9 : 6;
  return rows.map(([el, edge], r) => Array.from({ length: n }, (_, i) => { const az = edge + ((360 - 2 * edge) * i) / (n - 1), s = az > 180 ? onHead(el, 360 - az, r === rows.length - 1 || i === 0 || i === n - 1 ? 0.0025 : 0.008) : onHead(el, az, r === rows.length - 1 || i === 0 || i === n - 1 ? 0.0025 : 0.008); return az > 180 ? { p: [-s.p[0], s.p[1], s.p[2]] as V3, n: [-s.n[0], s.n[1], s.n[2]] as V3 } : s; }));
});
/** What a hat hides: the skin of the brow up from the last ring drawn under one, and the hair of the crown, its edge from the temples up to the middle of
 *  the brow. Open sheets: the back of the head is under the hair. */
export const crown = (detail: 'hero' | 'near'): { brow: Spot[][]; locks: Spot[][] } => {
  const hero = detail === 'hero', side = hero ? [16, 28, 44, 70] : [12, 32, 62], round = [...side.map((a) => -a).reverse(), 0, ...side], n = hero ? 9 : 6;
  const lock = (el: number, edge: number): Spot[] => Array.from({ length: n }, (_, i) => { const az = edge + ((360 - 2 * edge) * i) / (n - 1), s = onHead(el, az > 180 ? 360 - az : az, edge && (i === 0 || i === n - 1) ? 0.0055 : 0.0095); return az > 180 ? { p: [-s.p[0], s.p[1], s.p[2]], n: [-s.n[0], s.n[1], s.n[2]] } : s; });
  return { brow: (hero ? [58, 36] : [58, 18]).map((el, r) => round.map((az) => onHead(el, az, r ? 0 : -0.004))), locks: [lock(89, 0), lock(55, 0), hair(detail, true)[0]!] };
};
/** The chin scales: from under the hat before the ear down the cheek to the chin; every other one stands a little off. */
export const scales = (y0: number, z0: number): Spot[][] => {
  const way = [[24, 86], [10, 85], [-4, 82], [-17, 76], [-29, 67], [-39, 53], [-46, 35], [-50, 16], [-52, 0]] as const;
  return [-1, 1].map((e) => way.map(([el, az], i) => { const { p, n } = onHead(el, az + e * (i < 5 ? 6.5 : 1), 0.004 + 0.003 * (i % 2)), q = i < 5 ? 0 : e * 0.008; return { p: [p[0], p[1] + y0 + q, p[2] + z0] as V3, n: [n[0], n[1] + (i % 2 ? 0.45 : -0.45), n[2]] as V3 }; }));
};
/** A full beard, from ear to ear under the mouth, its lower edge hanging free of the chin: a sheet over the skin, in locks. */
export const beard = (detail: 'hero' | 'near'): Spot[][] => once(`beard ${detail}`, () => {
  const n = detail === 'hero' ? 13 : 7, rows = detail === 'hero' ? 5 : 3;
  return Array.from({ length: rows }, (_, r) => Array.from({ length: n }, (_q, i): Spot => {
    const u = (2 * i) / (n - 1) - 1, a = Math.abs(u), t = r / (rows - 1), top = a < 0.28 ? -31 : -31 + 31 * ((a - 0.28) / 0.72) ** 0.8, low = -62 + 34 * a ** 2, lock = i % 2 ? 1 : 0.55, thick = Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.62)) * (1 - 0.72 * a * a);
    const { p, n: o } = onHead(top + (low - top) * t, 84 * a, 0.002 + 0.02 * thick), s = Math.sign(u) || 1, hang = t * t * (1 - a * a) ** 0.6 * (0.014 + 0.014 * lock);
    return { p: [p[0] * s * (1 - 0.12 * t * t), p[1] - hang, p[2] - hang * 0.35], n: [o[0] * s, o[1] + 0.25 * (lock - 0.8), o[2]] };
  }));
});
const unit = (n: Spot['n']): Spot['n'] => { const l = Math.hypot(...n); return [n[0] / l, n[1] / l, n[2] / l]; };
/** A moustache: hair from under the nose over the upper lip, thin in the middle, fullest beside it, drawn out to a point past the corners of the mouth (L-102). */
export const moustache = (detail: 'hero' | 'near'): Spot[][] => once(`moustache ${detail}`, () => {
  /* at the middle, beside it, at the ends: the upper edge, the lower one (degrees of the head), how far the hair stands out */
  const at = { 0: [-22.5, -26.6, 0.0028], 13: [-20.6, -28.8, 0.0062], 37: [-26.4, -27.6, 0.0022] } as const, rows = detail === 'hero' ? [0, 0.55, 1] : [0.1, 1];
  return rows.map((t) => ([-37, -13, 0, 13, 37] as const).map((az): Spot => {
    const a = Math.abs(az) as 0 | 13 | 37, [top, low, out] = at[a], { p, n } = onHead(top + (low - top) * t, a, 0.0006 + out * Math.sin(Math.PI * Math.min(1, 0.06 + 0.7 * t))), s = Math.sign(az) || 1;
    return { p: [p[0] * s, p[1], p[2]], n: unit([n[0] * s, n[1] + 0.5 - 0.9 * t, n[2]]) };
  }));
});
/** An eyebrow: a low arch of hair along the ridge of the brow, its lower edge standing out; `s` — which side. */
export const eyebrow = (s: number): Spot[][] => once(`brow ${s}`, () => [[17.1, 0.0008], [12.8, 0.0038]].map(([el, off], r) => (s < 0 ? [36, 22, 8] : [8, 22, 36]).map((az): Spot => {
  const { p, n } = onHead(el! + (az === 22 ? 0.9 : az > 30 ? -1.1 + 0.6 * r : -0.3), az, off!); return { p: [p[0] * s, p[1], p[2]], n: unit([n[0] * s, n[1] + 0.3 - 0.5 * r, n[2]]) };
})));
/** How red the skin is: the lips, the end of the nose, the cheeks, the ears (0…1). */
export const blush = (x: number, y: number, z: number): number => {
  const ax = Math.abs(x), near = (px: number, py: number, pz: number, r: number): number => step(r, r * 0.3, Math.hypot(ax - px, (y - py) * 1.2, z - pz));
  const lips = z < -0.07 ? step(0.0085, 0.004, Math.abs(y - 1.5305)) * step(0.027, 0.018, ax) : 0;
  return Math.min(1, lips + 0.38 * near(0.045, 1.558, -0.066, 0.04) + 0.3 * near(0, 1.566, -0.115, 0.026) + (ax > 0.076 && z > -0.03 ? 0.4 : 0));
};
