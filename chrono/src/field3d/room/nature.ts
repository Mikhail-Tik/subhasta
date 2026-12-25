/* field3d/room/nature.ts — the living outdoors of a 1:1 scene (types/sandbox.ts 2.6): water with the sky in it and foam along its
   banks, trees, bushes and reeds swaying in the wind. Each class is one draw: all the water of a scene one mesh, each kind of tree
   one instanced mesh. The streets' things, the roads and the smoke are streets.ts; buildOutdoors gathers both for the engine.

   Everything that moves is a function of the scene's clock (CLAUDE.md §10): the waves, the sway, the foam are evaluated in the
   shaders from `t`, so a frame at a second is the same however it was reached. Placement is seeded from the scene's id: the same
   grove on every run and every device. Nothing is fetched. */

import * as THREE from 'three';
import { gregorianToJdn } from '../../core/calendar';
import { CLOUDS_GLSL } from '../shared/clouds';
import { buildStars } from '../shared/stars';
import { clock } from './atmosphere';
import { weatherOf, type DayWeather } from './weather';
import { buildTurf } from './land';
import { LEAF_CUT_GLSL, leafSheet, onSheet, type Tile } from './leaves';
import type { FabricPart, Grove, RoomScene, Tree, Water } from '../../types/sandbox';
import { buildOpenFires, buildSmoke } from './smoke';
import { buildClutter, buildRoads } from './streets';
import { buildThrong, type Ahead } from './throng';
import { moundAt } from './land';
import { bendsOf } from './shore';
import { buildWater, surfaced } from './water';
import { GUST_GLSL, rng, seedOf, smooth, wh, windOf } from './wind';

export { buildOpenFires, buildSmoke } from './smoke';
export { buildWater, foamAt, shoreDistance, surfaced } from './water';
export { gust, noise2, rng, seedOf, windOf } from './wind';

const TAU = Math.PI * 2, D2R = Math.PI / 180;
type V3 = [number, number, number];

/** The light of the hour, as index.ts light() computes it: the sky's zenith and horizon, the sun's direction, its strength (0..1)
 *  and how far the day has come (0 night, 1 day). */
export interface OutdoorLight { top: THREE.Color; horizon: THREE.Color; sun: THREE.Vector3; sunK: number; day: number }

/* ———— trees ———— */

/** Height of a grown tree by kind, metres. */
export const TREE_HEIGHT: Record<Tree, number> = {
  oak: 18, birch: 16, pine: 20, spruce: 22, lime: 20, apple: 5.5, willow: 12, poplar: 25, cypress: 14, 'stone-pine': 14, olive: 6,
  shrub: 1.6, reed: 2.2,
};
/** How far the top of a grown tree sways in a gust, metres, and how its leaves flutter. */
const SWAY: Record<Tree, [number, number]> = {
  oak: [0.18, 0.05], birch: [0.35, 0.06], pine: [0.25, 0.02], spruce: [0.2, 0.015], lime: [0.22, 0.05], apple: [0.06, 0.04],
  willow: [0.3, 0.06], poplar: [0.45, 0.06], cypress: [0.25, 0.015], 'stone-pine': [0.2, 0.02], olive: [0.08, 0.04],
  shrub: [0.06, 0.04], reed: [0.25, 0.03],
};
/** foliage in leaf and in autumn; the evergreens keep theirs */
const LEAF: Record<Tree, [number, number]> = {
  oak: [0x3f5c2b, 0x8a6a2c], birch: [0x7a9a46, 0xd9b43c], pine: [0x3a5236, 0x3a5236], spruce: [0x2b4330, 0x2b4330],
  lime: [0x4d6e33, 0xc8a83c], apple: [0x56793a, 0x9a8a3a], willow: [0x86984f, 0xb0a656], poplar: [0x527431, 0xd6bb48],
  cypress: [0x2e472b, 0x2e472b], 'stone-pine': [0x4a6337, 0x4a6337], olive: [0x7d8a63, 0x7d8a63], shrub: [0x4b6531, 0x9a5a2a],
  reed: [0x7f9150, 0xae9a63],
};
const EVERGREEN = new Set<Tree>(['pine', 'spruce', 'cypress', 'stone-pine', 'olive']);

export type Season = 'leaf' | 'autumn' | 'bare';
/** The season of the trees on a scene's date and latitude (B-19). The leaves turn, fall and come back by the day of the year, and the
 *  dates move with the latitude: the north turns early and leafs late, the south the other way. At 57° N (the Pskov country) the
 *  woods begin to turn at the end of August, are all turned by about 1 October and bare by about 23 October (Old Style the 11th); each
 *  degree south puts the autumn some 3.2 days later and the spring some 3 days earlier, so Moscow is bare by the end of October, Kyiv
 *  by mid-November, Rome by mid-December. Full leaf at 55° N comes about 8 May, the buds break some 18 days before it (bare until
 *  then). The southern hemisphere is half a year on. `k` is how far the autumn has come (0..1); `month` is the calendar month of the
 *  date (the windfall under the trees reads it). A rule of thumb for European woods (birch, lime, oak), not a record of any year. */
export function seasonOf(dateIso: string, lat: number): { season: Season; k: number; month: number } {
  const m = /^([+-]?\d+)-(\d\d)-(\d\d)/.exec(dateIso);
  const month = m ? Number(m[2]) : 6;
  const day = m ? Number(m[3]) : 21;
  const DAYS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let doy = (DAYS[month - 1] ?? 172) + day;
  if (lat < 0) doy = ((doy + 182 - 1) % 365) + 1;
  const a = Math.min(Math.max(Math.abs(lat), 35), 66);
  const bare = 296 + (57 - a) * 3.2, turned = bare - 22, turning = bare - 58;
  const leaf = 128 + (a - 55) * 3, buds = leaf - 18;
  if (doy >= bare || doy < buds) return { season: 'bare', k: 1, month };
  if (doy >= turning) return { season: 'autumn', k: Math.min(1, (doy - turning) / (turned - turning)), month };
  return { season: 'leaf', k: 0, month };
}

/** The builder of one tree: bark limbs, foliage clumps, cone tiers, blades. Each vertex carries its colour in leaf and in autumn,
 *  how much it sways (by height: the crown sways, the trunk barely) and whether it is a leaf (it flutters). */
