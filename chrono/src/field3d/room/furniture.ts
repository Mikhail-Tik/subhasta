/* field3d/room/furniture.ts — the furniture of a town house of about 1900–1918 (schema 2.23): soft armchairs and a sofa on short turned
   feet, chairs with woven seats and carved backs, an armchair of the «modern» style with straight slats, a garden couch of cane, a Turkish
   divan with its bolsters, an iron bedstead with bars at its head and foot and a folding camp bed, tables on turned legs (a long dining
   table on carved legs drawn together, an octagonal one, a round one on a pillar and one on six legs, a card table, one under a cloth),
   writing desks on two pedestals and on four legs, a buffet, a wardrobe, a glazed bookcase, an étagère, a dressing table, a washstand,
   a low cupboard (a night table at a smaller scale), a flower stand, a three-wheeled invalid chair, a pier glass, the surround of a fireplace, and a section of
   a fence of upright boards.

   Types, not the measured pieces of a particular house: each was drawn after the forms of the inventory of the Ipatiev house (Namet-
   kin, August 1918, in N. A. Sokolov, «Убийство царской семьи», 1925, pp. 149–166) and of the photographs of its rooms in the same book
   (Nos. 23, 26–31, 33–34); a scene says in its `note` which of them it rests on. Built with the Kit of props.ts: metres, base at y = 0,
   front towards −z (one who sits faces −z; the back of a chair, the head of a bed and the back of a case stand towards +z). streets.ts
   draws each kind as one instanced mesh, so a room of twelve chairs costs one draw. Upholstery is soft: a rounded block whose top swells
   (`cushion`), legs are turned on the lathe; no piece is a bare cube. */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit } from './props';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { pianoGeometry } from './gallery';

type V3 = [number, number, number];
const H = Math.PI / 2;

/* the woods, the stuffs and the metals (sRGB, before the instance's shade) */
const MAHOGANY = 0x5a2a1a, OAK_LIGHT = 0x9a7448, OAK_DARK = 0x4a2e1c, BIRCH = 0xb08a5a, WALNUT = 0x4a3020, BLACK = 0x1c1816, LACQUER = 0x4a2a18;
const CANE = 0xc8a868, SILK = 0x8a8a4a, SILK_DARK = 0x6e6e38, FRINGE = 0x9a8448, CRETONNE = 0xa82a22, LINEN = 0xece6d8, LEATHER = 0x4a2e22;
const BAIZE = 0x2e5a3a, MARBLE = 0xe8e4dc, IRON = 0x1a1a1c, NICKEL = 0xc8c8c4, BRASS = 0xa8863e;

/** a soft block: a box with rounded edges whose top swells by `puff` towards its middle (a cushion, a seat, a padded back) */
function cushion(w: number, h: number, d: number, r: number, puff = 0): THREE.BufferGeometry {
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  if (puff) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y <= 0) continue;
      const u = Math.min(1, Math.abs(p.getX(i)) / (w / 2)), v = Math.min(1, Math.abs(p.getZ(i)) / (d / 2));
      p.setY(i, y + puff * (y / (h / 2)) * (1 - u * u) * (1 - v * v));
    }
    g.computeVertexNormals();
  }
  return g;
}
const soft = (k: Kit, w: number, h: number, d: number, r: number, color: number, at: V3, puff = 0, turn?: V3) => k.put(cushion(w, h, d, r, puff), color, at, turn);

/** a turned leg standing from y0 to y0 + h: a foot, a waist, a bead, a vase and a square block under the rail; r its thickest */
function turned(k: Kit, x: number, z: number, h: number, r: number, color: number, y0 = 0, seg = 8) {
  const p: [number, number][] = [[0.001, 0], [r * 0.7, 0], [r * 0.8, 0.03], [r * 0.55, 0.08], [r * 0.6, 0.2], [r, 0.42], [r * 0.85, 0.55], [r * 0.5, 0.62],
    [r * 0.8, 0.66], [r * 0.5, 0.7], [r * 0.6, 0.86], [r * 0.6, 1]];
  k.lathe(p.map(([a, b]) => [a, b * h] as [number, number]), color, [x, y0, z], 0, seg);
}
/** a square leg tapering to its foot */
const tapered = (k: Kit, x: number, z: number, h: number, top: number, foot: number, color: number, y0 = 0) =>
  k.put(new THREE.CylinderGeometry(top * 0.71, foot * 0.71, h, 4, 1).rotateY(Math.PI / 4), color, [x, y0 + h / 2, z]);
/** a short round bun foot under soft furniture */
const bun = (k: Kit, x: number, z: number, color: number, h = 0.1) => k.lathe([[0.001, 0], [0.022, 0], [0.032, 0.03], [0.036, 0.06], [0.03, h - 0.015], [0.034, h]], color, [x, 0, z], 0, 8);
/** a board with its edges eased */
const plank = (k: Kit, w: number, h: number, d: number, color: number, at: V3, turn?: V3) => k.put(new RoundedBoxGeometry(w, h, d, 1, Math.min(0.008, w / 3, h / 3, d / 3)), color, at, turn);
/** a woven panel (cane or rush) in its frame: the weave a little lighter, standing proud of the frame by a hair */
const woven = (k: Kit, w: number, h: number, at: V3, turn?: V3, color = CANE) => k.box(w, h, 0.012, color, at, turn);
/** a ball finial or a knob (R-17: seven by five facets — a knob is a finger's width; 8 by 6 cost twice the triangles for nothing seen) */
const knob = (k: Kit, r: number, color: number, at: V3) => k.put(new THREE.SphereGeometry(r, 7, 5), color, at);

/* ———— seats ———— */

/** a soft armchair of the drawing room's set: a low frame all upholstered, rolled arms, a padded back leaning a little, its skirt
 *  edged with a fringe to the floor (the armchair of photograph No. 31; silk «с зеленовато-золотистыми цветами», p. 156) */
export function armchairSilkGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  soft(k, 0.72, 0.3, 0.68, 0.06, SILK_DARK, [0, 0.27, 0]);
  soft(k, 0.56, 0.12, 0.56, 0.05, SILK, [0, 0.44, -0.04], 0.03);
  soft(k, 0.68, 0.46, 0.17, 0.07, SILK, [0, 0.66, 0.26], 0.02, [-0.16, 0, 0]);
  for (const s of [-1, 1]) {
    soft(k, 0.11, 0.22, 0.62, 0.05, SILK, [s * 0.31, 0.52, -0.01], 0.02);
    k.cyl(0.065, 0.065, 0.62, SILK, [s * 0.32, 0.63, -0.01], [H, 0, 0], 12);
  }
  /* the fringe: tassels of silk round the front and the sides, from the skirt's band almost to the floor */
  k.box(0.74, 0.05, 0.7, FRINGE, [0, 0.145, 0]);
  for (let i = 0; i < 18; i++) {
    const x = -0.35 + (i / 17) * 0.7;
    k.box(0.022, 0.1, 0.012, FRINGE, [x, 0.07, -0.352]);
    if (i % 2 === 0) for (const s of [-1, 1]) k.box(0.012, 0.1, 0.022, FRINGE, [s * 0.372, 0.07, -0.34 + (i / 17) * 0.68]);
  }
  for (const [x, z] of [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]] as const) bun(k, x, z, LACQUER, 0.06);
  return k.done();
}

/** the soft sofa of the same set: a long seat in two cushions, a low padded back, rolled arms, two loose cushions, the fringe */
export function sofaSilkGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 1.62;
  soft(k, W, 0.3, 0.74, 0.06, SILK_DARK, [0, 0.27, 0]);
  for (const s of [-1, 1]) soft(k, W / 2 - 0.12, 0.12, 0.58, 0.05, SILK, [s * (W / 4 - 0.03), 0.44, -0.05], 0.03);
  soft(k, W - 0.1, 0.42, 0.18, 0.07, SILK, [0, 0.64, 0.28], 0.02, [-0.14, 0, 0]);
  for (const s of [-1, 1]) {
    soft(k, 0.12, 0.24, 0.66, 0.05, SILK, [s * (W / 2 - 0.06), 0.52, -0.01], 0.02);
    k.cyl(0.07, 0.07, 0.66, SILK, [s * (W / 2 - 0.05), 0.64, -0.01], [H, 0, 0], 12);
    /* a loose cushion leant in each corner (photograph No. 29) */
    soft(k, 0.36, 0.34, 0.12, 0.06, SILK_DARK, [s * (W / 2 - 0.3), 0.66, 0.14], 0.03, [-0.35, s * 0.2, 0]);
  }
  k.box(W + 0.02, 0.05, 0.76, FRINGE, [0, 0.145, 0]);
  for (let i = 0; i < 34; i++) k.box(0.022, 0.1, 0.012, FRINGE, [-W / 2 + 0.03 + (i / 33) * (W - 0.06), 0.07, -0.382]);
  for (const x of [-W / 2 + 0.08, 0, W / 2 - 0.08]) for (const z of [-0.3, 0.3]) bun(k, x, z, LACQUER, 0.06);
  return k.done();
}

/** an armchair of the «modern» style in mahogany: square legs tapering down, a soft seat, a high back of straight slats (p. 156) */
export function armchairModernGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.58, D = 0.54;
  for (const sx of [-1, 1]) {
    tapered(k, sx * (W / 2 - 0.03), -D / 2 + 0.03, 0.42, 0.045, 0.03, MAHOGANY);
    /* the back legs go on up as the posts of the back */
    k.rod([sx * (W / 2 - 0.03), 0, D / 2 - 0.03], [sx * (W / 2 - 0.035), 1.12, D / 2 + 0.03], 0.042, MAHOGANY);
    /* the arm on its post */
    k.rod([sx * (W / 2 - 0.03), 0.42, -D / 2 + 0.03], [sx * (W / 2 - 0.03), 0.66, -D / 2 + 0.06], 0.035, MAHOGANY);
    plank(k, 0.06, 0.03, D + 0.06, MAHOGANY, [sx * (W / 2 - 0.03), 0.675, 0.02]);
  }
  plank(k, W, 0.07, D, MAHOGANY, [0, 0.39, 0]);
  soft(k, W - 0.06, 0.09, D - 0.06, 0.035, LEATHER, [0, 0.46, -0.01], 0.02);
  plank(k, W - 0.04, 0.08, 0.035, MAHOGANY, [0, 1.06, D / 2 + 0.025]);
  for (let i = 0; i < 5; i++) k.rod([-0.16 + i * 0.08, 0.5, D / 2 + 0.005], [-0.16 + i * 0.08, 1.02, D / 2 + 0.025], 0.022, MAHOGANY);
  return k.done();
}

/** an oak chair of the dining room's set: turned front legs, the back legs going up into posts with knobs, a seat and a high back of
 *  woven cane, a carved crest rail (photographs No. 30 and 31; «съ плетеными спинками и сидѣньемъ», p. 156) */
export function chairCaneGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.44, D = 0.42, C = OAK_LIGHT;
  for (const s of [-1, 1]) {
    turned(k, s * (W / 2 - 0.03), -D / 2 + 0.03, 0.43, 0.026, C);
    k.rod([s * (W / 2 - 0.03), 0, D / 2 - 0.03], [s * (W / 2 - 0.03), 1.08, D / 2 + 0.03], 0.034, C);
    knob(k, 0.022, C, [s * (W / 2 - 0.03), 1.1, D / 2 + 0.035]);
    k.rod([s * (W / 2 - 0.03), 0.12, -D / 2 + 0.03], [s * (W / 2 - 0.03), 0.12, D / 2 - 0.03], 0.018, C);
  }
  plank(k, W, 0.04, D, C, [0, 0.41, 0]);
  woven(k, W - 0.08, D - 0.08, [0, 0.432, 0], [H, 0, 0]);
  /* the back: a cane panel between the posts under a crest carved in a low arch */
  woven(k, W - 0.1, 0.36, [0, 0.72, D / 2 + 0.012], [-0.08, 0, 0]);
  plank(k, W - 0.04, 0.03, 0.03, C, [0, 0.53, D / 2 - 0.005]);
  k.put(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16, 1, false, -0.85, 1.7).rotateX(H).scale(1, 0.32, 1), C, [0, 0.94, D / 2 + 0.035]);
  plank(k, W - 0.04, 0.06, 0.032, C, [0, 0.93, D / 2 + 0.03]);
  return k.done();
}

