/* field3d/room/streets.ts — what lies about a street, a quay, a yard (types/sandbox.ts Scatter): carts, barrels, boats and ships,
   lanterns and torches, fences, a well; the roads under them; the smoke over the roofs. One draw a class: each kind of thing one
   instanced mesh of a vertex-coloured geometry (built with the Kit of props.ts, base at y = 0, front towards −z), all the roads one
   ribbon mesh whose surfaces are the painted textures of the fabric, all the smoke one cloud of points.

   Silhouettes are drawn to read at 5–50 m: the proportions after museum models and engravings of their type, not a particular
   thing (a scene's `note` says what its things rest on). The flames flicker and the smoke rises as functions of the clock. */

import * as THREE from 'three';
import { horseGeometry, horseMaterial } from './horse';
import type { Clutter, Goods, Material, Road, RoomSpace, Scatter, StallRoof, TentCut } from '../../types/sandbox';
import { Kit } from './props';
import { hearth } from './hearth';
import { MATERIALS, boxUv, washOf } from './fabric';
import { TILE, RELIEF } from './textures';
import { requestSurface, texturesOf } from './surfaces';
import { TRODDEN_GLSL, type Tread } from './land';
import { WET_NOISE, WET_ROUGH, WET_SHINE, wetSurface } from './weather';
import type { OutdoorLight } from './nature';
import { bunkGeometry, gasJetGeometry, inHall, loomGeometry, loomMaterial, peatGeometry, wallLampGeometry } from './mill';
import { curtainGeometry, floodlightGeometry, hallLampGeometry, portalGeometry, seatGeometry } from './theatre';
import { farStall, stallGeometry, tentGeometry } from './trades';
import { candleRingGeometry, curtainOpenGeometry, ivyColumnGeometry, laceChairGeometry, nurseryWindowGeometry, orchardPaperGeometry } from './orchard';
import { bronzeApples, bronzeGarland, bronzeRaised, bronzeStill, caryatidGeometry, chairGeometry, denisVaseGeometry, pianoGeometry } from './gallery';
import * as F from './furniture';
import * as HL from './halls';

type V3 = [number, number, number];
const COATS = [0x7a4628, 0x4e2e1c, 0x8c4f2a, 0x2a221e, 0xa9a49b, 0x9c8158, 0x6a3c22];
const TAU = Math.PI * 2, H = Math.PI / 2;
/** a fixed scatter in [0, 1) */
const hash = (n: number) => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };

/* the stuff of the street */
const OAK = 0x6a4a2c, PLANK = 0x8a6a45, GREY = 0x6f6458, IRON = 0x2a2a29, TAR = 0x3e3126, ROPE = 0x9a8664, CANVAS = 0xe0d8c2;
const HAY = 0xb19a5c, CLAY = 0xa65f3d, STONE = 0xc9bfa8, BRONZE = 0x8a6a3e, RED = 0x8c2a22, SAIL = 0xe2d7bc, FLAME = 0xffa040;

/* ———— parts ———— */

/** a spoked wheel in its own frame: the axle along x, the foot of the rim at y = 0 when set at [x, r, z] */
function wheel(k: Kit, r: number, at: V3, spokes = 10, colour = OAK) {
  k.group((w) => {
    w.arc(r - 0.03, 0.045, colour, [0, 0, 0], [0, 0, 0], TAU, 6, 28);
    w.arc(r, 0.022, IRON, [0, 0, 0], [0, 0, 0], TAU, 4, 28);
    w.cyl(0.09, 0.09, 0.24, colour, [0, 0, 0], [H, 0, 0], 10);
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * TAU;
      w.stick([0, 0, 0], [Math.cos(a) * (r - 0.05), Math.sin(a) * (r - 0.05), 0], 0.025, 0.02, colour, 5);
    }
  }, at, [0, H, 0]);
}

/** a hull: stations along z (the bow at −z), each section a rounded curve from the keel to the sheer. The band between heights
 *  y0 and y1 is drawn, so a ship's coppered bottom, black sides and ochre gun-deck stripe are separate bands of one hull. */
