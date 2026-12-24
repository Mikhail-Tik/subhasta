/* field3d/shared/townsfolk.ts — the people of a town's streets and the things they are known by: a man and a woman of the common people
   on the soldier's own bones (geometry.ts), in their own clothes, and round them the things the sheets of Atkinson and Walker (London,
   1803–1804) and the town's record name: a cabman's tin plate between his shoulders, a watchman's halberd and his round box, a tray of
   kalachi, the yard-keeper's broom and pails, mittens, a whip or an axe in the sash, a married woman's kokoshnik or cap, the checked
   kerchief of a merchant's wife. What a sheet only names, the drawing of it here is ours (a reconstruction; the card says so).

   One model for all men and one for all women: every thing is in the model with its own bit (KIT for a man, WARE for a woman, LOAD for a
   cart), and the shader of field3d/life.ts folds away what a person does not carry. So a hundred different people are one draw call.

   Metres, the figure looks to −z, his right hand is at +x. The skirts of every coat, shirt and frock hang on the root bone from HANG
   down: the shader makes them longer or shorter by the person and lets the knees carry them. */
import { B, Builder, type Detail, HAIR, horseBody, LEATHER, manArms, manHead, manLegs, P } from '../geometry';
import { loop, reach, type Spot, type V3 } from './form';
import { BODY, SPINE, WHOLE } from './horseform';
import { onHead } from './manform';
import { skirtShoes } from './walk';

/** a mark of a vertex from here on: the bit of the thing it belongs to (see geometry.ts, `tint`) */
export const KIT_MARK = 10;
/** …and from here on: one of the digits on a cabman's plate — ten times its place (0…2) and the figure's number (0…3) */
export const DIGIT_MARK = 60;
/** the mark of a frock's straps over the shoulders: under a jacket they are not seen */
export const STRAP = 5;
/** the waist, from which the skirts hang */
export const HANG = 0.98;
/** what a man may have about him */
export const KIT = {
  felt: 0, round: 1, coach: 2, fur: 3, klobuk: 4, sash: 5, mittens: 6, whip: 7, axe: 8, plate: 9, tray: 10, apron: 11, broom: 12, halberd: 13, pails: 14, sack: 15, urn: 16, collar: 17, bundle: 18,
  /* no thing of their own, only how the shader draws him: no beard; bast shoes over wound cloth; a checked shirt; mittens on his hands */
  shaven: 19, bast: 20, checked: 21, gloved: 22,
} as const;
/** and a woman */
export const WARE = { kokoshnik: 0, cap: 1, kerchief: 2, veil: 3, jacket: 4, apron: 5, basket: 6, pails: 7, bundle: 8, shawl: 9, beads: 10, galloon: 11,
  /* the jacket's sleeves over the shift's; mittens; a frock of printed or checked linen */
  sleeved: 12, gloved: 22, checked: 21 } as const;
/** what lies on a cart */
export const LOAD = { sacks: 0, bales: 1, hay: 2, barrels: 3, logs: 4, beds: 5 } as const;
/** how he holds himself: the number the shader reads (life.ts, `armsOf`) */
export const POSE = { free: 0, tray: 1, halberd: 2, broom: 3, talk: 4, sack: 5, pails: 6, reins: 7, folded: 8, basket: 9, armful: 10, takes: 11 } as const;
type P3 = [number, number, number];
export const bits = (...which: number[]): number => which.reduce((s, k) => s + 2 ** k, 0);

/* ───────── cloth ───────── */
/** a round of cloth: its height, half-width, half-depth, the middle, how deep its folds are (a share of the radius) */
type Round = readonly [y: number, rx: number, rz: number, z?: number, fold?: number];
const FOLDS = 9;
function on(rows: readonly Round[], r: number, a: number, off = 0): V3 {
  const i = Math.min(rows.length - 2, Math.max(0, Math.floor(r))), t = Math.min(1, Math.max(0, r - i)), p = rows[i]!, q = rows[i + 1]!, m = (k: 0 | 1 | 2 | 3 | 4): number => (p[k] ?? 0) + ((q[k] ?? 0) - (p[k] ?? 0)) * t;
  const k = 1 + m(4) * Math.cos(a * FOLDS + 1.1 * Math.sin(a * 2 + 0.7));
  return [Math.sin(a) * (m(1) * k + off), m(0), m(3) - Math.cos(a) * (m(2) * k + off)];
}
const across = (a: V3, b: V3, c: V3, d: V3, out: V3): V3 => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]] as const, n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const;
  const l = (Math.hypot(...n) || 1) * (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1);
  return [n[0] / l, n[1] / l, n[2] / l];
};
/** The skin of a garment over its rounds (from the top down): `n` points round it, from the front by the right; `arc` — only from an angle to an angle. */
function cloth(rows: readonly Round[], n: number, o: { off?: number; arc?: readonly [number, number]; from?: number; to?: number } = {}): Spot[][] {
  const off = o.off ?? 0, [a0, a1] = o.arc ?? [0, Math.PI * 2], list: Spot[][] = [];
  for (let r = o.from ?? 0; r <= (o.to ?? rows.length - 1); r++) list.push(Array.from({ length: n }, (_, i): Spot => {
    const a = a0 + ((a1 - a0) * i) / (o.arc ? n - 1 : n), p = on(rows, r, a, off);
    return { p, n: across(on(rows, r, a - 0.06, off), on(rows, r, a + 0.06, off), on(rows, Math.max(0, r - 0.5), a, off), on(rows, Math.min(rows.length - 1, r + 0.5), a, off), [Math.sin(a), 0, -Math.cos(a)]) };
  }));
  return list;
}
/** where a height lies among the rounds */
const level = (rows: readonly Round[], y: number): number => { let i = 0; while (i < rows.length - 2 && y < rows[i + 1]![0]) i++; return i + (rows[i]![0] - y) / (rows[i]![0] - rows[i + 1]![0]); };
/** a narrow band laid on a garment through the points (height, angle) */
function band(rows: readonly Round[], line: readonly (readonly [y: number, a: number])[], wide: number, off: number): Spot[][] {
  const fine = line.flatMap(([y, a], i): (readonly [number, number])[] => { const q = line[i + 1]; if (!q) return [[y, a]]; const m = Math.max(1, Math.round((y - q[0]) / 0.045)); return Array.from({ length: m }, (_, k) => [y + ((q[0] - y) * k) / m, a + ((q[1] - a) * k) / m] as const); });
  return [-1, 1].map((s) => fine.map(([y, a]): Spot => { const r = level(rows, y), rx = on(rows, r, Math.PI / 2)[0], b = a + (s * wide) / 2 / rx; return { p: on(rows, r, b, off), n: [Math.sin(b), 0.1, -Math.cos(b)] }; }));
}
/** a thing of one bit */
function kit(b: Builder, bit: number, lay: () => void): void { const from = b.bone.length; lay(); b.marked(from, KIT_MARK + bit); }

/* a man's coat from the neck to the shin, gathered from the waist */
const COAT: readonly Round[] = [
  [1.472, 0.06, 0.058, 0.006], [1.458, 0.1, 0.07, 0.005], [1.441, 0.15, 0.084, 0.004], [1.402, 0.19, 0.103, 0.002], [1.31, 0.194, 0.127, -0.005], [1.2, 0.18, 0.134, -0.01], [1.08, 0.173, 0.134, -0.009], [HANG, 0.17, 0.13, -0.004, 0.006],
  [0.93, 0.186, 0.146, 0, 0.022], [0.82, 0.212, 0.176, 0.002, 0.034], [0.66, 0.238, 0.208, 0.004, 0.044], [0.5, 0.26, 0.234, 0.006, 0.05], [0.36, 0.276, 0.252, 0.008, 0.054],
];
/* a woman's shift and frock: the frock hangs from above the breast */
const FROCK: readonly Round[] = [
  [1.466, 0.054, 0.054, 0.006], [1.452, 0.092, 0.066, 0.005], [1.434, 0.134, 0.08, 0.003], [1.394, 0.165, 0.1, 0], [1.34, 0.169, 0.124, -0.008],
  [1.27, 0.166, 0.146, -0.016], [1.17, 0.159, 0.139, -0.01], [1.07, 0.163, 0.142, -0.005, 0.008], [HANG, 0.178, 0.156, -0.002, 0.018], [0.84, 0.212, 0.19, 0, 0.034], [0.62, 0.254, 0.234, 0.003, 0.046], [0.36, 0.292, 0.272, 0.006, 0.052], [0.09, 0.322, 0.3, 0.006, 0.056],
];
const SHIFT = 4;