/** the armchair of the same set: the chair widened, with arms on turned posts */
export function armchairCaneGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.58, D = 0.48, C = OAK_LIGHT;
  for (const s of [-1, 1]) {
    turned(k, s * (W / 2 - 0.03), -D / 2 + 0.03, 0.43, 0.03, C);
    k.rod([s * (W / 2 - 0.03), 0, D / 2 - 0.03], [s * (W / 2 - 0.03), 1.1, D / 2 + 0.03], 0.038, C);
    knob(k, 0.025, C, [s * (W / 2 - 0.03), 1.12, D / 2 + 0.035]);
    turned(k, s * (W / 2 - 0.03), -D / 2 + 0.04, 0.24, 0.022, C, 0.43);
    plank(k, 0.06, 0.03, D + 0.02, C, [s * (W / 2 - 0.03), 0.68, 0.0]);
    woven(k, D - 0.12, 0.18, [s * (W / 2 - 0.03), 0.55, 0.02], [0, H, 0]);
  }
  plank(k, W, 0.045, D, C, [0, 0.41, 0]);
  woven(k, W - 0.1, D - 0.1, [0, 0.435, 0], [H, 0, 0]);
  woven(k, W - 0.12, 0.38, [0, 0.74, D / 2 + 0.012], [-0.08, 0, 0]);
  k.put(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 16, 1, false, -0.85, 1.7).rotateX(H).scale(1, 0.3, 1), C, [0, 0.97, D / 2 + 0.035]);
  plank(k, W - 0.04, 0.06, 0.032, C, [0, 0.96, D / 2 + 0.03]);
  return k.done();
}

/** a birch chair with a woven seat and a carved back: a pierced splat between a curved top rail and a low rail («три березовыхъ съ
 *  плетенымъ сидѣньемъ и рѣзной спинкой стула», p. 156; the commandant's four «съ вѣнскими сидѣньями и рѣзными спинками», p. 155) */
export function chairBirchGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.42, D = 0.42, C = BIRCH;
  for (const s of [-1, 1]) {
    turned(k, s * (W / 2 - 0.03), -D / 2 + 0.03, 0.43, 0.024, C);
    k.rod([s * (W / 2 - 0.03), 0, D / 2 - 0.03], [s * (W / 2 - 0.04), 0.9, D / 2 + 0.04], 0.03, C);
  }
  plank(k, W, 0.04, D, C, [0, 0.41, 0]);
  /* the Viennese seat: a round of cane in the square frame */
  k.cyl(0.17, 0.17, 0.012, CANE, [0, 0.432, 0], undefined, 18);
  /* the back: a top rail bowed back, a low rail, a splat in the shape of a vase pierced in its middle */
  k.put(new THREE.TorusGeometry(0.6, 0.022, 5, 12, 0.6).rotateZ(H - 0.3).rotateX(H).scale(1, 1, 0.25), C, [0, 0.89, D / 2 - 0.11]);
  plank(k, W - 0.06, 0.03, 0.025, C, [0, 0.56, D / 2 + 0.01]);
  const splat = new THREE.Shape();
  splat.moveTo(-0.04, 0); splat.bezierCurveTo(-0.11, 0.08, -0.03, 0.14, -0.07, 0.24); splat.bezierCurveTo(-0.09, 0.3, -0.03, 0.3, 0, 0.3);
  splat.bezierCurveTo(0.03, 0.3, 0.09, 0.3, 0.07, 0.24); splat.bezierCurveTo(0.03, 0.14, 0.11, 0.08, 0.04, 0); splat.closePath();
  const hole = new THREE.Path(); hole.absellipse(0, 0.17, 0.018, 0.045, 0, Math.PI * 2, false, 0); splat.holes.push(hole);
  k.put(new THREE.ExtrudeGeometry(splat, { depth: 0.016, bevelEnabled: false, curveSegments: 6 }), C, [0, 0.575, D / 2 + 0.01], [-0.1, 0, 0]);
  return k.done();
}

/** a chair with a seat of red cretonne, its back and legs black and carved (the Grand Duchesses' room, p. 162; photograph No. 28) */
export function chairCretonneGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.44, D = 0.44;
  for (const s of [-1, 1]) {
    turned(k, s * (W / 2 - 0.03), -D / 2 + 0.03, 0.4, 0.026, BLACK);
    k.rod([s * (W / 2 - 0.03), 0, D / 2 - 0.03], [s * (W / 2 - 0.035), 1.02, D / 2 + 0.03], 0.032, BLACK);
    knob(k, 0.02, BLACK, [s * (W / 2 - 0.035), 1.04, D / 2 + 0.03]);
  }
  plank(k, W, 0.06, D, BLACK, [0, 0.38, 0]);
  soft(k, W - 0.02, 0.08, D - 0.02, 0.03, CRETONNE, [0, 0.45, -0.005], 0.025);
  /* the carved back: a frame with a fret of crossing bars and a crest with three knobs */
  plank(k, W - 0.05, 0.05, 0.03, BLACK, [0, 0.97, D / 2 + 0.025]);
  plank(k, W - 0.05, 0.03, 0.03, BLACK, [0, 0.58, D / 2 + 0.01]);
  for (const a of [-0.6, 0.6]) k.rod([-0.14 * Math.sign(a), 0.6, D / 2 + 0.012], [0.14 * Math.sign(a), 0.95, D / 2 + 0.024], 0.018, BLACK);
  k.ring(0.07, 0.012, BLACK, [0, 0.775, D / 2 + 0.018]);
  for (const x of [-0.12, 0, 0.12]) knob(k, 0.018, BLACK, [x, 1.01 + (x ? 0 : 0.02), D / 2 + 0.025]);
  return k.done();
}

/** the armchair of the same kind: wider, the arms on turned posts, the back padded in cretonne inside its black carved frame */
function armchairCretonne(cover: boolean): THREE.BufferGeometry {
  const k = new Kit(), W = 0.62, D = 0.56;
  for (const s of [-1, 1]) {
    turned(k, s * (W / 2 - 0.035), -D / 2 + 0.035, 0.4, 0.03, BLACK);
    k.rod([s * (W / 2 - 0.035), 0, D / 2 - 0.035], [s * (W / 2 - 0.04), 1.0, D / 2 + 0.02], 0.038, BLACK);
    knob(k, 0.024, BLACK, [s * (W / 2 - 0.04), 1.025, D / 2 + 0.02]);
    turned(k, s * (W / 2 - 0.035), -D / 2 + 0.05, 0.25, 0.024, BLACK, 0.42);
    plank(k, 0.07, 0.035, D + 0.04, BLACK, [s * (W / 2 - 0.035), 0.685, 0]);
    soft(k, 0.05, 0.06, D - 0.12, 0.02, CRETONNE, [s * (W / 2 - 0.035), 0.725, 0.01], 0.015);
  }
  plank(k, W, 0.06, D, BLACK, [0, 0.38, 0]);
  soft(k, W - 0.08, 0.1, D - 0.06, 0.04, CRETONNE, [0, 0.46, -0.01], 0.03);
  plank(k, W - 0.06, 0.06, 0.035, BLACK, [0, 0.95, D / 2 + 0.02]);
  soft(k, W - 0.14, 0.4, 0.07, 0.03, CRETONNE, [0, 0.72, D / 2 - 0.01], 0.015, [-0.08, 0, 0]);
  if (cover) {
    /* a linen cover over the back, embroidered in red thread (p. 162): it hangs a little below the padding */
    soft(k, W - 0.13, 0.42, 0.085, 0.04, LINEN, [0, 0.71, D / 2 - 0.005], 0.012, [-0.08, 0, 0]);
    for (const y of [0.55, 0.85]) k.box(W - 0.2, 0.007, 0.088, 0xb8443c, [0, y, D / 2 - 0.005 - (y - 0.7) * 0.08], [-0.08, 0, 0]);
  }
  for (const x of [-0.16, 0, 0.16]) knob(k, 0.02, BLACK, [x, 0.99 + (x ? 0 : 0.02), D / 2 + 0.02]);
  return k.done();
}
export const armchairCretonneGeometry = () => armchairCretonne(false), armchairCoveredGeometry = () => armchairCretonne(true);

/** a garden couch of woven reed and cane with two arms and a back that lets down (p. 156; photograph No. 29) */
export function couchCaneGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 1.75, D = 0.66, C = 0xb8955a;
  for (const [x, z] of [[-L / 2 + 0.04, -D / 2 + 0.04], [L / 2 - 0.04, -D / 2 + 0.04], [-L / 2 + 0.04, D / 2 - 0.04], [L / 2 - 0.04, D / 2 - 0.04]] as const) {
    k.stick([x, 0, z], [x, 0.72, z], 0.024, 0.022, C, 8);
  }
  for (const s of [-1, 1]) {
    k.stick([-L / 2, 0.4, s * (D / 2 - 0.04)], [L / 2, 0.4, s * (D / 2 - 0.04)], 0.022, 0.022, C, 8);
    /* the arm: a rolled cane bar at elbow height, the side woven */
    k.stick([s * (L / 2 - 0.04), 0.66, -D / 2], [s * (L / 2 - 0.04), 0.66, D / 2], 0.03, 0.03, C, 8);
    woven(k, D - 0.1, 0.24, [s * (L / 2 - 0.04), 0.53, 0], [0, H, 0], 0xc8a46a);
  }
  woven(k, L - 0.1, D - 0.08, [0, 0.42, 0], [H, 0, 0], 0xc8a46a);
  /* the back, let down to lean back, in its frame of bent cane */
  k.group((g) => {
    woven(g, L - 0.14, 0.48, [0, 0.24, 0], undefined, 0xc8a46a);
    g.stick([-L / 2 + 0.07, 0, 0], [-L / 2 + 0.07, 0.5, 0], 0.02, 0.02, C, 8).stick([L / 2 - 0.07, 0, 0], [L / 2 - 0.07, 0.5, 0], 0.02, 0.02, C, 8);
    g.stick([-L / 2 + 0.07, 0.5, 0], [L / 2 - 0.07, 0.5, 0], 0.024, 0.024, C, 8);
  }, [0, 0.44, D / 2 - 0.03], [-0.42, 0, 0]);
  for (const x of [-0.4, 0.4]) k.stick([x, 0.05, -D / 2 + 0.04], [x, 0.05, D / 2 - 0.04], 0.015, 0.015, C, 6);
  return k.done();
}

/** a large Turkish divan without a back: a deep mattress on a low plinth, a round bolster at each end and one cushion, in faded olive
 *  hemp stuff (the commandant's room, p. 154) */
export function divanTurkishGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 2.25, D = 0.85, C = 0x6a6a3a;
  plank(k, L, 0.12, D, OAK_DARK, [0, 0.06, 0]);
  soft(k, L - 0.02, 0.28, D - 0.02, 0.08, C, [0, 0.26, 0], 0.03);
  for (const s of [-1, 1]) {
    k.put(cushion(0.28, 0.28, D - 0.1, 0.13).rotateY(0), C, [s * (L / 2 - 0.16), 0.52, 0]);
    k.cyl(0.13, 0.13, 0.015, 0x5a5a30, [s * (L / 2 - 0.02), 0.52, 0], [0, 0, H], 14);
  }
  soft(k, 0.62, 0.36, 0.16, 0.07, 0x74743e, [0.25, 0.58, D / 2 - 0.14], 0.03, [-0.25, 0.1, 0]);
  for (const x of [-L / 2 + 0.1, 0, L / 2 - 0.1]) for (const z of [-D / 2 + 0.08, D / 2 - 0.08]) bun(k, x, z, OAK_DARK, 0.06);
  return k.done();
}

/* ———— beds ———— */

/** an iron bedstead of the «Warsaw» type: black tubes, nickelled knobs on the posts, the head higher than the foot, bars between the
 *  rails; a sprung net, a mattress, a pillow and a blanket laid smooth (the commandant's, p. 153; the parents' beds were taken away
 *  before the inventory — p. 164 does not describe them). Head towards +z. */
export function bedIronGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.96, L = 1.98;
  const end = (z: number, h: number, bars: number) => {
    for (const s of [-1, 1]) {
      k.stick([s * W / 2, 0, z], [s * W / 2, h, z], 0.018, 0.018, IRON, 8);
      knob(k, 0.03, NICKEL, [s * W / 2, h + 0.02, z]);
    }
    for (const y of [0.32, h - 0.04]) k.stick([-W / 2, y, z], [W / 2, y, z], 0.013, 0.013, IRON, 6);
    k.put(new THREE.TorusGeometry(W / 2, 0.012, 5, 18, Math.PI).scale(1, 0.18, 1), IRON, [0, h - 0.04, z]);
    for (let i = 1; i <= bars; i++) { const x = -W / 2 + (i / (bars + 1)) * W; k.stick([x, 0.32, z], [x, h - 0.04, z], 0.007, 0.007, IRON, 5); }
  };
  end(L / 2, 1.22, 9); end(-L / 2, 0.92, 7);
  for (const s of [-1, 1]) k.stick([s * W / 2, 0.36, -L / 2], [s * W / 2, 0.36, L / 2], 0.014, 0.014, IRON, 6);
  k.box(W - 0.04, 0.01, L - 0.04, 0x5a5a58, [0, 0.36, 0]);
  soft(k, W - 0.06, 0.14, L - 0.08, 0.05, 0xe8e2d4, [0, 0.44, 0], 0.01);
  soft(k, 0.66, 0.13, 0.4, 0.06, 0xf2eee6, [0, 0.55, L / 2 - 0.28], 0.04, [0.12, 0, 0]);
  /* the blanket over the lower two thirds, turned down at its head, hanging a little at the sides */
  soft(k, W - 0.02, 0.05, 1.42, 0.022, 0xd8d0c0, [0, 0.51, -0.24], 0.012);
  soft(k, W - 0.02, 0.02, 0.18, 0.01, 0xf2eee6, [0, 0.54, 0.4]);
  for (const s of [-1, 1]) k.box(0.012, 0.14, 1.42, 0xd8d0c0, [s * (W / 2 - 0.005), 0.45, -0.24]);
  return k.done();
}

