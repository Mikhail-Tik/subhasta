/* field3d/room/shapes/maloyaroslavets.ts — things one takes into the hand for the scene: Малоярославец, вечер 12 (24) октября 1812
   года, у Калужской заставы. Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z).
   Registered in SHAPES by shapes/index.ts. What each shape follows (the scene's data says the same with its sources,
   data/eras/timemachine/maloyaroslavets-1812.ts):

   - mal-canister: a round of canister for a field gun: a tin case on a wooden sabot, the lid on; (1) the lid off, the iron balls
     packed inside. Colonel Kozen «приказал… зарядить на месте 4 орудия картечами» and galloped with them to the Kaluga gate
     (Михайловский-Данилевский, ч. 3, с. 287). The make — the type of the time, ours: the sources read do not describe it.
   - mal-linstock: a gunner's linstock (пальник): a wooden staff with an iron head holding the slow match; (1) the match lit, its end
     glowing. The type, ours.
   - mal-ball: an iron round shot lying in the trodden earth. The corps stood on the new Kaluga road «под неприятельскими ядрами,
     перелетавшими через Князя Кутузова» (там же, с. 288). Its calibre is not recorded: ours.
   - mal-bayonet: a socket bayonet lying on the ground: the socket, the neck, the three-edged blade. «Софийский и Либавский несколько
     раз без выстрелов кидались в штыки» (там же, с. 284). The pattern, ours.
   - mal-note: a note folded small, a stub of pencil beside it; (1) unfolded, the grey pencil lines. Dokhturov's report to Kutuzov
     «писанное карандашом из Спасского» (там же, с. 281, сноска). Its words are not printed: the lines are no text.
   - mal-plan: the battle on a sheet, north up: the Luzha round the town from the north, the bridge, the roads to Borovsk, Kaluga
     and Serpukhov, the Russian lines to the south, the French on the heights of the left bank; (1) a red arrow north — the way
     Napoleon will have to take. Drawn after plan № 61 of the atlas to part 3 (лист в скане), simplified: not a copy.
   - mal-bench: a plain wooden bench. On the halt five versts short of the town Kutuzov «сел посреди колонн на скамейку»
     (там же, с. 286). This bench is ours.
   - mal-notebook (B-46): an officer's pocket notebook bound in green leather, a pencil in its loop; (1) open on pencil lines and
     a hasty sketch: the town on its hill burning, smoke over it. Glinka, in the vanguard, wrote of Maloyaroslavets «В глазах наших
     сгорел и разрушился Малый Ярославец» and of his notes «если останусь жив и записная книжка моя уцелеет» («Письма русского
     офицера», письмо 23 октября 1812 г.; М.: Правда, 1990, с. 88). The book and its pages: ours.
   - mal-suma (B-51): a grenadier's cartridge box of the 1808 regulation lying on its back by the bivouac fire, its white belt in a
     loose loop beside it: black glossy leather, the lid 5¾ × 4¼ вершка with the brass grenade of three flames of a grenadier company
     (Висковатов, ч. 10, 1900, с. 211); (1) the lid thrown back on the paper cartridges standing in their wooden block. The box's
     depth, the block and the cartridges: ours. */

import * as THREE from 'three';
import { Kit } from '../props';
import { bicorne } from '../figure';
import type { Shape, Feel } from '../props';

const TIN = 0x9a9890, IRON = 0x2b2a28, IRON2 = 0x3a3834, WOOD = 0x7a5838, OAK = 0x5e4630, PAPER = 0xe8dfc6, LEAD = 0x6c6a66;
type V3 = [number, number, number];
const RIVER = 0x6a8494, INK = 0x2e2a24, RED = 0xa8302a, RU = 0x2f4a30, FR = 0x3a4e86, TOWN = 0x8a6a4a, FIELD = 0xd8cba6, HACH = 0x9a8a6a;
const MATCH = 0x8a7a5a, EMBER = 0xff6a20;
const COVER = 0x2f4a36, COVER_EDGE = 0x22362a, LEAF_PAPER = 0xefe6cf, PENCIL = 0x5e5a54, PENCIL_WOOD = 0x9a3a2a, PENCIL_TIP = 0xd8c090;

/** a line drawn on a sheet lying face up: flat strips through the points [x, z] */
function line(k: Kit, pts: [number, number][], y: number, w: number, color: number, dashed = false) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!;
    const len = Math.hypot(bx - ax, bz - az), n = dashed ? Math.max(1, Math.round(len / 0.012)) : 1;
    for (let j = 0; j < n; j++) {
      if (dashed && j % 2) continue;
      const a = j / n, b = (j + 1) / n, x0 = ax + (bx - ax) * a, z0 = az + (bz - az) * a, x1 = ax + (bx - ax) * b, z1 = az + (bz - az) * b;
      k.flat(Math.hypot(x1 - x0, z1 - z0) + w * 0.6, w, color, [(x0 + x1) / 2, y, (z0 + z1) / 2], [0, Math.atan2(-(z1 - z0), x1 - x0), 0]);
    }
  }
}

/** B-51: the cartridge box of the 1808 regulation lying on its back, its white belt laid out in `loop` (points x, z on the surface it
 *  lies on, buckle to buckle); (1) the lid thrown back, the cartridges in their wooden block. Shared by the box on the ground and on a log. */