/* ───────── things ───────── */
function head(b: Builder, d: Detail, bearded: boolean): void {
  manHead(b, d, 0, 0, false, bearded);
  if (d !== 'hero' || !bearded) return;
  /* the hair cut round, «в скобку»: fuller over the ears and the nape than a soldier's */
  const n = 9, rows = [34, 18, 2, -14, -27];
  b.sheet(rows.map((el, r) => Array.from({ length: n }, (_, i): Spot => { const az = 74 + (212 * i) / (n - 1), end = i === 0 || i === n - 1 || r === 0, s = az > 180 ? onHead(el, 360 - az, end ? 0.004 : 0.017) : onHead(el, az, end ? 0.004 : 0.017), m = az > 180 ? -1 : 1; return { p: [m * s.p[0], s.p[1], s.p[2]], n: [m * s.n[0], s.n[1], s.n[2]] }; })), B.head, P.hide, { closed: false });
}
/** a covering that follows the skull: from the crown down to `edge` degrees of height, which may differ round the head */
function wrap(edge: (az: number) => number, n: number, rows: number, off: number, swell = 0.008): Spot[][] {
  return Array.from({ length: rows }, (_, r) => Array.from({ length: n }, (_q, i): Spot => {
    const az = (i / n) * 360, side = az > 180 ? 360 - az : az, t = r / (rows - 1), el = 89.9 + (edge(side) - 89.9) * t, s = onHead(el, side, off + swell * Math.sin(Math.PI * Math.min(1, t * 1.1))), m = az > 180 ? -1 : 1;
    return { p: [m * s.p[0], s.p[1], s.p[2]], n: [m * s.n[0], s.n[1], s.n[2]] };
  }));
}
/** A yoke over both shoulders with a pail of water at each end: «носит воду» (the sheet «Dvornick»). */
function pails(b: Builder, fine: boolean): void {
  const n = fine ? 6 : 4, y = (x: number): number => 1.5 - 0.09 * (Math.abs(x) / 0.74) ** 2;
  for (let i = 0; i < 6; i++) { const x0 = -0.74 + (1.48 * i) / 6, x1 = -0.74 + (1.48 * (i + 1)) / 6; b.cap([x0, y(x0), 0.09], [x1, y(x1), 0.09], 0.022, 0.022, B.musket, P.wood, n, 0, [1, 1.5]); }
  for (const s of [-1, 1]) {
    const x = 0.71 * s, seg = fine ? 12 : 7;
    b.link([x, y(x), 0.09], B.musket, [x, 0.93, 0.09], B.musket, 0.007, P.belts, 0, 3);
    for (const e of [-1, 1]) b.link([x, 0.93, 0.09], B.musket, [x + e * 0.135, 0.74, 0.09], B.musket, 0.007, P.steel, 0, 3);
    b.lathe([[0.45, 0.115, 0.115, 0.09], [0.75, 0.142, 0.142, 0.09]], x, B.musket, P.wood, seg, false, true).lathe([[0.72, 0.134, 0.134, 0.09], [0.721, 0.001, 0.001, 0.09]], x, B.musket, P.steel, seg, false, false);
    if (fine) for (const h of [0.5, 0.68]) b.lathe([[h, 0.12 + (h - 0.45) * 0.09, 0.12 + (h - 0.45) * 0.09, 0.09], [h + 0.022, 0.122 + (h - 0.45) * 0.09, 0.122 + (h - 0.45) * 0.09, 0.09]], x, B.musket, P.steel, seg, false, false);
  }
}
/** a kalach: the padlock of white bread, its belly and its bow */
function kalach(b: Builder, x: number, y: number, z: number, fine: boolean): void {
  b.ell([x, y + 0.022, z - 0.03], [0.062, 0.024, 0.036], B.torso, P.pack, fine ? 8 : 5, fine ? 4 : 3);
  const n = fine ? 5 : 3, at = (k: number): P3 => { const a = (k / n) * Math.PI; return [x + Math.cos(a) * 0.045, y + 0.018, z - 0.02 + Math.sin(a) * 0.062]; };
  for (let k = 0; k < n; k++) b.cap(at(k), at(k + 1), 0.013, 0.013, B.torso, P.pack, fine ? 5 : 3, 0);
}
/* the figures on a cabman's plate, by the bars that are lit: across the top, the middle and the foot, and the uprights */
const GLYPHS = [['tr', 'br'], ['tl', 'm', 'tr', 'br'], ['t', 'tr', 'br'], ['t', 'tr', 'm', 'br', 'f']] as const;
function plate(b: Builder): void {
  const z = on(COAT, level(COAT, 1.29), Math.PI)[2] + 0.012;
  b.box(0.125, 0.084, 0.007, [0, 1.29, z], B.torso, P.metal);
  for (const s of [-1, 1]) b.ell([s * 0.054, 1.323, z + 0.004], [0.005, 0.005, 0.003], B.torso, P.steel, 5, 2);
}
function digits(b: Builder): void {
  const z = on(COAT, level(COAT, 1.29), Math.PI)[2] + 0.018, w = 0.0085, h = 0.018;
  for (let place = 0; place < 3; place++) GLYPHS.forEach((bars, g) => {
    const from = b.bone.length, x = (place - 1) * 0.032;
    for (const bar of bars) {
      if (bar.length === 1) b.box(2 * w + 0.004, 0.0045, 0.003, [x, 1.286 + (bar === 't' ? h : bar === 'f' ? -h : 0), z], B.torso, P.boots);
      else b.box(0.0045, h + 0.002, 0.003, [x + (bar[1] === 'r' ? w : -w), 1.286 + (bar[0] === 't' ? h / 2 : -h / 2), z], B.torso, P.boots);
    }
    b.marked(from, DIGIT_MARK + place * 10 + g);
  });
}