interface Hull { L: number; B: number; top: number; keel: number; rise: number; risePow: number; bow: number; stern: number }
const hullHalf = (h: Hull, u: number) => (h.B / 2) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), u < 0 ? h.bow : h.stern)));
const hullTop = (h: Hull, u: number) => h.top + h.rise * Math.pow(Math.abs(u), h.risePow);
const hullKeel = (h: Hull, u: number) => -h.keel * (1 - Math.pow(Math.abs(u), 8));
/** the half-breadth of the hull at station u and height y */
function hullX(h: Hull, u: number, y: number): number {
  const k = hullKeel(h, u), t = hullTop(h, u), f = Math.max(0, Math.min(1, (y - k) / (t - k || 1)));
  return hullHalf(h, u) * Math.pow(Math.sin(f * H), 0.5);
}
function hullBand(k: Kit, h: Hull, y0: number, y1: number, colour: number, rows = 3, n = 22) {
  for (const side of [-1, 1]) {
    const pos: number[] = [], index: number[] = [];
    for (let i = 0; i <= n; i++) {
      const u = -1 + (2 * i) / n, kl = hullKeel(h, u), tp = hullTop(h, u);
      const f0 = Math.max(0, Math.min(1, (y0 - kl) / (tp - kl))), f1 = Math.max(0, Math.min(1, (y1 - kl) / (tp - kl)));
      for (let j = 0; j <= rows; j++) {
        const f = f0 + ((f1 - f0) * j) / rows;
        pos.push(side * hullHalf(h, u) * Math.pow(Math.sin(f * H), 0.5), kl + (tp - kl) * f, (u * h.L) / 2);
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j, b = a + rows + 1;
      if (side > 0) index.push(a, a + 1, b, a + 1, b + 1, b); else index.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    k.put(g, colour, [0, 0, 0]);
  }
}
/** a deck (or a boat's floor) at height y, across the hull wherever the hull reaches that high */
function hullDeck(k: Kit, h: Hull, y: number, colour: number, n = 22) {
  const pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = -1 + (2 * i) / n, u1 = u0 + 2 / n, x0 = hullX(h, u0, y) * 0.98, x1 = hullX(h, u1, y) * 0.98, z0 = (u0 * h.L) / 2, z1 = (u1 * h.L) / 2;
    pos.push(-x0, y, z0, -x1, y, z1, x0, y, z0, x0, y, z0, -x1, y, z1, x1, y, z1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  k.put(g, colour, [0, 0, 0]);
}
/** a sail hung from a yard: w × h, bellied forward (−z) by `belly`, in vertical stripes of the given colours */
function sail(k: Kit, w: number, h: number, belly: number, colours: number[], at: V3) {
  const n = colours.length;
  for (let s = 0; s < n; s++) {
    const g = new THREE.PlaneGeometry(w / n, h, 2, 5).translate(-w / 2 + (w / n) * (s + 0.5), -h / 2, 0), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), fx = (2 * x) / w, fy = -y / h;
      p.setZ(i, -belly * Math.sin(Math.PI * Math.min(1, fy * 1.05)) * (1 - fx * fx * 0.7));
    }
    g.computeVertexNormals();
    k.put(g, colours[s]!, at);
  }
}
/** a mast with its yards: a tapering pole, tops at two heights, and each yard with its sail furled on it */
function mast(k: Kit, z: number, deck: number, height: number, yards: number[], furled = true) {
  k.stick([0, deck, z], [0, deck + height, z], 0.32, 0.1, OAK, 8);
  k.box(1.6, 0.18, 1.4, OAK, [0, deck + height * 0.42, z]);
  k.box(1.1, 0.14, 0.9, OAK, [0, deck + height * 0.74, z]);
  yards.forEach((len, i) => {
    const y = deck + height * (0.36 + 0.29 * i);
    k.stick([-len / 2, y, z], [len / 2, y, z], 0.07, 0.07, TAR, 6);
    if (furled) k.stick([-len * 0.45, y - 0.18, z + 0.05], [len * 0.45, y - 0.18, z + 0.05], 0.16, 0.16, SAIL, 6);
  });
}

/* ———— the things ———— */

/** Each kind's geometry (Kit: position, normal, color, glow; the glow marks a flame or a lit pane). */
/** the people of a crowd are not things of the street: throng.ts */
export type Thing = Exclude<Clutter, 'sitter' | 'stander'>;
export const CLUTTER: Record<Thing, () => THREE.BufferGeometry> = {
  cart() {
    const k = new Kit();
    k.box(1.15, 0.08, 2.3, PLANK, [0, 0.82, 0.1]);
    for (const x of [-0.56, 0.56]) k.box(0.05, 0.32, 2.3, PLANK, [x, 1.0, 0.1]);
    k.box(1.15, 0.32, 0.05, PLANK, [0, 1.0, 1.25]);
    for (const x of [-0.42, 0.42]) {
      k.rod([x, 0.86, 0.9], [x * 0.95, 0.12, -3.0], 0.07, OAK);
      k.rod([x, 0.86, 0.9], [x, 0.86, -0.9], 0.08, OAK);
    }
    k.cyl(0.05, 0.05, 1.5, IRON, [0, 0.62, 0.15], [0, 0, H], 8);
    wheel(k, 0.62, [-0.74, 0.62, 0.15]); wheel(k, 0.62, [0.74, 0.62, 0.15]);
    return k.done();
  },
  /* 2.14, L-35: a horse standing at rest (horse.ts) */
  horse: horseGeometry,
  droshky() {
    /* 2.15: open droshky of the early 19th century, facing −z: a long padded bench astride the drogi (the two bars from axle to axle),
       footboards along both sides, four low wheels (the front ones smaller) under curved splash-guards, and the shafts running forward
       to the bow (дуга) that stands over a horse's withers. The horse is a separate thing, set in the shafts by the scene (2.15 helper
       inShafts); the bow stands where its collar would be */
    const k = new Kit(), CLOTH = 0x2c3338, BLACK = 0x1f1d1b, FRONT = -0.62, REAR = 1.12, RF = 0.36, RR = 0.44;
    /* the drogi and the bench on them */
    for (const x of [-0.16, 0.16]) k.rod([x, 0.62, FRONT - 0.18], [x, 0.66, REAR + 0.22], 0.045, OAK);
    k.box(0.4, 0.07, 1.5, BLACK, [0, 0.72, 0.28]);
    k.box(0.34, 0.12, 1.38, CLOTH, [0, 0.815, 0.28]);
    k.box(0.36, 0.22, 0.06, BLACK, [0, 0.9, 1.02]);
    /* the driver's place: a little raised box at the front end, his feet on a dashboard */
    k.box(0.36, 0.1, 0.34, CLOTH, [0, 0.9, -0.32]);
    k.box(0.5, 0.36, 0.04, BLACK, [0, 0.74, FRONT - 0.32], [0.35, 0, 0]);
    /* the footboards on iron stays, one on each side */
    for (const s of [-1, 1]) {
      k.box(0.16, 0.03, 1.25, PLANK, [s * 0.4, 0.44, 0.3]);
      for (const z of [-0.18, 0.78]) k.rod([s * 0.18, 0.66, z], [s * 0.4, 0.45, z], 0.013, IRON);
    }
    /* the axles, the wheels and the splash-guards over them */
    for (const [z, r] of [[FRONT, RF], [REAR, RR]] as const) {
      k.cyl(0.035, 0.035, 1.2, IRON, [0, r, z], [0, 0, H], 8);
      for (const s of [-1, 1]) {
        wheel(k, r, [s * 0.58, r, z], 8);
        k.arc(r + 0.09, 0.018, BLACK, [s * 0.58, r, z], [0, H, 0], Math.PI * 0.7, 4, 14);
      }
    }
    /* the shafts from the front axle to the horse's breast, the bow across them over the withers */
    for (const s of [-1, 1]) k.rod([s * 0.46, RF + 0.08, FRONT - 0.05], [s * 0.37, 1.0, -3.45], 0.035, OAK);
    k.put(new THREE.TorusGeometry(0.39, 0.03, 5, 16, Math.PI).scale(1, 2.1, 1), PLANK, [0, 0.93, -2.78]);
    return k.done();
  },
  chandelier() {
    /* 2.16, B-43: an electric chandelier of the early 20th century hung from the ceiling (its foot at y = 0, set at its height by the
       scene): a bowl and arms in white glaze, as Reed saw those of the Smolny hall — «glazed-white chandeliers holding hundreds of
       ornate electric bulbs» (Ten Days that Shook the World, 1919, p. 34) — a brass rod to the ceiling, three rings of lamps in small
       cups lit at night, steady (they do not flicker like a flame) */
    const k = new Kit(), GLAZE = 0xece8de, BRASS = 0xb8923e, LAMP = 0xfff1d0;
    k.lathe([[0, 0], [0.12, 0.02], [0.3, 0.14], [0.36, 0.26], [0.3, 0.32], [0, 0.32]], GLAZE, [0, 0, 0], 0, 14);
    k.ring(0.33, 0.018, BRASS, [0, 0.27, 0], [H, 0, 0]);
    k.stick([0, 0.3, 0], [0, 3.2, 0], 0.03, 0.03, BRASS, 6);
    for (const [r, y, n] of [[1.25, 0.24, 20], [0.95, 0.5, 14], [0.6, 1.05, 9]] as const) {
      k.ring(r, 0.025, GLAZE, [0, y, 0], [H, 0, 0]);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + (r < 0.7 ? 0.2 : r > 1.1 ? 0.1 : 0), x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (i % 2 === 0) k.stick([0, y + 0.25, 0], [x * 0.55, y + 0.12, z * 0.55], 0.014, 0.014, GLAZE, 4).stick([x * 0.55, y + 0.12, z * 0.55], [x, y, z], 0.014, 0.014, GLAZE, 4);
        k.cyl(0.03, 0.045, 0.05, GLAZE, [x, y + 0.03, z], undefined, 6);
        k.put(new THREE.IcosahedronGeometry(0.045, 1).scale(1, 1.25, 1), LAMP, [x, y + 0.1, z], undefined, 1);
      }
    }
    return k.done();
  },
  cartwheel() {
    const k = new Kit();
    /* leaning back against a wall, its foot on the ground */
    k.group((o) => o.group((w) => wheel(w, 0.62, [0, 0, 0]), [0, 0, 0], [0, H, 0]), [0, 0.62 * Math.cos(0.2), 0.62 * Math.sin(0.2)], [0.2, 0, 0]);
    return k.done();
  },
  barrel() {
    const k = new Kit();
    k.lathe([[0, 0], [0.25, 0], [0.29, 0.2], [0.31, 0.42], [0.29, 0.64], [0.25, 0.84], [0, 0.84]], 0x7a5532, [0, 0, 0], 0, 16);
    for (const [y, r] of [[0.1, 0.27], [0.3, 0.305], [0.54, 0.305], [0.74, 0.27]] as const) k.ring(r, 0.012, IRON, [0, y, 0], [H, 0, 0]);
    return k.done();
  },
  amphora() {
    const WOOD_STAND = 0x6a4e34;
    const k = new Kit();
    k.lathe([[0, 0], [0.04, 0.03], [0.07, 0.14], [0.17, 0.36], [0.21, 0.56], [0.2, 0.7], [0.12, 0.85], [0.06, 0.9], [0.055, 1.04], [0.075, 1.07], [0.06, 1.1], [0, 1.1]], CLAY, [0, 0, 0], 0, 14);
    for (const s of [-1, 1]) k.arc(0.1, 0.02, CLAY, [s * 0.12, 0.88, 0], [0, 0, s * -0.5], Math.PI, 5, 10);
    /* A-30: an amphora does not stand on its pointed foot: it sits in a wooden ring stand on three legs (ours, after the common
       ring stands of Roman shops and cellars) */
    k.arc(0.165, 0.018, WOOD_STAND, [0, 0.3, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 5, 18);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; k.stick([Math.cos(a) * 0.165, 0.3, Math.sin(a) * 0.165], [Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26], 0.018, 0.016, WOOD_STAND, 5); }
    return k.done();
  },
  stele() {
    const k = new Kit();
    k.box(0.85, 0.25, 0.42, 0xb8ad96, [0, 0.125, 0]);
    k.box(0.62, 1.6, 0.18, STONE, [0, 1.05, 0]);
    k.put(new THREE.CylinderGeometry(0.31, 0.31, 0.18, 12, 1, false, -H, Math.PI).rotateX(-H), STONE, [0, 1.85, 0]);
    k.box(0.46, 0.75, 0.01, 0xa89c84, [0, 1.15, -0.093]);
    for (let i = 0; i < 4; i++) k.box(0.4, 0.025, 0.01, 0x8a7f6a, [0, 0.6 - i * 0.08, -0.093]);
    return k.done();
  },
  lantern() {
    const k = new Kit();
    k.cyl(0.14, 0.12, 0.3, IRON, [0, 0.15, 0], undefined, 10);
    k.stick([0, 0.3, 0], [0, 2.85, 0], 0.07, 0.05, IRON, 8);
    k.box(0.5, 0.04, 0.04, IRON, [0, 2.45, 0]);
    k.box(0.3, 0.42, 0.3, 0xf2d9a0, [0, 3.07, 0], undefined, 1);
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) k.box(0.03, 0.46, 0.03, IRON, [x * 0.155, 3.07, z * 0.155]);
    k.box(0.36, 0.04, 0.36, IRON, [0, 2.85, 0]);
    k.put(new THREE.ConeGeometry(0.28, 0.24, 4).rotateY(Math.PI / 4), IRON, [0, 3.4, 0]);
    k.ball(0.04, IRON, [0, 3.55, 0]);
    return k.done();
  },
  torch() {
    const k = new Kit();
    k.stick([0, 0, 0], [0, 2.0, 0], 0.045, 0.035, 0x5a3e26, 6);
    k.cyl(0.07, 0.08, 0.24, 0x2e2620, [0, 2.06, 0], undefined, 8);
    k.lathe([[0, 0], [0.09, 0.06], [0.1, 0.15], [0.075, 0.3], [0.035, 0.46], [0, 0.58]], FLAME, [0, 2.16, 0], 1, 8);
    k.lathe([[0, 0], [0.05, 0.05], [0.05, 0.13], [0.02, 0.26], [0, 0.32]], 0xffe08a, [0, 2.17, -0.03], 1, 6);
    return k.done();
  },
  crate() {
    const k = new Kit();
    k.bevel(0.8, 0.6, 0.6, 0.02, PLANK, [0, 0.3, 0]);
    for (const x of [-0.37, 0.37]) for (const z of [-0.28, 0.28]) k.box(0.07, 0.61, 0.07, 0x6a5034, [x, 0.3, z]);
    for (const z of [-0.305, 0.305]) k.box(0.8, 0.07, 0.01, 0x6a5034, [0, 0.3, z]);
    return k.done();
  },
  sack() {
    /* B-69: a sack of coarse linen as it stands of its own weight: slumped to one side, oval where it sits, the cloth in long creases
       from the tie down and gathered at the neck under the rope, the ends of the gathering standing up above it */
    const k = new Kit();
    const g = new THREE.LatheGeometry([[0, 0], [0.24, 0.005], [0.33, 0.07], [0.35, 0.2], [0.33, 0.36], [0.27, 0.5], [0.17, 0.6], [0.085, 0.645], [0.1, 0.7], [0.06, 0.76], [0, 0.78]]
      .map(([r, y]) => new THREE.Vector2(r, y)), 22);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), up = Math.min(1, y / 0.62);
      const crease = 1 + (0.055 * Math.sin(7 * a + 1.1 + 2.4 * y) + 0.03 * Math.sin(13 * a + 0.4 - 3 * y)) * Math.sin(Math.PI * Math.min(1, y / 0.66)) + (y > 0.66 ? 0.12 * Math.sin(9 * a) : 0);
      const sag = 1 + 0.08 * (1 - up) * (1 - up);
      p.setXYZ(i, x * crease * sag * 1.06 + 0.05 * up * up, y * (1 - 0.05 * Math.cos(a) * up), z * crease * sag * 0.86);
    }
    g.computeVertexNormals();
    k.put(g, 0xb39a72, [0, 0, 0]);
    k.ring(0.088, 0.013, ROPE, [0.046, 0.645, 0], [H, 0, 0]);
    return k.done();
  },
  haystack() {
    const k = new Kit();
    k.lathe([[0, 0], [1.6, 0], [1.75, 0.6], [1.62, 1.8], [1.15, 3], [0.5, 3.8], [0, 4.1]], HAY, [0, 0, 0], 0, 14);
    k.stick([0, 3.4, 0], [0.05, 5.0, 0.02], 0.05, 0.035, 0x5a4a36, 5);
    for (const a of [0, 1.6, 3.2]) k.stick([Math.cos(a) * 0.9, 3.2, Math.sin(a) * 0.9], [-Math.cos(a) * 0.3, 4.4, -Math.sin(a) * 0.3], 0.03, 0.03, 0x5a4a36, 4);
    return k.done();
  },
  woodpile() {
    const k = new Kit();
    for (const x of [-1.3, 1.3]) k.box(0.1, 1.3, 0.1, OAK, [x, 0.65, 0]);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
      const r = 0.11 + 0.025 * hash(row * 9 + i), x = -1.1 + i * 0.275 + (row % 2) * 0.12, y = 0.12 + row * 0.24;
      if (x > 1.2) continue;
      k.cyl(r, r, 0.9, 0x6b5238, [x, y, 0], [H, 0, 0], 7);
      k.cyl(r * 0.92, r * 0.92, 0.01, 0xc8a878, [x, y, -0.455], [H, 0, 0], 7);
    }
    return k.done();
  },
  boat() {
    const k = new Kit(), h: Hull = { L: 4.6, B: 1.45, top: 0.5, keel: 0.32, rise: 0.25, risePow: 2.5, bow: 1.7, stern: 3 };
    hullBand(k, h, -1, 2, 0x6e5038, 4, 16);
    hullBand(k, h, 0.4, 2, 0x4a6a6a, 1, 16);
    hullDeck(k, h, -0.18, 0x5e4430, 12);
    for (const z of [-0.6, 0.6]) k.box(hullX(h, (2 * z) / h.L, 0.25) * 2 - 0.04, 0.04, 0.24, PLANK, [0, 0.25, z]);
    for (const x of [-0.2, 0.2]) k.stick([x, 0.32, 1.6], [x * 1.2, 0.36, -1.6], 0.025, 0.025, PLANK, 5);
    return k.done();
  },
  longship() {
    const k = new Kit(), h: Hull = { L: 23, B: 5.2, top: 1.15, keel: 0.95, rise: 3.4, risePow: 7, bow: 1.6, stern: 1.6 };
    /* clinker strakes: bands of tarred oak in two shades */
    const ys = [-1, -0.4, 0, 0.35, 0.7, 1.0, 5];
    for (let i = 0; i < ys.length - 1; i++) hullBand(k, h, ys[i]!, ys[i + 1]!, i % 2 ? 0x4e3a2a : 0x5e4632, 2, 24);
    hullDeck(k, h, 0.35, 0x6b5238, 18);
    /* the shields along the gunwale, yellow and black, and the oars out */
    for (let i = 0; i < 15; i++) {
      const z = -8.4 + i * 1.2, u = (2 * z) / h.L;
      for (const s of [-1, 1]) {
        const x = s * (hullX(h, u, 1.0) + 0.05);
        k.cyl(0.42, 0.42, 0.04, i % 2 ? 0xc9a23a : 0x1f1d1b, [x, 1.0, z], [0, 0, H], 10);
        k.stick([s * hullX(h, u, 0.95), 0.95, z + 0.2], [s * (hullX(h, u, 0.95) + 4.2), -0.15, z + 0.7], 0.04, 0.03, PLANK, 4);
        k.box(0.04, 0.5, 0.16, PLANK, [s * (hullX(h, u, 0.95) + 4.3), -0.25, z + 0.72], [0, 0, s * 0.6]);
      }
    }
    k.stick([0, 0.3, 0], [0, 11.5, 0], 0.16, 0.08, OAK, 8);
    k.stick([-5.2, 10.6, 0], [5.2, 10.6, 0], 0.08, 0.08, TAR, 6);
    sail(k, 10, 8.2, 0.9, [0xb8352a, 0xe6dcc8, 0xb8352a, 0xe6dcc8, 0xb8352a, 0xe6dcc8, 0xb8352a], [0, 10.55, 0]);
    k.stick([0, 11.5, 0], [0, 1.4, -11.2], 0.02, 0.02, ROPE, 3);
    k.stick([0, 11.5, 0], [0, 1.4, 11.2], 0.02, 0.02, ROPE, 3);
    return k.done();
  },
  cog() {
    const k = new Kit(), h: Hull = { L: 22, B: 7.6, top: 4.2, keel: 2.4, rise: 0.8, risePow: 2, bow: 2.2, stern: 4 };
    const ys = [-3, -1.6, -0.6, 0.4, 1.4, 2.4, 3.4, 6];
    for (let i = 0; i < ys.length - 1; i++) hullBand(k, h, ys[i]!, ys[i + 1]!, i % 2 ? 0x5a4331 : 0x6b5034, 2, 22);
    hullDeck(k, h, 3.1, 0x7a6044, 18);
    /* the castle aft, its rail of posts; a small forecastle; the stern rudder */
    k.box(6.4, 2.2, 6.2, 0x6b5034, [0, 4.2, 7.0]);
    k.box(6.6, 0.12, 6.4, 0x4e3a2a, [0, 5.35, 7.0]);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.box(0.14, 0.7, 0.14, 0x4e3a2a, [s * 3.2, 5.7, 4.1 + i * 0.97]);
    for (let i = 0; i < 7; i++) k.box(0.14, 0.7, 0.14, 0x4e3a2a, [-3.2 + i * 1.07, 5.7, 10.1]);
    k.box(6.6, 0.14, 0.14, 0x4e3a2a, [0, 6.05, 10.1]);
    for (const s of [-1, 1]) k.box(0.14, 0.14, 6.2, 0x4e3a2a, [s * 3.2, 6.05, 7.0]);
    k.box(3.6, 1.4, 2.6, 0x6b5034, [0, 4.8, -9.6], [-0.15, 0, 0]);
    k.box(0.25, 5.2, 1.6, 0x4e3a2a, [0, 0.8, 11.6], [0.12, 0, 0]);
    k.stick([0, 3.1, -1], [0, 25, -1], 0.34, 0.14, OAK, 8);
    k.box(1.5, 0.9, 1.5, 0x5a4331, [0, 22.5, -1]);
    k.stick([-7.5, 20.6, -1], [7.5, 20.6, -1], 0.12, 0.12, TAR, 6);
    sail(k, 14.4, 11.2, 1.6, [SAIL, 0xd9cdb2, SAIL, 0xd9cdb2, SAIL], [0, 20.5, -1]);
    k.stick([0, 25, -1], [0, 5.6, -12.4], 0.035, 0.035, ROPE, 3);
    for (const s of [-1, 1]) for (const dz of [-1.5, 0, 1.5]) k.stick([0, 22, -1], [s * 3.6, 4.2, -1 + dz], 0.025, 0.025, ROPE, 3);
    return k.done();
  },
  ship() {
    /* a sloop of war of the 1810s, ship-rigged: coppered bottom, black sides with the ochre band of her gun ports, three masts with
       their yards and furled sails, a bowsprit, the stern gallery */
    const k = new Kit(), h: Hull = { L: 32, B: 8.6, top: 2.7, keel: 3.6, rise: 0.9, risePow: 2, bow: 1.8, stern: 4 };
    hullBand(k, h, -5, 0, 0x8a5a36, 3, 26);
    hullBand(k, h, 0, 1.05, 0x1d1c1b, 1, 26);
    hullBand(k, h, 1.05, 1.85, 0xc9a45a, 1, 26);
    hullBand(k, h, 1.85, 5, 0x1d1c1b, 2, 26);
    hullDeck(k, h, 2.3, 0x9a8060, 22);
    for (let i = 0; i < 9; i++) {
      const z = -10.5 + i * 2.6, u = (2 * z) / h.L;
      for (const s of [-1, 1]) k.box(0.12, 0.5, 0.6, 0x141312, [s * (hullX(h, u, 1.45) + 0.02), 1.45, z]);
    }
    k.box(6.6, 2.6, 0.4, 0x1d1c1b, [0, 2.6, 16.1]);
    for (let i = 0; i < 5; i++) k.box(0.7, 0.6, 0.06, 0xd8c07a, [-2.4 + i * 1.2, 3.0, 16.32], undefined, 0.4);
    k.stick([0, 3.0, -16], [0, 8.0, -26], 0.3, 0.12, OAK, 8);
    mast(k, -9.5, 2.3, 26, [15.5, 12, 7.5]);
    mast(k, 0.8, 2.3, 29, [17, 13, 8]);
    mast(k, 10, 2.3, 21, [11, 8.5, 5.5]);
    /* the stays and the shrouds: thin lines, enough to give the rig its silhouette */
    k.stick([0, 28.3, -9.5], [0, 7.8, -25.8], 0.03, 0.03, ROPE, 3);
    k.stick([0, 31.3, 0.8], [0, 18, -9.5], 0.03, 0.03, ROPE, 3);
    k.stick([0, 23.3, 10], [0, 20, 0.8], 0.03, 0.03, ROPE, 3);
    k.stick([0, 23.3, 10], [0, 3.0, 16], 0.03, 0.03, ROPE, 3);
    for (const [z, top] of [[-9.5, 13], [0.8, 14.5], [10, 10.5]] as const) for (const s of [-1, 1]) for (const dz of [-1.2, 0, 1.2]) {
      const u = (2 * (z + dz + 1.5)) / h.L;
      k.stick([0, 2.3 + top, z], [s * (hullX(h, u, 2.7) + 0.3), 2.7, z + dz + 1.5], 0.025, 0.025, ROPE, 3);
    }
    k.box(0.3, 3.6, 1.5, 0x1d1c1b, [0, 0.2, 16.4]);
    return k.done();
  },
  anchor() {
    const k = new Kit();
    k.stick([0, 0.25, 0], [0, 2.45, 0], 0.07, 0.055, IRON, 8);
    k.arc(0.8, 0.065, IRON, [0, 0.85, 0], [0, 0, Math.PI], Math.PI, 6, 16);
    for (const s of [-1, 1]) k.box(0.34, 0.42, 0.06, IRON, [s * 0.86, 0.98, 0], [0, 0, s * -0.35]);
    k.box(0.15, 0.17, 2.3, 0x4e3a28, [0, 2.15, 0]);
    k.ring(0.16, 0.035, IRON, [0, 2.62, 0]);
    return k.done();
  },
  cannon() {
    const k = new Kit();
    wheel(k, 0.68, [-0.78, 0.68, 0], 12); wheel(k, 0.68, [0.78, 0.68, 0], 12);
    k.cyl(0.06, 0.06, 1.7, IRON, [0, 0.68, 0], [0, 0, H], 8);
    for (const s of [-1, 1]) k.rod([s * 0.22, 0.86, -0.5], [s * 0.14, 0.1, 2.5], 0.12, 0x6a5033);
    k.box(0.5, 0.14, 0.3, 0x6a5033, [0, 0.12, 2.45]);
    k.group((b) => {
      b.lathe([[0, 0], [0.18, 0], [0.2, 0.12], [0.18, 0.3], [0.165, 1.0], [0.14, 1.6], [0.125, 1.95], [0.145, 2.0], [0.14, 2.06], [0.06, 2.06], [0.06, 2.0], [0, 2.0]], 0x34312c, [0, 0, 0], 0, 14);
      b.ball(0.08, 0x34312c, [0, -0.06, 0]);
      b.cyl(0.04, 0.04, 0.5, 0x34312c, [0, 0.62, 0], [0, 0, H], 6);
    }, [0, 0.98, 0.6], [-H + 0.06, 0, 0]);
    return k.done();
  },
  jetty() {
    /* the deck's top at y = 0 (set `y` to the quay's height); the posts go down into the water */
    const k = new Kit();
    for (let i = 0; i < 17; i++) k.box(2.5, 0.07, 0.22, i % 3 ? PLANK : 0x7a5a3a, [0, -0.035, -2 + i * 0.25]);
    for (const x of [-1.0, 1.0]) k.box(0.16, 0.22, 4.3, OAK, [x, -0.18, 0]);
    for (const x of [-1.15, 1.15]) for (const z of [-1.9, 0, 1.9]) k.cyl(0.13, 0.12, 3.4, 0x4e3e2e, [x, -1.5, z], undefined, 8);
    k.cyl(0.13, 0.12, 0.35, 0x4e3e2e, [1.15, 0.17, -1.9], undefined, 8);
    return k.done();
  },
  cross() {
    const k = new Kit();
    k.cyl(0.38, 0.3, 0.2, 0x5b4c3b, [0, 0.1, 0], undefined, 10);
    k.box(0.17, 3.6, 0.17, GREY, [0, 1.8, 0]);
    k.box(1.35, 0.15, 0.15, GREY, [0, 2.75, 0]);
    return k.done();
  },
  bench() {
    const k = new Kit();
    for (const z of [-0.09, 0.09]) k.box(1.8, 0.05, 0.16, PLANK, [0, 0.45, z]);
    for (const x of [-0.7, 0.7]) { k.box(0.07, 0.43, 0.3, OAK, [x, 0.215, 0]); }
    k.box(1.4, 0.06, 0.05, OAK, [0, 0.16, 0]);
    return k.done();
  },
  well() {
    /* a log well-head and its sweep (журавль): the fork post, the pole with its weight, the rod with the bucket over the well */
    const k = new Kit();
    for (let c = 0; c < 5; c++) {
      const y = 0.1 + c * 0.18;
      for (const s of [-1, 1]) {
        if (c % 2) k.cyl(0.1, 0.1, 1.5, 0x6e5a42, [s * 0.6, y, 0], [H, 0, 0], 7);
        else k.cyl(0.1, 0.1, 1.5, 0x7a6448, [0, y, s * 0.6], [0, 0, H], 7);
      }
    }
    k.box(1.0, 0.02, 1.0, 0x1b2226, [0, 0.55, 0]);
    k.stick([1.9, 0, 0], [1.9, 4.0, 0], 0.13, 0.11, 0x5d4c3a, 7);
    k.stick([3.4, 2.7, 0], [-0.25, 5.7, 0], 0.07, 0.05, 0x6e5a42, 6);
    k.box(0.5, 0.4, 0.4, 0x4a4038, [3.3, 2.6, 0]);
    k.stick([-0.25, 5.7, 0], [0, 1.45, 0], 0.025, 0.025, 0x6e5a42, 4);
    k.cyl(0.13, 0.15, 0.3, 0x5a4a38, [0, 1.3, 0], undefined, 10);
    return k.done();
  },
  bollard() {
    const k = new Kit();
    k.lathe([[0, 0], [0.17, 0], [0.15, 0.1], [0.12, 0.45], [0.15, 0.55], [0.2, 0.6], [0.2, 0.66], [0, 0.68]], 0x2a2b2c, [0, 0, 0], 0, 14);
    return k.done();
  },
  fence() {
    /* a wattle section, 3 m: stakes and withies woven in and out between them */
    const k = new Kit();
    for (let i = 0; i < 7; i++) {
      const x = -1.5 + i * 0.5, h = 1.2 + 0.08 * hash(i);
      k.stick([x, 0, 0], [x, h, 0], 0.045, 0.035, 0x5d4c3a, 5);
      k.put(new THREE.ConeGeometry(0.035, 0.1, 5), 0x5d4c3a, [x, h + 0.05, 0]);
    }
    for (let row = 0; row < 10; row++) {
      const y = 0.14 + row * 0.1, c = row % 3 === 0 ? 0x6e5c40 : row % 3 === 1 ? 0x7c6a4c : 0x857250;
      for (let i = 0; i < 6; i++) {
        const s = (i + row) % 2 ? 1 : -1;
        k.stick([-1.5 + i * 0.5, y, s * 0.045], [-1.0 + i * 0.5, y, -s * 0.045], 0.022, 0.022, c, 4);
      }
    }
    return k.done();
  },
  tent() {
    /* a pavilion: a round wall, a peaked roof in stripes, a scalloped valance, a pennant on the pole */
    const k = new Kit();
    k.put(new THREE.CylinderGeometry(2.2, 2.2, 2.0, 16, 1, true), CANVAS, [0, 1.0, 0]);
    for (let i = 0; i < 12; i++) k.put(new THREE.ConeGeometry(2.5, 2.1, 2, 1, true, (i / 12) * TAU, TAU / 12), i % 2 ? RED : CANVAS, [0, 3.05, 0]);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      k.put(new THREE.ConeGeometry(0.42, 0.4, 3, 1, true).rotateX(Math.PI), RED, [Math.cos(a) * 2.47, 1.82, Math.sin(a) * 2.47], [0, -a, 0]);
    }
    k.box(1.0, 1.8, 0.05, 0xb8ae96, [0, 0.9, -2.2]);
    k.stick([0, 4.0, 0], [0, 4.9, 0], 0.035, 0.03, OAK, 5);
    k.box(0.6, 0.22, 0.02, RED, [0.3, 4.75, 0]);
    return k.done();
  },
  bell() {
    const k = new Kit();
    for (const x of [-1.05, 1.05]) k.box(0.2, 3.3, 0.2, 0x5d4c3a, [x, 1.65, 0]);
    k.box(2.5, 0.22, 0.22, 0x5d4c3a, [0, 3.2, 0]);
    for (const s of [-1, 1]) k.box(1.5, 0.05, 0.9, 0x6e5e4a, [s * 0.62, 3.62, 0], [0, 0, s * -0.55]);
    k.lathe([[0, 0], [0.42, 0], [0.4, 0.06], [0.33, 0.25], [0.27, 0.55], [0.24, 0.62], [0, 0.66]], BRONZE, [0, 2.2, 0], 0, 16);
    k.ring(0.06, 0.02, IRON, [0, 2.95, 0]);
    k.stick([0, 2.86, 0], [0, 3.1, 0], 0.02, 0.02, IRON, 4);
    k.ball(0.07, IRON, [0, 2.17, 0]);
    return k.done();
  },
  stall() {
    const k = new Kit();
    k.box(2.0, 0.9, 0.9, PLANK, [0, 0.45, 0]);
    k.box(2.1, 0.05, 1.0, 0x7a5a3a, [0, 0.92, 0]);
    for (const [x, z, h] of [[-1, -0.5, 2.1], [1, -0.5, 2.1], [-1, 0.5, 2.45], [1, 0.5, 2.45]] as const) k.stick([x, 0, z], [x, h, z], 0.04, 0.035, OAK, 5);
    for (let i = 0; i < 6; i++) k.box(0.4, 0.03, 1.4, i % 2 ? 0xc8b48a : 0x8a3a2a, [-1.0 + i * 0.4, 2.3, -0.1], [-0.26, 0, 0]);
    for (let i = 0; i < 12; i++) k.put(new THREE.ConeGeometry(0.1, 0.16, 3).rotateX(Math.PI), i % 2 ? 0xc8b48a : 0x8a3a2a, [-1.1 + i * 0.2, 2.06, -0.82]);
    /* B-25: what lies in the baskets reads as goods of any age in these lands — red apples, onions, cabbages — not as tomatoes and
       lemons */
    for (const [x, c, r] of [[-0.6, 0x8e2a1e, 0.065], [0, 0xa8803e, 0.06], [0.6, 0x9aae72, 0.085]] as const) {
      k.cyl(0.2, 0.24, 0.16, 0x9a7a4a, [x, 1.02, -0.1], undefined, 10);
      for (let j = 0; j < 4; j++) k.put(new THREE.IcosahedronGeometry(r, 1).scale(1, r === 0.06 ? 0.85 : 1, 1), c, [x + (j % 2 ? 0.07 : -0.07), 1.12 + r, -0.1 + (j < 2 ? 0.06 : -0.06)]);
    }
    return k.done();
  },
  'arms-stack'() {
    /* 2.19: five muskets with their bayonets leant together at a bivouac, two of the packs and a kiver laid at their foot */
    const k = new Kit();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.2, c = Math.cos(a), s = Math.sin(a), p = (t: number): [number, number, number] => [c * (0.44 - 0.37 * t), 1.42 * t, s * (0.44 - 0.37 * t)];
      k.stick(p(0), p(0.17), 0.042, 0.03, 0x4a2c1c, 6); k.stick(p(0.17), p(0.9), 0.021, 0.016, 0x4a2c1c, 6); k.stick(p(0.34), p(1.02), 0.0105, 0.0095, 0x8a8d92, 6);
      for (const t of [0.5, 0.7, 0.86]) k.stick(p(t), p(t + 0.013), 0.0225, 0.0225, 0xb08a3c, 6);
      k.stick(p(1.0), [c * -0.03, 1.42 * 1.29, s * -0.03], 0.0075, 0.002, 0x9a9da2, 4);
    }
    for (const [x, z, t] of [[0.72, 0.1, 0.3], [-0.55, 0.5, 1.9]] as const) { k.box(0.31, 0.33, 0.13, 0x2b211b, [x, 0.165, z], [0.12, t, 0]); k.box(0.32, 0.15, 0.145, 0x32271f, [x, 0.27, z], [0.12, t, 0]); }
    k.cyl(0.115, 0.095, 0.17, 0x17181a, [0.05, 0.085, 0.72], [0, 0, 0], 14); k.cyl(0.118, 0.118, 0.012, 0x222426, [0.05, 0.172, 0.72], [0, 0, 0], 14); k.ball(0.022, 0xc9a24a, [0.05, 0.1, 0.62]);
    return k.done();
  },
  campfire() {
    /* 2.11: a bivouac fire on the ground: a ring of earth and ash, logs laid like a star with their ends in the fire, the embers
       glowing among them. Its flames and the pool of its light are drawn by buildOpenFires (smoke.ts), one draw for all fires */
    const k = new Kit();
    hearth(k);
    return k.done();
  },
  shalash() {
    /* 2.11: a soldiers' shelter (шалаш): poles leaning together on a ridge pole between two forked stakes, thatched with boughs
       and straw, open at the front (−z); after the shelter behind the warrior of Viskovatov's plate 2528 */
    const k = new Kit(), L = 3.2, h = 1.9, w = 1.55;
    for (const z of [-L / 2, L / 2]) k.stick([0, 0, z], [0, h + 0.15, z], 0.05, 0.04, 0x5a4632, 5);
    k.stick([0, h, -L / 2 - 0.2], [0, h, L / 2 + 0.15], 0.045, 0.04, 0x5a4632, 5);
    for (const side of [-1, 1]) {
      /* the slope: a sheet of straw and boughs from the ridge to the ground, a little ragged at its foot */
      const g = new THREE.PlaneGeometry(L + 0.3, Math.hypot(w, h), 6, 4);
      const pos = g.getAttribute('position');
      for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + 0.06 * Math.sin(i * 1.7) * (pos.getY(i) < 0 ? 1 : 0.4));
      g.computeVertexNormals();
      const tilt = Math.atan2(w, h);
      k.put(g.rotateY(H).rotateZ(side * tilt), side < 0 ? 0x8a7a4e : 0x7a6c46, [side * w / 2, h / 2, 0.05]);
      for (let i = 0; i < 9; i++) {
        const z = -L / 2 + (i + 0.5) * (L / 9);
        k.stick([side * (w + 0.12), 0, z + 0.05 * hash(i)], [side * 0.05, h + 0.12, z], 0.02, 0.016, 0x5e4a34, 4);
      }
    }
    /* the back closed with boughs, the front open; straw on the floor */
    k.put(new THREE.ConeGeometry(w * 1.05, h, 3, 1, true, -H, Math.PI).rotateX(H).scale(1, 1, 0.12).translate(0, h / 2, L / 2), 0x6e6440, [0, 0, 0]);
    k.flat(w * 1.6, L, 0xb19a5c, [0, 0.02, 0]);
    return k.done();
  },
  /* 2.20: a mill's hall and its barrack (mill.ts) */
  loom: loomGeometry, 'gas-jet': gasJetGeometry, bunk: bunkGeometry, peat: peatGeometry, 'wall-lamp': wallLampGeometry,
  /* 2.20: a theatre (theatre.ts) */
  portal: portalGeometry, 'stage-curtain': curtainGeometry, 'theatre-seat': seatGeometry, floodlight: floodlightGeometry, 'hall-lamp': hallLampGeometry,
  /* 2.20: a collector's hall (gallery.ts) */
  'bronze-garland': bronzeGarland, 'bronze-apples': bronzeApples, 'bronze-still': bronzeStill, 'bronze-raised': bronzeRaised, piano: pianoGeometry, chair: chairGeometry, caryatid: caryatidGeometry, 'vase-denis': denisVaseGeometry,
  'orchard-paper': orchardPaperGeometry, 'ivy-column': ivyColumnGeometry, 'lace-chair': laceChairGeometry, 'candle-ring': candleRingGeometry, 'curtain-open': curtainOpenGeometry, 'nursery-window': nurseryWindowGeometry,
  /* 2.21: the furniture of a town house of 1900–1918 and a board fence (furniture.ts) */
  'armchair-empire': F.armchairEmpireGeometry, 'sofa-empire': F.sofaEmpireGeometry, 'door-gilt': F.doorGiltGeometry, 'shawl-heap': F.shawlHeapGeometry, 'chair-sheeted': F.chairSheetedGeometry,
  'sofa-worn': F.sofaWornGeometry, 'armchair-worn': F.armchairWornGeometry, 'chair-vienna': F.chairViennaGeometry, 'coats-hung': F.coatsHungGeometry, 'wash-set': F.washSetGeometry,
  'armchair-silk': F.armchairSilkGeometry, 'sofa-silk': F.sofaSilkGeometry, 'armchair-modern': F.armchairModernGeometry, 'chair-cane': F.chairCaneGeometry,
  'armchair-cane': F.armchairCaneGeometry, 'chair-birch': F.chairBirchGeometry, 'chair-cretonne': F.chairCretonneGeometry, 'armchair-cretonne': F.armchairCretonneGeometry, 'armchair-covered': F.armchairCoveredGeometry,
  'couch-cane': F.couchCaneGeometry, 'divan-turkish': F.divanTurkishGeometry, 'bed-iron': F.bedIronGeometry, 'camp-bed': F.campBedGeometry,
  'table-dining': F.tableDiningGeometry, 'table-oak': F.tableOakGeometry, 'table-small': F.tableSmallGeometry, 'table-round': F.tableRoundGeometry,
  'table-round6': F.tableRound6Geometry, 'table-octagon': F.tableOctagonGeometry, 'table-card': F.tableCardGeometry, 'table-cloth': F.tableClothGeometry,
  'desk-pedestal': F.deskPedestalGeometry, 'desk-office': F.deskOfficeGeometry, 'desk-lady': F.deskLadyGeometry, buffet: F.buffetGeometry,
  'cupboard-low': F.cupboardLowGeometry, wardrobe: F.wardrobeGeometry, bookcase: F.bookcaseGeometry, etagere: F.etagereGeometry,
  'dressing-table': F.dressingTableGeometry, washstand: F.washstandGeometry, 'flower-stand': F.flowerStandGeometry, wheelchair: F.wheelchairGeometry,
  trumeau: F.trumeauGeometry, fireplace: F.fireplaceGeometry, 'piano-covered': F.pianoCoveredGeometry, 'plank-fence': F.plankFenceGeometry,
  'painting-wood': F.paintingWoodGeometry, 'painting-wood-black': F.paintingWoodBlackGeometry, 'painting-varnish': F.paintingVarnishGeometry,
  /* 2.26: the furniture of the Tauride palace's halls (halls.ts) */
  'duma-seat': HL.dumaSeatGeometry, 'duma-desk': HL.dumaDeskGeometry, 'duma-desk-pad': HL.dumaDeskPadGeometry, 'chairman-chair': HL.chairmanChairGeometry,
  'chairman-desk': HL.chairmanDeskGeometry, kafedra: HL.kafedraGeometry, 'rail-oak': HL.railOakGeometry, 'gallery-bench': HL.galleryBenchGeometry,
  'wall-clock': HL.wallClockGeometry, 'portrait-full': HL.portraitGeometry, 'frame-empty': HL.frameEmptyGeometry, 'table-baize': HL.tableBaizeGeometry,
  'table-committee': HL.tableCommitteeGeometry, 'table-halfround': HL.tableHalfRoundGeometry, 'armchair-leather': HL.armchairLeatherGeometry,
  'sofa-leather': HL.sofaLeatherGeometry, 'chair-leather': HL.chairLeatherGeometry, 'bench-silk': HL.benchSilkGeometry, 'mirror-great': HL.mirrorGreatGeometry,
  'board-bench': HL.boardBenchGeometry, stool: HL.stoolGeometry, 'desk-set': HL.deskSetGeometry, 'paper-heap': HL.paperHeapGeometry,
  'rifle-stack': HL.rifleStackGeometry, 'greatcoat-sleeper': HL.greatcoatSleeperGeometry,
};
/** lamps whose light does not waver: electric bulbs, a flame behind its chimney */
const steady = (k: Clutter) => k === 'chandelier' || k === 'wall-lamp' || k === 'floodlight' || k === 'hall-lamp';
/** where a flame starts (its tongue wavers above), by kind; the lantern's pane and a bivouac fire's embers only glow */
const FLAME_BASE: Partial<Record<Clutter, number>> = { torch: 2.16 };

