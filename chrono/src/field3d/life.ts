/* field3d/life.ts — the life of a town's streets, as a function of the date and the minute: walkers and carts along the plan's
   streets, horses standing at the posts, the watchman at his corner, smoke from the chimneys.

   Who is on the street, and how many, is read from the town's file beside the page (tools/gen_life_1812.py from
   data/research/v59/moscow_life.json and petersburg_life.json; what a town's file does not name is not on its streets): the phase of the date — the calm city, the exodus (carriages and carts to the gates), the
   last of the inhabitants hurrying out, the entry of the French columns, the occupation — each with its source and page. What a
   phase does not name is not on the street: after the army has gone through the streets are almost empty, as the source says.
   The night empties them further. The types' look is the albums' (Atkinson and Walker, 1803–1804); a colour no sheet names is
   ours, and the card says so.

   Everything is a function of the minute and a fixed seed: a walker is a trip along one lane of a street, from one corner to the
   next, at his own pace — he appears at a corner and leaves at the next one, never in the middle of a street; the trips that
   happen at a minute are chosen by the hash of the lane, the slot and the trip against the phase's density. Motion follows the
   view's animation clock (the battle's seconds, or a film's own seconds — a function of the minute too).

   Drawing: one man and one woman (shared/townsfolk.ts) with every thing the sheets name on them, and the shader folds away what a person has
   not about him; each has his own height, breadth, skin, hair, beard and dyes; three measures of detail by the distance. The horses, carts and
   the watchmen's boxes are instanced too; one draw lays a shade under all of them, one the chimneys' smoke; only the lanes within 350 m of
   the eye are walked. */
import * as THREE from 'three';
import { bits, booth, DIGIT_MARK, farTownsman, farTownswoman, HANG, KIT, KIT_MARK, LOAD, loads, type Look, lookOf, POSE, shaftHorse, STRAP, townsman, townswoman, WARE } from './shared/townsfolk';
import type { Spot } from './shared/form';
import { onHead } from './shared/manform';
import { LIMB_GLSL, SKIRT_STRIDE, STRIDE, WALK_GLSL } from './shared/walk';
import { CHARACTER_GLSL, NOISE_GLSL } from './shared/finish';
import { PUFF_GLSL, puffTile } from './shared/puffs';
import { GLASS, type Post, postsOf, roundPosts } from './shared/lampposts';
import { AIR_GLSL } from './common';
import { B, BEARD, Builder, HAIR, headgear, HORSE, horseBody, JOINT, manArms, manHead, manLegs, manTrunk, P, PLAIN } from './geometry';
import type { Ground } from './ground';
import type { CityLayer } from './plan1812';

/* ───────── the file beside the page ───────── */
export interface LifeType {
  name: string; source: string; flag: string; evidence: 'documented' | 'mentioned' | 'reconstruction';
  dress: string; does: string; sound: string; taste: string; colour: string; when: string[]; note: string;
  colours: string[][]; carries: string[]; quote?: string;
}
export interface LifeFile {
  phases: { from: string; to: string; phase: string; says: string; street: string; source: string; evidence: string }[];
  types: Record<string, LifeType>;
  senses: { what: string; source: string; evidence: string }[];
  smoke: { note: string; evidence: string };
}
/** What a touch on a figure or a cart tells (the view draws it like its other cards). */
export interface LifeCard { kick: string; title: string; line: string; lines: { head: string; text: string }[]; evidence: 'documented' | 'mentioned' | 'reconstruction'; evidenceText: string }

/* ───────── models ───────── */
type Model = 'man' | 'woman' | 'soldier' | 'horse' | 'dog' | 'telega' | 'kibitka' | 'droshky' | 'carriage' | 'booth';
/** the figure and its things: a thing is shaded by the figure and itself, not by what another carries */
const dressed = (b: Builder): THREE.InstancedBufferGeometry => b.geometry((i) => { const m = b.mark[i]!; return m >= DIGIT_MARK ? KIT.plate + 1 : m >= KIT_MARK ? m - KIT_MARK + 1 : 0; });
/** the measures of detail of a model: how it is made, how far from the eye it is drawn (metres), how many of it at most */
interface Cut { make: () => THREE.InstancedBufferGeometry; to: number; cap: number }
const MODELS: Record<Model, Cut[]> = {
  man: [{ make: () => dressed(townsman('hero')), to: 17, cap: 90 }, { make: () => dressed(townsman('near')), to: 60, cap: 260 }, { make: () => dressed(farTownsman()), to: Infinity, cap: 640 }],
  woman: [{ make: () => dressed(townswoman('hero')), to: 17, cap: 90 }, { make: () => dressed(townswoman('near')), to: 60, cap: 200 }, { make: () => dressed(farTownswoman()), to: Infinity, cap: 420 }],
  soldier: [{ make: () => soldier('hero'), to: 17, cap: 90 }, { make: () => soldier('near'), to: 80, cap: 300 }, { make: () => soldier('far'), to: Infinity, cap: 520 }],
  horse: [{ make: () => shaftHorse('hero').geometry(), to: 30, cap: 60 }, { make: () => shaftHorse('near').geometry(), to: 100, cap: 120 }, { make: farHorse, to: Infinity, cap: 200 }],
  dog: [{ make: dog, to: Infinity, cap: 60 }],
  telega: [{ make: () => vehicle('telega'), to: Infinity, cap: 110 }], kibitka: [{ make: () => vehicle('kibitka'), to: Infinity, cap: 110 }],
  droshky: [{ make: () => vehicle('droshky'), to: Infinity, cap: 110 }], carriage: [{ make: () => vehicle('carriage'), to: Infinity, cap: 110 }],
  booth: [{ make: () => booth().geometry(), to: Infinity, cap: 60 }],
};
const FOLK: Partial<Record<Model, number>> = { man: -1, woman: -2, horse: 1 };

function soldier(detail: 'hero' | 'near' | 'far'): THREE.InstancedBufferGeometry {
  const b = new Builder(), cut = { ...PLAIN, tails: true };
  manLegs(b, detail); manTrunk(b, detail, cut, { pack: true, belts: true }); manArms(b, detail); manHead(b, detail, 0, 0, detail !== 'far'); headgear(b, 'shako', 1.695, detail, B.head, 0, cut);
  const from = b.bone.length; b.ell([0.23, 0.6, -0.01], [0.16, 0.18, 0.18], B.foreArmR, P.epaulettes, detail === 'hero' ? 10 : 6, detail === 'hero' ? 7 : 4).ell([0.22, 0.79, -0.01], [0.06, 0.04, 0.03], B.foreArmR, P.epaulettes, 5, 3); b.marked(from, KIT_MARK + KIT.bundle);
  return b.geometry();
}
function farHorse(): THREE.InstancedBufferGeometry { const b = new Builder(); horseBody(b, 'far', { tack: 'none' }); for (const s of [-1, 1]) b.link([s * 0.4, 1.12, -0.7], B.body, [s * 0.24, 2.05, -0.7], B.body, 0.03, P.wood, 0, 3); b.link([-0.24, 2.05, -0.7], B.body, [0.24, 2.05, -0.7], B.body, 0.03, P.wood, 0, 3); return b.geometry(); }
/** a yard dog sitting by the gate (Labaume, p. 210: chained at the gates, «selon l'usage de Moscou»); its look is ours */
function dog(): THREE.InstancedBufferGeometry {
  const b = new Builder(), R = B.root;
  b.ell([0, 0.4, 0.1], [0.15, 0.24, 0.2], R, P.hide, 9, 6).ell([0, 0.66, -0.08], [0.1, 0.11, 0.11], R, P.hide, 8, 5);
  b.ell([0, 0.63, -0.2], [0.045, 0.045, 0.08], R, P.hide, 6, 4).ell([0, 0.64, -0.27], [0.022, 0.02, 0.02], R, P.boots, 5, 3);
  for (const s of [-1, 1]) {
    b.box(0.035, 0.08, 0.025, [s * 0.06, 0.77, -0.06], R, P.hide, [1, 0.3], 0, 0, s * 0.3);
    b.box(0.05, 0.34, 0.05, [s * 0.07, 0.17, -0.06], R, P.hide).ell([s * 0.11, 0.12, 0.16], [0.07, 0.11, 0.14], R, P.hide, 6, 4);
  }
  b.box(0.03, 0.03, 0.26, [0.05, 0.06, 0.34], R, P.hide, [1, 1], -0.2, 0.3);
  return b.geometry();
}
/** the hind wheel's radius; the fore wheel is smaller by FORE */
const WHEEL = { telega: 0.5, kibitka: 0.5, droshky: 0.42, carriage: 0.62 } as const, FORE = 0.85;
/** a four-wheeled cart, its front to −z: bed, wheels with whole fellies, shafts; the load on it */
function vehicle(kind: 'telega' | 'kibitka' | 'droshky' | 'carriage'): THREE.InstancedBufferGeometry {
  const b = new Builder(), W = B.carriage, WH = B.wheel;
  const r = WHEEL[kind], track = kind === 'droshky' ? 0.62 : 0.72;
  for (const z of [-0.95, 0.95]) for (const s of [-1, 1]) {
    const rr = z < 0 ? r * FORE : r;
    b.spoked(rr - 0.065, rr, 0.055, 0.02, [track * s, rr, z], WH, 18, kind === 'carriage' ? 12 : 10, 7);
  }
  b.box(track * 2 + 0.1, 0.06, 0.06, [0, r * 0.85, -0.95], W, P.steel).box(track * 2 + 0.1, 0.06, 0.06, [0, r, 0.95], W, P.steel);
  /* the shafts, forward to the horse's collar and the bow over it */
  for (const s of [-1, 1]) b.cap([0.5 * s, r * 0.9, -0.95], [0.41 * s, 1.1, -3.62], 0.036, 0.026, W, P.wood, 7, 1);
  if (kind === 'telega') {
    /* the floor on its two beams, the sides of three boards on stakes, a board across for the driver; the load on it by the record */
    b.box(1.1, 0.05, 2.5, [0, 0.96, 0], W, P.wood); for (const s of [-1, 1]) b.box(0.08, 0.1, 2.7, [0.4 * s, 0.88, 0], W, P.wood);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) b.box(0.028, 0.105, 2.56, [(0.565 + 0.035 * k) * s, 1.05 + k * 0.125, 0], W, P.wood, [1, 1], 0, 0, 0.27 * s);
      for (const z of [-1.1, -0.4, 0.35, 1.1]) b.cap([0.57 * s, 0.93, z], [0.69 * s, 1.42, z], 0.022, 0.018, W, P.wood, 5, 0);
    }
    b.box(1.12, 0.24, 0.03, [0, 1.09, 1.25], W, P.wood).box(1.12, 0.06, 0.05, [0, 0.99, -1.25], W, P.wood);
    b.box(1.2, 0.035, 0.26, [0, 1.06, -0.95], W, P.wood);
    loads(b);
  } else if (kind === 'kibitka') {
    /* a deep body of boards, rounded below, on its two beams; over its hinder half a hood of bast on hoops, open to the front, tied down
       with cords; within it the baggage and straw one lay on; a board across for the driver */
    const deep = (z: number, off: number): Spot[] => Array.from({ length: 11 }, (_, i): Spot => { const a = -1.42 + (2.84 * i) / 10, k = 1 - 0.1 * (Math.abs(z - 0.1) / 1.25) ** 3; return { p: [Math.sin(a) * (0.62 + off) * k, 1.5 - Math.cos(a) ** 0.55 * (0.58 + off) * k, z], n: [Math.sin(a), -Math.cos(a), 0] }; });
    b.sheet([1.32, 0.9, 0.1, -0.7, -1.12].map((z) => deep(z, 0)), W, P.wood, { closed: false }).sheet([-1.12, 0.1, 1.32].map((z) => deep(z, -0.03)), W, P.wood, { closed: false });
    for (const z of [-1.12, 1.32]) b.sheet([deep(z, 0), deep(z, 0).map((q): Spot => ({ p: [q.p[0] * 0.5, 1.5 - (1.5 - q.p[1]) * 0.3, z], n: [0, 0, z < 0 ? -1 : 1] }))], W, P.wood, { closed: false }).box(1.12, 0.05, 0.05, [0, 1.42, z], W, P.wood);
    for (const s of [-1, 1]) b.box(0.05, 0.06, 2.5, [s * 0.6, 1.46, 0.1], W, P.wood).box(0.08, 0.1, 2.7, [0.4 * s, 0.9, 0], W, P.wood);
    const hoop = (z: number, off: number): Spot[] => Array.from({ length: 13 }, (_, i): Spot => { const a = -1.5 + (3 * i) / 12, lean = 0.12 * Math.cos(a) * (z < 0.6 ? -1 : 0.4); return { p: [Math.sin(a) * (0.63 + off), 1.46 + Math.cos(a) * (0.74 + off), z + lean], n: [Math.sin(a), Math.cos(a), 0] }; });
    b.sheet([1.3, 0.95, 0.6, 0.25, -0.08].map((z, r) => hoop(z, r % 2 ? -0.012 : 0.004)), W, P.cloth, { closed: false });
    b.sheet([hoop(1.3, 0), hoop(1.3, 0).map((q): Spot => ({ p: [q.p[0] * 0.1, 1.5 + (q.p[1] - 1.46) * 0.1, 1.32], n: [0, 0, 1] }))], W, P.cloth, { closed: false });
    for (const z of [1.28, 0.6, -0.08]) { const q = hoop(z, 0.016); for (let i = 0; i < 12; i++) b.cap(q[i]!.p as [number, number, number], q[i + 1]!.p as [number, number, number], 0.018, 0.018, W, P.wood, 4, 0); }
    b.ell([0, 1.38, 0.45], [0.5, 0.2, 0.75], W, P.pack, 11, 6).ell([-0.14, 1.52, 0.85], [0.34, 0.17, 0.3], W, P.epaulettes, 9, 6).box(1.24, 0.035, 0.28, [0, 1.49, -0.85], W, P.wood);
  } else if (kind === 'droshky') {
    /* the long low bench the fare sits astride, stuffed and covered, its tail turned up; the driver's end before it; a board for the feet
       along each side, and a leather wing over each wheel */
    b.box(0.3, 0.12, 1.84, [0, 0.74, 0.08], W, P.wood, [1, 1]).box(0.1, 0.09, 2.0, [0, 0.64, 0], W, P.wood);
    b.loft([[-0.86, 0.1, 0.03, 0.83], [-0.82, 0.17, 0.075, 0.84], [-0.4, 0.185, 0.09, 0.85], [0.35, 0.2, 0.095, 0.85], [0.8, 0.21, 0.1, 0.87], [0.98, 0.2, 0.09, 0.93], [1.06, 0.12, 0.04, 0.99]], W, P.cloth, 12);
    for (const z of [-0.3, 0.12, 0.54]) b.box(0.4, 0.012, 0.02, [0, 0.945, z], W, P.steel);
    for (const s of [-1, 1]) {
      b.box(0.2, 0.03, 1.16, [0.43 * s, 0.46, 0], W, P.wood).box(0.34, 0.03, 0.05, [0.27 * s, 0.55, -0.4], W, P.steel, [1, 1], 0, 0, 0.55 * s).box(0.34, 0.03, 0.05, [0.27 * s, 0.55, 0.4], W, P.steel, [1, 1], 0, 0, 0.55 * s);
      for (const [z, rr] of [[-0.95, r * FORE + 0.07], [0.95, r + 0.07]] as const) {
        const arc = [-1, 1].map((e) => Array.from({ length: 9 }, (_, i): Spot => { const a = -1.15 + (2.3 * i) / 8; return { p: [track * s + e * 0.09, z < 0 ? r * FORE + Math.cos(a) * rr : r + Math.cos(a) * rr, z + Math.sin(a) * rr], n: [0, Math.cos(a), Math.sin(a)] }; }));
        b.sheet(arc, W, P.cloth, { closed: false });
      }
    }
  } else {
    /* a carriage body slung between its wheels: rounded below, the roof a little arched, a door and three windows a side, mouldings, lamps;
       the coachman's box under its cloth before it, a board for the footmen behind, the straps and springs that carry it */
    const side: [number, number][] = [[-0.86, 2.3], [-0.9, 1.86], [-0.84, 1.5], [-0.66, 1.2], [-0.38, 1.06], [0, 1.02], [0.42, 1.04], [0.74, 1.16], [0.95, 1.42], [1.02, 1.8], [1.0, 2.3]], mid: [number, number] = [0.06, 1.72];
    const wide = (y: number): number => 0.56 + 0.13 * Math.sin(Math.min(1, Math.max(0, (y - 1.02) / 1.28)) * 2.2), O = side.length;
    for (const s of [-1, 1] as const) {
      const ring = (k: number, off: number): Spot[] => side.map(([z, y]): Spot => { const zz = mid[0] + (z - mid[0]) * k, yy = mid[1] + (y - mid[1]) * k; return { p: [s * (wide(yy) + off), yy, zz], n: [s, 0.12, 0] }; });
      b.sheet(s > 0 ? [ring(1, 0), ring(0.7, 0.012), ring(0.36, 0.018), ring(0.01, 0.02)] : [ring(0.01, 0.02), ring(0.36, 0.018), ring(0.7, 0.012), ring(1, 0)], W, P.cloth, { closed: true });
      /* the windows: the door's and one before and behind it, dark glass in a moulding */
      for (const [z, w0, h, y] of [[0.08, 0.5, 0.5, 1.95], [-0.52, 0.42, 0.46, 1.96], [0.68, 0.42, 0.46, 1.96]] as const) {
        const x = wide(y) + 0.022; b.box(0.012, h, w0, [s * x, y, z], W, P.steel);
        for (const e of [-1, 1]) b.box(0.02, 0.022, w0 + 0.04, [s * (x + 0.004), y + (e * h) / 2, z], W, P.metal).box(0.02, h + 0.02, 0.022, [s * (x + 0.004), y, z + (e * w0) / 2], W, P.metal);
      }
      for (const z of [-0.23, 0.39]) b.box(0.01, 0.62, 0.012, [s * (wide(1.4) + 0.024), 1.38, z], W, P.metal);
      b.box(0.012, 0.016, 1.66, [s * (wide(1.64) + 0.021), 1.64, 0.06], W, P.metal).ell([s * (wide(1.55) + 0.045), 1.56, 0.31], [0.02, 0.014, 0.03], W, P.metal, 6, 4);
      b.box(0.26, 0.02, 0.24, [s * 0.62, 0.86, 0.08], W, P.steel).link([s * 0.6, 0.87, 0.18], W, [s * 0.5, 1.06, 0.18], W, 0.014, P.steel, 0, 4).link([s * 0.6, 0.87, -0.02], W, [s * 0.5, 1.06, -0.02], W, 0.014, P.steel, 0, 4);
      b.box(0.13, 0.2, 0.13, [s * 0.68, 1.95, -0.98], W, P.metal, [0.8, 0.8]).box(0.09, 0.12, 0.135, [s * 0.68, 1.95, -0.98], W, P.steel).cap([s * 0.68, 2.05, -0.98], [s * 0.68, 2.16, -0.98], 0.05, 0.012, W, P.metal, 6, 1);
      /* the springs, bent up from the axles, and the straps from them to the body */
      for (const [z0, z1, y0] of [[-1.02, -0.72, 0.62], [1.12, 0.84, 0.72]] as const) {
        const bow = Array.from({ length: 7 }, (_, i): [number, number, number] => { const a = (i / 6) * 2.3; return [s * 0.46, y0 + 0.62 * Math.sin(a * 0.68), z0 + Math.sign(z0) * 0.2 * Math.sin(a) - (z0 - z1) * (i / 6) ** 2 * 0.3]; });
        for (let i = 0; i < 6; i++) b.cap(bow[i]!, bow[i + 1]!, 0.02, 0.018, W, P.steel, 5, 0, [2, 0.7]);
        b.link(bow[6]!, W, [s * 0.46, 1.1, z1 * 0.7], W, 0.018, P.boots, 0, 4);
      }
    }
    /* the front, the bottom and the back between the two sides; the roof */
    b.sheet([-1, 1].map((s) => side.map(([z, y], i): Spot => { const [za, ya] = side[Math.max(0, i - 1)]!, [zb, yb] = side[Math.min(O - 1, i + 1)]!, l = Math.hypot(zb - za, yb - ya); return { p: [s * wide(y), y, z], n: [0, -(zb - za) / l, (yb - ya) / l] }; })), W, P.cloth, { closed: false });
    b.box(0.86, 0.46, 0.012, [0, 1.98, -0.905], W, P.steel);
    b.sheet([-0.93, -0.5, 0.07, 0.64, 1.07].map((z, r) => Array.from({ length: 9 }, (_, i): Spot => { const u = -1 + i / 4, e = r === 0 || r === 4 ? 0 : 1; return { p: [u * 0.72, 2.31 + 0.085 * (1 - u * u) * (0.55 + 0.45 * e), z], n: [u * 0.25, 1, (z - 0.07) * 0.1] }; })), W, P.cloth, { closed: false });
    for (const s of [-1, 1]) b.box(0.05, 0.05, 2.02, [s * 0.715, 2.3, 0.07], W, P.metal); for (const z of [-0.94, 1.08]) b.box(1.46, 0.05, 0.05, [0, 2.3, z], W, P.metal);
    /* the pole that joins the axles, the box with its cloth, the board under the coachman's feet, the footmen's board */
    b.box(0.1, 0.1, 2.3, [0, 0.72, 0], W, P.wood).box(0.7, 0.06, 0.5, [0, 1.62, -1.25], W, P.wood);
    b.lathe([[1.24, 0.5, 0.36, -1.25], [1.3, 0.49, 0.35, -1.25], [1.64, 0.42, 0.29, -1.25], [1.69, 0.38, 0.25, -1.25], [1.7, 0.01, 0.01, -1.25]], 0, W, P.epaulettes, 18, false, false).lathe([[1.22, 0.505, 0.365, -1.25], [1.265, 0.5, 0.36, -1.25]], 0, W, P.metal, 18, false, false);
    for (const s of [-1, 1]) b.cap([s * 0.3, r * 0.9, -0.98], [s * 0.3, 1.32, -1.5], 0.024, 0.02, W, P.steel, 5, 0).cap([s * 0.3, 1.3, -1.45], [s * 0.3, 1.3, -1.84], 0.018, 0.018, W, P.steel, 5, 0);
    b.box(0.8, 0.03, 0.36, [0, 1.32, -1.72], W, P.wood, [1, 1], -0.25).box(0.9, 0.04, 0.34, [0, 0.98, 1.36], W, P.wood); for (const s of [-1, 1]) b.link([s * 0.3, 0.97, 1.3], W, [s * 0.3, r, 0.98], W, 0.02, P.steel, 0, 4);
  }
  return dressed(b);
}

