/* field3d/room/shapes/tarutino.ts — things one takes into the hand for the scene: Тарутино, вечер 23 сентября (5 октября) 1812 года.
   Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by
   shapes/index.ts. What each shape follows (the scene's data says the same with its sources, data/eras/timemachine/tarutino-1812.ts):

   - tar-campfire: a bivouac fire laid under a soldiers' kettle on a tripod of poles; (1) alight, the kasha on. «Армии велено было
     разложить множество огней… Людям велено было варить кашу с мясом» (Михайловский-Данилевский, ч. 3, с. 76–77). The kettle and
     the tripod follow the type: ours.
   - tar-nagaika: a short riding whip (нагайка): a turned wooden handle with its wrist loop, the braided leather lash ending in a
     knot. «Обыкновенно на нём был сюртук, и через плечо нагайка и портупея» (там же, с. 77). Its make: the type, ours.
   - tar-dividers: brass dividers with steel points, lying on their side; (1) opened. To measure on the plan that «дорога к Можайску,
     Вязьме и Дорогобужу ближе от Тарутина, нежели от Москвы» (там же, с. 20). The instrument is ours.
   - tar-polushubok: a sheepskin coat (полушубок) rolled and tied, as the militia carried it on the knapsack; (1) unrolled, the fleece
     inside. «Людей снабдили сапогами, валенками, полушубками» (там же, с. 125); «полушубки овчинные носить скатанные сверху ранца»
     (Висковатов, ч. 18, Положение 15 июля 1812 г.).
   - tar-cap: the cap of the Moscow militia: grey peasant cloth, the brass cross in front «во знамение: „За Веру и Царя“» (Висковатов,
     ч. 18; рис. 2527–2528). Its cut: after the plates; the monogram under the cross is not modelled.
   - tar-plan: the camp on the Nara, north up: the river with its steep right bank, the village on the old Kaluga road, four lines of
     the corps, the forest and the abatis on the left flank; (1) the roads drawn in red — to Tula, to Kaluga, and the enemy's road
     from Smolensk to Moscow with its bend nearer to Tarutino. Our scheme after the text (ч. 3, с. 19–20), not a copy of plan № 48.
   - tar-letter: a letter folded in three and sealed with red wax; (1) open, its lines. Napoleon's letter to Kutuzov brought by
     Lauriston, «Moscou, le 3 octobre, 1812» (там же, с. 79). The sheet and the seal are ours.
   - tar-verses: a sheet of verses in a fair hand, folded once; (1) open. Zhukovsky's «Певец во стане русских воинов», written «после
     отдачи Москвы, перед сражением при Тарутине, находясь в Московском Ополчении» (Стихотворения, т. 1, 1835, с. 289). The sheet is
     ours, not his manuscript. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const PAPER = 0xebe2c8, INK = 0x2e2a24, RED = 0xa8302a, WAX = 0x9a1f1a, RIVER = 0x6a8494, FOREST = 0x55684a, FIELD = 0xd8cba6;
const POLE = 0x6a5238, IRON = 0x2a2826, SOOT = 0x1c1a18, LOG = 0x5a3e26, EMBER = 0xc2401a, FLAME = 0xffa040, KASHA = 0xc9b48a;
const LEATHER = 0x3a2618, WOOD = 0x7a5232, BRASS = 0xc2a052, STEEL = 0x9a9ea2, FLEECE = 0xe4d8bc, HIDE = 0xa07850, CLOTH = 0x7d786a;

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
/** rows of handwriting on a sheet lying face up: thin strips of uneven length */
function writing(k: Kit, x0: number, z0: number, width: number, rows: number, step: number, y: number, seed: number) {
  for (let r = 0; r < rows; r++) {
    const len = width * (0.55 + 0.45 * Math.abs(Math.sin(seed + r * 2.3)));
    k.flat(len, 0.0018, INK, [x0 + len / 2, y, z0 + r * step]);
  }
}

