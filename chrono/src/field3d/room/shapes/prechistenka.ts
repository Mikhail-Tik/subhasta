/* field3d/room/shapes/prechistenka.ts — the things of Ivan Morozov's house turned museum, 1919 (scenes prechistenka-1919 and
   prechistenka-1919-06; S-2). Base at y = 0, front towards −z, metres. Types of their time: none of these papers survives for us to copy.

   pre-key         the key of the fireproof storeroom, a tag on a string.
   pre-receipt     a folder of dealers' papers, a receipt on top; state 1: opened to it.
   pre-decree      a newspaper sheet pasted to a wall, upright, its face to −z.
   pre-kettle      a soldier's mess tin with its lid and a wooden spoon.
   pre-list        a typed list of the halls, pinned upright, its face to −z.
   pre-catalogue   a thin printed catalogue; state 1: open.
   pre-choice      sheets with names of pictures, some ticked, a pencil. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const H = Math.PI / 2, PAPER = 0xe4dac2, NEWS = 0xcdc3a8, INK = 0x2c2824, IRON = 0x3a3c3e;
const hash = (n: number) => { const s = Math.sin(n * 61.7 + 0.9) * 43758.5453; return s - Math.floor(s); };
/** rows of words, lying (y up) or standing (face to −z) */
const words = (k: Kit, stand: boolean, x0: number, x1: number, a0: number, step: number, n: number, off: number, seed: number, h = 0.0018, color = INK) => {
  for (let i = 0; i < n; i++) for (let x = x0, j = 0; x < x1 - 0.003; j++) {
    const w = Math.min(0.005 + 0.014 * hash(seed + i * 13 + j), x1 - x), c = x + w / 2;
    if (stand) k.put(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), color, [-c, a0 - i * step, off]); else k.flat(w, h, color, [c, off, a0 + i * step]);
    x += w + 0.004;
  }
};

