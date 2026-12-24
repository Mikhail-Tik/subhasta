/* field3d/room/trades.ts — H-13: a trader's stall of its own age and trade. One striped awning with apples served Rome, Novgorod and
   the Sukharevka alike; now a scene says what is sold and under what roof (Scatter.stall), and what lies on the counter is made here:
   fish and salt, crocks, furs, thread and kerchiefs, loaves, gingerbread and kvas, old books, things of people who sell their own. Which goods stood
   on which counter is the scene's guess or its source's word (its note says which); the shapes are plain ones of their time.
   The counter's front is −z, its top 0.94 m above the ground; one geometry a trade and roof, one draw. */

import * as THREE from 'three';
import { Kit } from './props';
import type { Goods, StallRoof, TentCut } from '../../types/sandbox';

const TAU = Math.PI * 2, H = Math.PI / 2, TOP = 0.945;
type V3 = [number, number, number];
const h01 = (n: number) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const shade = (c: number, k: number) => new THREE.Color(c).multiplyScalar(k).getHex();
const vary = (c: number, i: number, by = 0.16) => shade(c, 1 - by / 2 + by * h01(i));
const WOOD = 0x7c6245, POLE = 0x6a5238, LINEN = 0xcfc4a8, WICKER = 0x9c7c4c, CLAY = 0xa06a48, IRON = 0x34332f, COPPER = 0xa8643a, BRASS = 0xb0893f;

/* ———— the counter and the roof ———— */
function counter(k: Kit, roof: StallRoof): void {
  if (roof === 'planks') {
    /* a booth of boards: its front of upright planks, each with its own tone and foot */
    for (let i = 0; i < 9; i++) k.box(0.225, 0.88 - 0.02 * h01(i), 0.03, vary(WOOD, i, 0.3), [-0.92 + i * 0.23, 0.45, -0.44]);
    for (const x of [-1.0, 1.0]) for (let i = 0; i < 4; i++) k.box(0.03, 0.88, 0.215, vary(WOOD, i + x * 7, 0.3), [x, 0.45, -0.33 + i * 0.22]);
  } else {
    /* a table on trestles: two pairs of splayed legs and their stretchers */
    for (const x of [-0.78, 0.78]) {
      for (const [z, s] of [[-0.3, -1], [0.3, 1]] as const) for (const d of [-0.12, 0.12]) k.stick([x + d * 1.7, 0, z + s * 0.1], [x + d * 0.3, 0.89, z - s * 0.06], 0.028, 0.026, vary(POLE, x * 9 + z + d, 0.2), 7);
      k.stick([x, 0.4, -0.36], [x, 0.4, 0.36], 0.02, 0.02, POLE, 6);
    }
  }
  for (let i = 0; i < 4; i++) k.bevel(2.1, 0.045, 0.248, 0.008, vary(0x86694a, i + 20, 0.24), [0.012 * (h01(i) - 0.5), 0.92, -0.375 + i * 0.25]);
}

function cover(k: Kit, roof: StallRoof): void {
  if (roof === 'open') return;
  for (const [x, z, h] of [[-1, -0.52, 2.08], [1, -0.52, 2.08], [-1, 0.52, 2.46], [1, 0.52, 2.46]] as const) k.stick([x, 0, z], [x + 0.01, h, z], 0.045, 0.036, vary(POLE, x + z * 3, 0.2), 8);
  if (roof === 'planks') {
    /* a lean-to of boards laid down the slope, two rows overlapping, a pole under each edge */
    for (const [z, y] of [[-0.52, 2.07], [0.52, 2.45]] as const) k.stick([-1.14, y, z], [1.14, y, z], 0.035, 0.032, POLE, 7);
    for (let i = 0; i < 11; i++) k.box(0.212, 0.024, 1.52 + 0.08 * h01(i), vary(0x6f5b45, i, 0.36), [-1.1 + i * 0.22, 2.31 + (i % 2) * 0.022, -0.02], [-0.35, 0, 0]);
    return;
  }
  /* a sheet of undyed cloth tied to the four poles: it sags in the middle and hangs in a soft fold in front */
  const g = new THREE.PlaneGeometry(2.24, 1.86, 22, 18), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 1.12, v = p.getY(i) / 0.93, front = Math.max(0, -v - 0.72) / 0.28;
    const z = v < -0.72 ? -0.55 - 0.06 * front : -0.55 + ((v + 0.72) / 1.72) * 1.16, y = v < -0.72 ? 2.08 - 0.24 * front : 2.08 + ((v + 0.72) / 1.72) * 0.4;
    const mid = (1 - u * u) * (1 - (v * 0.9) ** 2);
    p.setXYZ(i, u * 1.1, y - 0.085 * mid * (1 - front) + 0.012 * Math.sin(u * 9 + v * 4) * (0.4 + front) - 0.03 * front * Math.sin(u * 14), z + 0.03 * front * Math.sin(u * 11));
  }
  g.computeVertexNormals();
  k.put(g, LINEN, [0, 0, 0]);
  for (const [x, z] of [[0.42, 0.1], [-0.55, 0.25]] as const) k.box(0.26, 0.004, 0.2, 0xb3a588, [x, 2.255 + z * 0.33, z], [-0.33, 0.1, 0]); // a patch or two
}

