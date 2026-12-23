/* field3d/room/shapes/fili.ts — things one takes into the hand for the scene: Фили, совет 1 (13) сентября 1812 года. Built with the
   Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by shapes/index.ts.

   What each shape follows (the scene's data says the same with its sources, data/eras/timemachine/fili-1812.ts):
   - fili-map: a sheet of the environs of Moscow lying north up: the Moskva with its loops, the town within its rampart, the Smolensk
     road from the west and the road out to the south-east, the line of the position between Fili and the Sparrow Hills, the enemy's
     columns and the turning column; (1) the way of the retreat through the town on to the road to Ryazan drawn in red. The map that
     lay in the izba is not known: this is our scheme at about 1 : 22 000, not a copy of a sheet. A pair of dividers lies on it.
   - fili-journal: a ledger in leather; (1) opened on the day, a heading and a short list of names under it (the entry of 1 September
     lists the eight present, Безотосный, с. 140). Strokes of ink, not a reading.
   - fili-candles: two tallow candles in iron candlesticks; (1) lit. No source names the light of the council: ours.
   - fili-icons: a corner shelf with three icons on gilt grounds (the saints as a halo and a robe, no face drawn), a linen towel with
     red woven ends over them and a lamp of red glass on its chains; (1) the lamp lit. The icons of the Фролов house are not described.
   - fili-pech: the mouth of a whitewashed Russian stove, its hearth ledge (шесток) with a cast-iron pot, the oven fork, logs drying
     below; (0) the iron door (заслонка) shut, (1) set aside, embers inside. The ledge and the mouth after БРЭ «Русская печь»; the
     rest ours.
   - fili-musket: the infantry musket of the 1808 pattern lying on its left side, lock up: a 114 cm barrel in a stock held by brass
     bands, a buff sling, the ramrod; (0) the socket bayonet in its scabbard beside it, (1) fixed, 189 cm in all (Пинк, after Федоров
     1911). The make of the lock and the stock is drawn after the type, not after one piece.
   - fili-bicorne: an officer's two-cornered hat of black felt, about 53 × 24 × 17 cm, standing on its rim: a black silk cockade a
     little right of the middle, a narrow gilt loop with a button over it, a plume of black cock's feathers above (the hat of Col.
     Е. А. Реад, Смоленский исторический музей, as its record describes it).
   - fili-afisha: Rostopchin's broadsheet № XVI of 31 August 1812: a printed sheet, the number and a rule at its head, the lines of
     type under it; (1) folded. Blocks of type, not a reading.
   - fili-order (B-46): Kutuzov's order to the governor of Kaluga, written out by a clerk and signed: a sheet with its heading, the
     lines in a clerk's hand, the signature with its flourish, the red seal broken at the head; (1) folded into a packet, tied
     crosswise and sealed, the address in two lines. «…и 29-го числа Августа имъ подписано повелѣніе Калужскому Губернатору о
     направленіи транспортовъ съ продовольствіемъ изъ Калуги на Рязанскую дорогу» (Записки А. П. Ермолова, 1865, с. 210). The
     document itself was not seen: its hand, sheet and seal are ours.
*/

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const PAPER = 0xebe2cb, PAPER_OLD = 0xe0d3b2, INK = 0x2b2620, INK_FADED = 0x5a4e40, RIVER = 0x6a8494, ROAD = 0x8a6a48;
const TOWN = 0xcdbb98, RU = 0xa8382c, FR = 0x34507a, GOLD = 0xd4af37, GILT = 0xc9a24a, BRASS = 0xb5934a, STEEL = 0x8d9296;
const STEEL_DARK = 0x4a4c4e, IRON = 0x2c2a28, LEATHER = 0x5a3520, LEATHER_DARK = 0x3e2416, BUFF = 0xd8ccb0, STOCK = 0x7a5232;
const TALLOW = 0xe6dcbc, WICK = 0x2b241d, FLAME = 0xffd27a, FIRE = 0xff8a3a, EMBER = 0xff5a20, FELT = 0x1f1d1c, SILK = 0x0f0f11;
const PLUME = 0x161618, OAK_DARK = 0x4a3220, ICON_BOARD = 0x5a3a22, OCHRE = 0xb8863a, CINNABAR = 0xb03a26, OLIVE = 0x4a5a3a;
const LINEN = 0xe8e2d2, WEAVE_RED = 0xa8322a, LAMP_RED = 0x9a1f1a, PLASTER = 0xe6e0d2, SOOT = 0x1e1a17, LOG = 0x8a6a4a;

