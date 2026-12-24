/* field3d/room/halls.ts — the furniture of a parliament's house of the 1900s–1910s (schema 2.26): the Tauride palace as the State Duma
   furnished it and as the revolution found it in 1917–1918. A deputy's fixed armchair and the desk (пюпитр) before it, in arcs round
   the tribune; a desk with a clean notepad and a sharpened pencil on it (Mstislavsky, «Пять дней», 1922, p. 82: «за матовыми
   пюпитрами, на которых... насмешливо белели... чистые, непочатые блок-ноты и остро отточенные карандаши»); the chairman's high armchair
   («на председательском высоком кресле»: Tyrkova-Williams, 1990, p. 265) and his desk with its bell (Mstislavsky, p. 91); the orator's
   tribune; an oak railing of turned balusters («за дубовой оградой, окаймляющей трибуну»: Mstislavsky, p. 81); a long table under green
   cloth and the committee's table; leather armchairs and a leather sofa (Shulgin, «Дни», 1925, p. 44: «Удобное кожаное кресло»); a red
   silk bench (p. 127: «красных шелковых скамейках»); the great mirror of the chairman's room («того большого зеркала, что занимает почти
   всю стену», p. 127); a half-round table of the Catherine hall (Sukhanov, «Записки о революции», кн. 1, 1919, p. 116); the big clock over
   the doors (p. 120); a full-length portrait in a wide gilt frame and the same frame empty, its canvas torn out (p. 119); a bench of the
   gallery; a board laid on stools and a stool (p. 93); a telephone with the inkstand and papers of a desk; a heap of papers and files;
   three rifles stood together «в козлы» and a soldier asleep on the floor under his greatcoat (p. 102—103).

   Types, not the measured pieces of the palace: no plan or drawing of the Duma's furniture was read; a scene says in its `note` what
   each rests on and what is ours. The portrait is painted by us in a general way — a standing figure in a dark uniform on a dark ground —
   after no picture: the scene's card says whose portrait hung there. Same conventions as furniture.ts: metres, base at y = 0, the front
   towards −z (one who sits faces −z; a desk's sitter is on its +z side, its closed front towards −z; a picture's face is −z, its origin
   the middle of its lower edge on the wall). It is drawn as furniture.ts draws its own (R-19): one instanced draw a kind of many pieces, the
   far pieces of the most numerous in a coarse shape, the single pieces batched (streets.ts). */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit } from './props';

type V3 = [number, number, number];
const H = Math.PI / 2;

/* the woods, the stuffs and the metals (sRGB, before the instance's shade) */
const OAK = 0x5a3a24, OAK_DARK = 0x3e2616, OAK_MID = 0x4a2e1c, CRIMSON = 0x7a2a26, CRIMSON_DARK = 0x5e1e1c, LEATHER = 0x4a2a20, LEATHER_D = 0x3a201a;
const BAIZE = 0x3e5a3a, BAIZE_D = 0x324a30, GILT = 0xc9a24a, GILT_L = 0xe0c47a, SILK_RED = 0x8a2a2a, PAPER = 0xece6d6, PAPER_OLD = 0xd8ccb0;
const NICKEL = 0xc0c0bc, BRASS = 0xa8863e, BLACK = 0x161414, GLASS = 0xaab8bc, STOCK = 0x5a3a22, STEEL = 0x3a3c3e, WOOL = 0x5e5c4c, WOOL_D = 0x4a4838, PINE = 0xa88a5e;

/** a soft block: a box with its edges rounded (one segment: light, for the many seats of a hall) whose top swells by `puff` */
function soft(k: Kit, w: number, h: number, d: number, r: number, color: number, at: V3, puff = 0, turn?: V3) {
  const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  if (puff) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y <= 0) continue;
      const u = Math.min(1, Math.abs(p.getX(i)) / (w / 2)), v = Math.min(1, Math.abs(p.getZ(i)) / (d / 2));
      p.setY(i, y + puff * (1 - u * u) * (1 - v * v));
    }
    g.computeVertexNormals();
  }
  return k.put(g, color, at, turn);
}
/** a board with its edges eased */
const plank = (k: Kit, w: number, h: number, d: number, color: number, at: V3, turn?: V3) => k.put(new RoundedBoxGeometry(w, h, d, 1, Math.min(0.006, w / 3, h / 3, d / 3)), color, at, turn);
/** a turned leg from y0 up h: foot, waist, vase, block; r its thickest */
function turned(k: Kit, x: number, z: number, h: number, r: number, color: number, y0 = 0, seg = 8) {
  const p: [number, number][] = [[0.001, 0], [r * 0.75, 0], [r * 0.8, 0.04], [r * 0.5, 0.1], [r, 0.4], [r * 0.6, 0.62], [r * 0.8, 0.68], [r * 0.6, 0.74], [r * 0.7, 1]];
  k.lathe(p.map(([a, b]) => [a, b * h] as [number, number]), color, [x, y0, z], 0, seg);
}
/** a turned baluster between y0 and y0 + h */
function baluster(k: Kit, x: number, z: number, h: number, r: number, color: number, y0 = 0) {
  const p: [number, number][] = [[0.001, 0], [r, 0], [r, 0.08], [r * 0.55, 0.14], [r * 1.05, 0.42], [r * 0.45, 0.72], [r * 0.7, 0.8], [r * 0.5, 0.86], [r, 0.9], [r, 1]];
  k.lathe(p.map(([a, b]) => [a, b * h] as [number, number]), color, [x, y0, z], 0, 7);
}
/** a raised panel on a face lying in the plane z = z0, facing −z: a frame of four mouldings and a field a hair proud */
function panel(k: Kit, w: number, h: number, at: V3, color: number, field: number, face = -1) {
  /* (light: one moulding block and the field standing proud of it, for the hundreds of desks of a hall) */
  const [x, y, z] = at, t = 0.012, m = Math.min(0.04, w / 6, h / 6);
  k.box(w, h, t * 0.5, color, [x, y, z + face * t * 0.25]);
  k.box(w - 2 * m, h - 2 * m, t, field, [x, y, z + face * t * 0.5]);
}

/* ———— the hall of sittings ———— */

/** a deputy's armchair, fixed in its row: wooden side cheeks to the floor that carry the arms, a leather seat and a padded back leaning
 *  a little. «Я побрел в „белый зал“ заседаний, чтобы расположиться в депутатском кресле» (Sukhanov, p. 118); the crimson is the scene
 *  of 1906's (our reconstruction), the leather Shulgin's «удобное кожаное кресло» (p. 44) */