/** a street lantern: a post and a glazed box on it, as the town's own (city.ts, buildLanterns) */
function lampPost(): THREE.InstancedBufferGeometry {
  const b = new Builder(), W = B.carriage;
  b.box(0.14, 3.3, 0.14, [0, 1.65, 0], W, P.steel).box(0.3, 0.3, 0.3, [0, 0.15, 0], W, P.steel);
  b.box(0.36, 0.5, 0.36, [0, 3.55, 0], W, P.cloth, [1.25, 1]).box(0.5, 0.07, 0.5, [0, 3.83, 0], W, P.steel).box(0.3, 0.2, 0.3, [0, 3.96, 0], W, P.steel, [0.3, 1]);
  return b.geometry();
}

/* ───────── the shaders: the bones of a walker, a sitter, a horse's walk; the light of the field ───────── */
/** the middle of an eye and of a brow on the head (manHead) */
const EYE = onHead(5.5, 19.5, -0.0012).p, BROW = onHead(14, 21, 0.001).p;
const F = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));
/** the length of a horse's walking stride */
const PACE = 1.645;
const VS = /* glsl */ `
attribute float bone; attribute float part; attribute vec2 tint;   // tint: how open the point is, its mark (geometry.ts, townsfolk.ts)
attribute vec4 aAt;     // x, y, z, yaw (clockwise from north)
attribute vec4 aDo;     // x: walking cycles (a horse's strides, a cart's metres), y: pose (0 stand or walk, 1 sit), z: walking (0..1), w: local gesture clock
attribute vec3 aC0; attribute vec3 aC1; attribute vec3 aC2;
attribute vec4 aFolk;   // x: the person's own number, y: what is on him (bits), z: how he holds his arms, w: how long his skirts are
attribute vec2 aSize;   // his height and breadth
uniform float uFigure;  // −1 a man, −2 a woman, 1 a horse, 0 anything else
uniform vec2 uWheel;    // the radii of the hind and the fore wheels
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec4 vO; varying float vM; varying vec3 vH;
${WALK_GLSL}
const float PI = 3.14159265;
${LIMB_GLSL}
float h11(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
bool has(int k) { return ((int(aFolk.y + 0.5) >> k) & 1) == 1; }
vec3 rx(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
vec3 rz(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x * c - p.y * s, p.x * s + p.y * c, p.z); }
vec3 aboutX(vec3 p, vec3 o, float a) { return rx(p - o, a) + o; }
/* the arms by what they are about — the shoulder, the elbow, out from the side — and how little they swing with the walk (busy) */
void armsOf(float pose, float t, out vec3 L, out vec3 R, out vec2 busy) {
  L = R = vec3(0.0, 0.19, 0.03); busy = vec2(0.0);
  int k = int(pose + 0.5);
  if (k == ${POSE.tray}) { L = R = vec3(0.35, 1.25, 0.12); busy = vec2(1.0); }
  else if (k == ${POSE.halberd}) { R = vec3(0.25, 0.95, 0.14); L = vec3(0.02, 0.28, 0.05); busy = vec2(0.0, 1.0); }
  else if (k == ${POSE.broom}) { L = vec3(0.2, 1.5, -0.3); R = vec3(0.5, 0.1, -0.25); busy = vec2(1.0); }
  else if (k == ${POSE.talk}) {
    /* the two of a talk share a clock and a number (aDo.x, of opposite signs) and take turns: the same as exchange() of shared/walk.ts */
    float key = abs(aDo.x), at = t - aAt.w - 41.0 * aFolk.x, cue = sin((0.93 + 0.069 * key) * at + key * 2.7) * sign(aDo.x), g = cue * abs(cue) * (0.66 + 0.34 * cos(0.57 * at + key));
    L = vec3(0.12, 1.42, -0.42); R = vec3(0.3 + 0.24 * max(g, 0.0), 0.95 + 0.42 * g, 0.06 + 0.12 * g); busy = vec2(1.0);
  }
  else if (k == ${POSE.sack}) { R = vec3(2.05, 1.55, -0.02); L = vec3(0.0, 0.22, 0.08); busy = vec2(0.0, 1.0); }
  else if (k == ${POSE.pails}) { L = R = vec3(0.12, 0.3, 0.98); busy = vec2(1.0); }
  else if (k == ${POSE.reins}) { L = R = vec3(0.4, 0.9 + 0.05 * sin(t * 1.3), -0.12); busy = vec2(1.0); }
  else if (k == ${POSE.folded}) { L = vec3(0.24, 1.46, -0.52); R = vec3(0.2, 1.4, -0.5); busy = vec2(1.0); }
  else if (k == ${POSE.basket}) { L = vec3(0.1, 1.38, 0.14); busy = vec2(1.0, 0.0); }
  else if (k == ${POSE.armful}) { L = R = vec3(0.42, 1.12, -0.12); busy = vec2(1.0); }
  else if (k == ${POSE.takes}) { float g = 0.5 + 0.5 * sin(t * 0.7); R = vec3(0.55 + 0.3 * g, 0.75 - 0.25 * g, -0.04); busy = vec2(0.0, 1.0); }
}
/* the common dyes of a sash */
vec3 dyeOf(float h) { return h < 0.36 ? vec3(0.45, 0.12, 0.1) : h < 0.54 ? vec3(0.16, 0.2, 0.32) : h < 0.72 ? vec3(0.42, 0.3, 0.16) : h < 0.86 ? vec3(0.2, 0.27, 0.18) : vec3(0.5, 0.42, 0.32); }
vec3 hairOf(float h, float t) { return (h < 0.26 ? vec3(0.12, 0.09, 0.07) : h < 0.58 ? vec3(0.23, 0.15, 0.1) : h < 0.8 ? vec3(0.37, 0.25, 0.15) : h < 0.92 ? vec3(0.52, 0.4, 0.25) : vec3(0.52, 0.5, 0.48)) * t; }
void main() {
  vec3 p = position, n = normal; float b = bone + 0.5, mark = tint.y;
  bool folk = uFigure < -0.5, woman = uFigure < -1.5;
  float seed = aFolk.x, tall = aSize.x > 0.0 ? aSize.x : 1.0, stout = aSize.y > 0.0 ? aSize.y : 1.0;
  /* what this one has not about him is folded away */
  if (mark > ${F(DIGIT_MARK - 0.5)}) { int d = int(mark - ${F(DIGIT_MARK - 0.5)}); if (!has(${KIT.plate}) || d % 10 != int(h11(seed * 37.0 + float(d / 10)) * 4.0)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } }
  else if (mark > ${F(KIT_MARK - 0.5)}) { if (!has(int(mark - ${F(KIT_MARK - 0.5)}))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } }
  if (folk) {
    if (bone == ${B.head}. && part == ${P.hide}. && mark < 0.05 && p.z < -0.06) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }   // the brows are painted (the pixel stage)
    if (woman && has(${WARE.jacket}) && bone == ${B.torso}. && (abs(mark - ${F(KIT_MARK + WARE.galloon)}) < 0.1 || abs(mark - ${F(STRAP)}) < 0.1)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }   // the frock's straps, under the jacket
    if (bone == ${B.head}.) { float f = h11(seed * 53.9) - 0.5, j = h11(seed * 67.1) - 0.5; p.x *= 1.0 + 0.075 * f + (woman ? -0.05 : 0.0) * smoothstep(1.6, 1.5, p.y) + 0.12 * j * smoothstep(1.58, 1.5, p.y) * step(1.47, p.y); if (p.z < -0.07 && p.y < 1.62) p.z += (h11(seed * 71.3) - 0.5) * 0.012 * smoothstep(0.03, 0.0, abs(p.x)) * smoothstep(1.53, 1.56, p.y); }
  }
  float ph = aDo.x, walk = aDo.z, sit = aDo.y;
  if (uFigure < 0.5) {
    float reach = cos(6.2831853 * ph), stride = walk * ${STRIDE};
    vec2 beat = vec2(reach, sin(6.2831853 * ph))*stride;
    float dip = pelvisDip(stride, reach);
    bool thigh = bone == ${B.thighL}. || bone == ${B.thighR}., leg = thigh || bone == ${B.shinL}. || bone == ${B.shinR}. || bone == ${B.footL}. || bone == ${B.footR}.;
    if (folk) {
      if (abs(mark - ${F(BEARD)}) < 0.1 && (has(${KIT.shaven}) || h11(seed * 19.7) > 0.88)) p -= n * 0.05;
      if (!woman && leg && abs(part - ${P.trousers}.0) < 0.5) { float side = sign(p.x) * 0.095; float wide = 1.0 + 0.16 * smoothstep(0.86, 0.62, p.y); p.x = side + (p.x - side) * wide; p.z *= wide; }
      if (bone == ${B.root}. && p.y < ${F(HANG)}) {
        /* the skirts: as long as his own; the knees carry them before and behind; seated, they lie on the lap and fall from the knees */
        bool hung = mark > ${F(KIT_MARK - 0.5)} && part != ${P.cloth}. && part != ${P.metal}. && part != ${P.coat}. && part != ${P.cuffs}.; float d = (${F(HANG)} - p.y) * (hung ? 1.0 : aFolk.w); p.y = ${F(HANG)} - d;
        float k = min(1.0, d / 0.62) * 0.235 * reach * stride / 1.16, side = smoothstep(-0.11, 0.11, p.x), at = mix(-k, k, side), edge = 1.0 - smoothstep(0.17, 0.3, abs(p.x));
        float push = p.z < 0.0 ? min(0.0, at - 0.1 - p.z) : max(0.0, at + 0.12 - p.z);
        p.z += push * edge * (1.0 - sit) + 0.02 * d * beat.y;
        float front = smoothstep(0.07, -0.1, p.z);
        p = mix(p, vec3(p.x * 1.04, mix(${F(HANG)} - 0.3 * d, 1.01 - 0.06 * d - 1.35 * max(0.0, d - 0.42), front), mix(p.z, -0.13 - 0.95 * min(d, 0.46) - 0.1 * max(0.0, d - 0.42), front)), sit);
        if (sit > 0.5 && front > 0.5) n = normalize(mix(vec3(n.x, 1.0, -0.15), vec3(n.x, 0.1, -1.0), smoothstep(0.4, 0.47, d)));
      }
      if (bone == ${B.torso}. || bone == ${B.root}.) p.xz *= stout;
    }
    if (sit > .5) {
      // The driver rests on the seat with both shins hanging down.
      if (thigh) {
        p = aboutX(p, vec3(${JOINT.hipL}), 1.45); n = rx(n, 1.45);
      } else if (bone == ${B.shinL}. || bone == ${B.shinR}. || bone == ${B.footL}. || bone == ${B.footR}.) {
        vec3 knee = vec3(${JOINT.kneeL});
        p += aboutX(knee, vec3(${JOINT.hipL}), 1.45) - knee;
      }
    } else if (walk > .0 && stepLeg(p,n,bone,ph,stride,dip)) {
      p.x -= .034 * sign(p.x) * (1. - smoothstep(.08,.9,p.y));
    }
    vec3 armL, armR; vec2 busy;
    if (folk) armsOf(aFolk.z, aDo.w, armL, armR, busy); else { armL = armR = vec3(.5 * sit, .19, 0.); busy = vec2(0.); }
    if (bone >= ${B.upperArmL}. && bone <= ${B.foreArmR}.) {
      bool left = bone <= ${B.foreArmL}.;
      float side = left ? -1. : 1.; vec3 hold = left ? armL : armR; float swing = 1. - .88 * (left ? busy.x : busy.y);
      float arm = hold.x + swing * side * (.19*beat.x + .053*beat.y);
      if (folk) {
        /* a woman's shoulders are narrower than a soldier's, her arm thinner; a civil coat has no padding */
        float up = smoothstep(1.1, 1.38, p.y), axis = side * mix(0.213, 0.18, up);
        p.x = axis + (p.x - axis) * (woman ? 0.88 : 0.96); p.z *= woman ? 0.9 : 0.97; p.x += side * ((stout - 1.0) * 0.19 - (woman ? 0.026 : 0.01) * up);
      }
      vec3 elbow = vec3(${JOINT.elbowR}), shoulder = vec3(${JOINT.shoulderR}); elbow.x *= side; shoulder.x *= side;
      if (bone == ${B.foreArmL}. || bone == ${B.foreArmR}.) {
        float flex = hold.y + swing * side * (.056*beat.x+.09*beat.y);
        p = aboutX(p, elbow, flex); n = rx(n, flex);
      }
      /* the shoulder itself turns only a little: the coat's sleeve goes over from the breast to the arm */
      float flesh = folk && bone != ${B.foreArmL}. && bone != ${B.foreArmR}. ? mix(.35, 1., smoothstep(shoulder.y + .035, shoulder.y - .13, position.y)) : 1.;
      p = aboutX(p, shoulder, arm * flesh); n = rx(n, arm * flesh);
      p = rz(p - shoulder, side * hold.z * flesh) + shoulder; n = rz(n, side * hold.z * flesh);
    }
    if (folk) {
      float rest = sin(.63*aDo.w)*(1.-walk)*(1.-sit);
      if (bone == ${B.head}.) {
        float look = .148*sin(.81*aDo.w) + .11*rest;
        mat2 turn = mat2(cos(look),sin(look),-sin(look),cos(look));
        p.xz = turn*p.xz; n.xz = turn*n.xz;
      }
      /* the bent back: of the old, and of one under a load */
      int pose = int(aFolk.z + 0.5);
      float lean = -.044*walk + .025*rest - (pose == ${POSE.sack} || pose == ${POSE.pails} ? .1 : pose == ${POSE.broom} ? .13 : 0.) - (h11(seed * 9.1) > .84 ? .11 : 0.), breath = sin(1.53*aDo.w);
      if (bone == ${B.musket}.) { vec3 hand = vec3(0., 1.2, 0.), was = hand, up = vec3(0., 1., 0.); balanceBody(hand, up, beat, breath, .028*rest, lean); p += hand - was; }
      else balanceBody(p,n,beat,breath,.028*rest,lean);
      if (pose == ${POSE.broom}) { float sweep = .27 * sin(2.3*aDo.w) * (bone == ${B.musket}. ? 1. : smoothstep(.55, 1.05, p.y)); mat2 turn = mat2(cos(sweep),sin(sweep),-sin(sweep),cos(sweep)); p.xz = turn*p.xz; n.xz = turn*n.xz; }
    } else if (walk > .0) {
      p.x += .022 * beat.y * smoothstep(.35, .93, p.y);
      p.z -= .043 * max(0.,p.y-.9);
    }
    if (bone == ${B.wheel}.) {
      /* a wheel turns as far as the cart has gone */
      float r = p.z > 0.0 ? uWheel.x : uWheel.y; vec3 hub = vec3(0.0, r, p.z > 0.0 ? 0.95 : -0.95);
      if (r > 0.0) { p = aboutX(p, hub, -ph / r); n = rx(n, -ph / r); }
    }
    p.y -= .42 * sit + dip;
  } else {
    /* a horse at the walk: each hoof on the ground for three fifths of the stride and still on it, then lifted and carried on, the knee
       or the hock bent; standing, a slow nod of the head */
    float cycle = ph;
    if (bone >= ${B.legFL}. && bone <= ${B.legHRlow}. || bone >= ${B.hoofFL}. && bone <= ${B.hoofHR}.) {
      int leg = bone >= ${B.hoofFL}. ? int(bone - ${B.hoofFL}. + 0.5) : int((bone - ${B.legFL}.) * 0.5 + 0.1);
      bool hoof = bone >= ${B.hoofFL}., low = !hoof && mod(bone - ${B.legFL}., 2.0) > 0.5, fore = leg < 2;
      float s = fract(cycle - (leg == 0 ? 0.25 : leg == 1 ? 0.75 : leg == 2 ? 0.0 : 0.5));
      vec2 f = foot(s, 0.62, 0.62 * ${F(PACE)}, 0.12) * step(0.01, walk);
      float zr = fore ? ${F(HORSE.fore.z)} : ${F(HORSE.hind.z)}, top = fore ? ${F(HORSE.fore.top)} : ${F(HORSE.hind.top)}, knee = fore ? ${F(HORSE.fore.knee)} : ${F(HORSE.hind.knee)}, kz = zr + (fore ? ${F(HORSE.fore.kneeBack)} : ${F(HORSE.hind.hockBack)});
      vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
      vec2 a = ik2(P0.yz, vec2(f.y, zr - 0.02 + f.x), length(K0.yz - P0.yz), length(F0.yz - K0.yz), !fore);
      float tu = a.x - atan(-(K0.z - P0.z), -(K0.y - P0.y)), tl = a.y - atan(-(F0.z - K0.z), -(F0.y - K0.y));
      if (hoof) { float r = -tl + (fore ? -1.0 : 0.6) * sin(3.14159 * max(0.0, (s - 0.62) / 0.38)) * 0.9 * walk; vec3 fet = vec3(0.0, ${F(HORSE.fore.fetlock)}, zr); p = aboutX(p, fet, r); n = rx(n, r); }
      if (low || hoof) { p = aboutX(p, K0, tl - tu); n = rx(n, tl - tu); }
      p = aboutX(p, P0, tu); n = rx(n, tu);
    }
    if (bone == ${B.neck}. || bone == ${B.hhead}.) { float a = 0.045 * sin(12.566 * cycle) * walk + 0.05 * sin(aDo.w * 0.4) * (1.0 - walk) - 0.03; p = aboutX(p, vec3(0.0, 1.36, -0.58), a); n = rx(n, a); }
    if (bone == ${B.tail}.) { float a = 0.07 * sin(aDo.w * 0.9) - 0.05; p = aboutX(p, vec3(0.0, 1.36, 0.86), a); p.x += 0.05 * sin(aDo.w * 1.1) * (1.36 - p.y); }
    p.y += 0.012 * sin(12.566 * cycle) * walk;
  }
  p *= tall;
  float c = cos(aAt.w), s = sin(aAt.w);
  vec3 w = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c) + aAt.xyz;
  vN = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);
  vW = w; vO = vec4(position, tint.x);
  /* the colours and the stuff of each part (vM: 0 cloth, 1 hide and hair, 2 planed wood, 3 iron and tin, 4 copper and gold lace, 5 a checked or
     striped weave, 6 leather, 7 bread and straw, 8 fur, 9 skin, 10 wound foot-cloths, 11 plain linen, 12 the staves of a round box, 13 an eye, 14 a mane, 15 brocade) */
  float pt = part + 0.5; int k = int(pt);
  vec3 col = aC0 * 0.8; float m = 0.0;
  if (k == ${P.skin}) {
    float tan_ = h11(seed * 61.3); col = vec3(0.78, 0.62, 0.51) * mix(vec3(1.05, 1.03, 1.02), vec3(0.9, 0.83, 0.78), folk ? tan_ * tan_ : 0.3); m = 9.0;
    if (mark < 1.5) col = mix(col, vec3(0.64, 0.33, 0.28), mark * (woman ? 0.72 : 0.6));
    if (folk && has(${KIT.gloved}) && bone > ${B.head}.5) { col = vec3(0.33, 0.24, 0.16); m = 6.0; }
  }
  else if (k == ${P.boots}) {
    col = vec3(0.115, 0.1, 0.09); m = 6.0;
    if (uFigure > 0.5 && abs(mark - ${F(HAIR)}) < 0.1) { col = aC1; m = 1.0; }
    if (folk && !woman && leg_(bone) && has(${KIT.bast})) { bool foot = bone == ${B.footL}. || bone == ${B.footR}.; col = foot ? vec3(0.52, 0.42, 0.26) : vec3(0.6, 0.56, 0.48); m = foot ? 7.0 : 10.0; }
  }
  else if (k == ${P.wood}) { float h = fract(seed * 5.3 + aAt.w * 0.13); col = mix(vec3(0.36, 0.26, 0.17), vec3(0.37, 0.33, 0.28), h) * (0.82 + 0.3 * h11(h + 2.0)); m = 2.0; if (!folk && aFolk.z > 1.5) { m = 12.0; col *= 1.35; } }
  else if (k == ${P.steel}) { col = vec3(0.24, 0.24, 0.25); m = 3.0; if (folk && bone == ${B.torso}.) col = vec3(0.42, 0.42, 0.43); }
  else if (k == ${P.metal}) { col = folk && !woman ? vec3(0.62, 0.62, 0.6) : folk ? vec3(0.66, 0.5, 0.2) : vec3(0.5, 0.42, 0.24); m = folk && !woman ? 3.0 : 4.0; }
  else if (k == ${P.armour}) { col = vec3(0.6, 0.33, 0.19); m = 4.0; }
  else if (folk) {
    bool rich = woman && has(${WARE.veil});
    if (k == ${P.coat}) { col = aC0; m = has(${KIT.checked}) ? 5.0 : rich ? 15.0 : 0.0; }
    else if (k == ${P.collar}) col = woman ? mix(aC0, vec3(0.62, 0.48, 0.2), has(${WARE.galloon}) ? 0.85 : 0.0) * 0.95 : aC0 * 0.72;
    else if (k == ${P.cuffs}) { col = woman ? aC1 : aC0 * 0.82; if (rich) m = 15.0; }
    else if (k == ${P.lapels}) { bool sleeve = bone > ${B.head}.5 && has(${WARE.sleeved}); col = sleeve ? aC1 : vec3(0.84, 0.81, 0.74); m = !sleeve ? 11.0 : rich ? 15.0 : 0.0; }
    else if (k == ${P.trousers}) { col = aC1; m = 11.0; }
    else if (k == ${P.headgear}) { col = aC2; if (woman && has(${WARE.kerchief}) && h11(seed * 4.7) > 0.5) m = 5.0; }
    else if (k == ${P.plume}) { col = mix(vec3(0.2, 0.15, 0.11), vec3(0.5, 0.44, 0.36), h11(seed * 8.9)); m = 8.0; }
    else if (k == ${P.sash}) col = dyeOf(h11(seed * 43.7)) * (0.85 + 0.3 * h11(seed * 11.9));
    else if (k == ${P.cloth}) { col = vec3(0.8, 0.77, 0.69) * (0.82 + 0.2 * h11(seed * 15.1)); m = 11.0; }
    else if (k == ${P.belts}) { col = woman ? vec3(0.55, 0.1, 0.09) : vec3(0.3, 0.21, 0.14); m = 6.0; }
    else if (k == ${P.pack}) { col = abs(mark - 1.0) < 0.1 ? vec3(0.4, 0.32, 0.2) : vec3(0.74, 0.55, 0.31); m = 7.0; }
    else if (k == ${P.epaulettes}) { col = dyeOf(h11(seed * 27.3)) * 1.25; m = 5.0; }
    else if (k == ${P.hide}) { col = hairOf(h11(seed * 73.7), 0.85 + 0.3 * h11(seed * 11.9)); m = 1.0; }
  } else {
    if (k <= ${P.lapels}) col = aC0;
    else if (k == ${P.trousers}) col = aC1;
    else if (k == ${P.headgear} || k == ${P.plume}) col = aC2;
    else if (k == ${P.belts}) { col = uFigure > 0.5 ? vec3(0.17, 0.12, 0.09) : vec3(0.72, 0.68, 0.6); m = uFigure > 0.5 ? 6.0 : 0.0; if (bone == ${B.carriage}.) { col = vec3(0.46, 0.38, 0.26); m = 7.0; } }
    else if (k == ${P.cloth}) { col = aC1; m = bone == ${B.carriage}. ? (aFolk.z > 1.5 ? (aC1.x > 0.6 ? 0.0 : 12.0) : aFolk.z > 0.5 ? 6.0 : 11.0) : 0.0; }
    else if (k == ${P.pack}) { col = bone == ${B.carriage}. && has(${LOAD.hay}) ? vec3(0.56, 0.5, 0.27) : aC2; m = bone == ${B.carriage}. && has(${LOAD.hay}) ? 7.0 : 0.0; }
    else if (k == ${P.epaulettes}) { col = aFolk.z > 0.5 ? aC1 * 1.5 + 0.03 : vec3(0.5, 0.2, 0.15); m = aFolk.z > 0.5 ? 0.0 : 5.0; }
    else if (k == ${P.hide}) { col = uFigure > 0.5 ? mix(aC0, aC1, min(1.0, mark) * 0.8) : bone == ${B.carriage}. ? mix(vec3(0.72, 0.69, 0.64), vec3(0.36, 0.27, 0.19), step(0.5, h11(floor(position.x * 5.9 + 9.0) + floor(position.y * 6.7) * 7.0))) : aC0; m = uFigure > 0.5 ? 1.0 : 0.0; }
  }
  vC = col; vM = m; vH = bone == ${B.head}. && uFigure < -0.5 ? hairOf(h11(seed * 73.7), 0.85 + 0.3 * h11(seed * 11.9)) + vec3(0.0, 0.0, 2.0 * step(uFigure, -1.5)) : vec3(-1.0);
  if (folk && bone == ${B.head}. && k == ${P.boots}) { vM = 13.0; float g = h11(seed * 31.3); vC = g < 0.42 ? vec3(0.2, 0.12, 0.07) : g < 0.72 ? vec3(0.3, 0.38, 0.45) : vec3(0.28, 0.3, 0.2); }
  if (part == ${P.boots}. && uFigure > 0.5 && abs(mark - ${F(HAIR)}) < 0.1) vM = 14.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`.replace('void main() {', `bool leg_(float b) { return b >= ${B.thighL}. && b <= ${B.shinR}. || b == ${B.footL}. || b == ${B.footR}.; }\nvoid main() {`);