/** A man of the streets: trousers and boots (or bast shoes), a kaftan lapped on the breast (or a shirt over the trousers), his beard, and every thing of KIT. */
export function townsman(detail: 'hero' | 'near'): Builder {
  const b = new Builder(), fine = detail === 'hero', n = fine ? 27 : 13, s = fine ? 14 : 8;
  manLegs(b, detail, true);
  const rows = fine ? COAT : COAT.filter((_, i) => ![1, 5, 8, 11].includes(i)), waist = rows.findIndex((r) => r[0] === HANG);
  b.sheet(cloth(rows, n, { to: waist }), B.torso, P.coat).sheet(cloth(rows, n, { from: waist }), B.root, P.coat);
  /* the neck stands open over the shirt; the left breast laps over the right, its edge down to the hem */
  b.lathe([[1.445, 0.067, 0.065, 0.004], [1.496, 0.06, 0.059, 0.004]], 0, B.torso, P.cloth, s, false, false);
  b.sheet(band(COAT, [[1.44, 0.18], [1.38, 0.3], [1.25, 0.42], [1.1, 0.5], [HANG, 0.55]], 0.017, 0.009), B.torso, P.collar, { closed: false });
  if (fine) b.sheet(band(COAT, [[HANG, 0.55], [0.82, 0.52], [0.66, 0.5], [0.5, 0.5], [0.36, 0.5]], 0.017, 0.01), B.root, P.collar, { closed: false });
  manArms(b, detail);
  head(b, detail, true);

  /* hats: a tall felt one, a low round one, a cabman's, a fur-edged cap of the cold months, a monk's klobuk with its veil */
  kit(b, KIT.felt, () => {
    b.lathe([[1.634, 0.142, 0.156, 0.006], [1.64, 0.146, 0.16, 0.006], [1.65, 0.106, 0.119, 0.007]], 0, B.head, P.headgear, s, false, true);
    b.lathe([[1.645, 0.107, 0.12, 0.007], [1.73, 0.093, 0.103, 0.008], [1.805, 0.082, 0.09, 0.009], [1.82, 0.066, 0.073, 0.009], [1.824, 0.002, 0.002, 0.009]], 0, B.head, P.headgear, s, false, false);
  });
  kit(b, KIT.round, () => {
    b.lathe([[1.638, 0.172, 0.182, 0.006], [1.644, 0.176, 0.186, 0.006], [1.654, 0.104, 0.117, 0.007]], 0, B.head, P.headgear, s, false, true);
    b.lathe([[1.65, 0.106, 0.119, 0.007], [1.735, 0.103, 0.114, 0.008], [1.768, 0.09, 0.1, 0.008], [1.777, 0.002, 0.002, 0.008]], 0, B.head, P.headgear, s, false, false);
    b.lathe([[1.655, 0.108, 0.121, 0.007], [1.676, 0.107, 0.12, 0.007]], 0, B.head, P.belts, s, false, false);
  });
  kit(b, KIT.coach, () => {
    b.lathe([[1.655, 0.158, 0.15, 0.004], [1.648, 0.15, 0.156, 0.004], [1.64, 0.105, 0.118, 0.007]], 0, B.head, P.headgear, s, false, false);
    b.lathe([[1.638, 0.105, 0.118, 0.007], [1.7, 0.1, 0.112, 0.008], [1.752, 0.118, 0.13, 0.008], [1.762, 0.112, 0.124, 0.008], [1.764, 0.002, 0.002, 0.008]], 0, B.head, P.headgear, s, false, false);
    b.lathe([[1.648, 0.108, 0.121, 0.007], [1.672, 0.106, 0.118, 0.007]], 0, B.head, P.sash, s, false, false);
  });
  kit(b, KIT.fur, () => {
    b.lathe([[1.6, 0.1, 0.112, 0.012], [1.612, 0.122, 0.134, 0.012], [1.648, 0.128, 0.141, 0.012], [1.684, 0.119, 0.13, 0.012], [1.692, 0.1, 0.11, 0.012]], 0, B.head, P.plume, s, false, false);
    b.lathe([[1.686, 0.103, 0.114, 0.012], [1.742, 0.092, 0.101, 0.014], [1.784, 0.055, 0.06, 0.016], [1.792, 0.002, 0.002, 0.016]], 0, B.head, P.headgear, s, false, false);
  });
  kit(b, KIT.klobuk, () => {
    b.lathe([[1.63, 0.1, 0.112, 0.01], [1.8, 0.108, 0.12, 0.012], [1.812, 0.1, 0.112, 0.012], [1.814, 0.002, 0.002, 0.012]], 0, B.head, P.headgear, s, false, false);
    const m = fine ? 9 : 5; b.sheet([[1.8, 0.112, 0.124, 1.5], [1.64, 0.114, 0.128, 1.4], [1.5, 0.135, 0.13, 1.35], [1.36, 0.19, 0.142, 1.35], [1.2, 0.2, 0.152, 1.3]].map(([y, rx, rz, half]) => Array.from({ length: m }, (_, i): Spot => { const a = Math.PI + ((i / (m - 1)) * 2 - 1) * half!; return { p: [Math.sin(a) * rx!, y!, 0.012 - Math.cos(a) * rz!], n: [Math.sin(a), 0, -Math.cos(a)] }; })), B.head, P.headgear, { closed: false });
  });

  /* the sash wound twice, its ends at the left; in it what the sheet of the peasant names: mittens, a whip or an axe */
  kit(b, KIT.sash, () => {
    b.lathe([[0.962, 0.2, 0.161, -0.002], [0.985, 0.198, 0.159, -0.003], [1.01, 0.195, 0.156, -0.005], [1.055, 0.193, 0.154, -0.008]], 0, B.torso, P.sash, fine ? 18 : 10, false, false);
    for (const dx of [0, 0.034]) b.cap([-0.1 - dx, 0.985, -0.142 + dx * 0.5], [-0.118 - dx * 1.4, 0.73 - dx, -0.205 + dx * 0.5], 0.013, 0.022, B.root, P.sash, fine ? 6 : 4, 1, [1, 0.4]);
  });
  kit(b, KIT.mittens, () => { for (const e of [0, 1]) { b.ell([0.12 + e * 0.045, 1.0 - e * 0.02, -0.128 + e * 0.03], [0.034, 0.075, 0.017], B.torso, P.belts, fine ? 7 : 5, 4); if (fine) b.ell([0.152 + e * 0.045, 0.985, -0.13 + e * 0.03], [0.012, 0.03, 0.011], B.torso, P.belts, 5, 3); } });
  kit(b, KIT.whip, () => { b.cap([0.1, 0.84, 0.17], [0.03, 1.36, 0.165], 0.01, 0.006, B.torso, P.wood, 5, 1); b.link([0.03, 1.36, 0.165], B.torso, [0.09, 1.12, 0.178], B.torso, 0.005, P.boots, LEATHER, 3); });
  kit(b, KIT.axe, () => { b.cap([-0.04, 0.72, 0.176], [0.03, 1.17, 0.162], 0.015, 0.012, B.torso, P.wood, 5, 1, [1, 0.7]); b.box(0.15, 0.085, 0.024, [0.066, 1.15, 0.168], B.torso, P.steel, [0.8, 1], 0, 0, -0.15); });

  /* the cabman's plate; the seller of kalachi with his tray on a strap; the yard-keeper's apron and broom; the watchman's halberd */
  kit(b, KIT.plate, () => plate(b));
  if (fine) digits(b);
  kit(b, KIT.tray, () => {
    b.box(0.64, 0.02, 0.38, [0, 1.12, -0.39], B.torso, P.wood).box(0.6, 0.006, 0.34, [0, 1.134, -0.39], B.torso, P.cloth);
    for (const e of [-1, 1]) { b.box(0.018, 0.055, 0.38, [e * 0.32, 1.14, -0.39], B.torso, P.wood).box(0.64, 0.055, 0.018, [0, 1.14, -0.39 + e * 0.19], B.torso, P.wood); b.link([e * 0.3, 1.15, -0.24], B.torso, [e * 0.075, 1.452, -0.03], B.torso, 0.012, P.belts, 0, 4); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if (fine || (i + j) % 2 === 0) kalach(b, -0.225 + i * 0.15, 1.137, -0.47 + j * 0.155, fine);
    for (const x of [-0.14, 0.02, 0.17]) kalach(b, x, 1.183, -0.4, fine);
  });
  kit(b, KIT.apron, () => {
    const m = fine ? 11 : 6, arc = [-0.95, 0.95] as const;
    b.sheet(cloth(rows, m, { arc, off: 0.009, from: waist - 2, to: waist }), B.torso, P.cloth, { closed: false }).sheet(cloth(rows, m, { arc, off: 0.013, from: waist, to: rows.length - 2 }), B.root, P.cloth, { closed: false });
  });
  kit(b, KIT.broom, () => {
    const at = (t: number): P3 => [-0.13 + 0.23 * t, 1.2 - 0.28 * t, -0.2 - 0.1 * t];
    b.cap(at(-0.35), at(3.1), 0.014, 0.016, B.musket, P.wood, fine ? 6 : 4, 1);
    const [x, y, z] = at(2.9), twigs = fine ? 16 : 7;
    for (let i = 0; i < twigs; i++) { const a = i * 2.4, r = 0.03 + 0.17 * Math.sqrt(i / twigs); b.link([x + Math.cos(a) * 0.022, y + 0.06, z + Math.sin(a) * 0.022], B.musket, [x + 0.27 + Math.cos(a) * r, 0.015, z - 0.11 + Math.sin(a) * r], B.musket, 0.0055, P.pack, HAIR, 3); }
    b.ell([x + 0.03, y - 0.03, z - 0.012], [0.03, 0.045, 0.03], B.musket, P.belts, 6, 3);
  });
  kit(b, KIT.halberd, () => {
    const x = 0.262, z = -0.335;
    b.cap([x, 0.0, z], [x, 2.02, z], 0.017, 0.015, B.musket, P.wood, fine ? 7 : 4, 0).cap([x, 1.98, z], [x, 2.44, z], 0.018, 0.002, B.musket, P.steel, fine ? 6 : 4, 0, [1, 0.45]);
    const blade = (dir: 1 | -1, line: readonly (readonly [number, number])[]): void => { for (const e of [-1, 1] as const) b.sheet([line.map(([, y]): Spot => ({ p: [x + e * 0.006, y > 2.1 ? 2.16 : 2.04, z], n: [e, 0, 0] })), line.map(([d, y]): Spot => ({ p: [x + e * 0.001, y, z - dir * d], n: [e, 0, 0] }))], B.musket, P.steel, { closed: false }); };
    blade(1, [[0.13, 2.26], [0.165, 2.18], [0.175, 2.1], [0.165, 2.02], [0.13, 1.94]]); blade(-1, [[0.03, 2.15], [0.12, 2.11], [0.03, 2.06]]);
  });
  kit(b, KIT.pails, () => pails(b, fine));
  kit(b, KIT.sack, () => { b.ell([0.165, 1.6, 0.05], [0.165, 0.15, 0.36], B.torso, P.cloth, fine ? 11 : 7, fine ? 7 : 5); b.ell([0.165, 1.61, 0.43], [0.035, 0.05, 0.05], B.torso, P.cloth, 6, 3); });
  /* the seller of sbiten: a copper urn on his back wrapped against the frost, its spout under the arm, cups in a box at the belt */
  kit(b, KIT.urn, () => {
    const u = fine ? 14 : 8;
    b.lathe([[0.93, 0.11, 0.11, 0.29], [0.95, 0.15, 0.15, 0.29], [1.32, 0.155, 0.155, 0.29], [1.42, 0.12, 0.12, 0.29], [1.47, 0.06, 0.06, 0.29], [1.5, 0.065, 0.065, 0.29], [1.52, 0.002, 0.002, 0.29]], 0, B.torso, P.armour, u, false, true);
    b.lathe([[1.02, 0.166, 0.166, 0.29], [1.26, 0.17, 0.17, 0.29]], 0, B.torso, P.cloth, u, false, false);
    b.cap([0.12, 1.0, 0.24], [0.33, 1.02, 0.02], 0.022, 0.014, B.torso, P.armour, 6, 1).cap([0.33, 1.02, 0.02], [0.35, 0.96, -0.02], 0.014, 0.012, B.torso, P.armour, 6, 1);
    for (const e of [-1, 1]) b.link([e * 0.13, 1.36, 0.2], B.torso, [e * 0.1, 1.452, -0.03], B.torso, 0.012, P.belts, 0, 4).link([e * 0.1, 1.452, -0.03], B.torso, [e * 0.17, 1.08, -0.11], B.torso, 0.012, P.belts, 0, 4);
    b.box(0.34, 0.09, 0.1, [0, 0.99, -0.2], B.torso, P.wood);
    for (let i = 0; i < 4; i++) b.lathe([[1.0, 0.024, 0.024, -0.2], [1.075, 0.034, 0.034, -0.2]], -0.12 + i * 0.08, B.torso, P.cloth, fine ? 8 : 5, false, false);
  });
  kit(b, KIT.collar, () => b.lathe([[1.39, 0.158, 0.112, 0.002], [1.43, 0.15, 0.108, 0.003], [1.475, 0.108, 0.094, 0.004], [1.515, 0.09, 0.086, 0.004], [1.512, 0.066, 0.064, 0.004]], 0, B.torso, P.plume, s, false, false));
  kit(b, KIT.bundle, () => { b.ell([0.23, 0.58, -0.01], [0.17, 0.18, 0.19], B.foreArmR, P.epaulettes, fine ? 10 : 7, fine ? 7 : 5); for (const e of [-1, 1]) b.ell([0.22 + e * 0.04, 0.775, -0.01], [0.04, 0.05, 0.02], B.foreArmR, P.epaulettes, 5, 3); });
  return b;
}

/** A woman of the streets: a linen shift with full sleeves under a frock hung from the shoulders, and every thing of WARE. */
export function townswoman(detail: 'hero' | 'near'): Builder {
  const b = new Builder(), fine = detail === 'hero', n = fine ? 27 : 14, s = fine ? 14 : 8;
  skirtShoes(b);
  const rows = fine ? FROCK : FROCK.filter((_, i) => ![1, 6, 9, 11].includes(i)), top = rows.findIndex((r) => r[0] === FROCK[SHIFT]![0]), waist = rows.findIndex((r) => r[0] === HANG);
  b.sheet(cloth(rows, n, { to: top }), B.torso, P.lapels).sheet(cloth(rows, n, { from: top, to: waist }), B.torso, P.coat).sheet(cloth(rows, n, { from: waist }), B.root, P.coat);
  const straps = b.bone.length;
  for (const e of [-1, 1]) for (const f of [-1, 1]) b.link([e * 0.082, 1.335, f < 0 ? -0.113 : 0.096], B.torso, [e * 0.106, 1.452, f < 0 ? -0.02 : 0.02], B.torso, 0.013, P.coat, 0, 4);
  b.marked(straps, STRAP);
  b.sheet([1.349, 1.326].map((y) => Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return { p: on(FROCK, level(FROCK, y), a, 0.005), n: [Math.sin(a), 0, -Math.cos(a)] }; })), B.torso, P.collar);
  /* the shift's sleeves, full above the wrist */
  const from = b.bone.length; manArms(b, detail);
  for (let i = from; i < b.bone.length; i++) if (b.part[i] === P.coat) { b.part[i] = P.lapels; const y = b.pos[i * 3 + 1]!, puff = 0.016 * Math.exp(-(((y - 1.0) / 0.08) ** 2)) + 0.012 * Math.exp(-(((y - 1.3) / 0.09) ** 2)); for (let k = 0; k < 3; k++) b.pos[i * 3 + k]! += b.nrm[i * 3 + k]! * puff; }
  head(b, detail === 'hero' ? 'hero' : 'near', false);

  const w = fine ? 20 : 10, hem = fine ? 6 : 4;
  /* a married woman's hair is hidden: a cap, a kokoshnik over it, or a kerchief tied under the chin; a merchant's wife's checked kerchief falls behind */
  kit(b, WARE.cap, () => { b.sheet(wrap((az) => 43 - 66 * Math.min(1, az / 130), w, hem, 0.016, 0.014), B.head, P.headgear); });
  kit(b, WARE.kokoshnik, () => {
    b.sheet(wrap((az) => 43 - 66 * Math.min(1, az / 130), w, hem, 0.013, 0.006), B.head, P.headgear);
    const m = fine ? 13 : 7, edge = (u: number, t: number, back: number): V3 => { const s0 = onHead(46 - 30 * u * u, 84 * Math.abs(u), 0.014).p; return [Math.sign(u) * s0[0] * (1 + 0.2 * t * (1 - u * u)), s0[1] + t * (0.012 + 0.112 * (1 - u * u) ** 0.62), s0[2] + back + 0.012 * t]; };
    const face = (t0: number, t1: number, back: number, dir: 1 | -1, part: number): void => { b.sheet([t1, t0].map((t) => Array.from({ length: m }, (_, i): Spot => { const u = -1 + (2 * i) / (m - 1); return { p: edge(u, t, back), n: [u * 0.7 * -dir, 0.15, dir] }; })), B.head, part, { closed: false }); };
    face(0, 0.8, -0.003, -1, P.headgear); face(0.8, 1, -0.003, -1, P.metal); face(0, 1, 0.008, 1, P.headgear); face(0, 0.14, -0.005, -1, P.metal);
  });
  kit(b, WARE.kerchief, () => {
    b.sheet(wrap((az) => (az < 48 ? 37 : 37 - 92 * Math.min(1, (az - 48) / 34)), fine ? 26 : 14, fine ? 8 : 6, 0.014, 0.012), B.head, P.headgear);
    const m = fine ? 7 : 5; b.sheet([[1.52, 0.09, 1.5], [1.44, 0.145, 1.3], [1.36, 0.15, 0.85], [1.24, 0.16, 0.08]].map(([y, r, half]) => Array.from({ length: m }, (_, i): Spot => { const a = Math.PI + ((i / (m - 1)) * 2 - 1) * half!; return { p: [Math.sin(a) * r! * 1.15, y!, 0.006 - Math.cos(a) * r! * (y! > 1.5 ? 0.9 : 0.82)], n: [Math.sin(a), 0.3, -Math.cos(a)] }; })), B.torso, P.headgear, { closed: false });
    b.ell([0, 1.462, -0.079], [0.02, 0.016, 0.014], B.torso, P.headgear, 6, 3);
    for (const e of [-1, 1]) b.cap([e * 0.01, 1.455, -0.085], [e * 0.035, 1.35, -0.128], 0.01, 0.022, B.torso, P.headgear, fine ? 6 : 4, 1, [1, 0.35]);
  });
  kit(b, WARE.veil, () => {
    const m = fine ? 11 : 6; b.sheet([[1.74, 0.06, 0.07, 1.2], [1.69, 0.1, 0.115, 1.25], [1.58, 0.112, 0.125, 1.15], [1.45, 0.155, 0.135, 1.05], [1.3, 0.205, 0.16, 0.95], [1.12, 0.215, 0.178, 0.9], [0.99, 0.22, 0.19, 0.84]].map(([y, rx, rz, half]) => Array.from({ length: m }, (_, i): Spot => { const t = (i / (m - 1)) * 2 - 1, a = Math.PI + t * half!, k = 1 + 0.035 * Math.cos(t * 11); return { p: [Math.sin(a) * rx! * k, y!, 0.014 - Math.cos(a) * rz! * k], n: [Math.sin(a), 0.1, -Math.cos(a)] }; })), B.torso, P.epaulettes, { closed: false });
  });
  /* a short jacket gathered behind; an apron; a shawl over the shoulders */
  kit(b, WARE.jacket, () => { const J: Round[] = FROCK.slice(0, 10).map(([y, rx, rz, z, f]) => (y > 1.2 ? [y, rx + 0.013, rz + 0.013, z, 0] : [y, rx + 0.02 + (1.2 - y) * 0.07, rz + 0.02 + (1.2 - y) * 0.09, z, (f ?? 0) + 0.02])); const at = J.findIndex((r) => r[0] === HANG); b.sheet(cloth(J, n, { from: 1, to: at }), B.torso, P.cuffs).sheet(cloth(J, n, { from: at }), B.root, P.cuffs); b.sheet(band(J, [[1.44, 0], [1.3, 0], [1.1, 0], [HANG, 0]], 0.016, 0.004), B.torso, P.metal, { closed: false }); });
  kit(b, WARE.apron, () => { const m = fine ? 11 : 6, arc = [-0.74, 0.74] as const; b.sheet(cloth(rows, m, { arc, off: 0.013, from: waist - 1, to: waist }), B.torso, P.cloth, { closed: false }).sheet(cloth(rows, m, { arc, off: 0.014, from: waist, to: rows.length - 2 }), B.root, P.cloth, { closed: false }); b.lathe([[1.045, 0.18, 0.158, -0.004], [1.066, 0.178, 0.156, -0.004]], 0, B.torso, P.sash, s, false, false); });
  kit(b, WARE.shawl, () => { const m = fine ? 21 : 11, S: Round[] = [[1.462, 0.086, 0.078, 0.004], [1.43, 0.16, 0.112, 0.002], [1.36, 0.236, 0.15, 0], [1.24, 0.262, 0.178, 0, 0.012], [1.1, 0.268, 0.19, 0, 0.02]]; b.sheet(cloth(S, m, { arc: [0.35, Math.PI * 2 - 0.35] }), B.torso, P.epaulettes, { closed: false }); for (const e of [-1, 1]) b.cap([e * 0.085, 1.4, -0.12], [e * 0.1, 0.96, -0.185], 0.03, 0.045, B.torso, P.epaulettes, fine ? 7 : 4, 1, [1, 0.3]); });
  kit(b, WARE.beads, () => { for (const [y, rx, rz] of [[1.444, 0.092, 0.075], [1.428, 0.112, 0.088]] as const) for (let i = 0; i < (fine ? 13 : 5); i++) { const a = -1.15 + (2.3 * i) / (fine ? 12 : 4); b.ell([Math.sin(a) * rx, y - 0.02 * Math.cos(a), 0.004 - Math.cos(a) * rz], [0.0088, 0.0088, 0.0088], B.torso, P.belts, 6, 4); } });
  kit(b, WARE.galloon, () => { for (const e of [-0.09, 0.09]) b.sheet(band(FROCK, [[1.33, e], [1.17, e], [1.07, e], [HANG, e]], 0.014, 0.005), B.torso, P.metal, { closed: false }).sheet(band(FROCK, [[HANG, e], [0.84, e * 0.9], [0.62, e * 0.8], [0.36, e * 0.75], [0.1, e * 0.7]], 0.014, 0.006), B.root, P.metal, { closed: false }); });
  /* what she carries */
  kit(b, WARE.basket, () => {
    const x = -0.27, z = -0.2, u = fine ? 12 : 7;
    b.lathe([[0.84, 0.1, 0.13, z], [0.9, 0.125, 0.16, z], [1.0, 0.135, 0.175, z]], x, B.torso, P.wood, u, false, true);
    b.ell([x, 0.985, z], [0.122, 0.05, 0.16], B.torso, P.cloth, u, 4);
    for (let i = 0; i < 6; i++) { const a0 = (i / 6) * Math.PI, a1 = ((i + 1) / 6) * Math.PI, at = (a: number): P3 => [x, 0.99 + Math.sin(a) * 0.16, z + Math.cos(a) * 0.165]; b.cap(at(a0), at(a1), 0.011, 0.011, B.torso, P.wood, 4, 0); }
  });
  kit(b, WARE.pails, () => pails(b, fine));
  kit(b, WARE.bundle, () => { b.ell([0, 1.13, -0.31], [0.22, 0.18, 0.18], B.torso, P.epaulettes, fine ? 12 : 8, fine ? 8 : 5); for (const e of [-1, 1]) b.ell([e * 0.05, 1.31, -0.31], [0.05, 0.035, 0.022], B.torso, P.epaulettes, 5, 3); });
  return b;
}