export function dumaSeatGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.56, D = 0.5;
  for (const s of [-1, 1]) {
    k.box( 0.04, 0.6, D - 0.04, OAK, [s * (W / 2 - 0.02), 0.3, 0.01]);
    k.box( 0.07, 0.035, D + 0.02, OAK_DARK, [s * (W / 2 - 0.02), 0.62, 0.0]);
  }
  k.box( W - 0.08, 0.06, D - 0.08, OAK_MID, [0, 0.34, 0.02]);
  soft(k, W - 0.1, 0.09, D - 0.1, 0.03, CRIMSON, [0, 0.415, -0.0], 0.018);
  /* the back: an oak frame and the padded leather in it, leaning back */
  k.group((g) => {
    g.box( W - 0.06, 0.58, 0.04, OAK, [0, 0.29, 0]);
    g.box(W - 0.14, 0.46, 0.06, CRIMSON, [0, 0.3, -0.04]);
    g.box( W - 0.02, 0.04, 0.06, OAK_DARK, [0, 0.6, 0]);
  }, [0, 0.4, D / 2 - 0.02], [-0.12, 0, 0]);
  return k.done();
}

function desk(pad: boolean): THREE.BufferGeometry {
  const k = new Kit(), W = 0.98, D = 0.44, h = 0.74;
  /* the closed front towards the tribune, in two raised panels, on a plinth */
  k.box( W - 0.02, 0.08, 0.05, OAK_DARK, [0, 0.04, -D / 2 + 0.03]);
  k.box( W - 0.04, h - 0.1, 0.025, OAK, [0, 0.08 + (h - 0.1) / 2, -D / 2 + 0.02]);
  for (const s of [-1, 1]) panel(k, W / 2 - 0.1, h - 0.26, [s * (W / 4 - 0.01), 0.42, -D / 2 + 0.005], OAK_MID, OAK);
  /* the two ends and a shelf under the top for papers */
  for (const s of [-1, 1]) k.box( 0.03, h - 0.02, D - 0.04, OAK, [s * (W / 2 - 0.015), (h - 0.02) / 2, 0]);
  k.box( W - 0.06, 0.018, D - 0.12, OAK_MID, [0, 0.58, -0.03]);
  /* the top, falling a little towards the one who sits (matte: «за матовыми пюпитрами»), and the ledge on its lower edge */
  k.group((g) => {
    g.box( W, 0.03, D, OAK_DARK, [0, 0, 0]);
    g.box(W - 0.08, 0.004, D - 0.1, 0x2e1c12, [0, 0.016, -0.01]);
    g.box( W - 0.04, 0.025, 0.02, OAK_DARK, [0, 0.025, D / 2 - 0.012]);
    if (pad) {
      g.box(0.15, 0.008, 0.21, PAPER, [-0.18, 0.022, 0.0], [0, 0.08, 0]);
      g.box(0.15, 0.004, 0.02, 0x8a3a2a, [-0.18, 0.027, -0.095], [0, 0.08, 0]);
      g.stick([0.02, 0.03, 0.12], [0.19, 0.03, 0.1], 0.004, 0.004, 0x2a5a3a, 6);
      g.stick([0.19, 0.03, 0.1], [0.205, 0.03, 0.098], 0.004, 0.0008, 0xc8a878, 6);
    }
  }, [0, h + 0.015, 0], [0.07, 0, 0]);
  return k.done();
}
/** the desk before a deputy's seat (пюпитр): its closed front in two panels towards the tribune, a shelf for papers, a top falling a
 *  little towards the one who sits, its edge a ledge; top at 0.77 m in its middle */
export const dumaDeskGeometry = () => desk(false);
/** the same desk with the administration's clean notepad and a sharpened pencil laid on it (Mstislavsky, p. 82) */
export const dumaDeskPadGeometry = () => desk(true);

/** the chairman's high armchair on the tribune: a wide soft seat, a tall padded back under a carved crest, arms on turned posts */
export function chairmanChairGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.78, D = 0.66;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) turned(k, x * (W / 2 - 0.05), z * (D / 2 - 0.05), 0.4, 0.035, OAK_DARK);
  plank(k, W, 0.08, D, OAK_DARK, [0, 0.42, 0]);
  soft(k, W - 0.08, 0.12, D - 0.08, 0.04, CRIMSON, [0, 0.52, -0.02], 0.025);
  for (const s of [-1, 1]) {
    turned(k, s * (W / 2 - 0.05), -D / 2 + 0.06, 0.3, 0.03, OAK_DARK, 0.46);
    plank(k, 0.08, 0.05, D, OAK_DARK, [s * (W / 2 - 0.04), 0.78, 0.02]);
    soft(k, 0.06, 0.04, D - 0.1, 0.015, CRIMSON, [s * (W / 2 - 0.04), 0.81, 0.02]);
  }
  k.group((g) => {
    for (const s of [-1, 1]) plank(g, 0.07, 1.06, 0.07, OAK_DARK, [s * (W / 2 - 0.04), 0.53, 0]);
    soft(g, W - 0.16, 0.86, 0.09, 0.04, CRIMSON, [0, 0.5, -0.03], 0.012);
    plank(g, W + 0.02, 0.08, 0.08, OAK_DARK, [0, 1.06, 0]);
    g.put(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 18, 1, false, -1.1, 2.2).rotateX(H).scale(1, 0.42, 1), OAK_DARK, [0, 1.1, 0]);
    g.put(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12).rotateX(H), GILT, [0, 1.17, -0.03]);
    for (const s of [-1, 1]) g.ball(0.035, GILT, [s * (W / 2 - 0.04), 1.13, 0]);
  }, [0, 0.46, D / 2 - 0.04], [-0.08, 0, 0]);
  return k.done();
}

/** the chairman's desk on the tribune under green cloth, its front towards the hall in panels, and on it the bell, an inkstand and his
 *  papers («пододвигает звонок ближе»: Mstislavsky, p. 91); 3.4 m long */