function sumaBody(k: Kit, s: number, loop: [number, number][]): void {
  const BLACK = 0x121214, GLOSS = 0x1e1e22, INSIDE = 0x3a2a1e, BELT = 0xe6e0d0, BRASS = 0xc2a052, CART = 0xe2d8bc, WOOD_BLOCK = 0x7a5838;
  const W = 0.256, L = 0.19, H = 0.06;   // the lid 5¾ × 4¼ вершка (Висковатов, ч. 10, с. 211); the box's depth ours
  k.bevel(W - 0.016, H, L - 0.016, 0.008, BLACK, [0, H / 2, 0]);
  /* the white belt, its ends buckled to the box's sides, lying in a loose loop on the ground */
  for (let i = 0; i + 1 < loop.length; i++) {
    const [x0, z0] = loop[i]!, [x1, z1] = loop[i + 1]!, len = Math.hypot(x1 - x0, z1 - z0) + 0.012;
    k.box(len, 0.004, 0.05, BELT, [(x0 + x1) / 2, 0.003 + (i % 2) * 0.001, (z0 + z1) / 2], [0, -Math.atan2(z1 - z0, x1 - x0), 0]);
  }
  for (const x of [-W / 2 - 0.004, W / 2 + 0.004]) k.box(0.008, 0.03, 0.03, BRASS, [x, 0.02, 0.01]);
  if (!s) {
    /* the lid of black glossy leather over the top and down the front; the brass grenade of three flames on it */
    k.box(W, 0.007, L + 0.006, GLOSS, [0, H + 0.0035, 0.003]).box(W, H * 0.75, 0.006, GLOSS, [0, H * 0.62, -L / 2 - 0.006]);
    k.put(new THREE.SphereGeometry(0.017, 14, 8).scale(1, 0.45, 1), BRASS, [0, H + 0.009, -0.02]);
    for (const a of [-0.45, 0, 0.45]) k.put(new THREE.ConeGeometry(0.007, 0.036, 6).rotateX(Math.PI / 2).rotateY(a), BRASS, [Math.sin(a) * 0.02, H + 0.01, -0.02 + 0.034 * Math.cos(a)]);
    return;
  }
  /* open: the lid thrown back onto the ground behind, its inside up; the cartridges standing in the wooden block (ours) */
  k.box(W, 0.006, L, INSIDE, [0, 0.003, L + 0.01]).box(W, 0.006, H * 0.75, GLOSS, [0, 0.003, L * 1.5 + 0.06]);
  k.box(W - 0.03, 0.012, L - 0.03, WOOD_BLOCK, [0, H + 0.006, 0]);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
    const x = -0.1 + i * 0.025, z = -0.06 + j * 0.04;
    k.cyl(0.0085, 0.0085, 0.022, CART, [x, H + 0.022, z], undefined, 6).cyl(0.003, 0.0085, 0.01, CART, [x, H + 0.038, z], undefined, 6);
  }
}

