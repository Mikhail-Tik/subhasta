/* field3d/room/shapes/dostoevsky.ts — things one takes into the hand for the scene: Петербург Достоевского, 1866. Built with the Kit of props.ts
   (vertex colour, one draw an item; base at y = 0, front towards −z). Registered in SHAPES by shapes/index.ts.

   What the things rest on is the scene's (data/eras/timemachine/dostoevsky-1866.ts): a monthly book of «Русский вестник» in its paper
   wrapper; a writer's working notebook; the market's goods after W. Carrick's photographs of Petersburg street sellers (The Met,
   ca. 1870): the bread seller's portable wooden table, the herring seller's tub, the yard man's yoke with two buckets; an armful of hay
   from the Haymarket. Proportions are drawn to the hand; the text on a page is strokes, not words. */

import * as THREE from 'three';
import { Kit } from '../props';
import type { Shape, Feel } from '../props';

const PAPER = 0xe9dfc8, PAGE = 0xf0e8d6, INK = 0x2b2620, BROWN_INK = 0x4a3220, WRAP = 0xd8c9a2, WRAP_DARK = 0x8a7550;
const OAK = 0x7a5634, OAK_DARK = 0x4e3520, HOOP = 0x2e2b28, CRUST = 0xb3753a, CRUST_DARK = 0x8c5426, CRUMB = 0xe3c48f;
const HAY = [0xcdb56c, 0xbfa55a, 0xd8c47e, 0xa99049, 0xc2ad63], SILVER_FISH = 0x9ea6a8, FISH_BACK = 0x4e5b63, BRINE = 0x5b5a47;

/** a fixed scatter in [0, 1): the same numbers on every build */
function rnd(n: number): number {
  let x = Math.imul((n | 0) ^ 0x2545f491, 0x9e3779b1);
  x ^= x >>> 15; x = Math.imul(x, 0x85ebca77); x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}

/** lines of writing on a page lying face up: strokes of varying length, a short last line to a paragraph */
function lines(k: Kit, x: number, y: number, z: number, w: number, d: number, rows: number, color: number, seed: number, indent = 0.012) {
  const step = d / rows;
  for (let r = 0; r < rows; r++) {
    const para = rnd(seed + r * 7) > 0.82;
    const left = para ? indent : 0, len = (para ? w * (0.35 + 0.4 * rnd(seed + r)) : w) - left;
    k.flat(len, step * 0.32, color, [x - w / 2 + left + len / 2, y, z - d / 2 + step * (r + 0.5)]);
  }
}