class TreeKit {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private fall: number[] = [];
  private sway: number[] = []; private leaf: number[] = []; private card: number[] = [];
  constructor(readonly height: number) {}
  private add(g: THREE.BufferGeometry, colour: number, fall: number, leaf: number, crown?: THREE.Vector3, fixedSway?: number, dark = 1) {
    /* bark is round: a limb keeps the normals of its cylinder, foliage takes those of its faces */
    if (!leaf && g.index && !g.getAttribute('card')) g.computeVertexNormals();
    const round = !leaf && !!g.index && !!g.getAttribute('normal'), geo = g.index ? g.toNonIndexed() : g;
    if (g !== geo) g.dispose();
    if (!round) geo.computeVertexNormals();
    const p = geo.getAttribute('position'), n = geo.getAttribute('normal'), sheet = geo.getAttribute('card') as THREE.BufferAttribute | undefined;
    const c = new THREE.Color(colour), f = new THREE.Color(fall), v = new THREE.Vector3(), m = new THREE.Vector3(), r = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); m.fromBufferAttribute(n, i);
      let shade = dark;
      if (crown) {
        /* foliage normals turned out from the crown's middle: a soft mass, not facets; the underside and the inside darker */
        r.subVectors(v, crown); r.y = Math.max(r.y * 0.6, -0.45 * Math.hypot(r.x, r.z)); r.normalize(); r.y += 0.3;
        m.lerp(r.normalize(), 0.92).normalize();
        shade *= 0.66 + 0.34 * (0.5 + 0.5 * r.y);
      }
      if (leaf && m.y < -0.5) shade *= 0.7;
      if (!sheet) shade *= 0.93 + 0.14 * wh(Math.round(v.x * 7), Math.round(v.y * 7 + v.z * 3));
      this.pos.push(v.x, v.y, v.z); this.nor.push(m.x, m.y, m.z);
      this.col.push(c.r * shade, c.g * shade, c.b * shade); this.fall.push(f.r * shade, f.g * shade, f.b * shade);
      this.sway.push(fixedSway ?? Math.pow(Math.max(0, Math.min(1, v.y / this.height)), 1.8));
      this.leaf.push(leaf); this.card.push(...(sheet ? [sheet.getX(i), sheet.getY(i)] : [-1, -1]));
    }
    geo.dispose();
  }
  /** a bark limb from a to b, radius r0 at a and r1 at b, open at its ends (a crown or a joint hides them) */
  limb(a: V3, b: V3, r0: number, r1: number, colour: number, seg = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    this.add(g, colour, colour, 0);
  }
  /** the bark of a bent trunk: rings about its axis, each vertex with its own radius and colour (`at` gives the axis at a height) */
  bole(at: (y: number) => [number, number, number], rows: readonly number[], seg: number, tint: (a: number, y: number) => number, knot: (a: number, y: number) => number = () => 1) {
    const ring = (y: number, i: number): THREE.Vector3 => { const a = ((i % seg) / seg) * TAU, [x, z, q] = at(y), d = q * knot(a, y); return new THREE.Vector3(x + Math.cos(a) * d, y, z + Math.sin(a) * d); };
    const c = new THREE.Color(), out = new THREE.Vector3();
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < seg; i++) for (const [di, dj] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]] as const) {
      const y = rows[j + dj]!, a = (((i + di) % seg) / seg) * TAU, v = ring(y, i + di), [x, z] = at(y);
      c.setHex(tint(a, y)); out.set(v.x - x, 0, v.z - z).normalize();
      this.pos.push(v.x, v.y, v.z); this.nor.push(out.x, 0.02, out.z);
      this.col.push(c.r, c.g, c.b); this.fall.push(c.r, c.g, c.b);
      this.sway.push(Math.pow(Math.max(0, Math.min(1, y / this.height)), 1.8)); this.leaf.push(0); this.card.push(-1, -1);
    }
  }
  /** a mark on the bark: a patch that lies round the trunk from angle a, `wide` radians, `tall` metres, pointed at both ends */
  mark(at: (y: number) => [number, number, number], a: number, y: number, wide: number, tall: number, colour: number) {
    const n = Math.max(2, Math.ceil(wide / 0.55)), p: number[] = [], [x, z, q] = at(y), d = q + 0.004;
    const on = (u: number, s: number): number[] => { const b = a + (u - 0.5) * wide, h = s * tall * 0.5 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)); return [x + Math.cos(b) * d, y + h, z + Math.sin(b) * d]; };
    for (let i = 0; i < n; i++) { const u = i / n, w = (i + 1) / n; p.push(...on(u, -1), ...on(u, 1), ...on(w, 1), ...on(u, -1), ...on(w, 1), ...on(w, -1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.add(g, colour, colour, 0);
  }
  /** cards of leaves: each a square of the sheet's tile at its place, its up and its right given, the foliage's light from the crown */
  private cards(list: { at: THREE.Vector3; x: THREE.Vector3; y: THREE.Vector3 }[], tile: Tile, colour: number, fall: number, crown: THREE.Vector3, sway: number | undefined, tone: (i: number) => number, leaf = 1) {
    list.forEach((k, i) => {
      const g = new THREE.BufferGeometry(), p: number[] = [], uv: number[] = [];
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
        const q = k.at.clone().addScaledVector(k.x, u * 2 - 1).addScaledVector(k.y, v * 2 - 1);
        p.push(q.x, q.y, q.z); uv.push(...onSheet(tile, u, v));
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('card', new THREE.Float32BufferAttribute(uv, 2));
      this.add(g, colour, fall, leaf, crown, sway, tone(i));
    });
  }
  /** bare twigs: `n` cards of a spray growing from `a` along `dir`, `len` long, turned about it like the leaves of a book (stiffer than leaves) */
  spray(a: V3, dir: THREE.Vector3, len: number, n: number, turn: number, colour: number, crown: V3) {
    const y = dir.clone().normalize(), x0 = new THREE.Vector3(0, 1, 0).cross(y); if (x0.lengthSq() < 1e-3) x0.set(1, 0, 0); x0.normalize();
    const z0 = y.clone().cross(x0), at = new THREE.Vector3(...a).addScaledVector(y, len / 2);
    this.cards(Array.from({ length: n }, (_, i) => {
      const b = turn + (i / n) * Math.PI;
      return { at, x: x0.clone().multiplyScalar(Math.cos(b)).addScaledVector(z0, Math.sin(b)).multiplyScalar(len * 0.46), y: y.clone().multiplyScalar(len / 2) };
    }), 'twigs', colour, colour, new THREE.Vector3(...crown), undefined, (i) => 0.95 + 0.1 * (i % 2), 0.55);
  }
  /** withes: the hanging twigs of a birch or a willow, two cards one across the other */
  withes(top: V3, w: number, len: number, turn: number, colour: number, crown: V3, sway: number) {
    this.cards([0, 1].map((i) => {
      const a = turn + i * 1.4, x = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(w / 2);
      return { at: new THREE.Vector3(top[0], top[1] - len / 2, top[2]), x, y: new THREE.Vector3(0, len / 2, 0) };
    }), 'withes', colour, colour, new THREE.Vector3(...crown), sway, (i) => 0.95 + 0.1 * i, 0.55);
  }
  /** a clump of foliage: cards of leaves over a rounded mass, turned every way so that its edge is leaves against the sky, about a dark
   *  middle that keeps the light from falling through; a clump of a few centimetres (an apple, a reed's plume) is a small solid */
  clump(c: V3, r: number, colour: number, fall: number, o: { sy?: number; sx?: number; detail?: number; crown?: V3; jitter?: number; sway?: number; tile?: Tile; fill?: number; heart?: number } = {}) {
    const solid = r < 0.3 || o.jitter === 0, core = solid ? 1 : o.heart ?? 0.5;
    const g = new THREE.IcosahedronGeometry(1, solid ? o.detail ?? 1 : 0), p = g.getAttribute('position');
    const j = o.jitter ?? 0.22, sx = o.sx ?? 1, sy = o.sy ?? 1, crown = new THREE.Vector3(...(o.crown ?? c));
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = core * (1 + j * (wh(Math.round(x * 50) + c[0] * 3.1, Math.round(y * 50) + Math.round(z * 50) * 0.37 + c[2]) - 0.5) * 2);
      p.setXYZ(i, c[0] + x * r * sx * k, c[1] + y * r * sy * k, c[2] + z * r * sx * k);
    }
    if (core > 0) this.add(g, colour, fall, 1, crown, o.sway, solid ? 1 : 0.5); else g.dispose();
    if (solid) return;
    const seed = c[0] * 7.3 + c[1] * 3.7 + c[2] * 5.1, h = (i: number, k: number): number => wh(i * 1.7 + k * 9.1, seed + k), half = Math.max(0.2, Math.min(1.25, r * 0.54));
    const n = Math.round(Math.max(12, Math.min(34, (13 * r * r * sx * Math.max(sx, sy)) / (half * half * 4)) * (o.fill ?? 1)));
    this.cards(Array.from({ length: n }, (_, i) => {
      /* spread evenly over the ball, a few deeper in */
      const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + seed, q = Math.sqrt(1 - y * y), out = new THREE.Vector3(q * Math.cos(a), y, q * Math.sin(a)), d = 0.62 + 0.34 * h(i, 1);
      const at = new THREE.Vector3(c[0] + out.x * r * sx * d, c[1] + out.y * r * sy * d, c[2] + out.z * r * sx * d);
      /* the card faces outward, thrown off by up to a quarter turn */
      const face = out.clone().add(new THREE.Vector3(h(i, 2) - 0.5, h(i, 3) - 0.5, h(i, 4) - 0.5).multiplyScalar(1.7)).normalize(), roll = h(i, 5) * TAU, size = half * (0.8 + 0.45 * h(i, 6));
      const x0 = new THREE.Vector3(0, 1, 0).cross(face); if (x0.lengthSq() < 1e-4) x0.set(1, 0, 0); x0.normalize();
      const y0 = face.clone().cross(x0), x = x0.clone().multiplyScalar(Math.cos(roll)).addScaledVector(y0, Math.sin(roll)), up0 = face.clone().cross(x);
      return { at, x: x.multiplyScalar(size), y: up0.multiplyScalar(size) };
    }), o.tile ?? 'broad', colour, fall, crown, o.sway, (i) => 0.86 + 0.3 * h(i, 7));
  }
  /** hanging strands: tall cards from `top`, one across the other */
  strands(top: V3, w: number, len: number, turn: number, colour: number, fall: number, crown: V3, sway: number) {
    this.cards([0, 1].map((i) => {
      const a = turn + i * 1.25, x = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(w / 2);
      return { at: new THREE.Vector3(top[0], top[1] - len / 2, top[2]), x, y: new THREE.Vector3(0, len / 2, 0) };
    }), 'strands', colour, fall, new THREE.Vector3(...crown), sway, (i) => 0.95 + 0.12 * i);
  }
  /** a cone of foliage (a spruce's tier): its rim cut into points, a darker underside */
  tier(y: number, r: number, h: number, colour: number, seg = 9, spin = 0) {
    const g = new THREE.ConeGeometry(r, h, seg, 1, false, spin), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), py = p.getY(i);
      if (py < -h / 2 + 1e-4 && Math.hypot(x, z) > 1e-4) {
        const a = Math.atan2(z, x), k = 1 + 0.2 * Math.cos(a * seg) + 0.1 * Math.sin(a * 3 + y);
        p.setXYZ(i, x * k, py - 0.25 * (k - 1) * h, z * k);
      }
    }
    g.translate(0, y + h / 2, 0);
    /* the boughs: the sheet's skirt wound round the cone, its lower edge the drooping ends of the sprays */
    const flat = g.toNonIndexed(), q = flat.getAttribute('position'), t = flat.getAttribute('uv'), card = new Float32Array(q.count * 2), repeats = Math.max(2, Math.round((r * TAU) / 2.6));
    g.dispose();
    for (let i = 0; i < q.count; i += 3) {
      /* a side of the cone takes its own part of the tile, so that no face runs over the tile's edge; the floor is solid and dark */
      const floor = [0, 1, 2].every((k) => q.getY(i + k) < y + h * 0.12), us = [0, 1, 2].map((k) => t.getX(i + k)), u0 = Math.min(...us), part = Math.floor(u0 * seg) % Math.max(1, Math.round(seg / repeats));
      for (let k = 0; k < 3; k++) {
        const span = Math.max(1, Math.round(seg / repeats)), u = ((us[k]! - u0) * seg + part) / span, v = Math.max(0, Math.min(1, (q.getY(i + k) - y) / h));
        card.set(floor ? [-1, -1] : onSheet('skirt', Math.min(1, u), v), (i + k) * 2);
      }
    }
    if (!flat.getAttribute('position')) return;
    flat.setAttribute('card', new THREE.BufferAttribute(card, 2));
    /* without its floor the cone is open below: the next tier's boughs are seen there */
    const keep: number[] = []; for (let i = 0; i < q.count; i += 3) if (card[i * 2]! >= 0) keep.push(i, i + 1, i + 2);
    const open = new THREE.BufferGeometry();
    for (const [name, size, from] of [['position', 3, q.array], ['card', 2, card]] as const) open.setAttribute(name, new THREE.Float32BufferAttribute(keep.flatMap((i) => Array.from({ length: size }, (_, k) => from[i * size + k]!)), size));
    flat.dispose();
    this.add(open, colour, colour, 1, new THREE.Vector3(0, y + h * 0.4, 0));
  }
  /** a body of foliage turned on a profile of [radius, height] (a cypress's flame), its surface broken by a hash */
  spindle(profile: [number, number][], colour: number, fall: number, seg = 10, jitter = 0.18) {
    const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.round((Math.atan2(z, x) / TAU) * seg);
      const k = 1 + jitter * (wh(((a % seg) + seg) % seg, Math.round(y * 10)) - 0.5) * 2;
      p.setXYZ(i, x * k, y, z * k);
    }
    const top = profile[profile.length - 1]![1], heart = new THREE.Vector3(0, top * 0.45, 0);
    g.scale(0.72, 1, 0.72);
    this.add(g, colour, fall, 1, heart, undefined, 0.6);
    /* sprays pressed upward against it */
    const n = 96, radius = (y: number): number => { let i = 1; while (i < profile.length - 1 && profile[i]![1] < y) i++; const [r0, y0] = profile[i - 1]!, [r1, y1] = profile[i]!; return r0 + (r1 - r0) * Math.max(0, Math.min(1, (y - y0) / Math.max(1e-3, y1 - y0))); };
    this.cards(Array.from({ length: n }, (_, i) => {
      const y = profile[0]![1] + (top - profile[0]![1]) * ((i + 0.5) / n) * 0.96, a = i * 2.39996, rr = Math.max(0.12, radius(y) * 0.8), out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      return { at: new THREE.Vector3(out.x * rr, y, out.z * rr), x: new THREE.Vector3(-out.z, 0, out.x).multiplyScalar(0.42), y: new THREE.Vector3(out.x * 0.12, 0.8, out.z * 0.12) };
    }), 'needles', colour, fall, heart, undefined, (i) => 0.85 + 0.3 * wh(i, 3));
  }
  /** a blade (a reed's leaf): one narrow triangle, drawn from both sides */
  blade(base: V3, tip: V3, w: number, colour: number, fall: number) {
    const dx = tip[0] - base[0], dz = tip[2] - base[2], l = Math.hypot(dx, dz) || 1, sx = (-dz / l) * w, sz = (dx / l) * w;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([base[0] - sx, base[1], base[2] - sz, base[0] + sx, base[1], base[2] + sz, ...tip], 3));
    this.add(g, colour, fall, 1);
  }
  /** a limb and its branches, `depth` forks deep; the ends of the last are returned (where the clumps go) */
  branch(r: () => number, a: V3, dir: THREE.Vector3, len: number, rad: number, depth: number, colour: number, o: { spread: number; up: number; forks?: number }, tips: V3[]) {
    const b: V3 = [a[0] + dir.x * len, a[1] + dir.y * len, a[2] + dir.z * len];
    this.limb(a, b, rad, rad * 0.68, colour, rad > 0.08 ? 6 : 4);
    if (depth <= 0) { tips.push(b); return; }
    const n = (o.forks ?? 2) + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const az = r() * TAU, rnd = new THREE.Vector3(Math.cos(az), r() - 0.3, Math.sin(az));
      const d = dir.clone().lerp(rnd.normalize(), o.spread).add(new THREE.Vector3(0, o.up, 0)).normalize();
      this.branch(r, b, d, len * (0.62 + 0.15 * r()), rad * 0.62, depth - 1, colour, o, tips);
    }
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('fall', new THREE.Float32BufferAttribute(this.fall, 3));
    g.setAttribute('sway', new THREE.Float32BufferAttribute(this.sway, 1));
    g.setAttribute('leaf', new THREE.Float32BufferAttribute(this.leaf, 1));
    g.setAttribute('card', new THREE.Float32BufferAttribute(this.card, 2));
    g.computeBoundingSphere();
    return g;
  }
}