export interface BuiltClutter {
  group: THREE.Group;
  draws: number;
  triangles: number;
  /** a flame wavers: frames are needed */
  animated: boolean;
  light(l: OutdoorLight): void;
  /** `eye`: the stalls near it show their goods, the others stand in lumps (2.21) */
  update(t: number, eye?: { x: number; z: number }): void;
  /** 2.20: the hall's work stops (or goes on): its machines stand, its lamps are out */
  halt(on: boolean): void;
  dispose(): void;
}

/** One instanced draw a kind: each entry of `at` an instance ([x, z, turn°, y]), at its scale, its wood a shade lighter or darker. */
/** how near (m) a stall shows its goods one by one */
const STALL_NEAR = 24;
/* Z-10: a single sphere around 251 fires sends even the far side of the camp into
   the small shadow map by the eye. Keep the same logs and embers, but bound each
   patch separately so both cameras can cull it. No per-frame sorting. */
export function patchesOf<T>(items: T[], metres: number, at: (item: T) => readonly [number, number, ...unknown[]]): T[][] {
  const cells = new Map<string, T[]>();
  for (const item of items) {
    const [x, z] = at(item);
    const key = Math.floor(x / metres + 0.5) + ',' + Math.floor(z / metres + 0.5);
    const patch = cells.get(key);
    if (patch) patch.push(item);
    else cells.set(key, [item]);
  }
  return [...cells.values()];
}