/* ———— what things are kept in ———— */
function basket(k: Kit, x: number, z: number, r = 0.2, h = 0.15, c = WICKER): number {
  k.lathe([[0, 0], [r * 0.78, 0], [r * 0.92, h * 0.45], [r, h]], c, [x, TOP, z], 0, 16);
  for (let i = 0; i < 3; i++) k.arc(r * (0.86 + 0.07 * i), 0.0105, shade(c, i % 2 ? 0.82 : 1.1), [x, TOP + h * (0.25 + 0.34 * i), z], [H, 0, 0], TAU, 5, 18);
  return TOP + h;
}
/** a heap of round things in a basket: a full ring, a smaller one on it, one on the top */
function heap(k: Kit, x: number, y: number, z: number, r: number, R: number, colors: number[], sy = 1): void {
  let n = 0;
  for (const [ring, count, up] of [[R - r * 1.05, Math.max(4, Math.floor((TAU * (R - r)) / (r * 2.1))), 0], [Math.max(0, R - r * 2.7), 5, r * 1.25], [0, 1, r * 2.2]] as const)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + n;
      k.put(new THREE.SphereGeometry(r * (0.9 + 0.2 * h01(n)), 8, 6).scale(1, sy, 1), vary(colors[n % colors.length]!, n, 0.2), [x + Math.cos(a) * ring, y + up, z + Math.sin(a) * ring]); n++;
    }
}
const sack = (k: Kit, x: number, z: number, fill: number, s = 1, y = 0) => {
  k.lathe([[0, 0], [0.19 * s, 0.01], [0.235 * s, 0.12 * s], [0.22 * s, 0.3 * s], [0.175 * s, 0.42 * s], [0.2 * s, 0.47 * s], [0.165 * s, 0.45 * s]], 0xa8956c, [x, y, z], 0, 14);
  k.put(new THREE.SphereGeometry(0.17 * s, 14, 8).scale(1, 0.34, 1), fill, [x, y + 0.425 * s, z]);
};
const tub = (k: Kit, x: number, z: number, r: number, h: number, y = TOP, c = 0x8a6c48) => {
  k.lathe([[0, 0.02], [r * 0.9, 0], [r, h], [r * 0.93, h], [r * 0.88, h * 0.86], [0, h * 0.85]], c, [x, y, z], 0, 18);
  for (const t of [0.2, 0.78]) k.arc(r * (0.915 + 0.1 * t), 0.008, 0x5a4630, [x, y + h * t, z], [H, 0, 0], TAU, 5, 20);
};
const fish = (k: Kit, at: V3, turn: number, l: number, c: number, hangs = false) => k.group((s) => {
  s.put(new THREE.SphereGeometry(0.5, 12, 8).scale(l, l * 0.2, l * 0.1), c, [0, 0, 0]);
  s.put(new THREE.ConeGeometry(l * 0.11, l * 0.2, 6).scale(1, 1, 0.3).rotateZ(-H), shade(c, 0.75), [-l * 0.53, 0, 0]);
  s.put(new THREE.ConeGeometry(l * 0.05, l * 0.14, 5).scale(1, 1, 0.3), shade(c, 0.7), [0, l * 0.12, 0]);
}, at, hangs ? [0, turn, -H] : [H * 0.94, turn, 0]);
const loaf = (k: Kit, x: number, y: number, z: number, r: number, c: number, sy = 0.55, sx = 1) => k.put(new THREE.SphereGeometry(r, 12, 8).scale(sx, sy, 1), c, [x, y + r * sy * 0.8, z]);
/** a kalach: a ring thick at its lower lip, thin at the handle */
const kalach = (k: Kit, x: number, y: number, z: number, turn: number) => k.group((s) => {
  s.arc(0.07, 0.022, 0xc08a48, [0, 0, 0], [H, 0, 0], TAU, 8, 18); s.put(new THREE.SphereGeometry(0.075, 12, 8).scale(1, 0.42, 0.62), 0xb97f3c, [0, 0.008, -0.065]); s.put(new THREE.SphereGeometry(0.05, 10, 6).scale(1, 0.3, 0.4), 0xe2c89a, [0, 0.026, -0.07]);
}, [x, y + 0.022, z], [0, turn, 0]);
const pot = (k: Kit, x: number, z: number, s: number, c: number, y = TOP) =>
  k.lathe([[0, 0], [0.055 * s, 0], [0.105 * s, 0.07 * s], [0.112 * s, 0.115 * s], [0.085 * s, 0.175 * s], [0.078 * s, 0.19 * s], [0.094 * s, 0.212 * s], [0.084 * s, 0.212 * s], [0.068 * s, 0.185 * s], [0, 0.12 * s]], c, [x, y, z], 0, 18);
const jug = (k: Kit, x: number, z: number, s: number, c: number, y = TOP) => {
  k.lathe([[0, 0], [0.05 * s, 0], [0.085 * s, 0.07 * s], [0.08 * s, 0.13 * s], [0.04 * s, 0.2 * s], [0.038 * s, 0.24 * s], [0.052 * s, 0.265 * s], [0.043 * s, 0.265 * s], [0, 0.2 * s]], c, [x, y, z], 0, 16);
  k.arc(0.058 * s, 0.009 * s, c, [x + 0.062 * s, y + 0.17 * s, z], [0, 0, -H * 0.9], Math.PI * 1.05, 6, 12);
};
/** a cloth hung over a rail: two falls and the fold at the top */
const hung = (k: Kit, x: number, y: number, z: number, w: number, l: number, c: number, stripe?: number) => {
  const g = new THREE.PlaneGeometry(w, l, 10, 12), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const f = 0.5 - p.getY(i) / l; p.setZ(i, 0.028 * Math.sin(p.getX(i) * (24 / w) * 0.5 + x * 9) * (0.3 + f)); p.setX(i, p.getX(i) * (1 - 0.1 * f)); }
  g.computeVertexNormals(); k.put(g, c, [x, y - l / 2, z - 0.02]);
  if (stripe !== undefined) for (const f of [0.86, 0.93]) k.box(w * 0.9, 0.014, 0.05, stripe, [x, y - l * f, z - 0.02]);
};
const folded = (k: Kit, x: number, z: number, colors: number[], w = 0.3, d = 0.24) => colors.forEach((c, i) => { k.bevel(w - 0.012 * h01(i + x), 0.028, d, 0.008, c, [x + 0.008 * (h01(i * 3 + x) - 0.5), TOP + 0.014 + i * 0.0285, z], [0, 0.05 * (h01(i + x * 5) - 0.5), 0]); });
const boots = (k: Kit, x: number, z: number, y = TOP, c = 0x2a211b, turn = 0) => k.group((s) => {
  for (const d of [-0.06, 0.06]) { s.cyl(0.05, 0.06, 0.3, c, [d, 0.21, 0.04], undefined, 12); s.put(new THREE.SphereGeometry(0.055, 12, 8).scale(0.86, 0.72, 2.3), c, [d, 0.045, -0.04]); s.box(0.075, 0.018, 0.22, 0x1a1512, [d, 0.009, -0.045]); }
}, [x, y, z], [0, turn, 0]);

