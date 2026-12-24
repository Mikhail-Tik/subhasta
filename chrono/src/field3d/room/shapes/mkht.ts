/* field3d/room/shapes/mkht.ts — the things of the Art Theatre being fitted out, autumn 1902 (the scene mkht-1902; S-2). Base at
   y = 0, front towards −z, metres. Types of their time, not preserved things: none of them was found.

   mkht-tape         a steel tape in a leather case, its end drawn out («с рулеткой в руках», Gorky).
   mkht-lacquers     jars of coloured lacquer, a brush, a bulb on its stand; the state is the colour the bulb was dipped in.
   mkht-keyboard     the board of levers for the lights («electrical keyboard», Stanislavsky); state 1: the hall's lever down.
   mkht-lever        the control of the turning floor on its iron post; state 1: thrown over.
   mkht-model        a carpenter's model of the stage with its disc; state 1: the disc turned.
   mkht-gull         the gull cut out of cloth, on its paper pattern, a needle in it.
   mkht-playbill     a sheet pinned to the wall, upright, its face to −z.
   mkht-script       the play in the prompter's copy; state 1: open at a page struck through in blue pencil.
   mkht-plan         a drawing of the stage on tracing cloth, a disc in it, held flat by a set square.
   mkht-note         a page of a notebook with a pencilled line. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const H = Math.PI / 2;
const PAPER = 0xe6dcc4, INK = 0x2a2622, OAK = 0x7a5a38, DARK = 0x4a3422, IRON = 0x2e3030, STEEL = 0x8c9090, BRASS = 0xb0893f, LEATHER = 0x5a3626;
const hash = (n: number) => { const s = Math.sin(n * 53.1 + 1.7) * 43758.5453; return s - Math.floor(s); };
const lines = (k: Kit, x0: number, x1: number, z0: number, step: number, n: number, y: number, seed: number, color = INK, h = 0.002) => {
  for (let i = 0; i < n; i++) for (let x = x0, j = 0; x < x1 - 0.003; j++) {
    const w = Math.min(0.005 + 0.016 * hash(seed + i * 11 + j), x1 - x);
    k.flat(w, h, color, [x + w / 2, y, z0 + i * step]);
    x += w + 0.004;
    if (j > 4 && hash(seed + i * 5 + j) > 0.92) break;
  }
};
/** the tones the bulb is dipped in: clear, dawn, storm, candle */
const TONES = [0xf4ecd8, 0xe8866a, 0x5a78d8, 0xf0a03a];