const up = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();
/** A tree without its leaves: the trunk runs on through the crown as a leader, the limbs leave it one above another and fill the shape
 *  the leaves had (`crown`: the middle's height, the half breadth, the half height), each with its side branches, and fine twigs at every
 *  end, through which the sky shows. `rise` — how steeply a limb leaves; `bend` — whether its end turns up (> 0) or hangs (< 0). */
function bareTree(k: TreeKit, r: () => number, o: {
  from: V3; radius: number; bark: number; twig: number; limbs: number; first: number; rise: number; bend: number; crown: [number, number, number]; leader?: boolean; hang?: number;
}): void {
  const [cy, rx, ry] = o.crown, [x0, , z0] = o.from, top = cy + ry * 0.86, heart: V3 = [x0, cy - ry * 0.15, z0];
  const axis = (y: number): V3 => { const u = (y - o.from[1]) / (top - o.from[1]); return [x0 + 0.5 * o.radius * Math.sin(u * 5), y, z0 + 0.5 * o.radius * Math.sin(u * 4 + 1)]; };
  const thick = (y: number): number => Math.max(0.025, o.radius * (1 - (y - o.from[1]) / (top - o.from[1])) ** 0.8);
  if (o.leader ?? true) for (let i = 0, n = 5; i < n; i++) {
    const y0 = o.from[1] + ((top - o.from[1]) * i) / n, y1 = o.from[1] + ((top - o.from[1]) * (i + 1)) / n;
    k.limb(axis(y0), axis(y1), thick(y0), thick(y1), o.bark, i < 2 ? 7 : 5);
  }
  k.spray(axis(top - 0.4), new THREE.Vector3(0, 1, 0), ry * 0.3, 3, r() * TAU, o.twig, heart);
  for (let i = 0; i < o.limbs; i++) {
    const u = (i + 0.5 * r()) / o.limbs, y = o.first + (top - 0.6 - o.first) * u, a = i * 2.39996 + 0.7 * r(), from = axis(y);
    /* as far as the crown's outline at the height the limb ends */
    const tan = o.rise * (0.8 + 0.4 * r()), reach = (() => { let d = 0.5; while (d < rx && ((y + d * tan - cy) / ry) ** 2 + (d / rx) ** 2 < 0.8) d += 0.15; return d; })();
    const out = up(Math.cos(a), tan, Math.sin(a)), len = Math.max(0.12 * ry, (reach / Math.hypot(out.x, out.z)) * (0.8 + 0.2 * r())), rad = Math.min(thick(y) * 0.6, 0.014 + 0.021 * len);
    const elbow: V3 = [from[0] + out.x * len * 0.5, from[1] + out.y * len * 0.5, from[2] + out.z * len * 0.5], on = out.clone().add(new THREE.Vector3(0, o.bend, 0)).normalize();
    const end: V3 = [elbow[0] + on.x * len * 0.42, elbow[1] + on.y * len * 0.42, elbow[2] + on.z * len * 0.42];
    k.limb(from, elbow, rad, rad * 0.7, o.bark, rad > 0.06 ? 5 : 4); k.limb(elbow, end, rad * 0.7, rad * 0.35, o.bark, 4);
    k.spray(end, on, len * 0.34 + 0.05 * ry, 3, r() * TAU, o.twig, heart);
    /* the side branches: two from the limb's middle, one from nearer its end, to either side in turn */
    const across = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    for (let j = 0; j < 3; j++) {
      const f = [0.42, 0.62, 0.9][j]!, s = (i + j) % 2 ? 1 : -1, lower = f < 0.5, p0 = lower ? from : elbow, p1 = lower ? elbow : end, g = lower ? f / 0.5 : (f - 0.5) / 0.5;
      const b: V3 = [p0[0] + (p1[0] - p0[0]) * g, p0[1] + (p1[1] - p0[1]) * g, p0[2] + (p1[2] - p0[2]) * g];
      const d = (lower ? out : on).clone().addScaledVector(across, s * (0.75 + 0.4 * r())).add(new THREE.Vector3(0, o.bend * 0.5 + 0.35 * (r() - 0.4), 0)).normalize(), l = len * (0.36 - 0.07 * j) * (0.8 + 0.4 * r());
      const e: V3 = [b[0] + d.x * l, b[1] + d.y * l, b[2] + d.z * l];
      k.limb(b, e, rad * 0.42, rad * 0.2, o.bark, 3);
      k.spray([b[0] + d.x * l * 0.45, b[1] + d.y * l * 0.45, b[2] + d.z * l * 0.45], d, l * 0.95 + 0.03 * ry, 2, r() * TAU, o.twig, heart);
      if (o.hang && j === 1 + (i % 2)) k.withes(e, 0.9 + 0.3 * o.hang, o.hang * (0.75 + 0.5 * r()), r() * TAU, o.twig, heart, 0.45);
    }
    if (o.hang) k.withes(end, 1 + 0.3 * o.hang, o.hang * (0.8 + 0.5 * r()), r() * TAU, o.twig, heart, 0.5);
  }
}