/** The watchman's box: «стоит в круглой будке на углу каждой главной улицы» (the sheet «Boutoushniki, or Watchmen»): planks round, a door open to the street, a pointed roof. */
export function booth(): Builder {
  const b = new Builder(), W = B.carriage, R = 0.8, open = 0.46, n = 23, at = (r: number, y: number, a: number, k = 1): Spot => ({ p: [Math.sin(a) * r, y, -Math.cos(a) * r], n: [k * Math.sin(a), 0, -k * Math.cos(a)] });
  const wall = (r: number, k: number, part: number, y0: number, y1: number): void => { const row = (y: number): Spot[] => Array.from({ length: n }, (_, i) => at(r, y, open + ((Math.PI * 2 - 2 * open) * i) / (n - 1), k)); b.sheet(k > 0 ? [row(y1), row(y0)] : [row(y0), row(y1)], W, part, { closed: false }); };
  wall(R, 1, P.wood, 0.1, 2.12); wall(R - 0.05, -1, P.wood, 0.1, 2.12);
  for (const y of [0.3, 1.9]) wall(R + 0.014, 1, P.steel, y, y + 0.05);
  for (const s of [-1, 1]) b.box(0.1, 2.06, 0.1, [s * Math.sin(open) * (R - 0.02), 1.1, -Math.cos(open) * (R - 0.02)], W, P.wood);
  b.box(0.78, 0.12, 0.1, [0, 2.09, -Math.cos(open) * (R - 0.02)], W, P.wood);
  b.lathe([[0, 0.92, 0.92], [0.1, 0.9, 0.9]], 0, W, P.steel, 16);
  b.lathe([[2.08, 0.98, 0.98], [2.12, 1.0, 1.0], [2.5, 0.55, 0.55], [2.86, 0.1, 0.1], [2.9, 0.001, 0.001]], 0, W, P.cloth, 16, false, true).ell([0, 2.95, 0], [0.07, 0.07, 0.07], W, P.metal, 8, 5);
  return b;
}