/** a fixed scatter in [0, 1): the same numbers on every build (no Math.random) */
function hash(n: number): number {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** a line drawn on a sheet lying face up: a run of short flat strips through the points [x, z]; every other strip left out when
 *  dashed */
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
/** an ellipse drawn as a line (or dotted) on a sheet lying face up */
function ring(k: Kit, cx: number, cz: number, rx: number, rz: number, y: number, w: number, color: number, dashed = false) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) pts.push([cx + rx * Math.cos((i / 40) * Math.PI * 2), cz + rz * Math.sin((i / 40) * Math.PI * 2)]);
  line(k, pts, y, w, color, dashed);
}
/** a filled ellipse lying face up */
function disc(k: Kit, cx: number, cz: number, rx: number, rz: number, y: number, color: number) {
  k.put(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2).scale(rx, 1, rz), color, [cx, y, cz]);
}
/** lines of handwriting on a page lying face up: strokes broken into words (a pattern of a hand, not a text) */
function hand(k: Kit, x0: number, z0: number, y: number, width: number, rows: number, step: number, seed: number, color = INK, short = false) {
  for (let r = 0; r < rows; r++) {
    const len = short ? width * (0.35 + 0.4 * hash(seed + r * 7)) : r === rows - 1 ? width * (0.3 + 0.4 * hash(seed + r)) : width;
    for (let w = 0, u = 0; u < len - 0.004; w++) {
      const wl = Math.min(len - u, 0.007 + 0.02 * hash(seed + r * 131 + w * 17));
      k.flat(wl, 0.0013, color, [x0 + u + wl / 2, y, z0 + r * step + (hash(seed + w * 3 + r) - 0.5) * 0.001], [0, -0.04, 0]);
      u += wl + 0.004;
    }
  }
}
/** lines of type: even rows of word blocks, justified to the measure */
function type(k: Kit, x0: number, z0: number, y: number, width: number, rows: number, step: number, seed: number, h = 0.0024) {
  for (let r = 0; r < rows; r++) {
    const end = r === rows - 1 ? width * (0.4 + 0.3 * hash(seed + r)) : width;
    for (let w = 0, u = r === 0 ? 0.01 : 0; u < end - 0.003; w++) {
      const wl = Math.min(end - u, 0.006 + 0.022 * hash(seed + r * 97 + w * 13));
      k.flat(wl, h, INK, [x0 + u + wl / 2, y, z0 + r * step]);
      u += wl + 0.0035;
    }
  }
}
/** a half-ellipse plate standing upright in the xy plane, `t` thick along z (a flap of a hat) */
function flap(rx: number, ry: number, t: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(rx, 0);
  s.absellipse(0, 0, rx, ry, 0, Math.PI, false);
  s.lineTo(rx, 0);
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: t * 0.3, bevelSize: t * 0.4, bevelSegments: 1, curveSegments: 24 })
    .translate(0, 0, -t / 2);
}

/* the map's own frame: x east, z south, in metres of the sheet; about 0.045 m to a kilometre */
const FILI: [number, number] = [-0.22, -0.005], KREMLIN: [number, number] = [0.08, -0.002];
const MOSKVA: [number, number][] = [[-0.38, -0.04], [-0.32, -0.13], [-0.25, -0.155], [-0.19, -0.1], [-0.165, -0.02], [-0.125, 0.04], [-0.105, 0.1],
  [-0.12, 0.16], [-0.065, 0.205], [-0.015, 0.155], [0.03, 0.075], [0.07, 0.03], [0.115, 0.032], [0.165, 0.07], [0.245, 0.1], [0.38, 0.12]];
const SMOLENSK_ROAD: [number, number][] = [[-0.38, 0.055], [-0.3, 0.05], [-0.235, 0.042], [-0.16, 0.035], [-0.1, 0.028], [0.0, 0.012], KREMLIN];
const EAST_ROAD: [number, number][] = [KREMLIN, [0.18, 0.004], [0.28, 0.03], [0.38, 0.058]];