export function buildClutter(scatter: Scatter[], hall?: RoomSpace, fireCell = 0): BuiltClutter | null {
  const byKind = new Map<string, { at: [number, number, number?, number?]; scale: number }[]>();
  for (const s of scatter) {
    if (s.kind === 'sitter' || s.kind === 'stander') continue;
    /* 2.21: a stall of a trade, a tent of a cut is a thing of its own: one draw for each */
    s.at.forEach((at, i) => {
      const key = s.kind === 'stall' && s.stall ? `stall/${s.stall.goods[i % s.stall.goods.length]}/${s.stall.roof}` : s.kind === 'tent' && s.tent ? `tent/${s.tent}` : s.kind;
      const list = byKind.get(key) ?? [];
      list.push({ at, scale: s.scale ?? 1 });
      byKind.set(key, list);
    });
  }
  if (![...byKind.values()].some((l) => l.length)) return null;
  const group = new THREE.Group();
  group.name = 'Улица';
  const uT = { value: 0 }, uNight = { value: 0 }, uRun = { value: 0 }, uHalt = { value: 0 };
  /* the hall's clock: the seconds the machines have run; it stands while the work stands */
  let halted = false, lastT = -1;
  const meshes: (THREE.InstancedMesh | THREE.BatchedMesh)[] = [];
  let triangles = 0, animated = false;
  /* 2.23: the furniture of a house in one batched draw (furniture.ts) */
  /* 2.26: and the furniture of the Tauride palace's halls (halls.ts), in the same draw */
  const inBatch = (k: string) => F.FURNITURE.has(k) || HL.HALLS.has(k);
  const furniture = [...byKind].filter(([k]) => inBatch(k)).flatMap(([kind, list]) => list.map((e) => ({ kind, ...e })));
  for (const k of [...F.FURNITURE, ...HL.HALLS]) byKind.delete(k as Thing);
  /* R-19: one instanced draw a kind of many pieces in each square of floor (the far pieces in a coarse shape), the single pieces batched */
  const batch = F.buildFurniture(furniture, (k) => CLUTTER[k as Thing](), (at) => 0.9 + 0.2 * hash(at[0] * 3.7 + at[1] * 1.3), (k) => HL.HALL_FAR[k]?.() ?? Kit.coarsely(() => CLUTTER[k as Thing]()));
  if (batch) { for (const mesh of batch.meshes) { group.add(mesh); meshes.push(mesh); } triangles += batch.triangles; }
  /* 2.21: the stalls near the eye with their goods, those over a street's width off in lumps (one draw a roof): a great market has a hundred */
  const stalls: { mesh: THREE.InstancedMesh; far: string; at: THREE.Matrix4[]; tint: THREE.Color[]; x: number[]; z: number[] }[] = [], lumps = new Map<string, THREE.InstancedMesh>();
  for (const [key, all] of byKind) {
    if (!all.length) continue;
    const [first, goods, roof] = key.split('/'), kind = first as Thing;
    /* R-19: each kind's corners shared (furniture.ts `shared`): the same picture with a third to a sixth of the corners to light */
    const geometry = F.shared(!goods ? CLUTTER[kind]() : kind === 'tent' ? tentGeometry(goods as TentCut) : stallGeometry(goods as Goods, roof as StallRoof));
    const glows = kind === 'torch' || kind === 'campfire' || steady(kind) || kind === 'lantern' || kind === 'gas-jet', horse = kind === 'horse', loom = kind === 'loom';
    animated ||= glows || horse || loom;
    const material = horse ? horseMaterial(uT) : loom ? loomMaterial(uRun) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.05, side: THREE.DoubleSide, envMapIntensity: 0.3 });
    if (glows) {
      /* a lantern's pane lights at dusk; a torch burns by day and night, its tongue wavering, each on its own beat */
      const own = { uFlame: { value: FLAME_BASE[kind] ?? -1 }, uTorch: { value: kind === 'torch' || kind === 'campfire' ? 1 : 0 }, uSteady: { value: steady(kind) ? 1 : 0 } };
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, own, { uT, uNight, uHalt });
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float glow;\nattribute float inHall;\nvarying float vGlow;\nvarying float vFlick;\nuniform float uT, uFlame, uSteady, uHalt;')
          .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
            vGlow = glow * (1. - inHall * uHalt);
            float ph = dot(instanceMatrix[3].xz, vec2(1.7, 2.3));
            float ft = uT + ph;
            vFlick = mix(.82 + .1 * sin(ft * 9.1) * sin(ft * 3.7 + 1.) + .08 * sin(ft * 23.3) * sin(ft * 5.9), .95, uSteady);
            if (glow > .5 && uFlame > 0.) {
              float lift = max(0., position.y - uFlame);
              transformed.x += sin(uT * 9. + ph + position.y * 6.) * .06 * lift;
              transformed.z += cos(uT * 7.3 + ph * 1.3 + position.y * 5.) * .05 * lift;
              transformed.y += .1 * lift * sin(uT * 11. + ph);
            }`);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vGlow;\nvarying float vFlick;\nuniform float uNight, uTorch;')
          .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
            float on = mix(uNight, 1., uTorch);
            totalEmissiveRadiance += vGlow * vFlick * mix(vec3(1., .72, .38) * 2.2 * on, vec3(1., .44, .12) * (1.2 + .4 * uNight), uTorch);`);
      };
      material.customProgramCacheKey = () => 'room-clutter-glow';
    }
    if (glows) geometry.setAttribute('inHall', new THREE.InstancedBufferAttribute(new Float32Array(all.map(({ at }) => (hall && inHall(hall, at[0], at[3] ?? 0, at[1]) ? 1 : 0))), 1));
    /* Outside a hall inHall is uniformly zero. All patches share the same geometry and material. */
    const patches = kind === 'campfire' && !hall && fireCell > 0 ? patchesOf(all, fireCell, f => f.at) : [all];
    for (const list of patches) {
      const mesh = new THREE.InstancedMesh(geometry, material, list.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      list.forEach(({ at, scale }, i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ((at[2] ?? 0) * Math.PI) / 180);
        m.compose(new THREE.Vector3(at[0], at[3] ?? 0, at[1]), q, new THREE.Vector3(scale, scale, scale));
        mesh.setMatrixAt(i, m);
        const v = 0.9 + 0.2 * hash(at[0] * 3.7 + at[1] * 1.3);
        /* a horse's coat: bay, dark bay, chestnut, black, grey, dun — by its place */
        if (horse) mesh.setColorAt(i, c.setHex(COATS[Math.floor(hash(at[0] * 1.9 + at[1] * 5.3) * COATS.length) % COATS.length]!).multiplyScalar(v));
        else mesh.setColorAt(i, c.setScalar(v));
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = 'Улица: ' + kind;
      group.add(mesh);
      meshes.push(mesh);
      if (kind === 'stall' && roof) {
        stalls.push({ mesh, far: roof, x: list.map((l) => l.at[0]), z: list.map((l) => l.at[1]), at: list.map((_, i) => { const a = new THREE.Matrix4(); mesh.getMatrixAt(i, a); return a; }), tint: list.map((_, i) => { const a = new THREE.Color(); mesh.getColorAt(i, a); return a; }) });
        lumps.set(roof, undefined as unknown as THREE.InstancedMesh);
      }
      triangles += ((geometry.index ?? geometry.getAttribute('position')).count / 3) * list.length;
    }
  }
  for (const roof of lumps.keys()) {
    const own = stalls.filter((s) => s.far === roof), mesh = new THREE.InstancedMesh(F.shared(farStall(roof as StallRoof)), own[0]!.mesh.material as THREE.Material, own.reduce((n, s) => n + s.at.length, 0));
    let k = 0;
    for (const s of own) s.at.forEach((a, i) => { mesh.setMatrixAt(k, a); mesh.setColorAt(k++, s.tint[i]!); });
    mesh.computeBoundingSphere(); mesh.count = 0; mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'Улица: дальние лотки';
    lumps.set(roof, mesh); group.add(mesh); meshes.push(mesh);
  }
  let cell = '';
  const sortOut = (eye: { x: number; z: number }): void => {
    const ex = Math.round(eye.x / 2) * 2, ez = Math.round(eye.z / 2) * 2, now = `${ex},${ez}`;
    if (now === cell) return;
    cell = now;
    for (const far of lumps.values()) far.count = 0;
    for (const s of stalls) {
      const far = lumps.get(s.far)!;
      s.mesh.count = 0;
      s.at.forEach((a, i) => { const m = Math.hypot(s.x[i]! - ex, s.z[i]! - ez) < STALL_NEAR ? s.mesh : far; m.setMatrixAt(m.count, a); m.setColorAt(m.count++, s.tint[i]!); });
    }
    for (const m of [...lumps.values(), ...stalls.map((s) => s.mesh)]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; }
  };
  return {
    group, draws: meshes.length, triangles, animated,
    light(l) { uNight.value = 1 - THREE.MathUtils.smoothstep(l.day, 0.15, 0.6); },
    update(t, eye) { if (eye && stalls.length) sortOut(eye); if (eye && batch) batch.near(eye); uT.value = t; if (!halted && lastT >= 0) uRun.value += Math.max(0, Math.min(1, t - lastT)); lastT = t; },
    halt(on) { halted = on; uHalt.value = on ? 1 : 0; },
    dispose() {
      group.removeFromParent();
      for (const geometry of new Set(meshes.map(m => m.geometry))) geometry.dispose();
      for (const material of new Set(meshes.map(m => m.material as THREE.Material))) material.dispose();
      for (const mesh of meshes) mesh.dispose();
    },
  };
}

