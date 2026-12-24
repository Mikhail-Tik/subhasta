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
     Gapon, p. 71: an old woman gave her icon to her son of seventeen. Which icon it was he does not say: the subject and the cover are ours.
   Of the hall of the Narva section (data/eras/timemachine/narva-otdel-1905.ts):
   - narva-afisha: the large notice on the door calling all to the Winter Palace (Gapon, p. 70); its lines are drawn as bars, not read.
   - narva-mesto: the paler place on the wall where the portrait had hung, its nail holes and a cobweb's edge of dust: ours.
   - narva-podpisi: sheets of signatures under the petition (Gurevich, p. 60), (1) turned over: strokes and crosses, no name is read.
   - narva-posobie: silver and copper of the strikers' relief on its list (Gurevich, p. 60); the coins' faces are not drawn.
   - narva-kraska: a tin pail of black paint with its brush, the stick wiped on its rim (the flag's letters, Gurevich, p. 60): ours. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Feel, Shape } from '../props';
import { painted, TSAR } from '../painted';

const GILT = 0xb08a3c, GILT_LIGHT = 0xcfae5c, WOOD = 0x4a3020, CRIMSON = 0x7c1f1c, CORD = 0xd2b66a;

/** a fixed scatter in [0, 1) */
const hash = (n: number): number => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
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
  /** a large notice, printed by hectograph, pinned at its corners to a board */
  'narva-afisha': () => {
    const k = new Kit(), W = 0.62, H = 0.86, at = (x: number, y: number, w: number, h: number): void => { k.box(w, h, 0.001, 0x3a2c4a, [x, y, -0.0065]); };
    k.box(W + 0.05, H + 0.05, 0.01, 0x5e4a36, [0, H / 2 + 0.026, 0.004]).box(W, H, 0.003, 0xe3dac2, [0, H / 2, -0.004]);
    for (const a of [-1, 1]) for (const b of [0.03, H - 0.03]) k.cyl(0.006, 0.006, 0.004, 0x2c2c2e, [a * (W / 2 - 0.03), b, -0.007], [Math.PI / 2, 0, 0], 8);
    for (const [y, w, h] of [[0.76, 0.46, 0.05], [0.68, 0.34, 0.036]] as const) for (let i = 0; i < 9; i++) at(-w / 2 + (w * (i + 0.5)) / 9, y, (w / 9) * 0.7, h);
    for (let r = 0; r < 13; r++) { let x = -0.25; const y = 0.6 - r * 0.036, end = r % 5 === 4 ? 0.05 : 0.25; for (let i = 0; x < end; i++) { const w = 0.022 + 0.045 * hash(r * 7.1 + i * 3.3); at(x + w / 2, y, Math.min(w, end - x + 0.01), 0.0095); x += w + 0.012; } }
    at(0, 0.09, 0.3, 0.022);
    return k.done();
  },
  /** the paler place where a picture hung; a line of dust along its foot, the holes of its nails */
  'narva-mesto': () => {
    const k = new Kit(), W = 1.5, H = 1.84;
    k.box(W, H, 0.003, 0xe6dcbc, [0, H / 2, 0]);
    k.box(W + 0.02, 0.012, 0.002, 0x9a8e70, [0, 0.0, -0.001]); for (const s of [-1, 1]) k.box(0.01, H, 0.002, 0xb0a482, [s * W / 2, H / 2, -0.001]);
    k.box(W, 0.02, 0.002, 0x8f8468, [0, H + 0.008, -0.001]);
    for (const [x, y] of [[-0.45, 1.72], [0.45, 1.7], [0.42, 1.66]] as const) k.cyl(0.006, 0.006, 0.003, 0x3a3024, [x, y, -0.002], [Math.PI / 2, 0, 0], 8);
    return k.done();
  },
  /** sheets of names; (1) the top one turned */
  'narva-podpisi': (s) => {
    const k = new Kit(), INK = 0x2a2a3c;
    const sheet = (y: number, x: number, turn: number, seed: number): void => { k.group((g) => {
      g.box(0.22, 0.0012, 0.35, 0xe9e2cf, [0, 0, 0]);
      for (let c = 0; c < 2; c++) for (let r = 0; r < 17; r++) {
        if (seed + r + c * 17 > 58) continue;
        const h = hash(seed * 3.1 + r * 1.7 + c * 9.1), z = -0.155 + r * 0.0185, x0 = -0.098 + c * 0.104;
        /* a name as its hand runs, or the three crosses of one who cannot write */
        if (h < 0.22) for (let i = 0; i < 3; i++) for (const t of [0.7, -0.7]) g.box(0.009, 0.0006, 0.0013, INK, [x0 + 0.008 + i * 0.012, 0.0009, z], [0, t, 0]);
        else for (let i = 0; i < 3 + h * 5; i++) g.box(0.008 + 0.006 * hash(r + i * 2.3 + seed), 0.0006, 0.0014, INK, [x0 + 0.005 + i * 0.0105, 0.0009, z + 0.0022 * Math.sin(i * 2.4 + r)], [0, 0.5 * Math.sin(i * 1.9 + seed), 0]);
      }
    }, [x, y, 0], [0, turn, 0]); };
    for (let i = 0; i < 5; i++) k.box(0.22, 0.0012, 0.35, 0xe2dac4, [0.002 * (i % 3), 0.0008 + i * 0.0015, 0.003 * (i % 2)], [0, 0.02 * (i % 3) - 0.02, 0]);
    sheet(0.009, 0, 0.01, 4); if (s) { sheet(0.0106, 0, -0.03, 21); k.box(0.22, 0.0012, 0.35, 0xe6dfca, [-0.24, 0.001, 0.01], [0, 0.09, 0]); } else sheet(0.0025, 0.26, -0.14, 43);
    /* the inkwell and the pen beside them */
    k.lathe([[0.001, 0], [0.032, 0], [0.034, 0.006], [0.03, 0.034], [0.016, 0.042], [0.017, 0.05], [0.013, 0.05], [0.012, 0.044], [0.001, 0.044]], 0x39424a, [-0.18, 0, -0.13], 0, 20);
    k.stick([-0.13, 0.006, -0.16], [-0.14, 0.006, 0.02], 0.0035, 0.0028, 0x6a4426, 8).stick([-0.14, 0.006, 0.02], [-0.1412, 0.003, 0.05], 0.0022, 0.0006, 0x8a8a8c, 6);
    return k.done();
  },
  /** the relief money: little piles of silver and copper on a list */
  'narva-posobie': () => {
    const k = new Kit(), SILVER = 0xb9b9b2, COPPER = 0x8a4e2c;
    k.box(0.24, 0.0012, 0.33, 0xe6dfca, [0, 0.0006, 0]); for (let r = 0; r < 14; r++) { k.flat(0.12 * (0.6 + 0.4 * hash(r)), 0.0016, 0x34343c, [-0.045, 0.0014, -0.14 + r * 0.02]).flat(0.03, 0.0016, 0x34343c, [0.075, 0.0014, -0.14 + r * 0.02]); }
    const pile = (x: number, z: number, n: number, r: number, c: number): void => { for (let i = 0; i < n; i++) k.cyl(r, r, 0.0021, c, [x + 0.0016 * Math.sin(i * 2.7 + x * 90), 0.0022 + i * 0.0024, z + 0.0016 * Math.cos(i * 1.9)], undefined, 18); };
    pile(0.17, -0.1, 9, 0.0168, SILVER); pile(0.21, -0.09, 6, 0.0168, SILVER); pile(0.175, -0.05, 11, 0.0135, SILVER); pile(0.215, -0.04, 7, 0.0108, SILVER);
    pile(0.17, 0.01, 8, 0.016, COPPER); pile(0.212, 0.012, 5, 0.014, COPPER); pile(0.19, 0.055, 4, 0.012, COPPER);
    for (const [x, z, r, c] of [[0.14, 0.09, 0.0168, SILVER], [0.2, 0.1, 0.0135, SILVER], [0.16, 0.125, 0.016, COPPER], [0.225, 0.075, 0.012, COPPER]] as const) k.cyl(r, r, 0.0021, c, [x, 0.0012, z], undefined, 18);
    return k.done();
  },
  /** a pail of black paint, the brush across it */
  'narva-kraska': () => {
    const k = new Kit(), TIN = 0x7a7c7a, PAINT = 0x17171a;
    k.lathe([[0.001, 0], [0.085, 0], [0.088, 0.006], [0.112, 0.2], [0.117, 0.204], [0.117, 0.212], [0.111, 0.21], [0.106, 0.2], [0.1, 0.12], [0.001, 0.12]], TIN, [0, 0, 0], 0, 28);
    k.cyl(0.1005, 0.1005, 0.003, PAINT, [0, 0.122, 0], undefined, 28); k.arc(0.113, 0.0025, 0x4a4a4a, [0, 0.206, 0], [0.5, 0, 0], Math.PI, 5, 24);
    /* runs of paint over the rim, spots on the board */
    for (const [a, h] of [[0.4, 0.09], [0.9, 0.05], [2.7, 0.12], [3.4, 0.06]] as const) k.box(0.012, h, 0.004, PAINT, [Math.cos(a) * (0.113 - 0.012 * h), 0.205 - h / 2, Math.sin(a) * (0.113 - 0.012 * h)], [0, Math.PI / 2 - a, 0]);
    for (const [x, z, r] of [[0.17, 0.05, 0.012], [0.15, -0.08, 0.008], [-0.16, 0.09, 0.01], [0.2, 0.0, 0.006]] as const) k.cyl(r, r, 0.0015, PAINT, [x, 0.001, z], undefined, 12);
    k.stick([-0.17, 0.235, 0.02], [0.1, 0.214, -0.01], 0.01, 0.012, 0x8a6a44, 10).box(0.045, 0.02, 0.05, 0x5a5a5c, [0.115, 0.213, -0.012]).box(0.055, 0.017, 0.048, PAINT, [0.162, 0.209, -0.017], [0, 0.05, -0.1]);
    return k.done();
  },
};
export const FEEL_NARVA: Record<string, Feel> = { 'narva-portret': 'wood', 'narva-horugv': 'cloth', 'narva-ikona': 'metal', 'narva-afisha': 'paper', 'narva-mesto': 'stone', 'narva-podpisi': 'paper', 'narva-posobie': 'metal', 'narva-kraska': 'metal' };