/** a folding camp bed: crossed wooden legs at the foot, the middle and the head, two side rails, the canvas sagging between them, a
 *  pillow and a grey blanket (the head of a camp bed lay on the pine cupboard in the hall, p. 152; a cover from the back of a folding bed
 *  in the passage room, p. 160). Head towards +z. */
export function campBedGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.7, L = 1.9, T = 0x8a6e4a, y = 0.42;
  for (const z of [-L / 2 + 0.08, 0, L / 2 - 0.08]) {
    k.stick([-W / 2 + 0.02, 0, z], [W / 2 - 0.02, y, z], 0.016, 0.016, T, 6).stick([W / 2 - 0.02, 0, z], [-W / 2 + 0.02, y, z], 0.016, 0.016, T, 6);
    k.stick([-W / 2, 0.015, z], [W / 2, 0.015, z], 0.012, 0.012, T, 5);
  }
  for (const s of [-1, 1]) k.stick([s * W / 2, y, -L / 2], [s * W / 2, y, L / 2], 0.022, 0.022, T, 7);
  /* the canvas: a sheet drooping between the rails */
  const sheet = new THREE.PlaneGeometry(W, L, 6, 6).rotateX(-H), p = sheet.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (W / 2), v = p.getZ(i) / (L / 2); p.setY(i, -0.05 * (1 - u * u) * (1 - 0.4 * v * v)); }
  sheet.computeVertexNormals();
  k.put(sheet, 0x9a9070, [0, y + 0.005, 0]);
  soft(k, 0.5, 0.11, 0.32, 0.05, 0xeeeae0, [0, y + 0.03, L / 2 - 0.26], 0.03);
  soft(k, W + 0.04, 0.04, 1.3, 0.02, 0x8a8478, [0, y - 0.01, -0.25], 0.025);
  /* R-17: the blanket is tucked under the rails, a hand's breadth hanging: below the frame the crossed legs stand clear (it hung 16 cm and
     read from a step away as a solid side down to the floor) */
  for (const s of [-1, 1]) k.box(0.012, 0.06, 1.3, 0x8a8478, [s * (W / 2 + 0.02), y - 0.03, -0.25]);
  return k.done();
}

/* ———— tables ———— */

/** the long oak dining table drawn together: a thick top with a moulded edge, a carved apron of gadroons, at each end two baluster legs
 *  on scrolled feet joined by an arch, a stretcher along its length with a turned finial in its middle (photograph No. 30; p. 156) */
export function tableDiningGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 3.0, D = 1.3, C = OAK_LIGHT, h = 0.76;
  plank(k, L, 0.05, D, C, [0, h - 0.025, 0]);
  plank(k, L - 0.04, 0.025, D - 0.04, 0x8a6a40, [0, h - 0.06, 0]);
  for (const s of [-1, 1]) {
    plank(k, L - 0.2, 0.09, 0.04, C, [0, h - 0.12, s * (D / 2 - 0.08)]);
    plank(k, 0.04, 0.09, D - 0.2, C, [s * (L / 2 - 0.08), h - 0.12, 0]);
    for (let i = 0; i < 22; i++) k.put(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 6, 1, false, 0, Math.PI).rotateY(s < 0 ? Math.PI : 0), 0x8a6a40,
      [-L / 2 + 0.25 + (i / 21) * (L - 0.5), h - 0.12, s * (D / 2 - 0.06)]);
  }
  for (const sx of [-1, 1]) {
    const x = sx * (L / 2 - 0.3);
    for (const sz of [-1, 1]) {
      const z = sz * (D / 2 - 0.22);
      k.lathe([[0.001, 0.07], [0.07, 0.07], [0.075, 0.1], [0.05, 0.15], [0.065, 0.24], [0.1, 0.36], [0.085, 0.44], [0.05, 0.5], [0.07, 0.53], [0.05, 0.56], [0.06, 0.6], [0.06, h - 0.16]], C, [x, 0, z], 0, 12);
      /* the scrolled foot */
      k.put(new THREE.TorusGeometry(0.05, 0.022, 6, 10, Math.PI).rotateY(H), C, [x, 0.05, z + sz * 0.05]);
      k.box(0.09, 0.07, 0.24, C, [x, 0.035, z + sz * 0.04]);
    }
    /* the arch between the two legs of an end, and the pendant under it */
    k.put(new THREE.TorusGeometry((D - 0.44) / 2, 0.03, 6, 14, Math.PI).rotateY(H), C, [x, 0.2, 0]);
    k.lathe([[0.001, 0], [0.03, 0.02], [0.04, 0.07], [0.02, 0.11], [0.03, 0.14], [0.001, 0.16]], C, [x, 0.33, 0], 0, 10);
  }
  k.box(L - 0.6, 0.06, 0.07, C, [0, 0.18, 0]);
  k.lathe([[0.001, 0.21], [0.05, 0.22], [0.08, 0.3], [0.05, 0.38], [0.06, 0.42], [0.001, 0.46]], C, [0, 0, 0], 0, 12);
  return k.done();
}

/** a plain oak table on four turned legs under its apron, `L` by `D`, its top at `h` */
function legged(L: number, D: number, h: number, C: number, r: number, drawer = false): Kit {
  const k = new Kit();
  plank(k, L, 0.035, D, C, [0, h - 0.0175, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) turned(k, sx * (L / 2 - 0.06), sz * (D / 2 - 0.06), h - 0.035, r, C);
  for (const s of [-1, 1]) { plank(k, L - 0.14, 0.09, 0.025, C, [0, h - 0.08, s * (D / 2 - 0.06)]); plank(k, 0.025, 0.09, D - 0.14, C, [s * (L / 2 - 0.06), h - 0.08, 0]); }
  if (drawer) { k.box(L * 0.45, 0.06, 0.006, C, [0, h - 0.08, -D / 2 + 0.045]); knob(k, 0.012, BRASS, [0, h - 0.08, -D / 2 + 0.04]); }
  return k;
}
/** the commandant's oak dining table, drawn together (p. 155) */
export const tableOakGeometry = () => legged(1.6, 0.9, 0.76, OAK_LIGHT, 0.04).done();
/** a small table on four turned legs with a drawer («оклеенный дубомъ столикъ… съ четырьмя точеными ножками», p. 166) */
export const tableSmallGeometry = () => legged(0.56, 0.6, 0.73, 0x7a5a38, 0.028, true).done();

/** a small round table on a turned pillar and three feet (photograph No. 31) */
export function tableRoundGeometry(): THREE.BufferGeometry {
  const k = new Kit(), C = 0x5a3a24;
  k.cyl(0.3, 0.3, 0.025, C, [0, 0.7, 0], undefined, 24).cyl(0.29, 0.28, 0.02, 0x4a2e1c, [0, 0.68, 0], undefined, 24);
  k.lathe([[0.001, 0.12], [0.05, 0.12], [0.03, 0.2], [0.028, 0.36], [0.045, 0.46], [0.03, 0.52], [0.035, 0.67], [0.001, 0.67]], C, [0, 0, 0], 0, 10);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    k.stick([0.03 * Math.sin(a), 0.14, 0.03 * Math.cos(a)], [0.22 * Math.sin(a), 0.01, 0.22 * Math.cos(a)], 0.022, 0.016, C, 6);
  }
  return k.done();
}
/** a round table painted dark brown on six turned legs (Demidova's room, p. 159) */
export function tableRound6Geometry(): THREE.BufferGeometry {
  const k = new Kit(), C = 0x3a2418, R = 0.5;
  k.cyl(R, R, 0.03, C, [0, 0.725, 0], undefined, 32).cyl(R - 0.03, R - 0.03, 0.08, C, [0, 0.67, 0], undefined, 24);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; turned(k, (R - 0.08) * Math.sin(a), (R - 0.08) * Math.cos(a), 0.63, 0.03, C); }
  k.ring(R - 0.14, 0.012, C, [0, 0.14, 0], [H, 0, 0]);
  return k.done();
}
/** the octagonal drawing-room table, lacquered brown, on four legs joined by a cross-stretcher (p. 156) */
export function tableOctagonGeometry(): THREE.BufferGeometry {
  const k = new Kit(), C = LACQUER;
  k.put(new THREE.CylinderGeometry(0.45, 0.45, 0.035, 8, 1).rotateY(Math.PI / 8), C, [0, 0.7, 0]);
  k.put(new THREE.CylinderGeometry(0.4, 0.4, 0.07, 8, 1).rotateY(Math.PI / 8), C, [0, 0.645, 0]);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i / 4) * Math.PI * 2, x = 0.3 * Math.sin(a), z = 0.3 * Math.cos(a);
    turned(k, x, z, 0.62, 0.03, C);
  }
  k.rod([-0.21, 0.15, -0.21], [0.21, 0.15, 0.21], 0.025, C).rod([0.21, 0.15, -0.21], [-0.21, 0.15, 0.21], 0.025, C);
  return k.done();
}
/** a card table opened out: green baize in a banded top, four slender tapering legs (the commandant's, p. 154) */
export function tableCardGeometry(): THREE.BufferGeometry {
  const k = new Kit(), C = 0x3a2418, S = 0.86;
  plank(k, S, 0.03, S, C, [0, 0.745, 0]);
  k.box(S - 0.08, 0.004, S - 0.08, BAIZE, [0, 0.762, 0]);
  for (const s of [-1, 1]) { plank(k, S - 0.1, 0.08, 0.02, C, [0, 0.69, s * (S / 2 - 0.05)]); plank(k, 0.02, 0.08, S - 0.1, C, [s * (S / 2 - 0.05), 0.69, 0]); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tapered(k, sx * (S / 2 - 0.05), sz * (S / 2 - 0.05), 0.73, 0.04, 0.022, C);
  return k.done();
}
/** a table under a white cloth that falls in soft folds (the table laid for the service, p. 144); under it, the feet of its legs */
export function tableClothGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.9, D = 0.7, h = 0.86, drop = 0.5;
  plank(k, W, 0.03, D, 0x5a3a24, [0, h - 0.015, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) turned(k, sx * (W / 2 - 0.05), sz * (D / 2 - 0.05), h - 0.03, 0.028, 0x5a3a24);
  k.box(W + 0.04, 0.006, D + 0.04, 0xf2eee4, [0, h + 0.003, 0]);
  /* the hanging sides: each a strip folded in a few waves, longer at the corners */
  const side = (len: number, at: V3, turn: number) => {
    const g = new THREE.PlaneGeometry(len, drop, 14, 3), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), down = (drop / 2 - y) / drop; p.setZ(i, 0.018 * Math.sin((x / len) * Math.PI * 7) * down); }
    g.computeVertexNormals();
    k.put(g, 0xf2eee4, at, [0, turn, 0]);
  };
  side(W + 0.04, [0, h - drop / 2, -D / 2 - 0.022], Math.PI); side(W + 0.04, [0, h - drop / 2, D / 2 + 0.022], 0);
  side(D + 0.04, [-W / 2 - 0.022, h - drop / 2, 0], -H); side(D + 0.04, [W / 2 + 0.022, h - drop / 2, 0], H);
  return k.done();
}

/* ———— desks ———— */

