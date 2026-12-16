/* field3d/room/shapes/pushkin.ts — things one takes into the hand for the scene: Пушкин, Михайловское, 7 (19) ноября 1825 года.
   Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by
   shapes/index.ts.

   What each shape follows (the scene's data says the same with its sources, data/eras/timemachine/pushkin-1825.ts):
   - pushkin-fair-copy: the fair copy of «Борис Годунов» as a stitched quire of sheets; state 0 — the title page (in the fair copy
     «Комедия о царе Борисе и о Гришке Отрепьеве. 1825», ПСС, т. 7, с. 290), state 1 — the last page with the date under the text
     (ПСС, т. 7, с. 377). The fair copy itself is in the Публичная библиотека (now РНБ); its look here — sheet size, stitching — is
     ours. The lines are strokes of ink, not a reading.
   - pushkin-notebook: a bound working notebook of the 1820s (ПД, № 835 by the Летопись) open on the drafts of «Евгений Онегин»,
     IV; state 0 — л. 53 with a self-portrait sketched in the margin (drawn here as a few loose strokes, never a face), state 1 —
     л. 60 об. with horses' heads among the lines (Летопись, с. 498, 510). The binding and the strokes are ours.
   - pushkin-quills: bitten, burnt stubs of goose quills on a saucer (Пущин, «Записки», с. 92); state 1 — a fresh quill cut beside
     them with a penknife (ours).
   - pushkin-karamzin: two volumes in half-leather over marbled boards — «История государства Российского», тт. X—XI (1824), «2
     последние тома» of the letter of 17 August 1825; state 1 — the top one opened. The binding is ours.
   - pushkin-menaion: a folio Четьи-Минеи in leather over boards with clasps and corner bosses (Пущин, с. 95; the letter of 17
     August 1825); state 1 — opened on a page in two columns with cinnabar initials. The type of the binding is ours.
   - pushkin-letter: a sheet of letter paper, the verse at its head and prose under it (the letter to Вяземский, около 7 ноября
     1825, ПСС, т. 13, с. 239—240); state 1 — folded into a letter, the address on it and a wax seal (ours).
   - pushkin-kamin: a plastered fireplace with a shelf, a firebox and a grate («Пылай, камин…», 1825); state 1 — lit. Its size and
     form are ours.
   - pushkin-pyaltsy: a round embroidery frame with linen and a red pattern, the needle on its thread, and a stocking on four
     knitting needles beside it (Пущин, с. 92, 95: «множество пяльцев», the nanny «с чулком в руках»). Their make is ours. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const PAPER = 0xebe2cb, PAPER_OLD = 0xe2d6b8, INK = 0x2b2620, INK_BROWN = 0x4a3526, OAK = 0x6a4a2c, OAK_DARK = 0x4a3220;
const LEATHER = 0x5a3520, LEATHER_DARK = 0x3e2416, BRASS = 0xb5934a, GOLD = 0xd4af37, CINNABAR = 0xb03a26, WAX_RED = 0x8c1f1a;
const FEATHER = 0xefe9dc, SHAFT = 0xe6dcc2, CHAR = 0x2a221c, STEEL = 0x8d9296, PLASTER = 0xe3dccd, PLASTER_SHADE = 0xcfc6b2;
const BRICK = 0x7d4030, SOOT = 0x2e2824, IRON = 0x2c2a28, FIRE = 0xff8a3a, FLAME = 0xffd27a, EMBER = 0xff5a20, BARK = 0x5e4a38;
const LINEN = 0xd9cfb8, WOOL = 0x8a8478, WOOL_DARK = 0x6e685c, MARBLED = [0x6a4a5a, 0x4a5a6a, 0x7a5a3a] as const;

/** a fixed scatter in [0, 1): the same numbers on every build (no Math.random) */
function hash(n: number): number {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** lines of handwriting on a page lying face up: strokes of ink, broken into words, a little slanted and uneven (a pattern of a hand,
 *  not a text). u along the line (x), v down the page (−z → +z), from the top-left corner [x0, z0]. */
function hand(k: Kit, x0: number, z0: number, y: number, width: number, rows: number, step: number, seed: number, color = INK, verse = false) {
  for (let r = 0; r < rows; r++) {
    const len = verse ? width * (0.55 + 0.35 * hash(seed + r * 7)) : r === rows - 1 ? width * (0.3 + 0.4 * hash(seed + r)) : width;
    let u = verse ? width * 0.08 : r === 0 ? width * 0.06 : 0;
    for (let w = 0; u < len - 0.004; w++) {
      const wl = Math.min(len - u, 0.008 + 0.022 * hash(seed + r * 131 + w * 17));
      k.flat(wl, 0.0014, color, [x0 + u + wl / 2, y, z0 + r * step + (hash(seed + w * 3 + r) - 0.5) * 0.0012], [0, -0.05, 0]);
      u += wl + 0.004;
    }
  }
}

/** a line drawn in ink on a page lying face up: a run of short flat rods through the points [x, z] */
function sketch(k: Kit, pts: [number, number][], y: number, w = 0.0011, color = INK) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!;
    const len = Math.hypot(bx - ax, bz - az);
    k.flat(len + w * 0.6, w, color, [(ax + bx) / 2, y, (az + bz) / 2], [0, Math.atan2(-(bz - az), bx - ax), 0]);
  }
}

