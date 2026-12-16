/* field3d/room/shapes/voyages.ts — things one takes into the hand for the scene: Великие экспедиции (Кронштадт, 26 июля (7 августа)
   1803 года, «Надежда» и «Нева»). Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z).
   Registered in SHAPES by shapes/index.ts.

   What each shape follows (the scene's data says the same with its sources, data/eras/timemachine/kronstadt-1803.ts):
   - voyage-box-chronometer: a box timekeeper of John Arnold's type — the Deutsches Uhrenmuseum Furtwangen's Arnold No. 16 (London,
     ca. 1783, 14 × 14 cm, its case later) as Europeana shows the record: a square mahogany box in three tiers, the brass bowl hung in
     gimbals under a glass lid, a white dial with a seconds circle; state 1 — the outer lid thrown back and the key laid by. Krusenstern
     names his No. 128 «eine große Uhr (Box Time-keeper) von Arnold» (Reise um die Welt, Th. 1, 1811, S. 23); its look is the type's.
   - voyage-pocket-chronometer: a pocket chronometer (Arnold No. 1856, Krusenstern S. 23) as an open-face watch in a silver case with a
     hinged front cover, bow and ring; state 1 — the cover open. Reconstruction of the type.
   - voyage-sextant: a ten-inch sextant (Krusenstern S. 13: «zwei 10 zöllige Sextanten» by Troughton): a brass frame with a 60° limb of
     254 mm radius, an index arm with its vernier and reading glass, index mirror, horizon glass, shades, telescope, a wooden handle
     and three legs behind; it lies on its legs, the face up. State 1 — the index arm swung along the arc and the shades turned in.
   - voyage-reflecting-circle: Troughton's twelve-inch reflecting circle with Mendoza's flying vernier (Krusenstern S. 13): a full
     limb, an index arm across the centre with a vernier at each end, the mirrors and a telescope; state 1 — the arm turned.
   - voyage-lunar-tables: «eine saubere Abschrift der neuen Bürgschen Mondstafeln» (S. 14): a bound manuscript quarto; state 1 —
     open on its columns of figures (a pattern of a table, not a reading).
   - voyage-logbook: a ship's journal in folio; state 1 — open on ruled columns (hours, knots, course, wind) with a quill on it.
   - voyage-azimuth-compass: an azimuth compass (S. 13: «zwei Azimuthal Compasse»): a square box, the bowl in gimbals, a card of 32
     points, two sight vanes; state 1 — the vanes raised and turned to a bearing.
   - voyage-sea-chart: a sea chart rolled and tied; state 1 — spread: a coast with soundings, rhumb lines from two roses, a cartouche
     and a scale (a chart of no one place).
   - voyage-telescope: a spyglass of mahogany and brass, three draws; state 1 — drawn out. Reconstruction of the type. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const MAHOGANY = 0x5b2d1d, MAHOGANY_LO = 0x45200f, BRASS = 0xb5934a, BRASS_LO = 0x8a6d33, SILVER = 0xcac6bb, GLASS = 0xbcd3cf;
const ENAMEL = 0xf1ede3, INK = 0x2b2620, BLACK = 0x1b1a19, IVORY = 0xe8dfc8, PAPER = 0xe8ddc3, PARCH = 0xe6d8b8, LEATHER = 0x5a3520;
const MARBLED = 0x6a5a7a, SHADE_G = 0x3f6b3a, SHADE_R = 0x8c2222, SHADE_B = 0x2c4f7c, SEA = 0xb9cbc6, LAND = 0xe2d3a8, RED = 0x9a3b28;
const WALNUT = 0x6b4226, STEEL = 0x8d9296, MIRROR = 0xd9e2e4, VANE = 0x3a2f24;

/** a fixed scatter in [0, 1): the same numbers on every build (no Math.random) */
function hash(n: number): number {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** a flat strip from a to b lying on a level plane at height y */
function strip(k: Kit, a: [number, number], b: [number, number], w: number, y: number, color: number) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  k.flat(Math.hypot(dx, dz) + w * 0.5, w, color, [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [0, Math.atan2(-dz, dx), 0]);
}

/** ticks of a dial face up at height y: n strokes on a ring of radius r about (x, z) */
function dialTicks(k: Kit, x: number, y: number, z: number, r: number, n: number, len: number, w: number, color: number, every = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, big = every > 0 && i % every === 0, l = big ? len * 1.8 : len;
    k.box(big ? w * 1.6 : w, 0.0004, l, color, [x + Math.sin(a) * (r - l / 2), y, z - Math.cos(a) * (r - l / 2)], [0, -a, 0]);
  }
}

