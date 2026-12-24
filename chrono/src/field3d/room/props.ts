/* field3d/room/props.ts — the things of a scene that one can take up: built from primitives into one geometry each (vertex colour,
   one draw an item), in two or more states (a cold furnace and a lit one, a crucible on the bench and in the fire). Sizes in metres,
   the base of a thing at y = 0, its front towards −z. The shapes are drawn after the instruments of the time as museum catalogues
   show them; what a scene's data says of a thing (its caption, its source) is the scene's, not this file's. */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SCENE_SHAPES, SCENE_FEEL } from './shapes';

type V3 = [number, number, number];
const dist = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
/** the builder of a thing's geometry from primitives (exported for the scenes' own shapes, shapes/*.ts) */
export class Kit {
  /** R-19: while a thing is built for the far rows of a hall (`Kit.coarsely`), every part keeps its place, size and colour, but in fewer
   *  facets: a rounded block becomes a plain box of the same bounds, a round part has half its sides (four at least). The near shape is
   *  untouched; nothing of the thing is left out. */
  static coarse = false;
  /** build something in the coarse mode (a thing seen from the far rows of a hall: streets.ts, furniture.ts) */
  static coarsely<T>(build: () => T): T { const was = Kit.coarse; Kit.coarse = true; try { return build(); } finally { Kit.coarse = was; } }
  private static fewer(seg: number, least = 4): number { return Kit.coarse ? Math.max(least, Math.round(seg / 2)) : seg; }
  parts: THREE.BufferGeometry[] = [];
  private add(g: THREE.BufferGeometry, color: number, at: V3, turn: V3 = [0, 0, 0], glow = 0): this {
    if (Kit.coarse) {
      /* a part under 2.5 cm every way (a button, a pencil, a nail's head) is under a pixel from the far rows: left to the near shape */
      g.computeBoundingBox();
      const e = g.boundingBox!.getSize(new THREE.Vector3());
      if (Math.max(e.x, e.y, e.z) < 0.025) { g.dispose(); return this; }
    }
    if (Kit.coarse && g.type === 'RoundedBoxGeometry') {
      /* a rounded block (a cushion, an eased board) as a plain box over the same bounds, its swell included */
      g.computeBoundingBox();
      const b = g.boundingBox!, size = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3());
      g.dispose();
      g = new THREE.BoxGeometry(size.x, size.y, size.z).translate(mid.x, mid.y, mid.z);
    }
    let geo = g.index ? g.toNonIndexed() : g;
    geo.rotateX(turn[0]); geo.rotateY(turn[1]); geo.rotateZ(turn[2]);
    geo.translate(at[0], at[1], at[2]);
    const c = new THREE.Color(color), n = geo.getAttribute('position').count;
    const col = new Float32Array(n * 3), gl = new Float32Array(n).fill(glow);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('glow', new THREE.Float32BufferAttribute(gl, 1));
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'color', 'glow'].includes(k)) geo.deleteAttribute(k);
    this.parts.push(geo);
    return this;
  }
  box(w: number, h: number, d: number, color: number, at: V3, turn?: V3, glow = 0) { return this.add(new THREE.BoxGeometry(w, h, d), color, at, turn, glow); }
  cyl(r0: number, r1: number, h: number, color: number, at: V3, turn?: V3, seg = 18, glow = 0) { return this.add(new THREE.CylinderGeometry(r1, r0, h, Kit.fewer(seg), 1), color, at, turn, glow); }
  ball(r: number, color: number, at: V3, sy = 1, glow = 0) { return this.add(new THREE.SphereGeometry(r, Kit.fewer(18, 6), Kit.fewer(12, 4)).scale(1, sy, 1), color, at, undefined, glow); }
  ring(r: number, t: number, color: number, at: V3, turn?: V3) { return this.add(new THREE.TorusGeometry(r, t, Kit.fewer(8), Kit.fewer(24, 8)), color, at, turn); }
  /** a lathe profile: [radius, height] from the foot up */
  lathe(profile: [number, number][], color: number, at: V3, glow = 0, seg = 24) {
    return this.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), Kit.fewer(seg, 5)), color, at, undefined, glow);
  }
  /** any geometry made in place */
  put(g: THREE.BufferGeometry, color: number, at: V3, turn?: V3, glow = 0) { return this.add(g, color, at, turn, glow); }
  /** a geometry that has its colours point by point */
  painted(g: THREE.BufferGeometry) {
    const geo = g.index ? g.toNonIndexed() : g;
    geo.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count), 1));
    this.parts.push(geo); return this;
  }
  /** a torus or a part of one (a handle, a band, a rim), in the xy plane before its turn */
  arc(r: number, t: number, color: number, at: V3, turn?: V3, arc = Math.PI * 2, radial = 6, tubular = 24, glow = 0) {
    return this.add(new THREE.TorusGeometry(r, t, Kit.fewer(radial, 3), Kit.fewer(tubular, 6), arc), color, at, turn, glow);
  }
  /** a box with its edges eased: three boxes stacked crosswise, as a chamfer */
  bevel(w: number, h: number, d: number, e: number, color: number, at: V3, turn?: V3, glow = 0) {
    return this.box(w, h - 2 * e, d - 2 * e, color, at, turn, glow).box(w - 2 * e, h, d - 2 * e, color, at, turn, glow).box(w - 2 * e, h - 2 * e, d, color, at, turn, glow);
  }
  /** a flat mark lying face up (a line of text, a river on a map): two triangles */
  flat(w: number, d: number, color: number, at: V3, turn?: V3, glow = 0) {
    return this.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), color, at, turn, glow);
  }
  /** a geometry made along +y about its middle, set between two points */
  span(g: THREE.BufferGeometry, a: V3, b: V3, color: number, glow = 0) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
    return this.add(g, color, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], undefined, glow);
  }
  /** a square rod between two points */
  rod(a: V3, b: V3, w: number, color: number, glow = 0) { return this.span(new THREE.BoxGeometry(w, dist(a, b), w), a, b, color, glow); }
  /** a round rod between two points, r0 at a and r1 at b */
  stick(a: V3, b: V3, r0: number, r1: number, color: number, seg = 10, glow = 0) {
    return this.span(new THREE.CylinderGeometry(r1, r0, dist(a, b), Kit.fewer(seg), 1), a, b, color, glow);
  }
  /** a part built in its own frame, then turned and set in place */
  group(build: (k: Kit) => void, at: V3, turn: V3 = [0, 0, 0]): this {
    const sub = new Kit();
    build(sub);
    for (const g of sub.parts) { g.rotateX(turn[0]); g.rotateY(turn[1]); g.rotateZ(turn[2]); g.translate(at[0], at[1], at[2]); this.parts.push(g); }
    return this;
  }
  done(): THREE.BufferGeometry {
    const g = mergeGeometries(this.parts, false)!;
    this.parts.forEach((p) => p.dispose());
    g.computeBoundingSphere();
    return g;
  }
}

const BRICK = 0x8f4a33, IRON = 0x2c2a28, OAK = 0x6a4a2c, GLASS = 0xbcd3cf, COPPER = 0xa5633b, PAPER = 0xe8ddc3, INK = 0x2b2620;
const CLAY = 0xb08a66, BRASS = 0xb5934a, FIRE = 0xff8a3a;
/** lime mortar between the bricks, and the bricks of three burns with the soot of a fire's mouth */
const MORTAR = 0xb9ab92, BURNS = [0x8f4a33, 0x9c5639, 0x7a3d2a, 0x5e3a2c, 0x46302a];
/** a brick of the 1740s, ~26 × 6½ cm on its face, laid in 1 cm lime joints */
const BRICK_L = 0.26, BRICK_H = 0.065, JOINT = 0.011;
const burn = (a: number, b: number) => { const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };

/** the shade of a brick: one of three burns, or smoked over a mouth (`smoke` 1 at the mouth's head, 0 where the soot ends): the
 *  nearer the mouth, the more bricks smoked and the darker */
const shadeOf = (r: number, smoke: number) => (r < smoke * 0.45 ? 4 : r < smoke * 0.85 ? 3 : r < 0.5 ? 0 : r < 0.82 ? 1 : 2);

/** One face of brickwork in its own frame: the plane z = 0 facing +z, w wide and h high about the origin; each brick a quad standing
 *  2 mm proud of the joint behind it, sorted into its burn (or smoked, over a mouth: x0..x1 above y0 up to y1). The quads of one shade
 *  are one part of the kit, so a whole wall is five parts and one draw with the thing it belongs to. */
function brickFace(k: Kit, w: number, h: number, at: V3, turn: V3, seed: number, soot?: readonly [number, number, number, number]) {
  const shades: number[][] = [[], [], [], [], []], courses = Math.max(1, Math.round(h / (BRICK_H + JOINT))), ch = h / courses;
  for (let c = 0; c < courses; c++) {
    const y0 = -h / 2 + c * ch + JOINT / 2, y1 = y0 + ch - JOINT, step = BRICK_L + JOINT;
    for (let x = -w / 2 - (c % 2 ? step / 2 : 0); x < w / 2; x += step) {
      const x0 = Math.max(-w / 2, x + JOINT / 2), x1 = Math.min(w / 2, x + step - JOINT / 2);
      if (x1 - x0 < 0.03) continue;
      const mid = (x0 + x1) / 2, r = burn(seed + c, mid * 7);
      const edge = soot ? 1 - Math.abs(mid - (soot[0] + soot[1]) / 2) / ((soot[1] - soot[0]) / 2 + 0.06) : 0;
      const smoke = soot && edge > 0 && y0 > soot[2] && y0 < soot[3] ? Math.min(1, edge * 1.6) * (1 - (y0 - soot[2]) / (soot[3] - soot[2])) : 0;
      shades[shadeOf(r, smoke)]!.push(x0, y0, 0.002, x1, y0, 0.002, x1, y1, 0.002, x0, y0, 0.002, x1, y1, 0.002, x0, y1, 0.002);
    }
  }
  shades.forEach((v, i) => {
    if (!v.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(v.length / 3).fill([0, 0, 1]).flat(), 3));
    k.put(geo, BURNS[i]!, at, turn);
  });
}
/** the four standing faces of a box of brickwork; `soot` marks the front face (+z, the stoker's side, where the mouths are) over
 *  its mouth */
function brickBox(k: Kit, w: number, h: number, d: number, at: V3, seed: number, soot?: readonly [number, number, number, number]) {
  brickFace(k, w, h, [at[0], at[1], at[2] + d / 2], [0, 0, 0], seed, soot);
  brickFace(k, w, h, [at[0], at[1], at[2] - d / 2], [0, Math.PI, 0], seed + 3);
  brickFace(k, d, h, [at[0] + w / 2, at[1], at[2]], [0, Math.PI / 2, 0], seed + 5);
  brickFace(k, d, h, [at[0] - w / 2, at[1], at[2]], [0, -Math.PI / 2, 0], seed + 7);
}
/** a round tower of brick from its foot (r0) to its head (r1): each course a ring of flat bricks, every other course turned half a
 *  brick; the bricks over the mouth (towards `mouthAt`, an angle about y: +z is 0, −z is π) are sooted */
function brickRound(k: Kit, r0: number, r1: number, h: number, foot: V3, perCourse: number, mouthAt: number) {
  const shades: number[][] = [[], [], [], [], []], courses = Math.round(h / (BRICK_H + JOINT)), ch = h / courses, da = (Math.PI * 2) / perCourse;
  for (let c = 0; c < courses; c++) {
    const y0 = c * ch + JOINT / 2, y1 = y0 + ch - JOINT, ra = r0 + ((r1 - r0) * y0) / h + 0.003, rb = r0 + ((r1 - r0) * y1) / h + 0.003;
    const gap = JOINT / ra;
    for (let i = 0; i < perCourse; i++) {
      const a0 = i * da + (c % 2 ? da / 2 : 0) + gap / 2, a1 = a0 + da - gap, am = (a0 + a1) / 2;
      const off = Math.abs(Math.atan2(Math.sin(am - mouthAt), Math.cos(am - mouthAt)));
      const smoke = off < 0.55 && y0 > 0.4 && y0 < 1.0 ? Math.min(1, (0.55 - off) * 3) * (1 - (y0 - 0.4) / 0.6) : 0;
      const sh = shades[shadeOf(burn(c * 3.1, i * 1.7), smoke)]!;
      const P = (a: number, rr: number, y: number) => [Math.sin(a) * rr, y, Math.cos(a) * rr];
      sh.push(...P(a0, ra, y0), ...P(a1, ra, y0), ...P(a1, rb, y1), ...P(a0, ra, y0), ...P(a1, rb, y1), ...P(a0, rb, y1));
    }
  }
  shades.forEach((v, i) => {
    if (!v.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    k.put(geo, BURNS[i]!, foot);
  });
}
/** a furnace's mouth: a dark (or, lit, a glowing) opening in an iron frame, and if `door` an iron door swung open on its hinge */
function mouth(k: Kit, w: number, h: number, at: V3, turn: number, inside: number, glow: number, door = false) {
  k.group((m) => {
    m.box(w, h, 0.02, inside, [0, 0, 0.004], undefined, glow);
    m.box(w + 0.06, 0.03, 0.03, IRON, [0, h / 2 + 0.015, -0.006]).box(w + 0.06, 0.03, 0.03, IRON, [0, -h / 2 - 0.015, -0.006]);
    m.box(0.03, h + 0.06, 0.03, IRON, [-w / 2 - 0.015, 0, -0.006]).box(0.03, h + 0.06, 0.03, IRON, [w / 2 + 0.015, 0, -0.006]);
    if (door) {
      m.box(w + 0.02, h + 0.02, 0.015, IRON, [w / 2 + 0.03 + (w + 0.02) * 0.35, 0, -0.02 - (w + 0.02) * 0.36], [0, -0.85, 0]);
      m.put(new THREE.SphereGeometry(0.018, 6, 4), IRON, [w / 2 + 0.03 + (w + 0.02) * 0.62, 0, -0.06 - (w + 0.02) * 0.62]);
    }
  }, at, [0, turn, 0]);
}

/** smalt: the opaque coloured glass of Lomonosov's mosaics, in the hues his experiments sought (the palette is a reconstruction) */
const SMALT = [0x7b1f1f, 0xb5432a, 0xd09a2e, 0x3f6b3a, 0x2c4f7c, 0x5b3a6e, 0xc8b78f, 0x1f3a3a];

/* the stuff of the later rooms: stone and clay of Urartu and Rome, bronze as found (its patina) and as it shone, the furniture of a
   19th-century study */
const BASALT = 0x5a5651, CUT = 0x1b1a18, GOLD = 0xd4af37, TERRA = 0xa65f3d, BRONZE = 0xb08445, PATINA = 0x617a66, SILVER = 0xc2bdb2;
const MARBLE = 0xe9e4d9, LIMESTONE = 0xcfc5b2, WAX = 0x2a2119, BONE = 0xd9ccae, BLACK = 0x1b1a19, NICKEL = 0xb8b5ac, ENAMEL = 0xf1ede3;
const MAHOGANY = 0x5b2d1d, WALNUT = 0x6b4226, LEATHER = 0x6b3b22, CRIMSON = 0x8c2222, PAPYRUS = 0xd8c595, PARCHMENT = 0xe6d8b8;
const CARD = 0xf2eee3, STEEL = 0x8d9296, MERCURY = 0x9ea4a8, COBALT = 0x2c4f7c, WICK = 0x2b241d;

/** a fixed scatter in [0, 1): the same numbers on every build (no Math.random) */
function hash(n: number): number {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
/** a value along a polyline of [x, y] pairs sorted by x */
function interp(pts: readonly (readonly [number, number])[], x: number): number {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!, [x1, y1] = pts[i]!;
    if (x <= x1) return y0 + (y1 - y0) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0 || 1)));
  }
  return pts[pts.length - 1]![1];
}
/** n things round a vertical axis at radius r and height y, each built in its own frame: x along the round, z outwards */
function around(k: Kit, n: number, r: number, y: number, build: (sub: Kit, i: number) => void, phase = 0) {
  for (let i = 0; i < n; i++) {
    const f = phase + (i / n) * Math.PI * 2;
    k.group((sub) => build(sub, i), [r * Math.cos(f), y, r * Math.sin(f)], [0, Math.PI / 2 - f, 0]);
  }
}
/** a flat strip from a to b on a level plane at height y (a road, a river, a fold of cloth seen from above) */
function strip(k: Kit, a: [number, number], b: [number, number], w: number, y: number, color: number) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  k.flat(Math.hypot(dx, dz) + w * 0.5, w, color, [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [0, Math.atan2(-dz, dx), 0]);
}
/** rows of cuneiform in a face's own frame: u runs with the writing, v up; each wedge given by its head, direction and length. The
 *  signs are the common groups of wedges (a horizontal, a vertical, the Winkelhaken, pairs), a pattern of the script, not a text. */