/** a horse's head and neck in a few strokes (the heads Pushkin drew among his drafts are named in the Летопись; these are ours) */
function horse(k: Kit, x: number, z: number, y: number, s: number, flip = 1) {
  const P = (pts: [number, number][]) => pts.map(([u, v]) => [x + flip * u * s, z + v * s] as [number, number]);
  sketch(k, P([[-0.5, 0.9], [-0.35, 0.3], [-0.1, -0.2], [0.15, -0.45], [0.2, -0.62], [0.12, -0.7]]), y);   // the crest of the neck to the ears
  sketch(k, P([[0.12, -0.7], [0.3, -0.55], [0.55, -0.25], [0.68, -0.05], [0.62, 0.05], [0.4, 0.02]]), y);  // forehead, the long face, the muzzle
  sketch(k, P([[0.4, 0.02], [0.2, 0.1], [0.05, 0.3], [-0.05, 0.9]]), y);                                    // the jaw and the throat
  sketch(k, P([[0.2, -0.62], [0.26, -0.78], [0.3, -0.62]]), y);                                             // an ear
  sketch(k, P([[-0.45, 0.6], [-0.2, 0.1], [0.0, -0.25], [0.1, -0.45]]), y, 0.0016);                         // the mane
  k.flat(0.004 * s * 10, 0.004 * s * 10, INK, [x + flip * 0.28 * s, y, z - 0.36 * s]);                     // the eye, a dot
}