/* ———— roads ———— */

/** The painted surface each road's kind is drawn with; kerb stones are stone, a timber roadway's bed is earth. */
export const ROAD_SURFACE: Record<Road['surface'], Material> = { paved: 'stone', flagstone: 'travertine', cobble: 'cobble', dirt: 'earth', timber: 'board' };
/** half the track of a cart's wheels, metres: where the ruts run */
const RUT = 0.72;

/** The columns across a road (metres from its middle): its edges, its crown, and three each for the two ruts when it has them. */
export function roadColumns(road: Road): { x: number; dip: number; shade: number }[] {
  const w = road.width / 2, ruts = !!road.ruts && w > RUT + 0.3;
  const rut = (s: number) => (ruts ? [-0.18, 0, 0.18].map((d) => ({ x: s * RUT + d, dip: d ? 0 : -0.02, shade: d ? 0.97 : 0.62 })) : []);
  return [{ x: -w, dip: 0, shade: 0.92 }, ...rut(-1), { x: 0, dip: 0.03, shade: 1 }, ...rut(1), { x: w, dip: 0, shade: 0.92 }];
}

/** The points of a road's line cut into pieces of at most `step` metres, each with its offset direction (mitred at the joins: the
 *  normal of the two segments' mean, lengthened so the edges stay parallel, at most twice) and its distance along the line. */
