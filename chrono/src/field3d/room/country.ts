/* field3d/room/country.ts — the country round a scene of 1812. A scene says how its far ground lies (`ground` of a skyline: sectors,
   distances, a colour; `hills`: a ridge at its bearing) and what its sources place on it: a town, a camp, fires. Drawn as given it was
   a plane of one colour that met the sky in a ruled line. Here the same ground is laid as fields cut into strips, folds that rise with
   the distance, woods, single trees, the gardens between a town's houses. None of it is a record: where the fields and the woods lay is
   ours, a reconstruction, so nothing of it may hide what a scene shows by its sources: the land lies level as far as
   the last of those things at each bearing (`shownTo`), and a tree stands either behind them or so low under the eye that its top
   does not reach their feet (`feet`: from a hill one looks over a copse to the town).

   Everything stands at its true bearing and angle and is pressed nearer in order, as the rest of the skyline (russian.ts); the
   colours follow the scene's season. It joins the skyline's mesh: not one draw call more. */

import * as THREE from 'three';
import type { Fabric, SkylineItem } from '../../types/sandbox';
import type { ViewSeason } from './windowview';

const D2R = Math.PI / 180;
type Ground = Extract<SkylineItem, { type: 'ground' }>;
type Hills = Extract<SkylineItem, { type: 'hills' }>;
type Town = Extract<SkylineItem, { type: 'town' }>;
export interface Land { grounds: Ground[]; /** ground laid inside other ground: far water */ waters: Ground[]; hills: Hills[]; shown: SkylineItem[]; near: number; reach: number; vis: number }

/** Ground laid inside other ground is water: «a river's glint» (sandbox.ts). A lake is a row of such sectors side by side. */
const holds = (o: Ground, g: Ground): boolean => o !== g && g.distance[0] >= o.distance[0] && g.distance[1] < o.distance[1] && turn(g.bearing[1] - g.bearing[0]) < (o.bearing[1] - o.bearing[0] >= 359 ? 360 : turn(o.bearing[1] - o.bearing[0]))
  && [g.bearing[0], g.bearing[0] + turn(g.bearing[1] - g.bearing[0]) / 2, g.bearing[1]].every((b) => within(o.bearing, b));

/** The far ground taken out of a fabric's features (its ridges with it), and the features left without it. */
export function takeLand(features: Fabric['features']): { features: Fabric['features']; lands: Land[] } {
  const lands: Land[] = [];
  if (!features?.some((f) => f.kind === 'skyline' && f.items.some((it) => it.type === 'ground'))) return { features, lands };
  const left = features.map((f) => {
    if (f.kind !== 'skyline' || !f.items.some((it) => it.type === 'ground')) return f;
    const proxy = f.proxy ?? 700, near = Math.min(300, proxy), mine = (it: SkylineItem): boolean => it.type === 'ground' || it.type === 'hills';
    const all = f.items.filter((it): it is Ground => it.type === 'ground'), waters = all.filter((g) => all.some((o) => holds(o, g)));
    lands.push({ grounds: all.filter((g) => !waters.includes(g)), waters, hills: f.items.filter((it) => it.type === 'hills'), shown: f.items.filter((it) => !mine(it)),
      near, reach: (proxy * 1.2 - near) / 30000, vis: f.visibility ?? 4500 });
    return { ...f, items: f.items.filter((it) => !mine(it)) };
  });
  return { features: left, lands };
}