/** a broadleaf: a trunk, limbs forking out from its top, clumps at their ends in leaf; bare, its limbs and twigs in the same outline */
function broadleaf(k: TreeKit, r: () => number, s: Season, o: {
  trunk: number; radius: number; bark: number; limbs: number; limbLen: number; rise: number; depth: number; spread: number; lift: number;
  sy: number; leaf: [number, number]; lean?: number;
  /** the crown: how high its middle stands, its half breadth and half height; how many clumps make it */
  crown: [number, number, number, number]; tile?: Tile;
}) {
  const lean = o.lean ?? 0.04;
  const top: V3 = [lean * o.trunk, o.trunk, 0];
  k.limb([0, 0, 0], top, o.radius, o.radius * 0.8, o.bark, 8);
  if (s === 'bare') {
    const [cy, rx, ry] = o.crown;
    bareTree(k, r, { from: top, radius: o.radius * 0.8, bark: o.bark, twig: o.bark, limbs: o.limbs * 3, first: o.trunk * 0.94, rise: o.rise * 0.8, bend: o.lift * 0.9, crown: [cy, rx, ry] });
    return;
  }
  const tips: V3[] = [];
  for (let i = 0; i < o.limbs; i++) {
    const a = (i / o.limbs) * TAU + r() * 0.8;
    k.branch(r, top, up(Math.cos(a), o.rise, Math.sin(a)), o.limbLen * 0.72, o.radius * 0.55, o.depth, o.bark, { spread: o.spread, up: o.lift }, tips);
  }
  const [summer, fall] = o.leaf;
  dome(k, r, o.crown, [lean * o.trunk * 1.5, 0], o.sy, summer, fall, o.tile);
}

/** a crown as clumps set over a rounded body — fuller below its middle, uneven, with gaps where the sky and the limbs show */
function dome(k: TreeKit, r: () => number, [cy, rx, ry, n]: [number, number, number, number], [x0, z0]: [number, number], sy: number, summer: number, fall: number, tile?: Tile) {
  const heart: V3 = [x0, cy - ry * 0.15, z0], size = 0.92 * Math.cbrt((rx * rx * ry) / n) * 1.12;
  for (let i = 0; i < n; i++) {
    const y = 0.96 - (1.72 * (i + 0.5)) / n, a = i * 2.39996 + r() * 0.7, q = Math.sqrt(1 - y * y), d = 0.6 + 0.2 * r();
    k.clump([x0 + Math.cos(a) * q * rx * d, cy + y * ry * (d + 0.06), z0 + Math.sin(a) * q * rx * d], size * (0.85 + 0.35 * r()), summer, fall, { sy, crown: heart, tile, heart: 0 });
  }
  /* leaves within, and one small dark middle for the whole crown: the light does not fall through, and no smooth ball shows */
  const m = Math.ceil(n * 0.45);
  for (let i = 0; i < m; i++) {
    const y = 0.8 - (1.6 * (i + 0.5)) / m, a = i * 2.39996 + 1, q = Math.sqrt(1 - y * y);
    k.clump([x0 + Math.cos(a) * q * rx * 0.36, cy + y * ry * 0.42, z0 + Math.sin(a) * q * rx * 0.36], size, summer, fall, { sy, crown: heart, tile, heart: 0, fill: 0.8 });
  }
  k.clump([x0, cy, z0], rx * 0.38, summer, fall, { sy: (ry / rx) * 0.95, crown: heart, heart: 1, jitter: 0.2, fill: 0.01, tile });
}