export function roadFrames(line: [number, number][], step = 4): { x: number; z: number; nx: number; nz: number; s: number }[] {
  const pts: [number, number][] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i]!, [bx, bz] = line[i + 1]!, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
    for (let j = 0; j < n; j++) pts.push([ax + ((bx - ax) * j) / n, az + ((bz - az) * j) / n]);
  }
  pts.push(line[line.length - 1]!);
  const out: { x: number; z: number; nx: number; nz: number; s: number }[] = [];
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!;
    if (i > 0) s += Math.hypot(p[0] - a[0], p[1] - a[1]);
    const t0 = i > 0 ? norm(p[0] - a[0], p[1] - a[1]) : null, t1 = i < pts.length - 1 ? norm(b[0] - p[0], b[1] - p[1]) : null;
    const t = norm((t0?.[0] ?? 0) + (t1?.[0] ?? 0), (t0?.[1] ?? 0) + (t1?.[1] ?? 0));
    const ref = t0 ?? t1!, cos = Math.max(0.5, t[0] * ref[0] + t[1] * ref[1]);
    /* the normal to the left of the way, (−tz, tx), lengthened by the mitre */
    out.push({ x: p[0], z: p[1], nx: -t[1] / cos, nz: t[0] / cos, s });
  }
  return out;
}
function norm(x: number, z: number): [number, number] { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }

/** A road's ribbon: rows along its line, the columns across; UVs in metres over the tile of its surface. Pure (tested). */
export function roadRibbon(road: Road): { position: number[]; uv: number[]; shade: number[]; index: number[] } {
  const cols = roadColumns(road), frames = roadFrames(road.line), tile = TILE[ROAD_SURFACE[road.surface]] ?? 2;
  const position: number[] = [], uv: number[] = [], shade: number[] = [], index: number[] = [];
  const dirt = road.surface === 'dirt' || road.surface === 'timber';
  frames.forEach((f, r) => {
    for (const c of cols) {
      const edge = Math.abs(c.x) >= road.width / 2 - 1e-6;
      position.push(f.x + f.nx * c.x, (road.y ?? 0) + 0.03 + c.dip + (edge ? -0.02 : 0), f.z + f.nz * c.x);
      uv.push(c.x / tile, f.s / tile);
      /* a dirt road's patches: darker where water stands, a low-frequency shade along it */
      const patch = dirt ? 0.82 + 0.18 * hash(Math.round(f.s / 3) * 7.1 + Math.round(c.x) * 1.9) : 1;
      shade.push(c.shade * patch);
    }
    if (r > 0) for (let j = 0; j < cols.length - 1; j++) {
      const a = (r - 1) * cols.length + j, b = a + cols.length;
      index.push(a, a + 1, b, a + 1, b + 1, b);
    }
  });
  return { position, uv, shade, index };
}

export interface BuiltRoads {
  mesh: THREE.Mesh;
  /** paint the surfaces at a size; each arrives on its own */
  paint(size: number): void;
  /** the sky a wet road shows, and the clock of the drops on it */
  sky(low: THREE.Color): void;
  update(t: number): void;
  /** true once after a surface has arrived (the frame must be drawn again) */
  fresh(): boolean;
  dispose(): void;
}

/** All the roads in one draw: one geometry of ribbons, kerb stones and the planks of timber roadways, each vertex naming its
 *  surface (a slot); the fragment shader samples that slot's painted albedo and normal map (a plain colour until it arrives). */
export function buildRoads(roads: Road[], wet = 0, treads: readonly Tread[] = [], turf = false): BuiltRoads | null {
  const usable = roads.filter((r) => r.line.length >= 2 && r.width > 0);
  if (!usable.length && !treads.length) return null;
  const slots: Material[] = [];
  const slot = (m: Material) => { let i = slots.indexOf(m); if (i < 0) { i = slots.length; slots.push(m); } return i; };
  const parts: THREE.BufferGeometry[] = [];
  /* a piece's slot, and its shade unless it carries its own (a ribbon's ruts and patches) */
  const tag = (g: THREE.BufferGeometry, s: number, shade?: number, rim?: number[]) => {
    const n = g.getAttribute('position').count;
    /* how far a point of a dirt road is from its edge, m; 9: no edge to speak of */
    g.setAttribute('rim', new THREE.Float32BufferAttribute(rim ?? new Float32Array(n).fill(9), 1));
    g.setAttribute('surf', new THREE.Float32BufferAttribute(new Float32Array(n).fill(s), 1));
    if (shade !== undefined) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(shade), 3));
    parts.push(g);
  };
  /* L-72: earth trodden bare on the turf (land.ts treadsOf), under whatever road goes over it */
  for (const t of treads) {
    const g = new THREE.BufferGeometry(), wash = washOf(t.part), tile = TILE.earth ?? 2, n = t.rim.length;
    g.setAttribute('position', new THREE.Float32BufferAttribute(t.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: n * 2 }, (_, i) => t.pos[(i >> 1) * 3 + (i % 2) * 2]! / tile), 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(t.shade.flatMap((s) => wash.map((w) => w * s)), 3));
    g.computeVertexNormals();
    /* past 20: worn thin at its edge, not cut as a road's side is */
    tag(g, slot('earth'), undefined, t.rim.map((r) => 20 + r));
  }
  for (const road of usable) {
    const kind = ROAD_SURFACE[road.surface], frames = roadFrames(road.line), y0 = road.y ?? 0;
    if (road.surface === 'timber') {
      /* a timber roadway: an earth bed, two sleepers along it, and the planks laid across, each a little uneven */
      const bed = roadRibbon({ ...road, surface: 'dirt', ruts: false });
      tag(ribbonGeometry(bed, 0.45), slot('earth'));
      const board = slot('board'), pts = walk(road.line, 0.27);
      for (const side of [-1, 1]) {
        for (let i = 0; i < frames.length - 1; i++) {
          const a = frames[i]!, b = frames[i + 1]!, o = side * (road.width / 2 - 0.35);
          const g = log(new THREE.Vector3(a.x + a.nx * o, y0 + 0.06, a.z + a.nz * o), new THREE.Vector3(b.x + b.nx * o, y0 + 0.06, b.z + b.nz * o), 0.12);
          tag(g, board, 0.6);
        }
      }
      pts.forEach((p, i) => {
        const j = hash(i * 3.1), g = new THREE.BoxGeometry(road.width + 0.3, 0.09, 0.25).toNonIndexed();
        plankUv(g, road.width + 0.3, i);
        g.rotateY(Math.atan2(p.tx, p.tz) + (j - 0.5) * 0.05);
        g.translate(p.x, y0 + 0.17 + (hash(i * 7.7) - 0.5) * 0.03, p.z);
        tag(g, board, 0.85 + 0.25 * j);
      });
    } else {
      const ribbon = roadRibbon(road), cols = roadColumns(road);
      const rims = road.surface === 'dirt' && !road.kerbs ? ribbon.index.map((i) => road.width / 2 - Math.abs(cols[i % cols.length]!.x)) : undefined;
      tag(ribbonGeometry(ribbon), slot(kind), undefined, rims);
    }
    if (road.kerbs) {
      const stone = slot('stone');
      for (const side of [-1, 1]) {
        const edge = frames.map((f) => [f.x + f.nx * side * (road.width / 2 + 0.15), f.z + f.nz * side * (road.width / 2 + 0.15)] as [number, number]);
        walk(edge, 0.92).forEach((p, i) => {
          const g = new THREE.BoxGeometry(0.3, 0.16, 0.89).toNonIndexed();
          g.rotateY(Math.atan2(p.tx, p.tz));
          g.translate(p.x, y0 + 0.08, p.z);
          boxUv(g, TILE.stone ?? 2);
          tag(g, stone, 0.82 + 0.2 * hash(i * 5.3 + side));
        });
      }
    }
  }
  const geometry = mergeAll(parts);
  geometry.computeBoundingSphere();
  /* the painted maps of each slot, a plain colour until they arrive */
  const plain = slots.map((m) => new THREE.Color(MATERIALS[m].color));
  const rough = slots.map((m) => MATERIALS[m].rough);
  const uniforms: Record<string, { value: unknown }> = { uWet: { value: wet }, uTime: { value: 0 }, uSkyLow: { value: new THREE.Color(0xc9cdd0) }, uTurf: { value: turf ? 1 : 0 } };
  slots.forEach((m, i) => {
    uniforms['uAlb' + i] = { value: null }; uniforms['uNor' + i] = { value: null };
    uniforms['uPainted' + i] = { value: 0 }; uniforms['uPlain' + i] = { value: plain[i] }; uniforms['uRough' + i] = { value: rough[i] };
    uniforms['uRelief' + i] = { value: RELIEF[m] ?? 0.6 };
  });
  const dirt = slots.indexOf('earth');
  const pick = (body: (i: number) => string) => slots.map((_, i) => `${i ? 'else ' : ''}if (vSurf < ${i}.5) { ${body(i)} }`).join('\n');
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, envMapIntensity: 0.2 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const decl = slots.map((_, i) => `uniform sampler2D uAlb${i}; uniform sampler2D uNor${i}; uniform float uPainted${i}, uRough${i}, uRelief${i}; uniform vec3 uPlain${i};`).join('\n');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float surf, rim; attribute vec2 ruv; varying float vSurf, vRim; varying vec2 vRuv; varying vec3 vRoadP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf; vRim = rim; vRuv = ruv; vRoadP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vSurf, vRim; varying vec2 vRuv; varying vec3 vRoadP;\n${decl}\n${dirt < 0 ? '' : TRODDEN_GLSL + '\nuniform float uTurf;'}
        vec4 roadAlb(vec2 uv, float bias){ vec4 c = vec4(1.);
          ${pick((i) => `c = uPainted${i} > .5 ? texture2D(uAlb${i}, uv, bias) : vec4(uPlain${i}, uRough${i} / 1.15);`)}
          return c; }
        vec3 roadNor(vec2 uv, out float relief){ vec3 n = vec3(.5, .5, 1.); relief = 0.;
          ${pick((i) => `if (uPainted${i} > .5) { n = texture2D(uNor${i}, uv).xyz; relief = uRelief${i}; }`)}
          return n; }`)
      .replace('#include <map_fragment>', (dirt < 0 ? '' : `/* a dirt road has no kerb: the verge comes over its edge by places. L-72: there, and at the edge of a trodden place (rim past 20), the
   turf thins out: tufts and crumbs of it first, then bare earth, straw-coloured between them */