/** a dial lying face up: enamel disc, hour strokes, a seconds circle, two hands at (h:m) */
function dial(k: Kit, x: number, y: number, z: number, r: number, h: number, m: number) {
  k.cyl(r, r, 0.0015, ENAMEL, [x, y, z], undefined, 32);
  dialTicks(k, x, y + 0.0009, z, r * 0.92, 60, r * 0.06, r * 0.012, INK, 5);
  k.ring(r * 0.93, r * 0.006, INK, [x, y + 0.0009, z], [Math.PI / 2, 0, 0]);
  /* the seconds circle above the centre (towards the pendant, −z) */
  k.ring(r * 0.2, r * 0.005, INK, [x, y + 0.0009, z - r * 0.45], [Math.PI / 2, 0, 0]);
  dialTicks(k, x, y + 0.0009, z - r * 0.45, r * 0.2, 12, r * 0.04, r * 0.01, INK);
  const ha = ((h + m / 60) / 12) * Math.PI * 2, ma = (m / 60) * Math.PI * 2;
  for (const [len, w, a] of [[r * 0.5, r * 0.05, ha], [r * 0.78, r * 0.035, ma]] as const)
    k.box(w, 0.0006, len, BLACK, [x + Math.sin(a) * len * 0.4, y + 0.0014, z - Math.cos(a) * len * 0.4], [0, -a, 0]);
  k.cyl(r * 0.05, r * 0.05, 0.002, BLACK, [x, y + 0.0015, z], undefined, 10);
}