/** Each kind's tree, built once at its default height (its own seeded shape); the instances scale, turn and tint it. */
export function treeGeometry(tree: Tree, season: Season, month = 6): THREE.BufferGeometry {
  const H = TREE_HEIGHT[tree], k = new TreeKit(H), r = rng(seedOf('tree:' + tree));
  const [summer, fall] = LEAF[tree], s = EVERGREEN.has(tree) ? 'leaf' : season;
  switch (tree) {
    case 'oak':
      broadleaf(k, r, s, { trunk: 5.5, radius: 0.55, bark: 0x4e4236, limbs: 4, limbLen: 4.6, rise: 0.6, depth: 1, spread: 0.5, lift: 0.25, sy: 0.8, leaf: [summer, fall], crown: [11, 7.6, 6.6, 19] });
      break;
    case 'lime':
      broadleaf(k, r, s, { trunk: 5, radius: 0.45, bark: 0x4f4a42, limbs: 5, limbLen: 4.2, rise: 1.3, depth: 1, spread: 0.35, lift: 0.45, sy: 0.95, leaf: [summer, fall], crown: [11.6, 5.4, 8.2, 18] });
      break;
    case 'apple':
      broadleaf(k, r, s, { trunk: 1.3, radius: 0.18, bark: 0x5a4a3c, limbs: 4, limbLen: 1.6, rise: 0.8, depth: 1, spread: 0.6, lift: 0.15, sy: 0.8, leaf: [summer, fall], crown: [3.4, 2.7, 2, 12], lean: 0.12, tile: 'small' });
      if (s !== 'bare') {
        /* fruit from August to October */
        if (month >= 8 && month <= 10) for (let i = 0; i < 14; i++) {
          const a = r() * TAU, d = 1.2 + 1.4 * r();
          k.clump([Math.cos(a) * d, 2.4 + 1.6 * r(), Math.sin(a) * d], 0.07, 0xa8302a, 0xa8302a, { detail: 0, jitter: 0 });
        }
      }
      break;
    case 'olive': {
      /* a split, twisted grey trunk; a loose silvery crown */
      k.limb([0, 0, 0], [0.4, 1.6, 0.1], 0.32, 0.22, 0x6e6658, 7);
      k.limb([0, 0, 0], [-0.35, 1.5, -0.2], 0.28, 0.2, 0x6e6658, 7);
      const tips: V3[] = [];
      k.branch(r, [0.4, 1.6, 0.1], up(0.8, 1, 0.3), 1.6, 0.16, 1, 0x6e6658, { spread: 0.6, up: 0.2 }, tips);
      k.branch(r, [-0.35, 1.5, -0.2], up(-0.8, 1, -0.4), 1.6, 0.15, 1, 0x6e6658, { spread: 0.6, up: 0.2 }, tips);
      for (const t of tips) k.clump(t, 1.2 + 0.4 * r(), summer, fall, { sy: 0.7, crown: [0, 4, 0], jitter: 0.3, tile: 'small', fill: 1.6 });
      break;
    }
    case 'birch': {
      /* a white trunk with its black marks, darker at the foot; a light crown hanging on drooping twigs */
      const axis = (y: number): [number, number, number] => { const u = y / 13; return [0.16 * Math.sin(u * 2.6) + 0.05 * Math.sin(u * 7), 0.12 * Math.sin(u * 3.4 + 0.6) - 0.068, 0.205 * (1 - u) ** 0.75 + 0.045 + 0.13 * Math.exp(-y * 3.2)]; };
      /* the foot in dark furrowed bark that runs up into the white in tongues; above, white bark warmed and greyed by patches */
      k.bole(axis, [0, 0.15, 0.5, 0.95, 1.4, 1.9, 2.8, 4.2, 6.2, 9, 13], 11, (a, y) => {
        const edge = 1.05 + 0.4 * Math.sin(a * 2 + 0.7) + 0.25 * Math.sin(a * 5 + 2), n = wh(Math.round(a * 4), Math.round(y * 3));
        if (y < edge) return n > 0.6 ? 0x57504a : 0x3f3a36;
        if (y > 10.5) return 0xa89a8c;
        return n > 0.78 ? 0xc9c2b2 : n > 0.4 ? 0xe2ded2 : 0xd8d3c6;
      }, (a, y) => 1 + (y < 1.2 ? 0.1 * Math.sin(a * 3 + 1) * Math.exp(-y * 1.4) : 0) + 0.02 * Math.sin(a * 2 + y));
      for (let i = 0; i < 18; i++) { const y = 1.7 + 0.42 * i + 0.25 * r(); k.mark(axis, i * 2.39996 + r(), y, 0.5 + 1.1 * r(), 0.02 + 0.03 * r(), 0x2b2826); }
      /* the dark eyebrows where a bough once grew */
      for (let i = 0; i < 5; i++) k.mark(axis, i * 2.1 + r(), 2.2 + i * 1.2 + 0.5 * r(), 1.1, 0.13 + 0.07 * r(), 0x2e2a28);
      if (s === 'bare') {
        k.limb([0.15, 13, 0.05], [0.2, 15.2, 0.05], 0.08, 0.03, 0x8d7f76, 5);
        bareTree(k, r, { from: [0.13, 4.6, 0.04], radius: 0.13, bark: 0x62544d, twig: 0x6b5c55, limbs: 12, first: 5.2, rise: 1.25, bend: -0.55, crown: [10.4, 2.9, 5.6], leader: false, hang: 2 });
        break;
      }
      const tips: V3[] = [];
      for (let i = 0; i < 9; i++) {
        const a = i * 2.39996 + 0.5 * r(), y0 = 4.4 + i * 0.85, [x, z] = axis(y0);
        k.branch(r, [x, y0, z], up(Math.cos(a), 1.1, Math.sin(a)), 1.5 - i * 0.05, 0.065, 1, 0x6a4f48, { spread: 0.45, up: -0.05 }, tips);
      }
      /* an egg, broadest below its middle, open to the sky in places */
      dome(k, r, [10.3, 2.7, 5, 12], [0.1, 0], 1.15, summer, fall, 'small');
      for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.6 * r(), d = 1.7 + 0.7 * r(); k.clump([Math.cos(a) * d, 5.6 + 1.5 * r(), Math.sin(a) * d], 0.95 + 0.3 * r(), summer, fall, { sy: 1.1, crown: [0, 8, 0], tile: 'small', heart: 0, fill: 0.7 }); }
      /* the hanging ends of the twigs, the lowest a man can reach */
      for (let i = 0; i < 14; i++) { const a = i * 2.39996, d = 1.4 + 1.5 * r(), y = 5.6 + 5 * ((i * 0.618) % 1); k.strands([0.1 + Math.cos(a) * d, y, Math.sin(a) * d], 1.2, 2.4 + 1.2 * r(), a, summer, fall, [0.1, y - 0.5, 0], 0.5); }
      break;
    }
    case 'willow': {
      /* a short, thick, leaning trunk; a round crown and its weeping curtain */
      k.limb([0, 0, 0], [0.6, 3.2, 0], 0.5, 0.42, 0x5a5044, 8);
      if (s === 'bare') { bareTree(k, r, { from: [0.6, 3.2, 0], radius: 0.36, bark: 0x6b5a40, twig: 0x74684a, limbs: 13, first: 3.3, rise: 1.3, bend: -0.35, crown: [7.6, 4.6, 4.6], hang: 3.4 }); break; }
      const tips: V3[] = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + r() * 0.6;
        k.branch(r, [0.6, 3.2, 0], up(Math.cos(a), 1.4, Math.sin(a)), 3.4, 0.25, 1, 0x6b5a40, { spread: 0.45, up: 0.2 }, tips);
      }
      for (const t of tips) k.clump(t, 2.3 + 0.5 * r(), summer, fall, { sy: 0.8, crown: [0.6, 8.5, 0], tile: 'small' });
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU + r() * 0.3, d = 2.6 + r() * 2.2, top = 9.2 + r() - 0.25 * d;
        k.strands([0.6 + Math.cos(a) * d, top, Math.sin(a) * d], 2.5, 5.2 + 1.3 * r(), a + Math.PI / 2, summer, fall, [0.6, top - 1, 0], 0.9);
      }
      break;
    }
    case 'poplar': {
      /* columnar: a stack of narrow clumps close up the trunk */
      k.limb([0, 0, 0], [0, 22, 0], 0.4, 0.1, 0x5d574c, 7);
      if (s === 'bare') {
        bareTree(k, r, { from: [0, 3, 0], radius: 0.3, bark: 0x5d574c, twig: 0x6a6157, limbs: 24, first: 3.4, rise: 3.6, bend: 0.8, crown: [13, 1.7, 10.4], leader: false });
        break;
      }
      for (let i = 0; i < 8; i++) {
        const y = 4.5 + i * 2.55, w = 1.9 * Math.sin(Math.PI * (0.18 + 0.82 * (i + 0.5) / 8)) + 0.4, a = r() * TAU;
        k.clump([Math.cos(a) * 0.3, y, Math.sin(a) * 0.3], w, summer, fall, { sy: 1.6, crown: [0, 14, 0] });
      }
      break;
    }
    case 'pine': {
      /* the Scots pine: a tall bare trunk, grey below, foxy-red above; loose flattened tiers of needles at the top */
      k.limb([0, 0, 0], [0, 7, 0], 0.38, 0.3, 0x5d5046, 7);
      k.limb([0, 7, 0], [0.4, 19.5, 0.2], 0.3, 0.09, 0xa0623a, 7);
      const tips: V3[] = [];
      for (let i = 0; i < 6; i++) {
        const y = 11 + i * 1.5, a = i * 2.4 + r();
        k.branch(r, [0.04 * y, y, 0.02 * y], up(Math.cos(a), 0.35, Math.sin(a)), 2.6 - i * 0.25, 0.09, 0, 0x8a5a3a, { spread: 0, up: 0 }, tips);
      }
      for (const t of tips) k.clump(t, 2.3, summer, summer, { fill: 1.5, sy: 0.5, crown: [0.3, 16, 0.1], jitter: 0.3, tile: 'needles' });
      k.clump([0.4, 18.6, 0.2], 2.1, summer, summer, { fill: 1.3, sy: 0.75, crown: [0.3, 16, 0.1], tile: 'needles' });
      break;
    }
    case 'spruce': {
      k.limb([0, 0, 0], [0, 21.5, 0], 0.32, 0.05, 0x4a3d33, 6);
      for (let i = 0; i < 11; i++) {
        const f = i / 11, y = 0.9 + f * 18.4, rr = 3.5 * (1 - f) ** 0.9 + 0.5;
        k.tier(y, rr * (0.92 + 0.16 * r()), 4.2 - f * 1.6, i < 3 ? 0x25392a : summer, 12, i * 0.7);
      }
      k.tier(19.4, 0.5, 2.6, summer, 8);
      break;
    }
    case 'cypress':
      k.limb([0, 0, 0], [0, 1.2, 0], 0.2, 0.18, 0x5a4a3c, 6);
      k.spindle([[0, 0.7], [0.55, 1.1], [1.0, 3], [1.15, 6], [0.95, 9.5], [0.5, 12.6], [0, 14]], summer, summer, 10, 0.2);
      break;
    case 'stone-pine': {
      /* a tall, leaning, forked trunk under a flat umbrella */
      k.limb([0, 0, 0], [0.8, 6.5, 0], 0.36, 0.28, 0x7b5a45, 7);
      const tips: V3[] = [];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.4;
        k.branch(r, [0.8, 6.5, 0], up(Math.cos(a), 1.6, Math.sin(a)), 4.2, 0.2, 1, 0x7b5a45, { spread: 0.65, up: -0.05 }, tips);
      }
      for (const t of tips) k.clump([t[0], Math.max(t[1], 11.6), t[2]], 2.4 + 0.4 * r(), summer, summer, { sy: 0.38, crown: [0.8, 11, 0], tile: 'needles' });
      k.clump([0.8, 12.6, 0], 3, summer, summer, { sy: 0.32, crown: [0.8, 11, 0], tile: 'needles' });
      break;
    }
    case 'shrub': {
      if (s === 'bare') {
        for (let i = 0; i < 9; i++) { const a = r() * TAU, l = 0.6 + 0.6 * r(); const e: V3 = [Math.cos(a) * l * 0.7, 1.1 + 0.4 * r(), Math.sin(a) * l * 0.7]; k.limb([0, 0, 0], e, 0.025, 0.01, 0x5a4a3a, 4); k.spray([e[0] * 0.35, e[1] * 0.35, e[2] * 0.35], up(...e), 1.05, 2, a, 0x5e4f43, [0, 0.4, 0]); }
        break;
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + r(), d = i === 0 ? 0 : 0.55;
        k.clump([Math.cos(a) * d, 0.55 + 0.45 * r(), Math.sin(a) * d], 0.6 + 0.25 * r(), summer, fall, { sy: 0.85, crown: [0, 0.6, 0], tile: 'small' });
      }
      break;
    }
    case 'reed': {
      /* a clump of blades leaning out, some with a brown plume */
      const green = s === 'bare' ? fall : summer;
      for (let i = 0; i < 28; i++) {
        const a = r() * TAU, d = 0.35 * Math.sqrt(r()), h = 1.4 + 0.8 * r(), lean = 0.15 + 0.35 * r();
        const b: V3 = [Math.cos(a) * d, 0, Math.sin(a) * d];
        const t: V3 = [b[0] + Math.cos(a) * lean, h, b[2] + Math.sin(a) * lean];
        k.blade(b, t, 0.025, green, fall);
        if (i % 6 === 0) k.clump([t[0], t[1] + 0.1, t[2]], 0.045, 0x7a6248, 0x7a6248, { detail: 0, sy: 3.2, jitter: 0 });
      }
      break;
    }
  }
  /* each kind exactly its height: an instance's scale is then its height over the kind's */
  const g = k.geometry();
  g.computeBoundingBox();
  g.scale(H / g.boundingBox!.max.y, H / g.boundingBox!.max.y, H / g.boundingBox!.max.y);
  g.computeBoundingSphere();
  return g;
}