/** the eye of a man on the scene's floor, metres */
const EYE = 1.7;
const hash = (a: number, b: number): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const fade = (t: number): number => t * t * (3 - 2 * t);
const step = (a: number, b: number, x: number): number => fade(Math.min(1, Math.max(0, (x - a) / (b - a))));
function noise(x: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(z), u = fade(x - i), v = fade(z - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
function stream(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const turn = (b: number): number => ((b % 360) + 360) % 360;
const within = ([a, b]: readonly [number, number], x: number, pad = 0): boolean => turn(x - a + pad) <= turn(b - a) + (b - a >= 359 ? 360 : 2 * pad);

/** A far sheet of water: its shores at a bearing, metres off. */
export interface Sheet { arc: [number, number]; base: number; tint: number; shores: (b: number) => [number, number] }
/** The sectors of water that lie side by side make one lake with smooth shores, round at its ends (L-73). */
export function sheetsOf(waters: readonly Ground[]): Sheet[] {
  const left = [...waters], out: Sheet[] = [], meets = (a: Ground, b: Ground): boolean => a.tint === b.tint && turn(b.bearing[0] - a.bearing[1] + 0.05) < 0.1;
  while (left.length) {
    const row = [left.shift()!];
    for (let k; (k = left.findIndex((g) => meets(row.at(-1)!, g))) >= 0;) row.push(left.splice(k, 1)[0]!);
    for (let k; (k = left.findIndex((g) => meets(g, row[0]!))) >= 0;) row.unshift(left.splice(k, 1)[0]!);
    const b0 = row[0]!.bearing[0], mid = row.map((g) => turn(g.bearing[0] - b0) + turn(g.bearing[1] - g.bearing[0]) / 2), end = turn(row.at(-1)!.bearing[1] - b0), least = Math.min(...row.map((g) => g.distance[0]));
    out.push({ arc: [b0, b0 + end], base: row[0]!.base ?? 0, tint: row[0]!.tint, shores: (b) => {
      const x = Math.min(end, Math.max(0, turn(b - b0 + 1) - 1)), i = mid.findIndex((m) => x < m), j = i < 0 ? row.length - 1 : i, k = Math.max(0, i < 0 ? j : j - 1), t = j === k ? 0 : step(mid[k]!, mid[j]!, x);
      const n = row[k]!.distance[0] * (1 - t) + row[j]!.distance[0] * t, f = row[k]!.distance[1] * (1 - t) + row[j]!.distance[1] * t;
      /* round at the ends, wavering along the shores */
      const u = x < mid[0]! ? 1 - x / mid[0]! : x > mid.at(-1)! ? (x - mid.at(-1)!) / (end - mid.at(-1)!) : 0, half = ((f - n) / 2) * Math.sqrt(Math.max(0, 1 - u ** (row.length > 1 ? 2 : 4))), c = (n + f) / 2, w = Math.min(half * 0.2, c * 0.035);
      return [Math.max(least, c - half + w * (2 * noise(b * 0.9, 3.5) - 1)), c + half + w * (2 * noise(b * 0.7, 8.5) - 1)];
    } });
  }
  return out;
}

/** What a scene's things say of the land: how far at a bearing something it shows stands (metres; 0: nothing there), smoothed so that the
 *  land does not step at a town's edge; how high the ground lies over its base. */
export class Lie {
  private readonly far = new Float32Array(360);
  /** the lowest look, at each bearing, at the foot of a thing the scene shows (metres down in a metre); high where nothing stands */
  private readonly low = new Float32Array(360).fill(9);
  private readonly towns: Town[];
  readonly ridges: { arc: [number, number]; d: number; h: (b: number) => number }[];
  readonly sheets: Sheet[];
  constructor(readonly land: Land) {
    const raw = new Float32Array(360), foot = new Float32Array(360).fill(9);
    this.towns = land.shown.filter((it): it is Town => it.type === 'town');
    this.sheets = sheetsOf(land.waters);
    for (const it of land.shown) {
      if (it.type === 'ground') continue;
      const wide = Array.isArray(it.bearing), d = Array.isArray(it.distance) ? it.distance[1] : it.distance;
      const size = it.type === 'blaze' ? it.size * 2 : 'width' in it ? it.width : it.type === 'walls' ? 400 : 60, half = wide ? 0 : (Math.atan(size / d) / D2R);
      const [a, b] = wide ? (it.bearing as [number, number]) : [it.bearing as number - half, it.bearing as number + half];
      const d0 = Array.isArray(it.distance) ? it.distance[0] : it.distance;
      for (let k = Math.floor(a); k <= Math.ceil(b < a ? b + 360 : b); k++) {
        raw[turn(k)] = Math.max(raw[turn(k)]!, d);
        foot[turn(k)] = Math.min(foot[turn(k)]!, this.look(d0, it.base ?? 0));
      }
    }
    for (let b = 0; b < 360; b++) for (let k = -4; k <= 4; k++) {
      this.far[b] = Math.max(this.far[b]!, raw[turn(b + k)]!);
      if (Math.abs(k) <= 2) this.low[b] = Math.min(this.low[b]!, foot[turn(b + k)]!);
    }
    this.ridges = land.hills.map((it) => {
      const R = stream(it.seed), ph = [R() * 6.28, R() * 6.28, R() * 6.28], span = turn(it.bearing[1] - it.bearing[0]) || 360;
      return { arc: it.bearing, d: it.distance, h: (b) => {
        const u = turn(b - it.bearing[0]) / span, roll = 0.5 * Math.sin(u * 5.1 + ph[0]!) + 0.3 * Math.sin(u * 11.3 + ph[1]!) + 0.14 * Math.sin(u * 31 + ph[2]!);
        return (it.height[0] + (it.height[1] - it.height[0]) * Math.min(1, Math.max(0, 0.5 + roll * 0.62))) * step(0, 0.06, u) * step(1, 0.94, u);
      } };
    });
  }
  /** how much nearer than it stands a thing is drawn (russian.ts) */
  pressed(d: number): number { return (d <= this.land.near ? d : this.land.near + (d - this.land.near) * this.land.reach) / d; }
  /** the look of a standing man at a point `y` metres over the scene's floor, `d` metres off, as it is drawn (its tangent) */
  look(d: number, y: number): number { return y / d - EYE / (d * this.pressed(d)); }
  shownTo(b: number): number {
    const i = Math.floor(turn(b)), f = turn(b) - i;
    return this.far[i % 360]! * (1 - f) + this.far[(i + 1) % 360]! * f;
  }
  /** where a ridge the scene puts at `d` stands at a bearing: behind the town where the town reaches as far, under the same angle */
  crest(d: number, b: number): number { return Math.max(d, this.shownTo(b) * 1.3); }
  /** may a thing whose top is `top` metres over the scene's floor stand at a bearing and a distance: it hides nothing the scene shows */
  clear(b: number, d: number, top: number): boolean { return d > this.shownTo(b) * 1.08 || this.look(d, top) < Math.min(this.low[Math.floor(turn(b))]!, this.low[Math.ceil(turn(b)) % 360]!) - 0.0006; }
  /** a town's own ground: trodden yards, not fields */
  trodden(b: number, d: number): boolean { return this.towns.some((t) => within(t.bearing, b, 1.5) && d > t.distance[0] * 0.96 && d < t.distance[1] * 1.03); }
  /** metres from the nearest far water; 0 on it */
  shore(b: number, d: number): number {
    let m = Infinity;
    for (const s of this.sheets) {
      const x = turn(b - s.arc[0]), wide = s.arc[1] - s.arc[0], aside = x <= wide ? 0 : Math.min(x - wide, 360 - x);
      if (aside > 60) continue;
      const [n, f] = s.shores(aside ? (x - wide < 360 - x ? s.arc[1] : s.arc[0]) : b);
      m = Math.min(m, Math.hypot(aside * D2R * d, Math.max(0, n - d, d - f)));
    }
    return m;
  }
  /** metres over the ground's base at a bearing and a distance */
  rise(b: number, d: number): number {
    const x = Math.sin(b * D2R) * d, z = -Math.cos(b * D2R) * d, to = Math.max(900, this.shownTo(b));
    let y = (0.65 * noise(x / 2300 + 7, z / 2300) + 0.35 * noise(x / 830, z / 830 + 3)) ** 1.4 * (8 + 62 * step(2000, 15000, d)) * step(to * 1.02, to * 1.5, d);
    /* a ridge the scene names: its height at its distance, sinking on both sides */
    for (const r of this.ridges) if (within(r.arc, b)) {
      const at = this.crest(r.d, b);
      y = Math.max(y, r.h(b) * (at / r.d) * step(Math.max(at * 0.62, this.shownTo(b)), at, d) * (1 - 0.6 * step(at, at * 1.8, d)));
    }
    /* the shores of a lake lie low: the ground rises from a field's length behind them */
    return this.sheets.length ? y * step(d * 0.17, d * 0.17 + 420, this.shore(b, d)) : y;
  }
}

/* what the fields are under: grass, stubble, the plough, winter corn — a multiple of the ground's own colour (ours) */
const CROPS: readonly [number, number, number][] = [[1, 1, 1], [1.42, 1.24, 0.82], [0.66, 0.54, 0.48], [0.72, 1.02, 0.56], [1.12, 1.06, 0.88]];
const SUMMER = [0x4c6034, 0x57693a, 0x42562f, 0x61703f], AUTUMN = [0x94803a, 0x866a34, 0x745f38, 0x978a48], BARE = [0x6f6456, 0x7a6e60], FIR = [0x2f4230, 0x364a35];
/** a crown's outline seen from the scene, foot to foot and closed along the ground: a broad tree's and a fir's */
const BROAD: readonly [number, number][] = [[-1, 0], [-0.86, 0.62], [-0.24, 1], [0.52, 0.9], [0.98, 0.42], [0.96, 0], [-1, 0]];
/** a tree near enough for its crown to be seen whole, over its trunk */
const ROUND: readonly [number, number][] = [[0.3, 0.2], [-0.36, 0.18], [-0.94, 0.42], [-0.82, 0.74], [-0.3, 0.98], [0.34, 0.94], [0.88, 0.68], [0.9, 0.38], [0.3, 0.2]];
const SPIRE: readonly [number, number][] = [[-0.62, 0], [-0.28, 0.6], [0, 1.16], [0.3, 0.58], [0.62, 0], [-0.62, 0]];

/** What a crown is, in the last channel of `crown`: from each of these up to CROWN_SEEDS over it, the crown's own number. Zero is no crown. */
const LEAFED = 0.2, LEAFLESS = 0.5, SPIRED = 0.8, CROWN_SEEDS = 0.15;
/** A crown is a fan of a few triangles; its edge and its inside are drawn here (L-70). `crown`: across (−1…1) and up (0…1, of 1.2 heights) in
 *  the crown, how far in from the outline (0 on it, 1 in the middle), what tree. Leaves stand in clumps and end ragged; a bare crown is a fan of
 *  boughs the sky shows through; a fir goes up in tiers. Where a pixel is wider than the clumps, the crown is whole again: nothing glitters. */
export const CROWN_GLSL = /* glsl */ `
varying vec4 vCrown;
float crHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float crNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(crHash(i), crHash(i + vec2(1., 0.)), f.x), mix(crHash(i + vec2(0., 1.)), crHash(i + vec2(1., 1.)), f.x), f.y);
}
/* how the crown shades its own colour; below zero there is nothing of the tree here. px: how much of the crown one pixel takes */
float crownAt(vec4 c, float px) {
  vec2 q = vec2(c.x, c.y * 1.2); float own = c.w * 911., near = 1. - smoothstep(.45, 1.1, px);
  /* the finest thing drawn is as fine as a pixel and a half: twigs and leaves of the size the eye can part from where it stands */
  float f = exp2(clamp(floor(log2(1.7 / px)), 0., 5.)), fine = crNoise(q * f * 2. + own);
  if (c.w > ${(SPIRED - 0.05).toFixed(2)}) {
    float up = q.y * 5.5 + crNoise(vec2(own, 1.)) + .35 * abs(q.x), tier = mix(.5, fract(up), smoothstep(.5, .2, px));
    if (c.z < near * smoothstep(-.02, .1, q.y) * (.4 * tier + .26 * fine)) return -1.;
    return 1. + near * (.3 - .6 * tier + .34 * (fine - .5));
  }
  if (c.w > ${(LEAFLESS - 0.05).toFixed(2)}) {
    vec2 w = vec2(q.x, q.y + .22); float a = atan(w.x, w.y), r = length(w);
    float bough = crNoise(vec2(a * 5. + own, r * 1.7)), twig = crNoise(vec2(a * f * 2.4 + own * 2., r * f * .8));
    if (.4 * bough + .6 * twig < mix(.72, .36, smoothstep(0., .85, c.z)) * near) return -1.;
    return 1. + near * (.5 * (.5 - bough) + .5 * (.45 - q.y));
  }
  float clump = crNoise(q * 3.1 + own);
  /* the foot of a wood stands on its ground */
  if (c.z < near * smoothstep(.02, .3, q.y) * (.3 * clump + .3 * fine * fine)) return -1.;
  return 1. + near * (.6 * (clump - .5) + .45 * (fine - .5) + .34 * (q.y - .55));
}`;

/** The country of a land, one geometry in the skyline's own measure (position, normal, colour, `glow`: the haze of its distance, `crown`). */
export function buildCountry(land: Land, season: ViewSeason): THREE.BufferGeometry {
  const lie = new Lie(land), pos: number[] = [], nor: number[] = [], col: number[] = [], glw: number[] = [], crw: number[] = [];
  const pressed = (d: number): number => lie.pressed(d);
  const haze = (d: number): number => 1 - Math.exp(-d / land.vis);
  const c = new THREE.Color(), n = new THREE.Vector3();
  const seed = Math.round(land.grounds.reduce((s, g) => s + g.bearing[1] * 7 + g.distance[0], 0) + land.shown.length * 31);
  const groundAt = (b: number, d: number): Ground | undefined => land.grounds.find((g) => d >= g.distance[0] && d < g.distance[1] && within(g.bearing, b));
  /* where a low ground meets a high one (a meadow under a bank) the step is a slope some degrees wide */
  const level = land.grounds.every((g) => (g.base ?? 0) === (land.grounds[0]!.base ?? 0));
  const baseAt = (b: number, d: number, g = groundAt(b, d)): number => {
    if (level || !g) return g?.base ?? 0;
    let s = 0, k = 0;
    for (let q = -6; q <= 6; q += 2) { const o = groundAt(b + q, d); if (o) { s += o.base ?? 0; k++; } }
    return k ? s / k : g.base ?? 0;
  };
  const first = Math.min(...land.grounds.map((g) => g.distance[0])), last = Math.max(...land.grounds.map((g) => g.distance[1]));

  /* ── the fields: strips on the folds of the ground, their corners a little out of true ── */
  const across = 1.2, along = 1.16, rings = Math.ceil(Math.log(last / first) / Math.log(along)), turns = Math.round(360 / across);
  /* a corner is worked out once for the four fields that meet in it: bearing, distance, rise, the ground's normal */
  type Corner = readonly [b: number, d: number, y: number, nx: number, ny: number, nz: number];
  const corners: Corner[] = [];
  for (let j = 0; j <= rings; j++) for (let k = 0; k < turns; k++) {
    const b = k * across + (hash(k, j) - 0.5) * 0.5, d = Math.min(last, first * along ** j * (j === 0 || j === rings ? 1 : 1 + (hash(k + 0.5, j) - 0.5) * 0.09));
    const y = lie.rise(b, d), sn = Math.sin(b * D2R), cs = Math.cos(b * D2R);
    /* the slope along the look and across it */
    const sd = (lie.rise(b, d + 60) - y) / 60, sb = (lie.rise(b + 0.6, d) - y) / (0.6 * D2R * d);
    n.set(-sd * sn - sb * cs, 1, sd * cs - sb * sn).normalize();
    corners.push([b, d, y, n.x, n.y, n.z]);
  }
  const put = ([b, d, y, nx, ny, nz]: Corner, base: number): void => {
    const s = pressed(d) * 1.002;
    pos.push(Math.sin(b * D2R) * d * s, (y + base) * s, -Math.cos(b * D2R) * d * s); nor.push(nx, ny, nz); col.push(c.r, c.g, c.b); glw.push(haze(d)); crw.push(0, 0, 0, 0);
  };
  for (let j = 0; j < rings; j++) for (let i = 0; i < turns; i++) {
    const mb = (i + 0.5) * across, md = first * along ** (j + 0.5), g = groundAt(mb, md);
    if (!g) continue;
    const x = Math.sin(mb * D2R) * md, z = -Math.cos(mb * D2R) * md, u = x * 0.83 + z * 0.56, v = z * 0.83 - x * 0.56;
    const crop = CROPS[Math.floor(hash(Math.floor(u / 340), Math.floor(v / 190)) * CROPS.length)]!, own = 0.94 + 0.12 * hash(i, j + 0.3);
    /* under a town the ground is yards: the scene's colour alone; far off the strips melt into one */
    const much = (lie.trodden(mb, md) ? 0.16 : 1) * (1 - 0.6 * step(4000, 14000, md));
    c.setHex(g.tint); c.setRGB(c.r * own * (1 + (crop[0] - 1) * much), c.g * own * (1 + (crop[1] - 1) * much), c.b * own * (1 + (crop[2] - 1) * much));
    const next = (i + 1) % turns, A = corners[j * turns + i]!, B = corners[j * turns + next]!, C = corners[(j + 1) * turns + next]!, D = corners[(j + 1) * turns + i]!;
    for (const p of [A, B, C, A, C, D]) put(p, baseAt(p[0], p[1], g));
  }

  /* ── far water: a sheet a hand nearer than the field under it; the shader lays the sky in it (`crown` −1) ── */
  for (const s of lie.sheets) {
    c.setHex(s.tint);
    const wide = s.arc[1] - s.arc[0], cols = Math.ceil(wide / 0.4), rows = 12;
    const at = (i: number, j: number): void => {
      const b = s.arc[0] + (i / cols) * wide, [n0, f0] = s.shores(b), d = n0 * (Math.max(n0, f0) / n0) ** (j / rows), k = pressed(d);
      pos.push(Math.sin(b * D2R) * d * k, s.base * k, -Math.cos(b * D2R) * d * k); nor.push(0, 1, 0); col.push(c.r, c.g, c.b); glw.push(haze(d) * 0.7); crw.push(0, 0, 0, -1);
    };
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) at(i + p, j + q);
  }

  /* ── the woods ── */
  const R = stream(seed);
  /** one crown `x` metres aside of a bearing and a distance, its foot `foot` m over the ground there, r wide on each side, h high */
  const crown = (b: number, d: number, x: number, foot: number, r: number, h: number, fir: boolean, dark: number, hedge = false): void => {
    const g = groundAt(b, d);
    if (!g) return;
    const s = pressed(d), sn = Math.sin(b * D2R), cs = Math.cos(b * D2R), y0 = baseAt(b, d, g) + lie.rise(b, d) + foot, k = R(), own = 0.82 + 0.36 * R();
    /* the leaf turns by whole stands of a wood, not tree by tree at random */
    const turned = !fir && season.autumn > 0 && R() < season.autumn * (0.1 + 1.5 * noise((b * D2R * d + x) / 70, d / 300)), list = fir ? FIR : season.bare ? BARE : turned ? AUTUMN : SUMMER;
    c.setHex(list[Math.floor(k * list.length)]!).multiplyScalar(own * dark);
    const what = (fir ? SPIRED : season.bare ? LEAFLESS : LEAFED) + CROWN_SEEDS * k; let trunk = false;
    const at = (u: number, v: number, out: number): void => {
      const X = x + u * r, Z = d - out * r, y = y0 + v * h;
      pos.push((sn * Z + cs * X) * s, y * s, (-cs * Z + sn * X) * s);
      n.set(cs * u - sn * (0.12 + 0.5 * out), (v - 0.2) * 1.7, sn * u + cs * (0.12 + 0.5 * out)).normalize();
      nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); glw.push(haze(d));
      if (trunk) crw.push(0, 0, 0, 0); else crw.push(u / 1.25, v / 1.2, out > 0 ? 1 : 0, what);
    };
    /* on the edge of a wood half the trees are leafy to the ground: no row of bare trunks */
    const whole = !fir && d < 2200 && !(hedge && k * 7 % 1 < 0.6), line = fir ? SPIRE : whole ? ROUND : BROAD;
    if (whole && h > 5) { trunk = true; c.multiplyScalar(0.55); at(-0.07, 0, 0); at(0.07, 0, 0); at(0, 0.34, 0); c.multiplyScalar(1 / 0.55); trunk = false; }
    for (let i = 0; i + 1 < line.length; i++) { at(0, 0.45, 0.7); at(line[i + 1]![0], line[i + 1]![1], 0); at(line[i]![0], line[i]![1], 0); }
  };
  /** a tree `h` m high at a bearing and a distance hides nothing, and stands off the scene's own near ground */
  const free = (b: number, d: number, h: number): boolean => d > Math.max(420, first * 1.4) && lie.clear(b, d, baseAt(b, d) + lie.rise(b, d) + h) && !(lie.sheets.length && lie.shore(b, d) < 6);
  const wood = (b: number, d: number, wide: number, rows: number): void => {
    const lump = Math.max(4.2, d * 0.0021), firs = hash(b, d) < 0.35 ? 0.7 : 0.18;
    /* the shade under the trees, behind their trunks */
    for (let x = -wide * 0.47; x < wide * 0.47; x += lump * 1.7) {
      const bb = b + Math.atan(x / d) / D2R;
      if (free(bb, d, 8)) crown(bb, d + rows * lump * 2.4, 0, 0, lump * 1.7, 7, false, 0.6);
    }
    for (let q = rows - 1; q >= 0; q--) for (let x = -wide / 2; x < wide / 2; x += lump * (1 + 0.5 * R())) {
      /* lower to its ends, and not everywhere of one height */
      const end = Math.min(1, (wide / 2 - Math.abs(x)) / (wide * 0.12) + 0.35), h = (11 + 8 * noise(x / 60 + b, d)) * end * (0.66 + 0.56 * R());
      const bb = b + Math.atan(x / d) / D2R, r = lump * (0.85 + 0.5 * R()), fir = R() < firs;
      if (free(bb, d, h * 1.2 + q * 1.5)) crown(bb, d + q * lump * 2.4, 0, q * 1.5, r, h, fir, 1 - 0.16 * q, true);
    }
  };
  const from = Math.max(900, first * 1.5);
  for (let k = 0, set = 0; k < 600 && set < 80; k++) {
    const b = R() * 360, d = from * (14000 / from) ** (R() ** 0.9), wide = Math.min(d * (0.03 + 0.13 * R() ** 1.6), 1800);
    if (!free(b, d, 14)) continue;
    wood(b, d, wide, d < 2600 ? 3 : 2); set++;
  }
  /* copses before what the scene shows, under the look at it: only a hill has them */
  for (let k = 0, set = 0; k < 900 && set < 15; k++) {
    const b = R() * 360, to = lie.shownTo(b), d = 620 * 7 ** R();
    if (d > to || (groundAt(b, d)?.base ?? 0) > -12 || lie.trodden(b, d) || !free(b, d, 13)) continue;
    wood(b, d, 40 + 300 * R() ** 2, 2); set++;
  }
  /* the ridges a scene names are wooded ones: trees up their near slope to the crest, with clearings */
  for (const r of lie.ridges) for (let u = 0; u < turn(r.arc[1] - r.arc[0]); u += 0.25) {
    const b = r.arc[0] + u, at = lie.crest(r.d, b), k = noise(b / 5 + 3, r.d);
    if (k > 0.3) for (const q of [1, 0.86]) {
      const d = at * (q + 0.05 * R()), h = 12 + 6 * R();
      if (R() < 0.45 + k && free(b, d, h)) crown(b, d, 0, 0, d * 0.003 * (0.85 + 0.5 * R()), h, R() < 0.35, 0.94);
    }
  }
  /* the forest that closes the view: broken, along the far folds */
  for (let b = 0; b < 360; b += 0.16) {
    const d = 9500 + 6500 * noise(b / 21 + 5, 1);
    if (noise(b / 7, 9) > 0.4 && free(b, d, 26)) crown(b, d, 0, 0, d * 0.0022 * (0.8 + 0.6 * R()), 15 + 9 * noise(b / 3, 4), R() < 0.4, 0.92);
  }
  /* single trees and bushes about the fields */
  for (let k = 0; k < 520; k++) {
    const b = R() * 360, d = Math.max(560, first * 1.45) * 5 ** R(), low = R() < 0.62, h = low ? 1.4 + 1.8 * R() : 8 + 6 * R();
    if (free(b, d, h)) crown(b, d, 0, 0, low ? 1.6 + 2.4 * R() : 3.4 + 2.4 * R(), h, false, 1);
  }
  /* sallows and sedge along the shores of a lake */
  for (const s of lie.sheets) for (let b = s.arc[0]; b < s.arc[1]; b += 0.22) for (const far of [0, 1]) {
    const d = s.shores(b)[far]! + (far ? 1 : -1) * (8 + 22 * R()), h = 1.2 + 2.6 * R() ** 2;
    if (noise(b / 3, far + 4) > 0.42 && free(b, d, h)) crown(b, d, 0, 0, 2 + 5 * R(), h, false, 0.9);
  }
  /* the gardens of a town: a crown to every third house */
  for (const t of land.shown.filter((it): it is Town => it.type === 'town')) {
    const [b0, b1] = [t.bearing[0], t.bearing[1] < t.bearing[0] ? t.bearing[1] + 360 : t.bearing[1]], tr = stream(t.seed + 77);
    for (let i = 0; i < t.count * 0.36; i++) {
      const d = Math.sqrt(t.distance[0] ** 2 + tr() * (t.distance[1] ** 2 - t.distance[0] ** 2));
      crown(b0 + 0.2 + (b1 - b0 - 0.4) * tr(), d, 0, 0, 2.6 + 2.6 * tr(), 5 + 5 * tr(), false, 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(glw, 1));
  /* a byte a channel is enough: a crown is some tens of pixels high at the most */
  g.setAttribute('crown', new THREE.BufferAttribute(Int8Array.from(crw, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 127)), 4, true));
  return g;
}