export const SHAPES_PRECHISTENKA: Record<string, Shape> = {
  'pre-key': () => {
    const k = new Kit();
    k.cyl(0.0055, 0.005, 0.105, IRON, [0.01, 0.007, 0], [0, 0, H], 12).cyl(0.009, 0.009, 0.008, IRON, [-0.036, 0.009, 0], [0, 0, H], 12).cyl(0.009, 0.009, 0.006, IRON, [0.036, 0.009, 0], [0, 0, H], 12);
    k.ring(0.019, 0.0042, IRON, [-0.062, 0.006, 0], [H, 0, 0]).box(0.02, 0.007, 0.024, IRON, [0.05, 0.007, -0.016]).box(0.005, 0.0075, 0.012, 0x1c1c1c, [0.05, 0.0071, -0.022]);
    k.box(0.045, 0.0012, 0.026, 0xc9b88e, [-0.115, 0.0012, 0.024], [0, 0.5, 0]).stick([-0.078, 0.004, 0.004], [-0.098, 0.002, 0.016], 0.0009, 0.0009, 0xd9d0b8, 5);
    for (let i = 0; i < 3; i++) k.flat(0.008, 0.0018, INK, [-0.124 + i * 0.009, 0.0022, 0.029 - i * 0.005], [0, 0.5, 0]);
    return k.done();
  },
  'pre-receipt': (s) => {
    const k = new Kit(), W = 0.24, D = 0.33;
    k.box(W, 0.004, D, 0x6a7a72, [0, 0.002, 0]).box(W - 0.02, 0.012, D - 0.02, PAPER, [0.004, 0.01, 0]);
    if (!s) { k.box(W, 0.004, D, 0x5e6e66, [0, 0.018, 0]).box(0.11, 0.0008, 0.05, PAPER, [0, 0.0204, -0.06]); words(k, false, -0.045, 0.045, -0.07, 0.014, 2, 0.0212, 3); for (const z of [-0.06, 0.06]) k.box(0.05, 0.001, 0.008, 0xb8a888, [W / 2 + 0.02, 0.012, z], [0, 0.3 * Math.sign(z), 0]); return k.done(); }
    k.box(W, 0.004, D, 0x5e6e66, [-W - 0.004, 0.002, 0]);
    k.box(0.2, 0.001, 0.14, 0xefe6cf, [0.004, 0.017, -0.05], [0, 0.03, 0]); words(k, false, -0.06, 0.06, -0.108, 0.01, 1, 0.0182, 5, 0.006); words(k, false, -0.085, 0.085, -0.085, 0.013, 4, 0.0182, 9);
    k.flat(0.03, 0.007, 0x33406a, [0.06, 0.0184, -0.012]).put(new THREE.RingGeometry(0.013, 0.0155, 24).rotateX(-H), 0x7a4a86, [-0.05, 0.0184, -0.006]);
    return k.done();
  },
  'pre-decree': () => {
    const k = new Kit(), W = 0.5, D = 0.68;
    k.box(W, D, 0.0016, NEWS, [0, D / 2, 0]).box(0.16, 0.05, 0.0016, 0xb9ae92, [0.16, 0.03, -0.0004], [0, 0, 0.08]);
    for (let i = 0; i < 8; i++) k.box(0.034, 0.05, 0.001, INK, [0.19 - i * 0.054, 0.625, -0.0012]);
    k.box(W - 0.04, 0.0016, 0.001, INK, [0, 0.585, -0.0012]);
    for (let c = 0; c < 4; c++) { const x0 = -W / 2 + 0.02 + c * 0.117; words(k, true, x0, x0 + 0.105, 0.57, 0.0095, c === 1 ? 20 : 54, -0.0012, 40 + c * 7, 0.0026, 0x4a443c); }
    k.box(0.2, 0.016, 0.001, INK, [0.075, 0.375, -0.0014]).box(0.16, 0.012, 0.001, INK, [0.075, 0.35, -0.0014]); words(k, true, -0.13, -0.025, 0.33, 0.0095, 30, -0.0012, 91, 0.0026, 0x3a342c);
    return k.done();
  },
  'pre-kettle': () => {
    const k = new Kit(), T = 0x7d8078;
    const oval = (r: number, h: number, y: number, c: number) => k.put(new THREE.CylinderGeometry(r, r, h, 32).scale(1, 1, 0.62), c, [0, y, 0]);
    oval(0.092, 0.13, 0.065, T); oval(0.095, 0.006, 0.13, 0x9a9c94); oval(0.086, 0.004, 0.132, 0x2a2a28);
    k.arc(0.096, 0.0028, 0x5a5c58, [0, 0.12, 0.0], [0.9, 0, 0], Math.PI, 6, 24);
    k.put(new THREE.CylinderGeometry(0.095, 0.092, 0.03, 32).scale(1, 1, 0.62), T, [0.2, 0.015, 0.03]).put(new THREE.CylinderGeometry(0.084, 0.084, 0.003, 32).scale(1, 1, 0.62), 0xb7a27a, [0.2, 0.0292, 0.03]);
    k.stick([0.13, 0.036, -0.02], [0.27, 0.052, 0.07], 0.005, 0.004, 0xa8804e, 8).put(new THREE.SphereGeometry(0.022, 14, 8).scale(1.3, 0.4, 1), 0xa8804e, [0.285, 0.05, 0.08], [0, -0.6, 0]);
    return k.done();
  },
  'pre-list': () => {
    const k = new Kit(), W = 0.22, D = 0.34;
    k.box(W, D, 0.001, PAPER, [0, D / 2, 0]); words(k, true, -0.05, 0.05, 0.31, 0.012, 1, -0.0008, 4, 0.006);
    for (let i = 0; i < 9; i++) { k.box(0.012, 0.005, 0.0008, INK, [0.088, 0.275 - i * 0.026, -0.0008]); words(k, true, -0.07, 0.02 + 0.06 * hash(i + 3), 0.275 - i * 0.026, 0.01, 1, -0.0008, 60 + i * 3, 0.0032); }
    for (const x of [-1, 1]) for (const y of [0.012, D - 0.012]) k.put(new THREE.OctahedronGeometry(0.005, 0), 0x8a8c8c, [x * (W / 2 - 0.012), y, -0.002]);
    return k.done();
  },
  'pre-catalogue': (s) => {
    const k = new Kit(), W = 0.135, D = 0.2;
    if (!s) { k.box(W, 0.007, D, 0xb8a884, [0, 0.0035, 0]).box(W - 0.02, 0.0004, D - 0.02, 0xc7b894, [0, 0.0073, 0]); words(k, false, -0.045, 0.045, -0.06, 0.014, 3, 0.008, 8, 0.005); return k.done(); }
    for (const m of [-1, 1]) { k.box(W, 0.004, D, PAPER, [m * W / 2, 0.004, 0], [0, 0, -m * 0.05]); for (let i = 0; i < 9; i++) { k.flat(0.008, 0.004, INK, [m * W / 2 - 0.052, 0.0095, -0.08 + i * 0.018]); words(k, false, m * W / 2 - 0.042, m * W / 2 + 0.01 + 0.04 * hash(i + m * 5), -0.08 + i * 0.018, 0.01, 1, 0.0095, 20 + i * 5 + m); } }
    return k.done();
  },
  'pre-choice': () => {
    const k = new Kit();
    for (let i = 0; i < 3; i++) k.box(0.21, 0.0008, 0.33, i % 2 ? 0xd9cfb4 : PAPER, [0.006 * i, 0.0006 + i * 0.001, 0.004 * i], [0, 0.06 * (i - 1), 0]);
    for (let i = 0; i < 13; i++) { words(k, false, -0.06, 0.02 + 0.06 * hash(i + 9), -0.13 + i * 0.02, 0.01, 1, 0.0036, 110 + i * 3, 0.003, 0x3a3a40); if ([1, 2, 5, 8, 9].includes(i)) { k.flat(0.008, 0.0016, 0xa03a2c, [-0.078, 0.0037, -0.128 + i * 0.02], [0, -0.8, 0]).flat(0.016, 0.0016, 0xa03a2c, [-0.07, 0.0037, -0.131 + i * 0.02], [0, 0.9, 0]); } }
    k.cyl(0.004, 0.004, 0.15, 0xa03a2c, [0.05, 0.0075, 0.1], [0, 0.6, H], 6);
    return k.done();
  },
};

export const FEEL_PRECHISTENKA: Record<string, Feel> = {
  picture: 'wood', 'pre-key': 'metal', 'pre-receipt': 'paper', 'pre-decree': 'paper', 'pre-kettle': 'metal', 'pre-list': 'paper', 'pre-catalogue': 'paper', 'pre-choice': 'paper',
};