export const SHAPES_MKHT: Record<string, Shape> = {
  'mkht-tape': () => {
    const k = new Kit();
    k.cyl(0.042, 0.042, 0.022, LEATHER, [0, 0.011, 0], undefined, 28).cyl(0.036, 0.036, 0.0235, 0x6e4632, [0, 0.0118, 0], undefined, 28).cyl(0.012, 0.012, 0.026, BRASS, [0, 0.013, 0], undefined, 16);
    k.box(0.004, 0.003, 0.03, BRASS, [0, 0.0275, 0.008]).ball(0.004, BRASS, [0, 0.029, 0.022]);
    k.box(0.16, 0.013, 0.0012, 0xd9d2ba, [0.11, 0.009, 0.0415]).box(0.003, 0.016, 0.008, BRASS, [0.191, 0.009, 0.0415]);
    for (let i = 0; i < 14; i++) k.box(0.0008, i % 5 ? 0.005 : 0.011, 0.0016, INK, [0.045 + i * 0.0105, 0.009, 0.0418]);
    return k.done();
  },
  'mkht-lacquers': (s) => {
    const k = new Kit(), bulb = TONES[s] ?? TONES[0]!;
    k.box(0.5, 0.004, 0.24, 0xcfc4a4, [0, 0.002, 0]).flat(0.09, 0.05, 0xb05a48, [-0.12, 0.0045, -0.08], [0, 0.4, 0]).flat(0.06, 0.05, 0x4a5a9a, [0.02, 0.0045, -0.085], [0, 1.1, 0]);
    [0xa83a2c, 0x2e4aa0, 0xc8902a, 0x4a7a4a].forEach((c, i) => {
      const x = -0.2 + i * 0.075, z = 0.05 + (i % 2) * 0.02;
      k.lathe([[0.001, 0], [0.028, 0.002], [0.029, 0.05], [0.024, 0.06], [0.024, 0.07]], 0xb8c4bc, [x, 0.004, z], 0, 16).cyl(0.0255, 0.0255, 0.04, c, [x, 0.026, z], undefined, 16).cyl(0.0262, 0.0262, 0.008, i === 1 ? c : 0x9a8a6a, [x, i === 1 ? 0.045 : 0.078, z], undefined, 14);
    });
    k.stick([-0.13, 0.05, 0.05], [-0.19, 0.17, 0.0], 0.0035, 0.003, OAK, 6);
    /* the bulb of a carbon lamp on its porcelain socket, wet with lacquer */
    k.cyl(0.05, 0.045, 0.02, DARK, [0.15, 0.014, 0.0], undefined, 20).cyl(0.022, 0.02, 0.035, 0xe8e4d8, [0.15, 0.041, 0], undefined, 16).cyl(0.015, 0.015, 0.02, BRASS, [0.15, 0.066, 0], undefined, 14);
    k.lathe([[0.013, 0], [0.02, 0.02], [0.036, 0.055], [0.036, 0.085], [0.02, 0.112], [0.004, 0.122], [0.001, 0.126]], bulb, [0.15, 0.074, 0], 0, 22);
    return k.done();
  },
  'mkht-keyboard': (s) => {
    const k = new Kit(), W = 1.7;
    /* a desk of dark wood with a sloping slab of slate, two banks of levers with ivory grips, lamps and dials over them */
    k.box(W, 0.78, 0.5, DARK, [0, 0.39, 0]).box(W + 0.06, 0.05, 0.56, OAK, [0, 0.8, 0]);
    k.box(W - 0.06, 0.03, 0.44, 0x34383a, [0, 0.92, 0.02], [-0.38, 0, 0]).box(W, 0.24, 0.05, DARK, [0, 0.94, 0.25]).box(W - 0.1, 0.42, 0.04, 0x3a3e40, [0, 1.26, 0.25]);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) {
      const x = -0.74 + i * 0.098, z = -0.1 + r * 0.2, y = 0.888 + r * 0.075, hall = r === 1 && i > 11;
      k.box(0.012, 0.004, 0.13, BRASS, [x, y + 0.02, z], [-0.38, 0, 0]);
      const down = hall ? s : hash(i + r * 17) > 0.55 ? 1 : 0, dz = down ? 0.04 : -0.04;
      k.stick([x, y + 0.01, z + dz * 0.4], [x, y + 0.09 + dz * 0.3, z + dz], 0.004, 0.004, STEEL, 6).put(new THREE.OctahedronGeometry(0.013, 1), hall ? 0xb03a2a : 0xe9e1cc, [x, y + 0.095 + dz * 0.3, z + dz]);
    }
    for (let i = 0; i < 4; i++) k.cyl(0.075, 0.075, 0.02, BRASS, [-0.6 + i * 0.4, 1.32, 0.225], [H, 0, 0], 24).cyl(0.065, 0.065, 0.022, PAPER, [-0.6 + i * 0.4, 1.32, 0.223], [H, 0, 0], 24).box(0.003, 0.05, 0.002, INK, [-0.6 + i * 0.4 + 0.012, 1.33, 0.21], [0, 0, -0.5 + 0.3 * i]);
    for (let i = 0; i < 8; i++) k.box(0.05, 0.022, 0.003, PAPER, [-0.7 + i * 0.2, 1.13, 0.224]);
    return k.done();
  },
  'mkht-lever': (s) => {
    const k = new Kit();
    k.box(0.36, 0.03, 0.3, IRON, [0, 0.015, 0]).box(0.2, 0.84, 0.16, 0x3e4644, [0, 0.45, 0]).box(0.26, 0.04, 0.22, IRON, [0, 0.88, 0]);
    k.arc(0.12, 0.012, BRASS, [0, 0.9, 0], [0, H, 0], Math.PI, 6, 18);
    const a = s ? 0.7 : -0.7;
    k.stick([0, 0.9, 0], [0, 0.9 + 0.34 * Math.cos(a), 0.34 * Math.sin(a)], 0.012, 0.009, STEEL, 10).stick([0, 0.9 + 0.28 * Math.cos(a), 0.28 * Math.sin(a)], [0, 0.9 + 0.4 * Math.cos(a), 0.4 * Math.sin(a)], 0.017, 0.017, DARK, 10);
    k.box(0.12, 0.05, 0.003, PAPER, [0, 0.7, -0.082]).box(0.07, 0.006, 0.004, INK, [0, 0.705, -0.083]);
    return k.done();
  },
  'mkht-model': (s) => {
    const k = new Kit();
    k.box(0.62, 0.02, 0.5, OAK, [0, 0.01, 0]).box(0.62, 0.3, 0.014, 0x9a8a68, [0, 0.17, 0.243]).box(0.014, 0.3, 0.5, 0x9a8a68, [-0.303, 0.17, 0]).box(0.014, 0.3, 0.5, 0x9a8a68, [0.303, 0.17, 0]);
    k.cyl(0.205, 0.205, 0.012, 0xc8b48a, [0, 0.026, 0.02], undefined, 40).cyl(0.012, 0.012, 0.02, BRASS, [0, 0.036, 0.02], undefined, 12);
    k.group((g) => {
      /* one half a room: papered walls, a sofa, a table; the other a yard: a log wall, a gate */
      g.box(0.34, 0.12, 0.006, 0xa84f3e, [0, 0.092, -0.006]).box(0.34, 0.12, 0.006, 0x6e5236, [0, 0.092, 0.006]);
      g.box(0.09, 0.03, 0.035, 0x26221e, [-0.05, 0.047, -0.035]).box(0.05, 0.028, 0.035, OAK, [0.08, 0.046, -0.075]).box(0.08, 0.075, 0.008, 0x3a2c1e, [0.07, 0.07, 0.012]);
      for (let i = 0; i < 5; i++) g.cyl(0.004, 0.004, 0.33, 0x7e6040, [0, 0.045 + i * 0.022, 0.012], [0, 0, H], 6);
    }, [0, 0, 0.02], [0, s ? Math.PI : 0, 0]);
    k.box(0.2, 0.002, 0.13, PAPER, [0.17, 0.021, -0.17], [0, 0.2, 0]);
    return k.done();
  },
  'mkht-gull': () => {
    const k = new Kit(), W = 0xf0ebdc;
    k.box(0.74, 0.003, 0.42, 0xd6c8a2, [0, 0.0015, 0]);
    for (const [w, d, x, z, t] of [[0.3, 0.045, -0.02, 0.03, 0.12], [0.34, 0.035, 0.12, -0.07, 0.55], [0.3, 0.032, -0.18, -0.07, -0.5], [0.12, 0.03, 0.17, 0.02, -0.3], [0.05, 0.03, -0.18, 0.045, 0.1]] as const)
      k.put(new THREE.CylinderGeometry(w / 2, w / 2, 0.006, 20).scale(1, 1, d / w), W, [x, 0.007, z], [0, t, 0]);
    for (let i = 0; i < 26; i++) k.flat(0.008, 0.0012, 0x8a7a5a, [-0.17 + i * 0.013, 0.0112, 0.03 + 0.012 * Math.sin(i)], [0, 0.12, 0]);
    k.stick([0.02, 0.012, 0.03], [0.06, 0.03, 0.045], 0.0008, 0.0005, STEEL, 5).stick([0.06, 0.03, 0.045], [0.2, 0.004, 0.16], 0.0006, 0.0006, W, 4);
    k.cyl(0.014, 0.014, 0.03, OAK, [0.29, 0.018, 0.14], [0, 0, H], 12).cyl(0.011, 0.011, 0.022, W, [0.29, 0.018, 0.14], [0, 0, H], 12);
    return k.done();
  },
  'mkht-playbill': () => {
    const k = new Kit(), W = 0.52, D = 0.78;
    k.box(W, D, 0.002, 0xe9e2cc, [0, D / 2, 0]);
    const bar = (y: number, w: number, h: number, n: number) => { for (let i = 0; i < n; i++) if (hash(y * 90 + i) > 0.1) k.box((w / n) * 0.72, h, 0.002, INK, [-w / 2 + (i + 0.5) * (w / n), y, -0.0018]); };
    bar(0.71, 0.4, 0.022, 22); bar(0.655, 0.3, 0.03, 14); bar(0.55, 0.42, 0.085, 6); bar(0.47, 0.3, 0.014, 24);
    for (let i = 0; i < 9; i++) { bar(0.41 - i * 0.03, 0.17, 0.009, 13); k.box(0.17, 0.009, 0.002, 0x4a443c, [0.135, 0.41 - i * 0.03, -0.0018]); }
    bar(0.1, 0.34, 0.012, 24); bar(0.06, 0.26, 0.012, 20);
    k.put(new THREE.RingGeometry(0.02, 0.024, 18).rotateY(Math.PI), 0x6a7a5a, [0, 0.745, -0.003]);
    for (const x of [-1, 1]) for (const y of [0.012, D - 0.012]) k.put(new THREE.OctahedronGeometry(0.006, 0), STEEL, [x * (W / 2 - 0.014), y, -0.003]);
    return k.done();
  },
  'mkht-script': (s) => {
    const k = new Kit(), W = 0.21, D = 0.3, BLUE = 0x2e4fa8;
    if (!s) {
      k.box(W, 0.016, D, PAPER, [0, 0.008, 0]).box(W, 0.0016, D, 0xb8b09a, [0, 0.0168, 0]).flat(0.13, 0.016, INK, [0, 0.0178, -0.07]);
      lines(k, -0.05, 0.05, -0.04, 0.016, 2, 0.0178, 7);
      for (const z of [-0.1, 0, 0.1]) k.box(0.003, 0.018, 0.012, 0x8a3a30, [-W / 2 + 0.008, 0.009, z]);
      return k.done();
    }
    for (const m of [-1, 1]) { k.box(W, 0.009, D, PAPER, [m * W / 2, 0.0045, 0], [0, 0, -m * 0.02]); lines(k, m * W / 2 - 0.08, m * W / 2 + 0.075, -0.12, 0.0125, 19, 0.0112, m + 30); }
    /* the censor's pencil: one name struck out and another written over it, a passage crossed twice */
    k.flat(0.05, 0.004, BLUE, [0.1, 0.0116, -0.0445], [0, 0.06, 0]).flat(0.05, 0.003, BLUE, [0.1, 0.0116, -0.0475], [0, -0.05, 0]);
    for (let i = 0; i < 5; i++) k.flat(0.006, 0.0022, BLUE, [0.083 + i * 0.0088, 0.0116, -0.0545], [0, 0.6 * (i % 2 ? 1 : -1), 0]);
    k.flat(0.15, 0.003, BLUE, [-0.105, 0.0116, 0.03], [0, 0.42, 0]).flat(0.15, 0.003, BLUE, [-0.105, 0.0116, 0.03], [0, -0.42, 0]);
    k.cyl(0.004, 0.004, 0.16, BLUE, [0.03, 0.016, 0.1], [0, 0.5, H], 6).put(new THREE.ConeGeometry(0.004, 0.014, 6).rotateZ(H), 0xd8b98a, [-0.046, 0.016, 0.143], [0, 0.5, 0]);
    return k.done();
  },
  'mkht-plan': () => {
    const k = new Kit(), W = 0.72, D = 0.5, B = 0x33506e;
    k.box(W, 0.002, D, 0xdde2da, [0, 0.001, 0]).cyl(0.02, 0.02, D, 0xdde2da, [-W / 2 + 0.006, 0.02, 0], [H, 0, 0], 14);
    const seg = (x0: number, z0: number, x1: number, z1: number, w = 0.0022) => k.flat(Math.hypot(x1 - x0, z1 - z0), w, B, [(x0 + x1) / 2, 0.0026, (z0 + z1) / 2], [0, -Math.atan2(z1 - z0, x1 - x0), 0]);
    seg(-0.24, -0.2, 0.3, -0.2, 0.005); seg(-0.24, -0.2, -0.24, 0.12, 0.005); seg(0.3, -0.2, 0.3, 0.12, 0.005); seg(-0.24, 0.12, -0.12, 0.12, 0.005); seg(0.18, 0.12, 0.3, 0.12, 0.005);
    k.put(new THREE.RingGeometry(0.135, 0.139, 40).rotateX(-H), B, [0.03, 0.0026, -0.045]).put(new THREE.RingGeometry(0.004, 0.007, 12).rotateX(-H), B, [0.03, 0.0026, -0.045]);
    seg(-0.105, -0.045, 0.165, -0.045); seg(0.03, -0.18, 0.03, 0.09, 0.001); seg(-0.24, 0.17, 0.3, 0.17, 0.001);
    for (let i = 0; i < 9; i++) seg(-0.24 + i * 0.0675, 0.162, -0.24 + i * 0.0675, 0.178, 0.0012);
    lines(k, 0.12, 0.28, 0.2, 0.012, 2, 0.0026, 71, B);
    /* a set square and a pencil lying on it */
    k.put(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.16, 0), new THREE.Vector2(0, 0.1)]), { depth: 0.003, bevelEnabled: false }).rotateX(-H), 0xb98a4a, [-0.2, 0.003, 0.21]);
    k.cyl(0.0038, 0.0038, 0.15, 0x7a2a22, [0.2, 0.007, 0.06], [0, 0.7, H], 6);
    return k.done();
  },
  'mkht-note': () => {
    const k = new Kit();
    k.box(0.09, 0.0008, 0.14, PAPER, [0, 0.0005, 0]);
    for (let i = 0; i < 9; i++) k.flat(0.086, 0.0005, 0xa8b4bc, [0, 0.0012, -0.05 + i * 0.013]);
    lines(k, -0.036, 0.03, -0.045, 0.026, 3, 0.0016, 12, 0x4a4a4e, 0.0032);
    k.cyl(0.0035, 0.0035, 0.1, 0x3a4a3a, [0.062, 0.0042, 0.01], [0, 1.2, H], 6);
    return k.done();
  },
};

export const FEEL_MKHT: Record<string, Feel> = {
  'mkht-tape': 'metal', 'mkht-lacquers': 'glass', 'mkht-keyboard': 'metal', 'mkht-lever': 'metal', 'mkht-model': 'wood', 'mkht-gull': 'cloth',
  'mkht-playbill': 'paper', 'mkht-script': 'paper', 'mkht-plan': 'paper', 'mkht-note': 'paper',
};