export function chairmanDeskGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 3.4, D = 0.7, h = 0.82;
  plank(k, W, 0.08, D, OAK_DARK, [0, 0.04, 0]);
  plank(k, W - 0.04, h - 0.12, D - 0.06, OAK, [0, 0.08 + (h - 0.12) / 2, 0.02]);
  for (let i = 0; i < 4; i++) panel(k, W / 4 - 0.14, h - 0.3, [-W / 2 + (i + 0.5) * (W / 4), 0.44, -D / 2 + 0.05], OAK_MID, OAK);
  for (let i = 0; i <= 4; i++) plank(k, 0.06, h - 0.1, 0.03, OAK_DARK, [-W / 2 + 0.03 + i * ((W - 0.06) / 4), 0.08 + (h - 0.1) / 2, -D / 2 + 0.03]);
  plank(k, W + 0.06, 0.04, D + 0.06, OAK_DARK, [0, h - 0.02, 0]);
  /* the cloth over the top, falling a hand's breadth over the front */
  k.box(W + 0.04, 0.012, D + 0.04, BAIZE, [0, h + 0.006, 0]).box(W + 0.04, 0.14, 0.012, BAIZE_D, [0, h - 0.06, -D / 2 - 0.026]);
  /* the bell: a bronze cup on a turned handle */
  k.lathe([[0.001, 0], [0.045, 0], [0.042, 0.02], [0.03, 0.055], [0.012, 0.065], [0.01, 0.09], [0.016, 0.1], [0.001, 0.11]], BRASS, [0.28, h + 0.012, 0.05], 0, 12);
  /* an inkstand: a marble slab, two glass wells with brass lids */
  k.box(0.32, 0.03, 0.18, 0xd8d2c4, [-0.4, h + 0.027, -0.08]);
  for (const s of [-1, 1]) { k.cyl(0.035, 0.035, 0.05, GLASS, [-0.4 + s * 0.08, h + 0.067, -0.08], undefined, 10); k.cyl(0.03, 0.02, 0.02, BRASS, [-0.4 + s * 0.08, h + 0.1, -0.08], undefined, 10); }
  /* his papers: a sheet before him and a pile at his left */
  k.box(0.24, 0.004, 0.32, PAPER, [0, h + 0.014, 0.12], [0, 0.05, 0]);
  for (let i = 0; i < 6; i++) k.box(0.23, 0.006, 0.31, i % 2 ? PAPER : PAPER_OLD, [0.7, h + 0.016 + i * 0.007, 0.08], [0, 0.03 * (i % 3) - 0.03, 0]);
  return k.done();
}

/** the orator's tribune (кафедра) below the chairman's: a panelled body on a plinth with pilasters at its corners and a cornice, a reading
 *  top sloping to the one who speaks; its face (towards the hall) is −z, the speaker on its +z side; 1.5 by 0.9 m, 1.2 m high */
export function kafedraGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 1.5, D = 0.9, h = 1.2;
  plank(k, W + 0.06, 0.1, D + 0.06, OAK_DARK, [0, 0.05, 0]);
  plank(k, W - 0.04, h - 0.2, D - 0.04, OAK, [0, 0.1 + (h - 0.2) / 2, 0]);
  panel(k, W - 0.5, h - 0.45, [0, 0.58, -D / 2 + 0.02], OAK_MID, OAK);
  for (const s of [-1, 1]) k.group((g) => panel(g, D - 0.4, h - 0.45, [0, 0.58, 0], OAK_MID, OAK), [s * (W / 2 - 0.02), 0, 0], [0, -s * H, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    plank(k, 0.09, h - 0.2, 0.09, OAK_DARK, [sx * (W / 2 - 0.02), 0.1 + (h - 0.2) / 2, sz * (D / 2 - 0.02)]);
    k.box(0.12, 0.05, 0.12, OAK_DARK, [sx * (W / 2 - 0.02), h - 0.13, sz * (D / 2 - 0.02)]);
  }
  plank(k, W + 0.1, 0.06, D + 0.1, OAK_DARK, [0, h - 0.07, 0]);
  /* the reading top: higher towards the hall, a ledge where the speaker's papers rest */
  k.group((g) => {
    plank(g, W - 0.1, 0.03, 0.6, OAK_DARK, [0, 0, 0]);
    g.box(W - 0.2, 0.004, 0.5, BAIZE, [0, 0.017, 0]);
    plank(g, W - 0.1, 0.03, 0.025, OAK_DARK, [0, 0.025, 0.3]);
  }, [0, h + 0.04, 0.08], [-0.16, 0, 0]);
  /* a glass of water for the speaker */
  k.cyl(0.03, 0.035, 0.11, GLASS, [0.55, h + 0.015, 0.25], undefined, 10);
  return k.done();
}

/** a section of an oak railing of turned balusters under a moulded handrail on a bottom rail, 2 m long and 0.95 m high, posts at its ends
 *  (Mstislavsky, p. 81: «за дубовой оградой, окаймляющей трибуну») */
export function railOakGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 2.0, h = 0.95;
  plank(k, L, 0.07, 0.11, OAK_DARK, [0, 0.035, 0]);
  for (let i = 0; i < 13; i++) baluster(k, -L / 2 + 0.14 + i * ((L - 0.28) / 12), 0, h - 0.13, 0.028, OAK, 0.07);
  plank(k, L, 0.06, 0.12, OAK_DARK, [0, h - 0.03, 0]);
  k.cyl(0.04, 0.04, L, OAK_DARK, [0, h + 0.01, 0], [0, 0, H], 8);
  for (const s of [-1, 1]) { plank(k, 0.1, h + 0.04, 0.1, OAK_DARK, [s * (L / 2 - 0.05), (h + 0.04) / 2, 0]); k.ball(0.045, OAK_DARK, [s * (L / 2 - 0.05), h + 0.08, 0]); }
  return k.done();
}

/** a bench of the gallery (хоры), 2.6 m long: a stuffed seat in crimson cloth on an oak frame and a low back */
export function galleryBenchGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 2.6, D = 0.42;
  for (const x of [-L / 2 + 0.06, 0, L / 2 - 0.06]) { k.box( 0.05, 0.36, D - 0.04, OAK, [x, 0.18, 0]); }
  k.box( L, 0.05, D, OAK_MID, [0, 0.36, 0]);
  soft(k, L - 0.04, 0.07, D - 0.04, 0.025, CRIMSON_DARK, [0, 0.42, -0.01], 0.012);
  for (const x of [-L / 2 + 0.06, 0, L / 2 - 0.06]) k.box( 0.05, 0.5, 0.04, OAK, [x, 0.62, D / 2 - 0.02], [-0.1, 0, 0]);
  k.group((g) => { g.box( L, 0.3, 0.035, OAK, [0, 0, 0]); soft(g, L - 0.12, 0.24, 0.04, 0.015, CRIMSON_DARK, [0, 0, -0.025]); }, [0, 0.72, D / 2 - 0.01], [-0.1, 0, 0]);
  return k.done();
}

