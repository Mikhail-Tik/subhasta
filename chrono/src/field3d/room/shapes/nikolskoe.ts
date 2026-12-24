/* field3d/room/shapes/nikolskoe.ts — the things of the Nikolskoye mill, January 1885 (the scene nikolskoe-1885; S-2). Base at y = 0,
   front towards −z, metres.

   nik-token     the mill office's food token of one silver rouble, 1867: a round printed on plain paper, after the natural-size
                 picture in «На баррикадах революции» (Orekhovo-Zuyevo, 1927), p. 6; the book's p. 7 says «отпечатаны на простой бумаге».
   nik-clapper   the watchman's колотушка: a hollow board with a handle and a wooden ball on a thong (the type; p. 7 names the thing).
   nik-shuttle   a power-loom shuttle: boxwood, steel tips, the weft on its cop inside (the type).
   nik-wagebook  the worker's settlement book (расчётная тетрадь), shut and open.
   nik-ledger    a big office book, shut and open at a ruled page (the fines; the «книга порочных»).
   nik-gas       a gas bracket by the hall's door: the tap on the pipe, the batswing flame; state 1: out.
   nik-tea       a bottle of tea wrapped in a rag, stopped with paper, a heel of black bread by it.
   nik-peat      a cut brick of peat.
   nik-scales    a shop's beam scales with two brass pans and weights.
   nik-notice    the workers' own notice on a wall: a quarto sheet of a big uneven hand, upright, its face to −z.
   nik-torn      what is left of a printed announcement: a corner under its nail and a strip hanging, upright, its face to −z.
   nik-demands   the notebook of demands, sewn with thread; state 1: open, the points numbered.
   nik-boards    three boards, a hammer and nails against a wall (its face to −z, the boards lean towards +z).
   nik-calico    a folded piece of grey calico with an arshin rod on it.
   Nothing here is drawn after a preserved thing of the mill: none was found. The token alone follows its picture. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const PAPER = 0xe2d6b8, INK = 0x2a2420, WOOD = 0x8a6a45, DARK = 0x5a4230, STEEL = 0x8a8c8c, IRON = 0x33312c, BRASS = 0xb0893f, YARN = 0xe9dfc6, COVER = 0x4a4440;
const TAU = Math.PI * 2, H = Math.PI / 2;
const hash = (n: number) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };

/** lines of a clerk's hand on a page: short strokes of ink, no letters pretended */
const hand = (k: Kit, x0: number, x1: number, z0: number, step: number, n: number, y: number, seed: number) => {
  for (let i = 0; i < n; i++) {
    let x = x0;
    for (let j = 0; x < x1 - 0.004; j++) {
      const w = Math.min(0.006 + 0.016 * hash(seed + i * 13 + j), x1 - x);
      k.flat(w, 0.0022, INK, [x + w / 2, y, z0 + i * step]);
      x += w + 0.004;
      if (j > 3 && hash(seed + i * 7 + j * 3) > 0.88) break;
    }
  }
};

