/* field3d/room/hearth.ts — H-19: what lies under a bivouac fire, for the fires of a meadow (streets.ts) and the one a visitor lights (shapes/tarutino.ts). */
import * as THREE from 'three';
import type { Kit } from './props';

const TAU = Math.PI * 2;
const hash = (n: number): number => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
const shade = (c: number, k: number): number => new THREE.Color(c).multiplyScalar(k).getHex();

/** The bed of a fire about the origin, a metre and a half across: scorched earth, ash, six logs, embers that glow while it burns. */
export function hearth(k: Kit, lit = true): void {
  /* the bed: a low heap of ash in scorched earth; its edge runs in and out and sinks into the grass, no line round it */
  const RINGS = 10, SEG = 30, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color(), ash = new THREE.Color(0x5e5850), char = new THREE.Color(0x070605), earth = new THREE.Color(0x17120c);
  const lobe = (a: number, r: number): number => 0.5 * Math.sin(2 * a + 1 + 2 * r) + 0.4 * Math.sin(3 * a + 2.3 - 3 * r) + 0.35 * Math.sin(7 * a + 1.7 + 5 * r) + 0.3 * Math.sin(11 * a + r * 9);
  for (let j = 0; j <= RINGS; j++) for (let i = 0; i < SEG; i++) {
    const a = ((i + 0.5 * (j % 2)) / SEG) * TAU, r = 1.12 * (j / RINGS), n = lobe(a, r), g = hash(j * 57 + i * 3.7), in0 = Math.min(1, Math.max(0, (0.44 + 0.05 * n - r) / 0.2)), out = Math.min(1, Math.max(0, (r - 0.62 - 0.07 * n) / 0.3));
    pos.push(Math.cos(a) * r, Math.max(-0.018, 0.034 * in0 + 0.02 - 0.034 * out * (1 + 0.25 * n) + 0.009 * (g - 0.5) * (r < 1 ? 1 : 0)), Math.sin(a) * r);
    c.copy(char).lerp(ash, in0 * (0.35 + 0.65 * g)).lerp(earth, out).multiplyScalar(0.7 + 0.6 * g); col.push(c.r, c.g, c.b);
    if (j < RINGS) { const p = j * SEG + i, q = j * SEG + ((i + 1) % SEG), P = p + SEG, Q = q + SEG; if (j % 2) idx.push(p, q, Q, p, Q, P); else idx.push(p, q, P, q, Q, P); }
  }
  const bed = new THREE.BufferGeometry();
  bed.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bed.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bed.setIndex(idx); bed.computeVertexNormals();
  k.painted(bed);
  /* logs laid like a star: bark at the far end, charred black where the fire has eaten them */
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3 + 0.24 * (hash(i + 20) - 0.5), r0 = 0.09 + 0.05 * hash(i + 11), r1 = 0.72 + 0.26 * hash(i + 3), y1 = 0.052, y0 = 0.13 + 0.05 * hash(i + 8), rad = 0.045 + 0.016 * hash(i + 5);
    const p = (t: number): [number, number, number] => [Math.cos(a) * (r1 + (r0 - r1) * t) + 0.012 * Math.sin(t * 7 + i), y1 + (y0 - y1) * t, Math.sin(a) * (r1 + (r0 - r1) * t)];
    k.stick(p(0), p(0.45), rad, rad * 0.97, shade(i % 2 ? 0x3e2e20 : 0x32261b, 0.85 + 0.3 * hash(i)), 7); k.stick(p(0.45), p(0.72), rad * 0.97, rad * 0.86, 0x120d0a, 7); k.stick(p(0.72), p(1), rad * 0.86, rad * 0.5, 0x060505, 6);
    k.stick(p(0.004), p(-0.004), rad * 0.9, rad * 0.9, 0x6e5638, 7);
  }
  /* embers: lumps of every size, the live ones in the middle, the dead ones about them */
  for (let i = 0; i < 28; i++) {
    const a = i * 2.39996, d = 0.045 * Math.sqrt(i) + 0.03 * hash(i + 60), live = lit && d < 0.17 + 0.05 * hash(i + 2);
    k.put(new THREE.IcosahedronGeometry(0.017 + 0.02 * hash(i + 31), 0).scale(1, 0.7, 1), live ? (i % 3 ? 0x8a1c06 : 0x3e0e05) : i % 2 ? 0x050404 : 0x1e1b18,
      [Math.cos(a) * d * 1.35, 0.045 + (live ? 0.02 : 0), Math.sin(a) * d * 1.35], [i, i * 2, 0], live ? (i < 4 ? 0.6 : 0.05 + 0.13 * hash(i + 90)) : 0);
  }
}