/** a large writing desk on two pedestals of drawers, its top under dark green cloth, oak finished as mahogany (p. 156; photograph No. 29) */
export function deskPedestalGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 1.6, D = 0.85, C = MAHOGANY, h = 0.76;
  plank(k, L, 0.04, D, C, [0, h - 0.02, 0]);
  k.box(L - 0.12, 0.004, D - 0.12, 0x1e3a28, [0, h + 0.002, 0]);
  for (const s of [-1, 1]) {
    const x = s * (L / 2 - 0.25);
    plank(k, 0.46, 0.06, D - 0.04, C, [x, 0.03, 0]);
    plank(k, 0.44, h - 0.1, D - 0.08, C, [x, 0.06 + (h - 0.1) / 2, 0]);
    for (let i = 0; i < 4; i++) {
      const y = 0.12 + i * 0.15;
      k.box(0.38, 0.13, 0.012, 0x6a3422, [x, y + 0.065, -D / 2 + 0.035]);
      knob(k, 0.012, BRASS, [x, y + 0.065, -D / 2 + 0.025]);
    }
  }
  plank(k, L - 0.96, 0.08, D - 0.1, C, [0, h - 0.08, 0]);
  k.box(0.5, 0.06, 0.012, 0x6a3422, [0, h - 0.08, -D / 2 + 0.045]);
  return k.done();
}
/** a writing desk of the office kind on four turned legs, green cloth on its top, two drawers in its apron (p. 164) */
export function deskOfficeGeometry(): THREE.BufferGeometry {
  const k = legged(1.3, 0.7, 0.76, 0x4a3020, 0.035);
  k.box(1.2, 0.004, 0.6, BAIZE, [0, 0.762, 0]);
  for (const x of [-0.32, 0.32]) { k.box(0.5, 0.07, 0.006, 0x5a3a28, [x, 0.68, -0.32]); knob(k, 0.012, BRASS, [x, 0.68, -0.326]); }
  return k.done();
}
/** a small lady's writing desk on slender legs, a low gallery at its back and a green blotter (p. 155) */
export function deskLadyGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 0.8, D = 0.52, C = 0x5a2a1a, h = 0.74;
  plank(k, L, 0.03, D, C, [0, h - 0.015, 0]);
  k.box(L - 0.12, 0.004, D - 0.14, 0x3a6a3a, [0, h + 0.002, -0.02]);
  plank(k, L - 0.08, 0.1, D - 0.08, C, [0, h - 0.08, 0]);
  for (const x of [-0.18, 0.18]) { k.box(0.3, 0.07, 0.006, 0x6a3422, [x, h - 0.08, -D / 2 + 0.035]); knob(k, 0.01, BRASS, [x, h - 0.08, -D / 2 + 0.03]); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tapered(k, sx * (L / 2 - 0.05), sz * (D / 2 - 0.05), h - 0.13, 0.035, 0.018, C);
  /* the gallery: a back board and two small shelves for letters */
  plank(k, L, 0.16, 0.018, C, [0, h + 0.08, D / 2 - 0.02]);
  for (const s of [-1, 1]) plank(k, 0.018, 0.12, 0.12, C, [s * (L / 2 - 0.01), h + 0.06, D / 2 - 0.08]);
  plank(k, L - 0.02, 0.014, 0.12, C, [0, h + 0.12, D / 2 - 0.08]);
  return k.done();
}

/* ———— cases ———— */

/** a panel door: a frame of four rails with a raised panel, and a knob */
function door(k: Kit, w: number, h: number, at: V3, C: number, panel: number, knobAt: number, carved = false) {
  const [x, y, z] = at;
  k.box(w, h, 0.02, C, [x, y + h / 2, z]);
  k.put(cushion(w - 0.1, h - 0.1, 0.02, 0.01), panel, [x, y + h / 2, z - 0.012]);
  if (carved) {
    /* a carved ornament in the panel's middle: a cartouche with a vase on it (photograph No. 30) */
    k.put(cushion(Math.min(0.14, w * 0.4), Math.min(0.2, h * 0.35), 0.02, 0.01, 0.006), 0x6a4a2c, [x, y + h / 2, z - 0.024]);
    k.lathe([[0.001, 0], [0.025, 0.01], [0.035, 0.05], [0.02, 0.09], [0.028, 0.11], [0.001, 0.12]], 0x5a3a22, [x, y + h / 2 - 0.06, z - 0.036], 0, 8);
  }
  knob(k, 0.013, BRASS, [x + knobAt, y + h / 2, z - 0.025]);
}

/** the light oak buffet: three panelled doors below, three drawers over them, an open counter, three carved doors above set back,
 *  a cornice with a crest (p. 157—158; photograph No. 30) */
export function buffetGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 2.3, D = 0.62, C = OAK_LIGHT, P = 0xa88456;
  plank(k, W, 0.08, D, 0x7a5a38, [0, 0.04, 0]);
  plank(k, W - 0.02, 0.8, D - 0.04, C, [0, 0.48, 0.01]);
  for (let i = 0; i < 3; i++) door(k, W / 3 - 0.04, 0.68, [-W / 3 + i * (W / 3), 0.13, -D / 2 + 0.01], C, P, i === 2 ? -0.28 : 0.28, true);
  for (let i = 0; i < 3; i++) { k.box(W / 3 - 0.06, 0.08, 0.02, P, [-W / 3 + i * (W / 3), 0.84, -D / 2 + 0.0]); knob(k, 0.012, BRASS, [-W / 3 + i * (W / 3), 0.84, -D / 2 - 0.012]); }
  plank(k, W + 0.04, 0.05, D + 0.02, C, [0, 0.925, 0]);
  /* the open counter: its back board, the two side posts turned like columns */
  plank(k, W - 0.08, 0.3, 0.02, 0x8a6440, [0, 1.1, D / 2 - 0.04]);
  for (const s of [-1, 1]) turned(k, s * (W / 2 - 0.06), 0.1, 0.32, 0.04, C, 0.95);
  plank(k, W - 0.04, 1.1, 0.42, C, [0, 1.85, 0.08]);
  for (let i = 0; i < 3; i++) door(k, W / 3 - 0.05, 0.98, [-W / 3 + i * (W / 3), 1.31, -0.13], C, P, i === 2 ? -0.28 : 0.28, true);
  plank(k, W + 0.06, 0.07, 0.5, C, [0, 2.44, 0.08]);
  plank(k, W + 0.1, 0.04, 0.54, 0x8a6440, [0, 2.49, 0.08]);
  /* the crest: a low pediment with a carved cartouche between two scrolls */
  k.put(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 18, 1, false, -0.7, 1.4).rotateX(H).scale(1, 0.32, 1), C, [0, 2.5, -0.15]);
  for (const s of [-1, 1]) k.arc(0.06, 0.018, C, [s * 0.62, 2.56, -0.15], undefined, Math.PI * 1.5);
  return k.done();
}

/** a low cupboard with two panelled doors, a plinth and a moulded top (the commandant's linden cupboard, p. 153; the dining room's) */
export function cupboardLowGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.8, D = 0.45, h = 0.98, C = 0xb89a68;
  plank(k, W, 0.07, D, 0x8a6a44, [0, 0.035, 0]);
  plank(k, W - 0.02, h - 0.1, D - 0.03, C, [0, 0.07 + (h - 0.1) / 2, 0.01]);
  for (const s of [-1, 1]) door(k, W / 2 - 0.04, h - 0.18, [s * (W / 4), 0.11, -D / 2 + 0.01], C, 0xc8aa78, -s * (W / 4 - 0.06));
  plank(k, W + 0.04, 0.035, D + 0.03, 0x9a7a4e, [0, h - 0.015, 0]);
  return k.done();
}

/** a wardrobe finished as walnut: a plinth, two tall panelled leaves, a cornice (the parents' room, «гардеробъ съ двумя створчатыми дверками», p. 166) */
export function wardrobeGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 1.08, D = 0.58, h = 2.16, C = WALNUT;
  plank(k, W + 0.02, 0.1, D + 0.02, 0x3a2418, [0, 0.05, 0]);
  plank(k, W, h - 0.22, D, C, [0, 0.1 + (h - 0.22) / 2, 0]);
  /* two tall leaves, each with a long panel over a short one */
  for (const s of [-1, 1]) {
    k.box(W / 2 - 0.03, 1.76, 0.02, C, [s * (W / 4), 0.14 + 0.88, -D / 2 - 0.005]);
    k.put(cushion(W / 2 - 0.13, 0.36, 0.02, 0.01), 0x5a3a26, [s * (W / 4), 0.36, -D / 2 - 0.017]);
    k.put(cushion(W / 2 - 0.13, 1.2, 0.02, 0.01), 0x5a3a26, [s * (W / 4), 1.24, -D / 2 - 0.017]);
    knob(k, 0.014, BRASS, [s * 0.05, 1.05, -D / 2 - 0.03]);
  }
  plank(k, W + 0.08, 0.06, D + 0.06, C, [0, h - 0.09, 0]);
  plank(k, W + 0.12, 0.05, D + 0.08, 0x3a2418, [0, h - 0.035, 0]);
  return k.done();
}

/** a glazed bookcase with two doors and two drawers under them; the panes are left open for the books and the glass of the scene (p. 155) */
export function bookcaseGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 1.1, D = 0.45, h = 2.0, C = OAK_DARK;
  plank(k, W + 0.02, 0.1, D + 0.02, 0x3a2418, [0, 0.05, 0]);
  for (const s of [-1, 1]) plank(k, 0.03, h - 0.16, D, C, [s * (W / 2 - 0.015), 0.1 + (h - 0.16) / 2, 0]);
  plank(k, W - 0.06, h - 0.16, 0.015, C, [0, 0.1 + (h - 0.16) / 2, D / 2 - 0.008]);
  plank(k, W - 0.06, 0.4, D - 0.02, C, [0, 0.3, 0]);
  for (const s of [-1, 1]) { k.box(W / 2 - 0.06, 0.15, 0.015, 0x5a3a26, [s * (W / 4), 0.38, -D / 2 + 0.005]); knob(k, 0.012, BRASS, [s * (W / 4), 0.38, -D / 2 - 0.005]); }
  for (const y of [0.5, 0.95, 1.4]) plank(k, W - 0.06, 0.02, D - 0.05, C, [0, y, 0.01]);
  /* the doors' frames and their glazing bars, the glass of the scene behind them */
  for (const s of [-1, 1]) {
    const x = s * (W / 4);
    for (const dx of [-1, 1]) k.box(0.04, 1.36, 0.025, C, [x + dx * (W / 4 - 0.035), 1.18, -D / 2 - 0.005]);
    for (const y of [0.52, 1.84]) k.box(W / 2 - 0.04, 0.045, 0.025, C, [x, y, -D / 2 - 0.005]);
    k.box(0.016, 1.3, 0.016, C, [x, 1.18, -D / 2 - 0.008]);
    knob(k, 0.012, BRASS, [x - s * (W / 4 - 0.06), 1.18, -D / 2 - 0.02]);
  }
  plank(k, W + 0.08, 0.08, D + 0.06, C, [0, h - 0.04, 0]);
  return k.done();
}

/** an étagère of four shelves between carved (turned) columns (the parents' room, p. 165) */
export function etagereGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.7, D = 0.38, C = OAK_DARK;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (W / 2 - 0.03), z = sz * (D / 2 - 0.03);
    for (let i = 0; i < 4; i++) k.lathe([[0.016, 0], [0.024, 0.04], [0.018, 0.1], [0.028, 0.2], [0.018, 0.3], [0.022, 0.38], [0.02, 0.42]], C, [x, 0.05 + i * 0.42, z], 0, 8);
    knob(k, 0.024, C, [x, 1.76, z]);
    bun(k, x, z, C, 0.06);
  }
  for (let i = 0; i < 4; i++) plank(k, W, 0.025, D, C, [0, 0.06 + i * 0.42 + (i ? 0.0 : 0), 0]);
  plank(k, W, 0.025, D, C, [0, 1.73, 0]);
  plank(k, W - 0.04, 0.08, 0.012, C, [0, 1.77, D / 2 - 0.01]);
  return k.done();
}

/** a dressing table on two pedestals, its mirror in a frame between two lamp holders (the parents' room, p. 165). The frame is left
 *  open: the scene's glass stands in it */
export function dressingTableGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.9, D = 0.5, h = 0.78, C = 0x8a6a40;
  plank(k, W, 0.035, D, C, [0, h - 0.0175, 0]);
  for (const s of [-1, 1]) {
    plank(k, 0.28, h - 0.08, D - 0.06, C, [s * (W / 2 - 0.15), (h - 0.08) / 2 + 0.03, 0]);
    for (let i = 0; i < 3; i++) { k.box(0.24, 0.17, 0.01, 0x9a7a4e, [s * (W / 2 - 0.15), 0.15 + i * 0.2, -D / 2 + 0.03]); knob(k, 0.01, BRASS, [s * (W / 2 - 0.15), 0.15 + i * 0.2, -D / 2 + 0.022]); }
    k.box(0.06, 0.04, 0.04, C, [s * (W / 2 - 0.15), 0.01, -D / 2 + 0.05]);
    /* the lamp holder at each side of the glass */
    k.stick([s * 0.42, h, 0.2], [s * 0.42, h + 0.5, 0.2], 0.012, 0.012, BRASS, 6);
    k.put(new THREE.SphereGeometry(0.035, 8, 6).scale(1, 1.4, 1), 0xf0ead8, [s * 0.42, h + 0.55, 0.2]);
  }
  /* the glass's frame: two posts and a crest over it, the opening where the scene's glass is */
  for (const s of [-1, 1]) plank(k, 0.05, 0.9, 0.035, C, [s * 0.37, h + 0.45, 0.22]);
  plank(k, 0.8, 0.06, 0.035, C, [0, h + 0.87, 0.22]);
  plank(k, 0.8, 0.05, 0.035, C, [0, h + 0.06, 0.22]);
  k.put(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 14, 1, false, -0.8, 1.6).rotateX(H).scale(1, 0.28, 1), C, [0, h + 0.88, 0.22]);
  return k.done();
}