/** a big clock in a carved oak case on a wall, its round white dial with black hands (Sukhanov, p. 120: «Большие часы над входными
 *  дверьми в зал»); the origin the middle of its lower edge on the wall, its face −z; 0.9 m across */
export function wallClockGeometry(): THREE.BufferGeometry {
  const k = new Kit(), R = 0.38;
  k.box(1.0, 1.0, 0.1, OAK_DARK, [0, 0.5, -0.05]);
  k.put(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 24, 1, false, -1.0, 2.0).rotateX(H).scale(1, 0.4, 1), OAK_DARK, [0, 1.0, -0.06]);
  k.put(new THREE.TorusGeometry(R + 0.02, 0.025, 6, 32), GILT, [0, 0.5, -0.105]);
  k.put(new THREE.CircleGeometry(R, 32).rotateY(Math.PI), 0xf0ece0, [0, 0.5, -0.102]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    k.box(i % 3 ? 0.012 : 0.022, 0.05, 0.004, BLACK, [Math.sin(a) * (R - 0.04), 0.5 + Math.cos(a) * (R - 0.04), -0.106], [0, 0, -a]);
  }
  /* the hands at about a quarter to twelve, as the night of 27 February draws on (and they stand so in the scene of 1918 too) */
  const hand = (len: number, w: number, a: number) => k.box(w, len, 0.004, BLACK, [Math.sin(a) * len / 2, 0.5 + Math.cos(a) * len / 2, -0.11], [0, 0, -a]);
  hand(0.2, 0.022, -0.15); hand(0.3, 0.012, -Math.PI / 2);
  k.ball(0.02, BLACK, [0, 0.5, -0.112]);
  for (const s of [-1, 1]) k.ball(0.05, GILT, [s * 0.45, 0.06, -0.08]);
  return k.done();
}

/* ———— a portrait and its frame ———— */
type RGB = [number, number, number];
const rgb = (h: number): RGB => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** a standing figure in a dark uniform on a dark ground, by a column and a curtain: no one in particular, drawn by us in a few soft forms */
function figure(u: number, v: number): RGB {
  const x = u - 0.5;
  let c = mix(rgb(0x2a2a22), rgb(0x4a4636), sstep(0.0, 0.9, v) * 0.6);
  c = mix(c, rgb(0x5a2420), sstep(0.32, 0.36, -x) * sstep(0.2, 0.5, v));              // the curtain at the left
  c = mix(c, rgb(0x3a3428), sstep(0.24, 0.0, v));                                       // the floor
  const head = sstep(0.06, 0.045, Math.hypot(x * 1.2, (v - 0.8) * 0.9));
  const coat = sstep(0.13, 0.11, Math.abs(x) - 0.07 * sstep(0.74, 0.45, v)) * sstep(0.35, 0.37, v) * sstep(0.76, 0.74, v);
  const legs = sstep(0.07, 0.06, Math.abs(Math.abs(x) - 0.04)) * sstep(0.08, 0.1, v) * sstep(0.38, 0.36, v);
  const belt = sstep(0.012, 0.004, Math.abs(v - 0.5)) * coat;
  const epaul = sstep(0.03, 0.02, Math.hypot(Math.abs(x) - 0.11, v - 0.72));
  c = mix(c, rgb(0x1e2228), coat); c = mix(c, rgb(0x2a2a30), legs);
  c = mix(c, rgb(0xa8884a), Math.max(belt, epaul));
  c = mix(c, rgb(0xc4a08a), head);
  c = mix(c, rgb(0x4a3428), sstep(0.065, 0.05, Math.hypot(x * 1.2, (v - 0.785) * 0.9)) * sstep(0.77, 0.75, v));    // the beard
  return c;
}
function frame(k: Kit, w: number, h: number, f: number) {
  for (const s of [-1, 1]) {
    plank(k, w + 2 * f, f, 0.09, GILT, [0, s < 0 ? f / 2 : h + 1.5 * f, -0.045]);
    plank(k, f, h, 0.09, GILT, [s * (w / 2 + f / 2), f + h / 2, -0.045]);
    k.box(w + 0.03, 0.03, 0.03, GILT_L, [0, s < 0 ? f - 0.012 : f + h + 0.012, -0.095]);
    k.box(0.03, h + 0.03, 0.03, GILT_L, [s * (w / 2 + 0.012), f + h / 2, -0.095]);
  }
  /* a carved crest over the top of the frame */
  k.put(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 16, 1, false, -1.2, 2.4).rotateX(H).scale(1, 0.5, 1), GILT, [0, h + 2 * f, -0.05]);
}
/** a full-length portrait, 2.4 by 3.2 m of canvas, in a wide gilt frame: the one that hung over the chairman's place, painted here by us
 *  in a general way (Sukhanov, p. 119: «репинского портрета Николая II»; the scene's card says so) */
export function portraitGeometry(): THREE.BufferGeometry {
  const k = new Kit(), w = 2.4, h = 3.2, f = 0.2, cols = 24, rows = 32;
  const g = new THREE.PlaneGeometry(w, h, cols, rows).rotateY(Math.PI).toNonIndexed(), p = g.getAttribute('position'), c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [r, gg, b] = figure(0.5 - p.getX(i) / w, p.getY(i) / h + 0.5), lin = new THREE.Color().setRGB(r, gg, b, THREE.SRGBColorSpace);
    c.set([lin.r, lin.g, lin.b], i * 3);
  }
  g.translate(0, f + h / 2, -0.04);
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1));
  g.deleteAttribute('uv');
  k.parts.push(g);
  frame(k, w, h, f);
  return k.done();
}
/** the same frame after the canvas was pulled out with bayonets: the stretcher bare, rags of canvas hanging at its edges, the wall
 *  showing through (Sukhanov, p. 119: «Над председательским местом... осталась пустая рама») */