export const SHAPES_PUSHKIN: Record<string, Shape> = {
  /** the fair copy of the tragedy: a quire of sheets stitched at the fold, open flat; the title page, or (1) the last page with the
   *  date under the text */
  'pushkin-fair-copy': (s) => {
    const k = new Kit(), W = 0.21, D = 0.34, top = 0.012;
    for (let i = 0; i < 6; i++) k.box(W * 2 + 0.004, 0.0018, D, i % 2 ? PAPER_OLD : PAPER, [0, 0.001 + i * 0.0019, 0]);   // the quire, its edges
    k.box(0.003, 0.0022, D * 0.94, PAPER_OLD, [0, top - 0.0005, 0]);                                                         // the fold
    for (let i = 0; i < 4; i++) k.box(0.0015, 0.0006, 0.012, 0x9a8a6a, [0, top + 0.0006, -D * 0.36 + i * D * 0.24]);          // the stitches
    const lx = -W - 0.002 + 0.02, rx = 0.002 + 0.02;
    if (!s) {
      /* the right page: the title, short centred lines, a rule, the year */
      for (const [i, w] of [[0, 0.15], [1, 0.12], [2, 0.16]] as const) k.flat(w, 0.0026, INK, [W / 2 + 0.002, top + 0.0012, -D * 0.28 + i * 0.022]);
      k.flat(0.05, 0.0012, INK, [W / 2 + 0.002, top + 0.0012, -D * 0.28 + 0.07]).flat(0.03, 0.0026, INK, [W / 2 + 0.002, top + 0.0012, -D * 0.28 + 0.095]);
      sketch(k, [[W / 2 - 0.03, -D * 0.28 + 0.115], [W / 2, -D * 0.28 + 0.12], [W / 2 + 0.035, -D * 0.28 + 0.112]], top + 0.0012, 0.0012);   // a flourish
      /* the left page: the back of the cover sheet, blank but for a faint offset */
      hand(k, lx, -D / 2 + 0.03, top + 0.0011, W - 0.04, 3, 0.012, 7, 0xd2c6a8);
    } else {
      /* the last pages: verse on the left, the last lines on the right, the date under them, a closing rule */
      hand(k, lx, -D / 2 + 0.028, top + 0.0012, W - 0.04, 22, 0.0125, 31, INK, true);
      hand(k, rx, -D / 2 + 0.028, top + 0.0012, W - 0.04, 9, 0.0125, 57, INK, true);
      k.flat(0.07, 0.0012, INK, [W / 2 + 0.002, top + 0.0012, -D / 2 + 0.17]);
      hand(k, rx + W * 0.45, -D / 2 + 0.2, top + 0.0012, W * 0.38, 2, 0.013, 91, INK_BROWN);                                  // the date
      sketch(k, [[rx + W * 0.42, -D / 2 + 0.235], [rx + W * 0.6, -D / 2 + 0.24], [rx + W * 0.78, -D / 2 + 0.232]], top + 0.0012, 0.0013);
    }
    return k.done();
  },

  /** a bound working notebook open on its drafts: lines struck through and written over, a sketch in the margin (0: a figure in a
   *  few strokes, 1: horses' heads) */
  'pushkin-notebook': (s) => {
    const k = new Kit(), W = 0.19, D = 0.31, th = 0.018;
    /* the boards in leather, the spine, the block of pages a little domed at the fold */
    k.box(W * 2 + 0.03, 0.004, D + 0.012, LEATHER, [0, 0.002, 0]);
    k.cyl(0.012, 0.012, D + 0.012, LEATHER_DARK, [0, 0.004, 0], [Math.PI / 2, 0, 0], 12);
    for (const m of [-1, 1]) {
      k.box(W, th, D, PAPER_OLD, [m * (W / 2 + 0.004), 0.004 + th / 2, 0], [0, 0, m * -0.025]);
      k.box(W * 0.98, 0.0015, D * 0.98, PAPER, [m * (W / 2 + 0.004), 0.004 + th + 0.002, 0], [0, 0, m * -0.025]);
    }
    const y = 0.004 + th + 0.0045, L = -W - 0.004 + 0.016, R = 0.004 + 0.016;
    /* drafts: lines of verse at a slant, some struck through, words written above */
    hand(k, L + 0.02, -D / 2 + 0.03, y, W - 0.06, 18, 0.0145, s ? 211 : 113, INK, true);
    for (let i = 0; i < 5; i++) {
      const z = -D / 2 + 0.04 + i * 0.048, x = L + 0.03 + hash(i + 3) * 0.04;
      sketch(k, [[x, z], [x + 0.06 + hash(i) * 0.05, z - 0.004]], y + 0.0002, 0.0009);                           // struck through
    }
    hand(k, R + 0.005, -D / 2 + 0.03, y, W * 0.62, 14, 0.0155, s ? 307 : 251, INK, true);
    if (!s) {
      /* л. 53: a figure in profile in a few loose strokes in the margin — never a face, only the run of the pen */
      const x = R + W * 0.78, z = -D / 2 + 0.09;
      sketch(k, [[x - 0.012, z - 0.03], [x, z - 0.034], [x + 0.01, z - 0.026], [x + 0.014, z - 0.012], [x + 0.019, z - 0.006], [x + 0.013, z - 0.002],
        [x + 0.016, z + 0.006], [x + 0.01, z + 0.012], [x + 0.004, z + 0.022], [x - 0.006, z + 0.03]], y);
      sketch(k, [[x - 0.016, z - 0.026], [x - 0.02, z - 0.008], [x - 0.012, z + 0.012], [x - 0.008, z + 0.024]], y, 0.0016);   // side whiskers, hair
      sketch(k, [[x - 0.008, z + 0.03], [x - 0.03, z + 0.06], [x + 0.02, z + 0.07], [x + 0.006, z + 0.03]], y);                 // collar and shoulder
    } else {
      /* л. 60 об.: horses' heads among the lines */
      horse(k, R + W * 0.78, -D / 2 + 0.07, y, 0.045);
      horse(k, R + W * 0.72, -D / 2 + 0.17, y, 0.038, -1);
      horse(k, R + W * 0.82, -D / 2 + 0.25, y, 0.03);
    }
    return k.done();
  },

  /** a clay saucer of quill stubs, bitten and burnt, a penknife; (1) a fresh goose quill cut, its long vane whole */
  'pushkin-quills': (s) => {
    const k = new Kit();
    k.lathe([[0.001, 0], [0.05, 0], [0.056, 0.004], [0.062, 0.012], [0.058, 0.014], [0.048, 0.006], [0.001, 0.006]], 0x9c7a58, [0, 0, 0], 0, 28);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.07 + 0.3, r = 0.012 + hash(i) * 0.02, len = 0.045 + hash(i + 11) * 0.04, h = 0.009 + (i % 3) * 0.003;
      const x0 = r * Math.cos(a), z0 = r * Math.sin(a), dx = Math.cos(a + 1.6) * len, dz = Math.sin(a + 1.6) * len;
      k.stick([x0, h, z0], [x0 + dx, h + 0.004, z0 + dz], 0.0024, 0.0021, SHAFT, 8);                       // the barrel of the quill
      k.stick([x0 - dx * 0.08, h - 0.001, z0 - dz * 0.08], [x0, h, z0], 0.0009, 0.0024, i % 2 ? CHAR : INK, 8);   // the burnt or inked nib
      for (let j = 0; j < 3; j++) k.box(0.003, 0.002, 0.002, 0xcfc3a5, [x0 + dx * (1 + j * 0.03), h + 0.004, z0 + dz * (1 + j * 0.03)], [0, a + j, 0]);   // the bitten end
      if (i % 3 === 0) k.put(new THREE.SphereGeometry(1, 8, 5).scale(0.004, 0.0008, 0.014), FEATHER, [x0 + dx * 0.7, h + 0.004, z0 + dz * 0.7], [0, -a - 1.6, 0]);   // a rag of vane left
    }
    /* the penknife: a horn handle and a short steel blade, laid by the saucer */
    k.box(0.06, 0.008, 0.011, 0x6b5a46, [0.1, 0.004, 0.03], [0, 0.4, 0]).box(0.035, 0.002, 0.009, STEEL, [0.055, 0.004, 0.049], [0, 0.4, 0]);
    if (s) {
      k.group((q) => {
        q.stick([0, 0, 0], [0, 0.012, 0], 0.0003, 0.0026, INK, 8).stick([0, 0.012, 0], [0, 0.3, 0], 0.0026, 0.0012, SHAFT, 10);
        q.put(new THREE.SphereGeometry(1, 14, 8).scale(0.016, 0.1, 0.0008), FEATHER, [0.006, 0.19, 0]);
        q.put(new THREE.SphereGeometry(1, 12, 8).scale(0.008, 0.09, 0.0008), 0xe2dccd, [-0.004, 0.2, 0]);
      }, [-0.03, 0.004, -0.07], [-Math.PI / 2, 0.2, 0]);
    }
    return k.done();
  },

  /** two volumes of a history in half-leather with marbled boards, a gilt label on the spine; (1) the top one opened */
  'pushkin-karamzin': (s) => {
    const k = new Kit(), W = 0.15, D = 0.235, H = 0.042;
    const vol = (b: Kit, i: number) => {
      const marb = MARBLED[i % MARBLED.length]!;
      b.box(W, 0.003, D, marb, [0, 0.0015, 0]).box(W, 0.003, D, marb, [0, H - 0.0015, 0]);
      b.box(W - 0.008, H - 0.006, D - 0.008, PAPER_OLD, [0.004, H / 2, 0]);
      b.box(0.012, H, D, LEATHER, [-W / 2 + 0.006, H / 2, 0]);                                  // the leather spine
      for (const m of [-1, 1]) b.box(0.03, 0.0032, 0.03, LEATHER, [W / 2 - 0.015, H - 0.0015, m * (D / 2 - 0.015)]);   // leather tips
      for (let j = 0; j < 5; j++) b.box(0.0132, 0.004, 0.003, LEATHER_DARK, [-W / 2 + 0.0055, H / 2, -D / 2 + 0.03 + j * 0.045]);   // raised bands
      b.box(0.0134, H * 0.6, 0.03, 0x2a3a2a, [-W / 2 + 0.0055, H / 2, -D / 2 + 0.062]).box(0.0136, 0.003, 0.02, GOLD, [-W / 2 + 0.0055, H / 2, -D / 2 + 0.062]);   // label, gilt
      b.box(0.0136, 0.0025, 0.012, GOLD, [-W / 2 + 0.0055, H / 2, -D / 2 + 0.107]);              // the volume's number
    };
    k.group((b) => vol(b, 0), [0, 0, 0], [0, 0.06, 0]);
    if (!s) k.group((b) => vol(b, 1), [0.006, H, 0.004], [0, -0.05, 0]);
    else {
      /* the second volume open beside the first: boards flat, two blocks of pages, the text in lines */
      k.group((b) => {
        b.box(W * 2 + 0.014, 0.003, D, MARBLED[1], [0, 0.0015, 0]).box(0.016, 0.004, D, LEATHER, [0, 0.002, 0]);
        for (const m of [-1, 1]) b.box(W - 0.006, 0.014, D - 0.01, PAPER_OLD, [m * (W / 2 + 0.002), 0.01, 0], [0, 0, m * -0.03]);
        for (const m of [-1, 1]) for (let l = 0; l < 26; l++) {
          const w = l === 0 ? 0.06 : W - 0.04;
          b.flat(w, 0.0013, INK, [m * (W / 2 + 0.002), 0.0175, -D / 2 + 0.022 + l * 0.0072], [0, 0, m * -0.03]);
        }
      }, [0.05, 0, 0.27], [0, -0.08, 0]);
    }
    return k.done();
  },

  /** a folio of the Menaion bound in leather over boards, brass bosses at the corners and two clasps; (1) laid open */
  'pushkin-menaion': (s) => {
    const k = new Kit(), W = 0.24, D = 0.36, H = 0.11;
    const boss = (b: Kit, x: number, y: number, z: number) => b.lathe([[0.001, 0], [0.014, 0], [0.012, 0.004], [0.005, 0.008], [0.001, 0.009]], BRASS, [x, y, z], 0, 12);
    if (!s) {
      k.bevel(W, 0.012, D, 0.003, LEATHER_DARK, [0, 0.006, 0]).bevel(W, 0.012, D, 0.003, LEATHER_DARK, [0, H - 0.006, 0]);
      k.box(W - 0.012, H - 0.022, D - 0.014, PAPER_OLD, [0.004, H / 2, 0]);
      k.cyl(0.02, 0.02, D, LEATHER_DARK, [-W / 2 + 0.004, H / 2, 0], [Math.PI / 2, 0, 0], 12).box(0.03, H, D, LEATHER_DARK, [-W / 2 + 0.012, H / 2, 0]);
      for (let j = 0; j < 5; j++) k.box(0.042, H + 0.004, 0.008, LEATHER, [-W / 2 + 0.01, H / 2, -D / 2 + 0.05 + j * 0.065]);   // raised bands
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) boss(k, x * (W / 2 - 0.03), H, z * (D / 2 - 0.03));
      boss(k, 0, H, 0);
      for (const z of [-0.09, 0.09]) {                                                              // two clasps over the fore-edge
        k.box(0.04, 0.004, 0.03, BRASS, [W / 2 - 0.005, H - 0.001, z]).box(0.004, H - 0.01, 0.026, LEATHER, [W / 2 + 0.002, H / 2, z]);
        k.box(0.03, 0.004, 0.03, BRASS, [W / 2 - 0.01, 0.002, z]);
      }
      for (const m of [-1, 1]) {                                                                    // a tooled frame on the board, gilt
        k.flat(W * 0.78, 0.002, GOLD, [0, H + 0.0004, m * D * 0.39]).flat(0.002, D * 0.78, GOLD, [m * W * 0.39, H + 0.0004, 0]);
      }
    } else {
      k.box(W * 2 + 0.03, 0.012, D, LEATHER_DARK, [0, 0.006, 0]).cyl(0.02, 0.02, D, LEATHER_DARK, [0, 0.012, 0], [Math.PI / 2, 0, 0], 12);
      for (const m of [-1, 1]) {
        k.box(W - 0.008, 0.045 - 0.008 * (m + 1), D - 0.014, PAPER_OLD, [m * (W / 2 + 0.006), 0.034 - 0.004 * (m + 1), 0], [0, 0, m * -0.02]);
        const y = 0.058 - 0.008 * (m + 1) + 0.0005, x0 = m * (W / 2 + 0.006) - W / 2 + 0.026;
        for (const col of [0, 1]) for (let l = 0; l < 34; l++) {
          const red = l % 11 === 0;
          k.flat(red ? 0.03 : 0.085, red ? 0.0034 : 0.0016, red ? CINNABAR : INK, [x0 + col * 0.1 + (red ? 0.016 : 0.043), y, -D / 2 + 0.03 + l * 0.0088], [0, 0, m * -0.02]);
        }
        k.flat(0.018, 0.018, CINNABAR, [x0 + 0.01, y + 0.0002, -D / 2 + 0.036], [0, 0, m * -0.02]);   // a cinnabar initial
      }
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) boss(k, x * W, 0.012, z * (D / 2 - 0.03));
    }
    return k.done();
  },

  /** a sheet of letter paper: the verse at its head, prose under it; (1) folded into a letter, addressed, sealed in red wax */
  'pushkin-letter': (s) => {
    const k = new Kit();
    if (!s) {
      const W = 0.2, D = 0.32;
      k.box(W, 0.001, D, PAPER, [0, 0.0005, 0]).flat(W * 0.99, 0.0012, 0xd8ccb0, [0, 0.0011, 0]);      // the sheet and its fold
      hand(k, -W / 2 + 0.03, -D / 2 + 0.022, 0.0012, W * 0.55, 16, 0.0085, 401, INK, true);         // the verse, short lines
      hand(k, -W / 2 + 0.014, -D / 2 + 0.17, 0.0012, W - 0.028, 15, 0.0092, 467, INK);               // the prose
    } else {
      const W = 0.115, D = 0.075;
      k.box(W, 0.004, D, PAPER, [0, 0.002, 0]);
      for (const [a, b] of [[[-W / 2, -D / 2], [0, -0.004]], [[W / 2, -D / 2], [0, -0.004]]] as const) sketch(k, [a as [number, number], b as [number, number]], 0.0042, 0.0008, 0xcfc3a5);   // the folded flaps
      hand(k, -0.03, 0.004, 0.0042, 0.07, 3, 0.0095, 503, INK);                                       // the address
      k.cyl(0.011, 0.011, 0.003, WAX_RED, [0, 0.0055, -0.012], undefined, 16).cyl(0.007, 0.007, 0.001, 0x6e1714, [0, 0.0072, -0.012], undefined, 12);
    }
    return k.done();
  },

  /** a plastered fireplace with a shelf, the firebox of brick with a grate and logs; (1) burning */
  'pushkin-kamin': (s) => {
    const k = new Kit(), W = 1.3, H = 1.35, D = 0.5;
    k.box(W + 0.12, 0.06, D + 0.16, 0x8a8478, [0, 0.03, -0.02]);                                  // the hearth stone
    for (const m of [-1, 1]) k.box(0.34, H - 0.16, D, PLASTER, [m * (W / 2 - 0.17), 0.06 + (H - 0.16) / 2, 0]);
    k.box(W, 0.32, D, PLASTER, [0, H - 0.1 - 0.16, 0]).box(W + 0.14, 0.05, D + 0.1, PLASTER_SHADE, [0, H - 0.025, -0.03]);   // the lintel, the shelf
    k.box(W + 0.04, 0.03, D + 0.02, PLASTER_SHADE, [0, H - 0.065, -0.01]).box(W - 0.6, 0.03, 0.02, PLASTER_SHADE, [0, 0.62, -D / 2 - 0.005]);
    k.box(W - 0.68, 0.62, 0.06, BRICK, [0, 0.37, D / 2 - 0.03]);                                    // the back of the firebox
    for (const m of [-1, 1]) k.box(0.04, 0.62, D - 0.06, BRICK, [m * (W / 2 - 0.36), 0.37, 0.02]);
    k.box(W - 0.68, 0.02, D - 0.06, SOOT, [0, 0.07, 0.02]).box(W - 0.7, 0.06, 0.04, SOOT, [0, 0.66, 0.02]);
    /* the grate: iron bars on two firedogs */
    for (const m of [-1, 1]) k.box(0.03, 0.18, 0.28, IRON, [m * 0.2, 0.15, 0]).ball(0.025, IRON, [m * 0.2, 0.26, -0.15]);
    for (let i = 0; i < 6; i++) k.box(0.44, 0.012, 0.012, IRON, [0, 0.16, -0.1 + i * 0.04]);
    /* the logs, birch: bark pale with dark marks */
    for (const [x, z, a] of [[-0.06, -0.02, 0.15], [0.07, 0.04, -0.2], [0, 0.0, 0.0]] as const) {
      const y = x === 0 ? 0.24 : 0.2;
      k.cyl(0.045, 0.045, 0.4, 0xd8d0c0, [x, y, z], [0, a, Math.PI / 2], 10);
      for (let j = 0; j < 3; j++) k.box(0.02, 0.006, 0.012, BARK, [x - 0.12 + j * 0.11, y + 0.044, z], [0, a, 0]);
    }
    if (s) {
      for (let i = 0; i < 7; i++) {
        const x = -0.15 + i * 0.05 + (hash(i) - 0.5) * 0.03, h = 0.12 + hash(i + 5) * 0.16;
        k.put(new THREE.ConeGeometry(0.035, h, 8), i % 2 ? FIRE : FLAME, [x, 0.3 + h / 2, (hash(i + 9) - 0.5) * 0.1], [0, 0, (hash(i + 2) - 0.5) * 0.3], 1);
      }
      for (let i = 0; i < 10; i++) k.ball(0.018, EMBER, [-0.18 + i * 0.04, 0.17, -0.06 + (i % 3) * 0.05], 0.5, 1);
    }
    return k.done();
  },

  /** a round embroidery frame with linen and a red pattern, the needle on its thread; a stocking on four needles beside it */
  'pushkin-pyaltsy': () => {
    const k = new Kit(), R = 0.12;
    k.ring(R, 0.007, OAK, [0, 0.009, 0], [Math.PI / 2, 0, 0]).ring(R + 0.009, 0.006, OAK_DARK, [0, 0.009, 0], [Math.PI / 2, 0, 0]);
    k.box(0.022, 0.014, 0.016, OAK_DARK, [R + 0.015, 0.009, 0]).cyl(0.003, 0.003, 0.03, BRASS, [R + 0.015, 0.009, 0], [0, 0, Math.PI / 2], 8);   // the screw
    k.put(new THREE.CircleGeometry(R - 0.002, 36).rotateX(-Math.PI / 2), LINEN, [0, 0.012, 0]);
    /* the pattern: a border of red crosses and a flower at the centre, stitched (a pattern of the kind, not a copy) */
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2, r = R * 0.72;
      k.flat(0.008, 0.0016, CINNABAR, [r * Math.cos(a), 0.0128, r * Math.sin(a)], [0, a + 0.8, 0]).flat(0.008, 0.0016, CINNABAR, [r * Math.cos(a), 0.0128, r * Math.sin(a)], [0, a - 0.8, 0]);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      k.put(new THREE.CircleGeometry(0.013, 10).scale(1, 0.45, 1).rotateZ(a).rotateX(-Math.PI / 2), i % 2 ? CINNABAR : 0x3a5a3a, [0.022 * Math.cos(a), 0.0129, -0.022 * Math.sin(a)]);
    }
    k.stick([0.02, 0.013, 0.05], [0.07, 0.02, 0.08], 0.0007, 0.0004, STEEL, 6).stick([0.07, 0.02, 0.08], [0.14, 0.006, 0.12], 0.0005, 0.0005, CINNABAR, 4);   // needle and thread
    /* the stocking on four needles: a grey tube, its heel turned, the needles crossing at its open top */
    k.group((g) => {
      g.cyl(0.026, 0.03, 0.16, WOOL, [0, 0.08, 0], undefined, 16).ball(0.027, WOOL_DARK, [0, 0.0, 0.0], 1.2);
      for (let r = 0; r < 12; r++) g.ring(0.0285 - r * 0.0003, 0.0012, WOOL_DARK, [0, 0.02 + r * 0.012, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.3; g.stick([0.028 * Math.cos(a), 0.13, 0.028 * Math.sin(a)], [0.05 * Math.cos(a + 0.9), 0.24, 0.05 * Math.sin(a + 0.9)], 0.0013, 0.0013, STEEL, 6); }
      g.ball(0.035, WOOL, [0.09, 0.0, 0.03], 0.75);                                                // the ball of yarn
    }, [-0.2, 0.03, 0.05], [0, 0.4, Math.PI / 2]);
    return k.done();
  },
};

export const FEEL_PUSHKIN: Record<string, Feel> = {
  'pushkin-fair-copy': 'paper', 'pushkin-notebook': 'paper', 'pushkin-quills': 'paper', 'pushkin-karamzin': 'paper',
  'pushkin-menaion': 'paper', 'pushkin-letter': 'paper', 'pushkin-kamin': 'stone', 'pushkin-pyaltsy': 'cloth',
};
