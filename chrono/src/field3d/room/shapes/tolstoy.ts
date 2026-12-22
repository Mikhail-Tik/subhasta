/* field3d/room/shapes/tolstoy.ts — things one takes into the hand for the scene: Ясная Поляна, 23 сентября (5 октября) 1873 года.
   Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by
   shapes/index.ts.

   What the things rest on is the scene's (data/eras/timemachine/yasnaya-polyana.ts): the manuscript of «Анна Каренина» on loose
   quarto sheets («листы в 4°», written on both sides, whole pages struck through — ПСС, т. 20, с. 644—646); Sofia Andreevna's fair
   copy; the fifth volume of Pushkin in Annenkov's edition; a letter of 1873; Kramskoy's easel with the portrait he paints twice over;
   the leather sofa; the cast-iron weights S. A. Bers saw in the study; an engraved portrait of Schopenhauer. Proportions are drawn
   to the hand; the writing on a page is strokes, not words; the painted face is a likeness of nobody (the engine draws no faces of
   named persons, and the canvas keeps to that rule: a head, a beard and a blouse in the tones of the time, no features). */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const PAPER = 0xece4cf, PAPER_OLD = 0xe2d7bc, EDGE = 0xd4c7a6, INK = 0x2a2420, INK_BROWN = 0x46331f, RULE = 0x8f8572;
const WALNUT = 0x5a3a22, WALNUT_DARK = 0x3a2518, PINE = 0xa88458, GILT = 0xc9a24a, BRASS = 0xb5934a;
const LEATHER = 0x2f1f17, LEATHER_HI = 0x46301f, LEATHER_SEAM = 0x1d130e, IRON = 0x2d2c2a, IRON_RUST = 0x4a3b30;
const CANVAS_BACK = 0xcdbf9c, UMBER = 0x332a20, UMBER_LIGHT = 0x5b4a36, BLOUSE = 0x2f3640, BLOUSE_FOLD = 0x232930;
const SKIN = 0xc49a7c, SKIN_SHADE = 0x9a7258, HAIR = 0x3a2a20, BEARD = 0x4a3526, MARBLE_A = 0x6b5948, MARBLE_B = 0x8c7358, MARBLE_C = 0x3f3329;
const RIBBON = 0x8c2a22, LABEL = 0x5c1f1a, WAX = 0x9a2a1e, COAT = 0x25221f;

/** a fixed scatter in [0, 1): the same numbers on every build */
function rnd(n: number): number {
  let x = Math.imul((n | 0) ^ 0x6a09e667, 0x9e3779b1);
  x ^= x >>> 15; x = Math.imul(x, 0x85ebca77); x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}

/** handwriting on a face-up sheet whose middle is (cx, y, cz): rows of word strokes with gaps, a ragged right edge, a paragraph's
 *  indent; `strike` — the share of rows struck through by a long line (a correction), `margin` — notes up the left margin, written
 *  across the page as Tolstoy wrote them («на полях — конспективные записи», ПСС, т. 20, с. 645) */