export function frameEmptyGeometry(): THREE.BufferGeometry {
  const k = new Kit(), w = 2.4, h = 3.2, f = 0.2;
  frame(k, w, h, f);
  for (const s of [-1, 1]) { k.box(w, 0.06, 0.02, PINE, [0, s < 0 ? f + 0.03 : f + h - 0.03, -0.02]); k.box(0.06, h, 0.02, PINE, [s * (w / 2 - 0.03), f + h / 2, -0.02]); }
  k.box(0.05, h - 0.1, 0.02, PINE, [0, f + h / 2, -0.015]);
  /* the rags left on the tacks: torn tongues of canvas, the paint dark on their face */
  for (let i = 0; i < 14; i++) {
    const t = i / 13, along = i % 2 === 0, len = 0.06 + 0.1 * Math.abs(Math.sin(i * 2.3));
    if (along) k.box(0.1 + 0.08 * Math.abs(Math.sin(i * 1.7)), len, 0.004, 0x2a2822, [-w / 2 + 0.1 + t * (w - 0.2), f + h - 0.06 - len / 2, -0.035], [0, 0, 0.2 * Math.sin(i * 3.1)]);
    else k.box(len, 0.1 + 0.1 * Math.abs(Math.sin(i * 1.3)), 0.004, 0x34302a, [(i % 4 === 1 ? -1 : 1) * (w / 2 - 0.06 - len / 2), f + 0.2 + t * (h - 0.4), -0.035], [0, 0, 0.15 * Math.sin(i * 2.9)]);
  }
  return k.done();
}

/* ———— the rooms of the committee and of the Soviet ———— */

/** a long table, 1.8 by 0.9 m, under green cloth hanging a span over its edges, on four turned legs; such tables set end to end make the
 *  table «покоем» of the budget commission's room («крытый сукном стол»: Sukhanov, p. 93) */
export function tableBaizeGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 1.8, D = 0.9, h = 0.76;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) turned(k, sx * (L / 2 - 0.08), sz * (D / 2 - 0.08), h - 0.04, 0.032, OAK);
  plank(k, L - 0.06, 0.1, D - 0.06, OAK, [0, h - 0.09, 0]);
  plank(k, L, 0.03, D, OAK_DARK, [0, h - 0.015, 0]);
  k.box(L + 0.04, 0.008, D + 0.04, BAIZE, [0, h + 0.004, 0]);
  for (const s of [-1, 1]) { k.box(L + 0.04, 0.22, 0.008, BAIZE_D, [0, h - 0.11, s * (D / 2 + 0.02)]); k.box(0.008, 0.22, D + 0.04, BAIZE_D, [s * (L / 2 + 0.02), h - 0.11, 0]); }
  return k.done();
}
/** the committee's table in the chairman's room, 4.2 by 1.5 m, on six carved legs, under green cloth */
export function tableCommitteeGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 4.2, D = 1.5, h = 0.76;
  for (const x of [-L / 2 + 0.12, 0, L / 2 - 0.12]) for (const sz of [-1, 1]) turned(k, x, sz * (D / 2 - 0.12), h - 0.05, 0.045, OAK_DARK);
  plank(k, L - 0.1, 0.12, D - 0.1, OAK_DARK, [0, h - 0.1, 0]);
  plank(k, L, 0.04, D, OAK_DARK, [0, h - 0.02, 0]);
  k.box(L + 0.04, 0.008, D + 0.04, BAIZE, [0, h + 0.004, 0]);
  for (const s of [-1, 1]) { k.box(L + 0.04, 0.16, 0.008, BAIZE_D, [0, h - 0.08, s * (D / 2 + 0.02)]); k.box(0.008, 0.16, D + 0.04, BAIZE_D, [s * (L / 2 + 0.02), h - 0.08, 0]); }
  return k.done();
}
/** a half-round table of the Catherine hall, 2.2 m across its straight side, on five legs, under green cloth (Sukhanov, p. 116: «на концах
 *  ее, в эпоху Думы, стояли полукруглые столы с креслами»); the straight side is +z */
export function tableHalfRoundGeometry(): THREE.BufferGeometry {
  const k = new Kit(), R = 1.1, h = 0.76;
  for (const a of [-H + 0.15, -0.6, 0, 0.6, H - 0.15]) turned(k, Math.sin(a) * (R - 0.12), -Math.cos(a) * (R - 0.12), h - 0.05, 0.035, OAK);
  k.put(new THREE.CylinderGeometry(R - 0.06, R - 0.06, 0.1, 20, 1, false, -H, Math.PI), OAK, [0, h - 0.09, 0], [0, Math.PI, 0]);
  k.put(new THREE.CylinderGeometry(R, R, 0.03, 24, 1, false, -H, Math.PI), OAK_DARK, [0, h - 0.015, 0], [0, Math.PI, 0]);
  k.put(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.008, 24, 1, false, -H, Math.PI), BAIZE, [0, h + 0.004, 0], [0, Math.PI, 0]);
  k.put(new THREE.CylinderGeometry(R + 0.025, R + 0.025, 0.18, 24, 1, true, -H, Math.PI), BAIZE_D, [0, h - 0.09, 0], [0, Math.PI, 0]);
  return k.done();
}

/** a deep leather armchair of a cabinet: a square stuffed body, a thick seat cushion, rolled arms, a back padded in rows of buttons,
 *  short turned feet (Shulgin, p. 44, 127; Sukhanov, p. 82: «в комфортабельных креслах») */
