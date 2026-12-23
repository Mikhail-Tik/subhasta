/* field3d/room/shapes/petrograd.ts — things one takes into the hand for the scene: Смольный, ночь с 26 на 27 октября (с 8 на 9 ноября)
   1917 года. Built with the Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by
   shapes/index.ts. What each shape follows (the scene's data says the same with its sources, data/eras/timemachine/petrograd-1917.ts;
   J. Reed, Ten Days that Shook the World, New York: Boni and Liveright, 1919, an eyewitness of the congress):

   - smolny-card: a delegate's card, cream board with a red band and printed lines; (1) held up, as at a vote: «Kameniev asked all in
     favour of the proclamation to hold up their cards» (p. 132). Its print and colours: ours.
   - smolny-tincup: a tin cup with a rolled rim and a strap handle; (1) tea in it. «Five kopeks paid for tea in a tin cup» (p. 33).
   - smolny-ticket: a dinner ticket of the refectory, a slip with a printed border and an ink stamp. «For two rubles I bought a ticket
     entitling me to dinner» (p. 33). Its print and stamp: ours.
   - smolny-stamp: a postage stamp on card, perforated, doing duty for a small coin: «paying for it with one of the stamps which did
     duty for small change» (p. 59). Its picture and colour: ours (an oval left blank).
   - smolny-pamphlet: a stitched pamphlet in a grey paper cover; (1) open at its pages. «I bought a pamphlet by Lenin» (p. 59); the
     tables «heaped with pamphlets and the literature of the different political parties, for sale» (p. 33). Its cover: ours.
   - smolny-rifle: an infantry rifle with its bayonet fixed, leaning on a column. «There were bayonets at the edges of the room,
     bayonets pricking up among the delegates» (p. 139). The make (a three-line rifle of 1891 with its four-edged bayonet) is ours.
   - smolny-frame: a gilt frame on the wall behind the dais, the canvas cut out of it, rags of it along the edge. «A gold frame
     behind, from which the Imperial portrait had been cut» (p. 34). Its size and moulding: ours.
   - smolny-bundle: a bundle of newspapers tied crosswise with string; (1) untied, the top sheets slid aside. Soldiers and workmen
     «bent under the weight of huge bundles of newspapers, proclamations» (pp. 32–33). Its size: ours.
   - smolny-sign: a printed sheet pinned to the wall, three lines of heavy type: «ТОВАРИЩИ, ДЛЯ ВАШЕГО-ЖЕ ЗДОРОВЬЯ, СОБЛЮДАЙТЕ ЧИСТОТУ»
     — reproduced in Russian in the book (p. 33); «Signs were posted up everywhere». Drawn as bars for the lines of type; the size
     of the sheet is ours.
   - smolny-plaque: a door's enamel plaque of the old Institute, white with a blue rim and lines, and over it a sheet with a committee's
     name in crude letters. «on their doors enamelled plaques still informing the passerby that within was „Ladies' Class-room Number
     4“ or „Teachers' Bureau“; but over these hung crudely-lettered signs» (p. 32). The lettering is drawn as bars; both sizes ours. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const CARD = 0xe6dcc2, PAPER = 0xe8e0cc, GREY_PAPER = 0xb9b4a4, INK = 0x2a2724, RED = 0xa02a22, VIOLET = 0x4e4682, TIN = 0x9c9c96, TIN_DARK = 0x6e6e6a;
const TEA = 0x5a2e10, STRING = 0xb8a878, WOOD = 0x6a4a2c, IRON = 0x2c2d2e, STEEL = 0x8a8e92, GILT = 0xb08a3a, GILT_DARK = 0x6e5424;
const CANVAS = 0x4a3a2c, WALL = 0xe9e4d8, STAMP = 0x5f7350, STAMP_LIGHT = 0xc8cdb4;

/** a fixed scatter in [0, 1) */
const hash = (n: number): number => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };

/** rows of print on a sheet lying face up, from its top edge (z0) toward +z: strips of uneven length */
function print(k: Kit, x0: number, z0: number, width: number, rows: number, step: number, y: number, seed: number, w = 0.0016): void {
  for (let r = 0; r < rows; r++) {
    const len = width * (r % 6 === 5 ? 0.45 : 0.78 + 0.22 * hash(seed + r * 3.7));
    k.flat(len, w, INK, [x0 + len / 2, y, z0 + r * step]);
  }
}