export const SHAPES_MALOYAROSLAVETS: Record<string, Shape> = {
  /** a round of canister: the tin case on its sabot; (1) the lid off, the balls inside */
  'mal-canister': (s) => {
    const k = new Kit(), R = 0.046, H = 0.16;
    k.cyl(0.049, 0.049, 0.036, OAK, [0, 0.018, 0], undefined, 20);
    k.cyl(R, R, H, TIN, [0, 0.036 + H / 2, 0], undefined, 20);
    for (const y of [0.05, 0.036 + H - 0.012]) k.arc(R + 0.001, 0.0018, 0x7e7c74, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 24);
    const top = 0.036 + H;
    if (!s) {
      k.cyl(R + 0.002, R + 0.002, 0.008, 0x8a8880, [0, top + 0.004, 0], undefined, 20);
      return k.done();
    }
    /* the balls packed in layers; the top layer shows */
    k.put(new THREE.CircleGeometry(R - 0.002, 20).rotateX(-Math.PI / 2), 0x4a4640, [0, top - 0.004, 0]);
    for (const [x, z] of [[0, 0], [0.026, 0], [-0.026, 0], [0.013, 0.023], [-0.013, 0.023], [0.013, -0.023], [-0.013, -0.023]] as const) k.ball(0.0125, IRON2, [x, top - 0.006, z]);
    /* the lid lying beside */
    k.cyl(R + 0.002, R + 0.002, 0.008, 0x8a8880, [0.1, 0.004, 0.03], undefined, 20);
    return k.done();
  },

  /** a linstock lying on its side: the staff, the iron head, the slow match wound on it; (1) the match lit */
  'mal-linstock': (s) => {
    const k = new Kit(), y = 0.016;
    k.stick([-0.46, y, 0], [0.38, y, 0], 0.013, 0.015, WOOD, 10);
    k.cyl(0.014, 0.012, 0.05, IRON, [-0.47, y, 0], [0, 0, Math.PI / 2], 8);
    /* the forked head with its two jaws */
    k.stick([0.38, y, 0], [0.46, y, 0], 0.012, 0.009, IRON, 8);
    for (const sz of [-1, 1]) k.stick([0.46, y, 0], [0.53, y, sz * 0.022], 0.006, 0.004, IRON, 6);
    /* the match wound round the staff, its free end held in a jaw */
    for (let i = 0; i < 7; i++) k.arc(0.018, 0.004, MATCH, [0.2 + i * 0.018, y, 0], [0, Math.PI / 2, 0.3], Math.PI * 2, 4, 12);
    k.stick([0.33, y, 0.012], [0.53, y, 0.022], 0.0035, 0.0035, MATCH, 5);
    if (s) {
      k.ball(0.007, EMBER, [0.535, y, 0.022], 1, 1);
      for (let i = 0; i < 4; i++) k.ball(0.006 + i * 0.004, 0xb8b2a8, [0.54 + i * 0.004, y + 0.02 + i * 0.022, 0.022], 1);
    }
    return k.done();
  },

  /** an iron round shot half sunk in the trodden earth */
  'mal-ball': () => {
    const k = new Kit();
    k.put(new THREE.CircleGeometry(0.09, 16).rotateX(-Math.PI / 2), 0x3a3026, [0, 0.003, 0]);
    k.ball(0.047, IRON, [0, 0.036, 0]);
    return k.done();
  },

  /** a socket bayonet lying on the ground: socket, neck, the three-edged blade */
  'mal-bayonet': () => {
    const k = new Kit(), y = 0.013;
    k.cyl(0.012, 0.012, 0.075, 0x6e6c68, [-0.2, y, 0], [0, 0, Math.PI / 2], 12);
    k.arc(0.0125, 0.002, 0x5a5854, [-0.168, y, 0], [0, Math.PI / 2, 0], Math.PI * 2, 4, 14);
    /* the neck bends out from the socket so that the blade stands beside the muzzle */
    k.stick([-0.165, y, 0.006], [-0.15, y, 0.03], 0.005, 0.005, 0x7a7874, 6);
    /* the blade: a long three-sided cone, its flat face up */
    k.put(new THREE.ConeGeometry(0.011, 0.42, 3, 1).rotateZ(-Math.PI / 2).rotateX(Math.PI / 6), 0xa4a8ac, [0.06, y, 0.03]);
    return k.done();
  },

  /** a note folded small and a stub of pencil; (1) unfolded, the pencil lines */
  'mal-note': (s) => {
    const k = new Kit();
    k.stick([0.07, 0.004, 0.06], [0.13, 0.004, 0.035], 0.0035, 0.0035, 0x7a5a30, 6);
    k.stick([0.13, 0.004, 0.035], [0.137, 0.004, 0.032], 0.0035, 0.0006, LEAD, 6);
    if (!s) {
      k.box(0.08, 0.004, 0.055, PAPER, [0, 0.002, 0]);
      k.box(0.078, 0.0005, 0.0015, 0xd4c8aa, [0, 0.0043, 0]);
      return k.done();
    }
    k.box(0.15, 0.0015, 0.11, PAPER, [0, 0.0008, 0]);
    for (const z of [-0.0275, 0.0275]) k.box(0.15, 0.0003, 0.0012, 0xd4c8aa, [0, 0.0016, z]);
    for (const x of [-0.0375, 0.0375]) k.box(0.0012, 0.0003, 0.11, 0xd4c8aa, [x, 0.0016, 0]);
    /* a hurried hand in pencil: slanting rows, uneven */
    for (let r = 0; r < 7; r++) {
      const len = 0.08 + 0.045 * Math.abs(Math.sin(r * 1.7 + 0.4));
      k.flat(len, 0.0016, LEAD, [-0.065 + len / 2, 0.0018, -0.042 + r * 0.013], [0, -0.03, 0]);
    }
    k.flat(0.035, 0.0022, LEAD, [0.04, 0.0019, 0.05]);
    return k.done();
  },

  /** the battle, north up (−z), after plan № 61 as the core lane reads it off the scan (B-60, data/research/v53/maloyaroslavets_1812.json:
   *  the pixels of the sheet in the archive's copy, 7,82 m to a pixel). B-64: every line here is put by those pixels — the Luzha bending
   *  down to the bridge under the town, the bridge and the French trestle bridge half a verst above it, the ravine the road climbs into the
   *  town, the church over it, the roads to Borovsk, Kaluga, Tarutino and Serpukhov, the four villages, the town on its height, the Kaluga
   *  gate and Kozen's four guns at it, the French on the heights of the left bank, the Russian army on the heights south of the town;
   *  (1) the way that is left to Napoleon, and the Kaluga road shut */
  'mal-plan': (s) => {
    const k = new Kit(), W = 0.42, D = 0.56, top = 0.0042, S = 0.00044;
    /* a point of plan № 61 (its scan's pixels) on the sheet */
    const P = (x: number, y: number): [number, number] => [(x - 565) * S, (y - 830) * S];
    const L = (pts: [number, number][]): [number, number][] => pts.map(([x, y]) => P(x, y));
    k.box(W, 0.003, D, PAPER, [0, 0.0015, 0]);
    k.box(W - 0.02, 0.0005, 0.002, INK, [0, top, -D / 2 + 0.012]).box(W - 0.02, 0.0005, 0.002, INK, [0, top, D / 2 - 0.012]);
    k.box(0.002, 0.0005, D - 0.02, INK, [-W / 2 + 0.012, top, 0]).box(0.002, 0.0005, D - 0.02, INK, [W / 2 - 0.012, top, 0]);
    /* the high ground south of the river, where the Russian army stands, washed; the heights of the left bank, hachured */
    { const [x, z] = P(420, 1130); k.box(0.24, 0.0004, 0.12, FIELD, [x, top, z]); }
    for (let i = 0; i < 14; i++) { const [x, z] = P(330 + i * 20, 690 + 18 * Math.sin(i * 1.1)); line(k, [[x, z], [x + 0.003, z + 0.012]], top + 0.0005, 0.0012, HACH); }
    for (let i = 0; i < 12; i++) { const [x, z] = P(600 + i * 32, 740 + 30 * Math.sin(i * 0.9)); line(k, [[x, z], [x + 0.003, z + 0.012]], top + 0.0005, 0.0012, HACH); }
    /* the Luzha: from the east along the north, down to the bridge under the town, and away north-west */
    line(k, L([[990, 638], [940, 614], [880, 598], [825, 595], [775, 612], [748, 652], [720, 688], [690, 668], [645, 672], [600, 700], [578, 745],
      [585, 800], [565, 852], [535, 876], [500, 848], [455, 836], [400, 830], [330, 820], [300, 790], [300, 700]]), top + 0.0006, 0.005, RIVER);
    /* the town on its height: a block of streets */
    { const [x, z] = P(515, 975); k.box(0.084, 0.0005, 0.066, TOWN, [x, top + 0.0006, z]);
      for (let i = 0; i < 4; i++) k.box(0.084, 0.0004, 0.0018, INK, [x, top + 0.0008, z - 0.025 + i * 0.017]);
      for (let i = 0; i < 4; i++) k.box(0.0018, 0.0004, 0.066, INK, [x - 0.03 + i * 0.02, top + 0.0008, z]); }
    /* the ravine the great road climbs from the bridge into the town, and the church with two houses over it */
    line(k, L([[535, 880], [515, 902], [495, 928], [478, 955]]), top + 0.0007, 0.0016, HACH, true);
    { const [x, z] = P(505, 915); k.box(0.007, 0.0009, 0.0018, INK, [x, top + 0.0011, z]).box(0.0018, 0.0009, 0.007, INK, [x, top + 0.0011, z]); }
    /* the roads: to Borovsk over the bridge, to Kaluga out of the south-west, to Spasskoye and Tarutino and to Serpukhov out of the east */
    line(k, L([[600, 400], [560, 500], [530, 580], [500, 640], [470, 700], [455, 770], [470, 815], [505, 850], [535, 876]]), top + 0.0007, 0.0026, INK);
    line(k, L([[470, 990], [440, 1020], [380, 1080], [320, 1140], [285, 1200], [265, 1240], [240, 1300]]), top + 0.0007, 0.0026, INK);
    line(k, L([[640, 985], [700, 950], [780, 880], [850, 820], [920, 770], [990, 705]]), top + 0.0007, 0.0026, INK);
    line(k, L([[640, 1000], [760, 1060], [880, 1130], [990, 1190]]), top + 0.0007, 0.0026, INK);
    /* the bridge, half pulled down by the townsfolk; the French trestle bridge half a verst above it */
    { const [x, z] = P(535, 876); k.box(0.012, 0.0008, 0.004, INK, [x, top + 0.001, z], [0, 0.5, 0]); }
    { const [x, z] = P(470, 838); k.box(0.012, 0.0008, 0.003, FR, [x, top + 0.001, z], [0, 0.2, 0]); }
    /* the villages: Malechkino, Terentyevo, Nemtsovo, Marino */
    for (const [vx, vy] of [[545, 570], [140, 1040], [265, 1240], [605, 1222]] as const) {
      const [x, z] = P(vx, vy);
      for (let i = 0; i < 3; i++) k.box(0.004, 0.0007, 0.003, INK, [x - 0.005 + i * 0.005, top + 0.0009, z + (i % 2) * 0.003]);
    }
    /* the Kaluga gate where the road leaves the town, Kozen's four guns at it */
    { const [x, z] = P(440, 1035); k.box(0.008, 0.0009, 0.008, RED, [x, top + 0.0011, z]);
      for (let i = 0; i < 4; i++) k.box(0.005, 0.0007, 0.0016, RU, [x - 0.008 + i * 0.0055, top + 0.0012, z + 0.008]); }
    /* the Russian army in lines on the heights south and south-west of the town, its batteries south-east of it */
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const [x, z] = P(200 + i * 52, 1100 + r * 38 + i * 2); k.box(0.016, 0.0006, 0.0055, RU, [x, top + 0.0009, z], [0, 0.04, 0]); }
    for (let i = 0; i < 5; i++) { const [x, z] = P(615 + i * 24, 1085 - i * 34); k.box(0.012, 0.0006, 0.0045, RU, [x, top + 0.0009, z], [0, 0.9, 0]); }
    /* the French: the Guard and Davout on the heights of the left bank; in the evening Gérard's division west of the town and Compans's
       north-east of it */
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const [x, z] = P(380 + i * 40, 600 + r * 22); k.box(0.014, 0.0006, 0.005, FR, [x, top + 0.0009, z]); }
    for (const [ux, uy] of [[355, 895], [600, 925]] as const) for (let i = 0; i < 2; i++) { const [x, z] = P(ux - 10 + i * 20, uy); k.box(0.007, 0.0006, 0.0045, FR, [x, top + 0.0009, z]); }
    /* the cartouche and the north arrow */
    k.box(0.16, 0.0005, 0.045, 0xd8ccb0, [0.1, top + 0.0002, 0.24]);
    for (let i = 0; i < 3; i++) k.box(0.12 - i * 0.02, 0.0004, 0.004, INK, [0.1, top + 0.0005, 0.228 + i * 0.011]);
    k.box(0.003, 0.0005, 0.04, INK, [-0.18, top + 0.0005, -0.23]);
    if (s) {
      /* the way that is left to Napoleon: back north from the heights by the Borovsk road, towards Mozhaisk and the old Smolensk road */
      line(k, L([[470, 705], [500, 640], [530, 580], [560, 500], [600, 400], [585, 340]]), top + 0.0012, 0.006, RED, true);
      { const [x, z] = P(585, 340); line(k, [[x, z], [x + 0.012, z + 0.012]], top + 0.0013, 0.004, RED); line(k, [[x, z], [x - 0.004, z + 0.016]], top + 0.0013, 0.004, RED); }
      /* the road to Kaluga, shut: a red bar across it */
      { const [x, z] = P(300, 1170); line(k, [[x - 0.025, z - 0.02], [x + 0.025, z + 0.02]], top + 0.0013, 0.006, RED); }
    }
    return k.done();
  },

  /** a plain wooden bench */
  'mal-bench': () => {
    const k = new Kit();
    k.bevel(1.3, 0.05, 0.28, 0.008, OAK, [0, 0.45, 0]);
    for (const x of [-0.52, 0.52]) {
      k.box(0.05, 0.42, 0.24, WOOD, [x, 0.21, 0]);
      k.box(0.05, 0.03, 0.3, WOOD, [x, 0.015, 0]);
    }
    k.box(1.0, 0.04, 0.03, WOOD, [0, 0.18, 0]);
    return k.done();
  },

  /** B-46: an officer's notebook in green leather with a pencil; (1) open on pencil lines and a sketch of the town burning */
  'mal-notebook': (s) => {
    const k = new Kit(), W = 0.095, D = 0.15, T = 0.016;
    const pencil = (at: [number, number, number], turn: number) => k.group((g) => {
      g.cyl(0.0035, 0.0035, 0.13, PENCIL_WOOD, [0, 0, 0], [0, 0, Math.PI / 2], 6);
      g.put(new THREE.ConeGeometry(0.0035, 0.012, 6).rotateZ(-Math.PI / 2), PENCIL_TIP, [0.071, 0, 0]);
      g.put(new THREE.ConeGeometry(0.0012, 0.004, 6).rotateZ(-Math.PI / 2), PENCIL, [0.078, 0, 0]);
    }, at, [0, turn, 0]);
    if (!s) {
      k.box(W, T, D, LEAF_PAPER, [0, T / 2, 0]);
      k.box(W + 0.004, 0.0025, D + 0.004, COVER, [0, T + 0.0012, 0]).box(W + 0.004, 0.0025, D + 0.004, COVER, [0, 0.0012, 0]);
      k.box(0.008, T + 0.004, D + 0.004, COVER_EDGE, [-W / 2 - 0.001, T / 2 + 0.001, 0]);
      /* the loop on the spine and the pencil in it */
      k.box(0.006, 0.006, 0.02, COVER_EDGE, [-W / 2 - 0.005, T / 2, 0.03]);
      pencil([-W / 2 - 0.006, T / 2, 0.03], Math.PI / 2);
      /* the clasp strap across the cover */
      k.box(W + 0.006, 0.003, 0.012, COVER_EDGE, [0, T + 0.0028, -0.04]);
      return k.done();
    }
    /* open: two leaves side by side on the covers, the pencil laid across */
    k.box(2 * W + 0.012, 0.003, D + 0.004, COVER, [0, 0.0015, 0]);
    for (const side of [-1, 1]) k.box(W - 0.002, 0.008, D - 0.004, LEAF_PAPER, [side * (W / 2 + 0.002), 0.007, 0]);
    const y = 0.0115;
    /* the left leaf: lines of pencil writing */
    for (let i = 0; i < 12; i++) line(k, [[-W + 0.012, -D / 2 + 0.014 + i * 0.0105], [-0.012 - (i % 4) * 0.008, -D / 2 + 0.014 + i * 0.0105 + 0.001]], y, 0.0009, PENCIL);
    /* the right leaf: the town on its hill, a church and roofs, fire and smoke over them */
    line(k, [[0.008, 0.03], [0.03, 0.02], [0.05, 0.008], [0.07, 0.012], [0.088, 0.03]], y, 0.0012, PENCIL);
    for (const [x, h] of [[0.03, 0.012], [0.042, 0.016], [0.06, 0.014], [0.074, 0.01]] as const) line(k, [[x - 0.005, 0.016 - h * 0.2], [x - 0.005, 0.016 - h], [x + 0.005, 0.016 - h], [x + 0.005, 0.016 - h * 0.2]], y, 0.001, PENCIL);
    line(k, [[0.05, 0.0], [0.05, -0.022], [0.054, -0.022], [0.054, 0.0]], y, 0.001, PENCIL);
    for (let i = 0; i < 9; i++) line(k, [[0.03 + i * 0.006, -0.0], [0.026 + i * 0.006 + (i % 3) * 0.004, -0.03 - (i % 4) * 0.008], [0.032 + i * 0.006, -0.055 - (i % 3) * 0.006]], y, 0.0009, PENCIL);
    pencil([0.02, y + 0.003, 0.055], 0.3);
    return k.done();
  },

  /** B-51: a grenadier's cartridge box of 1808 lying on its back by the fire, its white belt trailing; (1) the lid thrown back on the cartridges */
  'mal-suma': (s) => {
    const k = new Kit(), W = 0.256;
    sumaBody(k, s, [[-W / 2, 0], [-0.24, 0.07], [-0.31, 0.2], [-0.24, 0.33], [-0.08, 0.37], [0.09, 0.32], [0.19, 0.2], [W / 2, 0.02]]);
    return k.done();
  },

  /** B-56: the same box laid on the bivouac log (0,34 m wide): its belt drawn out along the log in a narrow loop, not over its edges */
  'mal-suma-log': (s) => {
    const k = new Kit(), W = 0.256;
    sumaBody(k, s, [[-W / 2, 0], [-0.142, 0.12], [-0.136, 0.32], [-0.09, 0.5], [0, 0.58], [0.09, 0.5], [0.136, 0.32], [0.142, 0.12], [W / 2, 0.02]]);
    return k.done();
  },

  /** H-28: the map on the weaver's table, two tallow candles in bottles on its corners; (1) the road of the retreat in red */
  'mal-karta': (s) => {
    const k = new Kit(), W = 0.82, D = 0.5, top = 0.0056;
    /* a worn sheet folded in eight: its creases a little up and down */
    const sheet = new THREE.PlaneGeometry(W, D, 32, 20).rotateX(-Math.PI / 2), p = sheet.getAttribute('position');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.0028 + 0.0016 * Math.abs(Math.sin((x / W) * Math.PI * 4)) + 0.001 * Math.sin(z * 14 + x * 6)); }
    sheet.computeVertexNormals(); k.put(sheet, PAPER, [0, 0, 0]);
    /* the towns after their places on the globe: west to east 0.62 m for 6° of longitude, north up (−z) */
    const at = (lat: number, lng: number): [number, number] => [(lng - 34.9) * 0.118, -(lat - 55.1) * 0.205];
    const M = at(55.75, 37.62), MOZ = at(55.5, 36.03), VYA = at(55.21, 34.3), DOR = at(54.92, 33.3), SMO = at(54.78, 32.05), BOR = at(55.21, 36.48), MAL = at(55.01, 36.46), MED = at(54.97, 35.87), KAL = at(54.51, 36.26), VER = at(55.34, 36.18);
    const y = top + 0.0014;
    line(k, [M, at(55.61, 36.98), MOZ, at(55.55, 35.0), VYA, DOR, SMO], y, 0.0026, INK); line(k, [M, at(55.38, 36.73), BOR, MAL, KAL], y, 0.0026, INK); line(k, [MAL, MED, at(54.76, 34.99), at(54.6, 33.9), SMO], y, 0.0016, INK); line(k, [BOR, VER, MOZ], y, 0.0016, INK);
    line(k, [at(55.62, 35.1), MOZ, at(55.68, 36.6), M, at(55.4, 37.9)], y - 0.0004, 0.004, RIVER); line(k, [at(54.0, 36.0), KAL, at(54.72, 37.1), at(54.82, 38.1)], y - 0.0004, 0.005, RIVER); line(k, [at(55.3, 33.0), DOR, SMO, at(54.7, 31.6)], y - 0.0004, 0.005, RIVER);
    for (const [q, r] of [[M, 0.012], [MOZ, 0.006], [VYA, 0.007], [DOR, 0.005], [SMO, 0.01], [BOR, 0.005], [MAL, 0.006], [MED, 0.005], [KAL, 0.009], [VER, 0.004]] as const) { k.cyl(r, r, 0.0012, TOWN, [q[0], y, q[1]], undefined, 12).cyl(r * 0.4, r * 0.4, 0.0016, INK, [q[0], y, q[1]], undefined, 8); k.box(r * 3.4, 0.0005, 0.0022, INK, [q[0] + r * 3.2, y, q[1] - 0.007]); }
    for (let i = 0; i < 5; i++) { k.box(0.016, 0.001, 0.0055, RU, [MAL[0] - 0.02 + i * 0.011, y + 0.0004, MAL[1] + 0.016 + 0.003 * (i % 2)], [0, 0.2, 0]); k.box(0.014, 0.001, 0.005, FR, [MAL[0] - 0.012 + i * 0.009, y + 0.0004, MAL[1] - 0.012 - 0.004 * (i % 3)], [0, -0.1, 0]); }
    if (s) line(k, [MAL, BOR, VER, MOZ, at(55.55, 35.0), VYA, DOR, SMO], y + 0.0012, 0.0052, RED);
    /* a pair of dividers left open, two bottles for candlesticks, the tallow run down their necks */
    const [cx, cz] = [0.17, 0.13]; k.stick([cx, 0.012, cz], [cx + 0.05, 0.005, cz + 0.075], 0.0032, 0.0011, 0xb8954a, 7).stick([cx, 0.012, cz], [cx - 0.012, 0.005, cz + 0.092], 0.0032, 0.0011, 0xb8954a, 7).put(new THREE.SphereGeometry(0.0058, 10, 8), 0xb8954a, [cx, 0.013, cz]);
    for (const [x, z, h] of [[-W / 2 + 0.05, -D / 2 + 0.05, 0.075], [W / 2 - 0.06, -D / 2 + 0.06, 0.05]] as const) {
      k.lathe([[0, 0], [0.034, 0], [0.036, 0.012], [0.036, 0.1], [0.03, 0.125], [0.014, 0.145], [0.0125, 0.18], [0.016, 0.184], [0.016, 0.192], [0, 0.194]], 0x26331f, [x, 0.002, z], 0, 18);
      k.cyl(0.0125, 0.011, h, 0xded0a8, [x, 0.192 + h / 2, z], undefined, 12); for (const a of [0.4, 2.3, 4.4]) k.put(new THREE.CapsuleGeometry(0.0034, 0.024 + 0.012 * Math.sin(a * 3), 4, 6), 0xd6c69a, [x + 0.0135 * Math.cos(a), 0.18, z + 0.0135 * Math.sin(a)]);
      k.stick([x, 0.192 + h, z], [x + 0.001, 0.203 + h, z], 0.0011, 0.0009, 0x1a1512, 5).put(new THREE.SphereGeometry(0.0072, 10, 10).scale(0.8, 2.3, 0.8), 0xfff0c4, [x + 0.0008, 0.213 + h, z], undefined, 2.4);
    }
    return k.done();
  },
  /** H-28: a peasant's horizontal loom (кросна), its breast towards −z: (1) a treadle down, the shed open and the shuttle in it */
  'mal-krosna': (s) => {
    const k = new Kit(), OLDW = 0x6a5038, DARKW = 0x523c2a, LINEN = 0xcbbf9f, WARP = 0xd8cdb0, W = 1.12, L = 1.34, H = 1.52;
    for (const x of [-W / 2, W / 2]) {
      k.box(0.09, H, 0.1, OLDW, [x, H / 2, 0.1]).box(0.09, 0.86, 0.1, OLDW, [x, 0.43, -L / 2 + 0.06]).box(0.09, 0.92, 0.1, OLDW, [x, 0.46, L / 2 - 0.06]);
      k.box(0.07, 0.1, L, DARKW, [x, 0.3, 0]).box(0.07, 0.09, L, OLDW, [x, 0.8, 0]).box(0.07, 0.08, 0.74, OLDW, [x, H - 0.05, 0.02]);
      for (const z of [-L / 2 + 0.06, 0.1, L / 2 - 0.06]) k.cyl(0.014, 0.014, 0.12, DARKW, [x, 0.8, z], [0, 0, Math.PI / 2], 8);
    }
    for (const z of [-0.2, 0.3]) k.cyl(0.022, 0.022, W + 0.14, OLDW, [0, H + 0.005, z], [0, 0, Math.PI / 2], 10);
    /* the cloth beam in front with a hand's breadth of linen wound on it, the warp beam behind with its cross handles */
    k.cyl(0.05, 0.05, W + 0.16, DARKW, [0, 0.62, -L / 2 + 0.08], [0, 0, Math.PI / 2], 14).cyl(0.072, 0.072, 0.66, LINEN, [0, 0.62, -L / 2 + 0.08], [0, 0, Math.PI / 2], 20).cyl(0.034, 0.034, W + 0.1, OLDW, [0, 0.86, -L / 2 + 0.03], [0, 0, Math.PI / 2], 12);
    k.cyl(0.055, 0.055, W + 0.2, DARKW, [0, 0.88, L / 2 - 0.02], [0, 0, Math.PI / 2], 14).cyl(0.085, 0.085, 0.68, WARP, [0, 0.88, L / 2 - 0.02], [0, 0, Math.PI / 2], 20); for (const a of [0.5, 2.07]) k.box(0.03, 0.42, 0.03, OLDW, [W / 2 + 0.13, 0.88, L / 2 - 0.02], [a, 0, 0]);
    /* the woven cloth to the reed, then the warp through the reed and the two heddles to the beam: strips of a few threads */
    const zr = -0.24, z1 = 0.02, z2 = 0.1, y0 = 0.895, up = s ? 0.05 : 0.008;
    k.box(0.64, 0.003, zr + L / 2 - 0.03, LINEN, [0, y0, (zr - L / 2 + 0.03) / 2]).box(0.64, 0.26, 0.003, LINEN, [0, 0.76, -L / 2 - 0.001]);
    for (let i = 0; i < 40; i++) { const x = -0.312 + i * 0.016, o = i % 2 ? 1 : -1, zh = o > 0 ? z1 : z2; k.rod([x, y0, zr], [x, y0 + o * up, zh], 0.0024, WARP).rod([x, y0 + o * up, zh], [x, 0.955, L / 2 - 0.05], 0.0024, WARP); }
    /* the beater hung from the frame with its reed, the heddles on their pulleys, the treadles tied under them */
    for (const x of [-0.42, 0.42]) k.rod([x, H, zr + 0.06], [x, 0.78, zr], 0.026, OLDW);
    k.box(0.96, 0.07, 0.05, OLDW, [0, 0.8, zr]).box(0.96, 0.05, 0.05, OLDW, [0, 0.99, zr]); for (let i = 0; i < 44; i++) k.box(0.004, 0.14, 0.014, 0x9a7a4c, [-0.345 + i * 0.016, 0.9, zr]);
    for (const [z, o] of [[z1, 1], [z2, -1]] as const) { const d = o * up; k.cyl(0.011, 0.011, 0.76, OLDW, [0, 1.04 + d, z], [0, 0, Math.PI / 2], 8).cyl(0.011, 0.011, 0.76, OLDW, [0, 0.74 + d, z], [0, 0, Math.PI / 2], 8); for (let i = 0; i < 40; i++) k.box(0.0016, 0.29, 0.0016, 0xb9ab88, [-0.312 + i * 0.016, 0.89 + d, z]);
      for (const x of [-0.24, 0.24]) k.rod([x, 1.05 + d, z], [x, H - 0.06, 0.06], 0.005, 0x8a7452).rod([x * 0.4, 0.73 + d, z], [o * 0.07, 0.12 - (s && o < 0 ? 0.05 : 0), z], 0.005, 0x8a7452); }
    for (const o of [1, -1]) k.box(0.075, 0.025, 0.82, DARKW, [o * 0.07, s && o < 0 ? 0.05 : 0.1, -0.1], [s && o < 0 ? 0.03 : -0.06, 0, 0]);
    for (const x of [-0.22, 0.22]) k.cyl(0.032, 0.032, 0.03, DARKW, [x, H - 0.07, 0.06], [Math.PI / 2, 0, 0], 14);
    /* the shuttle on the cloth, a basket of cops on the floor, the weaver's narrow bench */
    k.put(new THREE.SphereGeometry(1, 16, 8).scale(0.13, 0.014, 0.022), 0x8a6a42, s ? [0.05, y0 + 0.01, zr + 0.06] : [0.12, y0 + 0.016, -0.42], [0, s ? 0 : 0.5, 0]).put(new THREE.CapsuleGeometry(0.009, 0.05, 4, 8).rotateZ(Math.PI / 2), WARP, s ? [0.05, y0 + 0.024, zr + 0.06] : [0.12, y0 + 0.03, -0.42], [0, s ? 0 : 0.5, 0]);
    k.lathe([[0, 0], [0.11, 0], [0.14, 0.05], [0.15, 0.13], [0.156, 0.135], [0.156, 0.145], [0.142, 0.14], [0.12, 0.05], [0, 0.04]], 0x8a7046, [0.36, 0, 0.36], 0, 22); for (let i = 0; i < 7; i++) k.put(new THREE.CapsuleGeometry(0.02, 0.05, 5, 10), i % 3 ? WARP : 0x8f8468, [0.36 + 0.06 * Math.cos(i * 0.9), 0.1 + 0.012 * (i % 3), 0.36 + 0.06 * Math.sin(i * 0.9)], [1.2, i, 0.4]);
    return k.done();
  },
  /** H-28: a sheet of homespun linen hung across the room on a rope, sewn of three widths; (1) drawn aside to its end */
  'mal-holst': (s) => {
    const k = new Kit(), L = 3.42, H = 1.96, TOP = 2.05, wide = s ? 0.86 : L, folds = s ? 15 : 9, g = new THREE.PlaneGeometry(1, 1, s ? 90 : 96, 14), p = g.getAttribute('position'), c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), deep = s ? 0.075 : 0.026, a = u * folds * Math.PI * 2 + 0.7 * Math.sin(u * 9), sag = 0.05 * Math.sin(((u * folds) % 1) * Math.PI) * (1 - v) * (s ? 0.4 : 1) * 0.6;
      const x = -L / 2 + (s ? L - wide : 0) + u * wide, z = deep * Math.sin(a) * (0.5 + 0.7 * v) + 0.03 * Math.sin(u * 5 + v * 2) * v, y = TOP - 0.02 - sag - v * H * (1 - 0.012 * Math.sin(u * 23));
      p.setXYZ(i, x, y, z);
      /* grey with use, darker at the hem and where hands take it; the seams between the widths */
      const w = (u * 3) % 1, seam = Math.min(w, 1 - w) < 0.012 && u > 0.02 && u < 0.98 ? 0.72 : 1, dirt = (0.86 + 0.14 * Math.sin(a + 1.2)) * (1 - 0.3 * Math.max(0, v - 0.75) * 2.4) * (0.94 + 0.06 * Math.sin(u * 61 + v * 37)) * seam;
      c.set([0.56 * dirt, 0.5 * dirt, 0.39 * dirt], 3 * i);
    }
    g.deleteAttribute('uv'); g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const back = g.clone(), ix = back.index!.array as Uint16Array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]!; ix[i] = ix[i + 2]!; ix[i + 2] = t; } back.computeVertexNormals();
    k.painted(g); k.painted(back); g.dispose(); back.dispose();
    for (let i = 0; i < 12; i++) { const y = (q: number): number => TOP + 0.02 - 0.035 * Math.sin((q / 12) * Math.PI); k.stick([-L / 2 - 0.04 + (i * (L + 0.08)) / 12, y(i), 0], [-L / 2 - 0.04 + ((i + 1) * (L + 0.08)) / 12, y(i + 1), 0], 0.006, 0.006, 0x9a8258, 6); }
    return k.done();
  },
  /** H-28: the emperor's black felt hat with its small cockade, on the bench; (1) turned over, its grey silk */
  'mal-shlyapa': (s) => {
    const k = new Kit(), FELT = 0x15130f;
    k.group((g) => {
      for (const q of bicorne(0)) { const cut = q.clone(); for (const n of Object.keys(cut.attributes)) if (n !== 'position' && n !== 'normal' && n !== 'uv') cut.deleteAttribute(n); g.put(cut, FELT, [0, 0, 0]); const inside = cut.index ? cut.toNonIndexed() : cut.clone(), a = inside.getAttribute('position'); for (let i = 0; i < a.count; i += 3) { const v = [a.getX(i), a.getY(i), a.getZ(i)] as const; a.setXYZ(i, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, ...v); } inside.computeVertexNormals(); g.put(inside, 0x1d1a16, [0, 0, 0]); q.dispose(); }
      /* the tricolour cockade and its black loop on the right side */
      g.cyl(0.021, 0.021, 0.003, 0xb03028, [0.075, 0.105, -0.092], [Math.PI / 2 - 0.25, 0, 0], 20).cyl(0.015, 0.015, 0.0045, 0xe9e4d8, [0.075, 0.105, -0.0925], [Math.PI / 2 - 0.25, 0, 0], 18).cyl(0.008, 0.008, 0.006, 0x24407c, [0.075, 0.105, -0.093], [Math.PI / 2 - 0.25, 0, 0], 14).rod([0.075, 0.1, -0.096], [0.07, 0.03, -0.112], 0.006, 0x0c0b0a);
      if (s) g.lathe([[0, 0.112], [0.05, 0.106], [0.078, 0.07], [0.086, 0.026], [0.088, 0.018]], 0x8f8d88, [0, 0, 0.002], 0, 24);
    }, s ? [0, 0.185, 0] : [0, 0, 0], s ? [Math.PI, 0, 0] : [0, 0, 0]);
    return k.done();
  },
  /** H-28: the crocks of the house on their shelf (1.48 m over the floor, the wall behind at +z), a tallow end on an upturned pot, the oven
   *  forks and a birch broom leaning under it; (1) the lid lifted off the big pot: nothing in it */
  'mal-gorshki': (s) => {
    const k = new Kit(), Y = 1.482, SOOT = 0x2c241e, CLAYS = [0x7e5b42, 0x5a4334, 0x8f6b4c, 0x6d4f3c];
    const pot = (x: number, z: number, r: number, h: number, c: number, open = true): void => { k.lathe([[0, 0], [r * 0.52, 0], [r * 0.6, h * 0.06], [r * 0.93, h * 0.46], [r, h * 0.66], [r * 0.9, h * 0.84], [r * 0.7, h * 0.92], [r * 0.78, h * 0.985], [r * 0.76, h], [r * 0.66, h * 0.95], ...(open ? [[r * 0.8, h * 0.7], [r * 0.5, h * 0.12], [0, h * 0.1]] as [number, number][] : [[0, h * 0.95]] as [number, number][])], c, [x, Y, z], 0, 26); k.lathe([[r * 0.53, 0.0005], [r * 0.615, h * 0.06], [r * 0.945, h * 0.4]], SOOT, [x, Y, z], 0, 26); };
    pot(-0.56, 0.01, 0.1, 0.19, CLAYS[0]!); pot(-0.3, 0.02, 0.085, 0.15, CLAYS[2]!); pot(0.62, 0.01, 0.075, 0.13, CLAYS[3]!);
    /* the lid of the big pot: on it, or lying beside it */
    k.lathe([[0, 0.012], [0.07, 0.01], [0.082, 0], [0.084, 0.006], [0.07, 0.018], [0.02, 0.022], [0.016, 0.04], [0.02, 0.046], [0, 0.05]], CLAYS[1]!, s ? [-0.43, Y + 0.004, -0.06] : [-0.56, Y + 0.186, 0.01], 0, 24);
    /* a tall milk jug, a turned bowl with its spoons, a salt box of bark */
    k.lathe([[0, 0], [0.045, 0], [0.05, 0.01], [0.074, 0.08], [0.076, 0.12], [0.05, 0.18], [0.042, 0.21], [0.05, 0.245], [0.046, 0.245], [0.036, 0.21], [0.03, 0.15], [0, 0.14]], CLAYS[1]!, [-0.1, Y, 0.03], 0, 24);
    k.lathe([[0, 0], [0.045, 0], [0.05, 0.012], [0.098, 0.05], [0.112, 0.075], [0.106, 0.076], [0.09, 0.052], [0, 0.02]], 0x8a6238, [0.1, Y, -0.01], 0, 28);
    for (const [a, q] of [[0.5, 0.09], [1.5, 0.05], [2.6, 0.08]] as const) k.stick([0.1 + 0.02 * Math.cos(a), Y + 0.03, -0.01 + 0.02 * Math.sin(a)], [0.1 + 0.14 * Math.cos(a), Y + 0.06 + q, -0.01 + 0.09 * Math.sin(a)], 0.0045, 0.0055, 0x9a7444, 7).put(new THREE.SphereGeometry(0.02, 12, 8).scale(1, 0.4, 0.8), 0x9a7444, [0.1 + 0.03 * Math.cos(a), Y + 0.034, -0.01 + 0.03 * Math.sin(a)]);
    /* the tallow end that lights this side of the room, on a pot turned upside down */
    k.lathe([[0.074, 0], [0.078, 0.004], [0.086, 0.04], [0.07, 0.085], [0.045, 0.1], [0, 0.102]], CLAYS[3]!, [0.36, Y, -0.01], 0, 24).lathe([[0, 0], [0.03, 0.001], [0.026, 0.006], [0.013, 0.01], [0.0115, 0.05], [0, 0.052]], 0xd6c69a, [0.36, Y + 0.101, -0.01], 0, 16);
    k.stick([0.36, Y + 0.15, -0.01], [0.361, Y + 0.163, -0.01], 0.0011, 0.0009, 0x1a1512, 5).put(new THREE.SphereGeometry(0.0085, 10, 10).scale(0.8, 2.4, 0.8), 0xfff0c4, [0.361, Y + 0.176, -0.01], undefined, 2.4);
    /* two oven forks and a poker with a broom of birch twigs, leaning on the wall */
    for (const [x, lean, kind] of [[-0.72, 0.05, 0], [-0.6, -0.03, 0], [-0.48, 0.04, 1]] as const) {
      k.stick([x, 0.02, -0.14], [x + lean, 1.3, 0.1], 0.0135, 0.0125, 0x6e5238, 9);
      const at = (y: number): V3 => [x + lean * (y / 1.3), y, -0.14 + 0.24 * (y / 1.3)];
      if (!kind) for (const e of [-1, 1]) { const [cx, cy, cz] = at(1.31), P: V3[] = [[cx, cy, cz], [cx + e * 0.05, cy + 0.02, cz + 0.004], [cx + e * 0.07, cy + 0.08, cz + 0.012], [cx + e * 0.045, cy + 0.125, cz + 0.016]]; for (let i = 0; i < 3; i++) k.stick(P[i]!, P[i + 1]!, 0.0055, 0.005, 0x25211e, 7); }
      else { const [cx, cy, cz] = at(1.3); k.stick([cx, cy, cz], [cx, cy + 0.05, cz + 0.006], 0.006, 0.006, 0x25211e, 7).stick([cx, cy + 0.05, cz + 0.006], [cx + 0.09, cy + 0.055, cz + 0.006], 0.006, 0.005, 0x25211e, 7); }
    }
    k.stick([0.5, 0.5, -0.02], [0.53, 1.15, 0.1], 0.0125, 0.0115, 0x6e5238, 9);
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.012 + 0.03 * Math.sqrt(i / 40); k.stick([0.5 + r * 0.45 * Math.cos(a), 0.56, -0.012 + r * 0.45 * Math.sin(a)], [0.485 + r * 2.7 * Math.cos(a), 0.02 + 0.05 * Math.abs(Math.sin(i * 7.1)), -0.1 + r * 1.3 * Math.sin(a)], 0.0032, 0.0014, i % 3 ? 0x5a4030 : 0x6f523a, 4); }
    for (const y of [0.52, 0.46]) k.arc(0.024, 0.004, 0x9a8258, [0.498, y, -0.022], [Math.PI / 2, 0, 0], Math.PI * 2, 5, 14);
    return k.done();
  },
};

export const FEEL_MALOYAROSLAVETS: Record<string, Feel> = {
  'mal-karta': 'paper', 'mal-gorshki': 'clay', 'mal-krosna': 'wood', 'mal-holst': 'cloth', 'mal-shlyapa': 'cloth',
  'mal-suma': 'cloth',
  'mal-suma-log': 'cloth',
  'mal-notebook': 'paper',
  'mal-canister': 'metal', 'mal-linstock': 'wood', 'mal-ball': 'metal', 'mal-bayonet': 'metal', 'mal-note': 'paper',
  'mal-plan': 'paper', 'mal-bench': 'wood',
};
