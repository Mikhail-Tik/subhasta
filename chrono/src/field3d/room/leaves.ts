/* field3d/room/leaves.ts — the foliage of the 1:1 scenes drawn as leaves (nature.ts): a small painted sheet of leaf clusters, needles,
   a willow's strands, a spruce's bough and the bare twigs of winter, made here from arithmetic (nothing is loaded), and the GLSL that cuts a card of foliage by it.
   The same cut serves the picture and the sun's shadow, so a crown throws the shade of leaves, not of cards. */

import * as THREE from 'three';

/** the sheet's tiles, left to right: a cluster of broad leaves, small leaves, a tuft of needles, hanging strands, a spruce's skirt; bare: a spray
 *  of twigs growing from the card's lower edge, withes hanging from its upper one */
export const TILES = { broad: 0, small: 1, needles: 2, strands: 3, skirt: 4, twigs: 5, withes: 6 } as const;
export type Tile = keyof typeof TILES;
const N = Object.keys(TILES).length, SIZE = 128;

const fract = (x: number): number => x - Math.floor(x);
const own = (x: number): number => fract(Math.sin(x * 12.9898) * 43758.5453);

/** one tile's pixels: alpha (is there leaf) and tone (light and shade, the midrib), drawn leaf over leaf */
function paint(tile: Tile, set: (x: number, y: number, a: number, tone: number) => void): void {
  /* a leaf from its stalk at (x, y) along the angle a, `len` long and `wid` broad; the later leaf lies over the earlier */
  const leaf = (x: number, y: number, a: number, len: number, wid: number, tone: number): void => {
    const c = Math.cos(a), s = Math.sin(a), r = Math.ceil(len) + 2, cx = x + (c * len) / 2, cy = y + (s * len) / 2;
    for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) {
      const dx = i + 0.5 - x, dy = j + 0.5 - y, u = (dx * c + dy * s) / len, v = -dx * s + dy * c;
      if (u < 0 || u > 1) continue;
      const w = (wid / 2) * Math.sin(Math.PI * u ** 0.8) ** 0.8, k = Math.min(1, Math.max(0, w - Math.abs(v) + 0.5));
      if (k > 0) set(i, j, k, tone * (0.86 + 0.24 * (v > 0 ? 1 : 0.3)) * (Math.abs(v) < 0.6 && wid > 5 ? 1.16 : 1));
    }
  };
  const stroke = (x0: number, y0: number, x1: number, y1: number, w: number, tone: number): void => leaf(x0, y0, Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0), w, tone);
  /* a twig from (x0, y0) to (x1, y1), its thickness w0 at the root and w1 at the end */
  const twig = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, tone: number): void => {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy, m = w0 / 2 + 1;
    for (let j = Math.floor(Math.min(y0, y1) - m); j <= Math.max(y0, y1) + m; j++) for (let i = Math.floor(Math.min(x0, x1) - m); i <= Math.max(x0, x1) + m; i++) {
      const u = Math.max(0, Math.min(1, ((i + 0.5 - x0) * dx + (j + 0.5 - y0) * dy) / l2)), off = Math.hypot(i + 0.5 - x0 - dx * u, j + 0.5 - y0 - dy * u);
      const k = Math.min(1, Math.max(0, (w0 + (w1 - w0) * u) / 2 - off + 0.5));
      if (k > 0) set(i, j, k, tone * (0.9 + 0.2 * u));
    }
  };
  const mid = SIZE / 2;
  if (tile === 'twigs') {
    /* a twig forks to either side in turn, each fork half as long as what is left of it; three generations */
    const grow = (x: number, y: number, a: number, len: number, w: number, deep: number, id: number): void => {
      const n = deep ? Math.max(3, Math.round(len / 11)) : 2; let px = x, py = y, pa = a;
      for (let i = 0; i < n; i++) {
        const u = i / n, l = len / n, qx = px + Math.cos(pa) * l, qy = py + Math.sin(pa) * l;
        twig(px, py, qx, qy, w * (1 - 0.6 * u), w * (1 - 0.6 * (u + 1 / n)), 0.8 + 0.3 * own(id + i));
        if (deep) grow(qx, qy, pa + (i % 2 ? 1 : -1) * (0.5 + 0.35 * own(id + i * 3 + 1)), len * (0.55 - 0.3 * u) * (0.8 + 0.4 * own(id + i * 5 + 2)), Math.max(1.15, w * 0.62), deep - 1, id * 3.1 + i * 17 + 5);
        px = qx; py = qy; pa += (own(id + i * 7 + 3) - 0.5) * 0.3;
      }
    };
    for (const [a, len, x] of [[-Math.PI / 2, 108, 0], [-Math.PI / 2 - 0.42, 88, -2], [-Math.PI / 2 + 0.45, 84, 2]] as const) grow(mid + x, SIZE - 1, a, len, 3, 2, 11 + x * 7);
  } else if (tile === 'withes') {
    for (let k = 0; k < 9; k++) {
      const x0 = 6 + (116 * (k + 0.5)) / 9 + 6 * (own(k + 40) - 0.5), end = 124 - 58 * own(k + 44), bend = 12 * (own(k + 48) - 0.5), at = (y: number): number => x0 + bend * (y / SIZE) ** 2;
      for (let y = 0; y < end; y += 8) {
        twig(at(y), y, at(y + 8), y + 8, 2 - 0.8 * (y / end), 2 - 0.8 * ((y + 8) / end), 0.8 + 0.3 * own(k * 9 + y));
        const side = own(k * 31 + y) < 0.5 ? -1 : 1, l = 9 + 11 * own(k * 13 + y);
        if (y > 6 && own(k * 5 + y) < 0.5) twig(at(y), y, at(y) + side * l * 0.42, y + l, 1.4, 1, 0.8 + 0.3 * own(k * 7 + y));
      }
    }
  } else if (tile === 'broad' || tile === 'small') {
    /* sprigs from the middle outwards, leaves on both sides of each, the outer ones drawn first */
    const n = tile === 'broad' ? 210 : 300, len = tile === 'broad' ? 12.5 : 9.5, wid = tile === 'broad' ? 7.4 : 4.6;
    for (let i = 0; i < n; i++) {
      const f = 1 - i / n, lobe = 0.8 + 0.2 * Math.sin(i * 2.39996 * 5 + 1.3), d = 57 * Math.sqrt(f) * lobe * (0.84 + 0.16 * own(i + 3)), a = i * 2.39996 + 0.5 * own(i), l = len * (0.75 + 0.5 * own(i + 9));
      const x = mid + Math.cos(a) * d * 0.94, y = mid + Math.sin(a) * d * 0.94;
      leaf(x - Math.cos(a) * l * 0.4, y - Math.sin(a) * l * 0.4, a + (own(i + 5) - 0.5) * 2.4, l, wid * (0.8 + 0.4 * own(i + 7)), 0.58 + 0.5 * own(i + 1) + 0.2 * (1 - f));
    }
  } else if (tile === 'needles') {
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + 0.3 * own(k), L = 34 + 16 * own(k + 2), x1 = mid + Math.cos(a) * L, y1 = mid + Math.sin(a) * L;
      for (let i = 0; i < 26; i++) {
        const u = i / 26, x = mid + (x1 - mid) * u, y = mid + (y1 - mid) * u, side = i % 2 ? 1 : -1;
        leaf(x, y, a + side * (0.55 + 0.35 * own(i + k * 31)), 13 + 5 * own(i * 3 + k), 2.6, 0.62 + 0.55 * own(i * 7 + k * 13));
      }
      stroke(mid, mid, x1, y1, 2.4, 0.5);
    }
  } else if (tile === 'strands') {
    /* long withes from the top edge down, narrow leaves along them, each ending at its own height */
    for (let k = 0; k < 13; k++) {
      const x0 = 8 + (112 * (k + 0.5)) / 13 + 5 * (own(k) - 0.5), end = 122 - 46 * own(k + 4), bend = 7 * (own(k + 8) - 0.5);
      for (let y = 0; y < end; y += 3.2) {
        const x = x0 + bend * (y / 128) ** 2, i = k * 50 + y, side = own(i) < 0.5 ? -1 : 1;
        leaf(x, y, Math.PI / 2 + side * (0.35 + 0.35 * own(i + 1)), 11 + 5 * own(i + 2), 3.4, 0.62 + 0.5 * own(i + 3));
      }
    }
  } else {
    /* the skirt: solid above, drooping sprays of needles below, repeating round the tree */
    for (let j = 0; j < 62; j++) for (let i = 0; i < SIZE; i++) set(i, j, 1, 0.5 + 0.35 * own(Math.floor(i / 2) * 3.7 + Math.floor((j + 4 * own(Math.floor(i / 2))) / 5) * 17.3));
    for (let k = 0; k < 190; k++) {
      const x = 128 * own(k + 1), y = 26 + 62 * Math.sqrt(own(k + 60)), bough = Math.abs(fract(x / 32) - 0.5) * 2, a = Math.PI / 2 + (fract(x / 32) - 0.5) * 1.1;
      const l = (17 + 16 * own(k + 7)) * (1.1 - 0.45 * bough);
      for (const wrap of [-SIZE, 0, SIZE]) leaf(x + wrap, y, a + 0.5 * (own(k + 11) - 0.5), l, 3.6, 0.55 + 0.6 * own(k + 23) + 0.2 * (y / 88 - 0.5));
    }
  }
}