export function armchairLeatherGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.84, D = 0.84;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) k.cyl(0.026, 0.032, 0.12, OAK_DARK, [x * (W / 2 - 0.07), 0.06, z * (D / 2 - 0.07)], undefined, 6);
  soft(k, W, 0.26, D, 0.05, LEATHER_D, [0, 0.25, 0]);
  soft(k, W - 0.24, 0.14, D - 0.2, 0.05, LEATHER, [0, 0.43, -0.06], 0.03);
  soft(k, W - 0.04, 0.5, 0.2, 0.07, LEATHER, [0, 0.62, D / 2 - 0.1], 0.02, [-0.1, 0, 0]);
  for (const s of [-1, 1]) {
    soft(k, 0.14, 0.26, D - 0.06, 0.05, LEATHER, [s * (W / 2 - 0.07), 0.5, 0.0], 0.02);
    k.cyl(0.07, 0.07, D - 0.08, LEATHER, [s * (W / 2 - 0.07), 0.62, -0.01], [H, 0, 0], 8);
  }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) k.put(new THREE.SphereGeometry(0.012, 5, 3).scale(1, 1, 0.6), LEATHER_D, [-0.21 + i * 0.14, 0.62 + r * 0.16, D / 2 - 0.205 - r * 0.016]);
  return k.done();
}
/** a leather sofa of the same set, 2 m long (the soft sofas of the Duma's rooms: «на мягких диванах», Sokolov, 1924, p. 67) */
export function sofaLeatherGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 2.0, D = 0.86;
  for (const x of [-W / 2 + 0.08, 0, W / 2 - 0.08]) for (const z of [-1, 1]) k.cyl(0.026, 0.032, 0.12, OAK_DARK, [x, 0.06, z * (D / 2 - 0.07)], undefined, 6);
  soft(k, W, 0.26, D, 0.05, LEATHER_D, [0, 0.25, 0]);
  for (const s of [-1, 1]) soft(k, W / 2 - 0.16, 0.13, D - 0.22, 0.05, LEATHER, [s * (W / 4 - 0.04), 0.43, -0.06], 0.03);
  soft(k, W - 0.06, 0.48, 0.2, 0.07, LEATHER, [0, 0.62, D / 2 - 0.1], 0.02, [-0.1, 0, 0]);
  for (const s of [-1, 1]) { soft(k, 0.15, 0.28, D - 0.06, 0.05, LEATHER, [s * (W / 2 - 0.075), 0.5, 0], 0.02); k.cyl(0.075, 0.075, D - 0.08, LEATHER, [s * (W / 2 - 0.075), 0.63, -0.01], [H, 0, 0], 8); }
  for (let i = 0; i < 9; i++) k.put(new THREE.SphereGeometry(0.012, 5, 3).scale(1, 1, 0.6), LEATHER_D, [-0.8 + i * 0.2, 0.68, D / 2 - 0.205]);
  return k.done();
}
/** a chair of the Duma's rooms: turned front legs, a leather seat and a padded leather back between oak posts */
export function chairLeatherGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.46, D = 0.46;
  for (const s of [-1, 1]) {
    turned(k, s * (W / 2 - 0.03), -D / 2 + 0.03, 0.42, 0.026, OAK_DARK);
    k.rod([s * (W / 2 - 0.03), 0, D / 2 - 0.03], [s * (W / 2 - 0.03), 0.98, D / 2 + 0.04], 0.034, OAK_DARK);
  }
  plank(k, W, 0.05, D, OAK_DARK, [0, 0.42, 0]);
  soft(k, W - 0.04, 0.06, D - 0.05, 0.025, LEATHER, [0, 0.47, -0.01], 0.015);
  k.group((g) => { soft(g, W - 0.08, 0.36, 0.05, 0.02, LEATHER, [0, 0, 0], 0.008); plank(g, W - 0.02, 0.05, 0.04, OAK_DARK, [0, 0.21, 0]); }, [0, 0.74, D / 2 + 0.01], [-0.1, 0, 0]);
  return k.done();
}
/** a bench stuffed and covered in red silk, on six turned legs, no back, 1.6 m (Shulgin, p. 127: «на... красных шелковых скамейках») */
export function benchSilkGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 1.6, D = 0.46;
  for (const x of [-L / 2 + 0.07, 0, L / 2 - 0.07]) for (const z of [-1, 1]) turned(k, x, z * (D / 2 - 0.06), 0.3, 0.028, 0x2a1a12);
  plank(k, L, 0.08, D, 0x2a1a12, [0, 0.33, 0]);
  soft(k, L - 0.02, 0.12, D - 0.02, 0.04, SILK_RED, [0, 0.43, 0], 0.025);
  for (let i = 0; i < 7; i++) k.put(new THREE.SphereGeometry(0.01, 5, 3).scale(1, 0.6, 1), 0x5a1a1a, [-0.6 + i * 0.2, 0.5, 0]);
  return k.done();
}
/** the great mirror of the chairman's room, 2.4 by 3 m of glass in a gilt frame under a crest, on a low console (Shulgin, p. 127: «того
 *  большого зеркала, что занимает почти всю стену»); the origin the middle of its foot on the wall, its face −z */
export function mirrorGreatGeometry(): THREE.BufferGeometry {
  const k = new Kit(), w = 2.4, h = 3.0, f = 0.14, y0 = 0.8;
  plank(k, w + 0.3, 0.06, 0.42, 0x2a1a12, [0, y0 - 0.03, -0.21]);
  for (const s of [-1, 1]) k.put(new THREE.CylinderGeometry(0.05, 0.03, y0 - 0.06, 8).scale(1, 1, 0.8), GILT, [s * (w / 2 + 0.05), (y0 - 0.06) / 2, -0.32]);
  plank(k, w + 0.3, 0.08, 0.12, 0x2a1a12, [0, 0.04, -0.06]);
  /* the glass: grey-green, a little lighter where it catches the room's lamps */
  const g = new THREE.PlaneGeometry(w, h, 6, 8).rotateY(Math.PI).toNonIndexed(), p = g.getAttribute('position'), c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) / h + 0.5, u = p.getX(i) / w + 0.5, t = 0.35 + 0.35 * sstep(0.2, 0.9, v) * (0.7 + 0.3 * Math.sin(u * 3)), [r, gg, b] = mix(rgb(0x5a6866), rgb(0xb8c6c4), t);
    const lin = new THREE.Color().setRGB(r, gg, b, THREE.SRGBColorSpace);
    c.set([lin.r, lin.g, lin.b], i * 3);
  }
  g.translate(0, y0 + f + h / 2, -0.02);
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1));
  g.deleteAttribute('uv');
  k.parts.push(g);
  k.group((q) => frame(q, w, h, f), [0, y0, 0]);
  return k.done();
}

/** a board laid on two stools along a wall, 3 m: the seats of the Soviet's first sitting («на досках, положенных на что попало, вдоль
 *  стен»: Sukhanov, p. 93) */
export function boardBenchGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 3.0;
  for (const x of [-L / 2 + 0.35, L / 2 - 0.35]) k.group((g) => stoolParts(g, 0x6a5034), [x, 0, 0], [0, 0.2 * Math.sign(x), 0]);
  plank(k, L, 0.04, 0.3, PINE, [0, 0.47, 0], [0, 0.01, 0.01]);
  return k.done();
}
function stoolParts(k: Kit, color: number) {
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) k.rod([x * 0.15, 0, z * 0.15], [x * 0.17, 0.43, z * 0.17], 0.035, color);
  for (const s of [-1, 1]) { k.box(0.32, 0.03, 0.025, color, [0, 0.14, s * 0.155]); k.box(0.025, 0.03, 0.32, color, [s * 0.155, 0.2, 0]); }
  plank(k, 0.42, 0.035, 0.42, color, [0, 0.445, 0]);
}
/** a plain wooden stool (табурет), 0.42 m square, 0.46 high (Sukhanov, p. 98: «встав на табуретку») */
export function stoolGeometry(): THREE.BufferGeometry { const k = new Kit(); stoolParts(k, 0x7a5a3a); return k.done(); }