export const SHAPES_NIKOLSKOE: Record<string, Shape> = {
  'nik-notice': () => {
    const k = new Kit(), W = 0.24, D = 0.34;
    k.box(W, D, 0.0014, PAPER, [0, D / 2, 0], [0, 0, 0.03]);
    for (let i = 0; i < 11; i++) for (let x = -0.1, j = 0; x < 0.095; j++) { const w = Math.min(0.012 + 0.022 * hash(i * 17 + j), 0.1 - x); k.put(new THREE.PlaneGeometry(w, 0.0055 + 0.002 * hash(i + j)).rotateY(Math.PI), INK, [-(x + w / 2), 0.3 - i * 0.026 + 0.002 * Math.sin(j * 1.7 + i), -0.0014], [0, 0, 0.03]); x += w + 0.007; if (j > 3 && hash(i * 5 + j) > 0.85) break; }
    for (const [x, y] of [[-0.1, 0.325], [0.1, 0.33], [0.09, 0.018]] as const) k.put(new THREE.OctahedronGeometry(0.006, 0), IRON, [x, y, -0.003]);
    return k.done();
  },
  'nik-torn': () => {
    const k = new Kit(), P = 0xd9d2bf;
    const scrap = (pts: [number, number][], z: number) => k.put(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))).rotateY(Math.PI), P, [0, 0, z]);
    scrap([[-0.2, 0.5], [0.03, 0.5], [0.0, 0.44], [-0.05, 0.42], [-0.07, 0.35], [-0.13, 0.33], [-0.15, 0.22], [-0.2, 0.18]], -0.001); scrap([[0.2, 0.5], [0.12, 0.5], [0.14, 0.4], [0.17, 0.36], [0.165, 0.27], [0.2, 0.24]], -0.001);
    scrap([[-0.2, 0.0], [-0.08, 0.0], [-0.1, 0.05], [-0.16, 0.06], [-0.2, 0.1]], -0.001);
    for (let i = 0; i < 5; i++) k.put(new THREE.PlaneGeometry(0.1 - i * 0.017, 0.007).rotateY(Math.PI), INK, [0.13 + i * 0.007, 0.465 - i * 0.03, -0.0018]);
    for (const [x, y] of [[-0.19, 0.49], [0.19, 0.49], [0.19, 0.01]] as const) k.put(new THREE.OctahedronGeometry(0.006, 0), IRON, [x, y, -0.003]);
    return k.done();
  },
  'nik-demands': (s) => {
    const k = new Kit(), W = 0.17, D = 0.21;
    if (!s) { k.box(W, 0.006, D, 0xc9b98e, [0, 0.003, 0]); hand(k, -0.05, 0.05, -0.05, 0.016, 2, 0.0066, 4); for (let i = 0; i < 4; i++) k.box(0.0015, 0.0066, 0.014, 0x6a5a48, [-W / 2 + 0.004, 0.0033, -0.075 + i * 0.05]); return k.done(); }
    for (const m of [-1, 1]) { k.box(W, 0.004, D, PAPER, [m * W / 2, 0.003, 0], [0, 0, -m * 0.03]); for (let i = 0; i < 3; i++) { k.flat(0.007, 0.007, INK, [m * W / 2 - 0.073, 0.0078, -0.086 + i * 0.066]); hand(k, m * W / 2 - 0.062, m * W / 2 + 0.072, -0.086 + i * 0.066, 0.0125, 4, 0.0078, 31 + i * 9 + m); } }
    return k.done();
  },
  'nik-boards': () => {
    const k = new Kit();
    [[-0.2, 1.7, 0.0], [0.02, 1.55, 0.05], [0.22, 1.8, -0.04]].forEach(([x, h, t], i) => k.box(0.19, h!, 0.026, i % 2 ? 0xb8955e : 0xc4a26a, [x!, h! / 2 * 0.985, -0.012 - h! * 0.055], [0.11, 0, t!]));
    k.box(0.036, 0.034, 0.11, IRON, [-0.36, 0.02, -0.26], [0, 0.5, 0]).stick([-0.36, 0.02, -0.26], [-0.12, 0.012, -0.36], 0.012, 0.014, WOOD, 8);
    for (let i = 0; i < 6; i++) k.stick([0.05 + 0.05 * hash(i), 0.004, -0.34 + 0.07 * hash(i + 4)], [0.1 + 0.06 * hash(i + 7), 0.004, -0.33 + 0.08 * hash(i + 9)], 0.0024, 0.0014, STEEL, 5);
    return k.done();
  },
  /** the token lies face up; state 1: turned over, its back blank and worn */
  'nik-token': (s) => {
    const k = new Kit(), R = 0.026;
    k.cyl(R, R, 0.0012, 0xcdbb92, [0, 0.0006, 0], undefined, 40);
    if (!s) {
      k.put(new THREE.RingGeometry(R * 0.9, R * 0.96, 40).rotateX(-H), INK, [0, 0.0014, 0]).put(new THREE.RingGeometry(R * 0.6, R * 0.63, 40).rotateX(-H), INK, [0, 0.0014, 0]);
      /* the legend round the rim, a letter a stroke */
      for (let i = 0; i < 34; i++) if (hash(i) > 0.08) k.put(new THREE.PlaneGeometry(0.0022, 0.0055).rotateX(-H), INK, [Math.sin((i / 34) * TAU) * R * 0.77, 0.0014, -Math.cos((i / 34) * TAU) * R * 0.77], [0, 0, 0]);
      /* «1 рубль» in the middle: the figure, a rule, the word, the year */
      k.flat(0.0028, 0.011, INK, [0, 0.0014, -0.006]).flat(0.0062, 0.0016, INK, [0, 0.0014, -0.0005]).flat(0.0034, 0.0016, INK, [-0.0018, 0.0014, -0.0102], [0, 0.7, 0]);
      for (let i = 0; i < 6; i++) k.flat(0.0018, 0.0036, INK, [-0.0075 + i * 0.003, 0.0014, 0.0042]);
      for (let i = 0; i < 4; i++) k.flat(0.0014, 0.0026, INK, [-0.0036 + i * 0.0024, 0.0014, 0.0095]);
    } else {
      for (let i = 0; i < 5; i++) k.flat(0.012 + 0.018 * hash(i), 0.0006, 0x9a8862, [0.01 * (hash(i + 4) - 0.5), 0.0014, -0.016 + i * 0.008], [0, hash(i + 9) - 0.5, 0]);
      k.flat(0.016, 0.01, 0xb09c72, [0.004, 0.0013, 0.004], [0, 0.6, 0]);
    }
    return k.done();
  },
  'nik-clapper': () => {
    const k = new Kit();
    /* the hollow box of thin boards, a slot along its side, the turned handle down, the ball on its thong resting against it */
    k.bevel(0.13, 0.2, 0.05, 0.006, WOOD, [0, 0.3, 0]).box(0.09, 0.012, 0.052, DARK, [0, 0.35, 0]).box(0.09, 0.012, 0.052, DARK, [0, 0.25, 0]);
    k.lathe([[0.012, 0], [0.018, 0.02], [0.013, 0.05], [0.016, 0.12], [0.014, 0.2]], DARK, [0, 0, 0], 0, 14);
    k.stick([0, 0.405, -0.026], [0.015, 0.3, -0.05], 0.0025, 0.0025, 0x3a2a1e, 5).stick([0.015, 0.3, -0.05], [0.012, 0.285, -0.05], 0.0025, 0.0025, 0x3a2a1e, 5).ball(0.02, WOOD, [0.012, 0.268, -0.05]);
    return k.done();
  },
  'nik-shuttle': () => {
    const k = new Kit(), BOX = 0xb98a4a, L = 0.36;
    /* the boat body along x: two walls and the ends, the hollow between them with the cop of weft on its peg */
    for (const s of [-1, 1]) k.bevel(0.2, 0.026, 0.008, 0.002, BOX, [0, 0.018, s * 0.016]);
    k.box(0.2, 0.006, 0.03, BOX, [0, 0.006, 0]);
    for (const s of [-1, 1]) {
      k.bevel(0.05, 0.03, 0.04, 0.004, BOX, [s * 0.122, 0.017, 0]);
      k.put(new THREE.ConeGeometry(0.0145, 0.036, 14), BOX, [s * 0.158, 0.017, 0], [0, 0, -s * H]).put(new THREE.ConeGeometry(0.0065, 0.02, 12), STEEL, [s * (L / 2 - 0.004), 0.017, 0], [0, 0, -s * H]);
    }
    k.stick([-0.09, 0.02, 0], [0.085, 0.02, 0], 0.003, 0.003, STEEL, 8).lathe([[0.003, 0], [0.011, 0.02], [0.012, 0.09], [0.004, 0.14]], YARN, [0, 0, 0], 0, 14);
    /* the cop stands along the peg: lay the last part down */
    const cop = k.parts[k.parts.length - 1]!; cop.rotateZ(-H); cop.translate(-0.07, 0.02, 0);
    k.ring(0.004, 0.0015, 0xe8e4da, [0.075, 0.02, -0.021]);
    k.stick([0.075, 0.02, -0.021], [0.1, 0.004, -0.09], 0.0007, 0.0007, YARN, 4);
    return k.done();
  },
  'nik-wagebook': (s) => {
    const k = new Kit(), W = 0.11, D = 0.17;
    if (!s) {
      k.box(W, 0.007, D, 0xd8ccae, [0.001, 0.0045, 0]).box(W + 0.004, 0.0014, D + 0.004, COVER, [0, 0.0008, 0]).box(W + 0.004, 0.0014, D + 0.004, COVER, [0, 0.0087, 0]).box(0.0014, 0.009, D + 0.004, COVER, [-W / 2 - 0.002, 0.0047, 0]);
      k.flat(0.07, 0.045, PAPER, [0, 0.0096, -0.035]); hand(k, -0.03, 0.03, -0.048, 0.011, 3, 0.0099, 4);
      return k.done();
    }
    k.box(W * 2 + 0.006, 0.0014, D + 0.004, COVER, [0, 0.0008, 0]);
    for (const m of [-1, 1]) {
      k.box(W, 0.0045, D, PAPER, [m * (W / 2 + 0.001), 0.0036, 0], [0, 0, -m * 0.03]);
      for (const x of [0.2, 0.62, 0.8]) k.flat(0.0008, D * 0.86, 0x8a5a52, [m * W * 0.5 + (x - 0.5) * W * 0.9, 0.0078, 0.004]);
      hand(k, m * W * 0.5 - W * 0.26, m * W * 0.5 + W * 0.08, -0.06, 0.0125, 10, 0.0079, m + 20);
      /* the column of kopecks */
      for (let i = 0; i < 10; i++) k.flat(0.007 + 0.004 * hash(i + m), 0.0022, i % 3 === 1 ? 0x8a2a22 : INK, [m * W * 0.5 + W * 0.22, 0.0079, -0.06 + i * 0.0125]);
    }
    return k.done();
  },
  'nik-ledger': (s) => {
    const k = new Kit(), W = 0.24, D = 0.36;
    if (!s) {
      k.box(W - 0.008, 0.034, D - 0.012, 0xcdbf9c, [0.003, 0.021, 0]).box(W, 0.004, D, 0x5a2e28, [0, 0.002, 0]).box(W, 0.004, D, 0x5a2e28, [0, 0.04, 0]).box(0.006, 0.04, D, 0x3e2a24, [-W / 2, 0.021, 0]);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) k.box(0.04, 0.005, 0.04, 0x3e2a24, [x * (W / 2 - 0.02), 0.0402, z * (D / 2 - 0.02)]);
      k.flat(0.12, 0.07, PAPER, [0, 0.0428, -0.07]); hand(k, -0.045, 0.045, -0.088, 0.018, 3, 0.0432, 41);
      return k.done();
    }
    k.box(W * 2, 0.004, D, 0x5a2e28, [0, 0.002, 0]);
    for (const m of [-1, 1]) {
      k.box(W - 0.006, 0.02, D - 0.012, PAPER, [m * W * 0.5, 0.014, 0], [0, 0, -m * 0.035]);
      for (const x of [0.12, 0.62, 0.78]) k.flat(0.001, D * 0.88, 0x8a5a52, [m * W * 0.5 + (x - 0.5) * W * 0.9, 0.0292, 0.004]);
      hand(k, m * W * 0.5 - W * 0.32, m * W * 0.5 + W * 0.08, -0.14, 0.0185, 15, 0.0294, m + 60);
      for (let i = 0; i < 15; i++) k.flat(0.014 + 0.006 * hash(i + m), 0.003, INK, [m * W * 0.5 + W * 0.2, 0.0294, -0.14 + i * 0.0185]).flat(0.01, 0.003, 0x8a2a22, [m * W * 0.5 + W * 0.35, 0.0294, -0.14 + i * 0.0185]);
    }
    return k.done();
  },
  'nik-gas': (s) => {
    const k = new Kit();
    /* the pipe comes down the wall (the wall is at z = 0, the bracket looks to −z), bends out and up to the burner */
    k.stick([0, 0.02, -0.03], [0, 1.4, -0.03], 0.013, 0.013, IRON, 10).stick([0, 0.05, -0.03], [0, 0.05, -0.3], 0.01, 0.01, IRON, 10).stick([0, 0.05, -0.3], [0, 0.17, -0.3], 0.009, 0.008, IRON, 10);
    for (const y of [0.3, 0.9]) k.box(0.06, 0.02, 0.02, IRON, [0, y, -0.012]);
    k.lathe([[0.001, 0], [0.02, 0.004], [0.02, 0.02], [0.001, 0.024]], BRASS, [0, 0.038, -0.03], 0, 16);
    /* the tap: a brass plug with its flat key, along the pipe while the gas runs, across it when shut */
    k.cyl(0.014, 0.014, 0.034, BRASS, [0, 0.05, -0.15], [H, 0, 0], 14).cyl(0.007, 0.007, 0.05, BRASS, [0, 0.05, -0.15], undefined, 10);
    k.box(s ? 0.055 : 0.012, 0.006, s ? 0.012 : 0.055, BRASS, [0, 0.077, -0.15]);
    k.cyl(0.013, 0.009, 0.03, BRASS, [0, 0.18, -0.3], undefined, 12).box(0.012, 0.004, 0.002, 0x1a1816, [0, 0.196, -0.3]);
    if (!s) {
      const fan = new THREE.CircleGeometry(0.055, 14, 0.25, Math.PI - 0.5);
      k.put(fan, 0xffe2a0, [0, 0.2, -0.3], undefined, 1.4).put(fan.clone().scale(0.5, 0.4, 1), 0x7a92c8, [0, 0.199, -0.301], undefined, 0.3);
    }
    return k.done();
  },
  'nik-tea': () => {
    const k = new Kit(), RAG = 0x8a7a64;
    k.lathe([[0.001, 0], [0.036, 0.002], [0.037, 0.13], [0.03, 0.155], [0.013, 0.18], [0.0125, 0.225], [0.016, 0.228], [0.016, 0.238], [0.001, 0.238]], 0x3e4a34, [0, 0, 0], 0, 20);
    k.lathe([[0.04, 0.012], [0.044, 0.04], [0.042, 0.09], [0.043, 0.13], [0.038, 0.142]], RAG, [0, 0, 0], 0, 14).arc(0.042, 0.003, 0x5a4a38, [0, 0.085, 0], [H, 0, 0]);
    k.cyl(0.011, 0.014, 0.025, PAPER, [0, 0.247, 0], undefined, 8);
    /* the heel of rye bread: the crust round, the cut side pale and pitted */
    k.put(new THREE.SphereGeometry(0.075, 16, 10, 0, Math.PI).scale(1, 0.62, 0.8), 0x3a2618, [0.14, 0.046, 0.01], [0, 0.4, 0]).put(new THREE.CircleGeometry(0.073, 18).scale(1, 0.62, 1), 0x6a4a30, [0.14, 0.046, 0.01], [0, 0.4 + Math.PI, 0]);
    for (let i = 0; i < 7; i++) k.ball(0.003 + 0.002 * hash(i), 0x4a3220, [0.1 + 0.08 * hash(i + 3), 0.02 + 0.05 * hash(i + 6), -0.012 + 0.03 * hash(i + 3)]);
    return k.done();
  },
  'nik-peat': () => {
    const k = new Kit();
    k.bevel(0.28, 0.1, 0.13, 0.01, 0x36271b, [0, 0.05, 0]);
    /* fibres of old sedge and moss in the cut faces */
    for (let i = 0; i < 40; i++) {
      const s = i % 2 ? 1 : -1, x = -0.12 + 0.24 * hash(i), y = 0.015 + 0.07 * hash(i + 50);
      k.box(0.02 + 0.03 * hash(i + 9), 0.0022, 0.002, i % 3 ? 0x5a4128 : 0x7a5e3a, [x, y, s * 0.0655], [0, 0, (hash(i + 7) - 0.5) * 0.9]);
    }
    for (let i = 0; i < 16; i++) k.box(0.03, 0.002, 0.003, 0x5a4128, [-0.11 + 0.22 * hash(i + 20), 0.1005, -0.05 + 0.1 * hash(i + 30)], [0, 3 * hash(i + 40), 0]);
    return k.done();
  },
  'nik-scales': () => {
    const k = new Kit();
    k.bevel(0.34, 0.03, 0.16, 0.006, WOOD, [0, 0.015, 0]).lathe([[0.02, 0], [0.012, 0.03], [0.009, 0.3], [0.014, 0.36], [0.004, 0.4]], BRASS, [0, 0.03, 0], 0, 16);
    /* the beam a little down on the goods' side */
    const tilt = 0.09, A = 0.2;
    k.box(2 * A, 0.014, 0.008, BRASS, [0, 0.385, 0], [0, 0, tilt]).box(0.005, 0.05, 0.003, IRON, [0, 0.415, -0.006], [0, 0, tilt]);
    for (const s of [-1, 1]) {
      const y = 0.385 + s * A * Math.sin(tilt), x = s * A;
      for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; k.stick([x, y, 0], [x + Math.cos(a) * 0.075, y - 0.24, Math.sin(a) * 0.075], 0.0015, 0.0015, IRON, 4); }
      k.lathe([[0.001, 0], [0.04, 0.003], [0.075, 0.016], [0.078, 0.02], [0.072, 0.018], [0.001, 0.006]], BRASS, [x, y - 0.256, 0], 0, 24);
      if (s < 0) k.put(new THREE.SphereGeometry(0.05, 14, 8, 0, TAU, 0, H).scale(1, 0.7, 1), 0x9a8a6a, [x, y - 0.245, 0]);
      else for (const [dx, r, h] of [[-0.02, 0.017, 0.032], [0.022, 0.012, 0.024]] as const) k.cyl(r, r, h, IRON, [x + dx, y - 0.25 + h / 2 + 0.004, 0], undefined, 12).ball(r * 0.4, IRON, [x + dx, y - 0.24 + h, 0]);
    }
    for (let i = 0; i < 4; i++) k.cyl(0.02 - i * 0.003, 0.02 - i * 0.003, 0.03 - i * 0.004, IRON, [-0.12 + i * 0.045, 0.045 - i * 0.002, -0.05], undefined, 12);
    return k.done();
  },
  'nik-calico': () => {
    const k = new Kit(), CLOTH = 0xe4dbc4;
    /* the piece folded in laps an arshin long, tied twice; the last lap thrown a little open; the rod with its sixteen vershoks */
    for (let i = 0; i < 9; i++) k.box(0.7 + 0.008 * hash(i), 0.013, 0.42 + 0.01 * hash(i + 5), i % 2 ? CLOTH : 0xd8ceb4, [0.004 * (hash(i + 2) - 0.5), 0.008 + i * 0.0142, 0]);
    k.box(0.7, 0.004, 0.2, CLOTH, [0.03, 0.137, 0.1], [0.05, 0.06, 0]);
    for (const x of [-0.2, 0.2]) k.box(0.008, 0.136, 0.435, 0x9a8a6a, [x, 0.068, 0]);
    k.bevel(0.711, 0.012, 0.024, 0.002, 0xa07c4a, [0, 0.146, -0.1], [0, 0.03, 0]);
    for (let i = 0; i <= 16; i++) k.flat(0.0016, i % 4 ? 0.009 : 0.018, INK, [-0.352 + i * 0.0444, 0.1526, -0.1 - (-0.352 + i * 0.0444) * 0.03], [0, 0.03, 0]);
    return k.done();
  },
};

export const FEEL_NIKOLSKOE: Record<string, Feel> = {
  'nik-token': 'paper', 'nik-clapper': 'wood', 'nik-shuttle': 'wood', 'nik-wagebook': 'paper', 'nik-ledger': 'paper', 'nik-gas': 'metal',
  'nik-notice': 'paper', 'nik-torn': 'paper', 'nik-demands': 'paper', 'nik-boards': 'wood', 'nik-tea': 'glass', 'nik-peat': 'clay', 'nik-scales': 'metal', 'nik-calico': 'cloth',
};