export const SHAPES_TARUTINO: Record<string, Shape> = {
  /** a bivouac fire under a kettle on a tripod; (1) alight */
  'tar-campfire': (s) => {
    const k = new Kit(), g = s ? 1 : 0;
    k.put(new THREE.CircleGeometry(0.62, 18).rotateX(-Math.PI / 2), 0x2a2420, [0, 0.006, 0]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.2, r1 = 0.55 + 0.08 * Math.sin(i * 3.1);
      k.stick([Math.cos(a) * r1, 0.05, Math.sin(a) * r1], [Math.cos(a) * 0.08, 0.13, Math.sin(a) * 0.08], 0.042, 0.034, i % 2 ? LOG : 0x3e2c1e, 6);
    }
    /* the tripod of three poles bound at the top, the chain, the kettle */
    const top: [number, number, number] = [0, 1.45, 0];
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; k.stick([Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78], [top[0] + Math.cos(a) * 0.03, top[1] + 0.1, top[2] + Math.sin(a) * 0.03], 0.024, 0.02, POLE, 5); }
    k.cyl(0.035, 0.035, 0.08, 0x5a4a36, [0, top[1], 0], undefined, 8);
    /* the chain from the binding down to the kettle's bail */
    for (let i = 0; i < 10; i++) k.arc(0.016, 0.004, IRON, [0, top[1] - 0.06 - i * 0.042, 0], [0, i % 2 ? 0 : Math.PI / 2, 0], Math.PI * 2, 4, 8);
    k.arc(0.19, 0.006, IRON, [0, 0.78, 0], [0, 0, 0], Math.PI, 4, 16);
    k.lathe([[0, 0], [0.12, 0.01], [0.19, 0.07], [0.2, 0.2], [0.19, 0.27], [0.2, 0.28]], SOOT, [0, 0.5, 0], 0, 20);
    k.put(new THREE.CircleGeometry(0.185, 18).rotateX(-Math.PI / 2), s ? KASHA : SOOT, [0, 0.765, 0]);
    if (s) {
      for (let i = 0; i < 9; i++) k.ball(0.05 + 0.02 * ((i * 7) % 3), EMBER, [Math.cos(i * 2.4) * 0.14, 0.05, Math.sin(i * 2.4) * 0.14], 0.6, g);
      k.lathe([[0, 0], [0.2, 0.04], [0.19, 0.15], [0.12, 0.3], [0.05, 0.42], [0, 0.48]], FLAME, [0, 0.07, 0], g, 9);
      k.lathe([[0, 0], [0.1, 0.04], [0.09, 0.14], [0.05, 0.28], [0, 0.36]], 0xffe08a, [0.05, 0.08, -0.03], g, 7);
      k.lathe([[0, 0], [0.09, 0.03], [0.08, 0.12], [0.03, 0.24], [0, 0.3]], FLAME, [-0.1, 0.07, 0.06], g, 7);
      /* the steam over the kasha */
      for (let i = 0; i < 3; i++) k.ball(0.07 + i * 0.03, 0xdedad2, [0.02 * i, 0.86 + i * 0.12, -0.01 * i], 0.7);
    }
    return k.done();
  },

  /** a riding whip lying on the ground: handle, wrist loop, the braided lash */
  'tar-nagaika': () => {
    const k = new Kit(), y = 0.016;
    k.stick([-0.3, y, 0], [-0.08, y, 0], 0.014, 0.012, WOOD, 10);
    for (const x of [-0.3, -0.08]) k.cyl(0.016, 0.016, 0.012, BRASS, [x, y, 0], [0, 0, Math.PI / 2], 10);
    k.arc(0.035, 0.004, LEATHER, [-0.34, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 14);
    /* the lash: a braid that thins and bends, ending in a knot */
    let px = -0.08, pz = 0;
    for (let i = 1; i <= 14; i++) {
      const x = -0.08 + i * 0.028, z = 0.03 * Math.sin(i * 0.45), r = 0.011 - i * 0.0004;
      k.stick([px, y, pz], [x, y, z], r, r * 0.95, i % 2 ? LEATHER : 0x4a3222, 6);
      px = x; pz = z;
    }
    k.ball(0.016, LEATHER, [px + 0.01, y, pz]);
    return k.done();
  },

  /** brass dividers lying on their side; (1) opened */
  'tar-dividers': (s) => {
    const k = new Kit(), y = 0.008, half = s ? 0.34 : 0.04, L = 0.16;
    k.cyl(0.011, 0.011, 0.012, BRASS, [0, y, 0], undefined, 14);
    for (const side of [-1, 1]) {
      const a = side * half, tx = Math.sin(a) * L, tz = Math.cos(a) * L;
      k.rod([0, y, 0], [tx * 0.78, y, tz * 0.78], 0.007, BRASS);
      k.stick([tx * 0.78, y, tz * 0.78], [tx, y, tz], 0.003, 0.0008, STEEL, 6);
    }
    return k.done();
  },

  /** a sheepskin coat rolled and tied; (1) laid open, the fleece inside */
  'tar-polushubok': (s) => {
    const k = new Kit();
    if (!s) {
      k.cyl(0.09, 0.09, 0.56, HIDE, [0, 0.09, 0], [0, 0, Math.PI / 2], 18);
      for (const x of [-0.28, 0.28]) k.put(new THREE.RingGeometry(0.02, 0.088, 18).rotateY(Math.PI / 2 * (x < 0 ? -1 : 1)), FLEECE, [x * 1.003, 0.09, 0]);
      for (const x of [-0.17, 0.17]) k.arc(0.093, 0.006, LEATHER, [x, 0.09, 0], [0, Math.PI / 2, 0], Math.PI * 2, 4, 20);
      return k.done();
    }
    /* open: the body, the two sleeves spread, the collar; fleece up */
    k.box(0.56, 0.02, 0.82, FLEECE, [0, 0.012, 0.06]);
    k.box(0.58, 0.012, 0.84, HIDE, [0, 0.003, 0.06]);
    for (const side of [-1, 1]) k.box(0.46, 0.022, 0.15, FLEECE, [side * 0.5, 0.012, -0.24], [0, side * 0.25, 0]);
    k.box(0.3, 0.03, 0.08, 0xd6c8a8, [0, 0.02, -0.36]);
    for (let i = 0; i < 4; i++) k.ball(0.01, 0x2a2018, [0.02, 0.026, -0.25 + i * 0.16]);
    return k.done();
  },

  /** the militia's cap standing on its rim: grey cloth, the brass cross in front */
  'tar-cap': () => {
    const k = new Kit();
    k.cyl(0.098, 0.104, 0.19, CLOTH, [0, 0.095, 0], undefined, 24);
    k.cyl(0.105, 0.105, 0.012, 0x6e695e, [0, 0.19, 0], undefined, 24);
    k.put(new THREE.CircleGeometry(0.104, 24).rotateX(-Math.PI / 2), 0x6e695e, [0, 0.196, 0]);
    k.arc(0.1, 0.006, 0x5e594e, [0, 0.01, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 24);
    /* the cross of hammered brass, its arms widening at their ends */
    const f = -0.101;
    k.box(0.012, 0.07, 0.004, BRASS, [0, 0.112, f]);
    k.box(0.05, 0.012, 0.004, BRASS, [0, 0.127, f]);
    for (const [x, yy, w, h] of [[0, 0.148, 0.02, 0.006], [0, 0.077, 0.02, 0.006], [-0.026, 0.127, 0.006, 0.02], [0.026, 0.127, 0.006, 0.02]] as const) k.box(w, h, 0.004, BRASS, [x, yy, f]);
    return k.done();
  },

  /** the camp on the Nara, north up (−z); (1) the roads in red */
  'tar-plan': (s) => {
    const k = new Kit(), W = 0.6, D = 0.46, top = 0.0042;
    k.box(W, 0.003, D, PAPER, [0, 0.0015, 0]);
    k.box(W - 0.02, 0.0005, 0.002, INK, [0, top, -D / 2 + 0.012]).box(W - 0.02, 0.0005, 0.002, INK, [0, top, D / 2 - 0.012]);
    k.box(0.002, 0.0005, D - 0.02, INK, [-W / 2 + 0.012, top, 0]).box(0.002, 0.0005, D - 0.02, INK, [W / 2 - 0.012, top, 0]);
    /* the fields south of the river, the forest on the left (west) and the abatis in it */
    k.box(0.42, 0.0004, 0.2, FIELD, [0.03, top, 0.07]);
    k.box(0.14, 0.0004, 0.3, FOREST, [-0.22, top + 0.0001, 0.04]);
    for (let i = 0; i < 6; i++) line(k, [[-0.16, -0.08 + i * 0.04], [-0.145, -0.06 + i * 0.04]], top + 0.0004, 0.002, INK);
    /* the Nara from the west, with its bends, the hachures of its steep right (south) bank */
    const nara: [number, number][] = [[-0.29, -0.12], [-0.2, -0.1], [-0.12, -0.13], [-0.04, -0.1], [0.04, -0.12], [0.12, -0.09], [0.2, -0.11], [0.29, -0.08]];
    line(k, nara, top + 0.0006, 0.007, RIVER);
    for (let i = 0; i < 22; i++) { const x = -0.26 + i * 0.024, z = -0.1 + 0.012 * Math.sin(i); line(k, [[x, z], [x + 0.004, z + 0.014]], top + 0.0005, 0.0012, INK); }
    /* the village on the road, the road from the north (Moscow) through it to the south (Kaluga) */
    line(k, [[0.02, -0.22], [0.025, -0.11], [0.03, 0.0], [0.04, 0.21]], top + 0.0005, 0.003, INK);
    for (let i = 0; i < 6; i++) k.box(0.008, 0.0006, 0.006, INK, [0.015 + (i % 2) * 0.022, top + 0.0007, -0.085 + Math.floor(i / 2) * 0.014]);
    /* four lines of the corps: short red and dark bars across the camp */
    for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) k.box(0.05, 0.0006, 0.007, r === 3 ? INK : RED, [-0.12 + i * 0.065, top + 0.0007, -0.05 + r * 0.035]);
    /* the cartouche and the north arrow */
    k.box(0.16, 0.0005, 0.05, 0xd8ccb0, [0.18, top + 0.0002, 0.19]);
    for (let i = 0; i < 3; i++) k.box(0.12 - i * 0.02, 0.0004, 0.004, INK, [0.18, top + 0.0005, 0.176 + i * 0.012]);
    k.box(0.003, 0.0005, 0.04, INK, [-0.26, top + 0.0005, -0.17]);
    if (s) {
      /* to Tula (south-east), to Kaluga (south-west), and the enemy's road from Smolensk bending towards Tarutino in the north-west */
      line(k, [[0.04, 0.05], [0.16, 0.14], [0.27, 0.2]], top + 0.0009, 0.005, RED, true);
      line(k, [[0.03, 0.05], [-0.08, 0.15], [-0.2, 0.2]], top + 0.0009, 0.005, RED, true);
      line(k, [[-0.29, -0.2], [-0.16, -0.17], [-0.05, -0.2], [0.1, -0.21], [0.25, -0.2]], top + 0.0009, 0.004, INK, true);
      line(k, [[0.025, -0.11], [-0.1, -0.175]], top + 0.0011, 0.003, RED);
    }
    return k.done();
  },

  /** a letter folded in three, sealed with red wax; (1) open */
  'tar-letter': (s) => {
    const k = new Kit(), top = 0.0032;
    if (!s) {
      k.box(0.17, 0.004, 0.11, PAPER, [0, 0.002, 0]);
      k.box(0.168, 0.0006, 0.002, 0xd4c8aa, [0, 0.0043, -0.02]);
      k.cyl(0.016, 0.017, 0.004, WAX, [0, 0.005, 0.012], undefined, 16);
      for (let i = 0; i < 3; i++) k.flat(0.07 - i * 0.015, 0.0018, INK, [-0.03, 0.0045, 0.03 + i * 0.01]);
      return k.done();
    }
    k.box(0.21, 0.0016, 0.29, PAPER, [0, 0.0008, 0]);
    for (const z of [-0.048, 0.048]) k.box(0.21, 0.0003, 0.0015, 0xd4c8aa, [0, 0.0017, z]);
    writing(k, -0.085, -0.11, 0.17, 10, 0.012, top - 0.0012, 1.2);
    k.flat(0.05, 0.003, INK, [0.05, top - 0.0012, 0.03]);
    k.cyl(0.016, 0.017, 0.003, WAX, [0.08, 0.002, 0.12], undefined, 16);
    return k.done();
  },

  /** a sheet of verses folded once; (1) open */
  'tar-verses': (s) => {
    const k = new Kit(), top = 0.0026;
    if (!s) {
      k.box(0.13, 0.003, 0.2, PAPER, [0, 0.0015, 0]);
      writing(k, -0.05, -0.08, 0.09, 4, 0.012, 0.0032, 3.1);
      return k.done();
    }
    for (const side of [-1, 1]) {
      k.box(0.13, 0.0016, 0.2, PAPER, [side * 0.066, 0.0008, 0]);
      /* quatrains: four lines, a gap, four lines, the second and fourth set in */
      for (let st = 0; st < 3; st++) for (let r = 0; r < 4; r++) {
        const len = 0.075 + 0.02 * Math.abs(Math.sin(st * 3 + r + side)), x0 = side * 0.066 - 0.05 + (r % 2 ? 0.012 : 0);
        k.flat(len, 0.0016, INK, [x0 + len / 2, top - 0.0008, -0.075 + st * 0.055 + r * 0.011]);
      }
    }
    k.box(0.002, 0.0004, 0.2, 0xd4c8aa, [0, 0.0018, 0]);
    k.flat(0.05, 0.0024, INK, [-0.066, top - 0.0006, -0.092]);
    return k.done();
  },
};

export const FEEL_TARUTINO: Record<string, Feel> = {
  'tar-campfire': 'metal', 'tar-nagaika': 'cloth', 'tar-dividers': 'metal', 'tar-polushubok': 'cloth', 'tar-cap': 'cloth',
  'tar-plan': 'paper', 'tar-letter': 'paper', 'tar-verses': 'paper',
};
