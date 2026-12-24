/* field3d/room/shapes/narva.ts — things of the scene: Петергофское шоссе у Нарвских ворот, воскресенье 9 (22) января 1905 года (BOARD H-3).
   Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). What each shape follows (the scene's data
   says the same with its sources, data/eras/timemachine/bloody-sunday-1905.ts):

   - narva-portret: the large portrait of the tsar in a wide frame, raised on two poles by two old men (Gapon, «Записки», p. 71: «в широкой
     раме»; Gurevich, pp. 60, 62: the old men bore the tsar's portraits). What was painted, its size, its moulding and its poles are ours: a
     half-length of Nicholas II after the likeness record (likeness.ts), in the relief of a painting, a general's epaulettes and the blue
     ribbon of St Andrew.
   - narva-horugv: a church banner on its pole, without a stand, since it is borne; furled about the pole with a cord, (1) open: the cloth in
     three tails under a crossbar, a gilt border, an icon in the middle. Gapon, p. 71: «во втором ряду несли хоругви и образа». Its form is
     the common one of a church banner; the cloth's colour and the icon are ours.
   - narva-ikona: a household icon held before the breast: a board in a stamped metal cover, the Mother of God and the Child in its openings.
     Gapon, p. 71: an old woman gave her icon to her son of seventeen. Which icon it was he does not say: the subject and the cover are ours. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Feel, Shape } from '../props';
import { painted, TSAR } from '../painted';

const GILT = 0xb08a3c, GILT_LIGHT = 0xcfae5c, WOOD = 0x4a3020, CRIMSON = 0x7c1f1c, CORD = 0xd2b66a;

/** a cloth hung from a bar: `tails` cut below its length, a soft wave; its two sides */
function hung(k: Kit, w: number, top: number, long: number, tails: number, z: number, color: number): void {
  const g = new THREE.PlaneGeometry(1, 1, 20, 11), q = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < q.count; i++) {
    const u = q.getX(i), v = 0.5 - q.getY(i), x = u * w, y = v * (long + tails * Math.abs(Math.cos(3 * Math.PI * (u + 0.5) - Math.PI / 2)));
    q.setXYZ(i, x, -y, (0.016 * Math.sin(x * 9 - y * 3) + 0.01 * Math.sin(x * 21 + y * 5)) * v);
  }
  g.computeVertexNormals();
  k.put(g.clone(), color, [0, top, z + 0.003]).put(g.rotateY(Math.PI), color, [0, top, z - 0.003]);
}