/** A tree where it stands: position, height, turn (radians), its scale across and up, and a hue offset (−1..1). */
export interface Placed { x: number; y: number; z: number; height: number; turn: number; spread: number; hue: number }

/** Where a grove's trees stand. Explicit `at` entries keep their place (and their height, if given); an `area` is filled by a
 *  best-candidate scatter (each tree the farthest of a few seeded candidates from those already set), so the trees are spaced as
 *  a wood is, not in a grid and not in clumps. Pure and deterministic: the same seed gives the same grove. */
export function placeGrove(g: Grove, seed: number): Placed[] {
  const H = g.height ?? TREE_HEIGHT[g.tree], out: Placed[] = [];
  const r = rng(g.area?.seed ?? seed);
  const traits = (fixed?: number) => {
    const s = fixed ? 1 : 0.82 + 0.3 * r();
    return { height: (fixed ?? H) * s, turn: r() * TAU, spread: 0.88 + 0.24 * r(), hue: r() * 2 - 1 };
  };
  const y = g.y ?? 0;
  for (const a of g.at ?? []) out.push({ x: a[0], y, z: a[1], ...traits(a[2] ?? undefined) });
  if (g.area) {
    const [minX, maxX, minZ, maxZ] = g.area.bounds, set: [number, number][] = [];
    for (let i = 0; i < g.area.count; i++) {
      let best: [number, number] = [minX, minZ], bestD = -1;
      for (let c = 0; c < 8; c++) {
        const x = minX + (maxX - minX) * r(), z = minZ + (maxZ - minZ) * r();
        let d = Infinity;
        for (const p of set) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2);
        if (d > bestD) { bestD = d; best = [x, z]; }
      }
      set.push(best);
      out.push({ x: best[0], y, z: best[1], ...traits() });
    }
  }
  return out;
}