/** an oak washstand with a marble top and a marble back (the parents' room, p. 166) */
export function washstandGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.9, D = 0.5, h = 0.8, C = 0x5a3a24;
  plank(k, W - 0.04, h - 0.18, D - 0.06, C, [0, 0.12 + (h - 0.18) / 2, 0.01]);
  for (const s of [-1, 1]) door(k, W / 2 - 0.06, h - 0.32, [s * (W / 4 - 0.01), 0.18, -D / 2 + 0.025], C, 0x6a4a30, -s * 0.14);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) turned(k, sx * (W / 2 - 0.04), sz * (D / 2 - 0.04), 0.14, 0.025, C);
  plank(k, W, 0.035, D, MARBLE, [0, h - 0.0175, 0]);
  plank(k, W, 0.3, 0.025, MARBLE, [0, h + 0.15, D / 2 - 0.0125]);
  k.cyl(0.13, 0.08, 0.1, 0xf2eee6, [0, h + 0.05, -0.02], undefined, 18);
  return k.done();
}

/** a tall flower stand: a square top, four slender turned legs, a shelf low between them */
export function flowerStandGeometry(): THREE.BufferGeometry {
  const k = new Kit(), S = 0.36, h = 0.9, C = 0x4a2a1a;
  plank(k, S, 0.03, S, C, [0, h - 0.015, 0]);
  plank(k, S - 0.04, 0.06, S - 0.04, C, [0, h - 0.06, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (S / 2 - 0.04), z = sz * (S / 2 - 0.04);
    k.lathe([[0.001, 0], [0.02, 0], [0.016, 0.04], [0.012, 0.3], [0.02, 0.36], [0.012, 0.42], [0.016, h - 0.1], [0.02, h - 0.09]], C, [x, 0, z], 0, 8);
  }
  plank(k, S - 0.06, 0.02, S - 0.06, C, [0, 0.2, 0]);
  return k.done();
}

/* ———— the rest ———— */

/** a three-wheeled invalid chair: two big wheels with pneumatic tyres at the sides, a small wheel in front, a padded seat and back,
 *  a foot board and the bar to push it by (p. 147, 157; the Empress's by the fireplace in photograph No. 30) */
export function wheelchairGeometry(): THREE.BufferGeometry {
  const k = new Kit(), D = 0x2a2a2c, U = 0x3a3a3c;
  for (const s of [-1, 1]) {
    const x = s * 0.34;
    k.ring(0.29, 0.025, 0x1a1a1a, [x, 0.31, 0.06], [0, H, 0]);
    k.ring(0.265, 0.008, D, [x, 0.31, 0.06], [0, H, 0]);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.rod([x, 0.31, 0.06], [x, 0.31 + 0.26 * Math.sin(a), 0.06 + 0.26 * Math.cos(a)], 0.006, D); }
    k.ring(0.24, 0.006, NICKEL, [s * 0.37, 0.31, 0.06], [0, H, 0]);
    k.rod([s * 0.27, 0.4, -0.25], [s * 0.27, 0.4, 0.25], 0.025, D);
    k.rod([s * 0.27, 0.4, 0.25], [s * 0.27, 1.0, 0.36], 0.025, D);
    k.rod([s * 0.27, 0.4, -0.25], [s * 0.2, 0.12, -0.42], 0.02, D);
  }
  soft(k, 0.52, 0.1, 0.5, 0.04, U, [0, 0.45, 0], 0.025);
  soft(k, 0.5, 0.56, 0.08, 0.04, U, [0, 0.74, 0.28], 0.015, [-0.2, 0, 0]);
  plank(k, 0.4, 0.02, 0.2, D, [0, 0.12, -0.44]);
  k.ring(0.08, 0.018, 0x1a1a1a, [0, 0.09, -0.58], [0, H, 0]);
  k.rod([0, 0.09, -0.58], [0, 0.4, -0.3], 0.02, D);
  k.stick([-0.3, 1.0, 0.38], [0.3, 1.0, 0.38], 0.016, 0.016, NICKEL, 8);
  return k.done();
}

/** a tall pier glass in a brown frame with a shaped crest, on its console (the trumeau of the Grand Duchesses' room, p. 162; photograph
 *  No. 28). The frame is open: the scene's glass stands in it */
export function trumeauGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.6, D = 0.42, C = 0x5a3a24;
  plank(k, W, 0.035, D, C, [0, 0.7, 0]);
  plank(k, W - 0.06, 0.1, D - 0.04, C, [0, 0.63, 0]);
  for (const s of [-1, 1]) k.lathe([[0.001, 0], [0.03, 0], [0.024, 0.06], [0.02, 0.3], [0.035, 0.45], [0.02, 0.58], [0.024, 0.68]], C, [s * (W / 2 - 0.05), 0, -D / 2 + 0.06], 0, 8);
  plank(k, W - 0.06, 0.58, 0.02, C, [0, 0.29, D / 2 - 0.02]);
  /* the frame stands on the console's back edge: two stiles, a rail below, the crest arched over it */
  for (const s of [-1, 1]) plank(k, 0.06, 1.6, 0.05, C, [s * 0.27, 1.52, D / 2 - 0.03]);
  plank(k, 0.6, 0.06, 0.05, C, [0, 0.75, D / 2 - 0.03]);
  k.put(new THREE.TorusGeometry(0.27, 0.035, 6, 16, Math.PI), C, [0, 2.32, D / 2 - 0.03]);
  k.put(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10).rotateX(H), C, [0, 2.62, D / 2 - 0.03]);
  return k.done();
}

/** the surround of a fireplace in dark oak: a plinth, two pilasters with scrolled brackets, the arched opening with its iron insert, a
 *  frieze and the mantel shelf (the dining room, p. 157; photograph No. 30). The coals and the glass over it are the scene's own. */
export function fireplaceGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 1.7, D = 0.5, h = 1.15, C = 0x3a2618, F = 0x1a1816;
  plank(k, W + 0.06, 0.1, D + 0.04, 0x2a1a10, [0, 0.05, 0]);
  for (const s of [-1, 1]) {
    plank(k, 0.26, h - 0.22, D, C, [s * (W / 2 - 0.13), 0.1 + (h - 0.22) / 2, 0]);
    k.box(0.14, h - 0.34, 0.02, 0x4a3020, [s * (W / 2 - 0.13), 0.16 + (h - 0.34) / 2, -D / 2 - 0.005]);
    /* the scrolled bracket under the shelf */
    k.arc(0.07, 0.025, C, [s * (W / 2 - 0.13), h - 0.2, -D / 2 - 0.03], [0, H, 0], Math.PI * 1.4);
  }
  /* the arched opening: the frieze with an arch cut in it, as a band of quarter rings over the iron insert */
  plank(k, W - 0.5, 0.2, D, C, [0, h - 0.17, 0]);
  k.put(new THREE.TorusGeometry(0.42, 0.04, 6, 18, Math.PI).scale(1, 0.75, 1), 0x4a3020, [0, 0.62, -D / 2 - 0.01]);
  k.put(new THREE.CircleGeometry(0.4, 18, 0, Math.PI).scale(1, 0.72, 1), F, [0, 0.62, -D / 2 + 0.06]);
  k.box(0.8, 0.62, 0.02, F, [0, 0.31, -D / 2 + 0.06]);
  for (let i = 0; i < 6; i++) k.box(0.012, 0.2, 0.012, 0x2a2826, [-0.25 + i * 0.1, 0.22, -D / 2 + 0.02]);
  k.box(0.6, 0.015, 0.012, 0x2a2826, [0, 0.33, -D / 2 + 0.02]);
  plank(k, W + 0.12, 0.05, D + 0.1, C, [0, h + 0.025, -0.02]);
  plank(k, W + 0.06, 0.03, D + 0.06, 0x4a3020, [0, h - 0.01, -0.02]);
  return k.done();
}

/** a section of a fence of upright boards nailed to two rails on the inner side, their tops uneven, 2 m long and 4 m high (photographs
 *  No. 33 and 34: the inner and the outer fence of 1918). The instance's scale sets the height (and the width with it) */
export function plankFenceGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 2.0, Hh = 4.0, n = 11;
  const shade = [0x8a7c64, 0x7e705a, 0x948670, 0x847660];
  for (let i = 0; i < n; i++) {
    const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453, r = s - Math.floor(s), w = L / n, h = Hh * (0.97 + 0.05 * r);
    k.box(w - 0.012, h, 0.03, shade[i % 4]!, [-L / 2 + (i + 0.5) * w, h / 2, 0]);
  }
  for (const y of [0.5, Hh - 0.5]) k.box(L, 0.1, 0.05, 0x6a5e4a, [0, y, 0.04]);
  return k.done();
}

/** a grand piano of the cabinet kind under its canvas cover: the grand of gallery.ts, its case and lid hidden in unbleached canvas down to
 *  the knees of its legs, the feet and the lyre of the pedals dark below (the commandant's Schröder, p. 153) */
export function pianoCoveredGeometry(): THREE.BufferGeometry {
  const g = pianoGeometry(), p = g.getAttribute('position'), c = g.getAttribute('color'), canvas = new THREE.Color(0xc8bc9a);
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) c.setXYZ(i, canvas.r, canvas.g, canvas.b);
  /* the cover's skirt: a band of canvas hanging from the case's rim */
  const k = new Kit();
  k.parts.push(g);
  const skirt = new THREE.CylinderGeometry(0.8, 0.82, 0.16, 18, 1, true).scale(1, 1, 1.32);
  k.put(skirt, 0xbcb08e, [0, 0.6, 0.25]);
  return k.done();
}

/* ———— pictures on the walls, painted by us in a general way: what the inventory names is drawn so that it reads (a landscape, a
   figure), no particular picture copied; what it does not name is a canvas under dark old varnish ———— */