/* ———— the trades ———— */
const GOODS: Record<Goods, (k: Kit, roof: StallRoof) => void> = {
  fish(k) {
    tub(k, -0.72, 0.05, 0.2, 0.22); for (let i = 0; i < 6; i++) fish(k, [-0.72 + 0.03 * Math.cos(i * 2), TOP + 0.2 + 0.012 * i, 0.05 + 0.03 * Math.sin(i * 2)], i * 1.05, 0.27, vary(0x8c9296, i, 0.25));
    for (let i = 0; i < 9; i++) fish(k, [-0.24 + (i % 5) * 0.115, TOP + 0.024 + 0.03 * Math.floor(i / 5), -0.16 + 0.1 * Math.floor(i / 5)], H + 0.12 * (h01(i) - 0.5), i % 3 ? 0.34 : 0.46, vary(i % 3 ? 0x8f958f : 0x5f6a58, i, 0.2));
    tub(k, 0.64, -0.12, 0.13, 0.14); k.put(new THREE.SphereGeometry(0.118, 14, 8).scale(1, 0.55, 1), 0xe6e3dc, [0.64, TOP + 0.118, -0.12]); // salt
    sack(k, 0.74, 0.27, 0xe2dfd6, 0.62, TOP); k.stick([0.6, TOP + 0.2, -0.13], [0.45, TOP + 0.32, -0.2], 0.011, 0.012, WOOD, 6);
    k.stick([-1, 1.86, 0.32], [1, 1.86, 0.32], 0.016, 0.016, POLE, 6); for (let i = 0; i < 9; i++) fish(k, [-0.8 + i * 0.2, 1.68, 0.32], 0.5 * (h01(i) - 0.5), 0.3, vary(0x8a7348, i, 0.24), true); // dried ones on a line, by the tail
  },
  crocks(k) {
    const T = [[-0.82, 0.18, 1.5], [-0.52, 0.22, 1.25], [-0.2, 0.2, 1.6], [0.14, 0.24, 1.2], [0.46, 0.18, 1.45], [0.8, 0.22, 1.3], [-0.7, -0.16, 1.05], [-0.42, -0.2, 0.9], [-0.02, -0.18, 1.1], [0.3, -0.22, 0.85]] as const;
    T.forEach(([x, z, s], i) => pot(k, x, z, s, vary(i % 3 ? CLAY : 0x4c423a, i, 0.24)));
    jug(k, 0.62, -0.18, 1.15, 0x9a6040); jug(k, 0.86, -0.14, 0.95, 0x51463c);
    for (let i = 0; i < 4; i++) pot(k, -0.75 + i * 0.36, -0.66, 1.9 - 0.2 * (i % 2), vary(CLAY, i + 30, 0.24), 0);
    for (let i = 0; i < 5; i++) k.lathe([[0, 0], [0.05, 0], [0.12, 0.04], [0.112, 0.042], [0, 0.012]], vary(0xa87850, i, 0.2), [-0.2 + 0.0 * i, TOP + 0.34 + i * 0.013, 0.2], 0, 16);
  },
  furs(k) {
    /* pelts tied by the head in bundles on a rail, a stack of dressed skins on the counter */
    k.stick([-1, 1.9, 0.1], [1, 1.9, 0.1], 0.018, 0.018, POLE, 7);
    for (let i = 0; i < 9; i++) {
      const x = -0.86 + i * 0.215, c = [0x7a6a58, 0x8e8a82, 0x5a3a22, 0x8a5430][i % 4]!;
      for (let j = 0; j < 4; j++) k.put(new THREE.CapsuleGeometry(0.028, 0.34 + 0.07 * h01(i + j), 4, 8).scale(1.15, 1, 0.62), vary(c, i * 5 + j, 0.24), [x + (j - 1.5) * 0.03, 1.66 - 0.03 * h01(j + i), 0.1 + 0.018 * (j % 2 ? 1 : -1)], [0, 0, (j - 1.5) * 0.07]);
      k.cyl(0.04, 0.03, 0.05, 0xa8946a, [x, 1.87, 0.1], undefined, 8);
    }
    for (let i = 0; i < 6; i++) k.put(new THREE.CapsuleGeometry(0.1, 0.34, 4, 12).scale(1, 1, 0.24).rotateX(H).rotateY(H), vary([0x6a4a30, 0x857a6c][i % 2]!, i, 0.24), [-0.55 + 0.02 * h01(i), TOP + 0.024 + i * 0.038, 0], [0, 0.12 * (h01(i) - 0.5), 0]);
    tub(k, 0.12, -0.05, 0.14, 0.2); k.cyl(0.148, 0.12, 0.03, 0xcabf9f, [0.12, TOP + 0.205, -0.05], undefined, 16);
    for (const [x, z] of [[0.55, -0.12], [0.72, 0.06], [0.52, 0.16]] as const) k.lathe([[0, 0], [0.1, 0], [0.115, 0.03], [0.1, 0.1], [0, 0.115]], vary(0xb08a3a, x * 9, 0.2), [x, TOP, z], 0, 16); // rounds of wax
  },
  greens(k) {
    heap(k, -0.68, basket(k, -0.68, -0.02, 0.24, 0.14) - 0.03, -0.02, 0.09, 0.24, [0x8fa468, 0xa3b27c]);
    heap(k, -0.12, basket(k, -0.12, 0.0, 0.2, 0.15) - 0.03, 0, 0.042, 0.19, [0xa87a36, 0x94602c, 0xb68a4a], 0.86);
    heap(k, 0.36, basket(k, 0.36, 0.02, 0.2, 0.15) - 0.03, 0.02, 0.055, 0.19, [0xd8c9a0, 0xb4889a, 0xc9b98c], 0.8);
    heap(k, 0.8, basket(k, 0.8, -0.02, 0.17, 0.13) - 0.02, -0.02, 0.036, 0.16, [0x9a4a30, 0xa89a4a, 0x8a3a28]);
    for (let i = 0; i < 6; i++) k.put(new THREE.SphereGeometry(0.024, 8, 6), 0xc9b48a, [0.94, 1.94 - i * 0.052, -0.5]).put(new THREE.SphereGeometry(0.022, 8, 6), 0xbfa678, [0.965, 1.915 - i * 0.052, -0.48]);
    sack(k, -0.72, -0.72, 0xb89a62, 0.9); sack(k, -0.2, -0.74, 0x9a8a66, 0.84);
  },
  bronze(k) {
    /* jugs, lamps and small ware of bronze and clay */
    jug(k, -0.8, 0.12, 1.3, COPPER); jug(k, -0.55, 0.18, 1.05, 0x8a6a38); jug(k, 0.78, 0.15, 1.35, BRASS);
    for (let i = 0; i < 8; i++) { const x = -0.72 + i * 0.17, z = -0.22 + 0.05 * (i % 2), c = i % 3 ? CLAY : COPPER; k.put(new THREE.SphereGeometry(0.045, 12, 8).scale(1, 0.5, 1), vary(c, i), [x, TOP + 0.022, z]); k.stick([x, TOP + 0.024, z - 0.03], [x, TOP + 0.03, z - 0.085], 0.018, 0.012, vary(c, i), 8); k.arc(0.018, 0.005, vary(c, i), [x, TOP + 0.034, z + 0.052], [0, H, 0], TAU, 5, 10); }
    for (let i = 0; i < 4; i++) k.lathe([[0, 0], [0.05, 0], [0.13, 0.045], [0.122, 0.047], [0, 0.014]], vary(BRASS, i, 0.2), [-0.12, TOP + i * 0.016, 0.16], 0, 20);
    k.lathe([[0, 0], [0.06, 0], [0.014, 0.03], [0.012, 0.28], [0.05, 0.3], [0, 0.305]], 0x8a6a38, [0.22, TOP, 0.18], 0, 14); k.lathe([[0, 0], [0.05, 0], [0.012, 0.026], [0.011, 0.22], [0.044, 0.24], [0, 0.245]], COPPER, [0.42, TOP, 0.2], 0, 14);
    folded(k, 0.72, -0.2, [0xcfc4a8, 0x9a3f35], 0.34, 0.2); for (let i = 0; i < 5; i++) k.arc(0.026, 0.0035, BRASS, [0.6 + i * 0.06, TOP + 0.061, -0.2], [H, 0, 0], TAU, 5, 14); // rings on a cloth
  },
  fruit(k) {
    heap(k, -0.7, basket(k, -0.7, 0, 0.22, 0.12) - 0.02, 0, 0.034, 0.21, [0x4a3048, 0x5a4a3a, 0x6a5a34], 0.9); // figs
    heap(k, -0.18, basket(k, -0.18, 0.04, 0.2, 0.12) - 0.02, 0.04, 0.045, 0.19, [0x9a3a2c, 0xa8883e, 0x8f9a4c]);
    heap(k, 0.3, basket(k, 0.3, 0.0, 0.17, 0.1) - 0.015, 0, 0.019, 0.155, [0x3f4a28, 0x2c2a30, 0x56602f]); // olives
    for (let i = 0; i < 26; i++) k.put(new THREE.SphereGeometry(0.017, 6, 5), vary(0x4a2440, i, 0.3), [0.74 + 0.1 * (h01(i) - 0.5) * (1 + 0.8 * h01(i + 9)), TOP + 0.02 + 0.05 * h01(i + 40), -0.05 + 0.22 * (h01(i + 80) - 0.5)]); // grapes
    for (const x of [-0.82, -0.5]) { k.lathe([[0, 0], [0.03, 0.02], [0.13, 0.3], [0.135, 0.44], [0.06, 0.58], [0.05, 0.7], [0.065, 0.72], [0.05, 0.72], [0, 0.6]], vary(0xb08058, x * 9), [x, 0.0, -0.68], 0, 18); for (const s of [-1, 1]) k.arc(0.055, 0.012, 0xa87850, [x + s * 0.07, 0.6, -0.68], [0, 0, s > 0 ? -H : H], Math.PI, 6, 10); }
  },
  cloth(k) {
    /* bolts and folded lengths, a few hung from the rail */
    for (let i = 0; i < 6; i++) { const c = [0x6e332c, 0x3a4757, 0xb8ad92, 0x5c6644, 0x86673a, 0x4a3c4c][i]!, x = -0.72 + (i % 3) * 0.24, y = TOP + 0.062 + 0.1 * Math.floor(i / 3); k.cyl(0.06, 0.06, 0.62, c, [x + 0.12 * Math.floor(i / 3), y, 0.02], [H, 0, 0], 16); k.cyl(0.018, 0.018, 0.66, WOOD, [x + 0.12 * Math.floor(i / 3), y, 0.02], [H, 0, 0], 8); }
    folded(k, 0.18, 0.02, [0x6a5c46, 0xb8ad92, 0x6e332c, 0x3e4c5a, 0xa08e6a]); folded(k, 0.62, 0.05, [0x4a3c4c, 0x86673a, 0xbeb49c]);
    k.stick([-1, 1.95, 0.3], [1, 1.95, 0.3], 0.016, 0.016, POLE, 6);
    ([[-0.6, 0x6e332c], [-0.1, 0xb8ad92], [0.42, 0x3a4757]] as const).forEach(([x, c]) => hung(k, x, 1.96, 0.3, 0.42, 0.78, c, shade(c, 0.7)));
  },
  thread(k) {
    /* thread, ribbon and cotton kerchiefs */
    for (let i = 0; i < 14; i++) { const c = [0xb0322c, 0x2f4a78, 0xe0dccf, 0x2c2a28, 0x4a7048, 0xc09a3a, 0x7a4a7a][i % 7]!; k.arc(0.034, 0.013, c, [-0.86 + (i % 7) * 0.1, TOP + 0.013, -0.24 + 0.1 * Math.floor(i / 7)], [H, 0, 0], TAU, 7, 14); }
    for (let i = 0; i < 9; i++) { const c = [0xa83a3a, 0x3a5a8a, 0xd8b04a, 0x5a7a4a, 0xd8d0c0][i % 5]!; k.cyl(0.036, 0.036, 0.026, c, [-0.02 + (i % 5) * 0.09, TOP + 0.013 + 0.026 * Math.floor(i / 5), -0.22], undefined, 14).cyl(0.009, 0.009, 0.028, 0xe8e2d4, [-0.02 + (i % 5) * 0.09, TOP + 0.014 + 0.026 * Math.floor(i / 5), -0.22], undefined, 8); }
    folded(k, -0.6, 0.2, [0xa8322c, 0xd8d0c0, 0x33507a, 0xa8322c]); folded(k, -0.2, 0.2, [0xd8d0c0, 0xb8862e, 0x4c6a48]); folded(k, 0.72, 0.04, [0x7a4a3a, 0xa8322c, 0xe0dccf, 0x33507a, 0xc9b48a]);
    k.stick([-1, 1.92, 0.34], [1, 1.92, 0.34], 0.013, 0.013, POLE, 6);
    ([[-0.68, 0x8a2e28, 0xd0c6ac], [-0.24, 0xc4bca8, 0x8a2e28], [0.22, 0x2e425e, 0xc8bea4], [0.68, 0x96702e, 0x6a2a22]] as const).forEach(([x, c, s]) => { hung(k, x, 1.93, 0.34, 0.38, 0.6, c, s); for (let i = 0; i < 12; i++) k.put(new THREE.SphereGeometry(0.011, 6, 5).scale(1, 1, 2.2), s, [x - 0.12 + (i % 4) * 0.08, 1.8 - Math.floor(i / 4) * 0.13, 0.32]); });
  },
  bread(k) {
    for (let i = 0; i < 8; i++) kalach(k, -0.8 + (i % 4) * 0.19, TOP + 0.04 * Math.floor(i / 4), -0.18 + 0.06 * Math.floor(i / 4), 0.4 * (h01(i) - 0.5));
    for (let i = 0; i < 7; i++) loaf(k, -0.7 + (i % 4) * 0.27 + 0.13 * Math.floor(i / 4), TOP + 0.1 * Math.floor(i / 4), 0.2, 0.13, vary(0x5a3c22, i, 0.24), 0.58); // rye
    for (let i = 0; i < 6; i++) loaf(k, 0.24 + (i % 3) * 0.1, TOP + 0.05 * Math.floor(i / 3), -0.14, 0.06, vary(0xc08a48, i, 0.2), 0.6, 0.8);
    heap(k, 0.76, basket(k, 0.76, 0.02, 0.2, 0.13) - 0.03, 0.02, 0.05, 0.19, [0xb87c3a, 0xa86a2e], 0.6);
    k.box(0.5, 0.004, 0.3, 0xe0d8c4, [-0.52, TOP + 0.002, -0.16]);
  },
  gingerbread(k) {
    k.box(1.15, 0.004, 0.62, 0xe0d8c4, [-0.4, TOP + 0.002, 0]);
    for (let i = 0; i < 15; i++) { const x = -0.88 + (i % 5) * 0.2, z = -0.2 + Math.floor(i / 5) * 0.19, c = vary(0x8a5228, i, 0.2); if (i % 3 === 0) k.put(new THREE.SphereGeometry(0.06, 14, 8).scale(1, 0.26, 1), c, [x, TOP + 0.018, z]).put(new THREE.SphereGeometry(0.03, 10, 6).scale(1, 0.2, 1), 0xe8dcc8, [x, TOP + 0.034, z]); else k.bevel(0.14, 0.026, 0.09, 0.008, c, [x, TOP + 0.015, z]).box(0.1, 0.003, 0.05, 0xe8dcc8, [x, TOP + 0.029, z]); }
    heap(k, 0.42, basket(k, 0.42, 0.1, 0.17, 0.12) - 0.02, 0.1, 0.018, 0.155, [0x8a5a32, 0x7a4a28, 0xa87a4a]); // nuts
    tub(k, 0.78, 0.06, 0.17, 0.32); k.cyl(0.158, 0.158, 0.02, 0x7a5a3a, [0.78, TOP + 0.3, 0.06], undefined, 16); // the kvas keg and its mugs
    for (const x of [0.6, 0.72, 0.84]) { k.lathe([[0, 0], [0.034, 0], [0.036, 0.085], [0.031, 0.085], [0.029, 0.01], [0, 0.01]], 0xa06a48, [x, TOP, -0.24], 0, 14); k.arc(0.024, 0.006, 0xa06a48, [x + 0.04, TOP + 0.045, -0.24], [0, 0, -H], Math.PI, 5, 10); }
    sack(k, -0.7, -0.74, 0x8a5a32, 0.8);
  },
  relics(k) {
    /* the things of a home sold off: a samovar, books, a clock, a lamp, spoons, a frame */
    k.lathe([[0, 0], [0.09, 0], [0.095, 0.02], [0.05, 0.06], [0.075, 0.1], [0.13, 0.2], [0.135, 0.33], [0.11, 0.38], [0.05, 0.4], [0.05, 0.44], [0.075, 0.46], [0.06, 0.47], [0, 0.47]], BRASS, [-0.72, TOP, 0.12], 0, 22);
    for (const s of [-1, 1]) k.arc(0.04, 0.009, 0x3a2a1c, [-0.72 + s * 0.15, TOP + 0.28, 0.12], [0, 0, s > 0 ? -H : H], Math.PI, 6, 12); k.stick([-0.72, TOP + 0.13, 0.0], [-0.72, TOP + 0.12, -0.08], 0.011, 0.009, BRASS, 8).box(0.05, 0.012, 0.012, BRASS, [-0.72, TOP + 0.155, -0.055]);
    for (let i = 0; i < 6; i++) k.bevel(0.24 - 0.02 * h01(i), 0.036, 0.17, 0.006, [0x5a2a22, 0x2f3f34, 0x3a342e, 0x6a5232, 0x2a3448, 0x7a2e28][i]!, [-0.34, TOP + 0.018 + i * 0.037, 0.12], [0, 0.3 * (h01(i + 4) - 0.5), 0]);
    k.lathe([[0, 0], [0.07, 0], [0.075, 0.015], [0.025, 0.04], [0.02, 0.1], [0.06, 0.13], [0.065, 0.17], [0.03, 0.2], [0, 0.2]], 0x4a6a62, [0.02, TOP, 0.18], 0, 18); k.lathe([[0.024, 0], [0.036, 0.05], [0.024, 0.12], [0.021, 0.2]], 0xc8cdc6, [0.02, TOP + 0.2, 0.18], 0, 14);
    k.bevel(0.2, 0.26, 0.11, 0.012, 0x4a3020, [0.34, TOP + 0.13, 0.16]).cyl(0.07, 0.07, 0.012, 0xe8e2d0, [0.34, TOP + 0.16, 0.1], [H, 0, 0], 20).arc(0.07, 0.007, BRASS, [0.34, TOP + 0.16, 0.093]).stick([0.34, TOP + 0.16, 0.09], [0.34, TOP + 0.21, 0.09], 0.003, 0.002, 0x222222, 4).stick([0.34, TOP + 0.16, 0.089], [0.375, TOP + 0.15, 0.089], 0.003, 0.002, 0x222222, 4);
    k.box(0.42, 0.004, 0.24, 0x5a2a38, [-0.12, TOP + 0.002, -0.2]); for (let i = 0; i < 7; i++) { k.put(new THREE.SphereGeometry(0.018, 8, 6).scale(0.8, 0.3, 1.3), 0xb4b6b4, [-0.29 + i * 0.056, TOP + 0.01, -0.26]).stick([-0.29 + i * 0.056, TOP + 0.009, -0.24], [-0.29 + i * 0.056, TOP + 0.009, -0.13], 0.003, 0.005, 0xb4b6b4, 5); }
    k.group((s) => { s.box(0.3, 0.4, 0.015, 0x6a604c, [0, 0.2, 0]); for (const [w, h, x, y] of [[0.34, 0.04, 0, 0], [0.34, 0.04, 0, 0.4], [0.04, 0.44, -0.16, 0.2], [0.04, 0.44, 0.16, 0.2]] as const) s.bevel(w, h, 0.035, 0.008, 0xa8843c, [x, y, -0.005]); s.put(new THREE.SphereGeometry(0.06, 12, 8).scale(1, 1.25, 0.1), 0xc8a888, [0, 0.25, -0.012]); s.put(new THREE.SphereGeometry(0.11, 12, 8).scale(1, 0.8, 0.1), 0x2c3038, [0, 0.09, -0.012]); }, [0.74, TOP + 0.02, 0.2], [0.16, 0, 0]);
    for (const [x, c] of [[0.5, 0xe6e2d8], [0.62, 0xdcd8ea], [0.74, 0xe6e2d8]] as const) k.lathe([[0, 0], [0.02, 0], [0.036, 0.04], [0.033, 0.041], [0, 0.008]], c, [x, TOP + 0.008, -0.2], 0, 14).cyl(0.05, 0.05, 0.006, c, [x, TOP + 0.004, -0.2], undefined, 16);
    boots(k, -0.8, -0.2, TOP, 0x3a2a1e, 0.2);
  },
  books(k) {
    /* a second-hand bookseller: rows standing spine out in two tiers, piles lying, prints pinned on a cord */
    const C = [0x5a2a22, 0x2f3f34, 0x3a342e, 0x6a5232, 0x2a3448, 0x6a2e28, 0x8a7a5c, 0x40382e, 0x4a3a50];
    k.box(1.5, 0.03, 0.2, WOOD, [-0.24, TOP + 0.13, 0.26]).box(1.5, 0.13, 0.03, WOOD, [-0.24, TOP + 0.065, 0.35]);
    for (const [y, z, n] of [[TOP + 0.145, 0.25, 0], [TOP, 0.06, 50]] as const) { let x = -0.98; for (let i = 0; x < 0.48; i++) { const w = 0.022 + 0.03 * h01(i + n), h = 0.17 + 0.07 * h01(i * 3 + n), c = vary(C[Math.floor(h01(i * 7 + n) * C.length)]!, i, 0.24); k.box(w, h, 0.14, c, [x + w / 2, y + h / 2, z]); if (i % 3 === 0) k.box(w * 0.8, 0.006, 0.004, 0xb0924a, [x + w / 2, y + h * 0.78, z - 0.072]); x += w + 0.002; } }
    for (const [x, z, n] of [[-0.8, -0.26, 4], [-0.46, -0.24, 6], [0.72, 0.12, 8], [0.76, -0.2, 5]] as const) for (let i = 0; i < n; i++) k.bevel(0.2 - 0.03 * h01(i + x), 0.034, 0.15, 0.005, C[(i * 5 + n) % C.length]!, [x, TOP + 0.017 + i * 0.035, z], [0, 0.4 * (h01(i + n) - 0.5), 0]);
    k.group((s) => { for (const t of [-1, 1]) s.box(0.16, 0.012, 0.22, 0xe2d8bf, [t * 0.078, 0, 0], [0, 0, t * -0.09]); for (let i = 0; i < 8; i++) for (const t of [-1, 1]) s.box(0.115, 0.001, 0.005, 0x6a6458, [t * 0.078, 0.0085, -0.08 + i * 0.022], [0, 0, t * -0.09]); }, [0.12, TOP + 0.014, -0.2], [0, 0.2, 0]);
    k.stick([-1, 1.9, 0.36], [1, 1.9, 0.36], 0.004, 0.004, 0x8a7a5c, 5);
    for (let i = 0; i < 6; i++) k.box(0.2, 0.27, 0.004, 0xd8ccb0, [-0.8 + i * 0.32, 1.75, 0.355], [0.03, 0.06 * (h01(i) - 0.5), 0]).box(0.15, 0.17, 0.005, vary(0x6a6254, i, 0.4), [-0.8 + i * 0.32, 1.765, 0.354], [0.03, 0.06 * (h01(i) - 0.5), 0]);
  },
  garments(k) {
    k.stick([-1, 1.95, 0.1], [1, 1.95, 0.1], 0.018, 0.018, POLE, 7);
    /* coats on the rail: shoulders, body, two sleeves */
    for (const [x, c, l] of [[-0.72, 0x3a3430, 0.86], [-0.3, 0x6a5a44, 0.78], [0.14, 0x24303f, 0.9], [0.62, 0x5a2f2c, 0.7]] as const) {
      k.put(new THREE.CapsuleGeometry(0.12, l * 0.62, 5, 14).scale(1.35, 1, 0.5), c, [x, 1.88 - l * 0.52, 0.1]); k.cyl(0.21, 0.16, l * 0.36, c, [x, 1.93 - l * 0.86, 0.1], undefined, 14);
      for (const s of [-1, 1]) k.stick([x + s * 0.13, 1.8, 0.1], [x + s * 0.2, 1.8 - l * 0.62, 0.07], 0.052, 0.043, shade(c, 0.92), 10); k.arc(0.05, 0.02, shade(c, 0.7), [x, 1.85, 0.09], [1.1, 0, 0], TAU, 6, 14); k.arc(0.02, 0.004, IRON, [x, 1.94, 0.1]);
    }
    folded(k, -0.72, -0.05, [0xcfc8b8, 0x7a6a50, 0x3a4a5a, 0x5a3a34]); folded(k, -0.3, -0.05, [0x8a8272, 0xd8d0c0, 0x4a4a42]); boots(k, 0.16, -0.05); boots(k, 0.46, -0.08, TOP, 0x4a3222, 0.15);
    k.put(new THREE.SphereGeometry(0.1, 16, 8, 0, TAU, 0, H).scale(1, 0.75, 1.1), 0x2a2622, [0.8, TOP + 0.01, 0]).cyl(0.16, 0.16, 0.008, 0x2a2622, [0.8, TOP + 0.006, 0], undefined, 20);
    boots(k, -0.7, -0.68, 0, 0x231c18, -0.1); boots(k, -0.35, -0.7, 0, 0x3a2a1e, 0.12);
  },
};