let sheet: THREE.DataTexture | null = null, users = 0;
/** The sheet, one for every scene that is open: the tone in red, the leaf in alpha. `drop()` when done. */
export function leafSheet(): { map: THREE.DataTexture; drop(): void } {
  if (!sheet) {
    const w = SIZE * N, data = new Uint8Array(w * SIZE * 4);
    (Object.keys(TILES) as Tile[]).forEach((tile) => {
      const x0 = TILES[tile] * SIZE;
      paint(tile, (x, y, a, tone) => {
        if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
        const p = ((SIZE - 1 - y) * w + x0 + x) * 4, t = Math.max(0, Math.min(1, tone / 1.4)) * 255;
        const old = data[p + 3]! / 255, na = Math.max(old, a);
        data[p] = data[p + 1] = data[p + 2] = Math.round(data[p]! * (1 - a) + t * a); data[p + 3] = Math.round(na * 255);
      });
    });
    sheet = new THREE.DataTexture(data, w, SIZE, THREE.RGBAFormat);
    sheet.generateMipmaps = true; sheet.minFilter = THREE.LinearMipmapLinearFilter; sheet.magFilter = THREE.LinearFilter; sheet.anisotropy = 4;
    sheet.name = 'Листва'; sheet.needsUpdate = true;
  }
  users++;
  let held = true;
  return { map: sheet, drop() { if (held && --users === 0) { sheet!.dispose(); sheet = null; } held = false; } };
}