type RGB = [number, number, number];
const rgb = (h: number): RGB => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const lerp = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wob = (x: number, s: number) => { const v = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
/** smooth noise along one axis, 0..1 */
const ridge = (x: number, s: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return wob(i, s) * (1 - u) + wob(i + 1, s) * u; };

/** what a picture shows, as its colour at (u, v) of the canvas, u to the right and v up, 0..1 */
const SUBJECTS = {
  /* a forest's edge on the left and a field of standing grain stirred by the wind, a summer sky with a cloud: the kind of «Лѣсъ и
     волнующаяся нива» the inventory names (a copy after Shishkin); ours, after no picture in particular */
  field: (u: number, v: number): RGB => {
    const sky = lerp(rgb(0xc4ccc8), rgb(0x7f97a8), sstep(0.45, 1, v)), cloud = sstep(0.5, 0.85, ridge(u * 4 + v * 1.5, 3)) * sstep(0.55, 0.75, v) * sstep(1, 0.85, v);
    /* the forest's edge: high on the left, falling away to the right, its tops a soft broken line */
    const edge = 0.66 - 0.32 * sstep(0.1, 0.8, u) + 0.05 * ridge(u * 7, 1) + 0.025 * ridge(u * 19, 2), wood = sstep(edge + 0.015, edge - 0.015, v) * sstep(0.85, 0.6, u);
    const horizon = 0.38 + 0.02 * ridge(u * 3, 11), field = sstep(horizon + 0.01, horizon - 0.01, v);
    /* the grain stirred by the wind: long light and dark bands across it, nearer and wider at the foot */
    const waves = 0.5 + 0.5 * Math.sin(u * 6 - v * 18 + 2.5 * ridge(u * 3 + v * 2, 4));
    const grain = lerp(lerp(rgb(0xd2b264), rgb(0xa8843e), 0.55 * waves * (1 - v / horizon) + 0.15 * ridge(u * 30, 5)), rgb(0xb8a070), 0.5 * sstep(0.5, 1, v / horizon));
    const trees = lerp(rgb(0x2a3a24), rgb(0x4a5c3a), 0.5 * ridge(u * 22 + v * 6, 6) + 0.25 * sstep(edge - 0.2, edge, v));
    const air = lerp(sky, rgb(0xeae6da), 0.75 * cloud);
    return lerp(lerp(air, trees, wood), grain, field);
  },
  /* a forest: dark firs and their trunks, a clearing with light falling into it, a strip of sky over the tops (the forest landscapes of the
     inventory, after no picture in particular) */
  wood: (u: number, v: number): RGB => {
    const tops = 0.74 + 0.12 * ridge(u * 9, 7) + 0.05 * ridge(u * 31, 12), clearing = sstep(0.22, 0, Math.abs(u - 0.55)) * sstep(0.55, 0.15, v);
    const sky = lerp(rgb(0xb4beb8), rgb(0x84949e), v), trunk = sstep(0.78, 0.95, ridge(u * 24, 8)) * sstep(0.65, 0.5, v);
    let c = lerp(rgb(0x1e2a1a), rgb(0x3a4a2e), 0.6 * ridge(u * 14 + v * 5, 9));
    c = lerp(c, rgb(0x4a3a28), 0.7 * trunk);
    c = lerp(c, rgb(0x9a9460), 0.6 * clearing);
    c = lerp(c, rgb(0x5a5a32), 0.5 * sstep(0.14, 0.04, v));
    return lerp(c, sky, sstep(tops - 0.012, tops + 0.012, v));
  },
  /* a canvas whose subject the inventory does not name: brown and olive under old varnish, a little lighter where the picture's middle
     was, and fine cracks */
  varnish: (u: number, v: number): RGB => {
    const glow = sstep(0.75, 0.1, Math.hypot(u - 0.5, (v - 0.55) * 1.3));
    return lerp(rgb(0x2a2214), rgb(0x5a4a2a), 0.55 * glow + 0.12 * ridge(u * 30 + v * 21, 10));
  },
};

/** a framed picture: its canvas a grid painted by `subject`, a frame of four eased mouldings with a lighter lip inside, `f` wide; the
 *  origin the middle of the frame's lower edge on the wall, its face to −z */
function painting(subject: (u: number, v: number) => RGB, w: number, h: number, f: number, frame: number, lip: number, carved = false, cols = 56): THREE.BufferGeometry {
  const k = new Kit(), rows = Math.max(12, Math.round((cols * h) / w));
  const g = new THREE.PlaneGeometry(w, h, cols, rows).rotateY(Math.PI).toNonIndexed(), p = g.getAttribute('position'), c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = 0.5 - p.getX(i) / w, v = p.getY(i) / h + 0.5, [r, gg, b] = subject(Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v)));
    /* the colours of the painters are of the display; the vertex colour is linear */
    const lin = new THREE.Color().setRGB(r, gg, b, THREE.SRGBColorSpace);
    c.set([lin.r, lin.g, lin.b], i * 3);
  }
  g.translate(0, f + h / 2, -0.03);
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1));
  g.deleteAttribute('uv');
  k.parts.push(g);
  for (const s of [-1, 1]) {
    plank(k, w + 2 * f, f, 0.05, frame, [0, s < 0 ? f / 2 : h + 1.5 * f, -0.025]);
    plank(k, f, h, 0.05, frame, [s * (w / 2 + f / 2), f + h / 2, -0.025]);
    k.box(w + 0.02, 0.012, 0.02, lip, [0, s < 0 ? f - 0.006 : f + h + 0.006, -0.045]);
    k.box(0.012, h + 0.02, 0.02, lip, [s * (w / 2 + 0.006), f + h / 2, -0.045]);
  }
  if (carved) for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]] as const) k.put(new THREE.SphereGeometry(f * 0.45, 8, 6).scale(1, 1, 0.5), frame, [x * (w / 2 + f / 2), y ? h + 1.5 * f : f / 2, -0.055]);
  return k.done();
}
/** a big landscape of the hall in a wide gilt frame: the forest's edge and the waving field (1.6 by 1.1 m) */
export const paintingFieldGeometry = () => painting(SUBJECTS.field, 1.6, 1.1, 0.09, 0xc9a85a, 0xe0c47a);
/** a forest landscape in a wide gilt frame (1.5 by 1.05 m at scale 1) */
export const paintingWoodGeometry = () => painting(SUBJECTS.wood, 1.5, 1.05, 0.085, 0xc9a85a, 0xe0c47a);
/** a forest landscape in a black carved frame (0.9 by 0.7 m) */
export const paintingWoodBlackGeometry = () => painting(SUBJECTS.wood, 0.9, 0.7, 0.08, 0x1a1614, 0x3a3028, true);
/** a picture of unnamed subject under dark varnish in a gilt frame (0.6 by 0.45 m at scale 1) */
export const paintingVarnishGeometry = () => painting(SUBJECTS.varnish, 0.6, 0.45, 0.06, 0xc9a85a, 0xe0c47a, false, 24);   // R-17: a soft glow under varnish needs no fine grid

/** a watercolour under glass in a thin dark frame: a Pierrot in white with a black cap, playing a mandolin («писаная акварельная
 *  картина, изображающая паяца, играющаго на мандолинѣ», p. 158). Drawn by us in a few flat shapes; 0.35 by 0.45 m */
export function paintingPierrotGeometry(): THREE.BufferGeometry {
  const k = new Kit(), w = 0.3, h = 0.4, f = 0.025, z = -0.022;
  k.box(w, h, 0.004, 0xe8e0c8, [0, f + h / 2, -0.014]);
  const flat = (g: THREE.BufferGeometry, color: number, x: number, y: number, dz = 0) => k.put(g.rotateY(Math.PI), color, [x, f + y, z - dz]);
  flat(new THREE.CircleGeometry(0.075, 16).scale(0.8, 1.25, 1), 0xf4f2ec, 0, 0.17);          // the white blouse
  flat(new THREE.CircleGeometry(0.045, 14).scale(1.4, 0.35, 1), 0xf8f6f0, 0, 0.255, 0.001);   // the ruff
  flat(new THREE.CircleGeometry(0.03, 14).scale(0.9, 1.1, 1), 0xe6c8b0, 0, 0.29, 0.002);      // the face, whitened
  flat(new THREE.CircleGeometry(0.031, 14, 0, Math.PI), 0x141414, 0, 0.3, 0.003);              // the black cap
  flat(new THREE.CircleGeometry(0.04, 14).scale(1, 0.8, 1), 0x8a5a2a, 0.02, 0.15, 0.003);      // the mandolin's body
  flat(new THREE.PlaneGeometry(0.012, 0.11), 0x5a3a1a, 0.08, 0.195, 0.004);                    // its neck
  for (const s of [-1, 1]) flat(new THREE.PlaneGeometry(0.03, 0.1), 0xf0eee6, s * 0.025, 0.06, 0.001);   // the wide trousers
  flat(new THREE.PlaneGeometry(0.22, 0.03), 0xc8b8a0, 0, 0.02, -0.001);                         // a wash of floor under him
  for (const s of [-1, 1]) {
    k.box(w + 2 * f, f, 0.03, 0x2a2420, [0, s < 0 ? f / 2 : h + 1.5 * f, -0.015]);
    k.box(f, h, 0.03, 0x2a2420, [s * (w / 2 + f / 2), f + h / 2, -0.015]);
  }
  return k.done();
}

/* ———— one draw for a whole house ———— */

/* ———— H-21: what was left of such furniture in a communal flat of 1922, and the bentwood chair of every café and kitchen ———— */
const HIDE = 0x3c291c, HIDE_LIT = 0x4a3424, HIDE_DARK = 0x231811, TOW = 0xb09a70, BENT = 0x4a2c1a;
/** a tear in the cover: a dark slit with a tuft of tow out of it, lying on a face turned by `turn` */
function tear(k: Kit, l: number, at: V3, turn: V3 = [0, 0, 0]): void {
  k.put(new THREE.SphereGeometry(1, 10, 6).scale(l, 0.004, l * 0.32), HIDE_DARK, at, turn);
  for (let i = 0; i < 5; i++) k.put(new THREE.SphereGeometry(1, 7, 5).scale(0.012 + 0.006 * (i % 3), 0.009, 0.012), TOW, [at[0] + l * (0.32 * i - 0.62), at[1] + 0.004 + 0.003 * (i % 2), at[2] + 0.006 * ((i * 7) % 3 - 1)], turn);
}
/** an old sofa in brown oilcloth, sat through: the seat sunk in two hollows, a low back, rolled arms, a slat of its frame bare, tears */
export function sofaWornGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 1.9;
  soft(k, W, 0.22, 0.74, 0.05, HIDE_DARK, [0, 0.23, 0]);
  soft(k, W - 0.2, 0.15, 0.62, 0.06, HIDE, [0, 0.38, -0.04], -0.025);
  soft(k, W - 0.08, 0.46, 0.17, 0.075, HIDE, [0, 0.62, 0.28], 0.015, [-0.16, 0, 0]);
  /* the buttons of the back, each in its dimple */
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) knob(k, 0.011, HIDE_DARK, [-0.72 + i * 0.29 + r * 0.02, 0.56 + r * 0.15, 0.185 + r * 0.026]);
  for (const s of [-1, 1]) {
    soft(k, 0.13, 0.26, 0.66, 0.05, HIDE, [s * (W / 2 - 0.065), 0.45, -0.01], 0.02);
    k.cyl(0.075, 0.075, 0.67, HIDE_LIT, [s * (W / 2 - 0.055), 0.59, -0.01], [H, 0, 0], 18).cyl(0.03, 0.03, 0.682, HIDE_DARK, [s * (W / 2 - 0.055), 0.59, -0.01], [H, 0, 0], 12);
    for (const z of [-0.3, 0.3]) turned(k, s * (W / 2 - 0.08), z, 0.13, 0.03, BENT);
  }
  plank(k, W - 0.02, 0.05, 0.03, BENT, [0, 0.145, -0.362]);
  tear(k, 0.07, [0.3, 0.452, -0.2]); tear(k, 0.045, [-0.42, 0.45, -0.06], [0, 0.7, 0]); tear(k, 0.05, [W / 2 - 0.055, 0.664, -0.24], [0, 1.2, 0]);
  return k.done();
}
/** an armchair of the same kind: a high back, the seat sunk, the arms rubbed to the tow */
export function armchairWornGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  soft(k, 0.68, 0.2, 0.66, 0.05, HIDE_DARK, [0, 0.24, 0]);
  soft(k, 0.5, 0.14, 0.56, 0.06, HIDE, [0, 0.38, -0.04], -0.03);
  soft(k, 0.64, 0.66, 0.15, 0.07, HIDE, [0, 0.72, 0.27], 0.02, [-0.15, 0, 0]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) knob(k, 0.011, HIDE_DARK, [-0.18 + i * 0.18, 0.62 + r * 0.14, 0.187 + r * 0.021]);
  for (const s of [-1, 1]) {
    soft(k, 0.1, 0.24, 0.58, 0.045, HIDE, [s * 0.3, 0.46, -0.01], 0.02);
    k.cyl(0.058, 0.058, 0.6, HIDE_LIT, [s * 0.305, 0.585, -0.01], [H, 0, 0], 16).cyl(0.024, 0.024, 0.612, HIDE_DARK, [s * 0.305, 0.585, -0.01], [H, 0, 0], 10);
    for (const z of [-0.27, 0.27]) turned(k, s * 0.29, z, 0.14, 0.028, BENT);
  }
  tear(k, 0.05, [0.305, 0.642, -0.2], [0, 1.4, 0]); tear(k, 0.035, [-0.305, 0.642, -0.12], [0, 1.7, 0]);
  return k.done();
}
/** three coats on their nails against a wall (the wall behind them, at +z): two of thin cloth and a sheepskin, hanging in folds from the collar, the sleeves down */
export function coatsHungGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  ([[-0.36, 0x34343c, 1.02, 0.2, 1], [0, 0x4a3c32, 0.96, 0.19, 5], [0.38, 0x94805e, 0.92, 0.235, 9]] as const).forEach(([x, color, long, half, seed], n) => {
    const top = 1.74, N = 26, M = 16, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
      const v = j / M, a = Math.PI * (i / N), y = top - long * v, w = half * (0.32 + 0.68 * Math.min(1, v / 0.2) ** 0.55) * (1 + 0.1 * v), fold = 0.013 * Math.sin(a * 7 + seed + v * 1.5) * Math.min(1, v * 2.2);
      pos.push(x + Math.cos(a) * w, y + 0.012 * Math.sin(a * 5 + seed) * v, 0.005 - Math.sin(a) ** 0.8 * (0.055 + 0.055 * v + (n === 2 ? 0.02 : 0) + fold));
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i, q = p + N + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); k.put(g, color, [0, 0, 0]);
    for (const s of [-1, 1]) k.stick([x + s * half * 0.86, top - 0.1, -0.035], [x + s * (half * 1.04), top - 0.4, -0.06], 0.052, 0.046, color, 12).stick([x + s * (half * 1.04), top - 0.4, -0.06], [x + s * half * 0.98, top - 0.68, -0.075], 0.046, 0.038, color, 12);
    /* the collar turned down (lamb on the sheepskin), the row of buttons, the nail */
    k.arc(half * 0.36, n === 2 ? 0.034 : 0.02, n === 2 ? 0xb9a888 : color, [x, top - 0.012, -0.03], [H, 0, 0], Math.PI * 2, 8, 18);
    for (let i = 0; i < 4; i++) knob(k, 0.009, 0x1a1512, [x + 0.03, top - 0.2 - i * 0.12, -0.088 - i * 0.006 - (n === 2 ? 0.02 : 0)]);
    k.cyl(0.006, 0.006, 0.08, 0x2a2826, [x, top + 0.02, -0.02], [H, 0, 0], 8);
  });
  return k.done();
}
/** an enamelled basin with water in it and a jug beside it, chipped at their rims; they stand on whatever is under them */
export function washSetGeometry(): THREE.BufferGeometry {
  const k = new Kit(), E = 0xc6c4b8, RIM = 0x2c3c5c, CHIP = 0x2a2420;
  k.lathe([[0.001, 0.004], [0.085, 0.004], [0.1, 0.012], [0.148, 0.078], [0.166, 0.084], [0.166, 0.088], [0.146, 0.083], [0.098, 0.018], [0.001, 0.012]], E, [-0.12, 0, 0], 0, 36).arc(0.166, 0.0032, RIM, [-0.12, 0.086, 0], [H, 0, 0], Math.PI * 2, 7, 44);
  k.cyl(0.128, 0.128, 0.001, 0x7f8c86, [-0.12, 0.056, 0], undefined, 32);
  k.lathe([[0.001, 0.003], [0.058, 0.003], [0.064, 0.01], [0.074, 0.06], [0.07, 0.12], [0.05, 0.17], [0.044, 0.2], [0.052, 0.225], [0.049, 0.225], [0.041, 0.2], [0.046, 0.17]], E, [0.17, 0, 0.03], 0, 30).arc(0.052, 0.003, RIM, [0.17, 0.225, 0.03], [H, 0, 0], Math.PI * 2, 7, 30).cyl(0.043, 0.043, 0.001, CHIP, [0.17, 0.19, 0.03], undefined, 20);
  k.arc(0.05, 0.0065, RIM, [0.225, 0.13, 0.03], [0, 0, -H], Math.PI, 8, 18).put(new THREE.ConeGeometry(0.02, 0.03, 10).rotateZ(1.2), E, [0.117, 0.214, 0.03]);
  for (const [x, y, z] of [[0.045, 0.085, 0.02], [-0.2, 0.084, -0.145], [0.232, 0.05, 0.055]] as const) k.put(new THREE.SphereGeometry(0.007, 7, 5).scale(1, 0.5, 1), CHIP, [x, y, z]);
  return k.done();
}
/** the bentwood chair, the «венский стул»: a round seat of ply in its hoop, the hind legs and the back one bent rod with a second hoop inside, a ring below */
export function chairViennaGeometry(): THREE.BufferGeometry {
  const k = new Kit(), rod = (p: V3[], r: number, r1 = r): void => { for (let i = 1; i < p.length; i++) k.stick(p[i - 1]!, p[i]!, r + (r1 - r) * ((i - 1) / p.length), r + (r1 - r) * (i / p.length), BENT, 9); };
  k.cyl(0.19, 0.19, 0.014, 0x6a4226, [0, 0.455, 0], undefined, 30).arc(0.195, 0.017, BENT, [0, 0.448, 0], [H, 0, 0], Math.PI * 2, 9, 34).arc(0.155, 0.008, BENT, [0, 0.235, 0], [H, 0, 0], Math.PI * 2, 7, 30);
  const hoop = (w: number, top: number, low: number, n = 18): V3[] => Array.from({ length: n + 1 }, (_, i): V3 => { const a = Math.PI * (i / n), y = low + (top - low) * Math.sin(a) ** 0.62; return [-w * Math.cos(a) * (0.86 + 0.14 * Math.sin(a)), y, 0.175 + 0.1 * ((y - 0.45) / 0.45)]; });
  rod([[-0.19, 0, 0.225], [-0.165, 0.22, 0.17], ...hoop(0.185, 0.89, 0.46), [0.165, 0.22, 0.17], [0.19, 0, 0.225]], 0.0145);
  rod(hoop(0.105, 0.79, 0.45, 14), 0.0095);
  for (const s of [-1, 1]) rod([[s * 0.13, 0.45, -0.135], [s * 0.15, 0.22, -0.155], [s * 0.18, 0, -0.195]], 0.016, 0.012);
  return k.done();
}