function hand(k: Kit, cx: number, y: number, cz: number, w: number, d: number, rows: number, seed: number,
  o: { strike?: number; margin?: boolean; color?: number; neat?: boolean } = {}) {
  const color = o.color ?? INK, step = d / rows, left = o.margin ? w * 0.2 : w * 0.06, right = w * 0.05;
  for (let r = 0; r < rows; r++) {
    const z = cz - d / 2 + step * (r + 0.6);
    const para = !o.neat && rnd(seed + r * 13) > 0.86;
    let x = cx - w / 2 + left + (para ? w * 0.06 : 0);
    const end = cx + w / 2 - right - (o.neat ? 0 : rnd(seed + r * 5) * w * 0.08);
    const x0 = x;
    for (let n = 0; x < end - 0.004; n++) {
      const len = Math.min(end - x, (o.neat ? 0.008 : 0.005) + rnd(seed + r * 101 + n * 7) * (o.neat ? 0.016 : 0.022));
      k.flat(len, step * (o.neat ? 0.26 : 0.3), color, [x + len / 2, y, z], [0, (rnd(seed + r * 3 + n) - 0.5) * (o.neat ? 0.01 : 0.05), 0]);
      x += len + 0.003 + rnd(seed + n * 11 + r) * 0.002;
    }
    if (o.strike && rnd(seed + r * 17 + 3) < o.strike) {
      const a = x0 + rnd(seed + r * 19) * (end - x0) * 0.4, b = Math.min(end, a + (end - x0) * (0.25 + rnd(seed + r * 23) * 0.6));
      k.flat(b - a, step * 0.16, color, [(a + b) / 2, y + 0.00008, z - step * 0.05], [0, (rnd(seed + r) - 0.5) * 0.03, 0]);
    }
    /* an insertion above the line: a short row of smaller strokes between this line and the next */
    if (!o.neat && rnd(seed + r * 29) > 0.9 && r < rows - 1) {
      const a = x0 + rnd(seed + r * 31) * (end - x0) * 0.6;
      for (let n = 0; n < 4; n++) k.flat(0.006 + rnd(seed + n * 3 + r) * 0.01, step * 0.18, color, [a + n * 0.014, y, z + step * 0.5]);
    }
  }
  if (o.margin) {
    const mx = cx - w / 2 + w * 0.09;
    for (let c = 0; c < 3; c++) {
      let z = cz + d / 2 - d * 0.1;
      for (let n = 0; n < 7 && z > cz - d / 2 + d * 0.15; n++) {
        const len = 0.008 + rnd(seed + c * 41 + n) * 0.014;
        k.flat(step * 0.22, len, color, [mx + c * step * 0.55, y, z - len / 2]);
        z -= len + 0.004;
      }
    }
  }
}

/** a small low-poly knob (a nail head, a button, a dab of paint): 6 × 4 segments, not the Kit ball's 18 × 12 */
function dot(k: Kit, r: number, color: number, at: [number, number, number], sy = 1) {
  k.put(new THREE.SphereGeometry(r, 6, 4).scale(1, sy, 1), color, at);
}

/** a loose quarto sheet lying face up, its middle at (x, y, z), turned by `yaw` */
function sheet(k: Kit, x: number, y: number, z: number, yaw: number, build: (s: Kit) => void, w = 0.178, d = 0.222, color = PAPER) {
  k.group((s) => {
    s.box(w, 0.0004, d, color, [0, 0.0002, 0]);
    build(s);
  }, [x, y, z], [0, yaw, 0]);
}

