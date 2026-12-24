/* field3d/room/gallery.ts — what stands in a collector's house (schema 2.20): four draped bronzes for the corners of a hall
   (sculpt.ts; a type of about 1910, no particular statue copied), a grand piano, a Viennese chair. Metres, base at y = 0, front −z. */

import * as THREE from 'three';
import { Kit } from './props';
import { standingBronze } from './sculpt';

const H = Math.PI / 2;

const cast = (pose: 0 | 1 | 2 | 3) => () => {
  const g = standingBronze(pose), k = new Kit().put(g.toNonIndexed(), 0x5a4630, [0, 0.62, 0]);
  g.dispose();
  /* the pedestal: a square block of grey stone with a base and a cap */
  return k.box(0.62, 0.08, 0.62, 0x8f8a7f, [0, 0.04, 0]).box(0.54, 0.48, 0.54, 0xa29d91, [0, 0.32, 0]).box(0.6, 0.06, 0.6, 0x8f8a7f, [0, 0.59, 0]).done();
};
export const bronzeGarland = cast(1), bronzeApples = cast(2), bronzeStill = cast(0), bronzeRaised = cast(3);

export function pianoGeometry(): THREE.BufferGeometry {
  const k = new Kit(), B = 0x15120f, L = 2.1;
  /* the case: the keyboard to −z, the curve on the right, the lid down */
  const s = new THREE.Shape();
  s.moveTo(-0.74, 0); s.lineTo(0.74, 0); s.lineTo(0.74, 0.62); s.bezierCurveTo(0.72, 1.05, 0.3, 1.05, 0.22, 1.5); s.bezierCurveTo(0.16, 1.95, -0.1, L, -0.4, L); s.bezierCurveTo(-0.62, L, -0.74, 1.98, -0.74, 1.7); s.closePath();
  const slab = (h: number, grow: number) => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: grow, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 14 }).rotateX(H).translate(0, h, -0.8);
  k.put(slab(0.27, 0.004), B, [0, 0.66, 0]).put(slab(0.018, 0.018), 0x1c1814, [0, 0.95, 0]);
  k.box(1.48, 0.06, 0.24, B, [0, 0.7, -0.9]).box(1.3, 0.016, 0.15, 0xe9e4d4, [0, 0.738, -0.9]).box(0.09, 0.1, 0.24, B, [-0.7, 0.77, -0.9]).box(0.09, 0.1, 0.24, B, [0.7, 0.77, -0.9]);
  for (let i = 0; i < 52; i++) { if (![2, 6].includes(i % 7)) k.box(0.012, 0.014, 0.09, 0x0e0c0a, [-0.638 + i * 0.025 + 0.0125, 0.752, -0.868]); if (i % 2) k.box(0.0012, 0.017, 0.15, 0x9a9484, [-0.65 + i * 0.025, 0.738, -0.9]); }
  k.box(1.3, 0.2, 0.02, B, [0, 0.86, -0.77]);
  for (const [x, z] of [[-0.62, -0.62], [0.62, -0.62], [-0.32, 1.02]] as const) k.lathe([[0.03, 0.05], [0.045, 0.1], [0.035, 0.3], [0.06, 0.55], [0.075, 0.67]], B, [x, 0, z], 0, 14).ball(0.03, 0xa8803c, [x, 0.03, z]);
  k.box(0.2, 0.5, 0.05, B, [0, 0.4, -0.45]).box(0.24, 0.05, 0.12, B, [0, 0.13, -0.45]);
  for (const x of [-0.06, 0.06]) k.box(0.035, 0.012, 0.13, 0xb08a42, [x, 0.12, -0.55]);
  return k.done();
}

/** a bent-wood chair: a round seat, a back of two hoops */
export function chairGeometry(): THREE.BufferGeometry {
  const k = new Kit(), W = 0x5a3a24;
  k.cyl(0.21, 0.205, 0.03, W, [0, 0.455, 0], undefined, 28).cyl(0.17, 0.17, 0.034, 0xb99a62, [0, 0.4575, 0], undefined, 28);
  const tube = (p: [number, number, number][], r: number) => k.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((v) => new THREE.Vector3(...v))), 24, r, 7), W, [0, 0, 0]);
  tube([[-0.19, 0, 0.21], [-0.17, 0.45, 0.17], [-0.17, 0.78, 0.23], [0, 0.93, 0.26], [0.17, 0.78, 0.23], [0.17, 0.45, 0.17], [0.19, 0, 0.21]], 0.015);
  tube([[-0.1, 0.46, 0.18], [-0.1, 0.72, 0.225], [0, 0.82, 0.24], [0.1, 0.72, 0.225], [0.1, 0.46, 0.18]], 0.011);
  for (const s of [-1, 1]) k.stick([s * 0.15, 0.45, -0.14], [s * 0.18, 0, -0.18], 0.016, 0.013, W, 8);
  k.ring(0.17, 0.009, W, [0, 0.24, 0], [H, 0, 0]);
  return k.done();
}