/** what lies on a working desk of the Duma's rooms: a desk telephone of the 1910s (a black stand, its receiver on the hook, the crank box
 *  beside it), an inkstand and pens, a pile of papers; 0.62 m across; it stands on a table at the table's height (Shulgin, p. 121, 131:
 *  «беспрерывный звон телефона»; Sukhanov, p. 103, 129) */
export function deskSetGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  /* the telephone: a stand with a mouthpiece, the receiver hung on its hook, a cord, a wooden box with its crank */
  k.cyl(0.06, 0.07, 0.025, BLACK, [-0.2, 0.0125, 0], undefined, 14);
  k.stick([-0.2, 0.02, 0], [-0.2, 0.26, 0], 0.012, 0.01, BLACK, 8);
  k.lathe([[0.001, 0], [0.018, 0], [0.03, 0.04], [0.035, 0.05], [0.001, 0.05]], BLACK, [-0.2, 0.25, -0.015], 0, 12);
  k.stick([-0.17, 0.22, 0], [-0.17, 0.33, 0.01], 0.012, 0.016, BLACK, 8);
  k.box(0.035, 0.008, 0.02, NICKEL, [-0.18, 0.2, 0]);
  k.stick([-0.2, 0.01, 0.05], [-0.05, 0.01, 0.12], 0.005, 0.005, 0x2a2420, 5);
  k.box(0.11, 0.08, 0.08, 0x4a2e1c, [-0.02, 0.04, 0.12]); k.cyl(0.012, 0.012, 0.03, NICKEL, [0.045, 0.05, 0.12], [0, 0, H], 6);
  /* the inkstand and two pens */
  k.box(0.22, 0.025, 0.13, 0x2a1a12, [0.12, 0.0125, -0.1]);
  for (const s of [-1, 1]) { k.cyl(0.03, 0.03, 0.045, GLASS, [0.12 + s * 0.055, 0.047, -0.1], undefined, 10); k.cyl(0.025, 0.015, 0.015, BRASS, [0.12 + s * 0.055, 0.077, -0.1], undefined, 10); }
  k.stick([0.05, 0.03, -0.03], [0.21, 0.03, -0.04], 0.004, 0.003, BLACK, 5);
  /* the papers */
  for (let i = 0; i < 8; i++) k.box(0.21, 0.005, 0.3, i % 3 ? PAPER : PAPER_OLD, [0.2, 0.0025 + i * 0.006, 0.1], [0, 0.08 * Math.sin(i * 2.1), 0]);
  k.box(0.21, 0.004, 0.3, PAPER, [0.0, 0.002, -0.05], [0, 0.4, 0]);
  return k.done();
}
/** a heap of papers on a table: piles of sheets, files tied with tape, a ledger, a loose sheet; 0.7 m across, laid at the table's height */
export function paperHeapGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  for (let p = 0; p < 4; p++) {
    const x = -0.24 + (p % 2) * 0.34, z = -0.12 + Math.floor(p / 2) * 0.26, n = 6 + (p * 5) % 9;
    for (let i = 0; i < n; i++) k.box(0.22, 0.006, 0.3, (i + p) % 4 ? PAPER : PAPER_OLD, [x + 0.01 * Math.sin(i * 1.7 + p), 0.003 + i * 0.007, z + 0.01 * Math.cos(i * 2.3)], [0, 0.06 * Math.sin(i * 3.1 + p), 0]);
  }
  for (let i = 0; i < 3; i++) { k.box(0.25, 0.03, 0.34, [0x6a5a3a, 0x4a5a6a, 0x7a6a4a][i]!, [0.32, 0.015 + i * 0.032, 0.02], [0, 0.1 * i - 0.1, 0]); k.box(0.012, 0.032, 0.35, 0xc8b8a0, [0.32, 0.016 + i * 0.032, 0.02], [0, 0.1 * i - 0.1, 0]); }
  k.box(0.22, 0.004, 0.3, PAPER, [-0.05, 0.002, 0.2], [0, 0.7, 0]);
  return k.done();
}

/* ———— the soldiers' night in the Catherine hall ———— */

/** a three-line rifle of 1891 with its bayonet fixed, laid from its butt at `a` to its muzzle at `b` (the bayonet beyond) */
function rifle(k: Kit, a: V3, b: V3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as V3, L = Math.hypot(...d), at = (t: number): V3 => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
  k.stick(a, at(0.3), 0.032, 0.02, STOCK, 6);           // the butt and the wrist
  k.stick(at(0.3), at(0.78), 0.02, 0.016, STOCK, 6);    // the fore-end
  k.stick(at(0.3), at(1), 0.009, 0.008, STEEL, 6);      // the barrel
  const tip: V3 = [b[0] + (d[0] / L) * 0.5, b[1] + (d[1] / L) * 0.5, b[2] + (d[2] / L) * 0.5];
  k.stick(b, tip, 0.006, 0.0015, 0x8a8c8e, 4);          // the bayonet
  k.box(0.025, 0.06, 0.03, STEEL, at(0.36));            // the bolt
}
/** three rifles stood together «в козлы», butts apart on the floor, their muzzles locked under the bayonets (Sukhanov, p. 102) */
export function rifleStackGeometry(): THREE.BufferGeometry {
  const k = new Kit(), top: V3 = [0, 1.2, 0];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    rifle(k, [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42], [top[0] + Math.cos(a + 1.2) * 0.025, top[1], top[2] + Math.sin(a + 1.2) * 0.025]);
  }
  return k.done();
}
/** a soldier asleep on the parquet under his greatcoat: the grey cloth over the curled body, the boots out at its foot, the cap pulled
 *  down, a pack under the head (Sukhanov, p. 102—103: «Третьи уже спят на полу, как спят на вокзалах»); no face; 1.7 m long */
export function greatcoatSleeperGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  k.box(0.9, 0.01, 1.3, WOOL_D, [0.05, 0.005, 0.05], [0, 0.15, 0]);                    // the coat's skirt spread under him
  soft(k, 0.42, 0.26, 0.72, 0.12, WOOL, [0, 0.13, -0.05], 0.04, [0, 0.12, 0.1]);       // the body under the coat, on its side
  soft(k, 0.36, 0.2, 0.4, 0.09, WOOL, [0.06, 0.1, 0.45], 0.02, [0, -0.25, 0]);          // the legs drawn up
  for (const s of [-1, 1]) k.box(0.1, 0.1, 0.24, BLACK, [0.1 + s * 0.06, 0.06, 0.72], [0, -0.3, 0]);   // the boots
  k.box(0.38, 0.16, 0.24, 0x6a5a3a, [-0.02, 0.08, -0.6]);                              // the pack under his head
  k.ball(0.1, 0x6e6a58, [0.0, 0.22, -0.48], 0.7);                                       // the head in its cap
  k.cyl(0.065, 0.065, 0.02, BLACK, [0.0, 0.24, -0.39], [H, 0, 0], 10);                  // the cap's peak
  k.box(0.28, 0.05, 0.12, WOOL_D, [-0.1, 0.27, -0.25], [0, 0.4, 0.3]);                   // the collar turned up
  return k.done();
}