/** the same stall for someone more than a street's width off: its roof, its table and a row of goods in lumps, in a few hundred triangles */
export const farStall = (roof: StallRoof): THREE.BufferGeometry => {
  const k = new Kit();
  if (roof === 'planks') { k.box(2.06, 0.88, 0.94, WOOD, [0, 0.45, 0]); k.box(2.4, 0.035, 1.55, 0x6a5742, [0, 2.31, -0.02], [-0.35, 0, 0]); }
  else for (const x of [-0.78, 0.78]) for (const z of [-0.36, 0.36]) k.rod([x, 0, z], [x, 0.89, z * 0.7], 0.05, POLE);
  if (roof === 'canvas') k.box(2.2, 0.02, 1.16, LINEN, [0, 2.23, 0.03], [-0.335, 0, 0]).box(2.2, 0.2, 0.02, LINEN, [0, 1.96, -0.6]);
  if (roof !== 'open') for (const [x, z, h] of [[-1, -0.52, 2.08], [1, -0.52, 2.08], [-1, 0.52, 2.46], [1, 0.52, 2.46]] as const) k.rod([x, 0, z], [x, h, z], 0.075, POLE);
  k.box(2.1, 0.045, 1.0, 0x86694a, [0, 0.92, 0]);
  [CLAY, WICKER, 0x6e332c, 0x8a7a5c, 0x3a4757, 0x5a3c22, WICKER, 0x86673a].forEach((c, i) => k.put(new THREE.IcosahedronGeometry(0.11 + 0.03 * h01(i), 0), c, [-0.88 + i * 0.25, TOP + 0.08, 0.16 * (h01(i + 3) - 0.5)]));
  return k.done();
};
export const stallGeometry = (goods: Goods, roof: StallRoof): THREE.BufferGeometry => {
  const k = new Kit();
  counter(k, roof); cover(k, roof); GOODS[goods](k, roof);
  return k.done();
};

