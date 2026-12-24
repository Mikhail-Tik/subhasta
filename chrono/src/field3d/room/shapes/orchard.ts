/* field3d/room/shapes/orchard.ts — the things of the first night of «The Cherry Orchard», 17 (30) January 1904 (the scene cherry-orchard-1904;
   S-6). Base at y = 0, front towards −z, metres. The gifts are named by those who were there; none was found, their looks are ours.

   vs-telephone  a wall telephone of the 1900s, its receiver on the hook; state 1: the receiver off.
   vs-address    an address in a folder of tooled leather; state 1: open, the text on the right, signatures under it.
   vs-wreath     a wreath of laurel with a piece of old embroidered stuff laid through it, ribbons; it leans back on what stands behind.
   vs-casket     a casket of dark wood with metal bands; state 1: open, cards with portraits in it.
   vs-inkwell    an old inkstand and a silver pen in their opened case.
   vs-chair      the big armchair: the drawing-room's own, a size larger.
   vs-bookcase   Gaev's bookcase, a hundred years old by the play, with glass doors.
   vs-stick      the old servant's stick and his hat on a chair's seat.
   vs-card       a photograph with a line written under it.
   vs-ashtray    an ashtray with a paper cigarette put out, a box of matches. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';
import { laceChairGeometry } from '../orchard';

const H = Math.PI / 2, PAPER = 0xe8dfc8, INK = 0x2a2622, OAK = 0x6e4c30, DARK = 0x3e2a1c, BRASS = 0xb0893f, SILVER = 0xb8bcbc, LEATHER = 0x5a2a24, GREEN = 0x4a5a38;
const hash = (n: number): number => { const s = Math.sin(n * 53.1 + 1.7) * 43758.5453; return s - Math.floor(s); };
const lines = (k: Kit, x0: number, x1: number, z0: number, step: number, n: number, y: number, seed: number): void => {
  for (let i = 0; i < n; i++) for (let x = x0, j = 0; x < x1 - 0.003; j++) { const w = Math.min(0.006 + 0.02 * hash(seed + i * 11 + j), x1 - x); k.flat(w, 0.0024, INK, [x + w / 2, y, z0 + i * step]); x += w + 0.005; if (j > 3 && hash(seed + i * 5 + j) > 0.93) break; }
};

export const SHAPES_ORCHARD: Record<string, Shape> = {
  'vs-telephone': (s) => {
    const k = new Kit();
    k.box(0.24, 0.62, 0.02, OAK, [0, 0.31, 0.01]).box(0.19, 0.24, 0.13, OAK, [0, 0.42, -0.06]).box(0.205, 0.014, 0.145, DARK, [0, 0.547, -0.06]).box(0.205, 0.014, 0.145, DARK, [0, 0.293, -0.06]);
    for (const x of [-0.045, 0.045]) k.put(new THREE.SphereGeometry(0.036, 14, 8, 0, Math.PI * 2, 0, H), BRASS, [x, 0.59, -0.02], [-H, 0, 0]);
    k.ball(0.009, BRASS, [0, 0.59, -0.035]).stick([0.1, 0.42, -0.06], [0.135, 0.42, -0.06], 0.006, 0.006, SILVER).stick([0.135, 0.42, -0.06], [0.135, 0.37, -0.06], 0.006, 0.006, SILVER).cyl(0.009, 0.009, 0.03, DARK, [0.15, 0.37, -0.06], [0, 0, H], 10);
    /* the mouthpiece on its arm, a sloping desk for notes below */
    k.stick([0, 0.4, -0.125], [0, 0.42, -0.2], 0.012, 0.01, BRASS).put(new THREE.LatheGeometry([[0.012, 0], [0.018, 0.02], [0.036, 0.05], [0.034, 0.05], [0.004, 0.02]].map(([r, y]) => new THREE.Vector2(r, y)), 18), INK, [0, 0.42, -0.195], [-H + 0.12, 0, 0]);
    k.box(0.22, 0.014, 0.16, OAK, [0, 0.12, -0.08], [-0.35, 0, 0]).box(0.12, 0.003, 0.09, PAPER, [-0.02, 0.131, -0.08], [-0.35, 0, 0]);
    const ear = (g: Kit): void => { g.cyl(0.014, 0.014, 0.12, INK, [0, 0, 0], undefined, 12).lathe([[0.014, -0.06], [0.026, -0.08], [0.027, -0.09], [0.001, -0.086]], INK, [0, 0, 0], 0, 14).cyl(0.016, 0.016, 0.012, BRASS, [0, 0.06, 0], undefined, 12); };
    k.stick([-0.095, 0.47, -0.06], [-0.135, 0.47, -0.06], 0.005, 0.005, BRASS).arc(0.017, 0.004, BRASS, [-0.15, 0.47, -0.06], [H, 0, 0]);
    if (s) k.group(ear, [-0.13, 0.14, -0.05], [0.2, 0, 0.25]); else k.group(ear, [-0.15, 0.43, -0.06]);
    k.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3((s ? [[-0.12, 0.2, -0.05], [-0.16, 0.12, -0.07], [-0.13, 0.05, -0.05], [-0.07, 0.29, -0.05]] : [[-0.15, 0.49, -0.06], [-0.19, 0.36, -0.07], [-0.15, 0.24, -0.06], [-0.07, 0.29, -0.05]]).map((p) => new THREE.Vector3(...(p as [number, number, number])))), 22, 0.0035, 5), 0x5a4a3a, [0, 0, 0]);
    return k.done();
  },
  'vs-address': (s) => {
    const k = new Kit(), W = 0.27, D = 0.37;
    if (!s) {
      k.box(W, 0.007, D, LEATHER, [0, 0.0035, 0]).box(W - 0.012, 0.009, D - 0.012, PAPER, [0.004, 0.0115, 0]).box(W, 0.007, D, LEATHER, [0, 0.0195, 0]);
      for (const [w, d] of [[W - 0.03, D - 0.03], [W - 0.05, D - 0.05]] as const) for (const m of [-1, 1]) k.flat(w, 0.0025, BRASS, [0, 0.0234, m * d / 2]).flat(0.0025, d, BRASS, [m * w / 2, 0.0234, 0]);
      for (let i = 0; i < 7; i++) k.flat(0.014, 0.03, BRASS, [-0.06 + i * 0.02, 0.0236, -0.02 * Math.cos((i - 3) * 0.4)], [0, (i - 3) * -0.2, 0]);
      return k.done();
    }
    for (const m of [-1, 1]) k.box(W, 0.007, D, LEATHER, [m * (W / 2 + 0.004), 0.0035, 0]).box(W - 0.014, 0.004, D - 0.014, PAPER, [m * (W / 2 + 0.004), 0.009, 0]);
    /* the left leaf is watered silk; the right has the greeting in large letters, the text, and the names in different hands */
    for (let i = 0; i < 9; i++) k.flat(W - 0.05, 0.002, 0xcdbf9c, [-W / 2 - 0.004, 0.0113, -0.14 + i * 0.035 + 0.006 * Math.sin(i * 2)]);
    for (let i = 0; i < 12; i++) k.flat(0.009, 0.012, i ? INK : 0x8a3a30, [0.05 + i * 0.0145, 0.0113, -0.14]);
    lines(k, 0.035, 0.24, -0.11, 0.0125, 11, 0.0113, 3);
    for (let i = 0; i < 14; i++) k.flat(0.035 + 0.04 * hash(i), 0.003, [0x2a2a4a, INK, 0x3a2a22][i % 3]!, [0.07 + (i % 2) * 0.1 + 0.02 * hash(i + 9), 0.0114, 0.045 + Math.floor(i / 2) * 0.018], [0, 0.12 * (hash(i + 4) - 0.3), 0]);
    return k.done();
  },
  'vs-wreath': () => {
    const k = new Kit(), R = 0.29;
    k.group((g) => {
      g.put(new THREE.TorusGeometry(R, 0.03, 7, 36), 0x4a3c28, [0, R + 0.06, 0]);
      for (let i = 0; i < 150; i++) {
        const a = (i / 150) * Math.PI * 2, r = R + 0.075 * (hash(i) - 0.5), up = a < Math.PI ? 1 : -1, t = a + H + up * 0.6 * (hash(i + 5) - 0.2);
        g.put(new THREE.CircleGeometry(0.036, 6).scale(1.25, 0.42, 1), [GREEN, 0x5c6c44, 0x3a4a2e][i % 3]!, [Math.cos(a) * r, R + 0.06 + Math.sin(a) * r, -0.035 - 0.02 * hash(i + 8)], [0.5 * (hash(i + 2) - 0.5), Math.PI + 0.7 * (hash(i + 3) - 0.5), t]);
      }
      /* the old stuff with gold stitching laid through the ring; two ribbons with words in gold */
      g.box(0.3, 0.34, 0.01, 0x7a2a30, [0, R + 0.08, -0.004], [0, 0, 0.12]);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.put(new THREE.TorusGeometry(0.026, 0.0035, 5, 10, 4.6), 0xc9a24e, [0.075 * Math.cos(a), R + 0.08 + 0.09 * Math.sin(a), -0.012], [0, Math.PI, a]); }
      g.put(new THREE.TorusGeometry(0.03, 0.005, 6, 16), 0xc9a24e, [0, R + 0.08, -0.012]);
      for (const m of [-1, 1]) { g.box(0.075, 0.36, 0.003, 0xe6decb, [m * 0.07, 0.23, -0.075], [0.05, 0, m * 0.2]); for (let i = 0; i < 9; i++) g.box(0.012, 0.018, 0.002, 0xa8863e, [m * (0.045 + i * 0.0065), 0.36 - i * 0.032, -0.0785 + 0.0012 * i], [0.05, 0, m * 0.2]); }
      g.put(new THREE.TorusGeometry(0.035, 0.014, 6, 12), 0xe6decb, [-0.03, 0.41, -0.07], [0, 0, 0.4]).put(new THREE.TorusGeometry(0.035, 0.014, 6, 12), 0xe6decb, [0.035, 0.415, -0.07], [0, 0, -0.4]);
    }, [0, 0, 0], [0.22, 0, 0]);
    return k.done();
  },
  'vs-casket': (s) => {
    const k = new Kit(), W = 0.34, D = 0.23, B = 0x4a2e1e;
    k.box(W, 0.012, D, B, [0, 0.006, 0]);
    for (const m of [-1, 1]) k.box(W, 0.12, 0.012, B, [0, 0.066, m * (D / 2 - 0.006)]).box(0.012, 0.12, D, B, [m * (W / 2 - 0.006), 0.066, 0]);
    for (const x of [-0.11, 0, 0.11]) k.box(0.018, 0.122, D + 0.006, SILVER, [x, 0.066, 0]);
    const lid = (g: Kit): void => { g.put(new THREE.CylinderGeometry(D / 2, D / 2, W, 20, 1, false, 0, Math.PI).rotateZ(H).scale(1, 0.55, 1), B, [0, 0, -D / 2]); for (const x of [-0.11, 0, 0.11]) g.put(new THREE.CylinderGeometry(D / 2 + 0.003, D / 2 + 0.003, 0.018, 20, 1, false, 0, Math.PI).rotateZ(H).scale(1, 0.56, 1), SILVER, [x, 0, -D / 2]); g.box(0.03, 0.03, 0.006, SILVER, [0, -0.005, -D - 0.002]); };
    if (!s) { k.box(W - 0.02, 0.1, D - 0.02, 0x3a2a24, [0, 0.062, 0]); k.group(lid, [0, 0.126, D / 2]); return k.done(); }
    k.group(lid, [0, 0.126, D / 2], [1.75, 0, 0]);
    k.box(W - 0.024, 0.006, D - 0.024, 0x6a2a2e, [0, 0.016, 0]);
    /* the company's portraits on cards, standing one behind another */
    for (let i = 0; i < 9; i++) {
      const z = -0.075 + i * 0.018, t = 0.12 + 0.04 * hash(i), x = 0.02 * (hash(i + 3) - 0.5);
      k.group((g) => { g.box(0.1, 0.135, 0.0025, PAPER, [0, 0.067, 0]).box(0.082, 0.1, 0.001, 0x8a7a62, [0, 0.078, -0.002]).put(new THREE.CircleGeometry(0.016, 12), 0xd8c8aa, [0, 0.095, -0.0032], [0, Math.PI, 0]).box(0.05, 0.034, 0.001, i % 2 ? 0x2e2a28 : 0x5a4c40, [0, 0.052, -0.0028]).put(new THREE.CircleGeometry(0.0165, 12, 0, Math.PI), 0x3a2c22, [0, 0.0985, -0.0035], [0, Math.PI, 0]); }, [x, 0.02, z], [t, 0, 0]);
    }
    return k.done();
  },
  'vs-inkwell': () => {
    const k = new Kit();
    k.box(0.3, 0.03, 0.2, 0x3a2a3a, [0, 0.015, 0]).box(0.28, 0.004, 0.18, 0xcfc4b0, [0, 0.031, 0]).box(0.3, 0.19, 0.024, 0x3a2a3a, [0, 0.12, 0.11], [0.25, 0, 0]).box(0.28, 0.17, 0.004, 0xcfc4b0, [0, 0.122, 0.097], [0.25, 0, 0]);
    /* an inkstand of old bronze: a tray, two pots with lids, a little bell between */
    k.box(0.18, 0.012, 0.09, 0x7a6238, [-0.04, 0.039, 0.03]);
    for (const x of [-0.09, 0.01]) k.lathe([[0.001, 0], [0.026, 0.002], [0.03, 0.02], [0.022, 0.04], [0.024, 0.044], [0.001, 0.046]], 0x8a6e3e, [x, 0.045, 0.03], 0, 18).ball(0.006, 0x8a6e3e, [x, 0.096, 0.03]);
    k.lathe([[0.018, 0], [0.012, 0.018], [0.004, 0.028], [0.003, 0.05], [0.001, 0.052]], 0x94763f, [-0.04, 0.045, 0.03], 0, 14);
    /* the silver pen, in its groove */
    k.stick([-0.1, 0.042, -0.05], [0.09, 0.042, -0.05], 0.0045, 0.0035, SILVER, 10).stick([0.09, 0.042, -0.05], [0.115, 0.039, -0.05], 0.0035, 0.0008, BRASS, 8);
    for (let i = 0; i < 5; i++) k.put(new THREE.TorusGeometry(0.0052, 0.0012, 5, 10), SILVER, [-0.09 + i * 0.03, 0.042, -0.05], [0, H, 0]);
    return k.done();
  },
  'vs-chair': () => { const g = laceChairGeometry(); g.scale(1.16, 1.14, 1.12); g.computeBoundingSphere(); return g; },
  'vs-bookcase': () => {
    const k = new Kit(), W = 1.5, D = 0.46, T = 2.3, WOOD = 0x5a3a24;
    k.box(W, 0.12, D, DARK, [0, 0.06, 0]).box(W, 0.72, D, WOOD, [0, 0.48, 0]).box(W + 0.06, 0.05, D + 0.06, DARK, [0, 0.865, 0]).box(W, 0.02, D, WOOD, [0, T - 0.15, 0]).box(W, T - 1.0, 0.03, DARK, [0, (T + 0.75) / 2, D / 2 - 0.015]);
    for (const s of [-1, 0, 1]) k.box(0.06, T - 1.0, s ? D : 0.05, WOOD, [s * (W / 2 - 0.03), (T + 0.75) / 2, s ? 0 : -D / 2 + 0.03]);
    k.box(W + 0.1, 0.06, D + 0.1, DARK, [0, T - 0.1, 0]).box(W + 0.16, 0.05, D + 0.14, WOOD, [0, T - 0.05, 0]).put(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24, 1, false, H, Math.PI).rotateX(H).scale(1, 0.42, 1), WOOD, [0, T - 0.03, -D / 2 + 0.02]);
    for (const x of [-0.37, 0.37]) { for (const m of [-1, 1]) k.box(0.045, 1.2, 0.03, WOOD, [x + m * 0.31, 1.5, -D / 2 + 0.01]); for (const y of [0.92, 2.08]) k.box(0.66, 0.045, 0.03, WOOD, [x, y, -D / 2 + 0.01]); k.box(0.02, 1.15, 0.02, WOOD, [x, 1.5, -D / 2 + 0.01]).box(0.5, 0.5, 0.02, DARK, [x, 0.48, -D / 2 - 0.005]).box(0.42, 0.42, 0.02, WOOD, [x, 0.48, -D / 2 - 0.012]).ball(0.014, BRASS, [x - Math.sign(x) * 0.27, 1.45, -D / 2 - 0.02]); }
    /* three shelves of old bindings, some leaning, a gap here and there */
    for (let r = 0; r < 3; r++) { const y = 0.93 + r * 0.39; k.box(W - 0.1, 0.02, D - 0.08, WOOD, [0, y - 0.012, 0.01]); for (let x = -0.68, i = 0; x < 0.66; i++) { const w = 0.03 + 0.03 * hash(i + r * 31), h = 0.22 + 0.1 * hash(i + r * 17); if (hash(i + r * 7) > 0.08) k.box(w - 0.003, h, 0.2, [0x6a3a2a, 0x3e4a3a, 0x7a6038, 0x4a3a4a, 0x8a7a5a, 0x33302c][Math.floor(6 * hash(i * 3 + r))]!, [x + w / 2, y + h / 2, 0.0]).box(w - 0.004, 0.006, 0.002, 0xb89a50, [x + w / 2, y + h * 0.8, -0.101]); x += w; } }
    return k.done();
  },
  'vs-stick': () => {
    const k = new Kit();
    k.stick([0.02, 0.012, -0.44], [-0.05, 0.02, 0.4], 0.011, 0.014, 0x4a3220, 10).put(new THREE.TorusGeometry(0.045, 0.014, 7, 14, Math.PI), 0x4a3220, [-0.095, 0.02, 0.4], [H, 0, 0]).cyl(0.013, 0.013, 0.03, BRASS, [0.021, 0.012, -0.43], [H, 0.08, 0], 10);
    /* a top hat of an old servant beside it, its brim down */
    k.lathe([[0.15, 0.004], [0.152, 0.012], [0.098, 0.014], [0.094, 0.07], [0.1, 0.15], [0.092, 0.158], [0.001, 0.158]], 0x24221f, [0.2, 0, -0.05], 0, 26).cyl(0.0985, 0.0965, 0.026, 0x3a352e, [0.2, 0.032, -0.05], undefined, 26);
    return k.done();
  },
  'vs-card': () => {
    const k = new Kit();
    k.box(0.11, 0.002, 0.165, 0xd8ccb0, [0, 0.001, 0]).flat(0.09, 0.115, 0x6a5a48, [0, 0.0024, -0.015]);
    /* a head and shoulders: a dark blouse, long hair thrown back, a moustache; a line of ink below */
    k.put(new THREE.CircleGeometry(0.028, 16).rotateX(-H).scale(1.25, 1, 1), 0x2a2622, [0, 0.0027, 0.03]).put(new THREE.CircleGeometry(0.0155, 16).rotateX(-H).scale(0.86, 1, 1.15), 0xcdb898, [0, 0.0029, -0.02]).put(new THREE.CircleGeometry(0.0165, 16, 0, Math.PI).rotateX(-H).scale(0.95, 1, 1.05), 0x3a2c20, [0, 0.0031, -0.024]).flat(0.012, 0.004, 0x3a2c20, [0, 0.0032, -0.0125]);
    lines(k, -0.045, 0.045, 0.055, 0.008, 3, 0.0024, 21);
    return k.done();
  },
  'vs-ashtray': () => {
    const k = new Kit();
    k.lathe([[0.001, 0.004], [0.045, 0.002], [0.06, 0.018], [0.063, 0.02], [0.05, 0.008], [0.001, 0.007]], 0x8a9a94, [0, 0, 0], 0, 24);
    k.stick([-0.02, 0.012, 0.01], [0.04, 0.022, -0.02], 0.0042, 0.0042, 0xe8e0cc, 8).stick([-0.028, 0.0105, 0.014], [-0.02, 0.012, 0.01], 0.004, 0.0042, 0x5a5650, 8);
    for (let i = 0; i < 8; i++) k.ball(0.003 + 0.002 * hash(i), 0x8c8880, [-0.02 + 0.03 * (hash(i + 2) - 0.5), 0.009, 0.01 + 0.03 * (hash(i + 5) - 0.5)], 0.6);
    k.box(0.058, 0.014, 0.036, 0xc9a058, [0.1, 0.007, 0.02], [0, 0.4, 0]).box(0.044, 0.0006, 0.024, 0x8a3a30, [0.1, 0.0143, 0.02], [0, 0.4, 0]).stick([0.07, 0.002, -0.03], [0.115, 0.002, -0.04], 0.0012, 0.0012, 0xd8c090, 5);
    return k.done();
  },
};
export const FEEL_ORCHARD: Record<string, Feel> = {
  'vs-telephone': 'wood', 'vs-address': 'paper', 'vs-wreath': 'cloth', 'vs-casket': 'wood', 'vs-inkwell': 'metal', 'vs-chair': 'cloth', 'vs-bookcase': 'wood', 'vs-stick': 'wood',
  'vs-card': 'paper', 'vs-ashtray': 'glass',
};
