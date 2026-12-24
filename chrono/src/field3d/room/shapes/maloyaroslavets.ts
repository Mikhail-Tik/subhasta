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
import type { Shape, Feel } from '../props';

const TIN = 0x9a9890, IRON = 0x2b2a28, IRON2 = 0x3a3834, WOOD = 0x7a5838, OAK = 0x5e4630, PAPER = 0xe8dfc6, LEAD = 0x6c6a66;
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

  /** the battle, north up (−z), after plan № 61; (1) the red arrow north */
  'mal-plan': (s) => {
    const k = new Kit(), W = 0.42, D = 0.56, top = 0.0042;
    k.box(W, 0.003, D, PAPER, [0, 0.0015, 0]);
    k.box(W - 0.02, 0.0005, 0.002, INK, [0, top, -D / 2 + 0.012]).box(W - 0.02, 0.0005, 0.002, INK, [0, top, D / 2 - 0.012]);
    k.box(0.002, 0.0005, D - 0.02, INK, [-W / 2 + 0.012, top, 0]).box(0.002, 0.0005, D - 0.02, INK, [W / 2 - 0.012, top, 0]);
    /* the high ground south of the river, washed */
    k.box(0.36, 0.0004, 0.24, FIELD, [-0.01, top, 0.12]);
    /* the Luzha: from the east, round the town on the north, away west; the hachures of its high right bank */
    const luzha: [number, number][] = [[0.19, -0.13], [0.12, -0.1], [0.07, -0.06], [0.03, -0.035], [-0.02, -0.04], [-0.07, -0.03], [-0.11, -0.05], [-0.19, -0.02]];
    line(k, luzha, top + 0.0006, 0.006, RIVER);
    for (let i = 0; i < 16; i++) { const x = -0.17 + i * 0.022, z = -0.03 + 0.008 * Math.sin(i * 1.3); line(k, [[x, z], [x + 0.003, z + 0.012]], top + 0.0005, 0.0012, HACH); }
    /* the town: a block of streets on the height */
    k.box(0.1, 0.0005, 0.07, TOWN, [-0.005, top + 0.0006, 0.02]);
    for (let i = 0; i < 4; i++) k.box(0.1, 0.0004, 0.002, INK, [-0.005, top + 0.0008, -0.01 + i * 0.02]);
    for (let i = 0; i < 4; i++) k.box(0.002, 0.0004, 0.07, INK, [-0.045 + i * 0.03, top + 0.0008, 0.02]);
    /* the roads: from Borovsk (north) over the bridge into the town; out to Kaluga (south-west) and to Serpukhov (south-east) */
    line(k, [[0.04, -0.27], [0.03, -0.16], [0.005, -0.06], [0.0, -0.02]], top + 0.0007, 0.0028, INK);
    k.box(0.012, 0.0008, 0.004, INK, [0.005, top + 0.001, -0.036]);
    line(k, [[-0.03, 0.05], [-0.09, 0.14], [-0.15, 0.27]], top + 0.0007, 0.0028, INK);
    line(k, [[0.04, 0.04], [0.11, 0.1], [0.19, 0.16]], top + 0.0007, 0.0028, INK);
    /* the Kaluga gate: a small square on the road where it leaves the town */
    k.box(0.008, 0.0009, 0.008, RED, [-0.035, top + 0.0011, 0.058]);
    /* the Russian army in lines across the Kaluga road; the French on the heights of the left bank */
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) k.box(0.034, 0.0006, 0.007, RU, [-0.17 + i * 0.045 + r * 0.01, top + 0.0009, 0.1 + r * 0.03], [0, 0.25, 0]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) k.box(0.03, 0.0006, 0.007, FR, [-0.1 + i * 0.04, top + 0.0009, -0.15 + r * 0.022]);
    /* the pontoon bridge above the town, west */
    k.box(0.016, 0.0008, 0.003, FR, [-0.09, top + 0.001, -0.04], [0, 0.6, 0]);
    /* the cartouche and the north arrow */
    k.box(0.16, 0.0005, 0.045, 0xd8ccb0, [0.1, top + 0.0002, 0.24]);
    for (let i = 0; i < 3; i++) k.box(0.12 - i * 0.02, 0.0004, 0.004, INK, [0.1, top + 0.0005, 0.228 + i * 0.011]);
    k.box(0.003, 0.0005, 0.04, INK, [-0.18, top + 0.0005, -0.23]);
    if (s) {
      /* the way that is left to Napoleon: back north, to Mozhaisk and the old Smolensk road */
      line(k, [[0.0, -0.17], [0.02, -0.21], [-0.02, -0.25], [-0.08, -0.265]], top + 0.0012, 0.006, RED, true);
      line(k, [[-0.08, -0.265], [-0.065, -0.252]], top + 0.0013, 0.004, RED);
      line(k, [[-0.08, -0.265], [-0.064, -0.274]], top + 0.0013, 0.004, RED);
      /* the road to Kaluga, closed: a red bar across it */
      line(k, [[-0.12, 0.17], [-0.07, 0.2]], top + 0.0013, 0.006, RED);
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
};

export const FEEL_MALOYAROSLAVETS: Record<string, Feel> = {
  'mal-suma': 'cloth',
  'mal-suma-log': 'cloth',
  'mal-notebook': 'paper',
  'mal-canister': 'metal', 'mal-linstock': 'wood', 'mal-ball': 'metal', 'mal-bayonet': 'metal', 'mal-note': 'paper',
  'mal-plan': 'paper', 'mal-bench': 'wood',
};