/** A horse in the shafts of a Russian cart: the collar («все упряжные лошади тянут хомутом»), a pad with its girth, and the bow over the withers. */
export function shaftHorse(detail: 'hero' | 'near'): Builder {
  const b = new Builder(), fine = detail === 'hero';
  horseBody(b, detail, { tack: 'none' });
  const from = b.bone.length, N = fine ? 12 : 8, ring = loop(BODY, SPINE, 0.7, N, 0.5), at = (k: number, off: number): P3 => { const p = ring.at[k % N]!, o = ring.out[k % N]!; return [p[0] + o[0] * off, p[1] + o[1] * off, p[2] + o[2] * off]; };
  for (let k = 0; k < N; k++) { b.cap(at(k, 0.022), at(k + 1, 0.022), 0.042, 0.042, B.body, P.boots, fine ? 6 : 4, 0); if (fine) b.cap(at(k, 0.062), at(k + 1, 0.062), 0.016, 0.016, B.body, P.wood, 4, 0); }
  const over = (z: number, a0: number, a1: number, m: number, off: number): Spot[] => Array.from({ length: m }, (_, i): Spot => { const a = a0 + ((a1 - a0) * i) / (m - 1), d = reach(WHOLE, [0, 1.2, z], Math.sin(a), Math.cos(a), 0, 0.5) + off; return { p: [Math.sin(a) * d, 1.2 + Math.cos(a) * d, z], n: [Math.sin(a), Math.cos(a), 0] }; });
  b.sheet([over(-0.1, -0.7, 0.7, 7, 0.044), over(-0.19, -0.7, 0.7, 7, 0.05), over(-0.28, -0.7, 0.7, 7, 0.044)], B.body, P.boots, { closed: false });
  b.sheet([over(-0.16, 0, Math.PI * 2, fine ? 22 : 11, 0.034), over(-0.22, 0, Math.PI * 2, fine ? 22 : 11, 0.034)], B.body, P.belts, { closed: false });
  b.marked(from, LEATHER);
  const bow = (t: number): P3 => { const a = Math.PI * t; return [0.4 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.75, 1.12 + 1.0 * Math.sin(a) ** 0.72, -0.7]; }, m = fine ? 14 : 8;
  for (let k = 0; k < m; k++) b.cap(bow(k / m), bow((k + 1) / m), 0.027, 0.027, B.body, P.wood, fine ? 6 : 4, 0, [1, 1.4]);
  return b;
}

