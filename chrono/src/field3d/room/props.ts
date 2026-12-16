/* field3d/room/props.ts — the things of a scene that one can take up: built from primitives into one geometry each (vertex colour,
   one draw an item), in two or more states (a cold furnace and a lit one, a crucible on the bench and in the fire). Sizes in metres,
   the base of a thing at y = 0, its front towards −z. The shapes are drawn after the instruments of the time as museum catalogues
   show them; what a scene's data says of a thing (its caption, its source) is the scene's, not this file's. */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type V3 = [number, number, number];
const dist = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
class Kit {
  parts: THREE.BufferGeometry[] = [];
  private add(g: THREE.BufferGeometry, color: number, at: V3, turn: V3 = [0, 0, 0], glow = 0): this {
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
  cyl(r0: number, r1: number, h: number, color: number, at: V3, turn?: V3, seg = 18, glow = 0) { return this.add(new THREE.CylinderGeometry(r1, r0, h, seg, 1), color, at, turn, glow); }
  ball(r: number, color: number, at: V3, sy = 1, glow = 0) { return this.add(new THREE.SphereGeometry(r, 18, 12).scale(1, sy, 1), color, at, undefined, glow); }
  ring(r: number, t: number, color: number, at: V3, turn?: V3) { return this.add(new THREE.TorusGeometry(r, t, 8, 24), color, at, turn); }
  /** a lathe profile: [radius, height] from the foot up */
  lathe(profile: [number, number][], color: number, at: V3, glow = 0, seg = 24) {
    return this.add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg), color, at, undefined, glow);
  }
  /** any geometry made in place */
  put(g: THREE.BufferGeometry, color: number, at: V3, turn?: V3, glow = 0) { return this.add(g, color, at, turn, glow); }
  /** a torus or a part of one (a handle, a band, a rim), in the xy plane before its turn */
  arc(r: number, t: number, color: number, at: V3, turn?: V3, arc = Math.PI * 2, radial = 6, tubular = 24, glow = 0) {
    return this.add(new THREE.TorusGeometry(r, t, radial, tubular, arc), color, at, turn, glow);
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
    return this.span(new THREE.CylinderGeometry(r1, r0, dist(a, b), seg, 1), a, b, color, glow);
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

/** smalt: the opaque coloured glass of Lomonosov's mosaics, in the hues his experiments sought (the palette is a reconstruction) */
const SMALT = [0x7b1f1f, 0xb5432a, 0xd09a2e, 0x3f6b3a, 0x2c4f7c, 0x5b3a6e, 0xc8b78f, 0x1f3a3a];

/* the stuff of the later rooms: stone and clay of Urartu and Rome, bronze as found (its patina) and as it shone, the furniture of a
   19th-century study */
const BASALT = 0x4a4743, CUT = 0x1b1a18, GOLD = 0xd4af37, TERRA = 0xa65f3d, BRONZE = 0xb08445, PATINA = 0x617a66, SILVER = 0xc2bdb2;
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

export const SHAPES: Record<string, (state: number) => THREE.BufferGeometry> = {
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
    k.box(0.52, 0.42, 0.26, GLASS, [0, 0.24, 0]);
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
   *  wind furnace); lit: the coal bed and the furnaces' mouths glow. 4.27 × 3.2 m: two sazhens by one and a half (the 1745 project) */
  hearth: (s) => {
    const k = new Kit(), g = s ? 1 : 0;
    k.box(4.27, 0.85, 3.2, BRICK, [0, 0.425, 0]);
    k.box(3.9, 0.04, 2.8, s ? 0x5a1e0c : 0x2a2522, [0, 0.87, 0], undefined, s ? 0.3 : 0);
    /* the athanor: a tower furnace that keeps an even heat for days */
    k.cyl(0.42, 0.36, 1.5, BRICK, [-1.3, 1.6, -0.7]).box(0.26, 0.22, 0.05, s ? FIRE : IRON, [-1.3, 1.15, -1.12], undefined, g);
    /* the distilling furnace with its retort's neck */
    k.box(0.9, 0.7, 0.8, BRICK, [0.2, 1.22, -0.8]).box(0.3, 0.22, 0.05, s ? FIRE : IRON, [0.2, 1.05, -1.22], undefined, g);
    /* the wind furnace («самодув») fed from below by flues */
    k.box(0.7, 0.9, 0.7, BRICK, [1.4, 1.32, 0.6]).box(0.26, 0.24, 0.05, s ? FIRE : IRON, [1.4, 1.1, 0.24], undefined, g);
    /* the sand bath and the water bath, iron pans on brick */
    k.box(0.8, 0.12, 0.6, IRON, [-0.5, 0.93, 0.8]).box(0.6, 0.18, 0.5, COPPER, [0.6, 0.96, 0.9]);
    if (s) for (let i = 0; i < 14; i++) k.ball(0.06 + (i % 3) * 0.02, FIRE, [-1.6 + ((i * 37) % 30) / 10, 0.9, -0.6 + ((i * 53) % 13) / 10], 0.5, 1);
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
  /** a desk with a slanted top: the scholar's place by the window */
  desk: () => {
    const k = new Kit();
    k.box(1.2, 0.05, 0.7, OAK, [0, 0.76, 0], [-0.08, 0, 0]);
    for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]] as const) k.box(0.06, 0.74, 0.06, OAK, [x, 0.37, z]);
    return k.done();
  },
};

export const hasShape = (shape: string): boolean => shape in SHAPES;