/* ———— 2.30: what the soldiers carried out of the houses of Moscow in 1812 (Ségur, 1826, t. II, p. 59: fires fed with mahogany furniture, windows and
   gilded doors, men in armchairs or lying on sofas of silk). The forms: the common ones of a rich house of 1800–1812, no measured piece ———— */
const GILT = 0xb08a3c, SILK_BLUE = 0x5a7490, SILK_RED = 0x8e3a34, CHAR = 0x17120f;
/** a sabre leg of the Empire: bent out to its foot, square, a gilt sock at its end */
function sabreLeg(k: Kit, x: number, z: number, h: number, out: number, color = MAHOGANY): void {
  const N = 5, at = (i: number): V3 => { const v = i / N; return [x, h * (1 - v), z + out * v * v]; };
  for (let i = 0; i < N; i++) {
    const a = at(i), b = at(i + 1), l = Math.hypot(b[1] - a[1], b[2] - a[2]), w = 0.05 - 0.022 * (i / N);
    k.put(new RoundedBoxGeometry(w, l + 0.008, w, 1, 0.007), i === N - 1 ? GILT : color, [x, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [Math.atan2(b[2] - a[2], b[1] - a[1]) + Math.PI, 0, 0]);
  }
}
/** a gilt rosette with its ring, flat on a face towards −z */
const rosette = (k: Kit, r: number, at: V3, turn = 0): void => { k.cyl(r, r, 0.012, GILT, at, [H, 0, turn], 14).put(new THREE.SphereGeometry(r * 0.5, 8, 6), GILT, [at[0], at[1], at[2] - 0.008]); };
/** a mahogany armchair of about 1805: sabre legs, a silk seat, arms on turned fronts, a back rolled over at the top; mud up its feet */
export function armchairEmpireGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  for (const x of [-0.27, 0.27]) { sabreLeg(k, x, -0.25, 0.36, -0.07); sabreLeg(k, x, 0.25, 0.36, 0.12); }
  for (const z of [-0.26, 0.26]) plank(k, 0.6, 0.075, 0.045, MAHOGANY, [0, 0.375, z]);
  for (const x of [-0.28, 0.28]) plank(k, 0.045, 0.075, 0.52, MAHOGANY, [x, 0.375, 0]);
  soft(k, 0.53, 0.1, 0.52, 0.04, SILK_RED, [0, 0.44, -0.005], 0.022);
  for (let i = -2; i <= 2; i++) soft(k, 0.022, 0.102, 0.5, 0.008, 0xc7a75a, [i * 0.1, 0.4425, -0.005], 0.022);
  for (const x of [-0.27, 0.27]) {
    plank(k, 0.045, 0.56, 0.05, MAHOGANY, [x, 0.66, 0.285], [0.16, 0, 0]);
    k.lathe([[0.001, 0], [0.022, 0], [0.016, 0.03], [0.026, 0.08], [0.02, 0.16], [0.028, 0.2], [0.02, 0.23]], MAHOGANY, [x, 0.41, -0.23], 0, 10);
    plank(k, 0.055, 0.035, 0.5, MAHOGANY, [x, 0.655, 0.01]);
    k.put(new THREE.SphereGeometry(0.036, 12, 8), GILT, [x, 0.66, -0.25]);
    rosette(k, 0.026, [x, 0.375, -0.288]);
  }
  soft(k, 0.47, 0.34, 0.07, 0.03, SILK_RED, [0, 0.71, 0.288], 0.01, [0.16, 0, 0]);
  k.cyl(0.034, 0.034, 0.62, MAHOGANY, [0, 0.93, 0.345], [0, 0, H], 14);
  for (const x of [-0.313, 0.313]) k.cyl(0.026, 0.026, 0.012, GILT, [x, 0.93, 0.345], [0, 0, H], 12);
  return k.done();
}
/** a sofa of the same years, a «canapé» in silk: two scrolled ends, a low back with a gilt garland's rosettes, a bolster at each end, 1,95 m */
export function sofaEmpireGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 1.95;
  for (const x of [-0.84, 0.84]) { sabreLeg(k, x, -0.27, 0.3, -0.08); sabreLeg(k, x, 0.27, 0.3, 0.09); }
  plank(k, W - 0.14, 0.1, 0.05, MAHOGANY, [0, 0.33, -0.31]); plank(k, W - 0.14, 0.1, 0.05, MAHOGANY, [0, 0.33, 0.31]);
  for (const x of [-0.7, 0, 0.7]) rosette(k, 0.032, [x, 0.33, -0.342]);
  soft(k, W - 0.24, 0.13, 0.62, 0.05, SILK_BLUE, [0, 0.41, -0.005], 0.026);
  soft(k, W - 0.26, 0.36, 0.09, 0.04, SILK_BLUE, [0, 0.66, 0.3], 0.012, [0.12, 0, 0]);
  k.cyl(0.032, 0.032, W - 0.2, MAHOGANY, [0, 0.86, 0.335], [0, 0, H], 14);
  for (const s of [-1, 1]) {
    /* the end: a board that swings out and rolls over, upholstered within */
    for (let i = 0; i < 6; i++) { const v = i / 5, x = s * (0.83 + 0.13 * v * v), y = 0.4 + 0.075 * i; plank(k, 0.05, 0.085, 0.62, i % 5 ? SILK_BLUE : MAHOGANY, [x, y, 0], [0, 0, -s * 0.5 * v]); }
    k.cyl(0.055, 0.055, 0.64, MAHOGANY, [s * 0.985, 0.815, 0], [H, 0, 0], 18).cyl(0.034, 0.034, 0.652, GILT, [s * 0.985, 0.815, 0], [H, 0, 0], 14);
    k.cyl(0.075, 0.075, 0.54, SILK_BLUE, [s * 0.74, 0.545, -0.01], [H, 0, 0], 16).cyl(0.02, 0.02, 0.56, GILT, [s * 0.74, 0.545, -0.01], [H, 0, 0], 8);
  }
  return k.done();
}
/** a leaf of a white door with gilded mouldings, torn off its hinges: it lies on the ground, its far end (−z) up in the fire and charred */
export function doorGiltGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 2.1, W = 0.78, tilt = 0.09, y = (z: number): number => 0.03 + Math.tan(tilt) * (L / 2 - z), WHITE = 0xcfc8b8;
  const on = (w: number, h: number, d: number, c: number, x: number, z: number, up = 0): void => { plank(k, w, h, d, c, [x, y(z) + up, z], [tilt, 0, 0]); };
  on(W, 0.045, L - 0.42, WHITE, 0, 0.21); on(W - 0.02, 0.043, 0.24, 0x4a3a2c, 0, -0.75); on(W - 0.12, 0.038, 0.22, CHAR, 0.02, -0.95);
  /* two sunk panels, each in its gilt moulding */
  for (const [z, l] of [[0.62, 0.62], [-0.2, 0.7]] as const) {
    for (const x of [-0.25, 0.25]) on(0.022, 0.02, l, GILT, x, z, 0.028);
    for (const d of [-l / 2, l / 2]) on(0.52, 0.02, 0.022, GILT, 0, z + d, 0.028);
    on(0.42, 0.006, l - 0.1, 0xdcd5c4, 0, z, 0.026);
    k.put(new THREE.TorusGeometry(0.06, 0.01, 6, 18).rotateX(H), GILT, [0, y(z) + 0.036, z], [tilt, 0, 0]);
  }
  k.put(new THREE.SphereGeometry(0.028, 10, 8), BRASS, [W / 2 - 0.06, y(0.2) + 0.05, 0.2]);
  /* the splinters where the hinges were */
  for (const z of [0.85, -0.45]) for (let i = 0; i < 3; i++) plank(k, 0.05 + 0.02 * i, 0.012, 0.014, BIRCH, [-W / 2 - 0.02, y(z) + 0.005 * i, z + 0.02 * i], [0, 0.3 * i - 0.2, 0.12]);
  return k.done();
}
/** a chair of the 1780s under a cover of unbleached linen: the cover falls in folds to a hand's breadth over the floor, tapes tied behind; gilt feet show */
export function chairSheetedGeometry(): THREE.BufferGeometry {
  const k = new Kit(), CLOTH = 0xd2c9b4, N = 44;
  for (const x of [-0.2, 0.2]) for (const z of [-0.19, 0.2]) k.lathe([[0.001, 0], [0.013, 0], [0.018, 0.02], [0.014, 0.05], [0.024, 0.14]], GILT, [x, 0, z], 0, 9);
  /* the skirt: a squarish ring from the seat's edge down, wider and more pleated at the hem */
  const ring = (y0: number, y1: number, w: number, d: number, out: number, pleat: number, z: number, c: number): void => {
    const M = 7, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
      const v = j / M, a = (i / N) * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a), sq = (q: number): number => Math.sign(q) * Math.abs(q) ** 0.42, f = 1 + out * v + pleat * v * Math.sin(a * 13) + 0.4 * pleat * v * Math.sin(a * 7 + 1);
      pos.push(sq(cx) * w * f, y0 + (y1 - y0) * v + 0.006 * Math.sin(a * 13) * v, z + sq(sx) * d * f);
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; idx.push(p, p + 1, p + N + 1, p + 1, p + N + 2, p + N + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); k.put(g, c, [0, 0, 0]);
  };
  ring(0.47, 0.12, 0.245, 0.24, 0.07, 0.028, 0, CLOTH);
  soft(k, 0.49, 0.07, 0.48, 0.03, CLOTH, [0, 0.47, 0], 0.022);
  /* the back under its cover: an oval board, the cloth drawn over it and gathered at the sides */
  const back = new THREE.SphereGeometry(1, 26, 18), p = back.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, Math.sign(x) * Math.abs(x) ** 0.7 * 0.235, y * 0.27 * (y < 0 ? 1.12 : 1), Math.sign(z) * Math.abs(z) ** 0.8 * 0.045 + 0.008 * Math.sin(y * 9 + x * 4)); }
  back.computeVertexNormals(); k.put(back, CLOTH, [0, 0.74, 0.225], [0.13, 0, 0]);
  for (const s of [-1, 1]) for (const y of [0.56, 0.72]) k.put(new THREE.TorusGeometry(0.02, 0.004, 5, 12), 0xb9ae96, [s * 0.05, y, 0.275], [0, 0.3 * s, 0.6 * s]).stick([s * 0.02, y - 0.01, 0.276], [s * 0.05, y - 0.09, 0.285], 0.0045, 0.003, 0xb9ae96, 5);
  return k.done();
}
/** a heap of cashmere shawls and Siberian furs thrown down on the wet straw: soft folded lengths one over another, a fringe, a striped border */
export function shawlHeapGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  const fold = (w: number, d: number, h: number, c: number, at: V3, turn: number, seed: number, fur = 0): void => {
    const g = new THREE.SphereGeometry(1, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = 1 + 0.1 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 7 + seed * 2), q = 1 + 0.16 * Math.sin(x * 7 + seed) * (1 - y) + 0.1 * Math.sin(z * 9 + x * 3 + seed) + fur * 0.12 * Math.sin(i * 12.9898);
      p.setXYZ(i, Math.sign(x) * Math.abs(x) ** 0.8 * w * r, y ** 0.7 * h * q, Math.sign(z) * Math.abs(z) ** 0.8 * d * r);
    }
    g.computeVertexNormals(); k.put(g, c, at, [0, turn, 0]);
  };
  fold(0.52, 0.36, 0.13, 0x6b4a34, [0, 0, 0], 0.2, 1, 1); fold(0.4, 0.3, 0.12, 0x9a3a2e, [-0.12, 0.07, 0.03], 0.9, 3); fold(0.34, 0.22, 0.1, 0xd8ccb0, [0.2, 0.09, -0.06], -0.4, 5); fold(0.24, 0.2, 0.1, 0x2f4a5a, [-0.02, 0.16, 0.02], 0.3, 7);
  /* the border of the light shawl, its palms in two colours, and the fringe on the ground */
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; k.put(new THREE.SphereGeometry(1, 8, 6).scale(0.02, 0.008, 0.034), i % 2 ? 0x9a3a2e : 0x4a5a34, [0.2 + 0.34 * Math.cos(a - 0.4), 0.12 - 0.02 * Math.abs(i - 4) / 4, -0.06 - 0.2 * Math.sin(a + 0.4)], [0, -a, 0]); }
  for (let i = 0; i < 16; i++) plank(k, 0.005, 0.004, 0.07, 0xd8ccb0, [0.34 + 0.014 * (i % 3) + 0.01 * i, 0.006, -0.3 + 0.012 * i], [0, 0.5 + 0.1 * Math.sin(i * 3), 0]);
  return k.done();
}