/** The load of a cart by the record: sacks, bales under a cord, hay, barrels, firewood, and in the exodus featherbeds and baggage. */
export function loads(b: Builder): void {
  const W = B.carriage;
  kit(b, LOAD.sacks, () => { for (const [x, y, z, t] of [[-0.27, 1.14, -0.3, 0], [0.27, 1.14, -0.28, 0], [-0.27, 1.14, 0.3, 0], [0.27, 1.14, 0.32, 0], [-0.27, 1.14, 0.9, 0], [0.27, 1.14, 0.92, 0], [-0.1, 1.38, 0.0, 1], [0.12, 1.38, 0.62, 1]] as const) { b.ell([x, y, z], [0.25, 0.16, 0.33], W, P.cloth, 9, 6); b.ell([x, y + 0.01, z + (t ? -0.34 : 0.32)], [0.05, 0.05, 0.05], W, P.cloth, 6, 3); } });
  kit(b, LOAD.bales, () => { for (const [x, y, z, w, h, d] of [[-0.02, 1.22, -0.14, 1.0, 0.44, 0.82], [0.02, 1.22, 0.76, 1.0, 0.42, 0.9], [0.02, 1.62, 0.3, 0.8, 0.36, 1.05]] as const) { b.box(w, h, d, [x, y, z], W, P.cloth, [0.94, 0.95]); for (const e of [-0.28, 0.28]) b.box(w + 0.015, h + 0.015, 0.022, [x, y, z + d * e], W, P.belts, [0.945, 1]); b.box(0.022, h + 0.015, d + 0.015, [x, y, z], W, P.belts, [1, 0.955]); } });
  kit(b, LOAD.hay, () => { b.lathe([[1.0, 0.54, 0.98, 0.42], [1.25, 0.7, 1.12, 0.42], [1.6, 0.74, 1.16, 0.44], [1.95, 0.55, 0.95, 0.46], [2.16, 0.26, 0.6, 0.46], [2.2, 0.01, 0.01, 0.46]], 0, W, P.pack, 15, false, false); b.cap([0, 2.22, -0.75], [0, 2.2, 1.6], 0.035, 0.035, W, P.wood, 6, 1); });
  kit(b, LOAD.barrels, () => { for (const [x, z] of [[-0.29, -0.3], [0.29, -0.28], [-0.29, 0.3], [0.29, 0.32], [-0.29, 0.9], [0.29, 0.92]] as const) { b.lathe([[1.0, 0.2, 0.2, z], [1.18, 0.25, 0.25, z], [1.4, 0.25, 0.25, z], [1.58, 0.2, 0.2, z]], x, W, P.wood, 11, false, false).lathe([[1.555, 0.19, 0.19, z], [1.556, 0.001, 0.001, z]], x, W, P.wood, 11, false, false); for (const [y, r] of [[1.08, 0.227], [1.47, 0.232]] as const) b.lathe([[y, r + 0.003, r + 0.003, z], [y + 0.035, r + 0.006, r + 0.006, z]], x, W, P.steel, 11, false, false); } });
  kit(b, LOAD.logs, () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) for (const e of [-1, 1]) b.cap([(i - (5 - r) / 2) * 0.17, 1.08 + r * 0.15, e * 0.47 - 0.05], [(i - (5 - r) / 2) * 0.17, 1.08 + r * 0.15, e * 0.47 + 0.77], 0.078, 0.07, W, P.hide, 6, 0); });
  kit(b, LOAD.beds, () => { b.ell([0, 1.24, 0.4], [0.56, 0.26, 0.92], W, P.cloth, 12, 6).ell([-0.12, 1.5, 0.75], [0.42, 0.2, 0.5], W, P.epaulettes, 10, 6).ell([0.14, 1.52, 0.05], [0.36, 0.18, 0.4], W, P.pack, 10, 6); b.box(0.62, 0.36, 0.36, [-0.06, 1.26, -0.5], W, P.wood); for (const z of [0.1, 0.85]) b.link([-0.66, 1.3, z], W, [0, 1.76, z], W, 0.012, P.belts).link([0, 1.76, z], W, [0.66, 1.3, z], W, 0.012, P.belts); });
}