export const SHAPES_FILI: Record<string, Shape> = {
  /** the environs of Moscow on a sheet, north up; (1) the way out through the town drawn in red */
  'fili-map': (s) => {
    const k = new Kit(), W = 0.8, D = 0.6, y = 0.0034;
    k.box(W, 0.003, D, PAPER_OLD, [0, 0.0015, 0]);
    for (const [cx, cz, w, d] of [[0, -D / 2 + 0.02, W - 0.04, 0.0025], [0, D / 2 - 0.02, W - 0.04, 0.0025], [-W / 2 + 0.02, 0, 0.0025, D - 0.04], [W / 2 - 0.02, 0, 0.0025, D - 0.04]] as const)
      k.flat(w, d, INK, [cx, y, cz]);
    /* the town: its built ground, the line of the Kamer-Collegium rampart dotted round it, the Kremlin */
    disc(k, KREMLIN[0], KREMLIN[1] + 0.01, 0.09, 0.075, y - 0.0002, TOWN);
    ring(k, KREMLIN[0] + 0.01, KREMLIN[1] + 0.012, 0.17, 0.14, y, 0.0016, INK_FADED, true);
    k.box(0.016, 0.0012, 0.014, RU, [KREMLIN[0], y, KREMLIN[1]]);
    for (let i = 0; i < 26; i++) {                                                     // blocks of the streets
      const a = hash(i * 7) * Math.PI * 2, r = 0.02 + hash(i * 13) * 0.06;
      k.flat(0.008 + hash(i) * 0.008, 0.005, 0xb6a27e, [KREMLIN[0] + Math.cos(a) * r, y + 0.0001, KREMLIN[1] + 0.01 + Math.sin(a) * r * 0.8], [0, a, 0]);
    }
    /* the river, the roads, the villages as squares */
    line(k, MOSKVA, y + 0.0002, 0.006, RIVER);
    line(k, SMOLENSK_ROAD, y + 0.0003, 0.0028, ROAD);
    line(k, EAST_ROAD, y + 0.0003, 0.0028, ROAD);
    for (const [vx, vz, n] of [[FILI[0], FILI[1], 5], [-0.1, 0.02, 4], [-0.3, -0.06, 3], [-0.24, 0.12, 3], [-0.03, 0.2, 2]] as const)
      for (let i = 0; i < n; i++) k.flat(0.005, 0.005, INK, [vx + (i - n / 2) * 0.007, y + 0.0004, vz + (i % 2) * 0.006]);
    /* the hills: the Sparrow Hills and the Поклонная гора as hatched brows */
    for (const [hx, hz, r] of [[-0.118, 0.15, 0.03], [-0.236, 0.04, 0.018]] as const)
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.15 + (i / 8) * 0.7);
        line(k, [[hx + Math.cos(a) * r, hz - Math.sin(a) * r * 0.6], [hx + Math.cos(a) * r * 1.35, hz - Math.sin(a) * r * 0.8]], y + 0.0003, 0.0011, INK_FADED);
      }
    /* the army's line between Fili and the Sparrow Hills: short red bars across the line */
    for (let i = 0; i < 7; i++) {
      const u = i / 6, x = FILI[0] + 0.03 + (-0.13 - FILI[0]) * u, z = FILI[1] + 0.02 + (0.14 - FILI[1] - 0.02) * u;
      k.flat(0.022, 0.0055, RU, [x, y + 0.0005, z], [0, -0.95, 0]);
    }
    /* the enemy: his columns on the Smolensk road and the column sent round by the south-west */
    const arrow = (a: [number, number], b: [number, number]) => {
      line(k, [a, b], y + 0.0005, 0.0045, FR);
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (const sgn of [-1, 1]) line(k, [b, [b[0] - Math.cos(ang + sgn * 0.5) * 0.018, b[1] - Math.sin(ang + sgn * 0.5) * 0.018]], y + 0.0005, 0.0035, FR);
    };
    arrow([-0.375, 0.075], [-0.3, 0.068]);
    arrow([-0.36, 0.2], [-0.2, 0.215]);
    /* the compass and the cartouche with its title in a few lines */
    line(k, [[0.32, -0.16], [0.32, -0.235]], y + 0.0003, 0.0018, INK);
    line(k, [[0.312, -0.22], [0.32, -0.238], [0.328, -0.22]], y + 0.0003, 0.0016, INK);
    k.flat(0.2, 0.002, INK, [0.17, y, -0.24]).flat(0.2, 0.002, INK, [0.17, y, -0.19]).flat(0.002, 0.05, INK, [0.07, y, -0.215]).flat(0.002, 0.05, INK, [0.27, y, -0.215]);
    for (const [i, w] of [[0, 0.15], [1, 0.11], [2, 0.08]] as const) k.flat(w, 0.0024, INK, [0.17, y + 0.0001, -0.23 + i * 0.012]);
    if (s) {
      /* the way out: back from the line through Dorogomilovo and the town, out on the road to Ryazan */
      line(k, [[-0.17, 0.06], [-0.1, 0.035], [0.0, 0.02], KREMLIN, ...EAST_ROAD.slice(1)], y + 0.0008, 0.005, RU, true);
      const [ex, ez] = EAST_ROAD[EAST_ROAD.length - 1]!;
      for (const sgn of [-1, 1]) line(k, [[ex, ez], [ex - 0.02, ez - 0.004 + sgn * 0.012]], y + 0.0008, 0.0045, RU);
    }
    /* the dividers, open, lying across the sheet */
    k.stick([0.02, 0.006, -0.16], [0.13, 0.005, -0.1], 0.0026, 0.0008, STEEL, 6).stick([0.02, 0.006, -0.16], [0.11, 0.005, -0.215], 0.0026, 0.0008, STEEL, 6);
    k.cyl(0.006, 0.006, 0.006, BRASS, [0.02, 0.006, -0.16]);
    return k.done();
  },

  /** a ledger in leather; (1) open on the day: a heading, the names under it in a column */
  'fili-journal': (s) => {
    const k = new Kit(), W = 0.22, D = 0.33;
    if (!s) {
      k.box(W + 0.01, 0.004, D + 0.01, LEATHER, [0, 0.002, 0]);
      k.box(W - 0.004, 0.032, D - 0.006, PAPER_OLD, [0.004, 0.004 + 0.016, 0]);
      k.box(W + 0.01, 0.004, D + 0.01, LEATHER, [0, 0.038, 0]);
      k.cyl(0.02, 0.02, D + 0.01, LEATHER_DARK, [-W / 2 - 0.002, 0.02, 0], [Math.PI / 2, 0, 0], 12);
      k.box(W * 0.5, 0.0012, 0.05, PAPER, [0.02, 0.0405, -0.06]);                                     // the label on the board
      hand(k, -0.02, -0.075, 0.0412, W * 0.36, 2, 0.012, 3, INK_FADED, true);
    } else {
      k.box(W * 2 + 0.03, 0.004, D + 0.012, LEATHER, [0, 0.002, 0]);
      k.cyl(0.011, 0.011, D + 0.012, LEATHER_DARK, [0, 0.004, 0], [Math.PI / 2, 0, 0], 12);
      for (const m of [-1, 1]) {
        k.box(W, 0.016, D, PAPER_OLD, [m * (W / 2 + 0.004), 0.012, 0]);
        k.box(W * 0.98, 0.0015, D * 0.98, PAPER, [m * (W / 2 + 0.004), 0.0205, 0]);
      }
      const y = 0.0225, L = -W - 0.004 + 0.018, R = 0.004 + 0.018;
      /* the left page: the end of the day before; the right: the heading of the day, the list of names, a line of text */
      hand(k, L, -D / 2 + 0.03, y, W - 0.04, 20, 0.0135, 41, INK);
      k.flat(W * 0.5, 0.0026, INK, [R + W * 0.3, y, -D / 2 + 0.035]);
      k.flat(W * 0.86, 0.0011, INK, [R + W * 0.43, y, -D / 2 + 0.048]);
      hand(k, R + 0.03, -D / 2 + 0.066, y, W * 0.5, 8, 0.0145, 77, INK, true);
      hand(k, R, -D / 2 + 0.19, y, W - 0.04, 7, 0.0135, 113, INK);
    }
    return k.done();
  },

  /** two tallow candles in iron candlesticks; (1) lit */
  'fili-candles': (s) => {
    const k = new Kit();
    for (const [x, z, h] of [[-0.11, 0.01, 0.17], [0.11, -0.01, 0.15]] as const) {
      k.lathe([[0, 0], [0.062, 0], [0.064, 0.008], [0.05, 0.016], [0.02, 0.026], [0.012, 0.04], [0.011, 0.13], [0.016, 0.14], [0.042, 0.145],
        [0.044, 0.152], [0.017, 0.155], [0.016, 0.185], [0.012, 0.188]], IRON, [x, 0, z]);
      k.cyl(0.011, 0.0105, h, TALLOW, [x, 0.188 + h / 2, z], undefined, 14);
      k.cyl(0.0012, 0.0012, 0.012, WICK, [x, 0.188 + h + 0.005, z], undefined, 5);
      /* the tallow runs: a few drips down the side and on the pan */
      for (let i = 0; i < 3; i++) k.ball(0.004, TALLOW, [x + Math.cos(i * 2.1) * 0.011, 0.188 + h - 0.01 - i * 0.03, z + Math.sin(i * 2.1) * 0.011], 2.4);
      k.ball(0.007, TALLOW, [x + 0.022, 0.153, z + 0.008], 0.35);
      if (s) {
        k.ball(0.0085, FLAME, [x, 0.188 + h + 0.022, z], 2.3, 1);
        k.ball(0.0045, FIRE, [x, 0.188 + h + 0.014, z], 1.6, 1);
      }
    }
    return k.done();
  },

  /** the shelf of the red corner: three icons, a towel over them, a lamp of red glass on its chains; (1) the lamp lit */
  'fili-icons': (s) => {
    const k = new Kit();
    k.box(0.66, 0.024, 0.24, OAK_DARK, [0, 0, 0.03]);
    /* an icon: a board, a sunk gilt field, a saint as a halo and a robe on it (no face drawn) */
    const icon = (w: number, h: number, robe: number, sub: Kit) => {
      sub.box(w, h, 0.024, ICON_BOARD, [0, h / 2, 0]);
      sub.box(w - 0.03, h - 0.03, 0.004, GILT, [0, h / 2, -0.013]);
      sub.put(new THREE.CircleGeometry(w * 0.17, 24).rotateY(Math.PI), GOLD, [0, h * 0.72, -0.0156]);
      sub.put(new THREE.CircleGeometry(w * 0.1, 20).scale(0.82, 1, 1).rotateY(Math.PI), OCHRE, [0, h * 0.71, -0.0162]);
      sub.box(w * 0.42, h * 0.48, 0.003, robe, [0, h * 0.36, -0.0158]);
      sub.box(w * 0.2, h * 0.36, 0.003, OLIVE, [0, h * 0.34, -0.0168]);
    };
    k.group((sub) => icon(0.25, 0.32, CINNABAR, sub), [0, 0.012, 0.05], [-0.08, 0, 0]);
    k.group((sub) => icon(0.19, 0.25, 0x2c4f7c, sub), [-0.23, 0.012, 0.09], [-0.06, 0.55, 0]);
    k.group((sub) => icon(0.19, 0.25, OLIVE, sub), [0.23, 0.012, 0.09], [-0.06, -0.55, 0]);
    /* the towel (рушник) over the corners, its ends with red woven bands */
    k.box(0.56, 0.006, 0.05, LINEN, [0, 0.335, 0.075]);
    for (const m of [-1, 1]) {
      k.box(0.07, 0.32, 0.005, LINEN, [m * 0.3, 0.17, 0.02], [0, m * -0.4, 0]);
      for (const yb of [0.04, 0.07]) k.box(0.072, 0.014, 0.006, WEAVE_RED, [m * 0.3, yb, 0.018], [0, m * -0.4, 0]);
      for (let i = 0; i < 6; i++) k.box(0.004, 0.025, 0.003, LINEN, [m * 0.3 + (i - 2.5) * 0.011 * Math.cos(0.4), -0.002, 0.02 - m * (i - 2.5) * 0.011 * Math.sin(0.4)]);
    }
    /* the lamp: three chains from a hook to a cup of red glass on a brass rim */
    const cup: [number, number, number] = [0, 0.15, -0.17];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      k.stick([cup[0] + Math.cos(a) * 0.03, cup[1] + 0.05, cup[2] + Math.sin(a) * 0.03], [0, 0.5, -0.17], 0.0012, 0.0012, BRASS, 4);
    }
    k.stick([0, 0.5, -0.17], [0, 0.55, 0.02], 0.003, 0.003, BRASS, 5);
    k.lathe([[0, 0], [0.014, 0.004], [0.03, 0.02], [0.036, 0.04], [0.035, 0.052]], LAMP_RED, cup, s ? 0.55 : 0, 18);
    k.ring(0.035, 0.0025, BRASS, [cup[0], cup[1] + 0.05, cup[2]], [Math.PI / 2, 0, 0]);
    k.cyl(0.006, 0.004, 0.02, BRASS, [cup[0], cup[1] - 0.008, cup[2]], undefined, 8);
    if (s) k.ball(0.007, FLAME, [cup[0], cup[1] + 0.058, cup[2]], 2, 1);
    return k.done();
  },

  /** the mouth of the stove: the hearth ledge, the arched opening, a pot, the oven fork, logs drying under the ledge; (0) the iron
   *  door shut, (1) set aside and the embers seen */
  'fili-pech': (s) => {
    const k = new Kit(), ledge = 0.8;
    k.box(1.14, 0.07, 0.46, PLASTER, [0, ledge - 0.035, -0.23]);                                      // the шесток
    k.box(1.14, ledge - 0.07, 0.04, PLASTER, [0, (ledge - 0.07) / 2, -0.44]);                                          // its front under it
    k.box(0.62, 0.4, 0.02, SOOT, [0, 0.24, -0.465]);                                                  // the hollow under the ledge (подпечье)
    for (let i = 0; i < 6; i++) k.cyl(0.035, 0.035, 0.5, LOG, [-0.18 + (i % 3) * 0.13, 0.22 + Math.floor(i / 3) * 0.07, -0.43], [0, 0, Math.PI / 2], 7);
    /* the arched mouth in the stove's face */
    k.box(0.54, 0.3, 0.012, SOOT, [0, ledge + 0.15, -0.006]);
    k.put(new THREE.CircleGeometry(0.27, 20, 0, Math.PI).rotateY(Math.PI), SOOT, [0, ledge + 0.3, -0.013]);
    /* the pot on the ledge and the oven fork against the stove */
    k.lathe([[0, 0], [0.05, 0.004], [0.085, 0.05], [0.09, 0.09], [0.075, 0.13], [0.078, 0.14]], IRON, [0.38, ledge, -0.2]);
    k.stick([-0.66, 0.01, -0.5], [-0.6, 1.5, -0.08], 0.016, 0.014, 0x6a5038, 8);
    k.arc(0.1, 0.009, IRON, [-0.6, 1.58, -0.08], [0, Math.PI / 2 + 0.1, 0], Math.PI, 6, 14);
    if (!s) {
      k.box(0.6, 0.46, 0.012, IRON, [0, ledge + 0.235, -0.028]);
      k.box(0.12, 0.02, 0.03, IRON, [0, ledge + 0.25, -0.05]);
    } else {
      k.box(0.6, 0.46, 0.012, IRON, [0.67, 0.25, -0.5], [0.12, 0, 0]);
      for (let i = 0; i < 14; i++) k.ball(0.022 + hash(i) * 0.016, i % 3 ? EMBER : FIRE, [(hash(i * 5) - 0.5) * 0.42, ledge + 0.015, -0.016 - hash(i * 9) * 0.012], 0.45, 0.9);
    }
    return k.done();
  },

  /** the infantry musket of the 1808 pattern lying on its left side, lock up; (0) the bayonet in its scabbard beside it, (1) fixed */
  'fili-musket': (s) => {
    const k = new Kit(), T = 0.044, mid = T / 2;
    /* the stock: a profile along the barrel line (x from the butt to the fore-end tip, z down from the barrel line), T thick */
    const p = new THREE.Shape();
    const prof: [number, number][] = [[-0.73, 0.0], [-0.44, 0.03], [-0.3, 0.012], [0.62, 0.01], [0.62, 0.032], [-0.18, 0.042], [-0.32, 0.062], [-0.44, 0.07], [-0.73, 0.136]];
    p.moveTo(prof[0]![0], prof[0]![1]);
    for (const [x, z] of prof.slice(1)) p.lineTo(x, z);
    p.lineTo(prof[0]![0], prof[0]![1]);
    const stock = new THREE.ExtrudeGeometry(p, { depth: T - 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }).rotateX(Math.PI / 2);
    k.put(stock, STOCK, [0, T - 0.004, 0]);
    /* the barrel: round, the breech faceted; the bands of brass; the ramrod under it; the butt plate */
    k.stick([-0.3, mid, 0.004], [0.72, mid, 0.004], 0.0155, 0.0125, STEEL, 14);
    k.stick([-0.42, mid, 0.004], [-0.3, mid, 0.004], 0.0185, 0.017, STEEL, 8);
    for (const x of [0.06, 0.34, 0.6]) k.box(0.016, T + 0.008, 0.046, BRASS, [x, mid, 0.016]);
    k.stick([-0.2, mid, 0.026], [0.71, mid, 0.02], 0.0042, 0.0042, STEEL_DARK, 6);
    k.box(0.006, T + 0.004, 0.138, BRASS, [-0.733, mid, 0.067]);
    /* the lock on the right side, facing up: the plate, the cock with its flint, the frizzen and its pan */
    k.box(0.16, 0.005, 0.032, STEEL_DARK, [-0.36, T + 0.002, 0.022]);
    k.box(0.014, 0.034, 0.012, STEEL_DARK, [-0.41, T + 0.018, 0.012], [0, 0, 0.5]);
    k.box(0.016, 0.006, 0.012, 0x6a6560, [-0.397, T + 0.034, 0.008]);
    k.box(0.022, 0.028, 0.008, STEEL, [-0.335, T + 0.016, 0.004]);
    k.box(0.024, 0.008, 0.016, STEEL_DARK, [-0.34, T + 0.004, 0.006]);
    /* the trigger guard and the trigger under the wrist; the sling of buff leather from the middle band to the butt */
    k.arc(0.036, 0.0032, BRASS, [-0.29, mid, 0.06], [Math.PI / 2, 0, 0], Math.PI, 5, 14);
    k.box(0.004, 0.006, 0.022, STEEL_DARK, [-0.3, mid, 0.07]);
    k.rod([0.34, mid, 0.04], [-0.1, mid, 0.105], 0.009, BUFF).rod([-0.1, mid, 0.105], [-0.56, mid, 0.096], 0.009, BUFF);
    if (s) {
      /* the bayonet fixed: the socket round the muzzle, the neck set off to the side, the three-edged blade */
      k.cyl(0.0175, 0.0175, 0.075, STEEL, [0.705, mid, 0.004], [0, 0, Math.PI / 2], 12);
      k.rod([0.74, mid, 0.004], [0.765, mid, -0.03], 0.008, STEEL);
      k.stick([0.765, mid, -0.03], [1.16, mid, -0.03], 0.0125, 0.0008, STEEL, 3);
    } else {
      /* the bayonet in its scabbard of black leather, lying beside the musket */
      k.stick([0.05, 0.012, 0.19], [0.47, 0.012, 0.19], 0.014, 0.008, LEATHER_DARK, 6);
      k.cyl(0.0175, 0.0175, 0.07, STEEL, [0.015, 0.018, 0.19], [0, 0, Math.PI / 2], 12);
      k.box(0.012, 0.006, 0.03, BRASS, [0.47, 0.012, 0.19]);
    }
    return k.done();
  },

  /** an officer's two-cornered hat standing on its rim: two flaps of black felt, the cockade, the gilt loop and button, the plume */
  'fili-bicorne': () => {
    const k = new Kit(), RX = 0.265, RY = 0.235, lean = 0.13;
    k.put(flap(RX, RY, 0.007), FELT, [0, 0, -0.034], [lean, 0, 0]);
    k.put(flap(RX, RY, 0.007), FELT, [0, 0, 0.034], [-lean, 0, 0]);
    k.put(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.14, 0.11, 0.06), 0x2a2725, [0, 0.0, 0]);
    /* the edge of the flaps bound with braid */
    for (const z of [-0.034, 0.034]) {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 24; i++) pts.push([RX * Math.cos((i / 24) * Math.PI), RY * Math.sin((i / 24) * Math.PI)]);
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!, tilt = z < 0 ? lean : -lean;
        const at = (x: number, y: number): [number, number, number] => [x, y * Math.cos(tilt), z + y * Math.sin(tilt) + (z < 0 ? -0.0045 : 0.0045)];
        k.rod(at(ax, ay), at(bx, by), 0.006, 0x2e2b29);
      }
    }
    /* on the front flap, right of the middle: the cockade of black silk, the narrow gilt loop over it with its button */
    const fx = 0.075, face = (y: number): [number, number, number] => [fx, y * Math.cos(lean), -0.034 + y * Math.sin(lean) - 0.0065];
    k.put(new THREE.CylinderGeometry(0.036, 0.036, 0.004, 24).rotateX(Math.PI / 2 + lean), SILK, face(0.125));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      k.box(0.004, 0.03, 0.002, 0x1a1a1d, [fx + Math.cos(a) * 0.018, 0.125 * Math.cos(lean) + Math.sin(a) * 0.018, -0.034 + 0.125 * Math.sin(lean) - 0.0095], [lean, 0, a]);
    }
    k.rod(face(0.095), face(0.215), 0.011, GOLD);
    k.ball(0.009, GOLD, face(0.098));
    /* the plume of black cock's feathers rising above the cockade */
    for (let i = 0; i < 11; i++) {
      const a = (i / 10 - 0.5) * 1.1, len = 0.09 + 0.05 * hash(i * 3);
      k.put(new THREE.SphereGeometry(1, 8, 6).scale(0.011, len, 0.005).rotateZ(a), PLUME, [fx + Math.sin(-a) * len * 0.8, 0.215 + Math.cos(a) * len * 0.85, -0.01 + (hash(i) - 0.5) * 0.02]);
    }
    return k.done();
  },

  /** Rostopchin's broadsheet: the number and a rule at its head, lines of type; (1) folded in half */
  'fili-afisha': (s) => {
    const k = new Kit(), W = 0.21, D = 0.33;
    if (!s) {
      k.box(W, 0.0014, D, PAPER, [0, 0.0007, 0]);
      const y = 0.0016, x0 = -W / 2 + 0.02;
      for (const [dx, w] of [[-0.012, 0.004], [-0.004, 0.004], [0.006, 0.012]] as const) k.flat(w, 0.012, INK, [dx, y, -D / 2 + 0.03]);
      k.flat(W - 0.04, 0.0016, INK, [0, y, -D / 2 + 0.046]).flat(W - 0.04, 0.0008, INK, [0, y, -D / 2 + 0.05]);
      k.flat(0.11, 0.004, INK, [0, y, -D / 2 + 0.064]);
      type(k, x0, -D / 2 + 0.085, y, W - 0.04, 24, 0.0098, 512);
      k.flat(W - 0.04, 0.0008, INK, [0, y, D / 2 - 0.02]);
    } else {
      k.box(W, 0.0014, D / 2, PAPER, [0, 0.0007, -D / 4]);
      k.box(W, 0.0014, D / 2, PAPER_OLD, [0, 0.0021, -D / 4 + 0.001]);
      k.box(W, 0.003, 0.004, PAPER_OLD, [0, 0.0015, 0.0005]);
    }
    return k.done();
  },

  /** B-46: the order to the governor of Kaluga, open on its lines; (1) folded into a packet, tied and sealed */
  'fili-order': (s) => {
    const k = new Kit(), W = 0.21, D = 0.34, y = 0.0016;
    /* a line of handwriting: short strokes rising and falling along the line, gaps between the words */
    const hand = (x0: number, z: number, len: number, seed: number, w = 0.0011, color = INK) => {
      let x = x0;
      for (let j = 0; x < x0 + len; j++) {
        const word = 0.012 + hash(seed + j) * 0.026;
        for (let c = 0; c * 0.004 < word && x + c * 0.004 < x0 + len; c++) k.flat(0.0045, w, color, [x + c * 0.004, y, z + (c % 2 ? -0.0012 : 0.0012)], [0, (c % 2 ? 0.5 : -0.5), 0]);
        x += word + 0.006;
      }
    };
    if (!s) {
      k.box(W, 0.0014, D, PAPER, [0, 0.0007, 0]);
      /* the heading: two short lines in the middle, a rule under them */
      hand(-0.04, -D / 2 + 0.03, 0.08, 11, 0.0016);
      hand(-0.055, -D / 2 + 0.042, 0.11, 23);
      k.flat(0.07, 0.0008, INK, [0, y, -D / 2 + 0.052]);
      /* the body of the order */
      for (let i = 0; i < 15; i++) hand(-W / 2 + (i % 5 === 0 ? 0.034 : 0.02), -D / 2 + 0.07 + i * 0.0135, W - (i % 5 === 4 ? 0.09 : 0.04), 40 + i * 7);
      /* the signature with its flourish, and the date line at the left */
      hand(0.01, D / 2 - 0.055, 0.07, 301, 0.0018, INK);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 1.6; k.flat(0.008, 0.0013, INK, [0.06 + 0.03 * Math.cos(a), y, D / 2 - 0.044 + 0.008 * Math.sin(a)], [0, -a, 0]); }
      hand(-W / 2 + 0.02, D / 2 - 0.03, 0.06, 333, 0.0011, INK_FADED);
      /* the seal broken at the head: two pieces of red wax */
      k.cyl(0.011, 0.011, 0.003, LAMP_RED, [-0.006, 0.0025, -D / 2 + 0.01], undefined, 12).cyl(0.008, 0.008, 0.003, LAMP_RED, [0.012, 0.0025, -D / 2 + 0.013], [0, 0.6, 0], 7);
    } else {
      /* folded into a packet: the sheet in thirds, tied crosswise with string, the seal at the crossing, the address */
      const PW = 0.21, PD = 0.12, PT = 0.006;
      k.box(PW, PT, PD, PAPER_OLD, [0, PT / 2, 0]);
      k.box(PW, 0.0012, 0.004, PAPER, [0, PT + 0.0006, -PD / 2 + 0.025]);
      k.box(0.0025, 0.0025, PD + 0.004, BUFF, [0, PT + 0.0013, 0]).box(PW + 0.004, 0.0025, 0.0025, BUFF, [0, PT + 0.0013, 0]);
      k.cyl(0.014, 0.014, 0.004, LAMP_RED, [0, PT + 0.003, 0], undefined, 14);
      k.group((g) => { for (let i = 0; i < 2; i++) for (let c = 0; c < 15 - i * 3; c++) g.flat(0.0045, 0.0012, INK, [-0.085 + i * 0.01 + c * 0.0045, 0, 0.025 + i * 0.013 + (c % 2 ? -0.0012 : 0.0012)], [0, c % 2 ? 0.5 : -0.5, 0]); }, [0, PT + 0.0008, 0]);
    }
    return k.done();
  },
};

export const FEEL_FILI: Record<string, Feel> = {
  'fili-order': 'paper', 'fili-map': 'paper', 'fili-journal': 'paper', 'fili-candles': 'metal', 'fili-icons': 'wood', 'fili-pech': 'clay',
  'fili-musket': 'metal', 'fili-bicorne': 'cloth', 'fili-afisha': 'paper',
};
