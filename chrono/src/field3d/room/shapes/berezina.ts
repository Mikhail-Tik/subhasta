/* field3d/room/shapes/berezina.ts — things one takes into the hand for the scene: Березина у Студянки, 16 (28) ноября 1812 года, у
   моста для обозов и на русской батарее за ручьём. Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0,
   front towards −z). Registered in SCENE_SHAPES by shapes/index.ts. What each shape follows (the scene's data says the same with
   its sources, data/eras/timemachine/berezina-1812.ts):

   - ber-crampon: an iron cramp, hand-forged out of a wheel's tyre: a flat bar with its two ends drawn to points, lying on its back;
     (1) driven home into a short piece of beam. Éblé kept «un caisson rempli de fers de roues abandonnées, dont à tout hasard il
     avait fait forger des crampons» (Ségur, t. II, p. 321). Its size and make — the type of the time, ours.
   - ber-log: a log of a hut of Studyanka, the notch at its end where the next round lay, charred underneath; (1) in the fire, its
     end in embers. The village was taken down for the bridges and the fires (Михайловский-Данилевский, ч. 4, с. 158; Ségur, p. 341).
   - ber-axe: a carpenter's axe, its blade bearded, the haft worn; (1) its edge on a beam, a fresh chip beside it. «A Smolensk il
     avait fait prendre à chaque ouvrier un outil et quelques clameaux» (Ségur, p. 321). The axe's make: ours.
   - ber-bread: a hard crust of black bread on a scrap of cloth; (1) broken in two. The stragglers would not go on, «надеясь найти
     где-либо кусок хлеба» (Богданович, т. 3, с. 268). The bread: ours.
   - ber-plan: the crossing on a sheet, north up: the Berezina from Veselovo down to Stakhov, Studyanka and the two bridges, the road
     to Zembin through the forest and the road to Borisov, Victor before Studyanka, Wittgenstein beyond the stream, Ney and Oudinot
     on the right bank before Stakhov, Chichagov at Stakhov; (1) a red arrow from the bridges up the Zembin road — the one way out
     left. Put by the pixels of plan № 93 of part 4 (the scan's leaf 192, 10,1 m a pixel), simplified: not a copy.
   - ber-sketchbook: an officer's album open on a watercolour: a grey sky, the white bank, the dark river, two bridges on trestles,
     the crowd as specks; (1) the next leaf turned, the date written under the picture. After the sheet of Christian von Martens,
     «Übergang über die Beresina», 28 November 1812 (Stuttgart, J 56 Bü 5): a hand's impression of it, not a copy. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const IRON = 0x34322f, IRON_EDGE = 0x5a5650, STEEL = 0x8a8c8e, BEAM = 0x6a5440, BEAM_END = 0x9a8060, LOG = 0x6e5a44, BARK = 0x4a3e32;
const CHAR = 0x1e1a18, EMBER = 0xff6a20, HAFT = 0x8a6a46, CHIP = 0xc8a878, CRUST = 0x3a2a1e, CRUMB = 0x6a5038, RAG = 0x8a8070;
const PAPER = 0xe8dfc6, INK = 0x2e2a24, RIVER = 0x6a8494, RED = 0xa8302a, RU = 0x2a2a2a, FR = 0x3a4e86, TOWN = 0x8a6a4a, WOOD = 0x8c9a70;
const LEAF = 0xefe6d2, COVER = 0x3a2e28, SKY_W = 0x9aa0a6, SNOW_W = 0xf2f2ee, RIVER_W = 0x4e5a62, SPECK = 0x2a2a2a;

/** a line of flat strokes over the sheet's face (points x, z), dashed if asked */
function line(k: Kit, pts: [number, number][], y: number, w: number, color: number, dashed = false) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!;
    const len = Math.hypot(bx - ax, bz - az), n = dashed ? Math.max(1, Math.round(len / 0.01)) : 1;
    for (let j = 0; j < n; j++) {
      if (dashed && j % 2) continue;
      const a = j / n, b = (j + 1) / n, x0 = ax + (bx - ax) * a, z0 = az + (bz - az) * a, x1 = ax + (bx - ax) * b, z1 = az + (bz - az) * b;
      k.flat(Math.hypot(x1 - x0, z1 - z0) + w * 0.6, w, color, [(x0 + x1) / 2, y, (z0 + z1) / 2], [0, Math.atan2(-(z1 - z0), x1 - x0), 0]);
    }
  }
}