export const SHAPES_VOYAGES: Record<string, Shape> = {
  /** Arnold's box timekeeper: a square mahogany box of three tiers, brass-bound, the bowl hung in gimbals under a glass lid */
  'voyage-box-chronometer': (s) => {
    const k = new Kit(), W = 0.2, H = 0.13;
    k.bevel(W, H, W, 0.006, MAHOGANY, [0, H / 2, 0]);
    k.box(W + 0.004, 0.006, W + 0.004, MAHOGANY_LO, [0, 0.003, 0]);
    /* brass corner straps and a bound top edge */
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) k.box(0.012, H - 0.01, 0.012, BRASS, [x * (W / 2 - 0.002), H / 2, z * (W / 2 - 0.002)]);
    for (const m of [-1, 1]) { k.box(W, 0.006, 0.004, BRASS, [0, H - 0.003, m * W / 2]); k.box(0.004, 0.006, W, BRASS, [m * W / 2, H - 0.003, 0]); }
    /* the ivory label and the keyhole on the front, sunk handles at the sides */
    k.box(0.07, 0.022, 0.002, IVORY, [0, 0.085, -W / 2 - 0.001]);
    for (let i = 0; i < 9; i++) k.box(0.0035, 0.004, 0.0006, INK, [-0.027 + i * 0.0068, 0.085, -W / 2 - 0.0022]);
    k.cyl(0.006, 0.006, 0.002, BRASS, [0, 0.04, -W / 2 - 0.001], [Math.PI / 2, 0, 0], 12).box(0.002, 0.006, 0.003, BLACK, [0, 0.039, -W / 2 - 0.002]);
    for (const m of [-1, 1]) k.arc(0.022, 0.003, BRASS, [m * (W / 2 + 0.003), 0.075, 0], [0, Math.PI / 2, Math.PI], Math.PI, 4, 12);
    /* the middle tier: a frame with the glass over the movement */
    const gy = H + 0.012;
    k.box(W, 0.024, 0.02, MAHOGANY, [0, gy, -W / 2 + 0.01]).box(W, 0.024, 0.02, MAHOGANY, [0, gy, W / 2 - 0.01]);
    k.box(0.02, 0.024, W - 0.04, MAHOGANY, [-W / 2 + 0.01, gy, 0]).box(0.02, 0.024, W - 0.04, MAHOGANY, [W / 2 - 0.01, gy, 0]);
    k.box(W - 0.04, 0.002, W - 0.04, GLASS, [0, gy + 0.008, 0]);
    /* under the glass: the gimbal ring on its pivots, the brass bowl's rim, the bezel and the dial */
    const by = H + 0.002;
    k.ring(0.08, 0.004, BRASS, [0, by, 0], [Math.PI / 2, 0, 0]);
    for (const m of [-1, 1]) { k.box(0.012, 0.01, 0.008, BRASS_LO, [m * 0.085, by, 0]); k.box(0.008, 0.01, 0.012, BRASS_LO, [0, by - 0.004, m * 0.07]); }
    k.ring(0.068, 0.005, BRASS, [0, by + 0.001, 0], [Math.PI / 2, 0, 0]);
    k.cyl(0.066, 0.06, 0.05, BRASS_LO, [0, by - 0.024, 0], undefined, 28);
    dial(k, 0, by + 0.002, 0, 0.062, 10, 8);
    /* the outer lid: shut on the glass, or thrown back on its hinge */
    const lid = (c: Kit) => {
      c.bevel(W + 0.004, 0.026, W + 0.004, 0.005, MAHOGANY, [0, 0.013, -(W + 0.004) / 2]);
      c.box(W - 0.02, 0.004, W - 0.02, MAHOGANY_LO, [0, 0.026, -(W + 0.004) / 2]);
      for (const m of [-1, 1]) c.box(0.006, 0.006, W, BRASS, [m * (W / 2 - 0.002), 0.026, -(W + 0.004) / 2]);
    };
    k.group(lid, [0, gy + 0.012, W / 2 + 0.002], [s ? 1.95 : 0, 0, 0]);
    for (const m of [-1, 1]) k.cyl(0.004, 0.004, 0.03, BRASS, [m * 0.06, gy + 0.012, W / 2 + 0.002], [0, 0, Math.PI / 2], 8);
    if (s) {
      /* the winding key laid by: a steel square-socket shank, a brass bow */
      k.cyl(0.003, 0.003, 0.05, STEEL, [0.07, 0.004, -W / 2 - 0.05], [0, 0, Math.PI / 2], 8);
      k.arc(0.012, 0.003, BRASS, [0.1, 0.004, -W / 2 - 0.05], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 14);
    }
    return k.done();
  },

  /** a pocket chronometer: a silver open-face watch with a hinged front cover, its bow and ring, lying face up */
  'voyage-pocket-chronometer': (s) => {
    const k = new Kit(), R = 0.029, T = 0.012;
    k.lathe([[0.001, 0], [R * 0.9, 0], [R, T * 0.3], [R, T * 0.7], [R * 0.96, T], [0.001, T]], SILVER, [0, 0, 0], 0, 32);
    k.ring(R * 0.97, 0.0016, SILVER, [0, T, 0], [Math.PI / 2, 0, 0]);
    dial(k, 0, T + 0.0005, 0, R * 0.88, 7, 42);
    k.cyl(R * 0.9, R * 0.9, 0.0012, GLASS, [0, T + 0.003, 0], undefined, 28);
    /* pendant, bow and ring at −z */
    k.cyl(0.0035, 0.0035, 0.008, SILVER, [0, T / 2, -R - 0.004], [Math.PI / 2, 0, 0], 10);
    k.arc(0.009, 0.0016, SILVER, [0, T / 2, -R - 0.012], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 16);
    k.arc(0.006, 0.0012, BRASS, [0, T / 2, -R - 0.023], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 14);
    /* the front cover, hinged at +z: shut over the glass, or opened back */
    const cover = (c: Kit) => {
      c.lathe([[0.001, 0.0035], [R * 0.95, 0.0025], [R, 0], [R * 0.98, -0.0004], [0.001, 0.0028]], SILVER, [0, 0, -R], 0, 32);
      c.ring(R * 0.6, 0.0006, 0xa9a59a, [0, 0.0034, -R], [Math.PI / 2, 0, 0]);
    };
    k.group(cover, [0, T + 0.0015, R], [s ? 1.9 : 0, 0, 0]);
    k.cyl(0.0022, 0.0022, 0.012, SILVER, [0, T + 0.0015, R], [0, 0, Math.PI / 2], 8);
    /* a short fob chain laid out from the ring */
    for (let i = 0; i < 9; i++) {
      const a: [number, number, number] = [0.004 * Math.sin(i * 0.9), 0.0015, -R - 0.028 - i * 0.007];
      k.arc(0.0028, 0.0008, BRASS, a, [i % 2 ? Math.PI / 2 : 0, 0, 0], Math.PI * 2, 3, 8);
    }
    return k.done();
  },

  /** a ten-inch sextant lying face up on its three legs (frame drawn in its own plane, then laid flat) */
  'voyage-sextant': (s) => {
    const k = new Kit(), R = 0.254, P: [number, number] = [0, 0.27], SPAN = (64 * Math.PI) / 180, A0 = -Math.PI / 2 - SPAN / 2;
    const on = (a: number, r: number): [number, number, number] => [P[0] + r * Math.cos(a), P[1] + r * Math.sin(a), 0];
    const frame = (f: Kit) => {
      /* the limb: a brass arc with an inlaid silver strip and its divisions */
      f.arc(R, 0.007, BRASS, [P[0], P[1], 0], [0, 0, A0], SPAN, 6, 32);
      f.arc(R - 0.013, 0.004, SILVER, [P[0], P[1], 0.003], [0, 0, A0], SPAN, 4, 32);
      for (let i = 0; i <= 64; i++) {
        const a = A0 + (i / 64) * SPAN, l = i % 5 === 0 ? 0.008 : 0.004;
        f.rod(on(a, R - 0.017), on(a, R - 0.017 + l), 0.0008, INK);
      }
      /* the frame: two bars to the arc's ends, a strut across, and an openwork ring */
      for (const a of [A0, A0 + SPAN]) f.rod([P[0], P[1], 0], on(a, R - 0.01), 0.012, BRASS);
      f.rod(on(A0, 0.15), on(A0 + SPAN, 0.15), 0.01, BRASS);
      f.arc(0.04, 0.004, BRASS, [P[0], P[1] - 0.16, 0], undefined, Math.PI * 2, 4, 18);
      /* the index arm, its vernier and reading glass at the limb */
      const ia = -Math.PI / 2 + (s ? 0.1 : -0.42);
      const e = on(ia, R + 0.012);
      f.rod([P[0], P[1], 0.006], [e[0], e[1], 0.006], 0.014, BRASS);
      const v = on(ia, R - 0.006);
      f.box(0.03, 0.012, 0.004, SILVER, [v[0], v[1], 0.01], [0, 0, ia + Math.PI / 2]);
      f.rod([v[0], v[1], 0.01], [v[0], v[1], 0.035], 0.003, BRASS).cyl(0.009, 0.009, 0.003, GLASS, [v[0], v[1], 0.036], [Math.PI / 2, 0, 0], 14);
      f.ring(0.009, 0.0015, BRASS, [v[0], v[1], 0.036]);
      /* the index mirror standing at the pivot, turning with the arm */
      f.group((m) => { m.box(0.046, 0.005, 0.056, BLACK, [0, 0.004, 0.034]).box(0.042, 0.001, 0.05, MIRROR, [0, 0.0072, 0.034]); }, [P[0], P[1], 0], [0, 0, ia + Math.PI / 2 + 0.6]);
      f.cyl(0.012, 0.012, 0.012, BRASS, [P[0], P[1], 0.004], [Math.PI / 2, 0, 0], 14);
      /* the horizon glass on the frame, half silvered */
      f.box(0.036, 0.004, 0.042, BRASS_LO, [-0.085, 0.17, 0.026], [0, 0, -0.35]).box(0.016, 0.001, 0.036, MIRROR, [-0.093, 0.173, 0.026], [0, 0, -0.35]);
      f.box(0.016, 0.001, 0.036, GLASS, [-0.077, 0.167, 0.026], [0, 0, -0.35]);
      /* the shades between the mirrors: hinged, folded out or turned in */
      [SHADE_G, SHADE_R, SHADE_B].forEach((c, i) => {
        f.group((g) => { g.box(0.026, 0.026, 0.002, c, [0, 0.016, 0]).box(0.03, 0.003, 0.004, BRASS, [0, 0.0015, 0]); },
          [-0.045 + i * 0.004, 0.235, 0.008], [0, 0, s ? 0.15 : 1.35]);
      });
      /* the telescope in its ring, aimed at the horizon glass */
      f.cyl(0.011, 0.011, 0.15, BRASS, [0.02, 0.17, 0.034], [0, 0, Math.PI / 2], 16);
      f.cyl(0.013, 0.013, 0.02, BRASS_LO, [0.1, 0.17, 0.034], [0, 0, Math.PI / 2], 16).cyl(0.008, 0.008, 0.03, BLACK, [0.12, 0.17, 0.034], [0, 0, Math.PI / 2], 12);
      f.ring(0.014, 0.003, BRASS, [0.0, 0.17, 0.034], [0, Math.PI / 2, 0]).rod([0.0, 0.17, 0.02], [0.0, 0.17, 0], 0.006, BRASS);
      /* behind: the wooden handle on two posts, three legs */
      f.cyl(0.013, 0.013, 0.11, WALNUT, [0.05, 0.15, -0.06], undefined, 14);
      for (const y of [0.09, 0.21]) f.rod([0.05, y, 0], [0.05, y, -0.06], 0.007, BRASS);
      for (const [x, y] of [[0, 0.255], [-0.11, 0.04], [0.11, 0.04]] as const) f.cyl(0.004, 0.003, 0.07, BRASS, [x, y, -0.035], [Math.PI / 2, 0, 0], 8);
    };
    return k.group(frame, [0, 0.07, 0.14], [-Math.PI / 2, 0, 0]).done();
  },

  /** a twelve-inch reflecting circle with Mendoza's flying vernier, lying face up on its legs */
  'voyage-reflecting-circle': (s) => {
    const k = new Kit(), R = 0.152;
    const face = (f: Kit) => {
      f.ring(R, 0.007, BRASS, [0, 0, 0], undefined).ring(R - 0.012, 0.004, SILVER, [0, 0, 0.003], undefined);
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2, l = i % 10 === 0 ? 0.008 : 0.004;
        f.rod([(R - 0.016) * Math.cos(a), (R - 0.016) * Math.sin(a), 0.004], [(R - 0.016 + l) * Math.cos(a), (R - 0.016 + l) * Math.sin(a), 0.004], 0.0008, INK);
      }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.26; f.rod([0, 0, 0], [(R - 0.006) * Math.cos(a), (R - 0.006) * Math.sin(a), 0], 0.008, BRASS); }
      f.cyl(0.02, 0.02, 0.01, BRASS, [0, 0, 0.004], [Math.PI / 2, 0, 0], 18);
      /* the index arm across the circle, a vernier at each end; the flying vernier rides on its own short arm */
      f.group((a) => {
        a.box(2 * R + 0.02, 0.016, 0.005, BRASS, [0, 0, 0.009]);
        for (const m of [-1, 1]) {
          a.box(0.012, 0.03, 0.004, SILVER, [m * (R - 0.006), 0, 0.012]);
          a.rod([m * (R - 0.006), 0, 0.012], [m * (R - 0.006), 0, 0.04], 0.003, BRASS).cyl(0.008, 0.008, 0.003, GLASS, [m * (R - 0.006), 0, 0.041], [Math.PI / 2, 0, 0], 12);
        }
        a.box(0.04, 0.05, 0.004, BLACK, [0, 0.01, 0.034], [Math.PI / 2, 0, 0]).box(0.036, 0.046, 0.001, MIRROR, [0, 0.007, 0.034], [Math.PI / 2, 0, 0]);
      }, [0, 0, 0], [0, 0, s ? 0.75 : 0.1]);
      f.group((a) => { a.box(0.06, 0.01, 0.004, BRASS, [R - 0.03, 0, 0.016]).box(0.01, 0.018, 0.003, SILVER, [R - 0.006, 0, 0.018]); }, [0, 0, 0], [0, 0, s ? 2.1 : 1.3]);
      /* the horizon glass and the telescope on a bracket across the circle */
      f.rod([-0.04, -0.06, 0], [-0.04, -0.06, 0.03], 0.006, BRASS).box(0.032, 0.004, 0.04, BRASS_LO, [-0.04, -0.062, 0.04], [0, 0, 0.4]);
      f.box(0.014, 0.001, 0.034, MIRROR, [-0.046, -0.06, 0.04], [0, 0, 0.4]);
      f.rod([0.05, -0.09, 0], [0.05, -0.09, 0.03], 0.006, BRASS).cyl(0.01, 0.01, 0.13, BRASS, [0.06, -0.09, 0.034], [0, 0, Math.PI / 2], 14);
      f.cyl(0.007, 0.007, 0.03, BLACK, [0.14, -0.09, 0.034], [0, 0, Math.PI / 2], 12);
      /* behind: the handle at the centre, three legs */
      f.rod([0, 0, 0], [0, 0, -0.03], 0.012, BRASS).cyl(0.014, 0.014, 0.1, WALNUT, [0, 0, -0.045], [Math.PI / 2, 0, 0], 14);
      for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; f.cyl(0.004, 0.003, 0.095, BRASS, [0.12 * Math.cos(a), 0.12 * Math.sin(a), -0.047], [Math.PI / 2, 0, 0], 8); }
    };
    return k.group(face, [0, 0.095, 0], [-Math.PI / 2, 0, 0]).done();
  },

  /** a bound manuscript quarto: the copy of Bürg's lunar tables; state 1 — open on columns of figures */
  'voyage-lunar-tables': (s) => {
    const k = new Kit(), W = 0.21, D = 0.28, T = 0.03;
    if (!s) {
      k.box(W, 0.003, D, MARBLED, [0, 0.0015, 0]).box(W - 0.006, T - 0.006, D - 0.008, PAPER, [0.002, T / 2, 0]).box(W, 0.003, D, MARBLED, [0, T - 0.0015, 0]);
      k.box(0.03, T + 0.002, D + 0.002, LEATHER, [-W / 2 + 0.01, T / 2, 0]);
      for (const z of [-0.09, -0.03, 0.03, 0.09]) k.box(0.032, T + 0.004, 0.004, BRASS_LO, [-W / 2 + 0.01, T / 2, z]);
      k.box(0.09, 0.0006, 0.05, PARCH, [0.02, T + 0.0003, -0.06]);
      for (let i = 0; i < 3; i++) k.box(i ? 0.05 : 0.07, 0.0004, 0.003, INK, [0.02, T + 0.0008, -0.075 + i * 0.012]);
      return k.done();
    }
    /* open: two leaves rising a little to the gutter, ruled columns, rows of figures */
    for (const m of [-1, 1]) {
      const cx = m * (W / 2 + 0.002), tilt = m * 0.06;
      k.box(W, 0.003, D, MARBLED, [cx, 0.0015, 0]);
      k.box(W - 0.008, 0.012, D - 0.01, PAPER, [cx, 0.009, 0], [0, 0, tilt]);
      const top = 0.0152;
      for (let c = 0; c < 5; c++) k.box(0.0006, 0.0004, D - 0.05, INK, [cx - W / 2 + 0.03 + c * 0.037, top, 0.01], [0, 0, tilt]);
      k.box(W - 0.04, 0.0004, 0.0008, INK, [cx, top, -D / 2 + 0.04], [0, 0, tilt]);
      for (let r = 0; r < 26; r++) for (let c = 0; c < 5; c++) {
        const len = 0.016 + 0.01 * hash(r * 11 + c * 7 + (m > 0 ? 300 : 0));
        k.box(len, 0.0004, 0.0018, INK, [cx - W / 2 + 0.048 + c * 0.037 - 0.012 + len / 2, top, -D / 2 + 0.052 + r * 0.0085], [0, 0, tilt]);
      }
      for (let i = 0; i < 2; i++) k.box(0.06 - i * 0.02, 0.0004, 0.003, INK, [cx, top, -D / 2 + 0.022 + i * 0.008], [0, 0, tilt]);
    }
    k.box(0.012, 0.016, D + 0.002, LEATHER, [0, 0.006, 0]);
    return k.done();
  },

  /** a ship's journal in folio; state 1 — open on its ruled columns, a quill laid on it */
  'voyage-logbook': (s) => {
    const k = new Kit(), W = 0.25, D = 0.38, T = 0.045;
    if (!s) {
      k.bevel(W, 0.004, D, 0.001, LEATHER, [0, 0.002, 0]).box(W - 0.008, T - 0.008, D - 0.01, PAPER, [0.003, T / 2, 0]).bevel(W, 0.004, D, 0.001, LEATHER, [0, T - 0.002, 0]);
      k.box(0.035, T + 0.003, D + 0.003, 0x3d2416, [-W / 2 + 0.012, T / 2, 0]);
      for (const z of [-0.12, -0.04, 0.04, 0.12]) k.box(0.037, T + 0.006, 0.006, 0x3d2416, [-W / 2 + 0.012, T / 2, z]);
      k.box(0.1, 0.0006, 0.04, PARCH, [0.02, T + 0.0003, -0.1]);
      for (let i = 0; i < 2; i++) k.box(0.07 - i * 0.03, 0.0004, 0.004, INK, [0.02, T + 0.0008, -0.108 + i * 0.014]);
      return k.done();
    }
    for (const m of [-1, 1]) {
      const cx = m * (W / 2 + 0.003);
      k.bevel(W, 0.004, D, 0.001, LEATHER, [cx, 0.002, 0]).box(W - 0.008, 0.016, D - 0.01, PAPER, [cx, 0.012, 0], [0, 0, m * 0.04]);
      const top = 0.0205, cols = m < 0 ? [0.02, 0.04, 0.06, 0.1, 0.17] : [0.03, 0.12];
      for (const c of cols) k.box(0.0007, 0.0004, D - 0.04, 0x8a3b2b, [cx - W / 2 + c, top, 0.005], [0, 0, m * 0.04]);
      for (let r = 0; r < 30; r++) {
        k.box(W - 0.03, 0.0003, 0.0005, 0x9fb1c4, [cx, top - 0.0002, -D / 2 + 0.035 + r * 0.011], [0, 0, m * 0.04]);
        const lines = m < 0 ? cols.length : 1, written = r < (m < 0 ? 24 : 14);
        if (!written) continue;
        for (let c = 0; c < lines; c++) {
          const x0 = cx - W / 2 + (m < 0 ? (c ? cols[c - 1]! : 0.005) : 0.035) + 0.003;
          const span = m < 0 ? (c < cols.length - 1 ? cols[c]! - (c ? cols[c - 1]! : 0.005) : 0.06) : 0.19;
          const len = span * (0.4 + 0.5 * hash(r * 13 + c * 5 + (m > 0 ? 99 : 0)));
          k.box(len, 0.0004, 0.0022, INK, [x0 + len / 2, top + 0.0001, -D / 2 + 0.031 + r * 0.011], [0, 0, m * 0.04]);
        }
      }
    }
    k.box(0.014, 0.02, D + 0.002, 0x3d2416, [0, 0.008, 0]);
    /* the quill: a shaft and its vane, laid across the right leaf */
    k.stick([0.05, 0.024, 0.12], [0.26, 0.03, -0.05], 0.0018, 0.0012, IVORY, 8);
    k.put(new THREE.PlaneGeometry(0.15, 0.022).rotateX(-Math.PI / 2), 0xf3efe6, [0.19, 0.029, 0.005], [0, Math.atan2(0.17, 0.21), 0]);
    return k.done();
  },

  /** an azimuth compass: a square box, the bowl in gimbals, a card of 32 points, two sight vanes */
  'voyage-azimuth-compass': (s) => {
    const k = new Kit(), B = 0.26, H = 0.11, R = 0.1;
    k.bevel(B, H, B, 0.006, MAHOGANY, [0, H / 2, 0]);
    k.box(B - 0.03, 0.004, B - 0.03, MAHOGANY_LO, [0, H - 0.002, 0]);
    /* gimbals and bowl */
    k.ring(R + 0.012, 0.004, BRASS, [0, H, 0], [Math.PI / 2, 0, 0]);
    for (const m of [-1, 1]) k.box(0.014, 0.012, 0.01, BRASS_LO, [m * (R + 0.018), H, 0]);
    k.lathe([[R, 0.02], [R * 0.98, 0], [R * 0.7, -0.035], [0.001, -0.04]], BRASS, [0, H - 0.01, 0], 0, 32);
    k.ring(R, 0.004, BRASS, [0, H + 0.01, 0], [Math.PI / 2, 0, 0]);
    /* the card: white, a ring of 32 points, the north lily, the lubber line */
    const cy = H + 0.004;
    k.cyl(R * 0.94, R * 0.94, 0.001, ENAMEL, [0, cy, 0], undefined, 36);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2, major = i % 8 === 0, half = i % 4 === 0, len = major ? R * 0.8 : half ? R * 0.6 : R * 0.42;
      k.put(new THREE.PlaneGeometry(major ? 0.012 : 0.006, len).rotateX(-Math.PI / 2).translate(0, 0, -len / 2), major ? INK : i % 2 ? 0x8a3b2b : INK,
        [0, cy + 0.0007 + i * 0.00001, 0], [0, -a, 0]);
    }
    k.ring(R * 0.86, 0.0012, INK, [0, cy + 0.001, 0], [Math.PI / 2, 0, 0]);
    k.put(new THREE.ConeGeometry(0.008, 0.02, 4).rotateX(-Math.PI / 2), RED, [0, cy + 0.002, -R * 0.86]);
    k.box(0.002, 0.012, 0.004, BLACK, [0, cy + 0.006, -R - 0.002]);
    k.cyl(R * 0.93, R * 0.93, 0.0012, GLASS, [0, H + 0.014, 0], undefined, 32);
    /* the sight vanes on a turning ring: one with a slit, one with a hair; folded flat, or raised and turned to a bearing */
    k.group((v) => {
      v.ring(R + 0.002, 0.003, BRASS, [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (const m of [-1, 1]) {
        v.group((p) => {
          p.box(0.026, 0.11, 0.0025, BRASS, [0, 0.055, 0]);
          if (m < 0) p.box(0.0015, 0.09, 0.003, VANE, [0, 0.055, 0]);
          else { p.box(0.016, 0.09, 0.003, VANE, [0, 0.055, 0]).box(0.0006, 0.09, 0.0035, 0xd9d2c3, [0, 0.055, 0]); }
        }, [0, 0.002, m * (R + 0.004)], [s ? 0 : m * -1.55, 0, 0]);
      }
    }, [0, H + 0.016, 0], [0, s ? 0.7 : 0, 0]);
    return k.done();
  },

  /** a sea chart rolled and tied; state 1 — spread flat: a coast with soundings, rhumb lines from two roses, a cartouche, a scale */
  'voyage-sea-chart': (s) => {
    const k = new Kit(), W = 0.92, D = 0.62;
    if (!s) {
      k.cyl(0.036, 0.036, 0.64, PARCH, [0, 0.036, 0], [0, 0, Math.PI / 2], 20);
      for (const m of [-1, 1]) for (const r of [0.012, 0.024]) k.arc(r, 0.001, 0xb8a780, [m * 0.3205, 0.036, 0], [0, Math.PI / 2, 0], Math.PI * 2, 3, 20);
      for (const x of [-0.15, 0.15]) k.arc(0.037, 0.003, 0x3d5a73, [x, 0.036, 0], [0, Math.PI / 2, 0], Math.PI * 2, 4, 20);
      return k.done();
    }
    k.box(W, 0.0015, D, PARCH, [0, 0.00075, 0]);
    for (const m of [-1, 1]) k.cyl(0.011, 0.011, D, PARCH, [m * (W / 2 + 0.005), 0.011, 0], [Math.PI / 2, 0, 0], 12);
    for (const m of [-1, 1]) { k.flat(W - 0.04, 0.004, INK, [0, 0.0016, m * (D / 2 - 0.02)]); k.flat(0.004, D - 0.04, INK, [m * (W / 2 - 0.02), 0.0016, 0]); }
    /* the land along the top of the sheet: a coast with bays and capes, two islands off it */
    const coast: [number, number][] = [];
    for (let i = 0; i <= 28; i++) { const x = -W / 2 + 0.03 + (i / 28) * (W - 0.06); coast.push([x, -0.12 + 0.05 * Math.sin(i * 0.9) + 0.025 * Math.sin(i * 2.3 + 1) + 0.02 * (hash(i) - 0.5)]); }
    for (let i = 1; i < coast.length; i++) {
      const [x0, z0] = coast[i - 1]!, [x1, z1] = coast[i]!, top = -D / 2 + 0.025;
      k.flat(Math.abs(x1 - x0) + 0.002, (z0 + z1) / 2 - top, LAND, [(x0 + x1) / 2, 0.0016, (top + (z0 + z1) / 2) / 2]);
      strip(k, [x0, z0], [x1, z1], 0.003, 0.0019, INK);
    }
    for (const [x, z, r] of [[0.18, 0.0, 0.025], [-0.25, 0.03, 0.018]] as const) {
      k.put(new THREE.CircleGeometry(r, 12).rotateX(-Math.PI / 2).scale(1.4, 1, 0.8), LAND, [x, 0.0017, z]);
      k.ring(r * 1.05, 0.0012, INK, [x, 0.0018, z], [Math.PI / 2, 0, 0]);
    }
    k.flat(W - 0.04, D * 0.55, SEA, [0, 0.0015, 0.1]);
    /* soundings: small figures scattered over the sea */
    for (let i = 0; i < 60; i++) {
      const x = -W / 2 + 0.05 + hash(i + 7) * (W - 0.1), z = -0.02 + hash(i + 31) * (D / 2 - 0.05);
      k.box(0.008 + 0.006 * hash(i), 0.0004, 0.003, INK, [x, 0.0022, z]);
    }
    /* two roses with their rhumb lines */
    for (const [x, z] of [[-0.2, 0.17], [0.27, 0.12]] as const) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, L = 0.5;
        strip(k, [x, z], [x + Math.sin(a) * L, z - Math.cos(a) * L], 0.0012, 0.0021 + i * 0.00001, i % 4 === 0 ? INK : 0x7a8f86);
      }
      k.put(new THREE.CircleGeometry(0.045, 32).rotateX(-Math.PI / 2), PARCH, [x, 0.0024, z]);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, len = i % 2 ? 0.028 : 0.045;
        k.put(new THREE.PlaneGeometry(i % 2 ? 0.008 : 0.012, len).rotateX(-Math.PI / 2).translate(0, 0, -len / 2), i === 0 ? RED : INK, [x, 0.0026, z], [0, -a, 0]);
      }
    }
    /* the cartouche and the scale */
    k.flat(0.22, 0.09, 0xefe5cc, [0.3, 0.0025, 0.24]);
    k.ring(0.11, 0.0015, INK, [0.3, 0.0026, 0.24], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) k.flat(i === 0 ? 0.16 : 0.12, i === 0 ? 0.008 : 0.003, INK, [0.3, 0.0027, 0.215 + i * 0.016]);
    for (let i = 0; i < 6; i++) k.flat(0.03, 0.006, i % 2 ? PARCH : INK, [-0.36 + i * 0.03, 0.0026, 0.27]);
    return k.done();
  },

  /** a spyglass of mahogany and brass with three draws, lying along x; state 1 — drawn out */
  'voyage-telescope': (s) => {
    const k = new Kit(), r = 0.029, y = r, L = 0.42, ext = s ? 1 : 0;
    const along = (x: number, r0: number, r1: number, len: number, c: number, seg = 20) => k.cyl(r0, r1, len, c, [x, y, 0], [0, 0, -Math.PI / 2], seg);
    /* the barrel: mahogany with brass ends and a sunshade at the object glass (+x) */
    along(0, r, r * 0.92, L, MAHOGANY, 24);
    along(L / 2 + 0.03, r * 1.04, r * 1.04, 0.06, BRASS);
    along(-L / 2 - 0.006, r * 0.98, r * 0.98, 0.018, BRASS);
    for (const x of [-0.1, 0.1]) along(x, r * 1.005, r * 1.005, 0.006, BRASS_LO);
    k.cyl(r * 0.85, r * 0.85, 0.002, GLASS, [L / 2 + 0.061, y, 0], [0, 0, Math.PI / 2], 20);
    /* the draws, slid in or out towards −x, the eyepiece with its shutter */
    const d = [0.024, 0.02, 0.016], lens = [0.16, 0.15, 0.14];
    let x = -L / 2 - 0.015;
    for (let i = 0; i < 3; i++) {
      const out = ext * (lens[i]! - 0.02);
      x -= out;
      along(x + lens[i]! / 2 - 0.01, d[i]!, d[i]!, ext ? lens[i]! : 0.03, BRASS);
      along(x - 0.008, d[i]! * 1.08, d[i]! * 1.08, 0.008, BRASS_LO);
    }
    along(x - 0.03, 0.012, 0.014, 0.04, BRASS).cyl(0.006, 0.006, 0.002, BLACK, [x - 0.051, y, 0], [0, 0, Math.PI / 2], 12);
    return k.done();
  },
};

export const FEEL_VOYAGES: Record<string, Feel> = {
  'voyage-box-chronometer': 'wood', 'voyage-pocket-chronometer': 'metal', 'voyage-sextant': 'metal', 'voyage-reflecting-circle': 'metal',
  'voyage-lunar-tables': 'paper', 'voyage-logbook': 'paper', 'voyage-azimuth-compass': 'wood', 'voyage-sea-chart': 'paper',
  'voyage-telescope': 'metal',
};