/* ───────── far off ───────── */
const FAR_COAT = [1, 3, 5, 7, 10, 12].map((i) => COAT[i]!), FAR_FROCK = [1, 3, 5, 8, 10, 12].map((i) => FROCK[i]!);
/** The same man from a hundred paces: his outline and the things that change it. */
export function farTownsman(): Builder {
  const b = new Builder(), hang = FAR_COAT.findIndex((r) => r[0] === HANG), hat = (bit: number, sec: [number, number, number, number?][]): void => kit(b, bit, () => { b.lathe(sec, 0, B.head, P.headgear, 6, true, false); });
  manLegs(b, 'far'); b.sheet(cloth(FAR_COAT, 7, { to: hang }), B.torso, P.coat).sheet(cloth(FAR_COAT, 7, { from: hang }), B.root, P.coat);
  manArms(b, 'far'); manHead(b, 'far');
  b.ell([0, 1.52, -0.05], [0.058, 0.06, 0.04], B.head, P.hide, 5, 3).ell([0, 1.625, 0.03], [0.082, 0.075, 0.085], B.head, P.hide, 6, 3);
  hat(KIT.felt, [[1.64, 0.14, 0.15], [1.655, 0.1, 0.11], [1.82, 0.07, 0.08]]); hat(KIT.round, [[1.64, 0.17, 0.18], [1.655, 0.1, 0.115], [1.775, 0.09, 0.1]]); hat(KIT.coach, [[1.64, 0.15, 0.155], [1.655, 0.1, 0.11], [1.76, 0.115, 0.125]]); hat(KIT.klobuk, [[1.3, 0.16, 0.15, 0.05], [1.63, 0.105, 0.115], [1.81, 0.105, 0.115]]);
  kit(b, KIT.fur, () => { b.lathe([[1.6, 0.115, 0.125], [1.69, 0.115, 0.125]], 0, B.head, P.plume, 6, false, false).lathe([[1.68, 0.1, 0.11], [1.79, 0.04, 0.045]], 0, B.head, P.headgear, 6, true, false); });
  kit(b, KIT.sash, () => { b.lathe([[0.965, 0.19, 0.15], [1.05, 0.185, 0.146]], 0, B.torso, P.sash, 7, false, false); });
  kit(b, KIT.apron, () => { b.sheet(cloth(FAR_COAT, 4, { arc: [-0.95, 0.95], off: 0.015, from: hang, to: hang + 1 }), B.root, P.cloth, { closed: false }); });
  kit(b, KIT.tray, () => { b.box(0.64, 0.05, 0.38, [0, 1.13, -0.39], B.torso, P.wood).box(0.54, 0.06, 0.28, [0, 1.17, -0.39], B.torso, P.pack, [0.8, 0.8]); });
  kit(b, KIT.halberd, () => { b.box(0.034, 2.42, 0.034, [0.262, 1.21, -0.335], B.musket, P.wood).box(0.014, 0.28, 0.24, [0.262, 2.1, -0.37], B.musket, P.steel); });
  kit(b, KIT.broom, () => { b.link([-0.2, 1.3, -0.17], B.musket, [0.55, 0.38, -0.5], B.musket, 0.018, P.wood, 0, 3); b.lathe([[0.02, 0.17, 0.17, -0.6], [0.42, 0.03, 0.03, -0.5]], 0.68, B.musket, P.pack, 5, false, false); });
  kit(b, KIT.pails, () => farPails(b));
  kit(b, KIT.sack, () => { b.ell([0.165, 1.6, 0.05], [0.165, 0.15, 0.36], B.torso, P.cloth, 6, 4); });
  kit(b, KIT.urn, () => { b.lathe([[0.94, 0.15, 0.15, 0.29], [1.34, 0.155, 0.155, 0.29], [1.5, 0.05, 0.05, 0.29]], 0, B.torso, P.armour, 6, true, false); });
  kit(b, KIT.bundle, () => { b.ell([0.23, 0.58, -0.01], [0.17, 0.19, 0.19], B.foreArmR, P.epaulettes, 5, 3); });
  return b;
}
const farPails = (b: Builder): void => { b.box(1.48, 0.04, 0.05, [0, 1.46, 0.09], B.musket, P.wood); for (const s of [-1, 1]) b.lathe([[0.45, 0.115, 0.115, 0.09], [0.75, 0.142, 0.142, 0.09]], s * 0.71, B.musket, P.wood, 5, true, false).box(0.012, 0.7, 0.012, [s * 0.71, 1.1, 0.09], B.musket, P.belts); };
export function farTownswoman(): Builder {
  const b = new Builder(), hang = FAR_FROCK.findIndex((r) => r[0] === HANG);
  skirtShoes(b, true);
  b.sheet(cloth(FAR_FROCK, 8, { to: 1 }), B.torso, P.lapels).sheet(cloth(FAR_FROCK, 8, { from: 1, to: hang }), B.torso, P.coat).sheet(cloth(FAR_FROCK, 8, { from: hang }), B.root, P.coat);
  const from = b.bone.length; manArms(b, 'far'); for (let i = from; i < b.bone.length; i++) if (b.part[i] === P.coat) b.part[i] = P.lapels;
  manHead(b, 'far');
  for (const bit of [WARE.cap, WARE.kokoshnik]) kit(b, bit, () => { b.ell([0, 1.632, 0.03], [0.09, 0.085, 0.092], B.head, P.headgear, 6, 3); if (bit === WARE.kokoshnik) b.lathe([[1.62, 0.085, 0.03, -0.06], [1.72, 0.1, 0.02, -0.065], [1.785, 0.03, 0.01, -0.07]], 0, B.head, P.headgear, 6, true, false); });
  kit(b, WARE.kerchief, () => { b.lathe([[1.28, 0.12, 0.09, 0.08], [1.46, 0.12, 0.11, 0.03], [1.6, 0.102, 0.105, 0.03], [1.68, 0.08, 0.09, 0.02], [1.72, 0.02, 0.02, 0.02]], 0, B.head, P.headgear, 7, false, false); });
  kit(b, WARE.veil, () => { b.sheet([[1.72, 0.09], [1.45, 0.17], [1.0, 0.22]].map(([y, r]) => [-1, 0, 1].map((e): Spot => ({ p: [e * r!, y!, 0.12 + (1.72 - y!) * 0.12 - Math.abs(e) * 0.06], n: [e * 0.6, 0, 0.8] }))), B.torso, P.epaulettes, { closed: false }); });
  kit(b, WARE.jacket, () => { b.lathe([[0.9, 0.225, 0.205], [1.17, 0.176, 0.156], [1.38, 0.17, 0.115], [1.45, 0.09, 0.075]], 0, B.torso, P.cuffs, 7, false, false); });
  kit(b, WARE.apron, () => { b.sheet(cloth(FAR_FROCK, 4, { arc: [-0.85, 0.85], off: 0.016, from: hang, to: hang + 1 }), B.root, P.cloth, { closed: false }); });
  kit(b, WARE.shawl, () => { b.lathe([[1.1, 0.27, 0.192], [1.36, 0.238, 0.152], [1.46, 0.088, 0.08]], 0, B.torso, P.epaulettes, 7, false, false); });
  kit(b, WARE.basket, () => { b.lathe([[0.84, 0.1, 0.13, -0.2], [1.0, 0.135, 0.175, -0.2]], -0.27, B.torso, P.wood, 5, true, false); });
  kit(b, WARE.pails, () => farPails(b));
  kit(b, WARE.bundle, () => { b.ell([0, 1.13, -0.31], [0.22, 0.18, 0.18], B.torso, P.epaulettes, 6, 4); });
  return b;
}

