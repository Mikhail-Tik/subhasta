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
   - tar-plan: plan No. 48 «План лагеря при Тарутине» of the atlas to part 3 (к с. 19; the scan of the 1840 edition on archive.org,
     leaf 24), north up and hand-tinted: the Nara with its brooks, Tarutino and its church on the north bank, the long village beyond
     the bridge, the corps in two lines before the wood, the seventh on the west wing, the cuirassiers and the abatis behind, the
     vanguard on the Moscow road, Makarova, Agafyino, Troitskaya, Letashevka; (1) the roads the camp holds drawn in red — south by the
     two Kaluga roads and away south-east to Tula (the Tula road is off the plan's edge: its line is ours). Drawn after the plan, not
     a facsimile: the hills' hachures, the numbers of the corps and the lettering are left out.
   - tar-letter: a letter folded in three and sealed with red wax; (1) open, its lines. Napoleon's letter to Kutuzov brought by
     Lauriston, «Moscou, le 3 octobre, 1812» (там же, с. 79). The sheet and the seal are ours.
   - tar-verses: a sheet of verses in a fair hand, folded once; (1) open. Zhukovsky's «Певец во стане русских воинов», written «после
     отдачи Москвы, перед сражением при Тарутине, находясь в Московском Ополчении» (Стихотворения, т. 1, 1835, с. 289). The sheet is
     ours, not his manuscript.
   - tar-market (B-46): a sutler's tray of planks on two trestles at the camp's market: a striped watermelon, a bunch of grapes and a
     pineapple with its crown; (1) the watermelon cut, a half lying red side up and a slice before it. «Здесь сверх необходимых
     жизненных припасов можно покупать арбузы, виноград и даже ананасы!..» (Ф. Н. Глинка, «Письма русского офицера», письмо 30
     сентября 1812 г.; М.: Правда, 1990, с. 84). The tray and the fruit's look: ours.
   - tar-chair (B-51): a Voltaire armchair of mahogany from a manor house, its back high and slightly raked, its arms rolled, the seat
     and back in striped silk, a gilt bead along the frame, a foreleg broken and charred where it lay in the fire; (1) a leg torn off
     and burning in the embers before it. «На биваках у казаков сгорают диваны, вольтеровы кресла, шифоньерки, бонбоньерки, кушетки,
     козетки и проч.» (Ф. Н. Глинка, письмо 9 октября 1812 г., дача Кусовникова близ Тарутина; М.: Правда, 1990, с. 87). The chair's
     make and silk: ours, after the common Voltaire chair of the day.
   - tar-report (B-55): Kutuzov's report to the Emperor on the envoy's visit, being written: a sheet with its lines, a goose quill
     laid across it, a pewter inkwell and a sand-box; (1) folded into a packet, the address in two lines, sealed red, the quill in the
     inkwell. In the report: «народ почитает настоящую войну как бы за нашествие татар» (Михайловский-Данилевский, ч. 3, с. 78).
     The hand, the sheet and the inkwell are ours.
   - tar-surtuk (B-57): Kutuzov's frock coat of dark green cloth folded on the bench, the collar and gilt buttons showing; (1) laid
     out at its length. «Обыкновенно на немъ былъ сюртукъ… готовясь принять Наполеонова посла, онъ впервые надѣлъ мундиръ»
     (Михайловский-Данилевский, ч. 3, с. 77); cut, cloth and buttons: the type, ours.
   - tar-pech (B-58): the face of the white stove in Kutuzov's izba as the orderly keeps it for the night: (0) the заслонка leant aside,
     logs alight in the mouth, the горнило aglow; (1) the wood burnt down and the mouth shut. The stove, its fire and the hour of it:
     ours, after the common Russian stove (БРЭ, «Русская печь»); the face is the Fili stove's (shapes/fili.ts pechFace).
   - tar-postel (B-58): the field marshal's bed along the back wall: a plain frame on four legs, a striped mattress, a pillow, a dark
     woollen blanket; (1) the blanket turned back for the night. «Фельдмаршал сидел на постели, в сюртуке, потому что на войне никогда
     по ночам не раздевался» (Михайловский-Данилевский, ч. 3, с. 272, by Bolgovsky's notes). The bed and its bedding: ours.
   - tar-znamenie (B-58): a copy of the Kursk icon of the Sign: a board with its raised margins, the gold ground, the Mother of God
     half-length with her hands raised, the Child in a round medallion on her breast; the faces left as plain ochre ovals. «Граждане
     города Курска… поднесли ему список с чудотворной иконы Знамения Божией Матери» (там же, с. 127). The painting: ours, after the type.
   - tar-crosses (B-58): a small box open on the table with soldiers' crosses of the Military Order laid in it on their ribbons, one
     lying before it; (1) the lid shut. «Часто приходили к нему воины-крестьяне, и были награждаемы им знаками отличия Военного ордена»
     (там же, с. 128). The box and the crosses' make: ours, after the common look of the decoration of 1807. */

import * as THREE from 'three';
import { Kit } from '../props';
import { hearth } from '../hearth';
import { pechFace } from './fili';
import type { Shape, Feel } from '../props';

const PAPER = 0xebe2c8, INK = 0x2e2a24, RED = 0xa8302a, WAX = 0x9a1f1a, RIVER = 0x6a8494, WOOD_WASH = 0xb4b896;
const POLE = 0x6a5238, IRON = 0x2a2826, SOOT = 0x1c1a18, FLAME = 0xffa040, KASHA = 0xc9b48a;
const LEATHER = 0x3a2618, WOOD = 0x7a5232, BRASS = 0xc2a052, STEEL = 0x9a9ea2, FLEECE = 0xe4d8bc, HIDE = 0xa07850, CLOTH = 0x7d786a;
const RIND = 0x3e6a2e, RIND_DARK = 0x1f3a1a, FLESH = 0xd23a3a, PIP = 0x1a1410, GRAPE = 0x4a2a4a, GRAPE_BLOOM = 0x6a4a6e, STALK = 0x5a4a2a;
const PINE = 0xb08a3a, PINE_DARK = 0x7a5a22, LEAF = 0x4a7a3a, PLANK = 0x8a6a45;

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
    hearth(k, !!s);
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

  /** B-22: plan No. 48 «План лагеря при Тарутине» (Михайловский-Данилевский, ч. 3, к с. 19), north up (−z), hand-tinted; (1) the roads
   *  south drawn in red: the camp shuts the roads to Kaluga and Tula */
  'tar-plan': (s) => {
    const k = new Kit(), W = 0.4, D = 0.58, top = 0.0042;
    /* the plan's frame: u from west to east, v from north to south, as on the engraving */
    const P = (u: number, v: number): [number, number] => [(u - 0.5) * 0.34, -0.24 + v * 0.5];
    const path = (pts: [number, number][]) => pts.map(([u, v]) => P(u, v));
    const blot = (u: number, v: number, w: number, d: number, c: number, h = 0.0007, turn = 0) => { const [x, z] = P(u, v); k.box(w, 0.0004, d, c, [x, top + h, z], [0, turn, 0]); };
    k.box(W, 0.003, D, PAPER, [0, 0.0015, 0]);
    for (const [w, d, e] of [[0.36, 0.52, 0.0022], [0.352, 0.512, 0.0011]] as const) {
      k.box(w, 0.0005, e, INK, [0, top, 0.01 - d / 2]).box(w, 0.0005, e, INK, [0, top, 0.01 + d / 2]);
      k.box(e, 0.0005, d, INK, [-w / 2, top, 0.01]).box(e, 0.0005, d, INK, [w / 2, top, 0.01]);
    }
    /* the title above the frame («N. 48. План лагеря при Тарутине») and the scale of versts beneath */
    k.box(0.03, 0.0005, 0.006, INK, [0, top, -0.276]).box(0.2, 0.0005, 0.009, INK, [0, top, -0.262]);
    line(k, [[-0.11, 0.275], [0.11, 0.275]], top + 0.0002, 0.0015, INK);
    for (let i = 0; i <= 4; i++) k.box(0.0012, 0.0005, 0.006, INK, [-0.11 + i * 0.055, top, 0.275]);
    /* the woods: all the south behind the camp and a strip on the west; drawn as a tint and the engraver's little trees */
    for (const [u, v, w, d] of [[0.5, 0.79, 0.34, 0.2], [0.18, 0.62, 0.11, 0.12], [0.06, 0.2, 0.04, 0.2], [0.86, 0.6, 0.09, 0.08], [0.6, 0.6, 0.12, 0.04]] as const)
      blot(u, v, w, d, WOOD_WASH, 0.0002);
    for (let i = 0; i < 90; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.873;
      const u = a - Math.floor(a), v = b - Math.floor(b);
      const [uu, vv] = i < 70 ? [0.02 + u * 0.96, 0.56 + v * 0.43] : [0.02 + u * 0.1, 0.02 + v * 0.4];
      if (i < 70 && vv < 0.62 && uu > 0.36 && uu < 0.72) continue;
      blot(uu, vv, 0.003, 0.003, 0x2f3a28, 0.0005, i);
    }
    /* the Nara from the west, under Tarutino, bending south and away east by Agafyino; the brook from the north and the one through
       Makarova joining it at the church, the brook from the south at the bridge */
    line(k, path([[0, 0.402], [0.133, 0.364], [0.278, 0.311], [0.37, 0.29], [0.434, 0.284], [0.517, 0.311], [0.6, 0.325], [0.694, 0.29], [0.808, 0.269], [1, 0.251]]), top + 0.0006, 0.005, RIVER);
    line(k, path([[0.403, 0], [0.413, 0.121], [0.424, 0.248], [0.434, 0.284]]), top + 0.0006, 0.0025, RIVER);
    line(k, path([[0.06, 0.07], [0.123, 0.114], [0.258, 0.219], [0.289, 0.311]]), top + 0.0006, 0.0025, RIVER);
    line(k, path([[0.413, 0.44], [0.424, 0.332], [0.47, 0.3]]), top + 0.0006, 0.002, RIVER);
    line(k, path([[0.72, 0.33], [0.74, 0.42], [0.79, 0.52]]), top + 0.0006, 0.002, RIVER);
    /* the hachures of the steep banks above the river */
    for (let i = 0; i < 28; i++) {
      const u = 0.06 + i * 0.033, v = 0.24 - 0.06 * Math.sin(i * 0.7) + (u > 0.45 && u < 0.7 ? 0.1 : 0);
      line(k, path([[u, v], [u + 0.004, v + 0.025]]), top + 0.0005, 0.0009, INK);
    }
    /* the Moscow road from the north through Tarutino and over the bridge, south through the camp to Letashevka; the old road on the
       west */
    const road: [number, number][] = [[0.616, 0], [0.538, 0.24], [0.507, 0.311], [0.491, 0.374], [0.479, 0.538], [0.404, 0.779], [0.212, 0.944], [0.18, 1]];
    line(k, path(road), top + 0.0007, 0.0024, INK);
    line(k, path([[0.256, 0.437], [0.22, 0.7], [0.16, 0.99]]), top + 0.0007, 0.0016, INK, true);
    /* Tarutino and its church on the north bank, the long village beyond the bridge, Makarova, Agafyino, Troitskaya, Letashevka */
    blot(0.538, 0.262, 0.026, 0.02, 0x8a7d66, 0.0008, 0.5); blot(0.56, 0.272, 0.012, 0.012, INK, 0.0009);
    const [cx, cz] = P(0.448, 0.265);
    k.box(0.007, 0.0005, 0.0012, INK, [cx, top + 0.001, cz]).box(0.0012, 0.0005, 0.007, INK, [cx, top + 0.001, cz]);
    blot(0.493, 0.335, 0.022, 0.04, 0x8a7d66, 0.0008);
    for (const [u, v] of [[0.273, 0.181], [0.808, 0.233], [0.72, 0.325], [0.212, 0.94]] as const) { blot(u, v, 0.016, 0.01, INK, 0.0009, 0.3); blot(u + 0.02, v + 0.004, 0.008, 0.006, INK, 0.0009); }
    /* the corps in two lines before the wood, the seventh on the west wing, the cuirassiers behind, the abatis, the vanguard north */
    for (const [u0, u1, v] of [[0.345, 0.404, 0.413], [0.441, 0.627, 0.413], [0.42, 0.68, 0.494], [0.42, 0.68, 0.536]] as const)
      for (const dv of [0, 0.012]) { const [a, z] = P(u0, v + dv), [b] = P(u1, v + dv); k.box(b - a, 0.0005, 0.0035, RED, [(a + b) / 2, top + 0.001, z]); }
    for (const dv of [0, 0.012]) { const [a, za] = P(0.16, 0.52 + dv), [b, zb] = P(0.25, 0.49 + dv); line(k, [[a, za], [b, zb]], top + 0.001, 0.0035, RED); }
    blot(0.465, 0.6, 0.012, 0.008, INK, 0.001); blot(0.49, 0.6, 0.012, 0.008, INK, 0.001);
    for (const [u, v] of [[0.73, 0.55], [0.75, 0.57]] as const) blot(u, v, 0.016, 0.0035, RED, 0.001, -0.7);
    for (let i = 0; i < 8; i++) line(k, path([[0.46 + i * 0.008, 0.625], [0.463 + i * 0.008, 0.635]]), top + 0.001, 0.001, INK);
    for (const [u, v] of [[0.44, 0.012], [0.52, 0.01], [0.56, 0.015], [0.63, 0.02], [0.82, 0.03]] as const) blot(u, v, 0.012, 0.003, INK, 0.001);
    if (s) {
      /* the roads the camp holds: south by the Kaluga roads, and away south-east to Tula off the sheet's edge */
      line(k, path([[0.491, 0.374], [0.479, 0.538], [0.404, 0.779], [0.212, 0.944], [0.18, 1]]), top + 0.0012, 0.0045, RED, true);
      line(k, path([[0.256, 0.437], [0.22, 0.7], [0.16, 0.99]]), top + 0.0012, 0.0035, RED, true);
      line(k, path([[0.6, 0.55], [0.8, 0.7], [0.98, 0.8]]), top + 0.0012, 0.0045, RED, true);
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

  /** B-55: a report being written, the quill across it, the inkwell and the sand-box; (1) folded, addressed and sealed */
  'tar-report': (s) => {
    const k = new Kit();
    /* the inkwell of pewter, black ink in its mouth; the sand-box with its pierced lid */
    const PEWTER = 0x8e8f8a;
    k.lathe([[0, 0], [0.032, 0], [0.034, 0.006], [0.03, 0.03], [0.018, 0.036], [0.016, 0.044], [0.012, 0.044], [0, 0.04]], PEWTER, [0.15, 0, -0.1], 0, 20);
    k.cyl(0.011, 0.011, 0.002, 0x0e0c0a, [0.15, 0.043, -0.1], undefined, 12);
    k.lathe([[0, 0], [0.024, 0], [0.026, 0.008], [0.02, 0.05], [0.026, 0.056], [0, 0.058]], PEWTER, [0.15, 0, -0.03], 0, 18);
    for (let i = 0; i < 7; i++) { const a = i * 0.9; k.cyl(0.0025, 0.0025, 0.001, 0x2a2a28, [0.15 + Math.cos(a) * 0.012 * (i ? 1 : 0), 0.0585, -0.03 + Math.sin(a) * 0.012 * (i ? 1 : 0)], undefined, 6); }
    /* the goose quill: the shaft cut to a nib, the vane on one side */
    const quill = (g: Kit) => {
      g.stick([0, 0, 0], [0, 0, 0.21], 0.0025, 0.0035, 0xe8e0cc, 6);
      g.put(new THREE.SphereGeometry(1, 10, 4).scale(0.009, 0.0012, 0.075), 0xf2ece0, [0.008, 0, 0.13]);
      g.put(new THREE.SphereGeometry(1, 8, 4).scale(0.004, 0.001, 0.055), 0xe0d8c4, [-0.004, 0, 0.15]);
      g.put(new THREE.ConeGeometry(0.0025, 0.012, 6).rotateX(-Math.PI / 2), 0x2a2622, [0, 0, -0.005]);
    };
    if (!s) {
      k.box(0.21, 0.0016, 0.29, PAPER, [-0.06, 0.0008, 0]);
      /* the heading, the lines so far, the place left for the rest */
      k.flat(0.08, 0.0022, INK, [-0.06, 0.0018, -0.12]);
      writing(k, -0.15, -0.09, 0.17, 9, 0.012, 0.0018, 4.7);
      k.group(quill, [0.0, 0.006, 0.03], [0, -0.5, 0]);
      return k.done();
    }
    /* the packet: folded in three and across, the address in two lines, the red seal */
    k.box(0.16, 0.007, 0.105, PAPER, [-0.06, 0.0035, 0.02]);
    k.box(0.158, 0.0006, 0.002, 0xd4c8aa, [-0.06, 0.0073, -0.01]);
    k.flat(0.1, 0.002, INK, [-0.06, 0.0074, 0.03]);
    k.flat(0.07, 0.002, INK, [-0.05, 0.0074, 0.045]);
    k.cyl(0.015, 0.016, 0.004, WAX, [-0.06, 0.0085, -0.005], undefined, 16);
    k.group(quill, [0.15, 0.03, -0.1], [-1.15, 0.4, 0]);
    return k.done();
  },

  /** B-57: Kutuzov's frock coat (сюртук) of dark green cloth, laid on the bench folded in three, the collar and the top buttons
   *  showing; (1) laid out at its length along the bench, the sleeves crossed over the breast. Cut, cloth and buttons: the type, ours */
  'tar-surtuk': (s) => {
    const k = new Kit(), GREEN = 0x1f2b1d, SHADE = 0x172015, LINING = 0x3c4a34, GILT = 0xc9a24a;
    if (!s) {
      /* the folded coat: three layers of cloth, the edges a little rounded and uneven; the collar standing at the top end */
      for (let i = 0; i < 3; i++) k.bevel(0.46 - i * 0.012, 0.024, 0.34 - i * 0.01, 0.01, i === 1 ? SHADE : GREEN, [0.004 * i, 0.012 + i * 0.022, 0.003 * (i - 1)]);
      k.bevel(0.08, 0.05, 0.3, 0.012, GREEN, [-0.2, 0.075, 0]);
      k.box(0.006, 0.04, 0.24, LINING, [-0.163, 0.08, 0]);
      /* the breast's edge with five gilt buttons down it, one of the sleeves' cuffs folded under */
      for (let i = 0; i < 5; i++) k.put(new THREE.SphereGeometry(0.009, 8, 5).scale(1, 0.45, 1), GILT, [-0.14 + i * 0.07, 0.0745, 0.11]);
      k.box(0.12, 0.02, 0.06, SHADE, [0.2, 0.06, -0.12]);
      return k.done();
    }
    /* open: the back of the coat along the bench, the skirts parted at the bottom, the sleeves folded across the breast */
    k.box(0.5, 0.02, 0.36, GREEN, [-0.15, 0.01, 0]);                         // the shoulders and the breast
    for (const z of [-1, 1]) k.box(0.48, 0.016, 0.17, GREEN, [0.33, 0.008, z * 0.1], [0, z * 0.06, 0]);   // the two skirts
    k.box(0.06, 0.04, 0.3, GREEN, [-0.42, 0.02, 0]);                         // the standing collar
    for (const z of [-1, 1]) k.box(0.42, 0.03, 0.08, SHADE, [-0.12, 0.03, z * 0.04], [0, z * 0.5, 0]);   // the sleeves crossed
    for (let i = 0; i < 6; i++) k.put(new THREE.SphereGeometry(0.009, 8, 5).scale(1, 0.45, 1), GILT, [-0.36 + i * 0.075, 0.022, 0.155]);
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

  /** B-46: a sutler's tray at the market: a watermelon, grapes and a pineapple; (1) the watermelon cut */
  'tar-market': (s) => {
    const k = new Kit(), H = 0.62, W = 0.9, D = 0.5;
    /* two trestles and the planks over them, a low rim at the front */
    for (const x of [-0.34, 0.34]) {
      for (const z of [-0.16, 0.16]) k.rod([x, 0, z * 1.4], [x, H - 0.03, z * 0.6], 0.035, WOOD);
      k.box(0.06, 0.05, 0.3, WOOD, [x, H - 0.05, 0]);
    }
    for (let i = 0; i < 4; i++) k.box(W, 0.024, D / 4 - 0.006, PLANK, [0, H, -D / 2 + D / 8 + (i * D) / 4]);
    k.box(W, 0.04, 0.018, WOOD, [0, H + 0.03, -D / 2 + 0.01]);
    const top = H + 0.012;
    /* the watermelon whole, its dark stripes running pole to pole */
    const R = 0.13, wx = -0.22, wz = 0.04;
    if (!s) {
      k.put(new THREE.SphereGeometry(R, 22, 16).scale(1.2, 1, 1), RIND, [wx, top + R * 0.95, wz]);
      for (let i = 0; i < 10; i++) k.arc(R * 1.005, 0.007, RIND_DARK, [wx, top + R * 0.95, wz], [0, (i * Math.PI) / 10, Math.PI / 2], Math.PI * 2, 3, 20);
      k.stick([wx - R * 1.2, top + R, wz], [wx - R * 1.2 - 0.03, top + R + 0.02, wz], 0.006, 0.004, STALK, 6);
    } else {
      /* cut: a half lying red side up, its pips, and a slice standing before it */
      k.put(new THREE.SphereGeometry(R, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.2, 1, 1), RIND, [wx, top + R, wz]);
      k.put(new THREE.CircleGeometry(R * 0.96, 24).scale(1.2, 1, 1).rotateX(-Math.PI / 2), FLESH, [wx, top + R + 0.001, wz]);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.03 + (i % 4) * 0.018; k.box(0.008, 0.002, 0.013, PIP, [wx + 1.2 * r * Math.cos(a), top + R + 0.003, wz + r * Math.sin(a)], [0, a, 0]); }
      k.put(new THREE.CylinderGeometry(R, R, 0.03, 18, 1, false, 0, Math.PI * 0.35).rotateZ(Math.PI / 2), FLESH, [wx + 0.06, top + 0.016, wz - 0.17]);
      k.put(new THREE.CylinderGeometry(R + 0.006, R + 0.006, 0.032, 18, 1, true, 0, Math.PI * 0.35).rotateZ(Math.PI / 2), RIND, [wx + 0.06, top + 0.016, wz - 0.17]);
    }
    /* a bunch of grapes lying on a leaf */
    k.flat(0.16, 0.12, LEAF, [0.05, top + 0.002, 0.1], [0, 0.6, 0]);
    for (let i = 0; i < 22; i++) {
      const row = Math.floor(i / 5), r = 0.016;
      k.put(new THREE.SphereGeometry(r, 8, 6), i % 3 ? GRAPE : GRAPE_BLOOM, [0.02 + row * 0.022, top + r + (i % 2) * 0.012, 0.07 + ((i % 5) - 2) * 0.02 * (1 - row * 0.18)]);
    }
    k.stick([-0.01, top + 0.02, 0.07], [-0.05, top + 0.035, 0.06], 0.004, 0.003, STALK, 5);
    /* the pineapple: a gold ovoid set with its scales, the crown of stiff leaves */
    const px = 0.26, pz = -0.04, PH = 0.2;
    k.lathe([[0.001, 0], [0.05, 0.005], [0.07, 0.05], [0.075, 0.1], [0.066, 0.16], [0.04, PH], [0.001, PH + 0.006]], PINE, [px, top, pz], 0, 18);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + (r % 2) * 0.35, y = 0.025 + r * 0.03, rad = [0.06, 0.071, 0.076, 0.074, 0.066, 0.052][r]!;
      k.box(0.016, 0.014, 0.006, PINE_DARK, [px + rad * Math.cos(a), top + y, pz + rad * Math.sin(a)], [0, -a + Math.PI / 2, Math.PI / 4]);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, lean = 0.25 + (i % 3) * 0.18, len = 0.09 + (i % 4) * 0.025;
      k.stick([px, top + PH, pz], [px + Math.sin(lean) * len * Math.cos(a), top + PH + Math.cos(lean) * len, pz + Math.sin(lean) * len * Math.sin(a)], 0.009, 0.002, LEAF, 4);
    }
    return k.done();
  },

  /** B-51: a Voltaire chair from a manor house at a bivouac fire; (1) a leg torn off and burning */
  /** B-58: the field marshal's bed: frame, striped mattress, pillow, blanket; (1) the blanket turned back */
  'tar-postel': (s) => {
    const k = new Kit(), L = 1.95, W = 0.85, FRAME = 0x6e4e32, TICK = 0xd9d2c0, STRIPE = 0x5e6a7a, WOOL = 0x3a3430, WOOL_EDGE = 0x5a2a22, CASE = 0xeee8da;
    /* the frame: four legs, two side rails and two end boards, a low headboard at +x */
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) k.box(0.06, 0.34, 0.06, FRAME, [x * (L / 2 - 0.03), 0.17, z * (W / 2 - 0.03)]);
    for (const z of [-1, 1]) k.box(L, 0.09, 0.035, FRAME, [0, 0.3, z * (W / 2 - 0.018)]);
    for (const x of [-1, 1]) k.box(0.035, 0.09, W, FRAME, [x * (L / 2 - 0.018), 0.3, 0]);
    k.box(0.035, 0.32, W, FRAME, [L / 2 - 0.018, 0.5, 0]);
    k.box(L - 0.07, 0.02, W - 0.07, 0x5a3e26, [0, 0.335, 0]);                                         // the boards under the mattress
    /* the mattress of striped ticking, its edges eased; the stripes run along it */
    k.bevel(L - 0.1, 0.1, W - 0.1, 0.02, TICK, [0, 0.395, 0]);
    for (let i = 0; i < 7; i++) k.box(L - 0.12, 0.002, 0.012, STRIPE, [0, 0.446, -0.33 + i * 0.11]);
    /* the pillow at the head */
    k.put(new THREE.SphereGeometry(0.2, 16, 8).scale(1.0, 0.28, 1.7), CASE, [L / 2 - 0.3, 0.49, 0]);
    if (!s) {
      /* the blanket laid over the mattress and hanging down its front and its foot as cloth does, a band of the sheet turned over
         it under the pillow, a darker border woven across near the foot */
      const top = 0.465, front = -(W / 2 + 0.006), foot = -L / 2 + 0.04, len = L - 0.5, mid = -0.2;
      k.bevel(len, 0.03, W - 0.03, 0.01, WOOL, [mid, top, 0]);
      k.box(len - 0.02, 0.17, 0.012, WOOL, [mid, top - 0.07, front], [-0.06, 0, 0]);                  // the front's fall over the rail
      k.box(0.012, 0.15, W - 0.03, WOOL, [foot, top - 0.06, 0], [0, 0, 0.06]);                       // the foot's fall
      k.box(0.08, 0.032, W - 0.025, WOOL_EDGE, [foot + 0.16, top + 0.001, 0]);                         // the border
      k.box(0.11, 0.036, W - 0.04, 0xf2eee4, [mid + len / 2 - 0.05, top + 0.003, 0]);                 // the sheet turned over at the head
      for (const z of [-0.18, 0.1]) k.box(len - 0.2, 0.006, 0.05, 0x332e2c, [mid - 0.05, top + 0.016, z], [0, 0.03, 0]);   // folds lying along it
    } else {
      /* turned back: the blanket folded double at the foot, the sheet bare to the pillow */
      k.box(L - 0.62, 0.003, W - 0.12, 0xf2eee4, [0.05, 0.447, 0]);
      k.bevel(0.5, 0.07, W - 0.02, 0.02, WOOL, [-L / 2 + 0.3, 0.48, 0]);
      k.box(0.03, 0.07, W - 0.02, WOOL_EDGE, [-L / 2 + 0.56, 0.48, 0]);
    }
    return k.done();
  },

  /** B-58: a copy of the Kursk icon of the Sign: the board, the gold ground, the Mother of God orans, the Child in the medallion */
  'tar-znamenie': () => {
    /* B-59: drawn closer to the type of the Sign as its icons are painted: the board with raised margins and the recessed field
       (ковчег) with its bevel; the gold ground; the Mother of God half-length, orans, in a cherry maphorion edged with gold and marked
       with three stars (on the brow and the shoulders), the blue cap at her brow, the blue cuffs at her raised hands; on her breast the
       round medallion, blue within a gold rim, with the Child Emmanuel in a gold-hatched garment, both hands raised in blessing, his
       nimbus crossed; the red monograms of the Mother of God at the top. The faces are left as plain ochre ovals. What this copy looked
       like is not recorded: ours, after the type */
    const k = new Kit(), W = 0.31, H = 0.4, T = 0.026, BOARD = 0x7a5a36, MARGIN = 0x8a2a1c, BEVEL = 0x5a1a12, GOLD = 0xc9a24a, GOLD_LOW = 0xb88f3e;
    const NIMBUS = 0xe2c066, MAPHORION = 0x6a1e16, MAPH_SHADE = 0x4e1610, EDGE = 0xd8b45a, CHITON = 0x22405e, OCHRE = 0xcfa478;
    const MEDALLION = 0x2a4a6e, MED_DEEP = 0x1c3452, HIMATION = 0xc8973e, ASSIST = 0xf0d27a, RED = 0xa32818;
    k.box(W, H, T, BOARD, [0, H / 2, 0]);
    const F = -T / 2;                                                                    // the painted face of the board
    k.box(W + 0.004, H + 0.004, 0.004, MARGIN, [0, H / 2, F - 0.001]);                  // the margins (поля)
    k.box(W - 0.044, H - 0.044, 0.004, BEVEL, [0, H / 2, F - 0.0025]);                  // the bevel (лузга) round the field
    const f = F - 0.0055;                                                                 // the field, a little proud of the bevel's line
    k.box(W - 0.052, H - 0.052, 0.003, GOLD, [0, H / 2, f]);                            // the gold ground
    k.box(W - 0.052, 0.05, 0.003, GOLD_LOW, [0, 0.051, f - 0.0002]);                     // the ground warmer at the foot
    const L = (dz: number) => f - 0.0015 - dz;                                            // layers towards the eye
    /* the nimbus behind the head */
    k.put(new THREE.CircleGeometry(0.047, 28).rotateY(Math.PI), NIMBUS, [0, 0.312, L(0.0004)]);
    k.put(new THREE.RingGeometry(0.0445, 0.047, 28).rotateY(Math.PI), 0x9a7a30, [0, 0.312, L(0.0006)]);
    /* the maphorion: the broad shape of the shoulders and the hood over the head, edged with gold */
    const body = new THREE.Shape();
    body.moveTo(-0.112, 0.026); body.lineTo(0.112, 0.026); body.lineTo(0.104, 0.17); body.quadraticCurveTo(0.088, 0.24, 0.044, 0.268);
    body.quadraticCurveTo(0.038, 0.33, 0, 0.342); body.quadraticCurveTo(-0.038, 0.33, -0.044, 0.268);
    body.quadraticCurveTo(-0.088, 0.24, -0.104, 0.17); body.lineTo(-0.112, 0.026);
    k.put(new THREE.ShapeGeometry(body, 10).scale(1.035, 1.012, 1).translate(0, -0.002, 0).rotateY(Math.PI), EDGE, [0, 0, L(0.0008)]);
    k.put(new THREE.ShapeGeometry(body, 10).rotateY(Math.PI), MAPHORION, [0, 0, L(0.0012)]);
    /* its folds falling from the shoulders, darker */
    for (const [x, rz, len] of [[-0.06, 0.12, 0.12], [-0.03, 0.05, 0.13], [0.03, -0.05, 0.13], [0.06, -0.12, 0.12]] as const)
      k.box(0.006, len, 0.0006, MAPH_SHADE, [x, 0.03 + len / 2, L(0.0016)], [0, 0, rz]);
    /* the face in the hood's oval, the blue cap at the brow under it, the three stars */
    k.put(new THREE.CircleGeometry(0.03, 20).scale(0.76, 1, 1).rotateY(Math.PI), CHITON, [0, 0.3, L(0.0016)]);
    k.put(new THREE.CircleGeometry(0.024, 18).scale(0.74, 1, 1).rotateY(Math.PI), OCHRE, [0, 0.294, L(0.002)]);
    const star = (x: number, y: number) => {
      const st = new THREE.Shape();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 0.0034 : 0.0085; st[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
      k.put(new THREE.ShapeGeometry(st).rotateY(Math.PI), EDGE, [x, y, L(0.0022)]);
    };
    star(0, 0.334); star(-0.072, 0.214); star(0.072, 0.214);
    /* the arms raised in prayer: the wide sleeves of the maphorion, the blue cuffs edged with gold, the open palms */
    for (const x of [-1, 1]) {
      k.group((g) => {
        g.box(0.034, 0.11, 0.0008, MAPHORION, [0, 0.055, 0]);
        g.box(0.036, 0.004, 0.0008, EDGE, [0, 0.11, -0.0002]);
        g.box(0.026, 0.02, 0.0008, CHITON, [0, 0.12, -0.0002]);
        g.box(0.027, 0.003, 0.0008, EDGE, [0, 0.131, -0.0004]);
        g.put(new THREE.CircleGeometry(0.012, 12).scale(0.85, 1.25, 1).rotateY(Math.PI), OCHRE, [0, 0.146, -0.0006]);
      }, [x * 0.086, 0.176, L(0.0014)], [0, 0, x * -0.2]);
    }
    /* the medallion on her breast: the gold rim, the blue deepening outward, and in it the Child Emmanuel, half-length */
    k.put(new THREE.CircleGeometry(0.054, 32).rotateY(Math.PI), EDGE, [0, 0.148, L(0.0024)]);
    k.put(new THREE.CircleGeometry(0.0495, 32).rotateY(Math.PI), MED_DEEP, [0, 0.148, L(0.0028)]);
    k.put(new THREE.CircleGeometry(0.041, 32).rotateY(Math.PI), MEDALLION, [0, 0.148, L(0.0031)]);
    k.put(new THREE.CircleGeometry(0.016, 18).rotateY(Math.PI), NIMBUS, [0, 0.172, L(0.0034)]);
    for (const [dx, dy, w, h] of [[0, 0.007, 0.004, 0.012], [-0.009, 0, 0.007, 0.003], [0.009, 0, 0.007, 0.003]] as const)
      k.box(w, h, 0.0005, RED, [dx, 0.172 + dy, L(0.0036)]);                              // the cross in his nimbus
    k.put(new THREE.CircleGeometry(0.0098, 14).scale(0.82, 1, 1).rotateY(Math.PI), OCHRE, [0, 0.169, L(0.004)]);
    const child = new THREE.Shape();
    child.moveTo(-0.028, 0.112); child.lineTo(0.028, 0.112); child.quadraticCurveTo(0.03, 0.145, 0.012, 0.158); child.lineTo(-0.012, 0.158);
    child.quadraticCurveTo(-0.03, 0.145, -0.028, 0.112);
    k.put(new THREE.ShapeGeometry(child, 8).rotateY(Math.PI), HIMATION, [0, 0, L(0.0036)]);
    for (let i = 0; i < 5; i++) k.box(0.0012, 0.03, 0.0004, ASSIST, [-0.016 + i * 0.008, 0.13, L(0.004)], [0, 0, (i - 2) * 0.12]);   // the gold hatching
    for (const x of [-1, 1]) k.put(new THREE.CircleGeometry(0.0055, 10).scale(0.8, 1.2, 1).rotateY(Math.PI), OCHRE, [x * 0.026, 0.152, L(0.004)]);
    /* the monograms ΜΡ ΘΥ in red at the top, each under its titlo: a hint of the letters, not a lettering */
    for (const x of [-1, 1]) {
      const cx = x * 0.098;
      k.box(0.022, 0.0025, 0.0005, RED, [cx, 0.36, L(0.0008)]);
      for (let i = 0; i < 3; i++) k.box(0.0026, 0.014, 0.0005, RED, [cx - 0.007 + i * 0.007, 0.346, L(0.0008)]);
    }
    /* the hanger at the top of the back */
    k.arc(0.012, 0.002, 0x4a4440, [0, H + 0.008, T / 2 - 0.004], undefined, Math.PI, 4, 10);
    return k.done();
  },

  /** B-58: soldiers' crosses of the Military Order in a small open box on the table, one before it; (1) the lid shut */
  'tar-crosses': (s) => {
    const k = new Kit(), BOX = 0x5a3a24, BOX_DARK = 0x3e2818, VELVET = 0x3a1e22, SILVER = 0xc8ccd0, BLACK = 0x17161a, ORANGE = 0xd4782a;
    const BW = 0.2, BD = 0.13, BH = 0.045;
    /* one cross pattée, its arms widening outward, a round medallion in the middle; on a ribbon of five stripes, three black and two orange */
    const cross = (g: Kit, scale = 1) => {
      const arm = new THREE.Shape();
      arm.moveTo(-0.0035, 0); arm.lineTo(0.0035, 0); arm.lineTo(0.0085, 0.0165); arm.lineTo(-0.0085, 0.0165); arm.lineTo(-0.0035, 0);
      for (let i = 0; i < 4; i++) g.put(new THREE.ExtrudeGeometry(arm, { depth: 0.0016, bevelEnabled: false }).rotateX(-Math.PI / 2).rotateY((i * Math.PI) / 2).scale(scale, 1, scale), SILVER, [0, 0, 0]);
      g.cyl(0.0058 * scale, 0.0058 * scale, 0.0024, SILVER, [0, 0.0012, 0], undefined, 14);
      g.cyl(0.0042 * scale, 0.0042 * scale, 0.0006, 0xb0b4b8, [0, 0.0026, 0], undefined, 12);
      const bands = [BLACK, ORANGE, BLACK, ORANGE, BLACK];
      bands.forEach((c, i) => g.box(0.0048 * scale, 0.0008, 0.028 * scale, c, [(-0.0096 + i * 0.0048) * scale, 0.0004, -0.03 * scale]));
    };
    /* the box: its floor, sides and the velvet lining */
    k.box(BW, 0.008, BD, BOX_DARK, [0, 0.004, 0]);
    for (const z of [-1, 1]) k.box(BW, BH, 0.008, BOX, [0, BH / 2, z * (BD / 2 - 0.004)]);
    for (const x of [-1, 1]) k.box(0.008, BH, BD - 0.016, BOX, [x * (BW / 2 - 0.004), BH / 2, 0]);
    k.box(BW - 0.016, 0.004, BD - 0.016, VELVET, [0, 0.01, 0]);
    if (!s) {
      /* six crosses in two rows on the velvet, the ribbons towards the back */
      for (let i = 0; i < 6; i++) k.group((g) => cross(g, 0.95), [-0.06 + (i % 3) * 0.06, 0.013, 0.012 - Math.floor(i / 3) * 0.05], [0, Math.PI, 0]);
      /* the lid thrown back on its hinges at the back edge, leaning out */
      k.group((g) => { g.box(BW, 0.008, BD, BOX, [0, 0.004, -BD / 2]); g.box(BW - 0.016, 0.002, BD - 0.016, VELVET, [0, -0.001, -BD / 2]); }, [0, BH, BD / 2], [1.92, 0, 0]);
      /* one cross lying before the box on its ribbon, ready to be given */
      k.group((g) => cross(g, 1), [0.03, 0, -0.12], [0, 2.7, 0]);
    } else {
      k.box(BW + 0.004, 0.01, BD + 0.004, BOX, [0, BH + 0.005, 0]);
      k.box(0.03, 0.004, 0.006, 0xb8962a, [0, BH - 0.004, -BD / 2 - 0.004]);                            // the clasp
    }
    return k.done();
  },

  /** B-58: the stove's face in Kutuzov's izba: (0) burning, the заслонка aside; (1) burnt down, shut */
  'tar-pech': (s) => {
    const k = new Kit();
    pechFace(k, s ? 'shut' : 'burning');
    return k.done();
  },

  'tar-chair': (s) => {
    const k = new Kit(), MAHOGANY = 0x5a2a1a, MAHOG_DARK = 0x3e1c12, GILT = 0xc9a24a, SILK = 0xc0ab78, STRIPE = 0xa0644e, CHAR = 0x1a1412;
    const W = 0.66, D = 0.62, SH = 0.42;
    /* the legs: turned at the front, plain and splayed at the back; the near foreleg broken and charred at its foot */
    for (const [x, z, back] of [[-W / 2 + 0.05, -D / 2 + 0.05, 0], [W / 2 - 0.05, -D / 2 + 0.05, 0], [-W / 2 + 0.05, D / 2 - 0.05, 1], [W / 2 - 0.05, D / 2 - 0.05, 1]] as const) {
      if (back) { k.stick([x, 0, z + 0.04], [x, SH - 0.06, z], 0.022, 0.026, MAHOGANY, 8); continue; }
      const broken = x > 0 && s === 0;
      if (broken) { k.stick([x, 0.12, z], [x, SH - 0.06, z], 0.024, 0.028, MAHOGANY, 8).stick([x, 0.05, z], [x, 0.12, z], 0.02, 0.024, CHAR, 8, 0.25); continue; }
      if (x > 0 && s) { k.stick([x, 0.16, z], [x, SH - 0.06, z], 0.024, 0.028, MAHOGANY, 8).ball(0.025, CHAR, [x, 0.16, z], 0.6); continue; }
      k.lathe([[0.016, 0], [0.024, 0.03], [0.018, 0.09], [0.028, 0.16], [0.02, 0.26], [0.03, SH - 0.06]], MAHOGANY, [x, 0, z], 0, 10);
    }
    /* the seat rail with its gilt bead, the cushion in striped silk */
    k.box(W, 0.07, D, MAHOG_DARK, [0, SH - 0.035, 0]);
    k.box(W + 0.006, 0.008, 0.008, GILT, [0, SH - 0.04, -D / 2 - 0.002]);
    k.bevel(W - 0.08, 0.07, D - 0.08, 0.02, SILK, [0, SH + 0.03, 0.01]);
    /* the silk's narrow stripes, woven flat into its top (the silk soiled where men have sat on it) */
    for (let i = -4; i <= 4; i++) k.box(0.014, 0.002, D - 0.12, STRIPE, [i * 0.062, SH + 0.066, 0.01]);
    k.put(new THREE.CircleGeometry(0.08, 14).rotateX(-Math.PI / 2).scale(1.3, 1, 1), 0x9c8860, [0.04, SH + 0.0675, 0.05], [0, 0.4, 0]);
    /* the high back, raked, framed in mahogany with a gilt bead, a rolled crest at its top */
    k.group((g) => {
      g.bevel(W - 0.1, 0.62, 0.08, 0.02, SILK, [0, 0.31, 0]);
      for (let i = -3; i <= 3; i++) g.box(0.014, 0.58, 0.002, STRIPE, [i * 0.07, 0.31, -0.041]);
      g.box(0.05, 0.66, 0.09, MAHOGANY, [-(W - 0.05) / 2, 0.33, 0]).box(0.05, 0.66, 0.09, MAHOGANY, [(W - 0.05) / 2, 0.33, 0]);
      g.stick([-(W - 0.04) / 2, 0.67, 0], [(W - 0.04) / 2, 0.67, 0], 0.035, 0.035, MAHOGANY, 10);
      g.box(W - 0.06, 0.008, 0.01, GILT, [0, 0.64, -0.045]);
    }, [0, SH, D / 2 - 0.06], [-0.18, 0, 0]);
    /* the rolled arms on their scrolled supports */
    for (const x of [-W / 2 + 0.04, W / 2 - 0.04]) {
      k.stick([x, SH + 0.22, -D / 2 + 0.06], [x, SH + 0.22, D / 2 - 0.08], 0.03, 0.03, MAHOGANY, 10);
      k.stick([x, SH, -D / 2 + 0.08], [x, SH + 0.2, -D / 2 + 0.06], 0.022, 0.03, MAHOGANY, 8);
      k.ball(0.034, MAHOGANY, [x, SH + 0.22, -D / 2 + 0.05]);
      k.box(0.008, 0.008, D - 0.16, GILT, [x, SH + 0.252, 0]);
    }
    if (s) {
      /* the leg torn off and laid in the embers: charred, its end glowing */
      k.group((g) => {
        g.lathe([[0.016, 0], [0.024, 0.03], [0.018, 0.09], [0.028, 0.16], [0.02, 0.26]], MAHOGANY, [0, 0, 0], 0, 10);
        g.cyl(0.026, 0.024, 0.06, CHAR, [0, 0.03, 0], undefined, 10, 0.2);
        g.ball(0.026, 0xff7a2a, [0, 0, 0], 0.5, 1);
      }, [0.1, 0.03, -D / 2 - 0.35], [0, 0.4, Math.PI / 2]);
    }
    return k.done();
  },
};

export const FEEL_TARUTINO: Record<string, Feel> = {
  'tar-market': 'wood', 'tar-chair': 'wood', 'tar-pech': 'clay', 'tar-postel': 'cloth', 'tar-znamenie': 'wood', 'tar-crosses': 'metal',
  'tar-campfire': 'metal', 'tar-nagaika': 'cloth', 'tar-dividers': 'metal', 'tar-polushubok': 'cloth', 'tar-cap': 'cloth',
  'tar-plan': 'paper', 'tar-letter': 'paper', 'tar-verses': 'paper', 'tar-report': 'paper', 'tar-surtuk': 'cloth',
};