export const SHAPES_PETROGRAD: Record<string, Shape> = {
  /** a delegate's card; (1) held up */
  'smolny-card': (s) => {
    const card = (c: Kit) => {
      c.box(0.105, 0.0012, 0.074, CARD, [0, 0.0006, 0]);
      c.flat(0.105, 0.012, RED, [0, 0.0013, -0.031]);
      c.flat(0.06, 0.003, INK, [0, 0.0013, -0.018]);
      print(c, -0.044, -0.008, 0.088, 6, 0.0075, 0.0013, 4);
      c.flat(0.03, 0.0012, INK, [0.03, 0.0013, 0.033]);
    };
    const k = new Kit();
    if (!s) return k.group(card, [0, 0, 0]).done();
    return k.group(card, [0, 0.04, 0], [-1.2, 0, 0]).done();
  },
  /** a tin cup; (1) tea in it */
  'smolny-tincup': (s) => {
    const k = new Kit();
    k.lathe([[0.001, 0], [0.036, 0], [0.038, 0.003], [0.039, 0.05], [0.041, 0.086], [0.044, 0.09], [0.04, 0.091], [0.037, 0.087], [0.035, 0.006], [0.001, 0.006]], TIN, [0, 0, 0], 0, 28);
    k.arc(0.042, 0.0025, TIN_DARK, [0, 0.089, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 28);
    k.arc(0.026, 0.0035, TIN, [0.052, 0.05, 0], [0, 0, 0], Math.PI, 4, 14);
    k.box(0.006, 0.006, 0.012, TIN_DARK, [0.04, 0.075, 0]).box(0.006, 0.006, 0.012, TIN_DARK, [0.04, 0.025, 0]);
    if (s) k.cyl(0.036, 0.036, 0.002, TEA, [0, 0.074, 0], undefined, 24);
    return k.done();
  },
  /** a dinner ticket of the refectory */
  'smolny-ticket': () => {
    const k = new Kit();
    k.box(0.064, 0.0008, 0.042, PAPER, [0, 0.0004, 0]);
    for (const z of [-0.018, 0.018]) k.flat(0.058, 0.0012, INK, [0, 0.0009, z]);
    for (const x of [-0.029, 0.029]) k.flat(0.0012, 0.036, INK, [x, 0.0009, 0]);
    k.flat(0.032, 0.004, INK, [-0.008, 0.0009, -0.01]);
    print(k, -0.024, -0.002, 0.03, 3, 0.006, 0.0009, 11);
    k.put(new THREE.RingGeometry(0.008, 0.0105, 20).rotateX(-Math.PI / 2), VIOLET, [0.017, 0.001, 0.006]);
    k.flat(0.012, 0.0015, VIOLET, [0.017, 0.001, 0.006]);
    return k.done();
  },
  /** a postage stamp on card doing duty for a coin */
  'smolny-stamp': () => {
    const k = new Kit(), W = 0.026, D = 0.032;
    k.box(W, 0.0006, D, STAMP, [0, 0.0003, 0]);
    k.put(new THREE.CircleGeometry(0.0085, 20).scale(1, 1.25, 1).rotateX(-Math.PI / 2), STAMP_LIGHT, [0, 0.0007, -0.002]);
    k.flat(0.018, 0.003, STAMP_LIGHT, [0, 0.0007, 0.012]);
    /* the perforation: notches along the edges, the card's colour broken by the paper behind */
    for (let i = 0; i < 9; i++) for (const z of [-D / 2, D / 2]) k.flat(0.0012, 0.0012, PAPER, [-W / 2 + (i + 0.5) * (W / 9), 0.0008, z]);
    for (let i = 0; i < 11; i++) for (const x of [-W / 2, W / 2]) k.flat(0.0012, 0.0012, PAPER, [x, 0.0008, -D / 2 + (i + 0.5) * (D / 11)]);
    return k.done();
  },
  /** a pamphlet in a grey cover; (1) open */
  'smolny-pamphlet': (s) => {
    const k = new Kit(), W = 0.13, D = 0.2;
    if (!s) {
      k.box(W, 0.004, D, GREY_PAPER, [0, 0.002, 0]);
      k.flat(W * 0.7, 0.008, INK, [0, 0.0041, -0.06]).flat(W * 0.55, 0.008, INK, [0, 0.0041, -0.045]);
      k.flat(W * 0.4, 0.003, INK, [0, 0.0041, -0.025]).flat(W * 0.3, 0.003, INK, [0, 0.0041, 0.08]);
      return k.done();
    }
    k.box(W * 2, 0.002, D, GREY_PAPER, [0, 0.001, 0]);
    for (const side of [-1, 1]) {
      k.box(W - 0.006, 0.0018, D - 0.006, PAPER, [side * (W / 2), 0.0029, 0]);
      print(k, side * (W / 2) - (W - 0.03) / 2, -D / 2 + 0.018, W - 0.03, 24, 0.0068, 0.0039, side * 17);
    }
    k.flat(0.002, D, 0x8a8474, [0, 0.0039, 0]);
    return k.done();
  },
  /** an infantry rifle with its bayonet fixed, leaning back on a column (towards −z) */
  'smolny-rifle': () => {
    const k = new Kit(), lean = -0.2;
    k.group((r) => {
      /* the butt and the stock to the fore-end, the barrel above it, the bands, the bolt, the bayonet's socket and blade */
      r.box(0.045, 0.18, 0.11, WOOD, [0, 0.09, 0.015]);
      r.box(0.04, 0.16, 0.055, WOOD, [0, 0.25, 0.005]);
      r.box(0.036, 0.62, 0.048, WOOD, [0, 0.64, 0]);
      r.cyl(0.011, 0.009, 0.82, IRON, [0, 0.89, -0.022], undefined, 10);
      for (const y of [0.66, 0.92]) r.box(0.042, 0.016, 0.06, IRON, [0, y, -0.006]);
      r.box(0.03, 0.09, 0.03, IRON, [0, 0.36, -0.03]);
      r.stick([0.025, 0.38, -0.03], [0.07, 0.36, -0.03], 0.006, 0.009, IRON, 8);
      r.cyl(0.013, 0.013, 0.07, STEEL, [0, 1.3, -0.022], undefined, 10);
      r.put(new THREE.ConeGeometry(0.008, 0.43, 4), STEEL, [0, 1.55, -0.03]);
      r.rod([0, 1.32, -0.022], [0, 1.33, -0.03], 0.01, STEEL);
      /* the sling hanging from the bands */
      r.stick([0.02, 0.3, 0.03], [0.022, 0.92, -0.004], 0.006, 0.006, 0x5a3e26, 6);
    }, [0, 0, 0], [lean, 0, 0]);
    return k.done();
  },
  /** a gilt frame on the wall, the canvas cut out of it; made upright in the xy plane, its face towards −z */
  'smolny-frame': () => {
    const k = new Kit(), W = 2.0, H = 2.7, B = 0.15;
    /* the wall seen through the empty frame (a thin backing), the moulding in two steps, the cut rags of canvas along the edge */
    k.box(W - 2 * B, H - 2 * B, 0.01, WALL, [0, H / 2, 0.04]);
    for (const [x, y, w, h] of [[0, B / 2, W, B], [0, H - B / 2, W, B], [-W / 2 + B / 2, H / 2, B, H], [W / 2 - B / 2, H / 2, B, H]] as const) {
      k.box(w, h, 0.09, GILT, [x, y, 0]);
    }
    for (const [x, y, w, h] of [[0, B + 0.02, W - 2 * B, 0.04], [0, H - B - 0.02, W - 2 * B, 0.04], [-W / 2 + B + 0.02, H / 2, 0.04, H - 2 * B], [W / 2 - B - 0.02, H / 2, 0.04, H - 2 * B]] as const) {
      k.box(w, h, 0.05, GILT_DARK, [x, y, -0.01]);
    }
    /* a cartouche at the top */
    k.box(0.5, 0.18, 0.11, GILT, [0, H + 0.05, -0.005]).ball(0.07, GILT, [0, H + 0.16, -0.01], 0.8);
    /* the rags: jagged strips of canvas left in the rebate, wider here and there where the knife ran unevenly */
    const rag = (x0: number, y0: number, x1: number, y1: number, n: number, seed: number, horizontal: boolean) => {
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, x = x0 + (x1 - x0) * (t0 + t1) / 2, y = y0 + (y1 - y0) * (t0 + t1) / 2, len = Math.hypot(x1 - x0, y1 - y0) / n;
        const depth = 0.015 + 0.05 * hash(seed + i * 1.7);
        if (horizontal) k.box(len, depth, 0.004, CANVAS, [x, y + (y0 < H / 2 ? depth / 2 : -depth / 2), 0.03]);
        else k.box(depth, len, 0.004, CANVAS, [x + (x0 < 0 ? depth / 2 : -depth / 2), y, 0.03]);
      }
    };
    rag(-W / 2 + B + 0.04, B + 0.04, W / 2 - B - 0.04, B + 0.04, 22, 1, true);
    rag(-W / 2 + B + 0.04, H - B - 0.04, W / 2 - B - 0.04, H - B - 0.04, 22, 5, true);
    rag(-W / 2 + B + 0.04, B + 0.04, -W / 2 + B + 0.04, H - B - 0.04, 28, 9, false);
    rag(W / 2 - B - 0.04, B + 0.04, W / 2 - B - 0.04, H - B - 0.04, 28, 13, false);
    return k.done();
  },
  /** a bundle of newspapers tied crosswise; (1) untied */
  'smolny-bundle': (s) => {
    const k = new Kit(), W = 0.42, D = 0.3, N = 18, T = 0.012;
    for (let i = 0; i < N; i++) {
      const dx = (hash(i * 3.3) - 0.5) * 0.012, dz = (hash(i * 7.1) - 0.5) * 0.01;
      k.box(W, T * 0.9, D, i % 2 ? PAPER : 0xdcd4c0, [dx, T * (i + 0.5), dz]);
    }
    const top = T * N;
    if (!s) {
      k.box(W + 0.006, top + 0.004, 0.006, STRING, [0, top / 2, 0]).box(0.006, top + 0.004, D + 0.006, STRING, [0, top / 2, 0]);
      k.flat(W * 0.6, 0.02, INK, [0, top + 0.003, -D / 2 + 0.03]);
      print(k, -W / 2 + 0.02, -D / 2 + 0.06, W - 0.04, 14, 0.016, top + 0.003, 3, 0.003);
      return k.done();
    }
    /* untied: the string beside it, the top sheets slid off askew */
    k.arc(0.08, 0.003, STRING, [W / 2 + 0.12, 0.003, 0.05], [Math.PI / 2, 0, 0], Math.PI * 1.6, 4, 20);
    k.group((p) => {
      p.box(W, 0.002, D, PAPER, [0, 0.001, 0]);
      p.flat(W * 0.6, 0.02, INK, [0, 0.0025, -D / 2 + 0.03]);
      print(p, -W / 2 + 0.02, -D / 2 + 0.06, W - 0.04, 14, 0.016, 0.0025, 3, 0.003);
    }, [0.09, top + 0.002, -0.05], [0, 0.35, 0]);
    k.group((p) => {
      p.box(W, 0.002, D, 0xdcd4c0, [0, 0.001, 0]);
      p.flat(W * 0.6, 0.02, INK, [0, 0.0025, -D / 2 + 0.03]);
    }, [-0.05, top + 0.006, 0.03], [0, -0.2, 0]);
    return k.done();
  },
  /** a printed sheet pinned to the wall, made upright in the xy plane, its face towards −z: three lines of heavy type */
  'smolny-sign': () => {
    const k = new Kit(), W = 0.62, H = 0.82;
    k.box(W, H, 0.002, PAPER, [0, H / 2, 0]);
    for (const [y, w, h] of [[0.68, 0.5, 0.09], [0.47, 0.56, 0.085], [0.31, 0.54, 0.085]] as const) {
      /* a line of type: letters as upright bars with gaps, not a blank band */
      const n = Math.round(w / 0.034);
      for (let i = 0; i < n; i++) if (hash(y * 100 + i) > 0.12) k.box(0.026, h, 0.002, INK, [-w / 2 + (i + 0.5) * (w / n), y, -0.002]);
    }
    for (const y of [0.17, 0.13, 0.09]) k.box(0.24, 0.012, 0.002, 0x77736a, [0, y, -0.002]);
    for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) k.ball(0.006, 0x8a8a86, [x, H - 0.02, -0.004]);
    return k.done();
  },
  /** a door's enamel plaque and over it a committee's sign lettered by hand; made upright in the xy plane, its face towards −z */
  'smolny-plaque': () => {
    const k = new Kit(), ENAMEL = 0xf1efe8, BLUE = 0x2c3f78, BRUSH = 0x1e1c1a;
    k.box(0.32, 0.12, 0.006, BLUE, [0, 0.06, 0]).box(0.3, 0.1, 0.008, ENAMEL, [0, 0.06, -0.001]);
    for (const [y, w] of [[0.08, 0.22], [0.045, 0.16]] as const) k.box(w, 0.012, 0.002, BLUE, [0, y, -0.006]);
    for (const x of [-0.14, 0.14]) k.ball(0.005, 0x8a8a86, [x, 0.06, -0.006]);
    /* the sheet above, pinned askew: two lines of uneven brush letters */
    k.group((s) => {
      s.box(0.7, 0.28, 0.002, PAPER, [0, 0.14, 0]);
      for (const [y, n] of [[0.19, 14], [0.09, 10]] as const) for (let i = 0; i < n; i++) {
        if (hash(y * 50 + i) < 0.1) continue;
        const h = 0.06 + 0.02 * hash(i * 3.1 + y);
        s.box(0.028 + 0.01 * hash(i + y * 9), h, 0.002, BRUSH, [-0.3 + i * (0.6 / (n - 1)), y, -0.002], [0, 0, (hash(i * 7.7) - 0.5) * 0.25]);
      }
    }, [0.02, 0.2, -0.004], [0, 0, -0.035]);
    return k.done();
  },
};

export const FEEL_PETROGRAD: Record<string, Feel> = {
  'smolny-card': 'paper', 'smolny-tincup': 'metal', 'smolny-ticket': 'paper', 'smolny-stamp': 'paper', 'smolny-pamphlet': 'paper',
  'smolny-rifle': 'metal', 'smolny-frame': 'wood', 'smolny-bundle': 'paper', 'smolny-sign': 'paper', 'smolny-plaque': 'metal',
};