export const SHAPES_DOSTOEVSKY: Record<string, Shape> = {
  /** a monthly book of a thick journal of the 1860s: the pages sewn in a paper wrapper (no hard binding), the title framed on the
   *  front, the spine lettered; state 1: opened at the first page of a novel — a heading, a part and a chapter, then two columns of
   *  full-width lines */
  'dost-journal': (s) => {
    const k = new Kit(), W = 0.165, D = 0.255, T = 0.03;
    if (!s) {
      k.bevel(W, T - 0.002, D - 0.004, 0.002, PAGE, [0.001, 0.001 + (T - 0.002) / 2, 0]);
      k.box(W + 0.003, 0.0012, D, WRAP, [0, 0.0006, 0]).box(W + 0.003, 0.0012, D, WRAP, [0, T + 0.0006, 0]);
      k.box(0.0014, T + 0.0024, D, WRAP_DARK, [-W / 2 - 0.0007, (T + 0.0024) / 2, 0]);
      /* the cover: a ruled frame, the journal's title in two lines, an imperial-style rule, the number and year below */
      const y = T + 0.0013;
      for (const m of [-1, 1]) { k.flat(W - 0.02, 0.0012, WRAP_DARK, [0, y, m * (D / 2 - 0.012)]); k.flat(0.0012, D - 0.024, WRAP_DARK, [m * (W / 2 - 0.01), y, 0]); }
      k.flat(W - 0.05, 0.009, INK, [0, y, -0.07]).flat(W - 0.075, 0.007, INK, [0, y, -0.052]);
      k.flat(0.04, 0.0012, INK, [0, y, -0.035]).ring(0.006, 0.0008, INK, [0, y, -0.02], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i++) k.flat(W - 0.06 - (i % 2) * 0.02, 0.0024, INK, [0, y, 0.01 + i * 0.012]);
      k.flat(0.05, 0.004, INK, [0, y, 0.085]).flat(0.03, 0.003, INK, [0, y, 0.098]);
      /* the spine: short lettering across and a band */
      for (let i = 0; i < 5; i++) k.box(0.0006, 0.012, 0.0035, INK, [-W / 2 - 0.0015, T / 2 + 0.001, -0.06 + i * 0.03]);
      return k.done();
    }
    /* open flat: two half-blocks of pages, the wrapper under them, the gutter */
    const half = T / 2;
    for (const m of [-1, 1]) {
      k.box(W + 0.002, 0.0012, D, WRAP, [m * (W / 2 + 0.002), 0.0006, 0]);
      k.bevel(W - 0.002, half, D - 0.004, 0.0015, PAGE, [m * (W / 2 + 0.001), 0.0012 + half / 2, 0], [0, 0, m * -0.012]);
    }
    k.box(0.004, 0.003, D - 0.01, 0xd9cfb8, [0, 0.0012 + half - 0.003, 0]);
    const y = 0.0013 + half + 0.0012;
    /* left page: the end of the previous article — full lines, a closing rule */
    lines(k, -W / 2 - 0.002, y, 0.006, W - 0.035, D - 0.05, 34, 0x5a544a, 11);
    k.flat(0.03, 0.0008, INK, [-W / 2, y, D / 2 - 0.02]);
    /* right page: the title in capitals, the part, the chapter's roman number, then the text */
    k.flat(0.1, 0.007, INK, [W / 2 + 0.002, y, -D / 2 + 0.028]).flat(0.05, 0.0015, INK, [W / 2 + 0.002, y, -D / 2 + 0.04]);
    k.flat(0.06, 0.004, INK, [W / 2 + 0.002, y, -D / 2 + 0.052]).flat(0.012, 0.004, INK, [W / 2 + 0.002, y, -D / 2 + 0.064]);
    lines(k, W / 2 + 0.002, y, 0.026, W - 0.035, D - 0.11, 27, 0x5a544a, 23);
    k.flat(0.014, 0.003, INK, [W / 2 + 0.002, y, D / 2 - 0.012]);
    return k.done();
  },

  /** a working notebook of the 1860s, lying open: thick card covers in marbled paper with a leather spine, the leaves written edge to
   *  edge in a slanting hand, words written large in calligraphy in the margins, crossings-out; state 1: a leaf turned — a page of
   *  drafts in short entries, numbered */
  'dost-notebook': (s) => {
    const k = new Kit(), W = 0.21, D = 0.33, MARBLE = [0x7d4a39, 0x5a6a73, 0x9a7b4c];
    for (const m of [-1, 1]) {
      k.box(W + 0.006, 0.004, D + 0.008, 0x3d2a1e, [m * (W / 2 + 0.003), 0.002, 0]);
      for (let i = 0; i < 10; i++) k.flat(0.02 + 0.03 * rnd(i * 3 + m), 0.006 + 0.012 * rnd(i * 5 + m), MARBLE[i % 3]!, [m * (W / 2 + 0.003) + (rnd(i + 40) - 0.5) * W * 0.9, -0.0002, (rnd(i + 90) - 0.5) * D * 0.9], [Math.PI, rnd(i) * 3, 0]);
      k.box(W - 0.002, 0.006, D - 0.004, PAPER, [m * (W / 2 + 0.002), 0.007, 0], [0, 0, m * -0.01]);
    }
    k.box(0.02, 0.006, D + 0.008, 0x5a3624, [0, 0.003, 0]);
    const y = 0.0105;
    /** a slanting hand: each line a run of short strokes leaning right, words parted by gaps */
    const hand = (x0: number, z0: number, w: number, rows: number, seed: number, color: number) => {
      for (let r = 0; r < rows; r++) {
        let u = 0;
        const len = w * (rnd(seed + r) > 0.85 ? 0.5 : 0.96);
        while (u < len) {
          const word = 0.008 + 0.018 * rnd(seed * 31 + r * 13 + Math.floor(u * 1000));
          k.flat(Math.min(word, len - u), 0.0018, color, [x0 + u + Math.min(word, len - u) / 2, y, z0 + r * 0.0105], [0, -0.06, 0]);
          u += word + 0.004;
        }
      }
    };
    /** a word written large, as a calligrapher's exercise: tall letters with loops above and below the line */
    const calligraphy = (x0: number, z0: number, n: number, seed: number, turn = 0) => k.group((c) => {
      c.flat(n * 0.011, 0.0016, BROWN_INK, [n * 0.0055, 0, 0]);
      for (let i = 0; i < n; i++) {
        const x = i * 0.011 + 0.004, tall = rnd(seed + i) > 0.55;
        c.flat(0.0016, tall ? 0.028 : 0.012, BROWN_INK, [x, 0, tall ? -0.008 : 0], [0, -0.35, 0]);
        if (tall) c.arc(0.005, 0.0007, BROWN_INK, [x + 0.004, 0, -0.021], [Math.PI / 2, 0, 0], Math.PI * 1.6, 3, 16);
        if (rnd(seed + i * 3) > 0.7) c.arc(0.006, 0.0007, BROWN_INK, [x - 0.002, 0, 0.012], [Math.PI / 2, 0, 0], Math.PI * 1.5, 3, 16);
      }
    }, [x0, y, z0], [0, turn, 0]);
    if (!s) {
      hand(-W + 0.03, -D / 2 + 0.03, W - 0.075, 27, 5, INK);
      calligraphy(-0.06, D / 2 - 0.025, 6, 3, 0.25);
      hand(0.022, -D / 2 + 0.07, W - 0.04, 22, 9, INK);
      calligraphy(0.03, -D / 2 + 0.04, 8, 17);
      /* two lines struck through, a word written over */
      for (const z of [0.02, 0.0305]) k.flat(0.12, 0.0012, INK, [0.09, y + 0.0002, z], [0, 0.03, 0]);
      k.flat(0.05, 0.0018, BROWN_INK, [0.07, y + 0.0002, 0.025], [0, -0.1, 0]);
      return k.done();
    }
    /* turned: a leaf of the right page lifted in its turn, the right page of numbered short entries with a big flourish */
    k.group((leaf) => { leaf.box(W - 0.004, 0.0008, D - 0.006, PAGE, [W / 2, 0, 0]); }, [0, y + 0.002, 0], [0, 0, 0.9]);
    for (let e = 0; e < 7; e++) {
      const z = -D / 2 + 0.03 + e * 0.042;
      k.flat(0.006, 0.006, INK, [0.02, y, z]);
      hand(0.032, z - 0.002, W - 0.06, 3, 50 + e, e % 3 ? INK : BROWN_INK);
    }
    k.arc(0.03, 0.0012, BROWN_INK, [0.15, y, D / 2 - 0.04], [Math.PI / 2, 0, 0], Math.PI * 1.7, 3, 28);
    calligraphy(-0.17, -0.05, 7, 61, -0.5);
    return k.done();
  },

  /** an armful of hay bound with a twisted band of hay: long stalks in a loose sheaf, ends spread, seed heads among them */
  'dost-hay': () => {
    const k = new Kit(), L = 0.62;
    for (let i = 0; i < 150; i++) {
      const a = rnd(i) * Math.PI * 2, r = 0.11 * Math.sqrt(rnd(i + 500));
      const y = 0.125 + r * Math.sin(a) * 0.8, z = r * Math.cos(a);
      const fan = 1 + 0.9 * rnd(i + 900);
      const len = L * (0.75 + 0.3 * rnd(i + 300)), off = (rnd(i + 700) - 0.5) * 0.08;
      const p0: [number, number, number] = [-len / 2 + off, Math.max(0.006, 0.125 + (y - 0.11) * fan), z * fan];
      const p1: [number, number, number] = [len / 2 + off, Math.max(0.006, 0.125 + (y - 0.11) * fan * (0.8 + 0.4 * rnd(i + 3))), z * fan + (rnd(i + 4) - 0.5) * 0.03];
      const mid: [number, number, number] = [off, y, z];
      const c = HAY[i % HAY.length]!;
      k.stick(p0, mid, 0.0016, 0.0019, c, 4).stick(mid, p1, 0.0019, 0.0012, c, 4);
      if (i % 9 === 0) k.put(new THREE.SphereGeometry(1, 6, 4).scale(0.014, 0.0035, 0.0035), 0xb09a55, [p1[0] + 0.01, p1[1], p1[2]]);
    }
    /* the band: a twisted rope of hay round the middle */
    for (let t = 0; t < 3; t++) k.arc(0.115 + t * 0.002, 0.007, 0xa88d48, [0.02 + t * 0.014, 0.125, 0], [0, Math.PI / 2, 0], Math.PI * 2, 5, 24);
    k.stick([0.04, 0.008, -0.11], [0.09, 0.03, -0.15], 0.006, 0.004, 0xa88d48, 5);
    return k.done();
  },

  /** a bread seller's portable wooden table: a tray with a raised rim on a folding stand of crossed legs, a strap to carry it, kalachi
   *  (a ring of white bread with a thick belly and a thin handle) and rings of bubliki on it; state 1: one kalach bought */
  'dost-tray': (s) => {
    const k = new Kit(), TW = 0.7, TD = 0.44, TOP = 0.76;
    k.box(TW, 0.016, TD, OAK, [0, TOP, 0]);
    for (const m of [-1, 1]) { k.box(TW, 0.05, 0.014, OAK_DARK, [0, TOP + 0.033, m * (TD / 2 - 0.007)]); k.box(0.014, 0.05, TD, OAK_DARK, [m * (TW / 2 - 0.007), TOP + 0.033, 0]); }
    /* the folding stand: two pairs of crossed legs with a pin, a rail at the foot */
    for (const m of [-1, 1]) {
      const x = m * (TW / 2 - 0.08);
      k.rod([x, 0, -0.16], [x, TOP - 0.008, 0.16], 0.028, OAK_DARK).rod([x, 0, 0.16], [x, TOP - 0.008, -0.16], 0.028, OAK_DARK);
      k.cyl(0.008, 0.008, 0.05, HOOP, [x, TOP / 2, 0], [0, 0, Math.PI / 2], 8);
    }
    for (const z of [-0.16, 0.16]) k.rod([-(TW / 2 - 0.08), 0.03, z], [TW / 2 - 0.08, 0.03, z], 0.022, OAK_DARK);
    /* the strap, hanging loose from the rim */
    k.stick([-TW / 2 + 0.02, TOP + 0.05, -TD / 2], [-TW / 2 - 0.02, TOP - 0.25, -TD / 2 - 0.05], 0.009, 0.009, 0x5a3a24, 6);
    k.stick([TW / 2 - 0.02, TOP + 0.05, -TD / 2], [TW / 2 + 0.02, TOP - 0.25, -TD / 2 - 0.05], 0.009, 0.009, 0x5a3a24, 6);
    /* a clean cloth on the tray */
    k.box(TW - 0.05, 0.003, TD - 0.05, 0xe7e0d0, [0, TOP + 0.0095, 0]);
    const kalach = (x: number, z: number, turn: number) => k.group((b) => {
      b.put(new THREE.TorusGeometry(0.055, 0.028, 10, 22, Math.PI * 1.15).scale(1, 1, 0.75), CRUST, [0, 0.025, 0], [Math.PI / 2, 0, Math.PI * 0.92]);
      b.arc(0.05, 0.009, CRUST_DARK, [0, 0.04, -0.012], [Math.PI / 2 - 0.5, 0, 0], Math.PI, 6, 18);
      b.put(new THREE.SphereGeometry(1, 10, 6).scale(0.05, 0.018, 0.02), CRUMB, [0, 0.038, 0.035]);
    }, [x, TOP + 0.011, z], [0, turn, 0]);
    const spots: [number, number, number][] = [[-0.22, -0.09, 0.2], [-0.08, -0.1, -0.1], [0.07, -0.09, 0.3], [0.21, -0.1, 0.05], [-0.15, 0.08, 2.9], [0.0, 0.09, 3.3]];
    spots.forEach(([x, z, t], i) => { if (!(s && i === 3)) kalach(x, z, t); });
    /* a stack of bubliki on a string at the right corner */
    for (let i = 0; i < 5; i++) k.arc(0.038, 0.012, i % 2 ? CRUST : CRUST_DARK, [0.2, TOP + 0.025 + i * 0.022, 0.12], [Math.PI / 2, 0, i * 0.4], Math.PI * 2, 8, 20);
    k.stick([0.2, TOP + 0.01, 0.12], [0.2, TOP + 0.17, 0.12], 0.002, 0.002, 0xd8cfb8, 5).arc(0.02, 0.002, 0xd8cfb8, [0.2, TOP + 0.19, 0.12], undefined, Math.PI * 2, 4, 12);
    return k.done();
  },

  /** a herring seller's tub: staves bound with three iron hoops, two ears for carrying, a wooden lid; state 1: the lid off and leaning
   *  on the tub, the herrings laid in a ring head to the rim, brine glinting between them */
  'dost-tub': (s) => {
    const k = new Kit(), R = 0.21, H = 0.38, N = 20;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, c = rnd(i) > 0.5 ? OAK : 0x6f4d2f;
      k.group((st) => st.box(2 * Math.PI * R / N + 0.004, H, 0.02, c, [0, H / 2, 0]), [R * Math.cos(a), 0, R * Math.sin(a)], [0, Math.PI / 2 - a, 0]);
    }
    k.cyl(R - 0.005, R - 0.005, 0.02, OAK_DARK, [0, 0.03, 0], undefined, 24);
    for (const y of [0.05, H * 0.5, H - 0.04]) k.arc(R + 0.011, 0.006, HOOP, [0, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 36);
    for (const m of [-1, 1]) k.box(0.05, 0.04, 0.03, OAK_DARK, [m * (R + 0.02), H - 0.02, 0]).cyl(0.009, 0.009, 0.05, OAK_DARK, [m * (R + 0.03), H - 0.005, 0], [Math.PI / 2, 0, 0], 8);
    if (!s) {
      k.cyl(R - 0.01, R - 0.01, 0.025, 0x8a6440, [0, H - 0.03, 0], undefined, 24).box(0.24, 0.03, 0.04, OAK_DARK, [0, H, 0]);
      return k.done();
    }
    k.cyl(R - 0.012, R - 0.012, 0.004, BRINE, [0, H - 0.05, 0], undefined, 24);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      k.group((f) => {
        f.put(new THREE.SphereGeometry(1, 12, 6).scale(0.085, 0.018, 0.028), SILVER_FISH, [0, 0, 0]);
        f.put(new THREE.SphereGeometry(1, 10, 4).scale(0.08, 0.006, 0.014), FISH_BACK, [0, 0.014, 0]);
        f.put(new THREE.ConeGeometry(0.022, 0.03, 6).rotateZ(Math.PI / 2).scale(1, 0.3, 1), FISH_BACK, [-0.095, 0, 0]);
        f.ball(0.004, 0x1a1a18, [0.07, 0.008, 0.016], 1);
      }, [(R - 0.1) * Math.cos(a), H - 0.035, (R - 0.1) * Math.sin(a)], [0, -a, 0.08]);
    }
    /* the lid leaning against the tub at the back (+z) */
    k.group((l) => { l.cyl(R - 0.01, R - 0.01, 0.025, 0x8a6440, [0, 0, 0], [Math.PI / 2, 0, 0], 24); l.box(0.24, 0.04, 0.03, OAK_DARK, [0, 0, 0.025]); }, [0.05, R - 0.02, R + 0.06], [-0.35, 0, 0]);
    return k.done();
  },

  /** a yard man's yoke (коромысло): a bent wooden pole carved flat in the middle for the shoulders, an iron hook at each end, two
   *  wooden buckets with iron hoops and bails hanging from the hooks, set down on the ground full of water */
  'dost-yoke': () => {
    const k = new Kit(), SPAN = 1.42, BH = 0.3, BR0 = 0.13, BR1 = 0.15;
    const bucket = (x: number) => {
      const N = 16;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        k.group((st) => st.box(2 * Math.PI * BR1 / N + 0.004, BH, 0.016, rnd(i + x * 10) > 0.5 ? OAK : 0x6c4a2c, [0, BH / 2, 0]),
          [((BR0 + BR1) / 2) * Math.cos(a) + x, 0, ((BR0 + BR1) / 2) * Math.sin(a)], [0, Math.PI / 2 - a, 0]);
      }
      k.cyl(BR0, BR0, 0.02, OAK_DARK, [x, 0.01, 0], undefined, 20).cyl(BR1 - 0.018, BR1 - 0.018, 0.003, 0x52666b, [x, BH - 0.035, 0], undefined, 20);
      for (const y of [0.04, BH - 0.03]) k.arc(y < 0.1 ? BR0 + 0.012 : BR1 + 0.008, 0.005, HOOP, [x, y, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 4, 30);
      k.arc(BR1, 0.005, HOOP, [x, BH, 0], [0, 0, 0], Math.PI, 4, 20);
      return BH + BR1;
    };
    const top = bucket(-SPAN / 2 + 0.06);
    bucket(SPAN / 2 - 0.06);
    /* the yoke laid across the buckets' bails: a shallow arch, thick and flat at the shoulders, hooks at the ends */
    const n = 14, pts: [number, number, number][] = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = -SPAN / 2 + 0.06 + t * (SPAN - 0.12); pts.push([x, top + 0.02 + 0.12 * Math.sin(Math.PI * t), 0]); }
    for (let i = 1; i <= n; i++) {
      const t = (i - 0.5) / n, r = 0.016 + 0.012 * Math.sin(Math.PI * t);
      k.stick(pts[i - 1]!, pts[i]!, r, r, i % 2 ? 0x8b6239 : 0x7f5832, 8);
    }
    for (const m of [-1, 1]) k.arc(0.022, 0.004, HOOP, [m * (SPAN / 2 - 0.06), top + 0.005, 0], undefined, Math.PI * 1.4, 4, 14);
    return k.done();
  },

  /** the last half-shtof: a square bottle of green glass, its label of paper gone brown, and a small thick glass; state 1 — poured to the brim */
  'rasp-polushtof': (s) => {
    const k = new Kit(), G = 0x3f6048, g = 0xd4dcd2;
    k.bevel(0.082, 0.15, 0.082, 0.008, G, [0, 0.077, 0]); k.lathe([[0.034, 0], [0.026, 0.014], [0.0165, 0.026], [0.0155, 0.07], [0.0195, 0.072], [0.0195, 0.084], [0.012, 0.084]], G, [0, 0.15, 0], 0, 18);
    k.box(0.056, 0.05, 0.002, 0xb9a676, [0, 0.085, -0.0418]); for (let i = 0; i < 3; i++) k.box(0.04 - 0.008 * (i % 2), 0.004, 0.0024, 0x5a4a34, [0, 0.1 - i * 0.012, -0.0424]);
    k.cyl(0.009, 0.011, 0.03, 0xa8845a, s ? [0.09, 0.011, 0.02] : [0, 0.244, 0], s ? [0, 0.6, Math.PI / 2] : undefined, 10);
    k.lathe([[0, 0], [0.021, 0], [0.0215, 0.014], [0.0205, 0.016], [0.0255, 0.058], [0.0235, 0.058], [0.0185, 0.018], [0, 0.018]], g, [0.1, 0, -0.06], 0, 18);
    k.cyl(0.0185, s ? 0.0232 : 0.0195, s ? 0.036 : 0.007, 0xc8d4d2, [0.1, s ? 0.036 : 0.0215, -0.06], undefined, 18);
    /* a wet ring where it stood before */
    k.arc(0.022, 0.0012, 0x2e2016, [0.045, 0.001, -0.095], [Math.PI / 2, 0, 0], Math.PI * 1.7, 4, 22);
    return k.done();
  },

  /** what lies on the counter: a clay dish of chopped cucumber, a heap of black rusks, a board with fish cut in pieces and its knife */
  'rasp-zakuska': () => {
    const k = new Kit(), dish = (x: number, z: number, r: number, c: number) => k.lathe([[0, 0], [r * 0.6, 0], [r, 0.03], [r * 0.95, 0.034], [r * 0.55, 0.01], [0, 0.009]], c, [x, 0, z], 0, 22);
    dish(-0.24, 0, 0.115, 0x8a5a3a);
    for (let i = 0; i < 26; i++) { const a = rnd(i) * Math.PI * 2, r = 0.075 * Math.sqrt(rnd(i + 40)); k.group((b) => b.cyl(0.0145, 0.0145, 0.007, i % 3 ? 0x8f9a5a : 0x6f7e42, [0, 0, 0], undefined, 10).cyl(0.0105, 0.0105, 0.0075, 0xb9bf86, [0, 0, 0], undefined, 8), [-0.24 + r * Math.cos(a), 0.018 + 0.016 * rnd(i + 80) * (1 - r / 0.09), r * Math.sin(a)], [0.7 * (rnd(i + 5) - 0.5), a, 0.8 * (rnd(i + 9) - 0.5)]); }
    dish(0.01, 0.02, 0.105, 0x6a4a34);
    for (let i = 0; i < 15; i++) { const a = rnd(i + 200) * Math.PI * 2, r = 0.062 * Math.sqrt(rnd(i + 240)); k.group((b) => b.bevel(0.036, 0.016, 0.028, 0.003, i % 2 ? 0x2e2018 : 0x3a281c, [0, 0, 0]), [0.01 + r * Math.cos(a), 0.022 + 0.026 * rnd(i + 280) * (1 - r / 0.08), 0.02 + r * Math.sin(a)], [0.5 * (rnd(i) - 0.5), a, 0.6 * (rnd(i + 3) - 0.5)]); }
    k.bevel(0.26, 0.016, 0.16, 0.004, 0x7a5a38, [0.27, 0.008, 0]);
    for (let i = 0; i < 9; i++) k.group((b) => { b.put(new THREE.SphereGeometry(1, 12, 8).scale(0.017, 0.011, 0.026), i % 2 ? 0x9a9486 : 0xb0a48e, [0, 0, 0]); b.put(new THREE.SphereGeometry(1, 10, 6).scale(0.015, 0.0035, 0.024), FISH_BACK, [0, 0.0095, 0]); }, [0.19 + (i % 5) * 0.036, 0.027, -0.03 + Math.floor(i / 5) * 0.058], [0, 0.4 * (rnd(i + 60) - 0.5), 0]);
    k.stick([0.33, 0.021, 0.062], [0.4, 0.021, 0.075], 0.009, 0.0105, 0x3a281c, 8).box(0.13, 0.0022, 0.02, 0x9a9c9e, [0.265, 0.02, 0.052], [0, -0.18, 0]);
    return k.done();
  },

  /** a hired barrel organ on its stick: a case with a pierced front over red cloth, brass pipes, the strap, the crank; state 1 — the crank turned */
  'rasp-sharmanka': (s) => {
    const k = new Kit(), Y = 0.62, W = 0.46, D = 0.28, H = 0.36;
    k.stick([0, 0, 0.02], [0, Y, 0.02], 0.016, 0.02, OAK_DARK, 10);
    k.bevel(W, H, D, 0.01, 0x5a3420, [0, Y + H / 2, 0]).bevel(W + 0.035, 0.022, D + 0.035, 0.006, 0x6e4428, [0, Y + H, 0]).bevel(W + 0.03, 0.024, D + 0.03, 0.006, 0x4a2a1a, [0, Y + 0.012, 0]);
    k.box(W - 0.1, H - 0.12, 0.004, 0x7a2a26, [0, Y + H / 2 + 0.01, -D / 2 - 0.001]);
    for (let i = 0; i < 9; i++) { const h = 0.12 + 0.09 * Math.sin((i / 8) * Math.PI); k.cyl(0.011, 0.011, h, 0xb08a42, [-0.14 + i * 0.035, Y + 0.075 + h / 2, -D / 2 - 0.013], undefined, 10).box(0.012, 0.006, 0.003, 0x1a1410, [-0.14 + i * 0.035, Y + 0.1, -D / 2 - 0.0245]); }
    for (const x of [-1, 1]) k.arc(0.05, 0.006, 0x8a6434, [x * 0.12, Y + H - 0.075, -D / 2 - 0.004], [0, 0, x > 0 ? 0.4 : 1.2], Math.PI * 1.4, 5, 16);
    /* the crank on its right side */
    const a = s ? 2.2 : 0.4, cx = W / 2 + 0.03, cy = Y + H * 0.55, r = 0.075;
    k.cyl(0.009, 0.009, 0.05, HOOP, [W / 2 + 0.02, cy, 0.02], [0, 0, Math.PI / 2], 8).rod([cx + 0.01, cy, 0.02], [cx + 0.01, cy + r * Math.cos(a), 0.02 + r * Math.sin(a)], 0.011, HOOP).cyl(0.011, 0.013, 0.055, 0x8a6a42, [cx + 0.04, cy + r * Math.cos(a), 0.02 + r * Math.sin(a)], [0, 0, Math.PI / 2], 10);
    /* the strap, a painted card on the lid, a tin mug for the coins */
    for (const x of [-1, 1]) k.stick([x * (W / 2 - 0.03), Y + H, D / 2], [x * 0.09, Y + H + 0.3, D / 2 + 0.16], 0.009, 0.008, 0x3a241a, 6);
    k.stick([-0.09, Y + H + 0.3, D / 2 + 0.16], [0.09, Y + H + 0.3, D / 2 + 0.16], 0.009, 0.009, 0x3a241a, 6);
    k.lathe([[0, 0], [0.032, 0], [0.034, 0.07], [0.03, 0.07], [0.028, 0.004], [0, 0.004]], 0x8c8e8c, [0.13, Y + H + 0.012, -0.02], 0, 16);
    return k.done();
  },

  /** the licence of the house in its frame: a sheet with a stamped head, lines of print, a seal; hung on a nail */
  'rasp-patent': () => {
    const k = new Kit(), w = 0.27, h = 0.35;
    k.box(w, h, 0.012, 0xcabd98, [0, h / 2, 0.006]);
    for (const [x, y, bw, bh] of [[0, 0, w + 0.03, 0.022], [0, h, w + 0.03, 0.022], [-w / 2, h / 2, 0.022, h + 0.02], [w / 2, h / 2, 0.022, h + 0.02]] as const) k.bevel(bw, bh, 0.022, 0.004, 0x3a2618, [x, y, -0.002]);
    /* the arms at the head, as a blot of black; the words are strokes */
    k.put(new THREE.SphereGeometry(1, 12, 8).scale(0.022, 0.02, 0.0012), INK, [0, h - 0.055, -0.0005]); for (const m of [-1, 1]) k.put(new THREE.SphereGeometry(1, 10, 6).scale(0.02, 0.009, 0.001), INK, [m * 0.028, h - 0.05, -0.0005], [0, 0, m * 0.5]);
    k.box(0.15, 0.013, 0.0014, INK, [0, h - 0.098, -0.0004]);
    for (let i = 0; i < 9; i++) for (let j = 0, x = -0.1; j < 6; j++) { const l = 0.018 + 0.02 * rnd(i * 7 + j); if (x + l > 0.1) break; k.box(l, 0.0036, 0.0012, i === 4 ? BROWN_INK : INK, [x + l / 2, h - 0.13 - i * 0.0155, -0.0003]); x += l + 0.007; }
    k.cyl(0.02, 0.02, 0.002, 0x6a2a2a, [-0.065, 0.045, -0.001], [Math.PI / 2, 0, 0], 20).box(0.06, 0.003, 0.0012, BROWN_INK, [0.05, 0.05, -0.0003], [0, 0, 0.12]);
    return k.done();
  },
};

export const FEEL_DOSTOEVSKY: Record<string, Feel> = {
  'dost-journal': 'paper', 'dost-notebook': 'paper', 'dost-hay': 'cloth', 'dost-tray': 'wood', 'dost-tub': 'wood', 'dost-yoke': 'wood',
  'rasp-polushtof': 'metal', 'rasp-zakuska': 'wood', 'rasp-sharmanka': 'wood', 'rasp-patent': 'paper',
};