function cuneiform(rows: number, width: number, rowH: number, seed: number, put: (u: number, v: number, ang: number, len: number) => void) {
  const L = rowH * 0.5, gap = L * 0.35, D = -Math.PI / 2;
  for (let r = 0; r < rows; r++) {
    const v = -r * rowH;
    for (let n = 0, u = 0; u < width - L * 1.2; n++) {
      const kind = Math.floor(hash(seed + r * 131 + n * 17) * 6);
      if (kind === 0) { put(u, v, 0, L); u += L; }
      else if (kind === 1) { put(u, v + L / 2, D, L); u += L * 0.3; }
      else if (kind === 2) { put(u, v, 0, L * 0.8); put(u + L * 0.85, v + L / 2, D, L); u += L * 1.15; }
      else if (kind === 3) { put(u, v + L / 2, D, L); put(u + L * 0.35, v + L / 2, D, L); u += L * 0.65; }
      else if (kind === 4) { put(u, v + L * 0.3, -Math.PI / 4, L * 0.6); u += L * 0.5; }
      else { put(u, v + L * 0.28, 0, L * 0.7); put(u, v - L * 0.28, 0, L * 0.7); u += L * 0.7; }
      u += gap;
    }
  }
}
/** the land of a terrestrial globe as blocks of latitude and longitude, in the tints of an engraved globe's colouring:
 *  [south, north, west, east, colour] in degrees */
const LAND: [number, number, number, number, number][] = [
  [36, 70, -10, 40, 0xd9b38c], [55, 71, 5, 30, 0xd9b38c],
  [5, 35, -17, 34, 0xd8c27a], [-35, 5, 10, 42, 0xd8c27a], [-25, -12, 43, 50, 0xd8c27a],
  [12, 30, 36, 58, 0xc98f7a], [35, 75, 40, 140, 0xc98f7a], [8, 35, 68, 122, 0xc98f7a], [-8, 6, 96, 140, 0xc98f7a],
  [-38, -12, 114, 153, 0xb7c48a],
  [30, 70, -165, -55, 0xa9c08f], [15, 30, -115, -80, 0xa9c08f], [60, 82, -55, -20, 0xe8e3d6],
  [-55, 10, -80, -35, 0xd6a77a], [-90, -68, -180, 180, 0xece8de],
];

export type Shape = (state: number) => THREE.BufferGeometry;