const FS = /* glsl */ `
${CHARACTER_GLSL}
${NOISE_GLSL}
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${AIR_GLSL}
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec4 vO; varying float vM; varying vec3 vH;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float d = length(vW - uEye), close = 1.0 - smoothstep(9.0, 26.0, d), open = 0.34 + 0.66 * vO.w;
  int m = int(vM + 0.5); vec3 base = vC, v = (uEye - vW) / max(d, 1e-3); float shine = 0.0;
  if (close > 0.0) {
    /* the stuff itself, close by: a weave, a check, the grain of a board, bast plaited, foot-cloths wound */
    vec3 q = vO.xyz; float round_ = atan(q.x, -q.z), arc = round_ * clamp(length(q.xz), 0.07, 0.34);
    if (m == 0 || m == 11) { float w = surfNoise(vec2(arc * 34.0, q.y * 26.0)) - 0.5, t = surfNoise(vec2(arc * 210.0, q.y * 240.0)) - 0.5; base *= 1.0 + close * (0.07 * w + 0.17 * t); }
    else if (m == 2) { float g = surfNoise(vec2((q.x + q.y) * 46.0, q.z * 3.0)) - 0.5, r = surfNoise(vec2((q.x - q.y) * 130.0, q.z * 9.0)) - 0.5; base *= 1.0 + close * (0.36 * g + 0.2 * r); }
    else if (m == 7) base *= 1.0 + close * 0.42 * (surfNoise(vec2(q.x + q.z, q.y - q.z) * 95.0) - 0.45);
    else if (m == 8) base *= 1.0 + close * 0.6 * (surfNoise(vec2(arc * 150.0, q.y * 70.0)) - 0.5);
    else if (m == 1) base *= 1.0 + close * 0.2 * (surfNoise(vec2(q.z * 60.0 + arc * 60.0, q.y * 26.0)) - 0.5);
    else if (m == 12) { float u = round_ * 6.05, k = fract(u), own = surfNoise(vec2(floor(u) * 7.3, 0.5)), g = surfNoise(vec2(u * 26.0, q.y * 2.6 + own * 9.0)) - 0.5; base *= (0.82 + 0.36 * own) * (1.0 + close * 0.5 * g) * (1.0 - 0.6 * (1.0 - smoothstep(0.0, 0.055, min(k, 1.0 - k)))); }
    else if (m == 10) base *= 1.0 - close * 0.42 * (1.0 - smoothstep(0.05, 0.14, abs(fract(q.y * 11.0 + abs(round_) * 0.7) - 0.5)));
  }
  if (close > 0.0 && vH.x >= 0.0) {
    /* the face: the brows, the lids, the white and the iris of an eye, the shade under the lip — by the place on the head, so every face keeps its own */
    vec3 q = vO.xyz; float ax = abs(q.x), she = step(1.5, vH.z); vec3 hair = vH - vec3(0.0, 0.0, 2.0 * she); vec2 e = vec2(ax - ${F(EYE[0])}, q.y - ${F(EYE[1])});
    if (m == 13) { float r = length(vec2(e.x + 0.0006, e.y * 1.05 - 0.0006)); vec3 iris = base; base = mix(vec3(0.62, 0.58, 0.54), iris * 0.35, smoothstep(0.0058, 0.005, r)); base = mix(base, iris, smoothstep(0.0048, 0.0038, r)); base = mix(base, vec3(0.02), smoothstep(0.0026, 0.0019, r)); base *= 1.0 - 0.6 * smoothstep(0.0016, 0.0046, e.y); shine = 0.8; }
    else if (m == 9 && q.z < -0.05) {
      float along = (ax - ${F(BROW[0])}) / 0.0175, arch = ${F(BROW[1])} + 0.0022 - 0.0034 * along * along - 0.0012 * along, thick = mix(0.0036, 0.0021, she) * (1.0 - 0.45 * max(0.0, along));
      float brow = (1.0 - smoothstep(thick * 0.45, thick, abs(q.y - arch))) * (1.0 - smoothstep(0.75, 1.12, abs(along))) * (0.7 + 0.3 * surfNoise(vec2(q.x * 900.0, q.y * 300.0)));
      float socket = 1.0 - smoothstep(0.5, 1.35, length(vec2(e.x / 0.0175, e.y / 0.0125))), lid = (1.0 - smoothstep(0.0006, 0.0017, abs(e.y - 0.0062 + 42.0 * e.x * e.x))) * (1.0 - smoothstep(0.009, 0.0135, abs(e.x)));
      base *= 1.0 - close * (0.24 * socket + 0.5 * lid); base = mix(base, hair * 0.8, close * 0.88 * brow);
      base *= 1.0 + close * 0.1 * (surfNoise(q.xy * 260.0) - 0.5);
    }
  }
  if (m == 15) {
    /* brocade: a lattice of ogees with a flower in each, a gold thread in the pattern */
    float fade = 1.0 - smoothstep(8.0, 34.0, d); vec2 g = vec2(atan(vO.x, -vO.z) * 2.5465, vO.y * 7.5); float f = cos(6.2831853 * g.x) + cos(6.2831853 * g.y);
    vec2 c = f > 0.0 ? g - floor(g + 0.5) : g - floor(g) - 0.5; float leaf = 0.15 + 0.06 * cos(6.0 * atan(c.x, c.y)), flower = 1.0 - smoothstep(leaf - 0.025, leaf + 0.025, length(c)), net = 1.0 - smoothstep(0.08, 0.2, abs(f)), gold = fade * max(flower * 0.85, net * 0.6);
    base = mix(base, vec3(0.62, 0.46, 0.2), gold * 0.62); shine = 0.25 * gold;
  }
  if (m == 14) { base *= 1.0 + (0.25 + 0.75 * close) * 0.7 * (surfNoise(vec2(vO.z * 120.0 + vO.x * 90.0, vO.y * 7.0)) - 0.45); m = 1; }
  if (m == 5) {
    float a = atan(vO.x, -vO.z), fade = 1.0 - smoothstep(14.0, 60.0, d);
    float u = smoothstep(0.32, 0.36, abs(fract(a * 3.8) - 0.5)), w = smoothstep(0.32, 0.36, abs(fract(vO.y * 13.0) - 0.5)), line = (1.0 - smoothstep(0.03, 0.05, abs(fract(a * 3.8 + 0.5) - 0.5))) + (1.0 - smoothstep(0.03, 0.05, abs(fract(vO.y * 13.0 + 0.5) - 0.5)));
    base *= 1.0 - fade * (0.24 * (u + w) - 0.12); base = mix(base, base * vec3(0.55, 0.4, 0.42), fade * 0.5 * min(1.0, line));
  }
  float dn = dot(n, uSun), sun = clamp((dn + 0.12) / 1.12, 0.0, 1.0) * sunShadow(vW + n * 0.1);
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5), col = base * (amb * open + uSunColour * sun * 0.9 * (0.6 + 0.4 * vO.w) + edgeLight(n, vW) * 0.6 * open);
  if (shine > 0.0) col += shine * (uSky * 0.1 + uSunColour * sun * 0.6 * pow(max(dot(n, normalize(v + uSun)), 0.0), 60.0));
  if (m == 9) { float wrap_ = clamp((dn + 0.45) / 1.45, 0.0, 1.0); col += base * vec3(0.5, 0.16, 0.1) * uSunColour * (wrap_ - max(dn, 0.0)) * 0.22 * sun; }
  float near = 1.0 - smoothstep(40.0, 85.0, d);
  if (near > 0.0) {
    float h = max(dot(n, normalize(v + uSun)), 0.0);
    if (m == 3 || m == 4) { vec3 r = reflect(-v, n), sky = mix(uGround * 0.4, uSky * (0.85 + 0.6 * max(r.y, 0.0)), smoothstep(-0.12, 0.22, r.y)); col = mix(col, base * (0.3 * amb + 1.1 * sky) * open + uSunColour * sun * (pow(h, 50.0) * (0.35 + base) * 1.3 + 0.25 * base), 0.7 * near); }
    else if (m == 6 || m == 1) col += near * open * (uSunColour * sun * 0.12 * pow(h, m == 6 ? 30.0 : 18.0) + uSky * 0.1 * pow(1.0 - max(dot(n, v), 0.0), 4.0));
  }
  if (m == 0 || m == 5 || m == 11 || m == 8 || m == 15) col = fibreFinish(col, n, uEye - vW, 0.0); else if (m == 1) col = fibreFinish(col, n, uEye - vW, 1.0);
  gl_FragColor = vec4(inAir(col, vW, d), 1.0);
}`;