export const SHAPES_BEREZINA: Record<string, Shape> = {
  /** an iron cramp out of a wheel's tyre: a bar whose ends are drawn to points, lying on its back; (1) driven into a piece of beam */
  'ber-crampon': (s) => {
    const k = new Kit();
    if (s) {
      k.box(0.34, 0.11, 0.12, BEAM, [0, 0.055, 0]);
      for (const x of [-0.17, 0.17]) k.box(0.002, 0.11, 0.12, BEAM_END, [x, 0.055, 0]);
      k.box(0.24, 0.016, 0.028, IRON, [0, 0.118, 0], [0, 0, 0.02]);
      k.box(0.22, 0.003, 0.02, IRON_EDGE, [0, 0.1275, 0]);
      for (const x of [-0.115, 0.115]) k.box(0.022, 0.006, 0.03, IRON, [x, 0.112, 0]);
      return k.done();
    }
    k.box(0.24, 0.016, 0.028, IRON, [0, 0.008, 0], [0, 0, 0.02]);
    k.box(0.22, 0.003, 0.02, IRON_EDGE, [0, 0.0175, 0]);
    /* the two legs turned up and drawn to points: it lies on its back */
    for (const x of [-0.115, 0.115]) k.put(new THREE.ConeGeometry(0.014, 0.075, 4, 1), IRON, [x, 0.052, 0]);
    return k.done();
  },

  /** a log of a hut: round, the bark in strips, a notch near one end, charred along its underside; (1) its end in embers */
  'ber-log': (s) => {
    const k = new Kit(), r = 0.11, len = 1.1, y = r;
    k.cyl(r, r * 0.92, len, LOG, [0, y, 0], [0, 0, Math.PI / 2], 14);
    for (let i = 0; i < 5; i++) k.box(len * (0.3 + 0.12 * i), 0.012, 0.05, BARK, [-0.1 + 0.05 * i, y + r * 0.97, -0.04 + 0.025 * i], [0.08 * i, 0, 0]);
    /* the notch where the next round of logs lay, and the cut end */
    k.box(0.13, 0.05, r * 2.05, BEAM_END, [len / 2 - 0.16, y + r - 0.02, 0]);
    k.cyl(r * 0.9, r * 0.9, 0.004, BEAM_END, [len / 2 + 0.002, y, 0], [0, 0, Math.PI / 2], 14);
    k.box(len * 0.8, 0.02, 0.12, CHAR, [-0.05, 0.012, 0]);
    if (s) {
      k.ball(r * 0.95, EMBER, [-len / 2 + 0.03, y, 0], 1, 0.9);
      k.ball(r * 0.6, 0xffb347, [-len / 2 - 0.02, y + 0.03, 0], 1, 1);
    } else k.cyl(r * 0.9, r * 0.9, 0.004, CHAR, [-len / 2 - 0.002, y, 0], [0, 0, Math.PI / 2], 14);
    return k.done();
  },

  /** a carpenter's axe lying on its side; (1) its edge set in a beam, a fresh chip by it */
  'ber-axe': (s) => {
    const k = new Kit();
    if (s) {
      k.box(0.5, 0.14, 0.16, BEAM, [0, 0.07, 0]);
      k.box(0.07, 0.004, 0.04, CHIP, [0.16, 0.142, 0.05], [0, 0.4, 0]);
      /* the head in the wood, the haft rising from it at a slant */
      k.box(0.03, 0.06, 0.12, IRON, [-0.05, 0.16, 0]);
      k.stick([-0.05, 0.17, 0.05], [-0.05, 0.52, 0.34], 0.017, 0.014, HAFT, 8);
      return k.done();
    }
    const y = 0.018;
    k.stick([-0.32, y, 0], [0.24, y, 0], 0.017, 0.014, HAFT, 8);
    /* the head: the poll, the cheek, the bearded blade drawn down towards the haft */
    k.box(0.07, 0.03, 0.05, IRON, [0.24, y, 0]);
    k.put(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0.025), new THREE.Vector2(0.15, 0.06), new THREE.Vector2(0.16, -0.09),
      new THREE.Vector2(0.05, -0.05), new THREE.Vector2(0, -0.025)])).rotateX(-Math.PI / 2), IRON, [0.27, y + 0.016, 0]);
    k.box(0.012, 0.002, 0.15, STEEL, [0.425, y + 0.017, -0.012]);
    return k.done();
  },

  /** a hard crust of black bread on a scrap of cloth; (1) broken in two */
  'ber-bread': (s) => {
    const k = new Kit();
    k.box(0.22, 0.003, 0.18, RAG, [0, 0.0015, 0], [0, 0.2, 0]);
    if (s) {
      for (const [x, t] of [[-0.045, 0.4], [0.05, -0.3]] as [number, number][]) {
        k.ball(0.045, CRUST, [x, 0.03, 0], 0.6);
        k.box(0.004, 0.04, 0.07, CRUMB, [x + (x < 0 ? 0.04 : -0.04), 0.028, 0], [0, t, 0]);
      }
      return k.done();
    }
    k.put(new THREE.SphereGeometry(0.06, 14, 10).scale(1.4, 0.55, 1), CRUST, [0, 0.032, 0]);
    k.box(0.05, 0.003, 0.012, CRUMB, [0.03, 0.064, 0.01], [0, 0.6, 0]);
    return k.done();
  },

  /** the crossing on a sheet, north up, after plan № 93 (the scan's pixels, 10,1 m a pixel); (1) the way out up the Zembin road */
  'ber-plan': (s) => {
    const k = new Kit(), W = 0.36, D = 0.5, top = 0.0042, S = 0.00034;
    const P = (x: number, y: number): [number, number] => [(x - 470) * S, (y - 880) * S];
    const L = (pts: [number, number][]): [number, number][] => pts.map(([x, y]) => P(x, y));
    k.box(W, 0.003, D, PAPER, [0, 0.0015, 0]);
    k.box(W - 0.02, 0.0005, 0.002, INK, [0, top, -D / 2 + 0.012]).box(W - 0.02, 0.0005, 0.002, INK, [0, top, D / 2 - 0.012]);
    k.box(0.002, 0.0005, D - 0.02, INK, [-W / 2 + 0.012, top, 0]).box(0.002, 0.0005, D - 0.02, INK, [W / 2 - 0.012, top, 0]);
    /* the forests: on the right bank through which the road to Zembin runs, and beyond the heights of the left */
    for (const [x0, y0, n] of [[130, 420, 9], [120, 900, 11], [180, 1300, 7], [700, 640, 6], [760, 1050, 8], [560, 1180, 6]] as [number, number, number][])
      for (let i = 0; i < n; i++) { const [x, z] = P(x0 + (i % 3) * 38, y0 + Math.floor(i / 3) * 40); k.flat(0.007, 0.007, WOOD, [x, top + 0.0005, z], [0, 0.7, 0]); }
    /* the Berezina from Veselovo down past Studyanka to Stakhov */
    line(k, L([[380, 250], [395, 320], [385, 420], [368, 500], [360, 580], [375, 650], [385, 700], [400, 770], [395, 860], [388, 960], [365, 1060],
      [330, 1160], [310, 1260], [302, 1360], [320, 1460], [330, 1520]]), top + 0.0006, 0.006, RIVER);
    /* the stream before Victor's front, in its bushes */
    line(k, L([[410, 765], [470, 752], [560, 742], [640, 752], [720, 762], [820, 748], [900, 742]]), top + 0.0006, 0.0018, RIVER);
    /* Studyanka on the slope, and the two bridges two hundred sazhens apart */
    { const [x, z] = P(438, 692); k.box(0.012, 0.0006, 0.016, TOWN, [x, top + 0.0006, z]); }
    for (const y of [668, 710]) line(k, L([[368, y], [402, y + 2]]), top + 0.0009, 0.0024, INK);
    /* the roads: to Zembin over the marsh and through the forest; to Borisov along the left bank; Stakhov to Brili */
    line(k, L([[372, 690], [330, 660], [290, 645], [272, 560], [270, 420], [268, 250]]), top + 0.0007, 0.0024, INK);
    line(k, L([[470, 715], [560, 860], [640, 980], [690, 1100], [700, 1300], [690, 1500]]), top + 0.0007, 0.0024, INK);
    line(k, L([[290, 645], [262, 760], [248, 960], [238, 1200], [225, 1430]]), top + 0.0007, 0.0024, INK);
    /* the villages: Veselovo, Brili, Zanivki, Bychi, Stakhov */
    for (const [x0, y0] of [[512, 268], [300, 640], [292, 775], [690, 952], [120, 1450]] as [number, number][]) { const [x, z] = P(x0, y0); k.box(0.008, 0.0006, 0.006, TOWN, [x, top + 0.0007, z]); }
    /* Victor before Studyanka; Wittgenstein beyond the stream; Ney and Oudinot before Stakhov on the right bank; Chichagov at Stakhov */
    for (const [x0, y0] of [[480, 650], [540, 640], [600, 660], [470, 700], [560, 715], [640, 712]] as [number, number][]) { const [x, z] = P(x0, y0); k.box(0.012, 0.0008, 0.003, FR, [x, top + 0.001, z]); }
    for (const [x0, y0] of [[470, 815], [540, 800], [620, 820], [600, 880], [660, 860], [640, 940]] as [number, number][]) { const [x, z] = P(x0, y0); k.box(0.012, 0.0008, 0.003, RU, [x, top + 0.001, z]); }
    for (const [x0, y0] of [[230, 700], [250, 760], [215, 820], [270, 830]] as [number, number][]) { const [x, z] = P(x0, y0); k.box(0.012, 0.0008, 0.003, FR, [x, top + 0.001, z]); }
    for (const [x0, y0] of [[160, 1380], [210, 1400], [150, 1430], [240, 1440]] as [number, number][]) { const [x, z] = P(x0, y0); k.box(0.012, 0.0008, 0.003, RU, [x, top + 0.001, z]); }
    /* the Russian battery against Victor's right flank */
    { const [x, z] = P(478, 808); for (let i = 0; i < 5; i++) k.box(0.0012, 0.0008, 0.006, RU, [x - 0.006 + i * 0.003, top + 0.0011, z]); }
    /* the north arrow */
    k.put(new THREE.ConeGeometry(0.006, 0.022, 3).rotateX(-Math.PI / 2), INK, [W / 2 - 0.035, top + 0.001, -D / 2 + 0.05]);
    if (s) {
      line(k, L([[385, 690], [330, 660], [290, 645], [272, 560], [270, 430]]), top + 0.0012, 0.004, RED);
      { const [x, z] = P(270, 410); k.put(new THREE.ConeGeometry(0.009, 0.022, 3).rotateX(-Math.PI / 2), RED, [x, top + 0.0013, z]); }
    }
    return k.done();
  },

  /** an officer's album open on a watercolour of the crossing; (1) the date under it */
  'ber-sketchbook': (s) => {
    const k = new Kit(), w = 0.24, d = 0.16, y = 0.012;
    k.box(w * 2 + 0.012, 0.01, d + 0.012, COVER, [0, 0.005, 0]);
    k.box(w, 0.003, d, LEAF, [-w / 2 - 0.002, y, 0]).box(w, 0.003, d, LEAF, [w / 2 + 0.002, y, 0]);
    /* the picture on the right leaf: the sky, the bank in snow, the river, two bridges on trestles, specks of people */
    const cx = w / 2 + 0.002, top = y + 0.0018;
    k.flat(w * 0.86, d * 0.36, SKY_W, [cx, top, -d * 0.21]);
    k.flat(w * 0.86, d * 0.18, RIVER_W, [cx, top + 0.0002, d * 0.06]);
    k.flat(w * 0.86, d * 0.22, SNOW_W, [cx, top + 0.0002, d * 0.26]);
    for (const [z, l] of [[0.0, 0.17], [0.03, 0.2]] as [number, number][]) {
      k.flat(l, 0.0026, INK, [cx + 0.01, top + 0.0004, z], [0, 0.18, 0]);
      for (let i = 0; i < 9; i++) k.flat(0.0012, 0.008, INK, [cx - 0.07 + i * 0.019, top + 0.0004, z + 0.006 - i * 0.0035]);
    }
    for (let i = 0; i < 26; i++) k.flat(0.0026, 0.0026, SPECK, [cx - 0.09 + ((i * 37) % 100) / 100 * 0.18, top + 0.0005, d * 0.16 + ((i * 53) % 10) * 0.004]);
    if (s) for (let i = 0; i < 3; i++) k.flat(0.04 - i * 0.008, 0.0015, INK, [cx - 0.06 + i * 0.06, top + 0.0005, d * 0.43]);
    else k.flat(w * 0.7, d * 0.7, LEAF, [-w / 2 - 0.002, y + 0.0016, 0]);
    return k.done();
  },
};

export const FEEL_BEREZINA: Record<string, Feel> = {
  'ber-crampon': 'metal', 'ber-log': 'wood', 'ber-axe': 'metal', 'ber-bread': 'cloth', 'ber-plan': 'paper', 'ber-sketchbook': 'paper',
};