/** where a point (0..1, 0..1) of a tile lies on the sheet, a little in from its edges */
export const onSheet = (tile: Tile, u: number, v: number): [number, number] => [(TILES[tile] + 0.012 + 0.976 * u) / N, 0.012 + 0.976 * v];

/** In the fragment shader: throws away what is not leaf and returns the leaf's tone; a point without a card (x < 0) is whole. Afar the
 *  sheet's smaller pictures grow thin, so the cut is eased by their size, or a distant crown would go bald — and twigs, thinner than any
 *  leaf, sooner still, though they must not close up into a mass. `edge` cuts deeper into a
 *  card seen from its side, which would show as a line. */
export const LEAF_CUT_GLSL = /* glsl */ `
uniform sampler2D uLeaves; varying vec2 vCard;
float leafCut(float edge) {
  if (vCard.x < 0.) return 1.;
  vec2 px = vCard * vec2(${SIZE * N}., ${SIZE}.); float l = max(0., .5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px)))));
  vec4 leaf = texture2D(uLeaves, vCard);
  if (leaf.a * (1. + (vCard.x > ${(TILES.twigs / N).toFixed(5)} ? .42 * min(l, 2.) : .28 * l)) < .5 + edge) discard;
  return leaf.r / max(leaf.a, .3) * 1.4;
}`;