export interface BuiltGroves {
  group: THREE.Group;
  /** draws (one a kind) and triangles, for the budget */
  draws: number;
  triangles: number;
  update(t: number): void;
  dispose(): void;
}

/** One instanced draw a kind of tree: the shape built once, the instances placed, turned, scaled and tinted; the wind sways the
 *  crowns in the vertex shader (a function of the clock and of the tree's place, so a gust travels through a wood); autumn turns
 *  the leaves tree by tree. */
/** a tree on a hill stands on the hill's own slope, whatever level its grove was given (one level for a whole hillside) */
const uphill = (parts: readonly FabricPart[]) => (p: Placed): Placed => {
  const hills = parts.filter((h) => h.kind === 'mound' && !h.turn && Math.min(h.size[0], h.size[2]) > 60);
  const on = Math.max(...hills.map((h) => moundAt(h, p.x, p.z) ?? -Infinity), -Infinity);
  if (on === -Infinity) return p;
  const level = parts.filter((b) => b.kind === 'box' && !b.turn && (b.material === 'grass' || b.material === 'earth') && Math.abs(p.x - b.at[0]) <= b.size[0] / 2 && Math.abs(p.z - b.at[2]) <= b.size[2] / 2).map((b) => b.at[1] + b.size[1]);
  return { ...p, y: Math.max(on, ...level) };
};
/** the trees on the banks of a stream that winds go with their bank, less and less up to forty metres from it */
const banked = (water: Water[], bends: ReadonlyMap<string, (along: number) => number>) => (p: Placed): Placed => {
  for (const w of water) {
    const bend = bends.get(w.id), [x0, x1, z0, z1] = w.bounds, flat = x1 - x0 > z1 - z0;
    if (!bend) continue;
    const d = Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1)), k = 1 - smooth(12, 40, d);
    if (k > 0) return flat ? { ...p, z: p.z + k * bend(p.x) } : { ...p, x: p.x + k * bend(p.z) };
  }
  return p;
};

export function buildGroves(groves: Grove[], seedScene: string, at: { date?: string; lat?: number; wind?: [number, number] } = {}, moved: (p: Placed) => Placed = (p) => p): BuiltGroves | null {
  if (!groves.length) return null;
  const { season, k: autumn, month } = seasonOf(at.date ?? '2000-06-21', at.lat ?? 50);
  const wind = at.wind ?? windOf(seedScene), base = seedOf(seedScene);
  const byKind = new Map<Tree, Placed[]>();
  groves.forEach((g, i) => {
    const list = byKind.get(g.tree) ?? [];
    list.push(...placeGrove(g, (base + Math.imul(i + 1, 0x9e3779b1)) >>> 0).map(moved));
    byKind.set(g.tree, list);
  });
  const group = new THREE.Group();
  group.name = 'Деревья';
  const sheet = leafSheet(), uT = { value: 0 }, uWind = { value: new THREE.Vector2(...wind) }, uLeaves = { value: sheet.map };
  /* the sun's shadow of a tree: cut by the same leaves */
  const shadow = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uLeaves });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 card; varying vec2 vCard;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCard = card;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${LEAF_CUT_GLSL}`).replace('#include <map_fragment>', 'leafCut(0.);');
  };
  shadow.customProgramCacheKey = () => 'room-tree-shadow';
  const meshes: THREE.InstancedMesh[] = [];
  let triangles = 0;
  for (const [tree, placed] of byKind) {
    if (!placed.length) continue;
    const geometry = treeGeometry(tree, season, month), H = TREE_HEIGHT[tree];
    const fallK = new Float32Array(placed.length);
    const [sway, flutter] = SWAY[tree];
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.25 });
    const own = { uSway: { value: sway }, uFlutter: { value: flutter } };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own, { uT, uWind, uLeaves });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 fall; attribute float sway; attribute float leaf; attribute float aFall; attribute vec2 card; varying vec2 vCard;
          uniform float uT, uSway, uFlutter; uniform vec2 uWind;
          varying vec3 vLeafP; varying float vLeaf;
          ${GUST_GLSL}`)
        .replace('#include <color_vertex>', `#include <color_vertex>
          vec3 fallC = fall;
          #ifdef USE_INSTANCING_COLOR
          fallC *= instanceColor.rgb;
          #endif
          vColor.rgb = mix(vColor.rgb, fallC, leaf * aFall);`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vLeafP = position; vLeaf = leaf; vCard = card;
          /* the wind, turned into the instance's own frame: a lean down the wind with the gust, a slower swing across it, the
             leaves' flutter; the gust reaches a tree later the farther downwind it stands */
          vec3 ip = instanceMatrix[3].xyz;
          float ph = fract(sin(dot(ip.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
          float tl = uT - dot(ip.xz, uWind) * .08;
          float g = gust(tl);
          mat3 iM = mat3(instanceMatrix); float s2 = dot(iM[0], iM[0]);
          vec3 wl = transpose(iM) * vec3(uWind.x, 0., uWind.y) / s2;
          vec3 sl = transpose(iM) * vec3(-uWind.y, 0., uWind.x) / s2;
          float bend = sway * uSway * g * (.55 + .45 * sin(tl * 1.3 + ph) + .15 * sin(tl * 2.9 + ph * 1.7));
          transformed += wl * bend + sl * sway * uSway * .25 * sin(tl * 1.1 + ph * 2.3);
          transformed.y -= sway * sway * uSway * g * .1;
          transformed += normal * leaf * uFlutter * (.6 + .4 * g) * sin(uT * 6.3 + dot(position, vec3(3.1, 1.7, 2.3)) + ph);`);
      /* the foliage as leaves, not a cut stone: clusters of light and shade inside the crown from a noise on the tree's own points
         (it moves with the tree), and the crown's edge broken into gaps where the eye grazes it, so no straight facet outlines it */
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vLeafP; varying float vLeaf;
          ${LEAF_CUT_GLSL}
          float lHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float lNoise(vec3 x) {
            vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
            return mix(mix(mix(lHash(i), lHash(i + vec3(1, 0, 0)), f.x), mix(lHash(i + vec3(0, 1, 0)), lHash(i + vec3(1, 1, 0)), f.x), f.y),
                       mix(mix(lHash(i + vec3(0, 0, 1)), lHash(i + vec3(1, 0, 1)), f.x), mix(lHash(i + vec3(0, 1, 1)), lHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
          }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          if (vLeaf > .5) {
            float ln = .62 * lNoise(vLeafP * 2.6) + .38 * lNoise(vLeafP * 7.3 + 11.);
            float side = abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition)));
            diffuseColor.rgb *= (.66 + .56 * ln) * leafCut(1.2 * smoothstep(.34, .08, side));
          }`)
        /* a leaf is lit as its crown is, whichever of its sides one sees */
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (vLeaf > .5) normal = normalize(vNormal);');
    };
    material.customProgramCacheKey = () => 'room-tree';
    const mesh = new THREE.InstancedMesh(geometry, material, placed.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    placed.forEach((p, i) => {
      const s = p.height / H;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.turn);
      m.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(s * p.spread, s, s * p.spread));
      mesh.setMatrixAt(i, m);
      c.setRGB(1 + 0.07 * p.hue, 1 + 0.03 * Math.sin(p.hue * 5), 1 - 0.06 * p.hue);
      mesh.setColorAt(i, c);
      /* autumn comes tree by tree: some still green in September, all turned by November */
      fallK[i] = season === 'autumn' ? Math.max(0, Math.min(1, autumn * (0.7 + 0.6 * (0.5 + 0.5 * p.hue)))) : 0;
    });
    geometry.setAttribute('aFall', new THREE.InstancedBufferAttribute(fallK, 1));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    if (mesh.boundingSphere) mesh.boundingSphere.radius += 2;
    mesh.castShadow = tree !== 'reed';
    mesh.customDepthMaterial = shadow;
    mesh.receiveShadow = true;
    mesh.name = 'Деревья: ' + tree;
    mesh.userData.soft = true;          // leaves neither shade the nooks of a scene nor take their shade (nooks.ts)
    group.add(mesh);
    meshes.push(mesh);
    triangles += (geometry.getAttribute('position').count / 3) * placed.length;
  }
  return {
    group, draws: meshes.length, triangles,
    update(t) { uT.value = t; },
    dispose() {
      group.removeFromParent();
      for (const m of meshes) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); }
      shadow.dispose(); sheet.drop();
    },
  };
}