export const SHAPES_TOLSTOY: Record<string, Shape> = {
  /** the working manuscript of «Анна Каренина»: a pile of loose quarto sheets written on both sides, the top one dense with the hand,
   *  corrections struck through, insertions above the lines, notes up the margin and the sheet's number in the corner; beside it a
   *  sheet struck through from corner to corner, as whole pages were cancelled («сплошь перечеркнуты поперечной чертой», ПСС, т. 20,
   *  с. 645). State 1: the top sheet turned over and laid to the left, the next sheet uncovered */
  'tol-manuscript': (s) => {
    const k = new Kit(), W = 0.178, D = 0.222;
    /* the pile: some forty sheets, their edges a little out of true */
    k.box(W, 0.007, D, EDGE, [0, 0.0035, 0]);
    for (let i = 0; i < 6; i++) k.box(W, 0.0006, D, i % 2 ? PAPER_OLD : PAPER, [(rnd(i) - 0.5) * 0.008, 0.0072 + i * 0.0006, (rnd(i + 7) - 0.5) * 0.008], [0, (rnd(i + 3) - 0.5) * 0.05, 0]);
    const top = 0.0112;
    const page = (p: Kit, seed: number) => {
      hand(p, 0, 0.0005, 0, W, D, 30, seed, { strike: 0.22, margin: true });
      p.flat(0.012, 0.004, INK, [W / 2 - 0.016, 0.0005, -D / 2 + 0.009]);            // the sheet's number
    };
    if (!s) sheet(k, 0, top, 0, 0.03, (p) => page(p, 11));
    else {
      sheet(k, 0, top - 0.0006, 0, -0.02, (p) => page(p, 37));
      sheet(k, -0.205, 0.0004, 0.01, 0.12, (p) => page(p, 53));                          // turned over: its back is written too
    }
    /* the cancelled page beside the pile: the hand, then one long stroke across it */
    sheet(k, 0.2, 0.0004, -0.02, -0.16, (p) => {
      hand(p, 0, 0.0005, 0, W, D, 28, 71, { strike: 0.1 });
      p.flat(Math.hypot(W, D) * 0.92, 0.0035, INK, [0, 0.0007, 0], [0, Math.atan2(D, W), 0]);
    }, W, D, PAPER_OLD);
    /* a pencil laid across the cancelled page */
    k.group((p) => {
      p.cyl(0.0036, 0.0036, 0.16, 0x5f4b2a, [0, 0, 0], [0, 0, Math.PI / 2], 6).cyl(0.0036, 0.0006, 0.018, 0xc8a878, [0.089, 0, 0], [0, 0, -Math.PI / 2], 6);
      p.cyl(0.0007, 0.0002, 0.004, 0x2a2a2a, [0.1, 0, 0], [0, 0, -Math.PI / 2], 6);
    }, [0.2, 0.0045, 0.05], [0, 0.5, 0]);
    return k.done();
  },
  /** the fair copy: on the left the author's sheets with their corrections, on the right the neat copied sheets in an even hand with
   *  wide margins, in the middle a sheet being copied — half its lines written, a steel pen laid on it. State 1: that sheet finished
   *  and laid on the right pile, a clean one in its place */
  'tol-fair-copy': (s) => {
    const k = new Kit(), W = 0.178, D = 0.222;
    k.box(W, 0.004, D, EDGE, [-0.2, 0.002, 0], [0, 0.05, 0]);
    sheet(k, -0.2, 0.0042, 0, 0.06, (p) => hand(p, 0, 0.0005, 0, W, D, 30, 91, { strike: 0.25, margin: true }));
    const done = s ? 0.0052 : 0.0046;
    k.box(W, done - 0.0004, D, EDGE, [0.2, (done - 0.0004) / 2, 0], [0, -0.03, 0]);
    sheet(k, 0.2, done - 0.0004, 0, -0.03, (p) => hand(p, 0, 0.0005, 0, W * 0.9, D * 0.9, 26, s ? 123 : 117, { neat: true, color: INK_BROWN }));
    sheet(k, 0, 0, 0.01, 0, (p) => {
      if (!s) hand(p, 0, 0.0005, -D * 0.2, W * 0.9, D * 0.45, 13, 131, { neat: true, color: INK_BROWN });
    });
    /* a steel pen in a wooden holder, laid on the sheet */
    k.group((p) => {
      p.cyl(0.0042, 0.0034, 0.15, 0x3d2a1c, [0, 0, 0], [0, 0, Math.PI / 2], 8);
      p.cyl(0.0038, 0.0038, 0.012, BRASS, [0.08, 0, 0], [0, 0, Math.PI / 2], 8);
      p.put(new THREE.ConeGeometry(0.0035, 0.018, 6).rotateZ(-Math.PI / 2).scale(1, 0.35, 1), 0x6e7478, [0.095, 0, 0]);
    }, [0.01, 0.0045, s ? 0.06 : -0.005], [0, s ? 0.4 : 0.15, 0]);
    return k.done();
  },
  /** the fifth volume of Pushkin's works in P. V. Annenkov's edition (1855): an octavo in half leather, marbled boards, four raised bands
   *  and a red label on the spine, the page block's edges sprinkled. State 1: opened at «Повести Белкина» — a title in capitals over
   *  a rule on the right page, text on the left, a red ribbon between */
  'tol-pushkin': (s) => {
    const k = new Kit(), W = 0.148, D = 0.232, T = 0.038;
    if (!s) {
      k.box(W - 0.006, T - 0.006, D - 0.008, EDGE, [0.004, T / 2, 0]);
      for (const y of [0.0015, T - 0.0015]) {
        k.box(W, 0.003, D, MARBLE_A, [0, y, 0]);
        for (let i = 0; i < 14; i++) {
          const yy = y > 0.01 ? T + 0.00005 : -0.00005;
          k.flat(0.02 + rnd(i * 3) * 0.06, 0.002 + rnd(i * 5) * 0.004, i % 3 ? MARBLE_B : MARBLE_C, [-0.02 + rnd(i) * 0.08, yy, -D / 2 + rnd(i * 7) * D], [0, rnd(i * 11) * 3, 0]);
        }
        /* leather corners and the leather over the spine */
        for (const m of [-1, 1]) k.box(0.03, 0.0032, 0.03, LEATHER_HI, [W / 2 - 0.013, y, m * (D / 2 - 0.013)], [0, Math.PI / 4, 0]);
        k.box(0.034, 0.0032, D, LEATHER_HI, [-W / 2 + 0.017, y, 0]);
      }
      /* the spine: round, four raised bands, a red label with gilt rules */
      k.put(new THREE.CylinderGeometry(T / 2, T / 2, D, 14, 1, false, Math.PI, Math.PI).rotateX(Math.PI / 2), LEATHER_HI, [-W / 2, T / 2, 0]);
      for (let i = 0; i < 4; i++) k.box(0.004, T * 0.94, 0.004, LEATHER, [-W / 2 - T / 2 + 0.002, T / 2, -0.07 + i * 0.047]);
      k.box(0.0015, T * 0.6, 0.03, LABEL, [-W / 2 - T / 2 - 0.0002, T / 2, -0.047]);
      for (const z of [-0.06, -0.034]) k.box(0.0016, T * 0.62, 0.0012, GILT, [-W / 2 - T / 2 - 0.0004, T / 2, z]);
      for (let i = 0; i < 3; i++) k.box(0.0016, T * 0.3, 0.0025, GILT, [-W / 2 - T / 2 - 0.0004, T / 2, 0.03 + i * 0.006]);
      return k.done();
    }
    /* open: two half blocks on the opened boards, the gutter between them */
    const half = T / 2 - 0.004;
    for (const m of [-1, 1]) {
      k.box(W, 0.003, D, MARBLE_A, [m * (W / 2 + 0.003), 0.0015, 0]);
      k.box(W - 0.006, half, D - 0.008, EDGE, [m * (W / 2 + 0.001), 0.003 + half / 2, 0], [0, 0, m * -0.03]);
      k.box(W - 0.008, 0.0006, D - 0.01, PAPER_OLD, [m * (W / 2 + 0.001), 0.003 + half + 0.0003, 0], [0, 0, m * -0.03]);
    }
    const y = 0.003 + half + 0.0008;
    /* left page: a running head, then full lines of type */
    k.flat(0.03, 0.003, INK, [-W / 2, y, -D / 2 + 0.018]);
    for (let i = 0; i < 30; i++) k.flat(W - 0.04 - (i % 9 === 8 ? 0.04 : 0), 0.0022, INK, [-W / 2 - (i % 9 === 8 ? 0.02 : 0), y, -D / 2 + 0.03 + i * 0.0062], [0, 0, -0.03]);
    /* right page: the title in capitals, a rule, the subtitle, the first lines */
    k.flat(0.07, 0.007, INK, [W / 2, y, -D / 2 + 0.045]).flat(0.1, 0.005, INK, [W / 2, y, -D / 2 + 0.06]);
    k.flat(0.05, 0.0012, INK, [W / 2, y, -D / 2 + 0.072]).flat(0.085, 0.0035, INK, [W / 2, y, -D / 2 + 0.085]);
    for (let i = 0; i < 16; i++) k.flat(W - 0.04 - (i === 15 ? 0.05 : 0), 0.0022, INK, [W / 2 - (i === 15 ? 0.025 : 0), y, -D / 2 + 0.11 + i * 0.0062], [0, 0, 0.03]);
    /* the ribbon from the head of the gutter over the right page */
    k.flat(0.004, D * 0.7, RIBBON, [0.012, y + 0.0002, 0.02], [0, -0.08, 0]);
    return k.done();
  },
  /** a letter of 1873: a sheet of writing paper folded twice, the hand showing on its outer fold, laid on its envelope with the address
   *  and a red wax seal. State 1: the sheet opened flat — two pages of the hand, a date line and the signature's flourish at the end */
  'tol-letter': (s) => {
    const k = new Kit();
    /* the envelope */
    k.box(0.15, 0.0012, 0.09, PAPER_OLD, [0.05, 0.0006, 0.06], [0, -0.12, 0]);
    k.group((e) => {
      for (let i = 0; i < 3; i++) e.flat(0.07 - i * 0.008, 0.003, INK, [0.01 + i * 0.006, 0.0013, -0.008 + i * 0.012]);
      e.cyl(0.009, 0.0095, 0.0022, WAX, [-0.058, 0.0012, -0.03], undefined, 14).cyl(0.006, 0.006, 0.0008, 0x7a1e15, [-0.058, 0.0024, -0.03], undefined, 12);
    }, [0.05, 0, 0.06], [0, -0.12, 0]);
    if (!s) {
      /* the folded sheet: two layers, the crease along x, the hand on the outer page */
      k.box(0.11, 0.0016, 0.178, PAPER, [-0.02, 0.0021, -0.01], [0, 0.08, 0]);
      k.group((p) => {
        p.box(0.11, 0.0006, 0.178, PAPER, [0, 0, 0]);
        hand(p, 0, 0.0004, 0, 0.11, 0.178, 22, 211);
        p.box(0.11, 0.0012, 0.002, PAPER_OLD, [0, 0.0004, 0.088]);
      }, [-0.02, 0.0032, -0.01], [0, 0.08, 0]);
      return k.done();
    }
    /* opened flat: a folio sheet of two pages, the fold down the middle */
    k.group((p) => {
      p.box(0.22, 0.0005, 0.178, PAPER, [0, 0.0003, 0]);
      p.box(0.0012, 0.0007, 0.178, PAPER_OLD, [0, 0.0005, 0]);
      hand(p, -0.055, 0.0007, 0, 0.11, 0.178, 24, 223);
      hand(p, 0.055, 0.0007, -0.02, 0.11, 0.13, 17, 229);
      /* the end: a short line (the date), the signature and its flourish */
      p.flat(0.03, 0.003, INK, [0.035, 0.0007, 0.055]).flat(0.035, 0.004, INK, [0.075, 0.0007, 0.07]);
      p.arc(0.012, 0.0009, INK, [0.083, 0.0008, 0.078], [Math.PI / 2, 0, 0], Math.PI * 1.4, 3, 16);
    }, [-0.03, 0.0012, -0.02], [0, 0.05, 0]);
    return k.done();
  },
  /** a painter's studio easel, about 2 m: two splayed front uprights, a back leg, a cross-bar and a ledge; on it a canvas on its
   *  stretcher, a seated man in a dark blouse with a dark beard on an umber ground (no features: the engine draws no faces of named
   *  persons); a palette with dabs of paint and brushes on the ledge. State 1: the second canvas, a second version of the same
   *  sitter, stood on the floor against the easel — Kramskoy painted the two at once */
  'tol-easel': (s) => {
    const k = new Kit();
    /* the easel */
    for (const m of [-1, 1]) k.rod([m * 0.34, 0, -0.02], [m * 0.12, 2.0, 0.02], 0.045, PINE);
    k.rod([0, 1.86, 0.03], [0, 0, 0.78], 0.04, PINE);
    k.box(0.66, 0.04, 0.035, PINE, [0, 0.5, 0.0]).box(0.84, 0.035, 0.1, PINE, [0, 0.725, -0.03]).box(0.84, 0.02, 0.02, PINE, [0, 0.75, -0.075]);
    k.box(0.26, 0.05, 0.06, PINE, [0, 1.79, -0.02]);
    for (const m of [-1, 1]) k.cyl(0.006, 0.006, 0.06, IRON, [m * 0.2, 0.47, -0.02], [Math.PI / 2, 0, 0], 8);
    /* the canvas, leaning back a little: the stretcher's edge, its back, the painted face */
    const portrait = (c: Kit, seed: number) => {
      const W = 0.78, H = 0.96;
      c.box(W, H, 0.022, CANVAS_BACK, [0, H / 2, 0.011]);
      for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) c.box(0.04, H, 0.024, 0x9c835c, [x, H / 2, 0.024]);
      const f = -0.0005;
      c.box(W - 0.004, H - 0.004, 0.001, UMBER, [0, H / 2, f]);
      c.box(W * 0.62, H * 0.6, 0.001, UMBER_LIGHT, [0.04 * (seed % 2 ? -1 : 1), H * 0.62, f - 0.0005]);
      /* the figure: shoulders and chest in the blouse, its folds, the belt */
      c.put(new THREE.CylinderGeometry(0.2, 0.33, 0.42, 20, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 0.05), BLOUSE, [0, 0.21, f - 0.001]);
      for (let i = 0; i < 5; i++) c.box(0.012, 0.3, 0.001, BLOUSE_FOLD, [-0.12 + i * 0.06 + (rnd(seed + i) - 0.5) * 0.02, 0.17, f - 0.012], [0, 0, (rnd(seed + i * 3) - 0.5) * 0.3]);
      c.box(0.5, 0.025, 0.001, 0x1e1a16, [0, 0.06, f - 0.013]);
      c.box(0.09, 0.06, 0.001, BLOUSE, [0, 0.43, f - 0.012]);
      /* the head: the face's oval in light and shade, the hair above, the beard below it reaching the chest */
      c.put(new THREE.CircleGeometry(0.085, 24).scale(1, 1.25, 1).rotateY(Math.PI), SKIN, [0, 0.6, f - 0.014]);
      c.put(new THREE.CircleGeometry(0.05, 16).scale(0.7, 1.6, 1).rotateY(Math.PI), SKIN_SHADE, [0.05, 0.6, f - 0.015]);
      c.put(new THREE.CircleGeometry(0.095, 20, 0, Math.PI).scale(1, 0.75, 1).rotateY(Math.PI), HAIR, [0, 0.665, f - 0.016]);
      c.put(new THREE.CircleGeometry(0.09, 20, Math.PI, Math.PI).scale(1, 1.6, 1).rotateY(Math.PI), BEARD, [0, 0.555, f - 0.016]);
      c.put(new THREE.CircleGeometry(0.03, 12).scale(1.6, 0.6, 1).rotateY(Math.PI), BEARD, [0, 0.575, f - 0.017]);
      c.box(0.06, 0.012, 0.001, 0x6e4a38, [0, 0.62, f - 0.017]);
    };
    k.group((c) => portrait(c, 1), [0, 0.74, -0.06], [-0.1, 0, 0]);
    /* the palette and brushes on the ledge */
    k.put(new THREE.CylinderGeometry(0.13, 0.13, 0.006, 24).scale(1.4, 1, 0.75), 0xb08a5a, [0.22, 0.75, -0.06]);
    const DABS = [0xf2eee3, 0xd9b23a, 0xa03a22, 0x6e3a20, 0x2c3a52, 0x1d1a17, 0xc49a7c, 0x6a7a4a];
    DABS.forEach((c, i) => dot(k, 0.012, c, [0.12 + (i % 4) * 0.055, 0.756, -0.09 + Math.floor(i / 4) * 0.05], 0.35));
    for (let i = 0; i < 4; i++) k.stick([-0.3 + i * 0.03, 0.75, -0.06], [-0.06 + i * 0.035, 0.76, -0.07], 0.004, 0.0025, i % 2 ? 0x2b2a28 : 0x7a5634, 6);
    if (s) k.group((c) => portrait(c, 2), [0.62, 0.02, -0.12], [-0.25, -0.15, 0]);
    return k.done();
  },
  /** a large old sofa in black-brown leather, about 2 m: a walnut frame on six turned feet, rolled arms, a deep seat and a high
   *  button-tufted back under a walnut cresting rail, brass nails along the seat rail */
  'tol-sofa': () => {
    const k = new Kit(), L = 2.04, D = 0.78;
    for (const x of [-0.95, 0, 0.95]) for (const z of [-0.33, 0.33]) k.lathe([[0.001, 0], [0.026, 0], [0.03, 0.03], [0.02, 0.06], [0.028, 0.09], [0.034, 0.11], [0.001, 0.11]], WALNUT, [x, 0, z], 0, 12);
    k.bevel(L, 0.13, D - 0.04, 0.012, WALNUT, [0, 0.175, 0]);
    k.box(L - 0.02, 0.012, 0.012, BRASS, [0, 0.2, -D / 2 + 0.014]);
    for (let i = 0; i < 40; i++) dot(k, 0.005, BRASS, [-L / 2 + 0.06 + i * ((L - 0.12) / 39), 0.2, -D / 2 + 0.015]);
    /* the seat: a deep leather cushion, its welt */
    k.bevel(L - 0.32, 0.15, D - 0.14, 0.035, LEATHER, [0, 0.315, -0.04]);
    k.box(L - 0.34, 0.008, 0.008, LEATHER_SEAM, [0, 0.39, -D / 2 + 0.03]);
    /* the back: high, a little leaning, tufted with buttons in a diamond pattern */
    k.group((b) => {
      b.bevel(L - 0.3, 0.6, 0.16, 0.04, LEATHER, [0, 0.3, 0]);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 9 - (r % 2); c++) {
        const x = -0.72 + c * 0.18 + (r % 2) * 0.09, y = 0.14 + r * 0.16;
        dot(b, 0.011, LEATHER_SEAM, [x, y, -0.081], 0.6);
        dot(b, 0.035, LEATHER_HI, [x + 0.045, y + 0.04, -0.07], 0.35);
      }
      b.bevel(L - 0.2, 0.07, 0.09, 0.015, WALNUT, [0, 0.635, 0.03]);
      b.box(0.3, 0.05, 0.02, WALNUT_DARK, [0, 0.69, 0.03]);
    }, [0, 0.39, 0.27], [-0.08, 0, 0]);
    /* the rolled arms */
    for (const m of [-1, 1]) {
      k.bevel(0.15, 0.42, D - 0.08, 0.03, LEATHER, [m * (L / 2 - 0.09), 0.45, 0]);
      k.cyl(0.11, 0.11, D - 0.06, LEATHER_HI, [m * (L / 2 - 0.1), 0.68, 0], [Math.PI / 2, 0, 0], 18);
      k.cyl(0.075, 0.075, 0.012, WALNUT, [m * (L / 2 - 0.1), 0.68, -D / 2 + 0.024], [Math.PI / 2, 0, 0], 18);
      dot(k, 0.014, BRASS, [m * (L / 2 - 0.1), 0.68, -D / 2 + 0.016], 0.6);
    }
    return k.done();
  },
  /** two cast-iron kettle weights of the old Russian kind: a ball cast flat at the foot, a stout bow handle, the weight's mark raised on
   *  the side; the heavier of one pood (about 16 kg — a sphere of cast iron some 16 cm across), the lighter of half a pood */
  'tol-kettlebells': () => {
    const k = new Kit();
    const bell = (r: number, at: [number, number, number], yaw: number, seed: number) => k.group((g) => {
      g.put(new THREE.SphereGeometry(r, 22, 16, 0, Math.PI * 2, 0.18, Math.PI - 0.18), IRON, [0, r * 0.98, 0]);
      g.cyl(r * 0.55, r * 0.55, 0.01, IRON, [0, 0.005, 0], undefined, 20);
      for (const m of [-1, 1]) g.cyl(r * 0.14, r * 0.18, r * 0.5, IRON, [m * r * 0.52, r * 1.8, 0], [0, 0, m * -0.35], 10);
      g.arc(r * 0.6, r * 0.13, IRON, [0, r * 2.0, 0], undefined, Math.PI, 8, 20);
      for (let i = 0; i < 5; i++) dot(g, r * 0.12, IRON_RUST, [Math.cos(i * 1.7 + seed) * r * 0.9, r * (0.6 + rnd(seed + i) * 0.7), Math.sin(i * 1.7 + seed) * r * 0.9], 0.3);
      /* the mark on the side: a raised plate with strokes */
      g.box(r * 0.5, r * 0.32, r * 0.06, IRON, [0, r * 1.0, -r * 0.97]);
      for (let i = 0; i < 3; i++) g.box(r * 0.06, r * 0.2, r * 0.03, 0x3b3a37, [-r * 0.14 + i * r * 0.14, r * 1.0, -r * 1.01]);
    }, at, [0, yaw, 0]);
    bell(0.082, [-0.1, 0, 0], 0.3, 1);
    bell(0.066, [0.12, 0, 0.04], -0.5, 7);
    return k.done();
  },
  /** an engraved portrait in a frame, about 0.4 × 0.5 m: a walnut frame with a gilt slip, a paper mount, an oval of hatched lines with
   *  a bust in a dark coat and a white neckcloth, the white hair standing out at the sides of a bald crown (the well-known likeness of
   *  Schopenhauer — here only its outline, no features), a line of lettering beneath; a cord to its nail above */
  'tol-engraving': () => {
    const k = new Kit(), W = 0.4, H = 0.5, F = -0.012;
    k.bevel(W, H, 0.03, 0.008, WALNUT_DARK, [0, H / 2, 0]);
    k.box(W - 0.05, H - 0.05, 0.004, GILT, [0, H / 2, F - 0.004]);
    k.box(W - 0.07, H - 0.07, 0.004, PAPER_OLD, [0, H / 2, F - 0.006]);
    const z = F - 0.0085, cy = H / 2 + 0.03;
    /* B-20: an engraved bust in an oval — the ground hatched to a middle grey, the shoulders in a dark coat cut by the oval, the neck,
       the neckcloth and the head in half-tone with its shade, grey locks at the temples. No face is drawn (a named person); the head
       is lighter than the ground and the locks keep to its sides, so nothing reads as eyes or a mouth */
    const OVAL = 0.11, TALL = 1.3, ovalHalf = (y: number) => OVAL * Math.sqrt(Math.max(0, 1 - (y / (OVAL * TALL)) ** 2));
    k.put(new THREE.CircleGeometry(OVAL, 32).scale(1, TALL, 1).rotateY(Math.PI), 0xcdc4b0, [0, cy, z]);
    k.put(new THREE.RingGeometry(OVAL, OVAL + 0.004, 40).scale(1, TALL, 1).rotateY(Math.PI), RULE, [0, cy, z - 0.0004]);
    for (let i = 0; i < 44; i++) {
      const y = -0.138 + i * 0.0064, half = ovalHalf(y);
      if (half > 0.008) k.box(half * 2 - 0.004, 0.0024, 0.0005, 0x8a857b, [0, cy + y, z - 0.0005]);
    }
    /* the coat: strips clipped by the oval, rounded at the shoulders */
    for (let y = -0.141; y < -0.072; y += 0.002) {
      const half = Math.min(ovalHalf(y) - 0.002, 0.1 * Math.sqrt(Math.max(0, 1 - ((y + 0.141) / 0.07) ** 2)));
      if (half > 0.004) k.box(half * 2, 0.0024, 0.0005, COAT, [0, cy + y, z - 0.0011]);
    }
    k.box(0.03, 0.026, 0.0005, 0xa89b84, [0, cy - 0.066, z - 0.0012]);
    k.box(0.036, 0.014, 0.0005, 0xe6e0d3, [0, cy - 0.08, z - 0.0016]);
    k.put(new THREE.CircleGeometry(0.04, 24).scale(1, 1.22, 1).rotateY(Math.PI), 0xd8cdb6, [0, cy - 0.016, z - 0.0016]);
    k.put(new THREE.CircleGeometry(0.03, 18).scale(0.38, 1.3, 1).rotateY(Math.PI), 0xc4b8a0, [0.024, cy - 0.022, z - 0.0018]);
    for (const m of [-1, 1]) k.put(new THREE.CircleGeometry(0.014, 12).scale(0.85, 1.7, 1).rotateY(Math.PI), 0xcfc9bc, [m * 0.036, cy - 0.004, z - 0.0013]);
    /* the lettering beneath the oval */
    k.box(0.12, 0.006, 0.0005, INK, [0, H / 2 - 0.165, F - 0.0085]).box(0.07, 0.004, 0.0005, RULE, [0, H / 2 - 0.178, F - 0.0085]);
    /* the cord and the nail */
    for (const m of [-1, 1]) k.rod([m * 0.12, H - 0.02, 0.01], [0, H + 0.12, 0.012], 0.003, 0x6b5a3a);
    k.cyl(0.004, 0.004, 0.02, IRON, [0, H + 0.12, 0.01], [Math.PI / 2, 0, 0], 6);
    return k.done();
  },
};

export const FEEL_TOLSTOY: Record<string, Feel> = {
  'tol-manuscript': 'paper', 'tol-fair-copy': 'paper', 'tol-pushkin': 'paper', 'tol-letter': 'paper', 'tol-easel': 'wood',
  'tol-sofa': 'cloth', 'tol-kettlebells': 'metal', 'tol-engraving': 'paper',
};