/* ———— R-19: the same pieces as the far rows show them ————
   From the far rows of a hall (furniture.ts FAR_AT and more) a piece is drawn in these: the same outline, wood and leather, its faces
   in their colours, the same blocks of wood and leather, but its rounded cushions square, its raised panels laid flat on its faces and
   its pencil left to the near shape: fewer layers one over another and a half to a third of the triangles. Where the processor draws
   the picture, the hall's four hundred seats and desks drawn whole were a fifth of its frame; drawn so from 5 m off, next to nothing
   (BOARD R-19). */
/** a flat raised panel on a face at z0 facing −z: its frame and its field as two coloured quads, the field a hair proud */
function flatPanel(k: Kit, w: number, h: number, at: V3, color: number, field: number) {
  const [x, y, z] = at, m = Math.min(0.04, w / 6, h / 6);
  k.put(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), color, [x, y, z - 0.002]);
  k.put(new THREE.PlaneGeometry(w - 2 * m, h - 2 * m).rotateY(Math.PI), field, [x, y, z - 0.004]);
}
export function dumaSeatFarGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0.56, D = 0.5;
  for (const s of [-1, 1]) {
    k.box(0.04, 0.6, D - 0.04, OAK, [s * (W / 2 - 0.02), 0.3, 0.01]);
    k.box(0.07, 0.035, D + 0.02, OAK_DARK, [s * (W / 2 - 0.02), 0.62, 0.0]);
  }
  k.box(W - 0.08, 0.06, D - 0.08, OAK_MID, [0, 0.34, 0.02]);
  k.box(W - 0.1, 0.1, D - 0.1, CRIMSON, [0, 0.42, 0.0]);
  k.group((g) => {
    g.box(W - 0.06, 0.58, 0.04, OAK, [0, 0.29, 0]);
    g.box(W - 0.14, 0.46, 0.06, CRIMSON, [0, 0.3, -0.04]);
    g.box(W - 0.02, 0.04, 0.06, OAK_DARK, [0, 0.6, 0]);
  }, [0, 0.4, D / 2 - 0.02], [-0.12, 0, 0]);
  return k.done();
}
function deskFar(pad: boolean): THREE.BufferGeometry {
  const k = new Kit(), W = 0.98, D = 0.44, h = 0.74;
  k.box(W - 0.02, h - 0.02, 0.05, OAK, [0, (h - 0.02) / 2, -D / 2 + 0.025]);
  k.put(new THREE.PlaneGeometry(W - 0.02, 0.08).rotateY(Math.PI), OAK_DARK, [0, 0.04, -D / 2 - 0.002]);
  for (const s of [-1, 1]) flatPanel(k, W / 2 - 0.1, h - 0.26, [s * (W / 4 - 0.01), 0.42, -D / 2], OAK_MID, OAK);
  for (const s of [-1, 1]) k.box(0.03, h - 0.02, D - 0.04, OAK, [s * (W / 2 - 0.015), (h - 0.02) / 2, 0]);
  k.box(W - 0.06, 0.018, D - 0.12, OAK_MID, [0, 0.58, -0.03]);
  k.group((g) => {
    g.box(W, 0.03, D, OAK_DARK, [0, 0, 0]);
    g.put(new THREE.PlaneGeometry(W - 0.08, D - 0.1).rotateX(-H), 0x2e1c12, [0, 0.016, -0.01]);
    g.box(W - 0.04, 0.025, 0.02, OAK_DARK, [0, 0.025, D / 2 - 0.012]);
    if (pad) {
      g.put(new THREE.PlaneGeometry(0.15, 0.21).rotateX(-H).rotateY(0.08), PAPER, [-0.18, 0.019, 0.0]);
      g.put(new THREE.PlaneGeometry(0.15, 0.02).rotateX(-H).rotateY(0.08), 0x8a3a2a, [-0.18, 0.021, -0.095]);
    }
  }, [0, h + 0.015, 0], [0.07, 0, 0]);
  return k.done();
}
export const dumaDeskFarGeometry = () => deskFar(false);
export const dumaDeskPadFarGeometry = () => deskFar(true);
export function galleryBenchFarGeometry(): THREE.BufferGeometry {
  const k = new Kit(), L = 2.6, D = 0.42;
  for (const x of [-L / 2 + 0.06, 0, L / 2 - 0.06]) k.box(0.05, 0.36, D - 0.04, OAK, [x, 0.18, 0]);
  k.box(L, 0.12, D, CRIMSON_DARK, [0, 0.42, 0]);
  k.group((g) => { g.box(L, 0.3, 0.035, OAK, [0, 0, 0]); g.box(L - 0.12, 0.24, 0.02, CRIMSON_DARK, [0, 0, -0.027]); }, [0, 0.72, D / 2 - 0.01], [-0.1, 0, 0]);
  for (const x of [-L / 2 + 0.06, L / 2 - 0.06]) k.box(0.05, 0.5, 0.04, OAK, [x, 0.62, D / 2 - 0.02], [-0.1, 0, 0]);
  return k.done();
}
/** the far shapes of this file's most numerous kinds; any other kind far off is its own shape in the Kit's coarse mode */
export const HALL_FAR: Record<string, () => THREE.BufferGeometry> = {
  'duma-seat': dumaSeatFarGeometry, 'duma-desk': dumaDeskFarGeometry, 'duma-desk-pad': dumaDeskPadFarGeometry, 'gallery-bench': galleryBenchFarGeometry,
};

/** the kinds of this file (schema 2.26) */
export const HALLS = new Set<string>(['duma-seat', 'duma-desk', 'duma-desk-pad', 'chairman-chair', 'chairman-desk', 'kafedra', 'rail-oak', 'gallery-bench',
  'wall-clock', 'portrait-full', 'frame-empty', 'table-baize', 'table-committee', 'table-halfround', 'armchair-leather', 'sofa-leather', 'chair-leather',
  'bench-silk', 'mirror-great', 'board-bench', 'stool', 'desk-set', 'paper-heap', 'rifle-stack', 'greatcoat-sleeper']);