/* ———— the outdoors gathered for the engine ———— */

export interface Outdoors {
  group: THREE.Group;
  /** the draws this adds by day (one a class), for the budget; a night sky takes up to three more, when the sun's shadows take none */
  draws: number;
  light(l: OutdoorLight): void;
  /** the clock and the eye; true while a frame is needed (something moves, or a surface has just arrived) */
  update(t: number, eye?: { x: number; y: number; z: number }, ahead?: Ahead): boolean;
  /** 2.20: the work of the scene's hall stops or goes on (RoomScene.halt) */
  halt(on: boolean): void;
  /** the roads' painted surfaces at a size (pixels a side) */
  paint(size: number): void;
  dispose(): void;
}

/** The stars and the moon of the scene's own date over its place, and the moon's light on the ground. The hour is read back from
 *  the sun's direction, which the engine gives with the light of the hour. */
function buildNight(data: RoomScene, cover: number) {
  const [, y = 1800, m = 6, d = 21] = (/^([+-]?\d+)-(\d\d)-(\d\d)/.exec(data.date) ?? []).map(Number), jdn = gregorianToJdn({ y, m, d }), phi = data.lat * D2R;
  const stars = buildStars({ glsl: `${CLOUDS_GLSL}\nuniform float uVeilT; float veiled(vec3 ray) { return clouds(ray, vec3(0., 1., 0.), uVeilT, ${cover.toFixed(2)}).x; }`, uniforms: { uVeilT: clock } }, 100.2, clock, 1);
  const moonlight = new THREE.DirectionalLight(0xa9bfe6, 0), sun = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  /* D-65: the moonlight always counts among the scene's lights, at no strength while the moon gives none: a light that comes and
     goes changes the number of lights every shader is made for, and every program of the scene was made again in one frame (the
     weaver's izba at Gorodnya, where the night comes with its own hour: 4–5.7 s without a graphics card) */
  stars.group.add(moonlight, moonlight.target);
  return {
    group: stars.group, stars,
    light(l: OutdoorLight): void {
      sun.copy(l.sun).applyAxisAngle(up, -(data.north ?? 0) * D2R);
      const hour = 12 + (Math.atan2(-sun.x, sun.y * Math.cos(phi) + sun.z * Math.sin(phi)) * 12) / Math.PI;
      stars.set(jdn, hour, data.lat, data.lng, l.sun.y, 1, data.north ?? 0);
      moonlight.position.copy(stars.moon).multiplyScalar(100); moonlight.intensity = stars.light > 0.02 ? 0.9 * stars.light : 0;
    },
    dispose(): void { moonlight.dispose(); stars.dispose(); },
  };
}

/** The water, the trees, the streets' things, the roads and the smoke of a scene, as one group; null when it has none. */
export function buildOutdoors(data: RoomScene, weather: DayWeather = weatherOf(data)): Outdoors | null {
  const { wind } = weather;
  const bends = bendsOf(data), water = buildWater(surfaced(data.water ?? [], data.fabric), wind, bends);
  const groves = buildGroves(data.groves ?? [], data.id, { date: data.date, lat: data.lat, wind }, ((bank, hill) => (p: Placed) => hill(bank(p)))(banked(data.water ?? [], bends), uphill(data.fabric?.parts ?? [])));
  const clutter = buildClutter(data.clutter ?? [], data.halt && data.spaces.find((s) => s.id === data.halt!.space)), throng = buildThrong(data);
  const roads = buildRoads(data.roads ?? [], weather.wet);
  const fires = buildOpenFires(data.clutter ?? [], clutter?.group ?? null);
  const smoke = buildSmoke(data.smoke ?? [], wind);
  const { season, k: turned } = seasonOf(data.date, data.lat);
  /* a gale lays the grass over, it does not press it flat */
  const force = Math.hypot(...wind), held = force > 1.3 ? 1.3 / force : 1;
  const turf = buildTurf(data, [wind[0] * held, wind[1] * held], season === 'leaf' ? 0 : season === 'bare' ? 1 : turned, GUST_GLSL);
  if (!water && !groves && !clutter && !throng && !roads && !smoke && !turf) return null;
  const night = buildNight(data, weather.cover);
  const group = new THREE.Group();
  group.name = 'Природа и улицы';
  if (water) group.add(water.mesh);
  if (groves) group.add(groves.group);
  if (clutter) group.add(clutter.group);
  if (throng) group.add(throng.group);
  if (roads) group.add(roads.mesh);
  if (fires) group.add(fires.group);
  if (smoke) group.add(smoke.points);
  if (turf) group.add(turf.mesh);
  group.add(night.group);
  const animated = !!(water || groves || smoke || turf || throng || clutter?.animated);
  return {
    group,
    draws: (water ? 1 : 0) + (groves?.draws ?? 0) + (clutter?.draws ?? 0) + (throng?.draws ?? 0) + (roads ? 1 : 0) + (fires?.draws ?? 0) + (smoke ? 1 : 0) + (turf ? 1 : 0),
    light(l) { roads?.sky(l.horizon); water?.light(l); clutter?.light(l); smoke?.light(l); fires?.light(l); night.light(l); water?.moon(night.stars.moon, night.stars.light); },
    update(t, eye, ahead) {
      throng?.update(t, eye, ahead); roads?.update(t); water?.update(t); groves?.update(t); clutter?.update(t, eye); smoke?.update(t); fires?.update(t); turf?.update(t);
      return animated || (roads?.fresh() ?? false);
    },
    halt(on) { clutter?.halt(on); },
    /* the size stands for the tier: the banks are mirrored from the middle one up */
    paint(size) { roads?.paint(size); water?.mirror(size >= 512, [turf?.mesh, smoke?.points].flatMap((o) => o ?? [])); },
    dispose() { water?.dispose(); groves?.dispose(); clutter?.dispose(); throng?.dispose(); roads?.dispose(); smoke?.dispose(); fires?.dispose(); turf?.dispose(); night.dispose(); group.removeFromParent(); },
  };
}