/** the kinds of this file (schema 2.23) */
export const FURNITURE = new Set<string>(['armchair-empire', 'sofa-empire', 'door-gilt', 'shawl-heap', 'chair-sheeted', 'sofa-worn', 'armchair-worn', 'chair-vienna', 'coats-hung', 'wash-set', 'armchair-silk', 'sofa-silk', 'armchair-modern', 'chair-cane', 'armchair-cane', 'chair-birch', 'chair-cretonne',
  'armchair-cretonne', 'armchair-covered', 'couch-cane', 'divan-turkish', 'bed-iron', 'camp-bed', 'table-dining', 'table-oak', 'table-small', 'table-round',
  'table-round6', 'table-octagon', 'table-card', 'table-cloth', 'desk-pedestal', 'desk-office', 'desk-lady', 'buffet', 'cupboard-low', 'wardrobe',
  'bookcase', 'etagere', 'dressing-table', 'washstand', 'flower-stand', 'wheelchair', 'trumeau', 'fireplace', 'piano-covered', 'plank-fence',
  'painting-wood', 'painting-wood-black', 'painting-varnish']);

/** A thing's geometry with its corners shared (R-19): the Kit builds every part as loose triangles, three corners each, so a box is 36
 *  corners for its 8; the same geometry indexed, corners of equal place, normal and colour merged, draws the same picture with a third to
 *  a sixth of the corners to light — where the drawing is done by the processor (a school's panel without a graphics card) the corners
 *  are most of a hall's frame. Nothing is moved: a corner is merged only with its exact twin. */
export function shared(g: THREE.BufferGeometry): THREE.BufferGeometry {
  if (g.index) return g;
  const out = mergeVertices(g);
  out.computeBoundingSphere();
  g.dispose();
  return out;
}

/** How the furniture of a scene is drawn (R-19). Where the processor draws the picture (a school's panel without a graphics card), a
 *  frame costs by the triangles sent, seen or not, and by the draws; the White hall's furniture had made its full view a third slower.
 *  So: each kind of which a scene has two pieces or more is drawn instanced (its geometry once, its corners shared: `shared`), one draw
 *  in each square of floor `CELL` on a side, so that a square out of sight is not sent at all; the kinds of one piece share one batched
 *  draw. Before R-19 all of it was one THREE.BatchedMesh: one call for three.js, but under it one draw a piece wherever the browser has
 *  no true multi-draw (ANGLE on Direct3D, Metal and Vulkan loops it; SwiftShader too) — 400 draws a frame in the hall. A kind of many
 *  pieces (`FAR_FROM` and more) has a far shape too (halls.ts `HALL_FAR`, else the Kit's coarse mode): the pieces farther from the eye
 *  than `FAR_AT` are drawn with it, the near ones whole; the line is far enough off that a moulding laid flat on its face, a rounded
 *  edge or a pencil is a pixel or two's worth of difference. */
export interface BuiltFurniture {
  meshes: (THREE.InstancedMesh | THREE.BatchedMesh)[];
  /** the triangles of all the pieces drawn whole (what the scene costs at its nearest) */
  triangles: number;
  /** the pieces near `eye` whole, the far ones coarse; again only when the eye has moved to another cell of a metre */
  near(eye: { x: number; y?: number; z: number }): void;
  /** the pieces each instanced draw holds now: for the tests */
  readonly split: { kind: string; near: number; far: number }[];
}
/** from how many pieces a kind has a coarse shape for the far ones */
export const FAR_FROM = 6;
/** how far (m) from the eye a piece of such a kind is drawn in its far shape (measured, R-19: from 9 m the hall's full view kept
 *  most of the cost, from 5 m almost none of it; a cushion's rounding and a panel's 6 mm of relief are a pixel or two there) */
export const FAR_AT = 5;
/** the side (m) of the squares of floor in which a kind's pieces are drawn together: a square out of sight is not drawn at all */
export const CELL = 12;
export function buildFurniture(list: { kind: string; at: [number, number, number?, number?]; scale: number }[], geometryOf: (kind: string) => THREE.BufferGeometry,
  shade: (at: [number, number, number?, number?]) => number, coarseOf?: (kind: string) => THREE.BufferGeometry): BuiltFurniture | null {
  if (!list.length) return null;
  const whole = (k: string) => shared(geometryOf(k)), coarse = coarseOf && ((k: string) => shared(coarseOf(k)));
  const byKind = new Map<string, typeof list>();
  for (const e of list) { const l = byKind.get(e.kind) ?? []; l.push(e); byKind.set(e.kind, l); }
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.05, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  const meshes: (THREE.InstancedMesh | THREE.BatchedMesh)[] = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  const place = (e: (typeof list)[number]) => {
    q.setFromAxisAngle(up, ((e.at[2] ?? 0) * Math.PI) / 180);
    return m.compose(new THREE.Vector3(e.at[0], e.at[3] ?? 0, e.at[1]), q, new THREE.Vector3(e.scale, e.scale, e.scale));
  };
  const count = (g: THREE.BufferGeometry) => (g.index ?? g.getAttribute('position')).count / 3;
  let triangles = 0;
  /* the kinds of one piece: one batched draw (a piece a draw under it, culled piece by piece) */
  const single = [...byKind].filter(([, l]) => l.length === 1).map(([k, l]) => ({ kind: k, e: l[0]! }));
  if (single.length) {
    const geos = new Map(single.map(({ kind }) => [kind, whole(kind)]));
    const vertices = [...geos.values()].reduce((n, g) => n + g.getAttribute('position').count, 0);
    const indices = [...geos.values()].reduce((n, g) => n + (g.index?.count ?? 0), 0);
    const batch = new THREE.BatchedMesh(single.length, vertices, indices, material), ids = new Map<string, number>();
    for (const [k, g] of geos) { ids.set(k, batch.addGeometry(g)); triangles += count(g); g.dispose(); }
    for (const { kind, e } of single) {
      const id = batch.addInstance(ids.get(kind)!);
      batch.setMatrixAt(id, place(e));
      batch.setColorAt(id, c.setScalar(shade(e.at)));
    }
    batch.castShadow = batch.receiveShadow = true;
    batch.name = 'Мебель';
    meshes.push(batch);
  }
  /* the kinds of many pieces: one instanced draw a kind in each square of floor, and a coarse one for its far pieces */
  interface Lod { kind: string; near: THREE.InstancedMesh; far: THREE.InstancedMesh; at: THREE.Matrix4[]; tint: THREE.Color[]; p: [number, number, number][]; n: number; f: number }
  const lods: Lod[] = [], plain: { kind: string; n: number }[] = [];
  const instanced = (g: THREE.BufferGeometry, n: number, name: string) => {
    const mesh = new THREE.InstancedMesh(g, material, n);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = name;
    meshes.push(mesh);
    return mesh;
  };
  for (const [kind, l] of byKind) {
    if (l.length < 2) continue;
    const g = whole(kind), g2 = l.length >= FAR_FROM && coarse ? coarse(kind) : null;
    triangles += count(g) * l.length;
    const cells = new Map<string, typeof l>();
    for (const e of l) { const key = `${Math.floor(e.at[0] / CELL)},${Math.floor(e.at[1] / CELL)}`; const cl = cells.get(key) ?? []; cl.push(e); cells.set(key, cl); }
    for (const cl of cells.values()) {
      const mesh = instanced(g, cl.length, 'Мебель: ' + kind);
      const at = cl.map((e) => place(e).clone()), tint = cl.map((e) => new THREE.Color().setScalar(shade(e.at)));
      at.forEach((a, i) => { mesh.setMatrixAt(i, a); mesh.setColorAt(i, tint[i]!); });
      mesh.computeBoundingSphere();
      if (!g2) { plain.push({ kind, n: cl.length }); continue; }
      const far = instanced(g2, cl.length, 'Мебель вдали: ' + kind);
      at.forEach((a, i) => { far.setMatrixAt(i, a); far.setColorAt(i, tint[i]!); });
      far.computeBoundingSphere();
      far.count = 0;
      lods.push({ kind, near: mesh, far, at, tint, p: cl.map((e) => [e.at[0], e.at[3] ?? 0, e.at[1]]), n: cl.length, f: 0 });
    }
  }
  let cell = '';
  return {
    meshes, triangles,
    get split() {
      const out = new Map<string, { kind: string; near: number; far: number }>();
      for (const o of [...lods.map((x) => ({ kind: x.kind, near: x.n, far: x.f })), ...plain.map((x) => ({ kind: x.kind, near: x.n, far: 0 }))]) {
        const was = out.get(o.kind) ?? { kind: o.kind, near: 0, far: 0 };
        out.set(o.kind, { kind: o.kind, near: was.near + o.near, far: was.far + o.far });
      }
      return [...out.values()];
    },
    near(eye) {
      if (!lods.length) return;
      const ex = Math.round(eye.x), ey = Math.round(eye.y ?? 1.6), ez = Math.round(eye.z), now = `${ex},${ey},${ez}`;
      if (now === cell) return;
      cell = now;
      for (const o of lods) {
        let n = 0, f = 0;
        o.at.forEach((a, i) => {
          const [x, y, z] = o.p[i]!, to = Math.hypot(x - ex, y + 0.5 - ey, z - ez) < FAR_AT ? o.near : o.far, k = to === o.near ? n++ : f++;
          to.setMatrixAt(k, a); to.setColorAt(k, o.tint[i]!);
        });
        o.n = o.near.count = n; o.f = o.far.count = f;
        for (const mesh of [o.near, o.far]) { mesh.visible = mesh.count > 0; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor!.needsUpdate = true; }
      }
    },
  };
}