float worn = 0.; bool tread = vRim > 19.; float rim = tread ? vRim - 20. : vRim;
if (rim < 1.5) { float eye = length(vRoadP - cameraPosition), fine = smoothstep(32., 7., eye);
  float ragged = .42 * swN(vRoadP.xz * .55 + 3.) + .3 * swN(vRoadP.xz * 2.3 + 9.) + .28 * mix(.5, .5 * swN(vRoadP.xz * 9.) + .5 * swN(vRoadP.xz * 27.), fine), eaten = tread ? min(1.03, 1.7 * ragged - .3) : max(.03, 1.2 * ragged - .24);
  if (rim < eaten) discard;
  worn = uTurf * (1. - smoothstep(0., .55, rim - eaten)); }
`) + 'vec4 rAlb = roadAlb(vRuv, 0.);' + (dirt < 0 ? '' : `
if (abs(vSurf - ${dirt}.) < .5) {
  /* no tile shows from the air: a second, larger reading of the same earth, its fine grain fading with distance, broad paler and darker places */
  float far = .85 * smoothstep(10., 110., length(vRoadP - cameraPosition)), broad = .55 * swN(vRoadP.xz * .017) + .3 * swN(vRoadP.xz * .052 + 7.3) + .15 * swN(vRoadP.xz * .19 + 3.1);
  rAlb.rgb = mix(mix(rAlb.rgb, roadAlb(vRuv * .29 + vec2(.43, .17), 0.).rgb, .4), roadAlb(vRuv, 14.).rgb, far) * (.82 + .34 * broad); }`) + '\ndiffuseColor.rgb *= rAlb.rgb;' + (dirt < 0 ? '' : `\nif (abs(vSurf - ${dirt}.) < .5) { vec4 trod = trodden(diffuseColor.rgb, vRoadP.xz, length(vRoadP - cameraPosition), tread ? 1. : 0.); diffuseColor.rgb = mix(trod.rgb, trod.rgb * vec3(1.12, 1.24, .8), .75 * worn); rAlb.a *= 1. - .3 * trod.w; }`))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rAlb.a * 1.15;')
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        {
          /* the painted relief in a tangent frame from the screen derivatives (three.js getTangentFrame) */
          float relief; vec3 mapN = roadNor(vRuv, relief) * 2. - 1.; mapN.xy *= relief;
          vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 st0 = dFdx(vRuv), st1 = dFdy(vRuv);
          vec3 q1p = cross(q1, normal), q0p = cross(normal, q0);
          vec3 T = q1p * st0.x + q0p * st1.x, B = q1p * st0.y + q0p * st1.y;
          float det = max(dot(T, T), dot(B, B)), sc = det == 0. ? 0. : inversesqrt(det);
          normal = normalize(mat3(T * sc, B * sc, normal) * mapN);
        }`);
    /* in the rain the road is as wet as the ground beside it (weather.ts) */
    if (wet > 0) shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `#define vWetP vRoadP\nuniform float uWet, uTime; uniform vec3 uSkyLow;\n${WET_NOISE}\nvoid main() {`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + wetSurface(true))
      .replace('#include <metalnessmap_fragment>', WET_ROUGH + '\n#include <metalnessmap_fragment>')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + WET_SHINE);
  };
  material.customProgramCacheKey = () => 'room-roads-' + slots.join('-') + (wet > 0 ? '-wet' : '');
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Дороги';
  mesh.receiveShadow = true;
  const textures: THREE.Texture[] = [];
  let disposed = false, fresh = false;
  return {
    mesh,
    paint(size) {
      slots.forEach((kind, i) => {
        if (!TILE[kind]) return;
        void requestSurface(kind, size).then((surface) => {
          if (!surface || disposed) return;
          const t = texturesOf(surface);
          textures.push(t.map, t.normalMap);
          uniforms['uAlb' + i]!.value = t.map; uniforms['uNor' + i]!.value = t.normalMap; uniforms['uPainted' + i]!.value = 1;
          fresh = true;
        });
      });
    },
    sky(low) { (uniforms.uSkyLow!.value as THREE.Color).copy(low); },
    update(t) { uniforms.uTime!.value = t; },
    fresh() { const f = fresh; fresh = false; return f; },
    dispose() { disposed = true; mesh.removeFromParent(); geometry.dispose(); material.dispose(); textures.forEach((t) => t.dispose()); },
  };
}

/** a ribbon's arrays as a non-indexed geometry (its shade, times `k`, in the vertex colour) */
function ribbonGeometry(r: { position: number[]; uv: number[]; shade: number[]; index: number[] }, k = 1): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(r.position, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(r.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(r.shade.flatMap((s) => [s * k, s * k, s * k]), 3));
  g.setIndex(r.index);
  const flat = g.toNonIndexed();
  g.dispose();
  flat.computeVertexNormals();
  return flat;
}
/** points every `step` metres along a polyline, each with the way's direction there */
function walk(line: [number, number][], step: number): { x: number; z: number; tx: number; tz: number }[] {
  const out: { x: number; z: number; tx: number; tz: number }[] = [];
  let carry = step / 2;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i]!, [bx, bz] = line[i + 1]!, len = Math.hypot(bx - ax, bz - az);
    if (len < 1e-6) continue;
    const tx = (bx - ax) / len, tz = (bz - az) / len;
    for (let d = carry; d <= len; d += step) out.push({ x: ax + tx * d, z: az + tz * d, tx, tz });
    carry = (((carry - len) % step) + step) % step;
  }
  return out;
}
/** a log lying from a to b, non-indexed */
function log(a: THREE.Vector3, b: THREE.Vector3, r: number): THREE.BufferGeometry {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 7, 1, true).toNonIndexed();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  boxUv(g, TILE.board ?? 2);
  return g;
}
/** a plank's UVs in its own frame: its grain along its length (the board texture's u), one painted row across its width */
function plankUv(g: THREE.BufferGeometry, length: number, i: number) {
  const p = g.getAttribute('position'), uv = new Float32Array(p.count * 2), row = i % 10, off = hash(i * 1.7);
  for (let k = 0; k < p.count; k++) {
    uv[k * 2] = ((p.getX(k) / length + 0.5) * 0.9) + off;
    uv[k * 2 + 1] = (row + 0.04 + 0.92 * (p.getZ(k) / 0.25 + 0.5)) / 10 + p.getY(k) * 0.2;
  }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
}
/** merge pieces that carry position, normal, uv (as `ruv`), color, surf */
function mergeAll(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const keys = ['position', 'normal', 'uv', 'color', 'surf', 'rim'] as const, size = [3, 3, 2, 3, 1, 1];
  let n = 0;
  for (const g of parts) { if (!g.getAttribute('normal')) g.computeVertexNormals(); n += g.getAttribute('position').count; }
  const arrays = size.map((s) => new Float32Array(n * s));
  let o = 0;
  for (const g of parts) {
    const count = g.getAttribute('position').count;
    keys.forEach((k, j) => { const a = g.getAttribute(k); if (a) arrays[j]!.set((a.array as Float32Array).subarray(0, count * size[j]!), o * size[j]!); });
    o += count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  keys.forEach((k, j) => out.setAttribute(k === 'uv' ? 'ruv' : k, new THREE.Float32BufferAttribute(arrays[j]!, size[j]!)));
  return out;
}