/* ───────── the shade under each: dark where he stands, and away from the sun as long as the sun is low ───────── */
const SHADE_VS = /* glsl */ `
attribute vec4 aAt; attribute vec4 aShape;   // where it stands, its yaw; half its breadth, half its length, its height, the fall of the ground a metre away from the sun
uniform vec3 uSun;
varying vec2 vQ; varying vec3 vP; varying vec2 vL; varying vec3 vW;
void main() {
  float up = max(uSun.y, 0.05), far = min(aShape.z * length(uSun.xz) / up, 5.5) * smoothstep(0.02, 0.1, uSun.y), wide = max(aShape.x, aShape.y) * 1.25 + 0.12;
  vec2 dir = -normalize(uSun.xz + vec2(1e-5)), side = vec2(-dir.y, dir.x), q = dir * mix(-wide, far + wide, position.y * 0.5 + 0.5) + side * position.x * wide;
  float c = cos(aAt.w), s = sin(aAt.w);
  vQ = vec2(q.x * c + q.y * s, -q.x * s + q.y * c); vL = vec2(dir.x * c + dir.y * s, -dir.x * s + dir.y * c) * far; vP = vec3(aShape.xy, far);
  vec3 w = vec3(aAt.x + q.x, aAt.y + 0.03 + aShape.w * max(0.0, dot(q, dir)), aAt.z + q.y); vW = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const SHADE_FS = /* glsl */ `
uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${AIR_GLSL}
varying vec2 vQ; varying vec3 vP; varying vec2 vL; varying vec3 vW;
void main() {
  /* measured in the thing's own breadths: at its foot, and along the line its shadow falls, softer and narrower towards the head */
  vec2 q = vQ / vP.xy, l = vL / vP.xy; float t = clamp(dot(q, l) / max(dot(l, l), 1e-5), 0.0, 1.0);
  float foot = 1.0 - smoothstep(0.35, 1.25, length(q)), thrown = (1.0 - smoothstep(0.66 - 0.4 * t, 1.05, length(q - l * t) / (1.0 - 0.22 * t))) * (1.0 - 0.4 * t);
  float d = length(vW - uEye), sun = dot(uSunColour, vec3(0.33)), sky = dot(uSky, vec3(0.33)), k = sun / max(1e-3, sun + 1.3 * sky);
  float a = max(foot * 0.42, thrown * k * 0.78 * sunShadow(vW)) * (1.0 - smoothstep(110.0, 190.0, d));
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.03, 0.03, 0.035, a);
}`;

/* ───────── the smoke of the chimneys ───────── */
const SMOKE_VS = /* glsl */ `
attribute vec4 aS;   // x: the puff's own number, y: how strong the stove is now (0..1), z: the chimney's top, w: unused
uniform float uT; uniform float uPx; uniform vec2 uWind; uniform vec3 uSun;
varying float vA; varying float vLife; varying float vSeed; varying vec3 vSunV;
void main() {
  float life = fract(uT / 26.0 + aS.x), k = aS.y;
  /* the draught lifts it, the wind bends it over */
  vec3 p = position + vec3(uWind.x * (0.5 + 0.5 * life) * life * 26.0, 0.6 + 15.0 * (1.0 - exp(-1.7 * life)) / 0.817, uWind.y * (0.5 + 0.5 * life) * life * 26.0)
         + vec3(sin(aS.x * 40.0 + uT * 0.3 + life * 4.0), 0.0, cos(aS.x * 31.0 + uT * 0.27 + life * 3.0)) * life * 1.5;
  vLife = life; vSeed = fract(aS.x * 5.3); vA = k * smoothstep(0.0, 0.08, life) * (1.0 - life);
  vSunV = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = k <= 0.01 ? 0.0 : min(600.0, (1.6 + life * 9.5) * uPx / max(1.0, -mv.z));
}`;
const SMOKE_FS = /* glsl */ `
${PUFF_GLSL}
uniform vec3 uSunColour; uniform vec3 uSky; uniform float uT; varying float vA; varying float vLife; varying float vSeed; varying vec3 vSunV;
void main() {
  vec4 b = puffBody(vec2(gl_PointCoord.x * 2.0 - 1.0, 1.0 - gl_PointCoord.y * 2.0), vSeed, vLife * 0.8, uT * 0.05 * (vSeed - 0.5), uT * 0.2);
  float a = b.w * vA * 0.5; if (a < 0.004) discard;
  vec3 sky = uSky * 0.55 + vec3(0.06);
  gl_FragColor = vec4(puffLight(vec3(0.68, 0.7, 0.74), b, vSunV, uSunColour * 0.6, sky, sky * 0.6) * a, a);
}`;

/* ───────── the street lanterns: a warm point and its halo, a slight flicker of the oil flame ───────── */
const LAMP_VS = /* glsl */ `
attribute float aSeed; uniform float uT; uniform float uPx; uniform float uLit;
varying float vK;
void main() {
  vec4 mv = viewMatrix * vec4(position, 1.0);
  float d = max(1.0, -mv.z);
  mv.xyz *= 1.0 - min(0.5, 0.55 / d);   // the flame is seen through its glass: before the box, not in it
  vK = uLit * (0.88 + 0.12 * sin(uT * (5.0 + aSeed * 3.0) + aSeed * 40.0)) * (1.0 - smoothstep(250.0, 500.0, d));
  gl_Position = projectionMatrix * mv;
  gl_PointSize = vK <= 0.01 ? 0.0 : clamp(2.6 * uPx / d, 2.0, 90.0);
}`;
const POOL_VS = /* glsl */ `
attribute vec4 aP; uniform float uT; uniform float uLit; varying vec2 vQ; varying float vK;
void main() { vQ = position.xz / 7.0; vK = uLit * (0.9 + 0.1 * sin(uT * (5.0 + aP.w * 3.0) + aP.w * 40.0));
  gl_Position = projectionMatrix * viewMatrix * vec4(position + aP.xyz, 1.0); }`;
const POOL_FS = /* glsl */ `
varying vec2 vQ; varying float vK;
void main() { float d = dot(vQ, vQ); if (d > 1.0) discard; float a = exp(-d * 4.5) * 0.28 * vK; gl_FragColor = vec4(vec3(1.0, 0.66, 0.32) * a, 1.0); }`;
const LAMP_FS = /* glsl */ `
varying float vK;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q); if (d > 1.0) discard;
  float a = (exp(-d * 18.0) * 1.6 + exp(-d * 3.5) * 0.28) * vK; gl_FragColor = vec4(vec3(1.0, 0.7, 0.36) * a, a); }`;

/* ───────── who walks where ───────── */
interface Lane { pts: { x: number; z: number }[]; cum: number[]; len: number; named: boolean; out: boolean; square: boolean; cx: number; cz: number; id: number;
  /** metres from the walkers' way out to the carts' (0: they share it) */ road: number }
function pointAt(L: Lane, s: number): { x: number; z: number } {
  let lo = 1, hi = L.cum.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (L.cum[mid]! < s) lo = mid + 1; else hi = mid; }
  const a = L.pts[lo - 1]!, b = L.pts[lo]!, f = (s - L.cum[lo - 1]!) / Math.max(1e-6, L.cum[lo]! - L.cum[lo - 1]!);
  return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f };
}
/** a point at `s` metres along a lane, and its heading over the six metres about it (so a walker turns a corner, not snaps,
 *  and a column's files keep their places round it) */
function along(L: Lane, s: number): { x: number; z: number; yaw: number; fx: number; fz: number } {
  const p = pointAt(L, s), a = pointAt(L, Math.max(0, s - 3)), b = pointAt(L, Math.min(L.len, s + 3)), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1;
  return { x: p.x, z: p.z, yaw: Math.atan2(dx, -dz), fx: dx / d, fz: dz / d };
}
/** the same place `r` metres out from the houses' side, over the roadway */
function aside<T extends { x: number; z: number; fx: number; fz: number }>(w: T, r: number): T { return r ? { ...w, x: w.x + w.fz * r, z: w.z - w.fx * r } : w; }
interface Agent { model: Model; type: string; x: number; z: number; yaw: number; ph: number; walk: number; sit: number; col: number[][]; carry: string; r: number; lift?: number;
  /** a person's own look (shared/townsfolk.ts); what lies on a cart (bits of LOAD) */ look?: Look; load?: number }
const NOBODY = { seed: 0, kit: 0, pose: 0, hem: 1, tall: 1, stout: 1 };
/** what a cart carries by the words of its card */
const LOADED: Record<string, number> = { 'мешки': LOAD.sacks, 'мешки с мукой': LOAD.sacks, 'сено': LOAD.hay, 'бочонки': LOAD.barrels, 'дрова': LOAD.logs, 'тюки товара': LOAD.bales, 'перины и поклажа': LOAD.beds };
/** half the breadth and half the length of the shade under each, and its height */
const SHADE: Record<Model, readonly [number, number, number]> = { man: [0.27, 0.24, 1.72], woman: [0.33, 0.31, 1.6], soldier: [0.27, 0.27, 1.75], horse: [0.34, 1.15, 1.7], dog: [0.16, 0.3, 0.7], telega: [0.8, 1.35, 1.4], kibitka: [0.78, 1.3, 1.9], droshky: [0.6, 1.15, 0.9], carriage: [0.85, 1.3, 2.3], booth: [0.86, 0.86, 2.5] };
interface Drawn { geo: THREE.InstancedBufferGeometry; mesh: THREE.Mesh; at: THREE.InstancedBufferAttribute; doo: THREE.InstancedBufferAttribute; c0: THREE.InstancedBufferAttribute; c1: THREE.InstancedBufferAttribute; c2: THREE.InstancedBufferAttribute; folk: THREE.InstancedBufferAttribute; size: THREE.InstancedBufferAttribute }
/** one distance of a model: its geometry is made when somebody first stands at that distance (a dozen milliseconds each, not all at the door) */
interface Level { cut: Cut; mat: THREE.ShaderMaterial; n: number; drawn: Drawn | null }
interface Stand { x: number; z: number; yaw: number }
/** a place beside a lane for those who stand: when it is taken (h), what is done there, their numbers, the way beside the walkers */
interface Spare { h: number; what: number; a: number; b: number; r: number; x: number; z: number; fx: number; fz: number; yaw: number }
const DOES = ['walks', 'stands', 'talks', 'sweeps', 'drives', 'buys'] as const;
const h1 = (a: number, b = 0, c = 0): number => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
/** how empty the hour makes a street, 0 by day … 1 at night: dawn at five to seven, dusk from half past six to half past eight */
const nightly = (mm: number): number => { const hr = (((mm % 1440) + 1440) % 1440) / 60; return 1 - Math.min(1, Math.max(0, (hr - 5) / 2)) * (1 - Math.min(1, Math.max(0, (hr - 18.5) / 2))); };
const hex = (s: string): number[] => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];
const REACH = 350;
/** the bodies of carriages and droshkies, and the coats of the horses with their manes: ours, the sheets are not coloured by us */
const LACQUER = [[0.2, 0.06, 0.05], [0.06, 0.11, 0.1], [0.07, 0.08, 0.15], [0.13, 0.09, 0.06], [0.05, 0.05, 0.05]];
const COATS = [[[0.36, 0.2, 0.11], [0.06, 0.05, 0.045]], [[0.42, 0.22, 0.12], [0.4, 0.23, 0.13]], [[0.12, 0.09, 0.08], [0.05, 0.045, 0.04]], [[0.52, 0.5, 0.47], [0.3, 0.29, 0.28]], [[0.5, 0.38, 0.23], [0.1, 0.08, 0.06]], [[0.3, 0.17, 0.1], [0.06, 0.05, 0.045]]];
/* the street's density by the phase (walkers and carts per 100 m of a lane on a named street; a quarter's own side street has
   half the walkers and a third of the carts), its mix of types. The calm city is busy; in the exodus the carts go out in a
   household's train (a carriage or a kibitka, then the telegas with its goods) and ordinary life thins; after the army has
   gone the streets are almost empty (Bakhrushin, p. 23); on the day of the entry the columns come in; then a few soldiers
   about the houses, two or three together, and the last inhabitants */
const STREET: Record<string, { walk: number; cart: number; soldiers: number; mix: string[]; carts: Model[] }> = {
  city: { walk: 2.2, cart: 0.45, soldiers: 0, mix: ['peasant', 'peasant', 'baba', 'baba', 'merchant', 'dvornik', 'kalachnik', 'monk', 'merchant-wife', 'peasant'], carts: ['telega', 'telega', 'droshky', 'carriage', 'droshky'] },
  /* the cold months: no summer cart, no cabman's droshky (the sheets draw them for summer); the sbiten seller is out */
  winter: { walk: 1.7, cart: 0, soldiers: 0, mix: ['peasant', 'sbitenshchik', 'baba', 'merchant', 'dvornik', 'peasant', 'kalachnik', 'baba', 'sbitenshchik', 'peasant'], carts: [] },
  exodus: { walk: 1.3, cart: 0.6, soldiers: 0, mix: ['peasant', 'baba', 'baba', 'merchant', 'dvornik', 'peasant'], carts: ['carriage', 'kibitka', 'telega', 'kibitka', 'carriage'] },
  'last-exodus': { walk: 0.45, cart: 0.6, soldiers: 0, mix: ['peasant', 'baba', 'baba'], carts: ['telega', 'kibitka', 'telega'] },
  entry: { walk: 0.03, cart: 0, soldiers: 1.0, mix: ['baba'], carts: [] },
  occupation: { walk: 0.06, cart: 0, soldiers: 0.35, mix: ['baba', 'peasant'], carts: [] },
};
/** whose card a cart carries */
const DRIVES: Partial<Record<Model, string>> = { droshky: 'izvozchik', carriage: 'carriage', kibitka: 'kibitka', telega: 'telega' };

export class Life {
  readonly group = new THREE.Group();
  private readonly meshes = new Map<Model, Level[]>();
  private readonly shade: { geo: THREE.InstancedBufferGeometry; at: THREE.InstancedBufferAttribute; shape: THREE.InstancedBufferAttribute; cap: number };
  /** the watchmen's boxes, one at the corner of each named street where there is room */
  private readonly boxes = new Map<number, Stand>();
  private readonly lanes: Lane[] = [];
  private readonly chimneys: { x: number; z: number; y: number; burn: number }[];
  private readonly smoke: THREE.Points;
  private readonly smokeU: Record<string, THREE.IUniform>;
  private readonly lamps: THREE.Points;
  private readonly posts: THREE.Mesh | null = null;
  /** the lantern posts the town itself has built (city.ts, buildLanterns), by squares of eight metres */
  private readonly lit = new Map<string, Post[]>();
  private readonly pools: THREE.Mesh;
  private readonly lampU: Record<string, THREE.IUniform>;
  private readonly materials: THREE.ShaderMaterial[] = [];
  private agents: Agent[] = [];
  /** each type's rows of colours, and the looks made from them (a look is a function of the type, the number and the days alone) */
  private readonly dyes: Map<string, number[][][]>;
  private readonly looks = new Map<string, Map<number, Look>>();
  /** where on a lane people may stand, and what they are about: worked out once for each lane */
  private readonly stands = new Map<Lane, Spare[]>();
  private taken: Map<string, { x: number; z: number; rank: number }[]> | null = null;
  private readonly sun: THREE.Vector3;
  private readonly day0: number;
  /** the phase of the street now, for the card «Вид и слои» */
  phaseNow = '';
  /** the phases' streets with only those the town's record names */
  private readonly street: typeof STREET;

  /** D-72: one empty draw of each material its people and carts are drawn with (their draws are made when a kind first comes near),
   *  for the field to make their programs behind the haze and not in a frame of the walk; the caller takes it away and disposes of its
   *  geometries. */
  warmables(): THREE.Group {
    const out = new THREE.Group(), drawn = new Set<THREE.Material>();
    this.group.traverse((o) => { const mm = (o as THREE.Mesh).material; if (mm && !Array.isArray(mm)) drawn.add(mm); });
    for (const m of this.materials) {
      if (drawn.has(m)) continue;
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
      /* the people's and carts' shapes have normals, and a program is made for that (three.js `vertexNormals`) */
      g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
      g.instanceCount = 0;
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; out.add(mesh);
    }
    return out;
  }

  constructor(private readonly g: Ground, city: CityLayer, private readonly data: LifeFile, shared: Record<string, THREE.IUniform>, dateStart: string,
    chimneys: { x: number; z: number; y: number; burn: number }[], private readonly solid: (x: number, z: number) => boolean = () => false,
    private readonly manors: readonly { x: number; z: number; ux: number; uz: number; nx: number; nz: number }[] = []) {
    this.dyes = new Map(Object.entries(data.types).map(([k, q]) => [k, q.colours.map((row) => row.map(hex))]));
    this.sun = (shared.uSun?.value as THREE.Vector3 | undefined) ?? new THREE.Vector3(0, 1, 0);
    const has = (type: string): boolean => !!this.data.types[type];
    this.street = Object.fromEntries(Object.entries(STREET).map(([k, q]) => [k, { ...q, soldiers: has('french-soldier') ? q.soldiers : 0, mix: q.mix.filter(has), carts: q.carts.filter((c) => has(DRIVES[c]!)) }]));
    this.day0 = Date.parse(`${dateStart}T00:00:00Z`) / 60000;
    this.chimneys = chimneys;
    for (const [m, cuts] of Object.entries(MODELS) as [Model, Cut[]][]) {
      const wheel = m in WHEEL ? WHEEL[m as keyof typeof WHEEL] : 0;
      const mat = new THREE.ShaderMaterial({ uniforms: { ...shared, uFigure: { value: FOLK[m] ?? 0 }, uWheel: { value: new THREE.Vector2(wheel, wheel * FORE) } }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
      this.materials.push(mat);
      this.meshes.set(m, cuts.map((cut): Level => ({ cut, mat, n: 0, drawn: null })));
    }
    {
      const geo = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(2, 2), cap = 700, mk = (name: string): THREE.InstancedBufferAttribute => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
      geo.index = quad.index; geo.setAttribute('position', quad.getAttribute('position')); geo.instanceCount = 0;
      const mat = new THREE.ShaderMaterial({ uniforms: { ...shared }, vertexShader: SHADE_VS, fragmentShader: SHADE_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false; mesh.renderOrder = 2; this.materials.push(mat); this.group.add(mesh);
      this.shade = { geo, at: mk('aAt'), shape: mk('aShape'), cap };
    }
    const own = postsOf(city);
    for (const p of own) { const k = `${Math.floor(p.x / 8)},${Math.floor(p.z / 8)}`, c = this.lit.get(k); if (c) c.push(p); else this.lit.set(k, [p]); }
    /* the lanes: both sides of every named street; outside each street-facing edge of a quarter, two metres off its red line */
    let id = 0;
    /* a plan that names no street (Petersburg, 1776) has its quarters' fronts for streets: each is walked and lit like a named one, its carts
       keep to the roadway, on the right of it («разъезжаются вправо»: Atkinson and Walker, «The Droshka») */
    const fronts = city.streets.length === 0, posts: number[] = [];
    const lane = (raw: { x: number; z: number }[], named: boolean, square = false): void => {
      /* resampled every 8 m; where a house, a wall or a church stands on the way the lane ends there and starts again after it */
      let pts: { x: number; z: number }[] = [];
      for (let k = 1; k < raw.length; k++) {
        const a = raw[k - 1]!, b = raw[k]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 8));
        for (let j = k === 1 ? 0 : 1; j <= n; j++) {
          const q = { x: a.x + ((b.x - a.x) * j) / n, z: a.z + ((b.z - a.z) * j) / n };
          if (solid(q.x, q.z)) { if (pts.length > 1) lane1(pts, named, square); pts = []; } else pts.push(q);
        }
      }
      if (pts.length > 1) lane1(pts, named, square);
    };
    const lane1 = (way: { x: number; z: number }[], named: boolean, square: boolean): void => {
      const pts = own.length ? roundPosts(way, this.postsNear(way), solid) : way;
      const cum = [0];
      for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1]! + Math.hypot(pts[k]!.x - pts[k - 1]!.x, pts[k]!.z - pts[k - 1]!.z));
      const len = cum[cum.length - 1]!;
      if (len < 25) return;
      const cx = pts.reduce((s, q) => s + q.x, 0) / pts.length, cz = pts.reduce((s, q) => s + q.z, 0) / pts.length;
      const a = pts[0]!, z = pts[pts.length - 1]!;
      /* outbound: the lane leads away from the town's middle (the exodus goes out by it) */
      const out = Math.hypot(z.x, z.z) > Math.hypot(a.x, a.z) + 10;
      let road = 0;
      if (fronts && !square) {
        let free = 26;
        for (let k = 0; k < pts.length; k++) {
          const p = pts[Math.max(0, k - 1)]!, q = pts[Math.min(pts.length - 1, k + 1)]!, d = Math.hypot(q.x - p.x, q.z - p.z) || 1, ox = (q.z - p.z) / d, oz = -(q.x - p.x) / d;
          for (let r = 2; r < free; r += 1.5) if (solid(pts[k]!.x + ox * r, pts[k]!.z + oz * r)) free = r;
        }
        road = Math.min(6, Math.max(0, free / 2 - 2.4));
      }
      this.lanes.push({ pts, cum, len, named, out: out && !square, square, cx, cz, id: id++, road });
    };
    for (const s of city.streets) {
      if (s.id.includes('embankment')) continue;
      /* the middle line every 8 m; each side's lane keeps 1.8 m off the houses (where they stand nearer than the plan's width,
         the lane comes in towards the middle, never nearer than a metre to it) */
      const mid: { x: number; z: number; nx: number; nz: number }[] = [];
      for (let k = 1; k < s.line.length; k++) {
        const a = s.line[k - 1]!, b = s.line[k]!, L = Math.hypot(b.x - a.x, b.z - a.z) || 1, n = Math.max(1, Math.ceil(L / 8));
        for (let j = k === 1 ? 0 : 1; j <= n; j++) mid.push({ x: a.x + ((b.x - a.x) * j) / n, z: a.z + ((b.z - a.z) * j) / n, nx: -(b.z - a.z) / L, nz: (b.x - a.x) / L });
      }
      for (const side of [-1, 1]) {
        const offs = mid.map((q) => {
          let o = s.width / 2 - 1.8;
          while (o > 1 && (solid(q.x + q.nx * (o + 1.6) * side, q.z + q.nz * (o + 1.6) * side) || solid(q.x + q.nx * o * side, q.z + q.nz * o * side))) o -= 0.5;
          return o;
        });
        for (let k = 1; k < offs.length; k++) offs[k] = Math.min(offs[k]!, offs[k - 1]! + 1.2);
        for (let k = offs.length - 2; k >= 0; k--) offs[k] = Math.min(offs[k]!, offs[k + 1]! + 1.2);
        const pts = mid.map((q, k) => {
          const o = Math.min(offs[Math.max(0, k - 1)]!, offs[k]!, offs[Math.min(offs.length - 1, k + 1)]!) * side;
          return { x: q.x + q.nx * o, z: q.z + q.nz * o };
        });
        lane(side > 0 ? pts : pts.reverse(), true);
      }
    }
    for (const blk of city.blocks) {
      const P0 = blk.p, n = P0.length;
      let area2 = 0;
      for (let k = 0; k < n; k++) { const a = P0[k]!, b = P0[(k + 1) % n]!; area2 += a.x * b.z - b.x * a.z; }
      const sgn = area2 > 0 ? 1 : -1;
      for (let k = 0; k < n; k++) {
        if (blk.f[k] !== '1') continue;
        const a = P0[k]!, b = P0[(k + 1) % n]!, L = Math.hypot(b.x - a.x, b.z - a.z);
        if (L < 30) continue;
        const ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, ox = uz * sgn * 2.2, oz = -ux * sgn * 2.2;
        const way = [{ x: a.x + ox + ux * 3, z: a.z + oz + uz * 3 }, { x: b.x + ox - ux * 3, z: b.z + oz - uz * 3 }];
        lane(fronts && sgn < 0 ? way.reverse() : way, fronts && L > 40);
      }
    }
    /* a square: three lanes along its long axis (the town's market by day; the columns' way on the day of the entry — the way
       is ours, the card says so) */
    for (const q of city.squares) {
      const P0 = q.poly; if (!P0 || P0.length < 3) continue;
      const cx = P0.reduce((a, v) => a + v.x, 0) / P0.length, cz = P0.reduce((a, v) => a + v.z, 0) / P0.length;
      let sxx = 0, szz = 0, sxz = 0;
      for (const v of P0) { sxx += (v.x - cx) ** 2; szz += (v.z - cz) ** 2; sxz += (v.x - cx) * (v.z - cz); }
      const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th);
      let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
      for (const v of P0) { const s = (v.x - cx) * ux + (v.z - cz) * uz, t = -(v.x - cx) * uz + (v.z - cz) * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
      /* from the end nearer the town's north (the Voskresenskie gates' side on Red Square) */
      const dir = cz + s0 * uz < cz + s1 * uz ? 1 : -1, a0 = dir > 0 ? s0 + 18 : s1 - 18, a1 = dir > 0 ? s1 - 18 : s0 + 18;
      for (const f of [0.32, 0.5, 0.68]) {
        const t = t0 + (t1 - t0) * f, pts: { x: number; z: number }[] = [];
        for (let k = 0; k <= 6; k++) { const s = a0 + ((a1 - a0) * k) / 6; pts.push({ x: cx + s * ux - t * uz, z: cz + s * uz + t * ux }); }
        lane(pts, true, true);
      }
    }
    /* the watchman's round box beside the corner he keeps: off the walkers' way, out of the houses */
    for (const L of this.lanes) {
      if (!L.named || L.square) continue;
      const w = along(L, 0);
      if ([...this.boxes.values()].some((q) => Math.hypot(q.x - w.x, q.z - w.z) < 110)) continue;
      const near = this.lanes.filter((o) => Math.hypot(o.cx - w.x, o.cz - w.z) < o.len / 2 + 6);
      const free = (x: number, z: number): boolean => {
        for (let k = 0; k < 8; k++) if (this.solid(x + Math.cos(k * 0.785) * 1.05, z + Math.sin(k * 0.785) * 1.05)) return false;
        if (this.post(x, z, 1.3)) return false;
        for (const o of near) for (let k = 1; k < o.pts.length; k++) {
          const a = o.pts[k - 1]!, b = o.pts[k]!, dx = b.x - a.x, dz = b.z - a.z, u = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / Math.max(1e-6, dx * dx + dz * dz)));
          if (Math.hypot(a.x + dx * u - x, a.z + dz * u - z) < 1.45) return false;
        }
        return true;
      };
      for (const [f, r] of [[0.5, 1.75], [-1.6, 0.6], [-1.4, 1.6], [1.4, 2.0], [-2.2, 0], [0.5, 2.4]] as const) {
        const x = w.x + w.fx * f + w.fz * r, z = w.z + w.fz * f - w.fx * r;
        if (free(x, z)) { this.boxes.set(L.id, { x, z, yaw: Math.atan2(w.x + w.fx * 2.2 - x, -(w.z + w.fz * 2.2 - z)) }); break; }
      }
    }
    /* the lanterns: on the town's own posts, or, where it has none, along the lanes on the houses' side, every 60 m (lit by the dvorniks: Atkinson and Walker, Vol. III,
       «Dvornick» — so only while the dvorniks are in the town) */
    const lamps: number[] = own.flatMap((p, i) => [p.x, this.g.heightAt(p.x, p.z) + GLASS, p.z, h1(i, 51)]);
    for (const L of this.lanes) {
      if (own.length || !L.named || L.square || (fronts && Math.hypot(L.cx, L.cz) > 1500)) continue;
      for (let s = 20 + (L.id % 2) * 30; s < L.len - 10; s += 60) { const q = along(L, s); lamps.push(q.x - q.fz * 1.1, this.g.heightAt(q.x, q.z) + GLASS, q.z + q.fx * 1.1, h1(L.id, s, 51)); if (fronts) posts.push(q.x - q.fz * 1.1, this.g.heightAt(q.x, q.z), q.z + q.fx * 1.1, q.yaw); }
    }
    /* the named streets have their posts from the town (city.ts, buildLanterns); the fronts get theirs here (reconstruction) */
    if (posts.length) {
      const pgeo = lampPost(), n = posts.length / 4, fill = (v: number[]): THREE.InstancedBufferAttribute => new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, () => v).flat()), v.length);
      pgeo.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(posts), 4)); pgeo.setAttribute('aDo', fill([0, 0, 0, 0]));
      pgeo.setAttribute('aFolk', fill([0, 0, 0, 1])); pgeo.setAttribute('aSize', fill([1, 1])); pgeo.setAttribute('aC0', fill([0.2, 0.2, 0.2])); pgeo.setAttribute('aC1', fill([0.5, 0.56, 0.58])); pgeo.setAttribute('aC2', fill([0.2, 0.2, 0.2]));
      pgeo.instanceCount = n;
      const pmat = new THREE.ShaderMaterial({ uniforms: { ...shared, uFigure: { value: 0 }, uWheel: { value: new THREE.Vector2() } }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
      this.materials.push(pmat);
      this.posts = new THREE.Mesh(pgeo, pmat);
      this.posts.frustumCulled = false;
      this.group.add(this.posts);
    }
    const lg = new THREE.BufferGeometry(), lp = new Float32Array((lamps.length / 4) * 3), la = new Float32Array(lamps.length / 4);
    for (let i = 0; i < lamps.length / 4; i++) { lp.set([lamps[i * 4]!, lamps[i * 4 + 1]!, lamps[i * 4 + 2]!], i * 3); la[i] = lamps[i * 4 + 3]!; }
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aSeed', new THREE.BufferAttribute(la, 1));
    lg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.lampU = { uT: { value: 0 }, uPx: { value: 800 }, uLit: { value: 0 } };
    const lm = new THREE.ShaderMaterial({ uniforms: this.lampU, vertexShader: LAMP_VS, fragmentShader: LAMP_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.materials.push(lm);
    this.lamps = new THREE.Points(lg, lm);
    this.lamps.frustumCulled = false; this.lamps.renderOrder = 6;
    this.group.add(this.lamps);
    /* the pool of light each throws on the street below it */
    const pg = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2);
    pg.index = quad.index; pg.setAttribute('position', quad.getAttribute('position'));
    const pa = new Float32Array(lamps.length);
    for (let i = 0; i < lamps.length / 4; i++) pa.set([lamps[i * 4]!, lamps[i * 4 + 1]! - GLASS + 0.12, lamps[i * 4 + 2]!, lamps[i * 4 + 3]!], i * 4);
    pg.setAttribute('aP', new THREE.InstancedBufferAttribute(pa, 4)); pg.instanceCount = lamps.length / 4;
    const pm = new THREE.ShaderMaterial({ uniforms: this.lampU, vertexShader: POOL_VS, fragmentShader: POOL_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.materials.push(pm);
    this.pools = new THREE.Mesh(pg, pm);
    this.pools.frustumCulled = false; this.pools.renderOrder = 4;
    this.group.add(this.pools);
    /* the chimneys' smoke: one puff stream per chimney, the strength set per frame */
    const N = 6, pos = new Float32Array(chimneys.length * N * 3), aS = new Float32Array(chimneys.length * N * 4);
    chimneys.forEach((c, i) => { for (let k = 0; k < N; k++) { pos.set([c.x, c.y, c.z], (i * N + k) * 3); aS.set([h1(i, k) + k / N, 0, c.y, 0], (i * N + k) * 4); } });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aS', new THREE.BufferAttribute(aS, 4).setUsage(THREE.DynamicDrawUsage));
    sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.smokeU = { uT: { value: 0 }, uPx: { value: 800 }, uWind: { value: new THREE.Vector2(0, 0) }, uSun: shared.uSun!, uSunColour: shared.uSunColour!, uSky: shared.uSky!, uPuffs: { value: puffTile() } };
    const sm = new THREE.ShaderMaterial({ uniforms: this.smokeU, vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.materials.push(sm);
    this.smoke = new THREE.Points(sg, sm);
    this.smoke.frustumCulled = false; this.smoke.renderOrder = 5;
    this.group.add(this.smoke);
  }

  /** The share of windows lit at a minute (the town's shader draws a candle in that share): the evening of the inhabited town,
   *  fewer in the exodus, almost none once the inhabitants have gone (Bakhrushin, pp. 23, 27: those left hid) — reconstruction
   *  of the share by the record's phases; none by day. */
  windows(m: number, night: number): number {
    const ph = this.phaseAt(m)?.phase ?? 'occupation', hr = (((m % 1440) + 1440) % 1440) / 60;
    const k = ph === 'city' || ph === 'winter' ? 0.3 : ph === 'exodus' ? 0.18 : ph === 'last-exodus' ? 0.05 : 0.015;
    const late = hr >= 23 || hr < 5 ? 0.3 : 1;
    return k * late * Math.min(1, Math.max(0, (night - 0.3) / 0.4));
  }

  /** The phase of the street at a minute of the town's clock. */
  phaseAt(m: number): LifeFile['phases'][number] | null {
    const t = this.day0 + m;
    for (const p of this.data.phases) {
      const a = Date.parse(p.from.length > 10 ? `${p.from}:00Z` : `${p.from}T00:00:00Z`) / 60000, z = Date.parse(p.to.length > 10 ? `${p.to}:59Z` : `${p.to}T23:59:59Z`) / 60000;
      if (t >= a && t <= z) return p;
    }
    return null;
  }

  /** Everyone at a minute (`m`, the town's clock), moving by `anim` (seconds), round the eye; `night` 0..1; `pxPerUnit` for
   *  the smoke's size; `wind` metres a second east and south (the records' wind, else none). */
  update(m: number, anim: number, minuteOf: (t: number) => number, eye: THREE.Vector3, night: number, pxPerUnit: number, wind: [number, number]): void {
    const ph = this.phaseAt(m), phase = ph?.phase ?? 'occupation';
    this.phaseNow = phase;
    const dark = 1 - 0.92 * night;
    const D = this.street;
    const MAX = { walk: 2.2, cart: 0.6, soldier: 1.0 } as const;
    const out: Agent[] = [];
    /* the density at a trip's own start: its phase, the night by the hour (dawn about 5–7, dusk 18:30–20:30) */
    const rateAt = (mm: number, cls: 'walk' | 'cart' | 'soldier', L: Lane): number => {
      const q = D[this.phaseAt(mm)?.phase ?? 'occupation'] ?? D.occupation!, nt = nightly(mm), dk = 1 - 0.92 * nt;
      return cls === 'walk' ? q.walk * dk * (L.named ? 1 : 0.5) : cls === 'cart' ? q.cart * dk * (L.named ? 1 : 0.35) : q.soldiers * (1 - 0.7 * nt) * (L.named ? 1 : 0.4);
    };
    const d = D[phase] ?? D.occupation!;
    for (const L of this.lanes) {
      if (Math.hypot(L.cx - eye.x, L.cz - eye.z) > REACH + L.len / 2) continue;
      /* the columns come in by the named streets towards the middle and across the squares */
      const column = L.square || (L.named && !L.out);
      for (const cls of ['walk', 'cart', 'soldier'] as const) {
        const v = cls === 'cart' ? 1.5 : cls === 'soldier' ? 1.1 : 1.2;
        /* each lane has its slots (as many as the busiest phase needs); a slot makes one trip after another, corner to corner; a
           trip is as long as the lane and its group (a column's ranks, a train's carts), so the last of them leaves at the corner */
        const ext = cls === 'soldier' && column ? 34 : cls === 'cart' ? 24 : cls === 'soldier' ? 3 : 0;
        const slots = Math.max(1, Math.ceil(MAX[cls] * (L.len / 100) * (cls === 'soldier' && column ? 1 : 2.1)));
        for (let k = 0; k < slots; k++) {
          const sv = v * (cls === 'soldier' && column ? 1 : 0.85 + 0.3 * h1(L.id, k, 3)), trip = (L.len + ext) / sv, P = trip * (1.6 + h1(L.id, k, 5)), off = h1(L.id, k, 7) * P;
          const n = Math.floor((anim + off) / P), u = (anim + off - n * P) / trip;
          if (u >= 1) continue;
          /* a trip happens when its hash is under the density at its start — the phase and the hour of the minute it set off —
             so nobody vanishes in the middle of a street when the density changes */
          const m0 = minuteOf(n * P - off), q = this.phaseAt(m0)?.phase ?? 'occupation';
          /* the exodus's carts take only the lanes that lead out of the town */
          if (cls === 'cart' && (q === 'exodus' || q === 'last-exodus') && !L.out) continue;
          if (h1(L.id * 1.3 + k, n, cls === 'cart' ? 11 : cls === 'soldier' ? 13 : 17) * MAX[cls] >= rateAt(m0, cls, L)) continue;
          const head = u * (L.len + ext);
          const seed = h1(L.id, k, n + 0.5);
          const dq = D[q] ?? d;
          if (cls === 'cart') {
            if (!dq.carts.length) continue;
            /* a train in the exodus: the first a carriage or a kibitka, then one or two telegas, ten metres apart */
            const exo = q === 'exodus' || q === 'last-exodus', nv = exo ? 1 + Math.floor(h1(seed, 9) * 3) : 1;
            for (let j = 0; j < nv; j++) {
              const sj = head - j * 10;
              if (sj < 0 || sj > L.len) continue;
              const w = aside(along(L, sj), L.road);
              if (Math.hypot(w.x - eye.x, w.z - eye.z) > REACH) continue;
              const model: Model = j === 0 ? dq.carts[Math.floor(seed * dq.carts.length)]! : 'telega';
              const type = model === 'droshky' ? 'izvozchik' : model === 'carriage' ? 'carriage' : model === 'kibitka' ? 'kibitka' : q === 'city' && seed > 0.6 ? 'cart-carrier' : 'telega';
              this.cart(out, model, type, w.x, w.z, w.yaw, anim * sv + j * 3.1, q, h1(seed, j), false, true, aside(along(L, sj + 2.9), L.road));
              /* the last morning: «дорога была заставлена в несколько рядов обозами» (Bakhrushin, p. 23) — a second row abreast */
              if (q === 'last-exodus' && sj > 6 && h1(seed, j, 77) < 0.7) {
                const v2 = along(L, sj - 4), hv = along(L, sj - 4 + 2.9), lx = v2.fz * 2.7, lz = -v2.fx * 2.7;
                if (!this.solid(v2.x + lx, v2.z + lz)) this.cart(out, 'telega', 'telega', v2.x + lx, v2.z + lz, v2.yaw, anim * sv + j * 2.3 + 1, q, h1(seed, j, 79), false, true, { x: hv.x + lx, z: hv.z + lz, yaw: hv.yaw });
              }
            }
          } else if (cls === 'soldier') {
            /* the entry: a column, three files, 8–24 ranks, in step; otherwise one to three soldiers together */
            const col = column && q === 'entry', ranks = col ? 8 + Math.floor(h1(seed, 4) * 17) : 1, files = col ? 3 : 1 + Math.floor(h1(seed, 6) * 2.99);
            const t = this.data.types['french-soldier'], cc = (t?.colours.length ? t.colours[Math.floor(h1(seed, 2) * t.colours.length)]! : ['#27408b', '#e8e4dc', '#1d1d1d']).map(hex);
            for (let r = 0; r < ranks; r++) for (let fl = 0; fl < files; fl++) {
              const sj = head - (col ? r * 1.3 : fl * 0.7);
              if (sj < 0 || sj > L.len) continue;
              const w = along(L, sj), lat = col ? (fl - 1) * 0.85 : (fl - (files - 1) / 2) * 0.9;
              const x = w.x - w.fz * lat, z = w.z + w.fx * lat;
              if (Math.hypot(x - eye.x, z - eye.z) > REACH) continue;
              out.push({ model: 'soldier', type: 'french-soldier', x, z, yaw: w.yaw, ph: (anim * sv) / STRIDE + (col ? 0 : seed + fl * .17), walk: 1, sit: 0, col: cc, carry: !col && q === 'occupation' && h1(seed, fl, 8) > 0.5 ? 'узел с добром' : '', r: 0.5 });
            }
          } else {
            if (head > L.len) continue;
            const w = along(L, head);
            if (Math.hypot(w.x - eye.x, w.z - eye.z) > REACH) continue;
            const type = dq.mix[Math.floor(seed * dq.mix.length)]!;
            this.person(out, type, w.x, w.z, w.yaw, seed, { does: 'walks', phase: q, gone: head });
          }
        }
      }
    }
    if (phase === 'city' || phase === 'exodus' || phase === 'winter') for (const L of this.lanes) {
      if (!L.named || L.square || Math.hypot(L.cx - eye.x, L.cz - eye.z) > REACH + L.len / 2) continue;
      /* the standing: a cart at the post now and then along the named streets, a man at its side unloading it (in the exodus,
         loading it); a cabman waiting at the corner on his droshky */
      if (d.cart > 0) for (let s = 30; s < L.len - 30; s += 70) {
        if (h1(L.id, s, 21) > 0.45 * dark) continue;
        const w = along(L, s), x = w.x + w.fz * 1.4, z = w.z - w.fx * 1.4;
        if (Math.hypot(x - eye.x, z - eye.z) > REACH) continue;
        if (this.solid(x + w.fx * 2.9, z + w.fz * 2.9) || this.solid(x + w.fz * 1.15, z - w.fx * 1.15) || this.solid(x, z) || this.post(x + w.fx * 1.4, z + w.fz * 1.4, 3)) continue;
        this.cart(out, 'telega', phase === 'exodus' ? 'telega' : 'cart-carrier', x, z, w.yaw, anim * 0.05 + s, phase, h1(L.id, s, 23), true, false);
        this.person(out, 'cart-carrier', x + w.fz * 1.15, z - w.fx * 1.15, w.yaw - Math.PI / 2, h1(L.id, s, 25), { does: 'stands', phase, carry: phase === 'exodus' ? 'перины и поклажа' : '' });
      }
      if (d.cart > 0 && h1(L.id, 27) < 0.6 * dark) {
        const w = along(L, 16), x = w.x + w.fz * 1.6, z = w.z - w.fx * 1.6;
        if (Math.hypot(x - eye.x, z - eye.z) <= REACH && !this.solid(x + w.fx * 2.9, z + w.fz * 2.9)) this.cart(out, 'droshky', 'izvozchik', x, z, w.yaw, anim * 0.05 + L.id, phase, h1(L.id, 29), true, true);
      }
      /* the watchman at the corner, day and night */
      const a = L.pts[0]!;
      if (Math.hypot(a.x - eye.x, a.z - eye.z) > REACH) continue;
      const w = along(L, 0), box = this.boxes.get(L.id);
      this.person(out, 'budochnik', a.x, a.z, Math.atan2(w.fz, w.fx) + (h1(L.id, 31) - 0.5) * 0.9, h1(L.id, 33), { does: 'stands', phase });
      if (box) out.push({ model: 'booth', type: 'budochnik', x: box.x, z: box.z, yaw: box.yaw, ph: 0, walk: 0, sit: 0, col: [[0.4, 0.4, 0.4], phase === 'winter' ? [0.8, 0.83, 0.88] : [0.33, 0.27, 0.21], [0.3, 0.3, 0.3]], carry: '', r: 1 });
    }
    this.scenes(out, phase, eye, 1 - 0.96 * nightly(m));
    if (this.data.types.dog) for (let i = 0; i < this.manors.length; i++) {
      const M = this.manors[i]!;
      if (h1(i, 91) > 0.5 || Math.hypot(M.x - eye.x, M.z - eye.z) > REACH) continue;
      const x = M.x - M.nx * 13.5 + M.ux * 2.3, z = M.z - M.nz * 13.5 + M.uz * 2.3;
      if (this.solid(x, z)) continue;
      const t = this.data.types.dog, col = (t?.colours[Math.floor(h1(i, 93) * (t?.colours.length ?? 1))] ?? ['#3a2e24', '#3a2e24', '#2a2018']).map(hex);
      out.push({ model: 'dog', type: 'dog', x, z, yaw: Math.atan2(-M.nx, M.nz), ph: 0, walk: 0, sit: 0, col, carry: '', r: 0.45 });
    }
    this.agents = out;
    this.fill(anim, eye);
    /* the chimneys: the morning's and the evening's stoves (reconstruction), none in a burnt house, few in the occupied town */
    const hour = (((m % 1440) + 1440) % 1440) / 60;
    const stove = Math.max(Math.exp(-(((hour - 7.5) / 1.6) ** 2)), Math.exp(-(((hour - 18.5) / 1.8) ** 2))) * 0.9 + (phase === 'winter' ? 0.45 : 0.12);
    const people = phase === 'city' || phase === 'winter' ? 1 : phase === 'exodus' ? 0.6 : phase === 'last-exodus' ? 0.3 : 0.15;
    const aS = this.smoke.geometry.getAttribute('aS') as THREE.BufferAttribute, arr = aS.array as Float32Array, N = 6;
    this.chimneys.forEach((c, i) => {
      const near = Math.hypot(c.x - eye.x, c.z - eye.z) < 900, on = near && m < c.burn && h1(i, 41) < people ? stove : 0;
      for (let k = 0; k < N; k++) arr[(i * N + k) * 4 + 1] = on;
    });
    aS.needsUpdate = true;
    this.smokeU.uT!.value = anim; this.smokeU.uPx!.value = pxPerUnit;
    this.lampU.uT!.value = anim; this.lampU.uPx!.value = pxPerUnit;
    const lit = phase === 'city' || phase === 'exodus' || phase === 'winter' ? Math.min(1, Math.max(0, (night - 0.25) / 0.5)) : 0;
    this.lampU.uLit!.value = lit; this.lamps.visible = this.pools.visible = lit > 0.01;
    (this.smokeU.uWind!.value as THREE.Vector2).set(wind[0], wind[1]);
  }

  /** whether a lantern post stands within `r` metres of a place (r ≤ 8) */
  private post(x: number, z: number, r: number): boolean {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (this.lit.get(`${Math.floor(x / 8) + i},${Math.floor(z / 8) + j}`)?.some((p) => Math.hypot(p.x - x, p.z - z) < r)) return true;
    return false;
  }
  private postsNear(way: readonly { x: number; z: number }[]): Post[] {
    const seen = new Set<Post>();
    for (const q of way) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of this.lit.get(`${Math.floor(q.x / 8) + i},${Math.floor(q.z / 8) + j}`) ?? []) seen.add(p);
    return [...seen];
  }

  private cart(out: Agent[], model: Model, type: string, x: number, z: number, yaw: number, dist: number, phase: string, seed: number, still = false, driver = !still, hp?: { x: number; z: number; yaw: number }): void {
    const t = this.data.types[type], fx = Math.sin(yaw), fz = -Math.cos(yaw), flees = phase === 'exodus' || phase === 'last-exodus';
    /* what it carries: the exodus — featherbeds and baggage (Bakhrushin, p. 23); otherwise the type's own (the card says its basis) */
    const carry = flees ? 'перины и поклажа' : t?.carries[Math.floor(seed * Math.max(1, t?.carries.length ?? 1))] ?? '';
    const lacquer = LACQUER[Math.floor(h1(seed, 5) * LACQUER.length)]!, body = model === 'carriage' || model === 'droshky' ? lacquer : model === 'kibitka' ? [0.36, 0.28, 0.18] : flees ? [0.8, 0.76, 0.68] : [0.6, 0.53, 0.4];
    out.push({ model, type, x, z, yaw, ph: still ? 0 : dist, walk: 0, sit: 0, col: [[0.3, 0.24, 0.18], body, [0.62, 0.36, 0.3]], carry, r: 1.6, load: 2 ** (LOADED[carry] ?? LOAD.sacks) });
    /* the horse in the shafts, its collar at the shafts' end */
    /* (a moving cart's horse walks the lane itself, ahead of the cart, and turns where it turns) */
    const hx = hp ? hp.x : x + fx * 2.9, hz = hp ? hp.z : z + fz * 2.9, coat = COATS[Math.floor(h1(seed, 3) * COATS.length)]!, light = 0.82 + 0.36 * h1(seed, 4);
    out.push({ model: 'horse', type, x: hx, z: hz, yaw: hp ? hp.yaw : yaw, ph: still ? 0 : dist / PACE, walk: still ? 0 : 1, sit: 0, col: [coat[0]!.map((c) => c * light), [...coat[1]!], [...coat[1]!]], carry, r: 1.3 });
    /* the driver on his seat (a cabman waits on his) */
    const seat = model === 'carriage' ? [1.25, 1.35] : model === 'kibitka' ? [0.85, 1.06] : model === 'droshky' ? [0.75, 0.45] : [0.95, 0.62];
    if (driver) this.person(out, model === 'droshky' ? 'izvozchik' : type, x + fx * seat[0]!, z + fz * seat[0]!, yaw, h1(seed, 6), { does: 'drives', phase, carry, lift: seat[1]! });
  }

  /** One of the townspeople: dressed by his type, his own number and the days (shared/townsfolk.ts). `gone` — the metres he has walked. */
  private person(out: Agent[], type: string, x: number, z: number, yaw: number, seed: number, o: { does: (typeof DOES)[number]; phase: string; gone?: number; lift?: number; carry?: string; pair?: number }): void {
    const flees = o.phase === 'exodus' || o.phase === 'last-exodus', key = DOES.indexOf(o.does) * 8 + (o.phase === 'winter' ? 1 : flees ? 2 : 0) * 64 + seed;
    let own = this.looks.get(type); if (!own) this.looks.set(type, (own = new Map()));
    let look = own.get(key);
    if (!look) {
      if (own.size > 3000) own.clear();
      own.set(key, (look = lookOf(type, seed, this.dyes.get(type) ?? [], { cold: o.phase === 'winter', flees, does: o.does })));
    }
    const model: Model = type === 'baba' || type === 'merchant-wife' ? 'woman' : 'man', stride = model === 'woman' || type === 'monk' ? SKIRT_STRIDE : STRIDE, walks = o.gone !== undefined, sits = o.lift !== undefined;
    out.push({ model, type, x, z, yaw, ph: walks ? o.gone! / (stride * look.tall) + seed : o.pair ?? 0, walk: walks ? stride / STRIDE : 0, sit: sits ? 1 : 0, col: [look.coat, look.under, look.hat], carry: o.carry ?? look.carry, r: 0.5, look, ...(sits ? { lift: o.lift } : {}) });
  }

  /** Those who stand and are about something: two in talk, the seller of kalachi (in the frost of sbiten) and one who buys, the yard-keeper with
   *  his broom, in the exodus a household waiting with its bundles. Beside the walkers' way, on the houses' side; who and where is our reconstruction. */
  private scenes(out: Agent[], phase: string, eye: THREE.Vector3, dark: number): void {
    const cold = phase === 'winter', flees = phase === 'exodus' || phase === 'last-exodus', share = phase === 'city' ? 0.62 : cold ? 0.46 : phase === 'exodus' ? 0.36 : phase === 'last-exodus' ? 0.18 : 0;
    if (!share) return;
    const has = (type: string): boolean => !!this.data.types[type], face = (dx: number, dz: number): number => Math.atan2(dx, -dz);
    const mix = this.street[phase]?.mix ?? [], anyone = (k: number): string => mix[Math.floor(k * mix.length)] ?? 'peasant';
    for (const L of this.lanes) {
      if (Math.hypot(L.cx - eye.x, L.cz - eye.z) > REACH + L.len / 2) continue;
      const at = share * dark * (L.named ? 1 : 0.45);
      for (const w of this.standsOf(L)) {
        if (w.h >= at || Math.hypot(w.x - eye.x, w.z - eye.z) > REACH) continue;
        const { what, a, b, r } = w;
        const spot = (f: number, out_: number): { x: number; z: number } => ({ x: w.x + w.fx * f + w.fz * (r + out_), z: w.z + w.fz * f - w.fx * (r + out_) });
        const pair = (one: string, two: string, doOne: 'talks' | 'stands', doTwo: 'talks' | 'buys', apart: number): void => {
          const p = spot(-apart / 2, 0), q = spot(apart / 2, 0.08);
          this.person(out, one, p.x, p.z, face(q.x - p.x, q.z - p.z) + (a - 0.5) * 0.3, a, { does: doOne, phase, pair: 1 + 4 * a }); this.person(out, two, q.x, q.z, face(p.x - q.x, p.z - q.z) + (b - 0.5) * 0.3, b, { does: doTwo, phase, pair: -1 - 4 * a });
        };
        if (what < 0.2 && !flees) { const seller = cold && has('sbitenshchik') ? 'sbitenshchik' : 'kalachnik'; if (has(seller)) pair(seller, a < 0.5 ? 'peasant' : 'baba', 'stands', 'buys', seller === 'kalachnik' ? 1.28 : 0.95); }
        else if (what < 0.42 && has('dvornik') && phase !== 'last-exodus' && !L.square) { const p = spot(0, 0); this.person(out, 'dvornik', p.x, p.z, w.yaw + (a < 0.5 ? 0.35 : Math.PI - 0.35), a, { does: 'sweeps', phase }); }
        else if (flees) { const p = spot(-0.5, 0), q = spot(0.45, 0.05); this.person(out, 'baba', p.x, p.z, face(w.fz, -w.fx) + a - 0.5, a, { does: 'stands', phase }); this.person(out, b < 0.5 ? 'baba' : 'peasant', q.x, q.z, face(w.fz, -w.fx) + b - 0.5, b, { does: 'stands', phase }); }
        else { const own = (k: number): string => { const q = anyone(k); return q === 'kalachnik' || q === 'sbitenshchik' ? 'peasant' : q; }; pair(own(a), own(b), 'talks', 'talks', 1.02); }
      }
    }
  }

  /** The places beside a lane where people may stand. A place gives way to one of a lane before it within three metres, to a box and to a
   *  watchman, whatever has been seen before; whether a wall stands there is asked when the lane first comes near. */
  private standsOf(L: Lane): Spare[] {
    let q = this.stands.get(L);
    if (q) return q;
    const cell = (x: number, z: number): string => `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
    if (!this.taken) {
      this.taken = new Map();
      const put = (x: number, z: number, rank: number): void => { const k = cell(x, z), c = this.taken!.get(k); if (c) c.push({ x, z, rank }); else this.taken!.set(k, [{ x, z, rank }]); };
      for (const o of this.boxes.values()) put(o.x, o.z, -1);
      for (const l of this.lanes) { if (l.named && !l.square) { const w = along(l, 0); put(w.x, w.z, -1); } for (let s = 24; s < l.len - 12; s += 26) if (h1(l.id, s, 101) < 0.62) { const w = along(l, s); put(w.x, w.z, l.id * 1000 + s); } }
    }
    q = [];
    for (let s = 24; s < L.len - 12; s += 26) {
      const h = h1(L.id, s, 101); if (h >= 0.62) continue;
      const w = along(L, s), rank = L.id * 1000 + s; let free = true;
      for (let i = -1; i <= 1 && free; i++) for (let j = -1; j <= 1 && free; j++) if (this.taken.get(cell(w.x + i * 4, w.z + j * 4))?.some((o) => o.rank < rank && Math.hypot(o.x - w.x, o.z - w.z) < 4)) free = false;
      if (!free) continue;
      /* the place: a step nearer the houses than the walkers' way, or two steps out from it */
      const clear = (r: number, half: number): boolean => !this.post(w.x + w.fz * r, w.z - w.fx * r, half + 0.3) && ![-half, 0, half].some((f) => this.solid(w.x + w.fx * f + w.fz * r, w.z + w.fz * f - w.fx * r));
      const r = L.square ? 1.7 : clear(-0.95, 1.3) ? -0.72 : clear(1.5, 1.3) ? 1.5 : 0;
      if (r) q.push({ h, what: h1(L.id, s, 103), a: h1(L.id, s, 105), b: h1(L.id, s, 107), r, x: w.x, z: w.z, fx: w.fx, fz: w.fz, yaw: w.yaw });
    }
    this.stands.set(L, q);
    return q;
  }

  /** the instances from the agents of this frame: each on the ground under it */
  private drawn(l: Level): Drawn {
    if (l.drawn) return l.drawn;
    const { cap } = l.cut, geo = l.cut.make(), mk = (name: string, n: number): THREE.InstancedBufferAttribute => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; };
    const at = mk('aAt', 4), doo = mk('aDo', 4), c0 = mk('aC0', 3), c1 = mk('aC1', 3), c2 = mk('aC2', 3), folk = mk('aFolk', 4), size = mk('aSize', 2), mesh = new THREE.Mesh(geo, l.mat);
    geo.instanceCount = 0; mesh.frustumCulled = false; mesh.visible = false; this.group.add(mesh);
    return (l.drawn = { geo, mesh, at, doo, c0, c1, c2, folk, size });
  }

  private fill(anim: number, eye: THREE.Vector3): void {
    for (const cuts of this.meshes.values()) for (const l of cuts) l.n = 0;
    const S = this.shade, sun = this.sun; let shades = 0;
    const away = Math.hypot(sun.x, sun.z) || 1, dx = -sun.x / away, dz = -sun.z / away;
    for (const a of this.agents) {
      const cuts = this.meshes.get(a.model)!, y = this.g.heightAt(a.x, a.z), far = Math.hypot(a.x - eye.x, y - eye.y, a.z - eye.z), l = cuts.find((c) => far < c.cut.to && c.n < c.cut.cap) ?? cuts[cuts.length - 1]!, i = l.n;
      if (i >= l.cut.cap) continue;
      const M = this.drawn(l); l.n++;
      const k = a.look ?? NOBODY, [c0, c1, c2] = a.col as [number[], number[], number[]];
      M.at.setXYZW(i, a.x, y + (a.lift ?? 0), a.z, a.yaw);
      M.doo.setXYZW(i, a.ph, a.sit, a.walk, anim + a.yaw + 41 * k.seed);
      M.c0.setXYZ(i, c0[0]!, c0[1]!, c0[2]!); M.c1.setXYZ(i, c1[0]!, c1[1]!, c1[2]!); M.c2.setXYZ(i, c2[0]!, c2[1]!, c2[2]!);
      /* a lacquered body is told by the third number; a soldier's booty by its bit */
      M.folk.setXYZW(i, k.seed, a.load ?? (a.model === 'soldier' && a.carry ? 2 ** KIT.bundle : k.kit), a.model === 'booth' ? 2 : a.model === 'carriage' || a.model === 'droshky' ? 1 : k.pose, k.hem);
      M.size.setXY(i, k.tall, k.stout);
      if (far < 190 && !a.sit && shades < S.cap) {
        const [wide, long, high] = SHADE[a.model];
        S.at.setXYZW(shades, a.x, y, a.z, a.yaw); S.shape.setXYZW(shades++, wide * k.stout, long * k.stout, high * k.tall, far < 90 ? (this.g.heightAt(a.x + dx * 2.5, a.z + dz * 2.5) - y) / 2.5 : 0);
      }
    }
    for (const cuts of this.meshes.values()) for (const { drawn: M, n } of cuts) {
      if (!M) continue;
      M.geo.instanceCount = n; M.mesh.visible = n > 0;
      if (n) for (const at of [M.at, M.doo, M.c0, M.c1, M.c2, M.folk, M.size]) { at.clearUpdateRanges(); at.addUpdateRange(0, n * at.itemSize); at.needsUpdate = true; }
    }
    S.geo.instanceCount = shades; S.at.needsUpdate = S.shape.needsUpdate = true;
  }

  /** The figure or cart a ray from the eye meets first (within 80 m), as a card. */
  pick(o: THREE.Vector3, d: THREE.Vector3): LifeCard | null {
    let best: Agent | null = null, tb = 80;
    for (const a of this.agents) {
      const y = this.g.heightAt(a.x, a.z), dx = a.x - o.x, dz = a.z - o.z, t = dx * d.x + dz * d.z, L2 = d.x * d.x + d.z * d.z;
      const tt = t / Math.max(1e-6, L2), px = o.x + d.x * tt, pz = o.z + d.z * tt, py = o.y + d.y * tt;
      if (tt <= 0 || tt * Math.sqrt(L2 + d.y * d.y) > tb) continue;
      if (Math.hypot(px - a.x, pz - a.z) < a.r + 0.2 && py > y - 0.3 && py < y + (a.model === 'horse' || a.r >= 1 ? 2.6 : 1.9)) { best = a; tb = tt * Math.sqrt(L2 + d.y * d.y); }
    }
    if (!best) return null;
    const t = this.data.types[best.type];
    if (!t) return null;
    const lines: LifeCard['lines'] = [];
    if (best.carry) {
      lines.push({ head: best.r > 1 ? 'Что везёт' : 'Что несёт', text: `${best.carry}${best.carry === 'перины и поклажа' ? ' — так уезжали в последние дни' : best.carry === 'узел с добром' ? ' — грабёж оставшихся жителей' : ''}` });
      lines.push({ head: 'Откуда', text: best.carry === 'перины и поклажа' ? 'Поклажа: Бахрушин 1913, с. 23.' : best.carry === 'узел с добром' ? 'Грабёж: Бахрушин 1913, с. 28; узел — реконструкция.'
        : best.look && ['kalachnik', 'sbitenshchik', 'dvornik'].includes(best.type) ? 'Ремесло — по листу; вид посуды и лотка — реконструкция.' : 'Поклажа — реконструкция.' });
    }
    if (t.does) lines.push({ head: 'Что делает', text: t.does });
    if (t.dress) lines.push({ head: 'Одежда', text: t.dress });
    lines.push({ head: 'Цвет', text: t.colour });
    if (best.look) lines.push({ head: 'Облик', text: 'Рост, лицо, волосы и вещи, которых лист не называет, — реконструкция; это ничей не портрет.' });
    if (t.sound) lines.push({ head: 'Звук', text: t.sound });
    if (t.taste) lines.push({ head: 'Вкус', text: `${t.taste}` });
    lines.push({ head: 'Запах', text: 'дым печей, дёготь колёс, конский пот' }, { head: 'Откуда запах', text: 'Реконструкция: источник запахов не называет.' });
    if (t.quote) lines.push({ head: 'Свидетельство', text: t.quote });
    lines.push({ head: 'Источник', text: t.source });
    const ph = this.data.phases.find((p) => p.phase === this.phaseNow);
    if (ph) lines.push({ head: 'Улица в этот день', text: ph.says }, { head: 'Источник дня', text: ph.source });
    const line = t.does ? `${t.name}: ${t.does.split(';')[0]}.` : `${t.name}.`;
    return { kick: 'На улице 1812 г.', title: t.name, line, lines, evidence: t.evidence, evidenceText: t.evidence === 'mentioned' && t.note ? t.note : 'тип — по листу или странице; место и путь — реконструкция' };
  }

  dispose(): void {
    for (const cuts of this.meshes.values()) for (const l of cuts) l.drawn?.geo.dispose();
    this.shade.geo.dispose();
    this.posts?.geometry.dispose(); this.smoke.geometry.dispose(); this.lamps.geometry.dispose(); this.pools.geometry.dispose();
    for (const m of this.materials) m.dispose();
    puffTile().dispose();
  }
}