export const SHAPES: Record<string, Shape> = {
  /** a reverberatory furnace of brick, an iron door, a hood over it; lit: the mouth glows and the door stands open */
  furnace: (s) => {
    const k = new Kit();
    k.box(1.6, 1.1, 1.2, BRICK, [0, 0.55, 0]).box(1.3, 0.25, 1.0, BRICK, [0, 1.22, 0]);
    k.cyl(0.22, 0.18, 1.6, BRICK, [0.45, 2.1, 0.3]);
    k.box(0.5, 0.36, 0.04, s ? FIRE : IRON, [0, 0.62, -0.62], undefined, s ? 1 : 0);
    if (s) k.box(0.48, 0.34, 0.03, IRON, [-0.36, 0.62, -0.78], [0, -1.1, 0]);
    k.box(1.7, 0.06, 1.3, 0x5a5550, [0, 0.03, 0]);
    return k.done();
  },
  /** a clay crucible with its tongs; state 1: in the fire, glowing at its rim */
  crucible: (s) => {
    const k = new Kit();
    k.lathe([[0.001, 0], [0.05, 0.005], [0.07, 0.06], [0.08, 0.13], [0.09, 0.15], [0.084, 0.152], [0.072, 0.02], [0.001, 0.02]], s ? 0xd2642e : CLAY, [0, 0, 0], s ? 0.8 : 0);
    k.box(0.02, 0.02, 0.55, IRON, [0.12, 0.08, 0.2], [0.15, 0.2, 0]).box(0.02, 0.02, 0.55, IRON, [0.16, 0.08, 0.2], [0.15, 0.32, 0]);
    return k.done();
  },
  /** a glass retort on a ring stand, its neck running down to a receiver */
  retort: () => {
    const k = new Kit();
    k.ball(0.11, GLASS, [0, 0.42, 0]).cyl(0.035, 0.015, 0.5, GLASS, [0.24, 0.42, 0], [0, 0, -1.15]);
    k.ball(0.08, GLASS, [0.5, 0.22, 0]);
    k.cyl(0.012, 0.012, 0.42, IRON, [-0.02, 0.21, 0]).ring(0.1, 0.008, IRON, [0, 0.33, 0], [Math.PI / 2, 0, 0]);
    k.box(0.25, 0.02, 0.2, OAK, [0, 0.01, 0]);
    return k.done();
  },
  /** flasks and a phial on a shelf board */
  flasks: () => {
    const k = new Kit();
    k.box(0.7, 0.03, 0.22, OAK, [0, 0, 0]);
    k.lathe([[0.001, 0], [0.07, 0.01], [0.08, 0.06], [0.03, 0.16], [0.022, 0.24], [0.025, 0.25]], GLASS, [-0.2, 0.015, 0]);
    k.lathe([[0.001, 0], [0.05, 0.01], [0.055, 0.12], [0.02, 0.18], [0.018, 0.22]], 0x9eb8a8, [0.02, 0.015, 0]);
    k.lathe([[0.001, 0], [0.035, 0.005], [0.035, 0.14], [0.015, 0.17]], 0x6d7f5e, [0.2, 0.015, 0]);
    return k.done();
  },
  /** an assay balance: a beam on a brass pillar, two pans, under a glazed case */
  balance: (s) => {
    const k = new Kit(), tilt = s ? 0.08 : 0;
    k.box(0.5, 0.03, 0.24, OAK, [0, 0.015, 0]).cyl(0.012, 0.012, 0.34, BRASS, [0, 0.2, 0]);
    k.box(0.42, 0.008, 0.01, BRASS, [0, 0.37, 0], [0, 0, tilt]);
    for (const side of [-1, 1]) {
      const y = 0.37 - side * tilt * 0.21;
      k.cyl(0.002, 0.002, 0.18, BRASS, [side * 0.2, y - 0.09, 0]).cyl(0.06, 0.06, 0.008, BRASS, [side * 0.2, y - 0.185, 0]);
    }
    /* the glazed case as its oak frame: the panes are left clear so the beam and pans show through */
    for (const x of [-0.255, 0.255]) for (const z of [-0.125, 0.125]) k.box(0.012, 0.42, 0.012, OAK, [x, 0.24, z]);
    for (const z of [-0.125, 0.125]) k.box(0.52, 0.012, 0.012, OAK, [0, 0.45, z]);
    for (const x of [-0.255, 0.255]) k.box(0.012, 0.012, 0.26, OAK, [x, 0.45, 0]);
    return k.done();
  },
  /** a tray of smalt: tesserae of coloured glass; state 1: laid out in a row of hues, as for a mosaic's cartoon */
  smalt: (s) => {
    const k = new Kit();
    k.box(0.5, 0.03, 0.34, OAK, [0, 0.015, 0]);
    for (let i = 0; i < 40; i++) {
      const hue = SMALT[s ? Math.floor(i / 5) : (i * 7) % SMALT.length]!;
      const x = s ? -0.2 + (i % 5) * 0.025 + Math.floor(i / 5) * 0.055 - 0.15 : -0.21 + ((i * 37) % 41) / 41 * 0.42;
      const z = s ? -0.1 + (i % 5) * 0.045 : -0.14 + ((i * 53) % 29) / 29 * 0.28;
      k.box(0.018, 0.012, 0.018, hue, [x + (s ? 0.08 : 0), 0.037, z], [0, (i * 0.7) % 1.2, 0]);
    }
    return k.done();
  },
  /** a laboratory journal open on the desk, a quill in the inkwell */
  manuscript: (s) => {
    const k = new Kit();
    k.box(0.42, 0.02, 0.3, 0x4a2f22, [0, 0.01, 0]);
    k.box(0.2, 0.012, 0.28, PAPER, [-0.105, 0.026, 0], [0, 0, 0.04]).box(0.2, 0.012, 0.28, PAPER, [0.105, 0.026, 0], [0, 0, -0.04]);
    for (let i = 0; i < 9; i++) k.box(0.15, 0.001, 0.004, INK, [-0.105, 0.034, -0.1 + i * 0.024]);
    if (s) for (let i = 0; i < 6; i++) k.box(0.13, 0.001, 0.004, INK, [0.105, 0.034, -0.1 + i * 0.024]);
    k.cyl(0.025, 0.03, 0.05, INK, [0.28, 0.025, -0.05]).cyl(0.003, 0.001, 0.3, 0xe6e0d2, [0.29, 0.17, -0.02], [0.3, 0, 0.35]);
    return k.done();
  },
  /** a mercury thermometer on its board */
  thermometer: () => {
    const k = new Kit();
    k.box(0.06, 0.5, 0.015, OAK, [0, 0.25, 0]).cyl(0.004, 0.004, 0.42, GLASS, [0, 0.27, -0.01]).ball(0.009, 0x9aa2a8, [0, 0.055, -0.01]);
    for (let i = 0; i < 12; i++) k.box(0.02, 0.002, 0.002, INK, [0.015, 0.08 + i * 0.033, -0.009]);
    return k.done();
  },
  /** a bronze mortar and pestle */
  mortar: () => {
    const k = new Kit();
    k.lathe([[0.001, 0], [0.11, 0], [0.12, 0.05], [0.1, 0.15], [0.12, 0.16], [0.09, 0.16], [0.06, 0.04], [0.001, 0.04]], COPPER, [0, 0, 0]);
    k.cyl(0.02, 0.028, 0.3, COPPER, [0.04, 0.2, 0], [0, 0, 0.4]);
    return k.done();
  },
  /** a pair of bellows hung by the furnace */
  bellows: (s) => {
    const k = new Kit(), open = s ? 0.12 : 0.04;
    k.box(0.32, 0.02, 0.5, OAK, [0, 0, 0]).box(0.32, 0.02, 0.5, OAK, [0, open, 0], [open * 1.4, 0, 0]);
    k.box(0.3, open, 0.46, 0x4a3426, [0, open / 2, 0]).cyl(0.02, 0.01, 0.25, BRASS, [0, 0.02, -0.36], [Math.PI / 2, 0, 0]);
    return k.done();
  },
  /** a burning-glass in its frame: the sun as a furnace */
  lens: () => {
    const k = new Kit();
    k.cyl(0.18, 0.18, 0.02, GLASS, [0, 0.55, 0], [Math.PI / 2, 0, 0]).ring(0.18, 0.012, BRASS, [0, 0.55, 0]);
    k.box(0.03, 0.4, 0.03, OAK, [0, 0.2, 0.02]).box(0.3, 0.03, 0.2, OAK, [0, 0.015, 0]);
    return k.done();
  },
  /** the hearth in the hall's middle: a brick platform and on it the small furnaces of the 1745 plan (athanor, distilling furnace,
   *  wind furnace, the sand and water baths), laid brick by brick: courses in running bond with their lime joints, the bricks in three
   *  burns, soot over the mouths, iron doors, bands and grates; lit: the coal bed and the furnaces' mouths glow. 4.27 × 3.2 m: two
   *  sazhens by one and a half (the 1745 project) */
  hearth: (s) => {
    const k = new Kit(), g = s ? 1 : 0, MOUTH = s ? FIRE : 0x16110e;
    /* the platform: a core of lime under its brick skin, a rowlock course framing the coal bed */
    k.box(4.25, 0.85, 3.18, MORTAR, [0, 0.425, 0]);
    brickBox(k, 4.27, 0.85, 3.2, [0, 0.425, 0], 1);
    for (const [w, d, x, z] of [[4.27, 0.19, 0, -1.505], [4.27, 0.19, 0, 1.505], [0.19, 2.82, -2.04, 0], [0.19, 2.82, 2.04, 0]] as const) k.box(w, 0.06, d, BRICK, [x, 0.88, z]);
    k.box(3.88, 0.04, 2.8, s ? 0x5a1e0c : 0x2a2522, [0, 0.87, 0], undefined, s ? 0.3 : 0);
    /* the ash-pit openings in the platform's face, with their iron frames */
    for (const x of [-1.3, 0.2, 1.4]) mouth(k, 0.34, 0.2, [x, 0.22, 1.6], Math.PI, MOUTH, g * 0.6);

    /* the athanor: a round tower furnace that keeps an even heat for days; iron bands hold its brick; its mouth and an iron lid */
    brickRound(k, 0.42, 0.36, 1.5, [-1.3, 0.9, -0.7], 11, 0);
    k.cyl(0.4, 0.34, 1.48, MORTAR, [-1.3, 1.64, -0.7]);
    for (const y of [1.08, 1.62, 2.2]) { const r = 0.42 - (0.06 * (y - 0.9)) / 1.5 + 0.012; k.arc(r, 0.012, IRON, [-1.3, y, -0.7], [Math.PI / 2, 0, 0], undefined, 4, 32); }
    k.cyl(0.33, 0.3, 0.06, IRON, [-1.3, 2.43, -0.7]).put(new THREE.SphereGeometry(0.035, 8, 6), IRON, [-1.3, 2.48, -0.7]);
    mouth(k, 0.26, 0.24, [-1.3, 1.17, -0.27], Math.PI, MOUTH, g, true);

    /* the distilling furnace: its iron top plate, a clay retort on it, the retort's neck running down into a glass receiver */
    k.box(0.88, 0.68, 0.78, MORTAR, [0.2, 1.22, -0.8]);
    brickBox(k, 0.9, 0.7, 0.8, [0.2, 1.22, -0.8], 2, [-0.17, 0.17, -0.07, 0.35]);
    k.box(0.94, 0.03, 0.84, IRON, [0.2, 1.585, -0.8]);
    k.ball(0.16, CLAY, [0.12, 1.74, -0.82], 0.85).stick([0.25, 1.78, -0.82], [0.8, 1.4, -0.86], 0.035, 0.016, CLAY, 8);
    k.ball(0.1, GLASS, [0.84, 1.25, -0.86], 1.1).cyl(0.03, 0.03, 0.08, GLASS, [0.84, 1.37, -0.86], undefined, 8);
    k.box(0.3, 0.27, 0.3, BRICK, [0.84, 1.005, -0.86]);
    mouth(k, 0.3, 0.22, [0.2, 1.05, -0.39], Math.PI, MOUTH, g, true);

    /* the wind furnace («самодув»), drawn by the air from below; an iron ring on its throat */
    k.box(0.68, 0.88, 0.68, MORTAR, [1.4, 1.32, 0.6]);
    brickBox(k, 0.7, 0.9, 0.7, [1.4, 1.32, 0.6], 3, [-0.15, 0.15, -0.1, 0.45]);
    k.arc(0.2, 0.025, IRON, [1.4, 1.79, 0.6], [Math.PI / 2, 0, 0], undefined, 4, 24).cyl(0.18, 0.18, 0.02, s ? FIRE : 0x1c1612, [1.4, 1.775, 0.6], undefined, 16, g);
    mouth(k, 0.26, 0.24, [1.4, 1.1, 0.96], Math.PI, MOUTH, g, true);

    /* the sand bath and the water bath: iron and copper pans on brick */
    k.box(0.8, 0.12, 0.6, IRON, [-0.5, 0.93, 0.8]).box(0.76, 0.03, 0.56, 0xc9b48a, [-0.5, 0.995, 0.8]);
    k.box(0.6, 0.18, 0.5, COPPER, [0.6, 0.96, 0.9]).box(0.56, 0.01, 0.46, 0x6f8a86, [0.6, 1.04, 0.9]);
    /* the fire-irons leaning on the platform: a poker and a pair of tongs */
    k.stick([-1.95, 0.02, 1.74], [-1.86, 0.95, 1.61], 0.012, 0.01, IRON, 6).arc(0.03, 0.008, IRON, [-1.86, 0.98, 1.61], undefined, undefined, 4, 12);
    k.stick([-1.72, 0.02, 1.73], [-1.66, 0.92, 1.61], 0.01, 0.01, IRON, 6).stick([-1.6, 0.02, 1.73], [-1.66, 0.92, 1.61], 0.01, 0.01, IRON, 6);
    if (s) for (let i = 0; i < 14; i++) k.put(new THREE.SphereGeometry(0.06 + (i % 3) * 0.02, 7, 5).scale(1, 0.5, 1), FIRE, [-1.6 + ((i * 37) % 30) / 10, 0.9, -0.6 + ((i * 53) % 13) / 10], undefined, 1);
    return k.done();
  },
  /** a pine table with drawers, ten quarters by five (1.78 × 0.89 m: the order of 15 October 1748) */
  table: () => {
    const k = new Kit(), PINE = 0xb08a5a;
    k.box(1.78, 0.05, 0.89, PINE, [0, 0.76, 0]).box(1.6, 0.14, 0.8, PINE, [0, 0.66, 0]);
    for (let i = -1; i <= 1; i += 2) k.box(0.4, 0.1, 0.01, 0x8a6a42, [i * 0.45, 0.66, -0.405]);
    for (const [x, z] of [[-0.83, -0.38], [0.83, -0.38], [-0.83, 0.38], [0.83, 0.38]] as const) k.box(0.07, 0.6, 0.07, PINE, [x, 0.3, z]);
    return k.done();
  },
  /** a painter's easel with a stretched canvas at a landscape's proportion; state 1: the view drawn in on it (lines of the skyline) */
  easel: (s) => {
    const k = new Kit(), W = 1.3, H = 0.83;
    for (const x of [-0.42, 0.42]) k.box(0.04, 1.75, 0.04, OAK, [x, 0.87, 0.06], [-0.12, 0, 0]);
    k.box(0.04, 1.6, 0.04, OAK, [0, 0.8, 0.45], [0.35, 0, 0]);
    k.box(0.95, 0.04, 0.07, OAK, [0, 0.82, 0.0]);
    k.box(W + 0.06, H + 0.06, 0.03, 0x6a5034, [0, 1.28, -0.01], [-0.12, 0, 0]);
    k.box(W, H, 0.02, PAPER, [0, 1.28, -0.03], [-0.12, 0, 0]);
    if (s) {
      /* the horizon, the spire, a dome: lines in sepia on the canvas */
      k.box(W * 0.92, 0.006, 0.004, INK, [0, 1.16, -0.05], [-0.12, 0, 0]);
      k.box(0.008, 0.34, 0.004, INK, [0.2, 1.33, -0.07], [-0.12, 0, 0]);
      k.ball(0.06, INK, [-0.3, 1.22, -0.05], 0.7);
      for (let i = 0; i < 7; i++) k.box(0.05 + (i % 3) * 0.02, 0.03 + (i % 2) * 0.02, 0.004, 0x8a6a48, [-0.55 + i * 0.17, 1.18, -0.05], [-0.12, 0, 0]);
    }
    return k.done();
  },
  /** a brass post horn on its cord: the courier's signal */
  posthorn: () => {
    const k = new Kit();
    k.ring(0.11, 0.012, BRASS, [0, 0.12, 0], [Math.PI / 2, 0, 0]).ring(0.075, 0.01, BRASS, [0, 0.12, 0], [Math.PI / 2, 0, 0]);
    k.cyl(0.012, 0.055, 0.12, BRASS, [0.16, 0.12, 0], [0, 0, Math.PI / 2]);
    k.cyl(0.006, 0.006, 0.08, BRASS, [-0.14, 0.12, 0], [0, 0, Math.PI / 2]);
    k.box(0.3, 0.02, 0.2, 0x3a2a20, [0, 0.01, 0]);
    return k.done();
  },
  /** a gold snuffbox enamelled on its lid, and a ring beside it */
  snuffbox: (s) => {
    const k = new Kit(), GOLD = 0xc9a04a;
    k.box(0.08, 0.025, 0.055, GOLD, [0, 0.0125, 0]);
    k.box(0.07, 0.004, 0.045, 0x2c4f7c, [0, s ? 0.05 : 0.027, s ? -0.02 : 0], s ? [-1.1, 0, 0] : undefined);
    k.ring(0.011, 0.003, GOLD, [0.08, 0.004, 0.01], [Math.PI / 2, 0, 0]).ball(0.005, 0xe8f1f6, [0.08, 0.009, 0.0]);
    k.box(0.25, 0.015, 0.16, 0x6a1e22, [0.02, -0.0075, 0]);
    return k.done();
  },
  /** a bitter-orange tree in a painted tub, clipped to a ball */
  orangetree: () => {
    const k = new Kit();
    k.box(0.7, 0.62, 0.7, 0x3d5a4a, [0, 0.31, 0]).box(0.78, 0.06, 0.78, 0xb8a77a, [0, 0.65, 0]);
    k.cyl(0.05, 0.06, 0.9, 0x5a4330, [0, 1.1, 0]);
    k.ball(0.62, 0x2e4a26, [0, 1.95, 0], 0.92);
    for (let i = 0; i < 18; i++) {
      const a = i * 2.39996, r = 0.52 + (i % 3) * 0.04, y = 1.7 + ((i * 7) % 9) / 16;
      k.ball(0.05, 0xd98a2a, [Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    return k.done();
  },
  /** a desk with a slanted top: the scholar's place by the window */
  desk: () => {
    const k = new Kit();
    k.box(1.2, 0.05, 0.7, OAK, [0, 0.76, 0], [-0.08, 0, 0]);
    for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]] as const) k.box(0.06, 0.74, 0.06, OAK, [x, 0.37, z]);
    return k.done();
  },
  /** an inscribed block of basalt, as the Urartian kings' building inscriptions were cut: rows of wedges between ruled lines on its
   *  face; state 1: the wedges read out, gilt */
  slab: (s) => {
    const k = new Kit(), c = s ? GOLD : CUT, g = s ? 1 : 0, r = 0.0042;
    k.bevel(0.8, 0.45, 0.25, 0.014, BASALT, [0, 0.225, 0]);
    for (let i = 0; i <= 9; i++) k.box(0.74, 0.0018, 0.002, CUT, [0, 0.429 - i * 0.042, -0.1255]);
    cuneiform(9, 0.71, 0.042, 11, (u, v, ang, len) => {
      const dx = -Math.cos(ang), dy = Math.sin(ang);
      k.cyl(r, 0, len, c, [0.355 - u + (dx * len) / 2, 0.408 + v + (dy * len) / 2, -0.1254 + r / 2], [0, 0, Math.PI / 2 - ang], 3, g);
    });
    return k.done();
  },
  /** a clay tablet, its face pillowed, six rows of wedges on it; state 1: the wedges read out, gilt */
  tablet: (s) => {
    const k = new Kit(), c = s ? GOLD : 0x5e3f28, g = s ? 1 : 0, r = 0.0011, top = 0.0265;
    k.bevel(0.12, 0.025, 0.08, 0.005, CLAY, [0, 0.0125, 0]).box(0.108, 0.003, 0.068, CLAY, [0, 0.025, 0]);
    for (let i = 0; i < 5; i++) k.box(0.104, 0.0006, 0.0005, 0x6e4c30, [0, top, 0.0233 - i * 0.0115]);
    cuneiform(6, 0.1, 0.0115, 29, (u, v, ang, len) => {
      const dx = -Math.cos(ang), dz = Math.sin(ang);
      k.cyl(r, 0, len, c, [0.05 - u + (dx * len) / 2, top + 0.0002 - r / 2, 0.029 + v + (dz * len) / 2], [Math.PI / 2, Math.atan2(-Math.cos(ang), Math.sin(ang)), 0], 3, g);
    });
    return k.done();
  },
  /** a great storage jar of the Urartian cellars (Karmir Blur, Teishebaini): a lathe body bound with rope-pattern bands; state 1:
   *  its lid lifted off and laid on the ground beside it */
  pithos: (s) => {
    const k = new Kit(), dark = 0x8a4c30;
    k.lathe([[0.001, 0], [0.17, 0], [0.2, 0.04], [0.3, 0.2], [0.42, 0.45], [0.49, 0.7], [0.5, 0.82], [0.47, 0.98], [0.4, 1.13], [0.3, 1.24], [0.25, 1.29],
      [0.27, 1.32], [0.31, 1.34], [0.32, 1.37], [0.3, 1.39], [0.25, 1.385], [0.225, 1.34], [0.21, 1.2], [0.38, 0.95], [0.42, 0.6], [0.001, 0.12]], TERRA, [0, 0, 0], 0, 32);
    for (const [y, r] of [[0.45, 0.42], [0.7, 0.49], [0.98, 0.47], [1.13, 0.4]] as const) {
      k.arc(r + 0.004, 0.014, TERRA, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 6, 36);
      around(k, 24, r + 0.004, y, (n) => { n.box(0.007, 0.03, 0.008, dark, [0, 0, 0.012], [0, 0, 0.6]); });
    }
    k.lathe([[0.001, 0], [0.335, 0], [0.335, 0.025], [0.25, 0.045], [0.06, 0.06], [0.05, 0.1], [0.07, 0.12], [0.001, 0.125]], TERRA, s ? [0.88, 0, 0.12] : [0, 1.383, 0], 0, 32);
    return k.done();
  },
  /** an Urartian bronze helmet: a tall cone with a ridge up its front, volutes over the brow, a figured band about the rim and the line
   *  of the cheek cut on each side. As found: green with patina; state 1: as it shone when new */
  helmet: (s) => {
    const k = new Kit(), B = s ? BRONZE : PATINA, L = s ? 0x6e4f26 : 0x3f4f42;
    const out: [number, number][] = [[0.112, 0], [0.115, 0.004], [0.115, 0.014], [0.11, 0.05], [0.102, 0.1], [0.088, 0.155], [0.068, 0.21], [0.044, 0.26], [0.022, 0.295], [0.008, 0.315], [0.002, 0.322]];
    const rOf = (y: number) => interp(out.map(([r, h]) => [h, r] as [number, number]), y);
    k.lathe([...out, [0.001, 0.31], [0.04, 0.255], [0.085, 0.15], [0.105, 0.05], [0.109, 0.004], [0.112, 0]], B, [0, 0, 0], 0, 32);
    /* the frontal ridge, following the cone */
    for (let i = 3; i < out.length - 1; i++) {
      const [r0, y0] = out[i]!, [r1, y1] = out[i + 1]!;
      k.rod([0, y0, -r0 - 0.002], [0, y1, -r1 - 0.002], 0.007, B);
    }
    for (const m of [-1, 1]) k.arc(0.011, 0.0022, B, [m * 0.016, 0.075, -rOf(0.075) + 0.001], [0, 0, m > 0 ? 0 : Math.PI], Math.PI * 1.6, 4, 14);
    /* the band at the rim: two raised lines and between them a frieze of small figures */
    for (const y of [0.012, 0.05]) k.arc(rOf(y) + 0.001, 0.0025, B, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 48);
    around(k, 28, rOf(0.031), 0.031, (n, i) => { n.box(i % 2 ? 0.006 : 0.015, i % 2 ? 0.016 : 0.008, 0.004, B, [0, 0, 0.001]); });
    /* the cheek line: an incised curve on either side, from the brow down to the rim */
    for (const m of [-1, 1]) {
      const pt = (t: number): V3 => { const f = -1.25 + t * 0.95, y = 0.07 - t * 0.062, r = rOf(y) + 0.0012; return [m * r * Math.cos(f), y, r * Math.sin(f)]; };
      for (let i = 0; i < 6; i++) k.rod(pt(i / 6), pt((i + 1) / 6), 0.0025, L);
    }
    return k.done();
  },
  /** a round bronze shield of the Urartian kings, ~0.75 m: a low dome, a boss, raised rings and between them friezes of beasts. As found
   *  it leans in a museum stand, green with patina; state 1: laid flat, as it shone when new */
  shield: (s) => {
    const k = new Kit(), B = s ? BRONZE : PATINA, lean = 0.22;
    const P: [number, number][] = [[0.001, 0.048], [0.05, 0.046], [0.065, 0.038], [0.09, 0.03], [0.2, 0.019], [0.3, 0.009], [0.36, 0.003], [0.375, 0], [0.37, -0.006], [0.001, -0.006]];
    const up = P.slice(0, 8);
    const face = (f: Kit) => {
      f.lathe(P, B, [0, 0, 0], 0, 40).ball(0.05, B, [0, 0.03, 0], 0.5);
      for (const r of [0.1, 0.19, 0.27, 0.35]) f.arc(r, 0.004, B, [0, interp(up, r) + 0.001, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 40);
      f.arc(0.373, 0.006, B, [0, 0, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 6, 48);
      ([[0.145, 12], [0.23, 16], [0.31, 20]] as const).forEach(([r, n], band) => around(f, n, r, interp(up, r), (a) => {
        a.box(0.042, 0.008, 0.016, B, [0, 0.002, 0]).box(0.012, 0.012, 0.012, B, [(band % 2 ? 1 : -1) * 0.025, 0.004, 0]);
      }));
    };
    if (s) return k.group(face, [0, 0.006, 0]).done();
    const yc = 0.375 * Math.cos(lean) + 0.03;
    k.group(face, [0, yc, 0], [-Math.PI / 2 + lean, 0, 0]);
    k.box(0.46, 0.02, 0.34, OAK, [0, 0.01, 0.05]).box(0.4, 0.03, 0.015, OAK, [0, 0.035, -0.115]);
    k.rod([0, 0.02, 0.2], [0, yc + 0.2 * Math.cos(lean) - 0.008 * Math.sin(lean), 0.2 * Math.sin(lean) + 0.008 * Math.cos(lean)], 0.025, OAK);
    return k.done();
  },
  /** a shallow bronze bowl, a ring of incised signs below its rim, as the bowls inscribed with a king's name; state 1: polished */
  bowl: (s) => {
    const k = new Kit(), B = s ? BRONZE : PATINA, L = s ? 0x6e4f26 : 0x3f4f42;
    k.lathe([[0.001, 0], [0.028, 0], [0.03, 0.004], [0.06, 0.009], [0.085, 0.022], [0.097, 0.037], [0.101, 0.048], [0.102, 0.052], [0.099, 0.054], [0.096, 0.05],
      [0.093, 0.04], [0.081, 0.026], [0.056, 0.013], [0.025, 0.008], [0.001, 0.007]], B, [0, 0, 0], 0, 40);
    k.ball(0.018, B, [0, 0.007, 0], 0.4);
    for (const [r, y] of [[0.058, 0.0135], [0.082, 0.0275]] as const) k.arc(r, 0.0009, L, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 3, 40);
    around(k, 40, 0.0995, 0.042, (n, i) => { n.box(0.0035, 0.006, 0.002, L, [0, 0, 0.0012], [0, 0, ((i % 3) - 1) * 0.6]); });
    return k.done();
  },
  /** a spear, 2.2 m: an ash shaft, an iron leaf blade on a socket, a butt-spike. As found it lies on two rests; state 1: stood up */
  spear: (s) => {
    const k = new Kit(), ASH = 0x8a6a45;
    const spear = (p: Kit) => {
      p.lathe([[0.001, 0], [0.006, 0.05], [0.013, 0.11], [0.015, 0.13]], IRON, [0, 0, 0], 0, 10);
      p.cyl(0.014, 0.0135, 1.72, ASH, [0, 0.98, 0], undefined, 10).cyl(0.0152, 0.0152, 0.1, LEATHER, [0, 1.05, 0], undefined, 10);
      p.lathe([[0.017, 1.83], [0.016, 1.9], [0.011, 1.96]], IRON, [0, 0, 0], 0, 10);
      for (const y of [1.78, 1.8]) p.arc(0.0145, 0.002, LEATHER, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 12);
      p.put(new THREE.LatheGeometry([[0.009, 0], [0.028, 0.05], [0.033, 0.09], [0.026, 0.16], [0.012, 0.22], [0.001, 0.26]].map(([r, y]) => new THREE.Vector2(r, y)), 4).scale(0.22, 1, 1), IRON, [0, 1.95, 0]);
    };
    if (s) return k.lathe([[0.001, 0], [0.12, 0], [0.12, 0.03], [0.06, 0.05], [0.04, 0.07], [0.001, 0.07]], OAK, [0, 0, 0], 0, 20).group(spear, [0, 0.02, 0], [0, Math.PI / 2, 0]).done();
    for (const x of [-0.55, 0.55]) {
      k.box(0.05, 0.035, 0.12, OAK, [x, 0.0175, 0]).box(0.05, 0.013, 0.03, OAK, [x, 0.0415, 0]);
      for (const z of [-0.024, 0.024]) k.box(0.05, 0.03, 0.012, OAK, [x, 0.05, z]);
    }
    return k.group(spear, [-1.105, 0.062, 0], [0, 0, -Math.PI / 2]).done();
  },
  /** a papyrus roll on its rods (umbilici) with their knobs, a title tag and a tie; state 1: unrolled on the table, three columns of
   *  text between the two rolled ends */
  scroll: (s) => {
    const k = new Kit(), ROD = 0x3a2a1c;
    if (!s) {
      k.cyl(0.028, 0.028, 0.24, PAPYRUS, [0, 0.028, 0], [0, 0, Math.PI / 2], 20);
      for (const m of [-1, 1]) {
        for (const r of [0.012, 0.02]) k.arc(r, 0.0009, 0xa8935e, [m * 0.1203, 0.028, 0], [0, Math.PI / 2, 0], Math.PI * 2, 3, 20);
        k.ball(0.01, BONE, [m * 0.155, 0.028, 0]);
      }
      k.cyl(0.005, 0.005, 0.3, ROD, [0, 0.028, 0], [0, 0, Math.PI / 2], 8);
      k.arc(0.029, 0.0015, CRIMSON, [0.02, 0.028, 0], [0, Math.PI / 2, 0], Math.PI * 2, 4, 20);
      k.box(0.022, 0.001, 0.04, PARCHMENT, [0.1, 0.016, -0.045], [0.5, 0, 0]);
      return k.done();
    }
    k.box(0.58, 0.0012, 0.24, PAPYRUS, [0, 0.0006, 0]);
    for (const m of [-1, 1]) {
      k.cyl(0.016, 0.016, 0.24, PAPYRUS, [m * 0.3, 0.016, 0], [Math.PI / 2, 0, 0], 16).cyl(0.004, 0.004, 0.3, ROD, [m * 0.3, 0.016, 0], [Math.PI / 2, 0, 0], 8);
      for (const z of [-0.155, 0.155]) k.ball(0.008, BONE, [m * 0.3, 0.016, z]);
    }
    for (let c = 0; c < 3; c++) for (let l = 0; l < 15; l++) {
      const len = 0.13 * (l === 14 ? 0.4 : 0.78 + 0.22 * hash(c * 40 + l));
      k.flat(len, 0.0035, INK, [0.17 - c * 0.17 + 0.065 - len / 2, 0.0013, 0.095 - l * 0.0135]);
    }
    return k.done();
  },
  /** a silver coin shown large (6 cm) in a small stand: a raised rim, a bust in profile and a legend; state 1: turned to its reverse,
   *  a standing figure with a spear inside a beaded border */
  coin: (s) => {
    const k = new Kit();
    k.box(0.08, 0.012, 0.04, MAHOGANY, [0, 0.006, 0]);
    k.group((c) => {
      c.cyl(0.03, 0.03, 0.004, SILVER, [0, 0, 0], [Math.PI / 2, 0, 0], 40);
      for (const z of [-0.002, 0.002]) c.arc(0.0285, 0.0011, SILVER, [0, 0, z], undefined, Math.PI * 2, 4, 48);
      /* the obverse (−z): a bust facing right, a diadem's ties behind the head */
      c.put(new THREE.SphereGeometry(0.0095, 14, 10).scale(0.8, 1, 0.18), SILVER, [0.001, 0.006, -0.002]);
      c.put(new THREE.SphereGeometry(0.006, 10, 6).scale(0.9, 1.3, 0.16), SILVER, [0.0015, -0.005, -0.002]);
      c.put(new THREE.SphereGeometry(0.014, 14, 8).scale(1, 0.45, 0.14), SILVER, [0.001, -0.014, -0.002]);
      c.box(0.002, 0.004, 0.0014, SILVER, [-0.0072, 0.0045, -0.0027], [0, 0, -0.3]);
      c.box(0.0012, 0.008, 0.001, SILVER, [0.0085, 0.0045, -0.0028], [0, 0, 0.4]).box(0.0012, 0.007, 0.001, SILVER, [0.0095, 0.002, -0.0028], [0, 0, 0.2]);
      /* the reverse (+z): a standing figure, a spear, an exergue line, a beaded border */
      c.box(0.006, 0.019, 0.0016, SILVER, [0, -0.002, 0.0026]).put(new THREE.SphereGeometry(0.003, 8, 6).scale(1, 1, 0.4), SILVER, [0, 0.0105, 0.0024]);
      c.box(0.0009, 0.034, 0.001, SILVER, [-0.007, 0.001, 0.0026]).box(0.034, 0.001, 0.001, SILVER, [0, -0.0135, 0.0026]);
      for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; c.box(0.0012, 0.0012, 0.001, SILVER, [0.026 * Math.cos(a), 0.026 * Math.sin(a), 0.0026]); }
      /* the legends: short strokes round the field, the bottom left clear */
      for (const side of [-1, 1]) for (let i = 0; i < 20; i++) {
        const a = -Math.PI * 0.35 + (i / 20) * Math.PI * 1.7;
        c.box(0.0011, 0.0034, 0.0008, SILVER, [0.0225 * Math.cos(a), 0.0225 * Math.sin(a), side * 0.0024], [0, 0, a + (i % 3 ? 0 : 0.5)]);
      }
    }, [0, 0.037, 0], [0, s ? Math.PI : 0, 0]);
    return k.done();
  },
  /** a Roman clay oil lamp: a round body with a sunken discus and filling hole, a nozzle with volutes, a ring handle; state 1: lit */
  lamp: (s) => {
    const k = new Kit(), L = 0xb0623c, D = 0x3a2216;
    k.lathe([[0.001, 0], [0.02, 0], [0.022, 0.003], [0.034, 0.011], [0.036, 0.017], [0.033, 0.023], [0.03, 0.025], [0.026, 0.0225], [0.012, 0.02], [0.001, 0.019]], L, [0, 0, 0.008], 0, 28);
    k.arc(0.026, 0.0012, L, [0, 0.0235, 0.008], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 28).arc(0.018, 0.0015, L, [0, 0.001, 0.008], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 20);
    k.cyl(0.004, 0.004, 0.0012, D, [0, 0.0198, 0.014], undefined, 10);
    k.stick([0, 0.011, -0.02], [0, 0.012, -0.047], 0.01, 0.009, L, 12).box(0.018, 0.004, 0.03, L, [0, 0.0185, -0.035]).ball(0.0095, L, [0, 0.012, -0.048], 0.75);
    k.cyl(0.0035, 0.0035, 0.0015, D, [0, 0.0196, -0.05], undefined, 10);
    for (const m of [-1, 1]) k.arc(0.003, 0.0012, L, [m * 0.0105, 0.0195, -0.027], [Math.PI / 2, 0, 0], Math.PI * 2, 3, 10);
    k.arc(0.011, 0.0035, L, [0, 0.022, 0.046], [0, Math.PI / 2, 0], Math.PI * 2, 6, 16);
    if (s) k.ball(0.0045, FIRE, [0, 0.032, -0.05], 2.6, 1).ball(0.0022, 0xffe6a8, [0, 0.027, -0.0505], 2.2, 1);
    return k.done();
  },
  /** a transport amphora: a lathe body, a long neck, two handles, a pointed toe, set in an iron ring stand; state 1: unstopped */
  amphora: (s) => {
    const k = new Kit(), A = 0xb8794f, y0 = 0.06;
    k.lathe([[0.001, 0], [0.022, 0.02], [0.03, 0.1], [0.035, 0.16], [0.06, 0.22], [0.12, 0.32], [0.155, 0.45], [0.16, 0.6], [0.15, 0.72], [0.12, 0.78], [0.07, 0.81], [0.048, 0.84],
      [0.045, 1.0], [0.055, 1.02], [0.058, 1.06], [0.05, 1.07], [0.04, 1.05], [0.038, 0.95]].map(([r, y]) => [r, y + y0] as [number, number]), A, [0, 0, 0], 0, 28);
    for (const m of [1, -1]) {
      k.arc(0.045, 0.013, A, [m * 0.05, y0 + 0.94, 0], [0, m > 0 ? 0 : Math.PI, 0], Math.PI / 2, 6, 8);
      k.stick([m * 0.095, y0 + 0.94, 0], [m * 0.095, y0 + 0.79, 0], 0.013, 0.013, A, 8);
    }
    for (let i = 0; i < 3; i++) k.box(0.022 - i * 0.004, 0.003, 0.002, 0x7a2a1c, [0, y0 + 0.92 - i * 0.012, -0.0465]);
    k.arc(0.105, 0.007, IRON, [0, 0.34, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 6, 28).arc(0.17, 0.006, IRON, [0, 0.1, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 6, 32);
    for (let i = 0; i < 3; i++) { const f = (i / 3) * Math.PI * 2 + Math.PI / 2; k.stick([0.105 * Math.cos(f), 0.36, 0.105 * Math.sin(f)], [0.2 * Math.cos(f), 0, 0.2 * Math.sin(f)], 0.006, 0.006, IRON, 6); }
    if (s) k.cyl(0.04, 0.042, 0.03, 0x6a5a48, [0.26, 0.042, -0.12], [0, 0, Math.PI / 2], 14);
    else k.cyl(0.04, 0.042, 0.03, 0x6a5a48, [0, y0 + 1.06, 0], undefined, 14);
    return k.done();
  },
  /** a Roman writing tablet: two boxwood leaves, each with a sunken panel of black wax, laced at the hinge; a bronze stylus with its
   *  eraser end. State 1: opened flat, lines scratched in the wax */
  waxtablet: (s) => {
    const k = new Kit(), W = 0x9a7a4e, SC = 0x8c7b60;
    const leaf = (l: Kit, lines: number, seed: number) => {
      l.box(0.14, 0.004, 0.1, W, [0, 0.002, 0]).box(0.12, 0.002, 0.08, WAX, [0, 0.005, 0]);
      for (const z of [-0.045, 0.045]) l.box(0.14, 0.004, 0.01, W, [0, 0.006, z]);
      for (const x of [-0.065, 0.065]) l.box(0.01, 0.004, 0.08, W, [x, 0.006, 0]);
      for (let i = 0; i < lines; i++) { const len = 0.1 * (0.55 + 0.45 * hash(seed + i)); l.flat(len, 0.0016, SC, [0.05 - len / 2, 0.0062, 0.03 - i * 0.0095]); }
    };
    const stylus = (p: Kit) => {
      p.stick([0, 0, 0], [0, 0.015, 0], 0.0003, 0.0025, BRONZE, 8).stick([0, 0.015, 0], [0, 0.12, 0], 0.0025, 0.0025, BRONZE, 8);
      p.box(0.012, 0.014, 0.0012, BRONZE, [0, 0.126, 0]);
    };
    if (!s) {
      k.group((l) => leaf(l, 0, 0), [0, 0, 0]).group((l) => leaf(l, 0, 0), [0, 0.016, 0], [Math.PI, 0, 0]);
      for (const z of [-0.025, 0.025]) k.arc(0.009, 0.0012, LEATHER, [0.07, 0.008, z], undefined, Math.PI * 2, 3, 12);
      return k.group(stylus, [-0.105, 0.0025, -0.06], [Math.PI / 2, 0, 0]).done();
    }
    k.group((l) => leaf(l, 6, 3), [0.071, 0, 0]).group((l) => leaf(l, 4, 17), [-0.071, 0, 0]);
    for (const z of [-0.025, 0.025]) k.arc(0.005, 0.0012, LEATHER, [0, 0.004, z], undefined, Math.PI, 3, 8);
    return k.group(stylus, [-0.03, 0.0095, -0.05], [Math.PI / 2, 0.5, 0]).done();
  },
  /** a marble portrait bust on a herm pillar: a socle, the shoulders and a smooth head, only the ridge of the nose; a name panel on the
   *  pillar. State 1: the bust turned on its pillar towards the reader */
  bust: (s) => {
    const k = new Kit(), H = 0xd9d2c4;
    k.bevel(0.36, 0.06, 0.32, 0.01, H, [0, 0.03, 0]).box(0.3, 0.025, 0.26, H, [0, 0.0725, 0]);
    k.box(0.24, 0.98, 0.2, H, [0, 0.575, 0]).box(0.27, 0.025, 0.23, H, [0, 1.0775, 0]).box(0.29, 0.02, 0.25, H, [0, 1.1, 0]);
    k.box(0.16, 0.06, 0.003, 0xcfc7b8, [0, 0.93, -0.1005]);
    for (let i = 0; i < 2; i++) k.box(0.12 - i * 0.04, 0.007, 0.002, 0x8f8676, [0, 0.943 - i * 0.022, -0.1025]);
    k.group((b) => {
      b.lathe([[0.001, 0], [0.09, 0], [0.09, 0.012], [0.06, 0.03], [0.07, 0.05], [0.001, 0.05]], MARBLE, [0, 0, 0], 0, 24);
      b.put(new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.6).scale(1, 0.75, 0.52), MARBLE, [0, 0.096, 0]);
      b.put(new THREE.CylinderGeometry(0.19, 0.19, 0.003, 24).scale(1, 1, 0.52), MARBLE, [0, 0.051, 0]);
      b.cyl(0.058, 0.052, 0.14, MARBLE, [0, 0.27, -0.005], undefined, 16);
      b.put(new THREE.SphereGeometry(0.1, 20, 14).scale(0.8, 1.08, 0.95), MARBLE, [0, 0.42, -0.012]);
      b.box(0.016, 0.045, 0.022, MARBLE, [0, 0.405, -0.108], [0.3, 0, 0]);
    }, [0, 1.11, 0], [0, s ? 0.55 : 0, 0]);
    return k.done();
  },
  /** a small Roman altar of limestone: a moulded base and cornice, bolsters (pulvini) on top, a gable front and back, a fire-dish, an
   *  inscription on its face, a patera and a jug in relief on its sides; state 1: embers and a small flame in the dish */
  altar: (s) => {
    const k = new Kit(), S = LIMESTONE, I = 0x8f8676;
    k.bevel(0.5, 0.08, 0.44, 0.012, S, [0, 0.04, 0]).box(0.46, 0.04, 0.4, S, [0, 0.1, 0]).box(0.42, 0.02, 0.36, S, [0, 0.13, 0]);
    k.box(0.38, 0.52, 0.32, S, [0, 0.4, 0]).box(0.42, 0.02, 0.36, S, [0, 0.67, 0]).box(0.46, 0.04, 0.4, S, [0, 0.7, 0]);
    k.bevel(0.48, 0.05, 0.42, 0.01, S, [0, 0.745, 0]);
    for (const m of [-1, 1]) {
      k.cyl(0.045, 0.045, 0.42, S, [m * 0.19, 0.81, 0], [Math.PI / 2, 0, 0], 16);
      for (const z of [-0.211, 0.211]) k.arc(0.028, 0.006, S, [m * 0.19, 0.81, z], undefined, Math.PI * 2, 4, 16);
    }
    for (const z of [-0.19, 0.19]) k.box(0.12, 0.12, 0.03, S, [0, 0.77, z], [0, 0, Math.PI / 4]);
    k.lathe([[0.001, 0], [0.12, 0], [0.13, 0.02], [0.12, 0.025], [0.1, 0.01], [0.001, 0.008]], S, [0, 0.77, 0], 0, 24);
    for (let l = 0; l < 4; l++) {
      for (let w = 0, x = 0.15 - l * 0.01; ; w++) {
        const len = 0.03 + 0.05 * hash(l * 13 + w);
        if (x - len < -0.15 + l * 0.01) break;
        k.box(len, 0.016, 0.002, I, [x - len / 2, 0.58 - l * 0.045, -0.1605]);
        x -= len + 0.018;
      }
    }
    k.put(new THREE.SphereGeometry(0.05, 14, 8).scale(0.18, 1, 1), S, [0.19, 0.42, 0]);
    k.lathe([[0.001, 0], [0.03, 0.005], [0.045, 0.05], [0.03, 0.1], [0.015, 0.12], [0.025, 0.135]], S, [-0.19, 0.34, 0], 0, 12);
    if (s) {
      const lump = (r: number, sy: number, c: number, at: V3, g: number) => k.put(new THREE.SphereGeometry(r, 8, 6).scale(1, sy, 1), c, at, undefined, g);
      for (let i = 0; i < 10; i++) lump(0.012 + 0.008 * hash(i + 5), 0.5, 0x8a2a10, [(hash(i) - 0.5) * 0.14, 0.79, (hash(i + 30) - 0.5) * 0.14], 0.7);
      lump(0.03, 1.8, FIRE, [0, 0.83, 0], 1); lump(0.02, 1.6, FIRE, [0.03, 0.815, 0.02], 1); lump(0.018, 1.5, FIRE, [-0.03, 0.812, -0.015], 1); lump(0.014, 1.8, 0xffd27a, [0, 0.82, 0], 1);
    }
    return k.done();
  },
  /** sixty-three cards, ~6 × 9 cm, an element's sign and weight on each, strewn on a sheet on the desk; state 1: laid out in rows and
   *  columns, gaps left for the elements not yet known, as in a draft of the periodic system (the layout is a reconstruction) */
  cards: (s) => {
    const k = new Kit(), gaps = new Set([4, 13, 22, 29, 38, 47, 58]), laid: [number, number, number][] = [];
    k.box(0.8, 0.002, 0.76, PAPER, [0, 0.001, 0]);
    for (let i = 0, slot = 0; i < 63; i++) {
      let x: number, z: number, yaw: number, y = 0.0023;
      if (s) {
        while (gaps.has(slot)) slot++;
        x = 0.2925 - (slot % 10) * 0.065; z = 0.285 - Math.floor(slot / 10) * 0.095; yaw = 0; slot++;
      } else {
        x = (hash(i * 3 + 1) - 0.5) * 0.64; z = (hash(i * 3 + 2) - 0.5) * 0.6; yaw = (hash(i * 3 + 3) - 0.5) * 1.6;
        for (const [px, pz, py] of laid) if (Math.hypot(px - x, pz - z) < 0.1) y = Math.max(y, py + 0.0006);
        laid.push([x, z, y]);
      }
      k.group((c) => {
        c.box(0.06, 0.0005, 0.09, CARD, [0, 0, 0]);
        c.flat(0.018, 0.012, INK, [0.01, 0.0003, 0.03]).flat(0.036, 0.0025, INK, [0, 0.0003, 0.008]).flat(0.028, 0.0025, INK, [0.004, 0.0003, -0.004]);
      }, [x, y, z], [0, yaw, 0]);
    }
    if (s) for (const g of gaps) k.flat(0.012, 0.012, 0x6b6560, [0.2925 - (g % 10) * 0.065, 0.0021, 0.285 - Math.floor(g / 10) * 0.095], [0, Math.PI / 4, 0]);
    return k.done();
  },
  /** a stick barometer for the wall: a mahogany board, a turned cistern cover at its foot, the glass tube, a silvered scale with its
   *  vernier under a cornice and finial, a small thermometer; state 1: the mercury risen (the vernier set to it) */
  barometer: (s) => {
    const k = new Kit(), level = s ? 1.0 : 0.972, W = MAHOGANY, PLATE = 0xd9d3c2;
    k.box(0.07, 0.8, 0.02, W, [0, 0.52, 0.01]).box(0.08, 0.012, 0.024, W, [0, 0.126, 0.008]);
    k.lathe([[0.001, 0], [0.02, 0.004], [0.038, 0.03], [0.04, 0.07], [0.03, 0.11], [0.02, 0.13], [0.001, 0.13]], W, [0, 0, -0.02], 0, 20);
    k.box(0.11, 0.2, 0.03, W, [0, 1.0, 0.005]).box(0.12, 0.015, 0.034, W, [0, 1.1075, 0.003]).box(0.13, 0.012, 0.038, W, [0, 1.121, 0.001]);
    k.lathe([[0.001, 0], [0.012, 0], [0.016, 0.015], [0.01, 0.03], [0.006, 0.034], [0.008, 0.042], [0.001, 0.05]], BRASS, [0, 1.127, 0], 0, 12);
    k.box(0.085, 0.17, 0.002, PLATE, [0, 1.0, -0.011]);
    for (let i = 0; i <= 16; i++) { const len = i % 4 === 0 ? 0.016 : 0.009; k.box(len, 0.0008, 0.0008, INK, [0.006 + len / 2, 0.925 + i * 0.009, -0.0124]); }
    for (let i = 0; i < 5; i++) k.box(0.018 + (i % 2) * 0.006, 0.0022, 0.0008, INK, [-0.026, 0.94 + i * 0.026, -0.0124]);
    k.cyl(0.0032, 0.0032, level - 0.125, MERCURY, [0, (level + 0.125) / 2, -0.016], undefined, 10);
    k.cyl(0.0042, 0.0042, 1.07 - level, GLASS, [0, (1.07 + level) / 2, -0.016], undefined, 10);
    for (const y of [0.3, 0.6]) k.box(0.014, 0.008, 0.012, BRASS, [0, y, -0.008]);
    k.box(0.012, 0.016, 0.003, BRASS, [0.012, level, -0.0135]).cyl(0.006, 0.006, 0.012, BRASS, [0.041, 0.86, -0.006], [0, 0, Math.PI / 2], 10);
    k.box(0.018, 0.18, 0.003, 0xe9e1cc, [0.024, 0.55, -0.0015]).cyl(0.0016, 0.0016, 0.15, GLASS, [0.024, 0.565, -0.004], undefined, 6).ball(0.004, MERCURY, [0.024, 0.48, -0.004]);
    return k.done();
  },
  /** a stack of six bound books, spines to the front, raised bands and gilt titles on them; state 1: the top one laid open */
  books: (s) => {
    const k = new Kit(), PAGE = 0xe9e0c8;
    const B: [number, number, number, number][] = [[0.32, 0.055, 0.24, 0x5a2a22], [0.3, 0.045, 0.215, 0x3f4a33], [0.28, 0.06, 0.2, 0x6b4a2a], [0.25, 0.035, 0.18, 0x2e3a52], [0.23, 0.032, 0.16, 0x7a3b25], [0.21, 0.028, 0.15, 0x4a3322]];
    let y = 0;
    B.forEach(([w, h, d, c], i) => {
      const at: V3 = [(hash(i) - 0.5) * 0.03, y, (hash(i + 9) - 0.5) * 0.03], yaw = (hash(i + 20) - 0.5) * 0.14, dark = new THREE.Color(c).multiplyScalar(0.7).getHex();
      if (s && i === B.length - 1) {
        k.group((b) => {
          b.box(0.31, 0.003, w, c, [0, 0.0015, 0]);
          for (const m of [-1, 1]) {
            b.box(0.148, 0.012, w - 0.01, PAGE, [m * 0.076, 0.009, 0], [0, 0, m * -0.03]);
            for (let l = 0; l < 14; l++) b.flat(0.11 * (l % 5 === 4 ? 0.6 : 1), 0.003, INK, [m * 0.078 + (l % 5 === 4 ? 0.022 : 0), 0.0153, 0.08 - l * 0.012], [0, 0, m * -0.03]);
          }
        }, [at[0], y, at[2]], [0, yaw * 0.5, 0]);
        return;
      }
      k.group((b) => {
        b.box(w, 0.003, d, c, [0, 0.0015, 0]).box(w, 0.003, d, c, [0, h - 0.0015, 0]);
        b.box(w - 0.008, h - 0.006, d - 0.009, PAGE, [0, h / 2, 0.0015]).box(w, h, 0.006, c, [0, h / 2, -d / 2 + 0.003]);
        for (let j = 0; j < 4; j++) b.box(0.008, h + 0.002, 0.004, dark, [w * (-0.3 + j * 0.2), h / 2, -d / 2 - 0.001]);
        b.box(0.035, Math.min(0.006, h * 0.15), 0.001, GOLD, [w * 0.1, h / 2, -d / 2 - 0.0012]).box(0.025, 0.003, 0.001, GOLD, [w * -0.1, h / 2, -d / 2 - 0.0012]);
      }, at, [0, yaw, 0]);
      y += h;
    });
    return k.done();
  },
  /** a cut-glass inkwell with a hinged brass lid on an oak pen-stand with a groove, a pounce pot, a goose quill; state 1: the lid
   *  thrown back and the quill dipped */
  inkwell: (s) => {
    const k = new Kit(), FEATHER = 0xefe9dc;
    k.bevel(0.16, 0.016, 0.11, 0.004, OAK, [0, 0.008, 0]).box(0.14, 0.002, 0.012, 0x4f3820, [0, 0.0165, -0.04]);
    k.bevel(0.06, 0.05, 0.06, 0.008, GLASS, [0.025, 0.041, 0.01]).cyl(0.017, 0.017, 0.008, BRASS, [0.025, 0.07, 0.01], undefined, 18);
    k.cyl(0.013, 0.013, 0.001, INK, [0.025, 0.0745, 0.01], undefined, 14).cyl(0.003, 0.003, 0.02, BRASS, [0.025, 0.075, 0.029], [0, 0, Math.PI / 2], 8);
    k.group((l) => l.lathe([[0.001, 0], [0.019, 0], [0.019, 0.004], [0.012, 0.01], [0.004, 0.013], [0.001, 0.016]], BRASS, [0, 0, -0.019], 0, 18), [0.025, 0.075, 0.029], [s ? 1.9 : 0, 0, 0]);
    k.lathe([[0.001, 0], [0.016, 0], [0.018, 0.03], [0.012, 0.036], [0.014, 0.04], [0.001, 0.042]], 0x8a8f86, [-0.05, 0.016, 0.02], 0, 14);
    const quill = (q: Kit) => {
      q.stick([0, 0, 0], [0, 0.02, 0], 0.0004, 0.0022, s ? INK : 0xcbbf9e, 8).stick([0, 0.02, 0], [0, 0.29, 0], 0.0022, 0.0012, 0xe6dcc2, 8);
      q.put(new THREE.SphereGeometry(1, 12, 6).scale(0.012, 0.09, 0.0008), FEATHER, [0.004, 0.19, 0]).put(new THREE.SphereGeometry(1, 10, 6).scale(0.006, 0.08, 0.0008), FEATHER, [-0.003, 0.2, 0]);
    };
    if (s) k.group(quill, [0.025, 0.04, 0.01], [0.25, 0, 0.3]);
    else k.group(quill, [0.12, 0.0195, -0.04], [-Math.PI / 2, Math.PI / 2, 0]);
    return k.done();
  },
  /** a broadsheet folded in four, its masthead and the tops of its columns showing; state 1: opened to a two-page spread */
  newspaper: (s) => {
    const k = new Kit(), NP = 0xe4dccb, T = 0x5d5850, H = 0x1f1d1a;
    const page = (p: Kit, w: number, d: number, mast: boolean, pic: boolean, seed: number) => {
      const cols = 6, cw = (w - 0.03) / cols;
      let top = d / 2 - 0.015;
      if (mast) { p.flat(w * 0.7, 0.024, H, [0, 0.0001, top - 0.012]).flat(w - 0.03, 0.0015, H, [0, 0.0001, top - 0.03]).flat(w - 0.03, 0.0008, H, [0, 0.0001, top - 0.034]); top -= 0.042; }
      for (let c = 0; c < cols; c++) {
        const x = w / 2 - 0.015 - cw * (c + 0.5);
        let z = top;
        if (c > 0) p.flat(0.0006, top - (-d / 2 + 0.015), H, [x + cw / 2, 0.0001, (top - d / 2 + 0.015) / 2]);
        if (pic && (c === 2 || c === 3)) { if (c === 2) p.flat(cw * 1.9, 0.1, 0x8a847a, [x - cw / 2, 0.0001, z - 0.06]); z -= 0.12; }
        for (let l = 0; z > -d / 2 + 0.02; l++) {
          if (hash(seed + c * 97 + l) > 0.93) { p.flat(cw * 0.8, 0.006, H, [x, 0.0001, z - 0.004]); z -= 0.013; continue; }
          const len = l % 11 === 10 ? cw * 0.5 : cw * 0.88;
          p.flat(len, 0.0024, T, [x + (cw * 0.88 - len) / 2, 0.0001, z]); z -= 0.0072;
        }
      }
    };
    if (!s) {
      k.box(0.38, 0.006, 0.29, NP, [0, 0.003, 0]).cyl(0.003, 0.003, 0.38, NP, [0, 0.003, -0.145], [0, 0, Math.PI / 2], 8);
      return k.group((p) => page(p, 0.38, 0.29, true, false, 1), [0, 0.006, 0]).done();
    }
    k.box(0.84, 0.002, 0.6, NP, [0, 0.001, 0]).box(0.003, 0.0022, 0.6, 0xcfc6b2, [0, 0.0011, 0]);
    return k.group((p) => page(p, 0.42, 0.6, false, true, 5), [0.21, 0.002, 0]).group((p) => page(p, 0.42, 0.6, false, false, 9), [-0.21, 0.002, 0]).done();
  },
  /** a candlestick telephone of the 1910s: a round foot, a stem, the transmitter's mouthpiece at the top, the receiver hanging on the
   *  switch-hook, a cloth-covered cord (no dial: calls went through the exchange); state 1: the receiver lifted off, the hook up */
  telephone: (s) => {
    const k = new Kit(), CORD = 0x3b2a1e, up = s ? 0.3 : -0.08;
    k.lathe([[0.001, 0], [0.058, 0], [0.06, 0.006], [0.055, 0.014], [0.035, 0.022], [0.018, 0.036], [0.014, 0.045], [0.001, 0.045]], BLACK, [0, 0, 0], 0, 28);
    k.arc(0.059, 0.0025, NICKEL, [0, 0.004, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 32);
    k.cyl(0.0115, 0.0105, 0.26, BLACK, [0, 0.175, 0], undefined, 14).cyl(0.014, 0.014, 0.012, NICKEL, [0, 0.05, 0], undefined, 14).cyl(0.014, 0.014, 0.01, NICKEL, [0, 0.3, 0], undefined, 14);
    k.stick([0, 0.318, 0.012], [0, 0.322, -0.018], 0.032, 0.032, BLACK, 20).arc(0.032, 0.003, NICKEL, [0, 0.322, -0.018], undefined, Math.PI * 2, 4, 24);
    k.stick([0, 0.322, -0.018], [0, 0.335, -0.06], 0.012, 0.027, BLACK, 18);
    const hx = 0.048, hy = 0.255 + 0.037 * Math.tan(up);
    k.rod([0.011, 0.255, 0], [hx, hy, 0], 0.005, NICKEL);
    for (const z of [-0.009, 0.009]) k.rod([hx, hy, z], [hx + 0.004, hy + 0.014, z], 0.003, NICKEL);
    k.rod([hx, hy, -0.009], [hx, hy, 0.009], 0.003, NICKEL);
    const receiver = (r: Kit) => {
      r.stick([0, 0, 0], [0, 0.13, 0], 0.011, 0.0135, BLACK, 14).arc(0.0115, 0.002, NICKEL, [0, 0.005, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 14);
      r.lathe([[0.001, 0], [0.018, 0], [0.026, 0.012], [0.028, 0.02], [0.022, 0.022], [0.001, 0.02]], BLACK, [0, 0.13, 0], 0, 20);
    };
    let end: V3;
    if (s) { k.group(receiver, [0.14, 0.027, -0.06], [Math.PI / 2, 0, 0]); end = [0.14, 0.027, -0.06]; }
    else { k.group(receiver, [0.058, hy - 0.14, 0]); end = [0.058, hy - 0.14, 0]; }
    const start: V3 = [0.02, 0.02, 0.05], mid: V3 = [(start[0] + end[0]) / 2 + 0.03, 0.006, (start[2] + end[2]) / 2 + 0.06];
    let prev = start;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
      const p: V3 = [a * start[0] + b * mid[0] + c * end[0], a * start[1] + b * mid[1] + c * end[1], a * start[2] + b * mid[2] + c * end[2]];
      k.rod(prev, p, 0.004, CORD); prev = p;
    }
    return k.done();
  },
  /** an upright typewriter of the 1910s, of the front-strike kind: four stepped rows of round keys on levers, the fan of typebars, the
   *  ribbon spools, a carriage with its platen, knobs, bail and return lever, a sheet in it; state 1: the carriage moved on and lines
   *  typed on the sheet */
  typewriter: (s) => {
    const k = new Kit(), shift = s ? 0.05 : 0;
    k.bevel(0.34, 0.03, 0.26, 0.006, BLACK, [0, 0.021, 0.02]);
    for (const [x, z] of [[-0.15, -0.09], [0.15, -0.09], [-0.15, 0.13], [0.15, 0.13]] as const) k.cyl(0.01, 0.01, 0.006, 0x2a2522, [x, 0.003, z], undefined, 10);
    for (const m of [-1, 1]) k.box(0.022, 0.13, 0.2, BLACK, [m * 0.155, 0.1, 0.04]);
    k.box(0.3, 0.016, 0.12, BLACK, [0, 0.173, 0.07]);
    k.box(0.29, 0.05, 0.004, BLACK, [0, 0.145, -0.03], [0.5, 0, 0]).box(0.12, 0.007, 0.001, GOLD, [0, 0.1462, -0.0322], [0.5, 0, 0]);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) {
      const x = 0.125 - c * 0.025 - (r % 2) * 0.006, y = 0.05 + r * 0.02, z = -0.13 + r * 0.026;
      k.cyl(0.0068, 0.0068, 0.003, BLACK, [x, y, z], undefined, 8).put(new THREE.CircleGeometry(0.0052, 8).rotateX(-Math.PI / 2), ENAMEL, [x, y + 0.0016, z]);
      k.rod([x, y - 0.0015, z + 0.002], [x * 0.9, 0.036, z + 0.06], 0.0025, NICKEL);
    }
    k.box(0.17, 0.006, 0.012, BLACK, [0, 0.042, -0.155]);
    for (const m of [-1, 1]) k.rod([m * 0.07, 0.042, -0.15], [m * 0.07, 0.036, -0.1], 0.003, NICKEL);
    for (let i = 0; i < 22; i++) {
      const a = -1.3 + (i / 21) * 2.6, p: V3 = [0.1 * Math.sin(a), 0.135, 0.075 - 0.1 * Math.cos(a)];
      k.rod(p, [p[0] * 0.4, 0.135 + 0.6 * 0.015, 0.075 - 0.04 * Math.cos(a)], 0.0025, NICKEL);
    }
    for (const m of [-1, 1]) k.cyl(0.028, 0.028, 0.012, BLACK, [m * 0.1, 0.187, 0.04], undefined, 16).cyl(0.02, 0.02, 0.013, 0x5a1a1a, [m * 0.1, 0.188, 0.04], undefined, 14);
    k.group((c) => {
      for (const z of [0.1, 0.15]) c.box(0.42, 0.008, 0.012, NICKEL, [0, 0.19, z]);
      c.cyl(0.021, 0.021, 0.33, BLACK, [0, 0.215, 0.125], [0, 0, Math.PI / 2], 20);
      for (const m of [-1, 1]) c.cyl(0.016, 0.016, 0.018, BLACK, [m * 0.18, 0.215, 0.125], [0, 0, Math.PI / 2], 14).cyl(0.017, 0.017, 0.004, NICKEL, [m * 0.168, 0.215, 0.125], [0, 0, Math.PI / 2], 14);
      c.rod([0.2, 0.218, 0.105], [0.235, 0.245, 0.04], 0.005, NICKEL).box(0.012, 0.012, 0.03, NICKEL, [0.238, 0.247, 0.03]);
      c.box(0.21, 0.2, 0.0008, PAPER, [0, 0.31, 0.14], [0.2, 0, 0]).cyl(0.0025, 0.0025, 0.28, NICKEL, [0, 0.237, 0.105], [0, 0, Math.PI / 2], 6);
      const lines = s ? 8 : 0;
      for (let i = 0; i < lines; i++) {
        const dy = 0.07 - i * 0.012, len = i === lines - 1 ? 0.07 : 0.15 + 0.02 * hash(i);
        c.box(len, 0.0025, 0.0004, INK, [0.075 - len / 2, 0.31 + dy * Math.cos(0.2), 0.14 + dy * Math.sin(0.2) - 0.0007], [0.2, 0, 0]);
      }
    }, [shift, 0, 0]);
    return k.done();
  },
  /** a map rolled and tied with a ribbon; state 1: spread flat, its ends still curling: rivers, roads, forests, towns, a sea, a
   *  compass rose and a title cartouche (a map of no one place) */
  map: (s) => {
    const k = new Kit(), RIVER = 0x3f6f94, ROAD = 0x9a3b28, WOOD = 0x6f8a55, BORDER = 0x5a4632;
    if (!s) {
      k.cyl(0.035, 0.035, 0.62, PARCHMENT, [0, 0.035, 0], [0, 0, Math.PI / 2], 20);
      for (const m of [-1, 1]) for (const r of [0.012, 0.024]) k.arc(r, 0.001, 0xb8a780, [m * 0.3105, 0.035, 0], [0, Math.PI / 2, 0], Math.PI * 2, 3, 20);
      for (const x of [-0.16, 0.16]) k.arc(0.036, 0.003, CRIMSON, [x, 0.035, 0], [0, Math.PI / 2, 0], Math.PI * 2, 4, 20);
      for (const m of [-1, 1]) { k.arc(0.012, 0.0025, CRIMSON, [0.16 + m * 0.012, 0.072, 0], undefined, Math.PI * 2, 4, 12); k.rod([0.16, 0.07, -0.004], [0.16 + m * 0.02, 0.04, -0.04], 0.004, CRIMSON); }
      return k.done();
    }
    k.box(0.9, 0.0015, 0.62, PARCHMENT, [0, 0.00075, 0]);
    for (const m of [-1, 1]) k.cyl(0.01, 0.01, 0.62, PARCHMENT, [m * 0.455, 0.01, 0], [Math.PI / 2, 0, 0], 12);
    for (const [w, d] of [[0.86, 0.58], [0.84, 0.56]] as const) {
      for (const m of [-1, 1]) { k.flat(w, 0.003, BORDER, [0, 0.0016, m * d / 2]); k.flat(0.003, d, BORDER, [m * w / 2, 0.0016, 0]); }
    }
    k.flat(0.2, 0.16, 0xa9bfc4, [0.31, 0.0016, -0.19]);
    for (let i = 0; i < 9; i++) k.put(new THREE.CircleGeometry(0.03, 10).rotateX(-Math.PI / 2).scale(1.4, 1, 0.8), WOOD, [(hash(i + 50) - 0.5) * 0.7, 0.0017, (hash(i + 70) - 0.5) * 0.45], [0, hash(i) * 3, 0]);
    const river = (a: [number, number], b: [number, number], n: number, f: number): [number, number][] =>
      Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t + 0.03 * Math.sin(t * 9 + f), a[1] + (b[1] - a[1]) * t + 0.04 * Math.sin(t * 6 + f + 1)] as [number, number]; });
    const main = river([0.21, -0.27], [-0.42, 0.2], 18, 0), trib = river([0.4, 0.26], main[10]!, 10, 2);
    for (const line of [main, trib]) for (let i = 1; i < line.length; i++) strip(k, line[i - 1]!, line[i]!, line === main ? 0.005 : 0.0035, 0.0018, RIVER);
    const road = river([-0.4, -0.25], [0.38, 0.24], 24, 4);
    for (let i = 1; i < road.length; i += 2) strip(k, road[i - 1]!, road[i]!, 0.003, 0.0019, ROAD);
    for (let i = 0; i < 7; i++) {
      const p = road[3 + i * 3]!, x = p[0] + 0.02, z = p[1] + 0.015;
      k.flat(0.012, 0.012, 0x7a2a1c, [x, 0.002, z]).flat(0.04, 0.003, INK, [x - 0.03, 0.002, z]);
    }
    k.flat(0.06, 0.005, INK, [-0.34, 0.002, -0.22], [0, Math.PI / 4, 0]).flat(0.06, 0.005, INK, [-0.34, 0.002, -0.22], [0, -Math.PI / 4, 0]);
    k.flat(0.08, 0.008, ROAD, [-0.34, 0.0021, -0.22]).flat(0.008, 0.08, INK, [-0.34, 0.0021, -0.22]);
    k.flat(0.2, 0.09, 0xefe5cc, [-0.3, 0.0016, 0.22]);
    for (let i = 0; i < 4; i++) k.flat(i === 0 ? 0.15 : 0.11, i === 0 ? 0.008 : 0.003, INK, [-0.3, 0.0017, 0.245 - i * 0.017]);
    return k.done();
  },
  /** a Tula samovar of brass on its tray: a square foot on ball feet, the vase-shaped body, medals stamped on its shoulder, a tap with
   *  its key at the front, handles with wooden grips, the crown on top and a porcelain teapot set on it; state 1: lit, the draught
   *  holes at its neck glowing */
  samovar: (s) => {
    const k = new Kit(), g = s ? 1 : 0;
    const body: [number, number][] = [[0.001, 0.068], [0.06, 0.068], [0.045, 0.1], [0.05, 0.12], [0.085, 0.135], [0.13, 0.17], [0.15, 0.25], [0.145, 0.33], [0.12, 0.38], [0.1, 0.39], [0.095, 0.4], [0.09, 0.405], [0.001, 0.405]];
    const rAt = (y: number) => interp(body.slice(4, 11).map(([r, h]) => [h, r] as [number, number]), y);
    k.lathe([[0.001, 0], [0.22, 0], [0.238, 0.018], [0.242, 0.022], [0.234, 0.022], [0.216, 0.005], [0.001, 0.005]], BRASS, [0, 0, 0], 0, 36);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) k.lathe([[0.001, 0], [0.012, 0.003], [0.014, 0.012], [0.009, 0.023]], BRASS, [x * 0.07, 0.005, z * 0.07], 0, 10);
    k.bevel(0.17, 0.04, 0.17, 0.008, BRASS, [0, 0.048, 0]).lathe(body, BRASS, [0, 0, 0], 0, 32);
    around(k, 6, 0.048, 0.1, (n) => { n.box(0.012, 0.014, 0.006, s ? FIRE : 0x3a2a18, [0, 0, 0], undefined, g); }, Math.PI / 6);
    for (const x of [-0.045, 0, 0.045]) { const r = rAt(0.29); k.cyl(0.012, 0.012, 0.003, GOLD, [x, 0.29, -Math.sqrt(r * r - x * x)], [Math.PI / 2, 0, 0], 14); }
    k.lathe([[0.075, 0], [0.07, 0.005], [0.062, 0.045], [0.07, 0.05], [0.072, 0.056], [0.05, 0.056], [0.045, 0.005]], BRASS, [0, 0.405, 0], 0, 24);
    around(k, 8, 0.065, 0.43, (n) => { n.box(0.012, 0.018, 0.006, 0x2a1d10, [0, 0, 0]); });
    k.stick([0, 0.2, -0.13], [0, 0.205, -0.19], 0.013, 0.011, BRASS, 12).stick([0, 0.205, -0.19], [0, 0.17, -0.2], 0.009, 0.007, BRASS, 10);
    k.cyl(0.008, 0.008, 0.018, BRASS, [0, 0.222, -0.175], undefined, 10).box(0.035, 0.006, 0.01, BRASS, [0, 0.235, -0.175]);
    for (const m of [-1, 1]) {
      k.arc(0.04, 0.007, BRASS, [m * 0.142, 0.325, 0], [0, 0, m > 0 ? -Math.PI / 2 : Math.PI / 2], Math.PI, 5, 12);
      k.cyl(0.011, 0.011, 0.035, BLACK, [m * 0.182, 0.325, 0], undefined, 10);
    }
    const ty = 0.461;
    k.lathe([[0.001, 0], [0.045, 0], [0.06, 0.025], [0.062, 0.055], [0.05, 0.078], [0.032, 0.086], [0.034, 0.094], [0.001, 0.094]], ENAMEL, [0, ty, 0], 0, 24);
    k.arc(0.0625, 0.003, COBALT, [0, ty + 0.04, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 28).arc(0.034, 0.0015, GOLD, [0, ty + 0.094, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 3, 20);
    k.ball(0.011, ENAMEL, [0, ty + 0.1, 0], 0.8).stick([-0.05, ty + 0.03, 0], [-0.095, ty + 0.075, 0], 0.012, 0.006, ENAMEL, 10);
    k.arc(0.025, 0.005, ENAMEL, [0.06, ty + 0.045, 0], [0, 0, -Math.PI / 2], Math.PI, 4, 12);
    return k.done();
  },
  /** a 19th-century walnut side chair: turned front legs, raked back legs running up into the uprights, an upholstered seat edged with
   *  brass nails, a curved top rail, a waisted splat; state 1: turned out from the desk as if to be sat on */
  chair: (s) => {
    const k = new Kit(), W = WALNUT, F = 0x5c2a26, lean = 0.142;
    k.group((c) => {
      const leg: [number, number][] = [[0.017, 0], [0.014, 0.03], [0.019, 0.05], [0.013, 0.11], [0.016, 0.2], [0.012, 0.28], [0.019, 0.32], [0.016, 0.35], [0.021, 0.37], [0.021, 0.41]];
      for (const m of [-1, 1]) {
        c.lathe(leg, W, [m * 0.2, 0, -0.18], 0, 10);
        c.rod([m * 0.19, 0, 0.21], [m * 0.195, 0.41, 0.18], 0.032, W).rod([m * 0.195, 0.41, 0.18], [m * 0.185, 0.9, 0.25], 0.03, W);
        c.box(0.025, 0.06, 0.38, W, [m * 0.2, 0.38, 0]).rod([m * 0.2, 0.13, -0.18], [m * 0.192, 0.13, 0.2], 0.016, W);
      }
      c.box(0.42, 0.06, 0.025, W, [0, 0.38, -0.19]).box(0.38, 0.06, 0.025, W, [0, 0.38, 0.185]).rod([-0.2, 0.14, 0.01], [0.2, 0.14, 0.01], 0.014, W);
      c.bevel(0.46, 0.055, 0.43, 0.014, F, [0, 0.4375, 0]);
      c.put(new THREE.SphereGeometry(0.2, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.08, 0.12, 0.98), F, [0, 0.462, 0]);
      for (let i = 0; i < 13; i++) c.box(0.007, 0.007, 0.004, BRASS, [-0.21 + i * 0.035, 0.425, -0.216]);
      const zr = (x: number, y: number) => 0.18 + ((y - 0.41) / 0.49) * 0.07 + 0.03 * (1 - (x / 0.185) ** 2);
      for (let i = 0; i < 4; i++) {
        const x0 = -0.185 + i * 0.0925, x1 = x0 + 0.0925, z0 = zr(x0, 0.86), z1 = zr(x1, 0.86);
        c.box(Math.hypot(x1 - x0, z1 - z0) + 0.004, 0.075, 0.022, W, [(x0 + x1) / 2, 0.86, (z0 + z1) / 2], [lean, Math.atan2(-(z1 - z0), x1 - x0), 0]);
      }
      c.box(0.36, 0.03, 0.02, W, [0, 0.62, zr(0, 0.62) - 0.03], [lean, 0, 0]);
      c.put(new THREE.CylinderGeometry(0.06, 0.035, 0.2, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.18), W, [0, 0.735, zr(0, 0.735) - 0.022], [lean, 0, 0]);
    }, [0, 0, 0], [0, s ? 0.45 : 0, 0]);
    return k.done();
  },
  /** a terrestrial globe on a turned stand: four posts carrying the horizon ring, a brass meridian ring, the axis tilted; the land in the
   *  tints of an engraved globe. State 0 shows Europe and Africa; state 1: turned to the Americas and the Pacific */
  globe: (s) => {
    const k = new Kit(), R = 0.15, CY = 0.5, lon0 = s ? -95 : 20, D = Math.PI / 180, SEA = 0xa9bdb2;
    k.lathe([[0.001, 0], [0.205, 0], [0.208, 0.01], [0.195, 0.02], [0.12, 0.03], [0.001, 0.03]], OAK, [0, 0, 0], 0, 36);
    k.lathe([[0.04, 0.03], [0.03, 0.06], [0.022, 0.1], [0.035, 0.14], [0.03, 0.16], [0.02, 0.2], [0.018, 0.27], [0.03, 0.29], [0.026, 0.325], [0.001, 0.33]], OAK, [0, 0, 0], 0, 16);
    k.box(0.02, 0.012, 0.02, BRASS, [0, 0.333, 0]);
    for (let i = 0; i < 4; i++) {
      const f = Math.PI / 4 + (i * Math.PI) / 2;
      k.lathe([[0.012, 0], [0.008, 0.05], [0.012, 0.1], [0.007, 0.2], [0.01, 0.35], [0.007, 0.44], [0.011, 0.464]], OAK, [0.19 * Math.cos(f), 0.03, 0.19 * Math.sin(f)], 0, 8);
    }
    k.lathe([[0.178, 0], [0.205, 0], [0.205, 0.012], [0.178, 0.012], [0.178, 0]], OAK, [0, CY - 0.006, 0], 0, 40).lathe([[0.18, 0.0125], [0.203, 0.0125]], PARCHMENT, [0, CY - 0.006, 0], 0, 40);
    k.group((o) => {
      o.put(new THREE.SphereGeometry(R, 28, 18), SEA, [0, 0, 0]);
      for (const [s0, n0, w0, e0, c] of LAND) {
        const ws = Math.max(2, Math.ceil((e0 - w0) / 12)), hs = Math.max(2, Math.ceil((n0 - s0) / 12));
        o.put(new THREE.SphereGeometry(R * 1.004, ws, hs, Math.PI * 1.5 + (w0 - lon0) * D, (e0 - w0) * D, Math.PI / 2 - n0 * D, (n0 - s0) * D), c, [0, 0, 0]);
      }
      o.arc(R * 1.006, 0.0012, INK, [0, 0, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 3, 48).cyl(0.003, 0.003, 2 * R + 0.03, BRASS, [0, 0, 0], undefined, 8);
      o.arc(R + 0.012, 0.005, BRASS, [0, 0, 0], undefined, Math.PI * 2, 6, 56);
    }, [0, CY, 0], [0, 0, -0.41]);
    return k.done();
  },
  /** a brass candlestick, turned, with a drip-pan, and a wax candle in it; state 1: lit */
  candle: (s) => {
    const k = new Kit(), WAXC = 0xf1e9d2;
    k.lathe([[0.001, 0], [0.07, 0], [0.072, 0.006], [0.065, 0.012], [0.03, 0.022], [0.018, 0.035], [0.014, 0.06], [0.022, 0.075], [0.013, 0.09], [0.011, 0.15], [0.02, 0.165],
      [0.012, 0.18], [0.016, 0.2], [0.03, 0.205], [0.032, 0.21], [0.016, 0.212], [0.014, 0.23], [0.001, 0.23]], BRASS, [0, 0, 0], 0, 24);
    k.cyl(0.011, 0.011, 0.15, WAXC, [0, 0.305, 0], undefined, 16).cyl(0.0009, 0.0009, 0.012, WICK, [0, 0.386, 0], undefined, 6);
    for (let i = 0; i < 3; i++) k.ball(0.0035, WAXC, [0.011 * Math.cos(i * 2.1), 0.36 - i * 0.025, 0.011 * Math.sin(i * 2.1)], 2.2);
    if (s) k.ball(0.007, FIRE, [0, 0.4, 0], 2.6, 1).ball(0.0035, 0xfff0c0, [0, 0.396, 0], 2.2, 1);
    return k.done();
  },
  /** an Empire mantel clock: a mahogany case on gilt bun feet, gilt columns at its front corners, cornice and urn finial, a white enamel
   *  dial in a gilt bezel, Roman hour marks as strokes; as found stopped at 7:42, state 1: going (the hands at 10:08) */
  clock: (s) => {
    const k = new Kit(), G = GOLD, M = MAHOGANY, cy = 0.2, cz = -0.057, HANDS = 0x1f2a3a;
    for (const [x, z] of [[-0.14, -0.06], [0.14, -0.06], [-0.14, 0.06], [0.14, 0.06]] as const) k.lathe([[0.001, 0], [0.012, 0.002], [0.014, 0.008], [0.01, 0.014], [0.001, 0.016]], G, [x, 0, z], 0, 10);
    k.bevel(0.32, 0.03, 0.15, 0.006, M, [0, 0.031, 0]).box(0.33, 0.006, 0.16, G, [0, 0.049, 0]).box(0.28, 0.27, 0.12, M, [0, 0.187, 0.005]);
    for (const m of [-1, 1]) {
      k.cyl(0.011, 0.011, 0.24, G, [m * 0.125, 0.187, -0.062], undefined, 12);
      for (const y of [0.06, 0.314]) k.box(0.03, 0.015, 0.03, G, [m * 0.125, y, -0.062]);
    }
    k.box(0.31, 0.02, 0.15, M, [0, 0.332, 0]).box(0.3, 0.006, 0.145, G, [0, 0.345, 0]).box(0.26, 0.025, 0.12, M, [0, 0.36, 0.005]);
    k.lathe([[0.001, 0], [0.025, 0], [0.02, 0.01], [0.03, 0.03], [0.02, 0.05], [0.008, 0.055], [0.012, 0.065], [0.001, 0.075]], G, [0, 0.3725, 0], 0, 16);
    k.box(0.22, 0.012, 0.004, G, [0, 0.035, -0.0765]).arc(0.03, 0.002, G, [0, 0.105, -0.056], [0, 0, Math.PI], Math.PI, 4, 12);
    k.cyl(0.075, 0.075, 0.004, ENAMEL, [0, cy, cz], [Math.PI / 2, 0, 0], 32).arc(0.078, 0.0045, G, [0, cy, cz - 0.002], undefined, Math.PI * 2, 6, 40);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6, big = i % 3 === 0;
      k.box(big ? 0.003 : 0.002, big ? 0.012 : 0.008, 0.0006, INK, [-Math.sin(a) * 0.064, cy + Math.cos(a) * 0.064, cz - 0.0024], [0, 0, a]);
    }
    const [h, mi] = s ? [10, 8] : [7, 42], ha = ((h + mi / 60) / 12) * Math.PI * 2, ma = (mi / 60) * Math.PI * 2;
    for (const [len, w, a, z] of [[0.04, 0.004, ha, 0.0028], [0.06, 0.0028, ma, 0.0034]] as const) k.box(w, len, 0.0008, HANDS, [-Math.sin(a) * len * 0.4, cy + Math.cos(a) * len * 0.4, cz - z], [0, 0, a]);
    k.cyl(0.003, 0.003, 0.004, G, [0, cy, cz - 0.003], [Math.PI / 2, 0, 0], 8);
    for (const x of [-0.025, 0.025]) k.cyl(0.003, 0.003, 0.001, BLACK, [x, cy - 0.022, cz - 0.0022], [Math.PI / 2, 0, 0], 8);
    return k.done();
  },
  /** a banner on its staff, ~2.5 m, a gilt spearhead finial with cords and tassels, a cross foot to stand it; furled, the cloth wound
   *  round the staff and tied; state 1: unfurled, falling in folds, a gilt fringe and a gilt device on it */
  banner: (s) => {
    const k = new Kit(), C = CRIMSON;
    k.box(0.5, 0.05, 0.07, OAK, [0, 0.025, 0]).box(0.07, 0.05, 0.5, OAK, [0, 0.025, 0]);
    k.cyl(0.019, 0.017, 2.4, 0x4a3020, [0, 1.25, 0], undefined, 12).lathe([[0.022, 0], [0.026, 0.02], [0.014, 0.04], [0.016, 0.05]], GOLD, [0, 2.45, 0], 0, 12);
    k.put(new THREE.LatheGeometry([[0.012, 0], [0.04, 0.035], [0.042, 0.06], [0.02, 0.11], [0.001, 0.14]].map(([r, y]) => new THREE.Vector2(r, y)), 4).scale(1, 1, 0.25), GOLD, [0, 2.5, 0]);
    for (const m of [-1, 1]) {
      k.rod([m * 0.015, 2.46, 0], [m * 0.07, 2.22, -0.02], 0.004, GOLD);
      k.lathe([[0.001, 0], [0.012, 0.005], [0.014, 0.04], [0.006, 0.06], [0.001, 0.065]], GOLD, [m * 0.07, 2.155, -0.02], 0, 10);
    }
    if (!s) {
      const furl: [number, number][] = [[0.019, 0], [0.05, 0.05], [0.06, 0.2], [0.055, 0.45], [0.065, 0.65], [0.05, 0.85], [0.03, 0.98], [0.019, 1.0]];
      k.lathe(furl, C, [0, 1.35, 0], 0, 16);
      for (const y of [1.55, 1.9, 2.2]) k.arc(interp(furl.map(([r, h]) => [h, r] as [number, number]), y - 1.35) + 0.002, 0.004, GOLD, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 20);
      return k.done();
    }
    const n = 12, pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) pts.push([0.02 + i / n, 0.05 * Math.sin(i * 1.3) * (i / n + 0.3)]);
    k.cyl(0.025, 0.025, 1.0, C, [0, 1.85, 0], undefined, 12);
    for (let i = 0; i < n; i++) {
      const [x0, z0] = pts[i]!, [x1, z1] = pts[i + 1]!, len = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0);
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, nx = (z1 - z0) / len, nz = -(x1 - x0) / len;
      k.box(len + 0.004, 1.0, 0.004, C, [mx, 1.85, mz], [0, yaw, 0]).box(len + 0.004, 0.05, 0.006, GOLD, [mx, 1.325, mz], [0, yaw, 0]);
      if (i >= 4 && i <= 7) k.box(len * (i === 4 || i === 7 ? 0.6 : 1.0), 0.32 - Math.abs(i - 5.5) * 0.06, 0.002, GOLD, [mx + nx * 0.003, 1.85, mz + nz * 0.003], [0, yaw, 0]);
    }
    const [ex, ez] = pts[n]!;
    return k.box(0.012, 1.0, 0.012, GOLD, [ex, 1.85, ez]).done();
  },
  /** a Roman short sword of the Pompeii type: a straight blade with a short point and a midrib, a bone grip with finger ridges, an oval
   *  guard and a ball pommel, laid flat; as found in its scabbard with bronze fittings, state 1: drawn and laid beside it */
  sword: (s) => {
    const k = new Kit();
    const hilt = (h: Kit) => {
      h.put(new THREE.CylinderGeometry(0.04, 0.04, 0.022, 12).scale(0.55, 1, 1), 0x6b4a2a, [0, 0.461, 0]);
      h.lathe([[0.014, 0], [0.017, 0.015], [0.014, 0.025], [0.017, 0.04], [0.014, 0.05], [0.017, 0.065], [0.014, 0.075], [0.016, 0.085]], BONE, [0, 0.472, 0], 0, 10);
      h.put(new THREE.SphereGeometry(0.026, 14, 10).scale(1, 0.7, 1), 0x6b4a2a, [0, 0.575, 0]).cyl(0.005, 0.005, 0.008, BRONZE, [0, 0.596, 0], undefined, 8);
    };
    const blade = (b: Kit) => {
      b.put(new THREE.CylinderGeometry(0.024, 0, 0.07, 4, 1).scale(0.14, 1, 1), STEEL, [0, 0.035, 0]);
      b.put(new THREE.CylinderGeometry(0.024, 0.024, 0.38, 4, 1).scale(0.14, 1, 1), STEEL, [0, 0.26, 0]);
      hilt(b);
    };
    const scabbard = (c: Kit) => {
      c.put(new THREE.CylinderGeometry(0.034, 0.03, 0.44, 4, 1).scale(0.35, 1, 1), LEATHER, [0, 0.27, 0]);
      c.put(new THREE.CylinderGeometry(0.03, 0.008, 0.05, 4, 1).scale(0.4, 1, 1), BRONZE, [0, 0.025, 0]).ball(0.005, BRONZE, [0, 0, 0]);
      for (const y of [0.47, 0.38, 0.25, 0.1]) c.box(0.014, 0.012, 0.072, BRONZE, [0, y, 0]);
      for (const y of [0.38, 0.25]) c.arc(0.008, 0.0018, BRONZE, [0, y, 0.04], [0, Math.PI / 2, 0], Math.PI * 2, 4, 12);
    };
    if (!s) return k.group((c) => { scabbard(c); hilt(c); }, [-0.3, 0.026, 0], [0, 0, -Math.PI / 2]).done();
    return k.group(blade, [-0.3, 0.026, -0.06], [0, 0, -Math.PI / 2]).group(scabbard, [-0.3, 0.012, 0.08], [0, 0, -Math.PI / 2]).done();
  },
};