/* ───────── who wears what ───────── */
export type Rgb = [number, number, number];
/** One person: what is on him (bits of KIT or WARE), how he holds his arms, how long his skirts are, his own height and breadth, the three colours. */
export interface Look { seed: number; kit: number; pose: number; hem: number; tall: number; stout: number; coat: Rgb; under: Rgb; hat: Rgb; /** what he carries, for the card */ carry: string }
const roll = (seed: number, k: number): number => { const s = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** a cloth of the same dye is never twice the same: washed, sunburnt, dusty */
const worn = (c: readonly number[], seed: number, k: number): Rgb => { const l = 0.8 + 0.36 * roll(seed, k), g = (c[0]! + c[1]! + c[2]!) / 3, f = 0.22 * roll(seed, k + 1); return [0, 1, 2].map((i) => Math.min(1, (c[i]! + (g - c[i]!) * f) * l)) as Rgb; };
/** The dress of a type of the town's record. `colours`: the type's own rows — coat (or frock), trousers (or jacket), hat (or headdress);
 *  `cold` — the winter months; `flees` — the days of the exodus; `does` — what he is about. */
export function lookOf(type: string, seed: number, colours: readonly (readonly (readonly number[])[])[], o: { cold?: boolean; flees?: boolean; does?: 'walks' | 'stands' | 'talks' | 'sweeps' | 'drives' | 'buys' } = {}): Look {
  const r = (k: number): number => roll(seed, k), row = colours[Math.floor(r(1) * colours.length)] ?? [[0.42, 0.35, 0.29], [0.8, 0.78, 0.72], [0.23, 0.19, 0.16]], does = o.does ?? 'walks', cold = !!o.cold;
  const woman = type === 'baba' || type === 'merchant-wife';
  const look: Look = { seed, kit: 0, pose: POSE.free, hem: 1, tall: (woman ? 0.9 : 0.95) + 0.09 * r(2), stout: 0.93 + 0.24 * r(3) ** 2, coat: worn(row[0]!, seed, 4), under: worn(row[1]!, seed, 6), hat: worn(row[2]!, seed, 8), carry: '' }, on: number[] = [];
  if (woman) {
    const rich = type === 'merchant-wife';
    on.push(rich || r(10) < 0.24 ? WARE.kokoshnik : r(10) < 0.5 ? WARE.cap : WARE.kerchief);
    if (rich) on.push(WARE.veil, WARE.galloon, WARE.beads); else { if (r(11) < 0.45) on.push(WARE.apron); if (r(12) < 0.4) on.push(WARE.beads); if (r(13) < 0.3) on.push(WARE.galloon); if (r(14) < 0.35) on.push(WARE.checked); }
    if (cold || rich || r(15) < 0.35) on.push(WARE.jacket);
    if (cold || r(16) < 0.35) on.push(WARE.sleeved);
    if (!rich && (cold ? r(17) < 0.75 : r(17) < 0.18)) on.push(WARE.shawl);
    if (cold) on.push(WARE.gloved);
    look.hem = 0.97 + 0.06 * r(18);
    if (does === 'talks') look.pose = POSE.talk;
    else if (does === 'buys') look.pose = POSE.takes;
    else if (o.flees && !rich && r(19) < 0.6) { on.push(WARE.bundle); look.pose = POSE.armful; look.carry = 'узел с пожитками'; }
    else if (!rich && r(19) < 0.1) { on.push(WARE.pails); look.pose = POSE.pails; look.carry = 'вода в вёдрах'; }
    else if (!rich && r(19) < 0.4) { on.push(WARE.basket); look.pose = POSE.basket; look.carry = 'корзина'; }
    else if (r(19) > 0.72) look.pose = POSE.folded;
    look.kit = bits(...new Set(on));
    return look;
  }
  const belted = (): void => { on.push(KIT.sash); if (r(20) < 0.35) on.push(KIT.mittens); if (r(21) < 0.2) on.push(KIT.axe); };
  if (cold) on.push(KIT.gloved, KIT.collar);
  look.hem = 0.98 + 0.2 * r(18);
  switch (type) {
    case 'merchant':
      on.push(cold ? KIT.fur : KIT.round); if (r(20) < 0.25) on.push(KIT.sash);
      look.hem = 1.24 + 0.08 * r(18); look.stout += 0.07;
      look.pose = does === 'talks' ? POSE.talk : does === 'buys' ? POSE.takes : r(19) < 0.45 ? POSE.folded : POSE.free;
      break;
    case 'monk': on.push(KIT.klobuk); look.hem = 1.42; look.pose = does === 'talks' ? POSE.talk : r(19) < 0.6 ? POSE.folded : POSE.free; break;
    case 'budochnik': on.push(cold ? KIT.fur : KIT.round, KIT.sash, KIT.halberd, KIT.shaven); look.hem = 1.12; look.pose = POSE.halberd; break;
    case 'izvozchik': on.push(cold ? KIT.fur : KIT.coach, KIT.sash, KIT.plate, KIT.whip); look.hem = 1.15; look.pose = does === 'drives' ? POSE.reins : does === 'talks' ? POSE.talk : POSE.free; break;
    case 'carriage': on.push(cold ? KIT.fur : KIT.coach, KIT.sash); look.hem = 1.15; look.pose = does === 'drives' ? POSE.reins : POSE.free; break;
    case 'dvornik':
      on.push(cold ? KIT.fur : r(10) < 0.6 ? KIT.felt : KIT.round, KIT.sash, KIT.apron);
      if (does === 'sweeps') { on.push(KIT.broom); look.pose = POSE.broom; } else if (does === 'walks' && r(19) < 0.55) { on.push(KIT.pails); look.pose = POSE.pails; look.carry = 'вода в вёдрах'; } else if (does === 'talks') look.pose = POSE.talk;
      break;
    case 'kalachnik': on.push(cold ? KIT.fur : r(10) < 0.5 ? KIT.felt : KIT.round, KIT.sash, KIT.tray); look.pose = POSE.tray; look.carry = 'калачи на лотке'; break;
    case 'sbitenshchik': on.push(KIT.fur, KIT.sash, KIT.urn); look.pose = does === 'talks' ? POSE.talk : POSE.free; look.carry = 'сбитень в медной посуде и чашки'; break;
    default: {
      /* a peasant, a carter, a workman: the kaftan and its sash, or in the warm months the shirt alone, white or checked, over the trousers */
      belted(); on.push(cold ? KIT.fur : r(10) < 0.42 ? KIT.felt : KIT.round); if (r(11) < 0.6) on.push(KIT.bast);
      if (!cold && r(12) < 0.34) { look.hem = 0.44 + 0.08 * r(18); if (r(13) < 0.5) { on.push(KIT.checked); look.coat = worn([0.8, 0.74, 0.68], seed, 4); } else look.coat = worn([0.84, 0.81, 0.73], seed, 4); }
      if (does === 'drives') { on.push(KIT.whip); look.pose = POSE.reins; } else if (does === 'talks') look.pose = POSE.talk; else if (does === 'buys') look.pose = POSE.takes;
      else if (does === 'walks' && r(19) < 0.16) { on.push(KIT.sack); look.pose = POSE.sack; look.carry = 'мешок на плече'; } else if (o.flees && r(19) < 0.5) { on.push(KIT.bundle); look.carry = 'узел с пожитками'; }
    }
  }
  look.kit = bits(...new Set(on));
  return look;
}