/** Z-7. Фабер дю Фор, «Smolensk, 18 Aug», Brown, bdr:ufvcjhjd,
 * data/research/v35/pictures/brown-ufvcjhjd-smolensk-18-aug.jpg.
 * Рисунок подтверждает женщину с коромыслом. Вторая с узлом, краски,
 * часы до пожара и путь во дворе ворот — допущение. */
export function gateResidents(scene: THREE.Scene, g: Ground, gate: { x: number; z: number }, shared: Record<string, THREE.IUniform>) {
  const geo = dressed(townswoman('near')), shadow = new THREE.InstancedBufferGeometry();
  const pair = (name: string, n: number, data?: number[]) => {
    const attr = new THREE.InstancedBufferAttribute(data ? new Float32Array(data) : new Float32Array(2*n), n);
    geo.setAttribute(name, attr);
    return attr;
  };
  const at = pair('aAt',4), act = pair('aDo',4);
  pair('aSize',2,[.94,1.02,.975,.96]);
  pair('aFolk',4,[.37,bits(WARE.kerchief,WARE.jacket,WARE.pails),POSE.pails,1,
    .64,bits(WARE.cap,WARE.shawl,WARE.bundle),POSE.armful,1]);
  pair('aC0',3,[.29,.37,.44,.57,.29,.185]);
  pair('aC1',3,[.49,.30,.19,.30,.22,.16]);
  pair('aC2',3,[.79,.64,.49,.26,.32,.41]);
  const clothes = new THREE.ShaderMaterial({ uniforms: { ...shared, uFigure: { value: FOLK.woman }, uWheel: { value: new THREE.Vector2() } },
    vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
  const quad = new THREE.PlaneGeometry(2,2), shape = new THREE.InstancedBufferAttribute(new Float32Array(8),4);
  shadow.index = quad.index;
  shadow.setAttribute('position',quad.getAttribute('position'));
  shadow.setAttribute('aAt',at); shadow.setAttribute('aShape',shape);
  const fall = new THREE.ShaderMaterial({ uniforms: shared, vertexShader: SHADE_VS, fragmentShader: SHADE_FS,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const figures = new THREE.Mesh(geo,clothes), shade = new THREE.Mesh(shadow,fall);
  figures.frustumCulled = shade.frustumCulled = false;
  geo.instanceCount = shadow.instanceCount = 2;
  figures.name = 'У Днепровских ворот · допущение'; shade.renderOrder = 2;
  scene.add(figures,shade);
  const place = (i: number,x: number,z: number,yaw: number) => {
    const y = g.heightAt(x,z);
    const sun = shared.uSun!.value as THREE.Vector3, inv = -2.5/(Math.hypot(sun.x,sun.z) || 1);
    at.setXYZW(i,x,y,z,yaw);
    shape.setXYZW(i,.32,.30,1.57,(g.heightAt(x+sun.x*inv,z+sun.z*inv)-y)/2.5);
  };
  return {
    update(seconds: number, eye: THREE.Vector3, minute: number, dayMinute: number) {
      figures.visible = shade.visible = dayMinute >= 0 && dayMinute < 1440+17*60 && minute >= 420 && minute < 1140
        && Math.hypot(eye.x-gate.x,eye.z-gate.z,eye.y-g.heightAt(gate.x,gate.z)) < 145;
      if (!figures.visible) return;
      // Hold at each end to turn. The stride is measured on this side of
      // the road, away from the columns crossing from the bridge.
      const t = (seconds+9)%32, back = t>=16, local = t%16;
      const go = THREE.MathUtils.smoothstep(local,1,13), u = back ? 1-go : go;
      const yaw = Math.atan2(-4.62,-6.65)+Math.PI*((back ? 1 : 0)+THREE.MathUtils.smoothstep(local,13,15));
      place(0,gate.x+6.1-4.62*u,gate.z+10+6.65*u,yaw);
      place(1,gate.x-4.56,gate.z+22.96,.32);
      act.setXYZW(0,go*Math.hypot(4.62,6.65)/(.94*SKIRT_STRIDE),0,
        Math.min(1,Math.max(0,(local-1)*(13-local)/23))*SKIRT_STRIDE/STRIDE,seconds+3);
      act.setXYZW(1,0,0,0,seconds+11);
      at.needsUpdate = act.needsUpdate = shape.needsUpdate = true;
    },
    dispose() {
      scene.remove(figures,shade); geo.dispose(); shadow.dispose(); quad.dispose(); clothes.dispose(); fall.dispose();
    },
  };
}