/* ———— tents that are not a knight's pavilion ———— */
/** a sheet of cloth between two edges (a→b above, c→d below), hanging a little between them and rippling at the foot */
const sheet = (k: Kit, a: V3, b: V3, c: V3, d: V3, color: number, sag = 0.05, out: V3 = [0, 0, 0], n = 12) => {
  const g = new THREE.PlaneGeometry(1, 1, n, 10), p = g.getAttribute('position'), mix = (x: number, y: number, t: number) => x + (y - x) * t;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), w = -sag * 4 * v * (1 - v) * (0.6 + 1.6 * u * (1 - u)) + 0.018 * v * Math.sin(u * 17 + a[0] * 3);
    p.setXYZ(i, ...([0, 1, 2] as const).map((j) => mix(mix(a[j], b[j], u), mix(c[j], d[j], u), v) + out[j] * w) as V3);
  }
  g.computeVertexNormals(); k.put(g, color, [0, 0, 0]);
};
const CANVAS = 0xc9c1ab;
const TENTS: Record<TentCut, (k: Kit) => void> = {
  /* a soldiers' or officers' tent of linen on a ridge pole and two uprights: two slopes to the ground, a low wall, the back sewn up, the front
     parted, pegs and cords. The front is −z, as a pavilion's */
  army(k) {
    const L = 1.7, w = 1.45, h = 2.15, e = 0.38;
    k.stick([0, 0, -L], [0, h + 0.12, -L], 0.035, 0.03, POLE, 7); k.stick([0, 0, L], [0, h + 0.12, L], 0.035, 0.03, POLE, 7); k.stick([0, h, -L - 0.1], [0, h, L + 0.1], 0.03, 0.03, POLE, 7);
    for (const s of [-1, 1]) {
      sheet(k, [0, h, -L], [0, h, L], [s * w, e, -L], [s * w, e, L], vary(CANVAS, s + 3, 0.08), 0.09, [s * 0.55, 0.8, 0], 14);
      sheet(k, [s * w, e, -L], [s * w, e, L], [s * (w + 0.05), 0, -L], [s * (w + 0.05), 0, L], shade(CANVAS, 0.92), 0.02, [s, 0, 0], 14);
      sheet(k, [0, h, L], [0, h - 0.01, L], [s * w, 0.02, L], [0, 0.02, L], shade(CANVAS, 0.9), 0.03, [0, 0, 1], 6);
      sheet(k, [0, h, -L], [s * 0.02, h - 0.01, -L], [s * w, 0.02, -L], [s * 0.52, 0.02, -L - 0.16], shade(CANVAS, 0.95), 0.05, [0, 0, -1], 6); // the flap drawn aside
      for (const z of [-L, -L / 3, L / 3, L]) { k.stick([s * w, e, z], [s * (w + 0.62), 0.03, z * 1.04], 0.006, 0.006, 0x8a7a5a, 4); k.stick([s * (w + 0.66), 0.1, z * 1.04], [s * (w + 0.6), -0.05, z * 1.04], 0.014, 0.01, POLE, 5); }
    }
    for (const s of [-1, 1]) k.stick([0, h, s * L], [0.05 * s, 0.03, s * (L + 1.15)], 0.007, 0.007, 0x8a7a5a, 4);
    k.box(2.3, 0.02, 3.1, 0x8a7a4e, [0, 0.012, 0]); k.box(0.7, 0.12, 1.7, 0x9a8a5e, [-0.6, 0.07, 0.5]); k.bevel(0.7, 0.06, 1.6, 0.02, 0x6a665c, [-0.6, 0.16, 0.5]); // straw, a bed of straw and a cloak on it
  },
  /* a market booth put up for one day: a gable of canvas on a light frame, three walls, a board counter in the open front with cloth goods */
  booth(k) {
    const w = 1.5, d = 1.2, eave = 1.95, h = 2.65;
    for (const x of [-w, w]) for (const z of [-d, d]) k.stick([x, 0, z], [x, eave, z], 0.035, 0.032, POLE, 7);
    for (const z of [-d, d]) { k.stick([0, eave, z], [0, h, z], 0.028, 0.026, POLE, 6); k.stick([-w, eave, z], [w, eave, z], 0.024, 0.024, POLE, 6); for (const s of [-1, 1]) k.stick([s * w, eave, z], [0, h, z], 0.022, 0.022, POLE, 6); }
    k.stick([0, h, -d - 0.12], [0, h, d + 0.12], 0.028, 0.028, POLE, 6);
    for (const s of [-1, 1]) {
      sheet(k, [0, h + 0.02, -d - 0.12], [0, h + 0.02, d + 0.12], [s * (w + 0.14), eave - 0.08, -d - 0.12], [s * (w + 0.14), eave - 0.08, d + 0.12], vary(CANVAS, s + 9, 0.12), 0.05, [s * 0.4, 0.9, 0], 12);
      sheet(k, [s * w, eave, -d], [s * w, eave, d], [s * (w + 0.03), 0.04, -d], [s * (w + 0.03), 0.04, d], shade(CANVAS, 0.88), 0.03, [s, 0, 0], 12);
      sheet(k, [0, h, d], [0, h - 0.01, d], [s * w, eave, d], [0, eave, d], shade(CANVAS, 0.84), 0, [0, 0, 1], 4);
    }
    sheet(k, [-w, eave, d], [w, eave, d], [-w, 0.04, d], [w, 0.04, d], shade(CANVAS, 0.84), 0.03, [0, 0, 1], 14);
    for (let i = 0; i < 4; i++) k.bevel(2.8, 0.04, 0.17, 0.007, vary(0x86694a, i, 0.24), [0, 0.9, -d + 0.02 + i * 0.175]);
    for (const x of [-1.2, 1.2]) k.box(0.06, 0.88, 0.5, POLE, [x, 0.44, -d + 0.28]);
    const lift = (x: number, cs: number[]) => cs.forEach((c, i) => k.bevel(0.34, 0.03, 0.26, 0.008, c, [x, 0.936 + i * 0.031, -d + 0.26], [0, 0.06 * (h01(i + x) - 0.5), 0]));
    lift(-1.05, [0x6a5c46, 0xb8ad92, 0x3a4757, 0x6e332c]); lift(-0.62, [0x4a4a42, 0xb8ad92, 0x86673a]); lift(0.7, [0x3a3430, 0x6a5a44, 0x4a3c4c, 0xbeb49c, 0x3a4757]); boots(k, -0.1, -d + 0.26, 0.92); boots(k, 0.2, -d + 0.3, 0.92, 0x4a3222, 0.2);
    ([[-0.95, 0x6e332c], [-0.4, 0xb8ad92], [0.2, 0x3a4757], [0.8, 0x6a5a44]] as const).forEach(([x, c]) => hung(k, x, eave - 0.03, d - 0.1, 0.46, 0.9, c, shade(c, 0.75)));
  },
  /* the round tent of a prince's or a druzhina's camp, undyed: a wall, a peak, a hem, the cords */
  plain(k) {
    k.stick([0, 0, 0], [0, 4.0, 0], 0.05, 0.04, POLE, 8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU, at = (r: number, y: number, t: number): V3 => [Math.sin(t) * r, y, Math.cos(t) * r], m = (a + b) / 2;
      sheet(k, at(0.05, 3.95, a), at(0.05, 3.95, b), at(2.35, 1.95, a), at(2.35, 1.95, b), vary(CANVAS, i, 0.1), 0.09, [Math.sin(m) * 0.6, 0.8, Math.cos(m) * 0.6], 4);
      if (i !== 5 && i !== 6) sheet(k, at(2.25, 2.0, a), at(2.25, 2.0, b), at(2.35, 0, a), at(2.35, 0, b), shade(CANVAS, 0.9), 0.02, [Math.sin(m), 0, Math.cos(m)], 4);
      k.stick(at(2.35, 1.95, a), at(3.3, 0.02, a), 0.007, 0.007, 0x8a7a5a, 4); k.stick(at(3.34, 0.12, a), at(3.28, -0.05, a), 0.016, 0.01, POLE, 5);
    }
  },
};
export const tentGeometry = (cut: TentCut): THREE.BufferGeometry => { const k = new Kit(); TENTS[cut](k); return k.done(); };