Object.assign(SHAPES, SCENE_SHAPES);
/* a bare stretcher in a frame: what a picture (Item.picture) is without its own measures (pictures.ts builds the real one) */
SHAPES.picture = () => new Kit().box(0.9, 0.7, 0.03, 0xa8894e, [0, 0.35, -0.02]).box(0.78, 0.58, 0.004, 0xb7a988, [0, 0.35, -0.037]).done();

export const hasShape = (shape: string): boolean => shape in SHAPES;

export type Feel = 'wood' | 'metal' | 'glass' | 'paper' | 'stone' | 'cloth' | 'clay';
/** what a thing feels like to the hand by default (the sound it makes when set down, the grain under a lens); a scene may say
 *  otherwise for its own item */
export const FEEL: Record<string, Feel> = {
  furnace: 'stone', crucible: 'clay', retort: 'glass', flasks: 'glass', balance: 'metal', smalt: 'glass', manuscript: 'paper',
  thermometer: 'glass', mortar: 'metal', bellows: 'wood', lens: 'glass', hearth: 'stone', table: 'wood', desk: 'wood',
  slab: 'stone', tablet: 'clay', pithos: 'clay', helmet: 'metal', shield: 'metal', bowl: 'metal', spear: 'wood', scroll: 'paper',
  coin: 'metal', lamp: 'clay', amphora: 'clay', waxtablet: 'wood', bust: 'stone', altar: 'stone', cards: 'paper', barometer: 'glass',
  books: 'paper', inkwell: 'glass', newspaper: 'paper', telephone: 'metal', typewriter: 'metal', map: 'paper', samovar: 'metal',
  chair: 'wood', globe: 'wood', candle: 'metal', clock: 'wood', banner: 'cloth', sword: 'metal',
  easel: 'wood', posthorn: 'metal', snuffbox: 'metal', orangetree: 'wood',
  ...SCENE_FEEL,
};

/** a flat thing's axes in its own frame (a page, a letter, a book, a slate): its thin side, its long side, the side across, and the
    long side's length in metres; null for a thing that is not flat (its thinnest side is over 30 % of the middle one) */
export function readingFace(geometry: THREE.BufferGeometry): { thin: THREE.Vector3; long: THREE.Vector3; across: THREE.Vector3; length: number } | null {
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new THREE.Vector3());
  const axes = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  const order = [0, 1, 2].sort((a, b) => size.getComponent(a) - size.getComponent(b));
  const [i0, i1, i2] = order as [number, number, number];
  if (size.getComponent(i0) > 0.3 * size.getComponent(i1) || size.getComponent(i2) <= 0) return null;
  const thin = axes[i0]!.clone(), long = axes[i2]!.clone();
  /* the face that was up (a page lying on a desk) or towards the room (a letter on a wall) turns to the eye */
  if (i0 === 2) thin.negate();
  const across = new THREE.Vector3().crossVectors(long, thin);
  return { thin, long, across, length: size.getComponent(i2) };
}