export const SHAPES_NARVA: Record<string, Shape> = {
  /** the tsar's portrait on two poles; the men's hands are on the poles below the frame */
  'narva-portret': () => {
    const k = new Kit(), W = 1.5, H = 1.84, Y = 0.95, M = 0.13;
    for (const s of [-1, 1]) { k.cyl(0.021, 0.019, 1.9, WOOD, [s * 0.7, 0.95, 0], undefined, 12); k.box(0.07, 0.05, 0.05, 0x2c2622, [s * 0.7, 1.2, -0.03]).box(0.07, 0.05, 0.05, 0x2c2622, [s * 0.7, 1.75, -0.03]); }
    /* the back boards, the canvas, the wide frame in three steps with its corners */
    k.box(W - 0.1, H - 0.1, 0.02, 0x5a4632, [0, Y + H / 2, -0.05]).box(W - 2 * M + 0.02, H - 2 * M + 0.02, 0.012, 0x3b2f28, [0, Y + H / 2, -0.066]);
    for (const [grow, deep, z, tone] of [[0, 0.05, -0.085, GILT], [-0.035, 0.03, -0.118, GILT_LIGHT], [-0.085, 0.022, -0.104, 0x8a6a2c]] as const) {
      const w = W + 2 * grow, h = H + 2 * grow, m = M + grow > 0.06 ? M + grow - 0.02 : 0.04;
      for (const s of [-1, 1]) k.box(w, m, deep, tone, [0, Y + H / 2 + s * (h / 2 - m / 2), z]).box(m, h, deep, tone, [s * (w / 2 - m / 2), Y + H / 2, z]);
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.ball(0.05, GILT_LIGHT, [a * (W / 2 - 0.07), Y + H / 2 + b * (H / 2 - 0.07), -0.13], 1);
    /* a warmer light on the ground behind the head, as studio portraits have it */
    k.put(new THREE.CircleGeometry(0.46, 40).rotateY(Math.PI), 0x55463a, [0, Y + 1.16, -0.0735]);
    const bust = painted(TSAR, 1.16, 2.25, 0.6).translate(0, Y + M + 0.02, -0.0745);
    bust.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(bust.getAttribute('position').count), 1)); k.parts.push(bust);
    const chest = (y: number): number => Y + M + 0.02 + (y - 1.16) * 2.25;
    for (const s of [-1, 1]) {
      k.put(new THREE.SphereGeometry(0.085, 16, 8).scale(1.15, 0.42, 0.22), GILT_LIGHT, [s * 0.345, chest(1.405), -0.106], [0, 0, s * -0.3]);
      for (let i = 0; i < 6; i++) k.box(0.011, 0.06, 0.008, GILT, [s * (0.36 + i * 0.013), chest(1.365) - i * 0.012, -0.108], [0, 0, s * 0.1]);
    }
    /* the standing collar with its galloon, the breast buttoned to the neck */
    k.box(0.3, 0.02, 0.012, GILT_LIGHT, [0, chest(1.462), -0.108]);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.cyl(0.012, 0.012, 0.008, GILT_LIGHT, [s * 0.1, chest(1.2 + i * 0.047), -0.104], [Math.PI / 2, 0, 0], 10);
    /* the ribbon of St Andrew over the shoulder, three orders */
    k.box(0.085, 0.62, 0.006, 0x3c6088, [0.02, chest(1.28), -0.103], [0, 0, 0.72]);
    for (const [x, y] of [[-0.17, 1.27], [-0.1, 1.275], [-0.14, 1.235]] as const) k.cyl(0.02, 0.02, 0.007, GILT_LIGHT, [x, chest(y), -0.106], [Math.PI / 2, 0, 0], 12);
    return k.done();
  },
  /** a church banner, furled; (1) open */
  'narva-horugv': (s) => {
    const k = new Kit(), BAR = 2.46;
    k.cyl(0.0175, 0.0165, 2.72, WOOD, [0, 1.36, 0], undefined, 12);
    k.ball(0.042, GILT_LIGHT, [0, 2.75, 0]).box(0.022, 0.2, 0.014, GILT_LIGHT, [0, 2.87, 0]).box(0.12, 0.02, 0.014, GILT_LIGHT, [0, 2.905, 0]).box(0.06, 0.016, 0.014, GILT_LIGHT, [0, 2.945, 0]);
    k.cyl(0.012, 0.012, 0.86, GILT, [0, BAR, -0.014], [0, 0, Math.PI / 2], 10);
    for (const m of [-1, 1]) {
      k.ball(0.024, GILT_LIGHT, [m * 0.44, BAR, -0.014]).stick([m * 0.4, BAR + 0.01, -0.01], [0, 2.68, 0], 0.004, 0.004, CORD, 6);
      /* the tassels at the ends of the bar */
      k.stick([m * 0.44, BAR, -0.014], [m * 0.445, BAR - 0.24, -0.016], 0.004, 0.004, CORD, 6).lathe([[0.001, 0], [0.018, 0.004], [0.014, 0.07], [0.008, 0.09], [0.001, 0.1]], CORD, [m * 0.445, BAR - 0.33, -0.016], 0, 10);
    }
    if (!s) {
      k.lathe([[0.02, 0], [0.05, 0.05], [0.062, 0.25], [0.056, 0.5], [0.07, 0.75], [0.06, 0.98], [0.09, 1.1], [0.03, 1.16]], CRIMSON, [0, BAR - 1.17, -0.01], 0, 18);
      for (const y of [0.35, 0.8]) k.arc(0.066, 0.006, CORD, [0, BAR - 1.17 + y, -0.01], [Math.PI / 2, 0, 0], Math.PI * 2, 5, 22);
      return k.done();
    }
    hung(k, 0.78, BAR - 0.01, 1.08, 0.22, -0.03, GILT); hung(k, 0.7, BAR - 0.02, 1.02, 0.205, -0.037, CRIMSON); hung(k, 0.7, BAR - 0.02, 1.02, 0.205, -0.022, CRIMSON);
    k.box(0.37, 0.52, 0.008, GILT_LIGHT, [0, BAR - 0.46, -0.055]).box(0.31, 0.46, 0.006, 0xa88a50, [0, BAR - 0.46, -0.061]);
    k.put(new THREE.SphereGeometry(0.05, 16, 10).scale(0.9, 1.2, 0.16), 0xa8764a, [0, BAR - 0.37, -0.066]).ring(0.076, 0.007, GILT_LIGHT, [0, BAR - 0.365, -0.066]);
    k.put(new THREE.SphereGeometry(0.12, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.7, 0.09), 0x3a2a4a, [0, BAR - 0.67, -0.065]);
    return k.done();
  },
  /** a household icon in its metal cover, upright; its back a plain board with two battens */
  'narva-ikona': () => {
    const k = new Kit(), W = 0.3, H = 0.37, FACE = 0x9a6a42, SILVER = 0xb9a067;
    k.box(W, H, 0.026, 0x5a3c26, [0, H / 2, 0]); for (const y of [0.09, 0.28]) k.box(W - 0.02, 0.03, 0.012, 0x4a301e, [0, y, 0.018]);
    k.bevel(W - 0.006, H - 0.006, 0.008, 0.003, SILVER, [0, H / 2, -0.016]);
    /* the border's beads, the field sunk within it */
    k.box(W - 0.06, H - 0.07, 0.004, 0x8d763f, [0, H / 2, -0.0205]);
    for (let i = 0; i < 40; i++) { const t = (i / 40) * 2 * (W + H - 0.05), w = W - 0.03, h = H - 0.03, [x, y] = t < w ? [t - w / 2, 0] : t < w + h ? [w / 2, t - w] : t < 2 * w + h ? [w / 2 - (t - w - h), h] : [-w / 2, h - (t - 2 * w - h)]; k.box(0.0075, 0.0075, 0.0075, GILT_LIGHT, [x, 0.015 + Math.max(0, Math.min(h, y)), -0.0195], [0, 0, Math.PI / 4]); }
    /* the Mother: the veil as chased metal, the face in its opening; the Child on her arm; two halos */
    k.put(new THREE.SphereGeometry(0.105, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.75, 0.12), SILVER, [0, 0.05, -0.022]);
    k.put(new THREE.SphereGeometry(0.05, 18, 12).scale(1, 1.15, 0.22), SILVER, [-0.012, 0.248, -0.024]).put(new THREE.SphereGeometry(0.031, 16, 12).scale(0.86, 1.2, 0.24), FACE, [-0.01, 0.242, -0.033], [0, 0, 0.18]);
    k.ring(0.062, 0.0055, GILT_LIGHT, [-0.012, 0.25, -0.025]);
    k.put(new THREE.SphereGeometry(0.052, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.9, 1.6, 0.2), 0xc6ae70, [0.045, 0.09, -0.03]).put(new THREE.SphereGeometry(0.02, 14, 10).scale(0.9, 1.15, 0.3), FACE, [0.045, 0.185, -0.04]).ring(0.03, 0.004, GILT_LIGHT, [0.045, 0.188, -0.035]);
    for (const [x, y] of [[-0.05, 0.12], [0.07, 0.08]] as const) k.put(new THREE.SphereGeometry(0.014, 10, 8).scale(0.8, 1.3, 0.35), FACE, [x, y, -0.036]);
    return k.done();
  },
};
export const FEEL_NARVA: Record<string, Feel> = { 'narva-portret': 'wood', 'narva-horugv': 'cloth', 'narva-ikona': 'metal' };
