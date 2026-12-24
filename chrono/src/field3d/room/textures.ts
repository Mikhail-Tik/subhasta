/* field3d/room/textures.ts — the surfaces of a 1:1 scene, painted by code: a tileable albedo (its alpha the roughness) and a normal map
   for each material — limewashed plaster with a hairline crack, brick in running bond, tuff ashlar with its pores, sun-dried mud brick with
   straw, marble with its veins, travertine, silk damask (штоф), square parquet, carved oak panels, a fresco frieze, cobbles, snow,
   iron sheet, terracotta tile, hammered bronze, a page of handwriting; the walls of a log house, split shingles (тёс), thatch, white
   limestone (белый камень), river sand.

   Pure functions over pixel buffers: no DOM, no Three, nothing fetched (CLAUDE.md §9: the show makes no request outside). The same
   material at the same size gives the same bytes on every device (a hash, never Math.random). Painted in a worker
   (./texworker.ts) so the first frame does not wait; the engine shows the vertex-colour surface until the texture arrives.
   Tested in tests/textures.test.ts. */

import type { Material } from '../../types/sandbox';

/** A painted surface: `albedo` RGBA (sRGB colour; alpha = roughness 0..1), `normal` RGBA (tangent space, +z out). */
export interface Surface { kind: Material; size: number; albedo: Uint8Array; normal: Uint8Array }

/** Metres one tile covers on a wall or a floor (UVs are projected in world metres: fabric.ts). */
export const TILE: Partial<Record<Material, number>> = {
  plaster: 2.4, brick: 1, stone: 2, tuff: 1.8, mudbrick: 1.8, marble: 2.4, travertine: 2.4, wallpaper: 0.53, parquet: 0.84,
  oak: 1.2, timber: 1.5, board: 2, fresco: 3, cobble: 1.2, earth: 3, grass: 5, snow: 4, roof: 1.8, tile: 1.2,
  copper: 1, bronze: 1, iron: 1, gilt: 1, paper: 0.6, cloth: 0.5, foliage: 1.2, gravel: 1.6,
  log: 1.56, shingle: 1.4, thatch: 2, limestone: 2.4, sand: 3, books: 1.4,
  'paper-stripe': 0.6, 'paper-emboss': 0.4, 'paper-sprig': 0.62, 'paper-vase': 0.62,
};
/** How deep the relief reads (normal map scale). */
export const RELIEF: Partial<Record<Material, number>> = {
  plaster: 0.7, brick: 1.1, stone: 0.9, tuff: 1.2, mudbrick: 1, marble: 0.35, travertine: 0.8, wallpaper: 0.45, parquet: 0.5,
  oak: 1, timber: 0.8, board: 0.6, fresco: 0.5, cobble: 1.3, earth: 0.9, grass: 0.4, snow: 0.5, roof: 0.6, tile: 1.1,
  copper: 0.5, bronze: 0.6, iron: 0.6, gilt: 0.4, paper: 0.2, cloth: 0.6, foliage: 1.4, gravel: 1.2,
  log: 1.2, shingle: 1, thatch: 1.1, limestone: 0.7, sand: 0.6, books: 1.2,
  'paper-stripe': 0.25, 'paper-emboss': 0.4, 'paper-sprig': 0.2, 'paper-vase': 0.5,
};
export const PAINTED: readonly Material[] = Object.keys(TILE) as Material[];

/* ———— noise: periodic, so every tile meets its neighbours without a seam ———— */

const mod = (a: number, n: number) => ((a % n) + n) % n;
function hash(i: number, j: number, seed: number): number {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/* the lattice of one octave, hashed once: noise is read from it, not hashed again for every pixel */
const lattices = new Map<number, Float32Array>();
let lastKey = -1, lastLattice: Float32Array = new Float32Array(1);
function lattice(p: number, seed: number): Float32Array {
  const key = p * 65536 + seed;
  if (key === lastKey) return lastLattice;
  let l = lattices.get(key);
  if (!l) {
    l = new Float32Array(p * p);
    for (let j = 0; j < p; j++) for (let i = 0; i < p; i++) l[j * p + i] = hash(i, j, seed);
    if (lattices.size > 512) lattices.clear();
    lattices.set(key, l);
  }
  lastKey = key; lastLattice = l;
  return l;
}
/** value noise at (x, y) in cells, repeating every `p` cells */
function vnoise(x: number, y: number, p: number, seed: number): number {
  const l = lattice(p, seed);
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  let x0 = xi % p; if (x0 < 0) x0 += p;
  let y0 = yi % p; if (y0 < 0) y0 += p;
  const x1 = x0 + 1 === p ? 0 : x0 + 1, y1 = y0 + 1 === p ? 0 : y0 + 1;
  const a = l[y0 * p + x0]!, b = l[y0 * p + x1]!, c = l[y1 * p + x0]!, d = l[y1 * p + x1]!;
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** fractal noise over the tile (u, v in 0..1): `base` cells across at the first octave; 0..1 */
export function fbm(u: number, v: number, base: number, octaves: number, seed: number): number {
  let sum = 0, amp = 0.5, norm = 0, f = Math.max(1, Math.round(base));
  for (let o = 0; o < octaves; o++) {
    sum += amp * vnoise(u * f, v * f, f, seed + o * 31);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return sum / norm;
}
/** noise drawn out along one axis, `fx` cells across and `fy` up, repeating over the tile: the bed of a stone, a strand of straw; 0..1 */
export function drawn(u: number, v: number, fx: number, fy: number, octaves: number, seed: number): number {
  let sum = 0, amp = 0.5, norm = 0;
  for (let o = 0; o < octaves; o++) {
    const x = u * fx, y = v * fy, xi = Math.floor(x), yi = Math.floor(y), dx = x - xi, dy = y - yi;
    const a = dx * dx * (3 - 2 * dx), b = dy * dy * (3 - 2 * dy), x0 = mod(xi, fx), x1 = (x0 + 1) % fx, y0 = mod(yi, fy), y1 = (y0 + 1) % fy, k = seed + o * 31;
    const lo = hash(x0, y0, k) * (1 - a) + hash(x1, y0, k) * a, hi = hash(x0, y1, k) * (1 - a) + hash(x1, y1, k) * a;
    sum += amp * (lo + (hi - lo) * b); norm += amp; amp *= 0.5; fx *= 2; fy *= 2;
  }
  return sum / norm;
}
/** Worley cells over the tile: distance to the nearest and second-nearest point, and the nearest cell's id (0..1) */
export function worley(u: number, v: number, n: number, seed: number): [number, number, number] {
  const jx = lattice(n, seed), jy = lattice(n, seed + 7), ids = lattice(n, seed + 13);
  const x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y);
  let f1 = 81, f2 = 81, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cy = yi + j;
    let wx = cx % n; if (wx < 0) wx += n;
    let wy = cy % n; if (wy < 0) wy += n;
    const k = wy * n + wx, dx = cx + jx[k]! - x, dy = cy + jy[k]! - y, d = dx * dx + dy * dy;
    if (d < f1) { f2 = f1; f1 = d; id = ids[k]!; } else if (d < f2) f2 = d;
  }
  return [Math.sqrt(f1), Math.sqrt(f2), id];
}
const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const len = (x: number, y: number) => Math.sqrt(x * x + y * y);

/** a pixel: height 0..1, colour 0..1, roughness 0..1 */
interface Px { h: number; r: number; g: number; b: number; rough: number }
type Painter = (u: number, v: number, out: Px) => void;
const set = (o: Px, h: number, c: [number, number, number], k: number, rough: number) => {
  o.h = h; o.r = (c[0] / 255) * k; o.g = (c[1] / 255) * k; o.b = (c[2] / 255) * k; o.rough = rough;
};
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] =>
  [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Courses of blocks: which block a point is in, how far from its joint (0 at the joint), and a hash of the block. */
function courses(u: number, v: number, rows: number, perRow: number, joint: number, seed: number, stagger = 0.5) {
  const y = v * rows, row = Math.floor(y), fy = y - row;
  const x = u * perRow + (row % 2) * stagger, col = Math.floor(x), fx = x - col;
  const jx = joint * perRow, jy = joint * rows;
  const edge = Math.min(fx / jx, (1 - fx) / jx, fy / jy, (1 - fy) / jy);
  return { row, col: mod(col, perRow), fx, fy, edge, id: hash(mod(col, perRow), row, seed) };
}

const PAINTERS: Partial<Record<Material, Painter>> = {
  /** clipped box and yew: small leaves in two greens, deep cavities between the clumps, a lighter fresh growth on top */
  foliage(u, v, o) {
    const [f1] = worley(u, v, 22, 71), clump = fbm(u, v, 6, 4, 72), leaf = fbm(u, v, 64, 2, 73);
    const hole = smooth(0.55, 0.85, f1 * 1.4 + 0.25 * (1 - clump));
    const light = 0.55 + 0.45 * clump + 0.25 * leaf;
    o.h = (1 - hole) * (0.6 + 0.4 * leaf);
    o.r = (0.16 + 0.06 * leaf) * light * (1 - 0.7 * hole); o.g = (0.27 + 0.08 * clump) * light * (1 - 0.7 * hole); o.b = 0.12 * light * (1 - 0.7 * hole);
    o.rough = 0.92;
  },
  /** the raked gravel of a garden walk: pebbles of three sizes in ochre and grey, rake lines across */
  gravel(u, v, o) {
    const [a1, a2] = worley(u, v, 30, 81), [b1] = worley(u, v, 70, 82), rake = 0.5 + 0.5 * Math.sin((v + 0.03 * fbm(u, v, 3, 2, 83)) * Math.PI * 2 * 9);
    const stone = 1 - smooth(0.0, 0.12, a2 - a1), small = 1 - smooth(0.25, 0.5, b1);
    const tint = fbm(u, v, 16, 3, 84);
    o.h = 0.45 * stone + 0.3 * small + 0.12 * rake;
    const k = 0.62 + 0.22 * stone + 0.12 * small - 0.06 * (1 - rake);
    o.r = (0.72 + 0.08 * tint) * k; o.g = (0.66 + 0.05 * tint) * k; o.b = (0.55 + 0.02 * tint) * k;
    o.rough = 0.97;
  },
  plaster(u, v, o) {
    /* lime plaster under limewash: the wall's own slow swell, the marks of a wide brush crossing each other, and a hairline crack
       here and there that wanders (the cells it follows are bent by noise) and dies out; soft enough to hold at any size of tile */
    const n = fbm(u, v, 3, 4, 11), fine = fbm(u, v, 40, 2, 12), wx = fbm(u, v, 5, 4, 17) - 0.5, wy = fbm(u, v, 5, 4, 18) - 0.5;
    const over = smooth(0.4, 0.6, fbm(u, v, 5, 2, 19));
    const brush = mix(Math.sin((v * 58 + u * 7 + 3 * wx) * Math.PI * 2), Math.sin((v * 47 - u * 12 + 3.5 * wy) * Math.PI * 2), over);
    const [f1, f2] = worley(u + 0.16 * wx, v + 0.16 * wy, 3, 13);
    const crack = (1 - smooth(0.003, 0.022, f2 - f1)) * smooth(0.61, 0.75, fbm(u, v, 3, 3, 16));
    const stain = smooth(0.55, 0.85, fbm(u, v, 3, 4, 14));
    const k = (0.96 + 0.045 * n + 0.03 * fine + 0.006 * brush) * (1 - 0.02 * stain) * (1 - 0.12 * crack);
    set(o, 0.45 + 0.2 * n + 0.03 * fine + 0.0022 * brush * (0.3 + fine) - 0.035 * crack, [222, 212, 194], k, 0.9 + 0.06 * fine);
  },
  brick(u, v, o) {
    const c = courses(u, v, 15, 4, 0.012, 21);
    const chip = fbm(u, v, 40, 3, 22), mortar = smooth(0.6, 1.4 + 0.6 * chip, c.edge);
    const brick = lerp3([150, 72, 50], [118, 60, 44], c.id);
    const burnt = smooth(0.75, 0.95, hash(c.col, c.row, 23)) * 0.35;
    const col = lerp3([176, 166, 150], lerp3(brick, [70, 44, 36], burnt), mortar);
    const k = 0.86 + 0.22 * fbm(u, v, 24, 3, 24);
    set(o, 0.25 + 0.6 * mortar + 0.12 * chip, col, k, 0.88 + 0.08 * (1 - mortar));
  },
  stone(u, v, o) {
    const c = courses(u, v, 4, 2, 0.006, 31, 0.37);
    const joint = smooth(0.4, 1.2, c.edge), speck = fbm(u, v, 96, 2, 32), n = fbm(u, v, 6, 4, 33);
    const col = lerp3([128, 126, 120], [150, 146, 138], c.id * 0.6 + 0.4 * n);
    set(o, 0.3 + 0.55 * joint + 0.15 * n, col, (0.82 + 0.3 * speck) * (0.55 + 0.45 * joint), 0.9);
  },
  tuff(u, v, o) {
    /* Armenian tuff: soft volcanic stone, rose to violet-brown, full of small pores; laid in courses of ashlar */
    const c = courses(u, v, 3, 2, 0.008, 41, 0.42);
    const joint = smooth(0.3, 1.1, c.edge), n = fbm(u, v, 5, 4, 42);
    const [p1] = worley(u, v, 46, 43), pore = 1 - smooth(0.05, 0.2, p1);
    const [q1] = worley(u, v, 13, 44), big = 1 - smooth(0.04, 0.12, q1);
    const col = lerp3(lerp3([176, 112, 94], [150, 92, 90], c.id), [196, 146, 112], 0.35 * n);
    const k = (0.84 + 0.25 * n) * (1 - 0.35 * pore - 0.45 * big) * (0.6 + 0.4 * joint);
    set(o, 0.35 + 0.5 * joint + 0.15 * n - 0.25 * pore - 0.3 * big, col, k, 0.96);
  },
  mudbrick(u, v, o) {
    /* sun-dried brick under a skin of mud plaster that has fallen away in places; straw in the clay */
    const c = courses(u, v, 13, 4, 0.01, 51);
    const skin = smooth(0.45, 0.55, fbm(u, v, 3, 4, 52)), n = fbm(u, v, 12, 3, 53);
    const sx = Math.floor(u * 160), sy = Math.floor(v * 640);
    const straw = hash(sx, sy >> 2, 54) > 0.985 ? 1 : 0;
    const joint = smooth(0.5, 1.4, c.edge);
    const bare = lerp3([150, 116, 82], [168, 132, 94], c.id), plaster = [182, 150, 112] as [number, number, number];
    const col = lerp3(lerp3([120, 96, 70], bare, joint), plaster, skin);
    const k = (0.85 + 0.25 * n) * (1 + 0.25 * straw);
    set(o, 0.3 + 0.35 * joint * (1 - skin) + 0.35 * skin + 0.1 * n, col, k, 0.97);
  },
  marble(u, v, o) {
    /* white marble in large slabs: grey clouds, and veins that swell, thin out and break off (the crest of a noise, not its contours);
       every slab is cut from its own place in the block */
    const c = courses(u, v, 3, 1, 0.003, 61, 0.5), at = Math.floor(c.id * 8) / 8;
    const wx = fbm(u, v, 4, 4, 64) - 0.5, cloud = fbm(u + at, v, 3, 4, 62);
    const crest = Math.abs(drawn(u + v + at + 0.3 * wx, v + 0.16 * wx, 1, 5, 4, 65) - 0.5), fine = Math.abs(drawn(u + 2 * v + at - 0.25 * wx, v + 0.14 * wx, 2, 9, 3, 66) - 0.5);
    const swell = smooth(0.42, 0.68, fbm(u + at, v, 5, 3, 67));
    const line = (1 - smooth(0, 0.01 + 0.014 * swell, crest)) * (0.25 + 0.75 * swell), thread = (1 - smooth(0, 0.014, fine)) * smooth(0.5, 0.7, cloud);
    const col = lerp3(lerp3([222, 218, 209], [212, 209, 202], smooth(0.35, 0.8, cloud)), [142, 144, 152], 0.4 * line + 0.2 * thread);
    const joint = smooth(0.3, 1, c.edge);
    set(o, 0.6 + 0.4 * joint - 0.02 * line, lerp3(col, [188, 184, 176], 0.12 * c.id), 0.64 + 0.25 * joint, 0.26 + 0.22 * fbm(u, v, 20, 3, 63));
  },
  travertine(u, v, o) {
    /* travertine slabs worn by feet: laid down in beds, cream and honey, the pores strung along the bed and thick only in some of them */
    const c = courses(u, v, 3, 2, 0.004, 71, 0.5), at = Math.floor(c.id * 16) / 16, bend = v + 0.02 * (fbm(u, v, 3, 3, 74) - 0.5);
    const bed = drawn(u + at, bend + at, 2, 22, 4, 72), thin = drawn(u + at, bend, 5, 90, 2, 75);
    const pore = smooth(0.66, 0.8, drawn(u + at, bend, 26, 120, 2, 73)) * smooth(0.48, 0.68, drawn(u + at, bend + at, 2, 16, 2, 76));
    const worn = fbm(u, v, 3, 4, 77), joint = smooth(0.3, 1, c.edge);
    const col = lerp3(lerp3([206, 191, 162], [176, 156, 122], smooth(0.35, 0.72, bed)), [150, 142, 126], 0.3 * smooth(0.55, 0.8, worn));
    set(o, 0.55 + 0.35 * joint - 0.1 * pore + 0.03 * thin, col, (0.72 + 0.1 * thin + 0.08 * c.id) * (1 - 0.34 * pore) * (0.72 + 0.28 * joint), 0.78 + 0.12 * worn);
  },
  wallpaper(u, v, o) {
    /* silk damask (штоф), one tone on another: an ogival trellis of leafy ribs, and in every cell a palmette about a pomegranate; the
       cells of one column stand half a step below those of the next, so the pattern has no seam. The figure is satin, the ground matte */
    const T = Math.PI * 2, field = Math.cos(u * T) + 1.105 * Math.cos(v * T) - 0.105 * Math.cos(v * 3 * T);
    const near = field > 0 ? 0 : 0.5, wrap = (a: number) => a - Math.round(a);
    const x = Math.abs(wrap(u - near)), y = wrap(v - near), e = 0.004;
    /* how far the rib is, in tiles: the field over its slope (which falls to nothing where two ribs cross) */
    const slope = len(len(Math.sin(u * T), 1.105 * Math.sin(v * T) - 0.315 * Math.sin(v * 3 * T)), 0.2) * T, rib = Math.abs(field) / slope;
    const inside = (d: number) => smooth(e, -e, d);      // d: a distance to an outline, negative within
    const oval = (cx: number, cy: number, rx: number, ry: number, turn: number) => {
      const c = Math.cos(turn), s = Math.sin(turn), px = (x - cx) * c + (y - cy) * s, py = (y - cy) * c - (x - cx) * s;
      return (len(px / rx, py / ry) - 1) * Math.min(rx, ry);
    };
    /* the ribs: a cord between two rows of small leaves */
    const leaf = 0.017 + 0.012 * Math.abs(Math.sin(v * 9 * T));
    let m = inside(rib - leaf) * (1 - inside(Math.abs(rib - 0.0085) - 0.0025));
    /* the palmette: nine lobes fanned from its foot, a vein down each */
    const a = Math.atan2(x, y + 0.15), r = len(x, y + 0.15), lobe = Math.abs(Math.cos(a * 7));
    const reach = 0.36 * (1 - 0.42 * smooth(0.1, 1.9, a)) * (0.84 + 0.16 * Math.sqrt(lobe));
    const fan = inside(r - reach) * smooth(2.03, 1.99, a) * smooth(0.05, 0.05 + 0.05 / Math.max(r, 0.1), lobe);
    const vein = smooth(0.965, 0.995, lobe) * smooth(0.17, 0.2, r) * smooth(reach - 0.02, reach - 0.05, r);
    m = Math.max(m, fan * (1 - 0.9 * vein));
    /* the pomegranate on it: a dark ring, a scaled skin, a crown of three points */
    const fruit = oval(0, 0.005, 0.074, 0.092, 0), seeds = Math.sin((x + y) * T * 21) * Math.sin((x - y) * T * 21);
    m = mix(m, 0, inside(fruit - 0.016)); m = Math.max(m, inside(fruit) * (1 - 0.85 * smooth(0.2, 0.5, seeds) * inside(fruit + 0.016)));
    m = Math.max(m, inside(oval(0, 0.112, 0.012, 0.03, 0)), inside(oval(0.021, 0.104, 0.009, 0.026, -0.5)));
    /* the foot: two leaves turned out, a bud below; a sprig at the head */
    m = Math.max(m, inside(oval(0.088, -0.205, 0.02, 0.066, -1.15)), inside(oval(0, -0.225, 0.02, 0.05, 0)), inside(oval(0.04, -0.262, 0.012, 0.038, 0.55)));
    m = Math.max(m, inside(oval(0, 0.292, 0.016, 0.05, 0)), inside(oval(0.036, 0.262, 0.011, 0.036, -0.7)), inside(oval(0, -0.33, 0.009, 0.05, 0)));
    /* a tendril curled in each shoulder of the cell */
    const cx = x - 0.215, cy = y + 0.175, cr = len(cx, cy), ca = Math.atan2(cy, cx) / T + 0.5;
    m = Math.max(m, inside(Math.abs(cr - 0.018 - 0.03 * ca) - 0.0055) * smooth(0.02, 0.06, ca), inside(cr - 0.012));
    const weave = Math.sin(u * T * 128) * Math.sin(v * T * 128), worn = fbm(u, v, 3, 3, 191);
    set(o, 0.5 + 0.055 * m + 0.012 * weave, lerp3([100, 22, 32], [146, 46, 50], m), 0.95 + 0.05 * weave + 0.08 * (worn - 0.5), mix(0.86, 0.46, m));
  },
  /* 2.22: the wallpapers of a town house of the 1910s (the Ipatiev house, Sokolov 1925, pp. 149—166; photographs Nos. 27—31): each
     drawn quiet, in a light neutral that the scene's tint carries to its colour, so the pattern does not shout */
  'paper-stripe'(u, v, o) {
    /* «полосатые одноцвѣтные»: stripes of one colour, a satin one and a matte one, a hairline between them */
    const x = mod(u * 14, 1), satin = x < 0.5, edge = smooth(0, 0.04, Math.min(x, Math.abs(x - 0.5), 1 - x)), n = fbm(u, v, 6, 3, 251);
    set(o, 0.5 + 0.04 * edge + (satin ? 0.02 : 0), [176, 168, 144], (satin ? 1.03 : 0.95) * (0.97 + 0.03 * edge) + 0.04 * (n - 0.5), satin ? 0.55 : 0.82);
  },
  'paper-emboss'(u, v, o) {
    /* thick paper embossed under silk or leather: a small net of lozenges, a dot in each, in relief and in the gloss, barely in the colour */
    const T = Math.PI * 2, a = mod(u * 8 + v * 8, 1), b = mod(u * 8 - v * 8, 1), net = Math.min(a, 1 - a, b, 1 - b);
    const cx = mod(u * 8, 1) - 0.5, cy = mod(v * 8, 1) - 0.5, dot = smooth(0.13, 0.08, len(cx, cy)), rib = smooth(0.07, 0.02, net);
    const grain = 0.5 + 0.5 * Math.sin(u * T * 96 + 3 * fbm(u, v, 12, 2, 252)), n = fbm(u, v, 5, 3, 253);
    set(o, 0.45 + 0.14 * rib + 0.12 * dot + 0.03 * grain, [176, 168, 144], 0.975 + 0.025 * rib + 0.02 * dot + 0.03 * (n - 0.5), mix(0.78, 0.62, Math.max(rib, dot)));
  },
  'paper-sprig'(u, v, o) {
    /* «свѣтло-серебристыя съ розовато-зеленоватыми цвѣтами» (photograph No. 28): a pale ground with a fine moiré, and small sprigs strewn on a
       half-drop: a rose of three petals, a darker heart, two green leaves */
    const rows = 4, cols = 3, y = v * rows, row = Math.floor(y), x = u * cols + (row % 2) * 0.5, col = Math.floor(x);
    const fx = x - col - 0.5, fy = y - row - 0.5, id = hash(mod(col, cols), mod(row, rows), 254), turn = (id - 0.5) * 1.2;
    const c = Math.cos(turn), sn = Math.sin(turn), px = (fx * c + fy * sn) * 1.3, py = (fy * c - fx * sn) * 1.3;
    const r = len(px, py + 0.04), petals = 0.085 + 0.025 * Math.cos(Math.atan2(py + 0.04, px) * 3), rose = smooth(petals, petals - 0.02, r), heart = smooth(0.035, 0.02, r);
    const leaf = (lx: number, ly: number, a: number) => { const q = Math.cos(a), w = Math.sin(a), ex = (px - lx) * q + (py - ly) * w, ey = (py - ly) * q - (px - lx) * w; return smooth(1, 0.8, len(ex / 0.075, ey / 0.03)); };
    const green = Math.max(leaf(-0.09, -0.1, 0.7), leaf(0.08, -0.12, -0.6), smooth(0.012, 0.004, Math.abs(px + 0.4 * (py + 0.06))) * smooth(-0.2, -0.17, py) * smooth(-0.02, -0.05, py));
    const moire = 0.5 + 0.5 * Math.sin(v * Math.PI * 2 * 70 + 2 * fbm(u, v, 4, 2, 255));
    let col3: [number, number, number] = lerp3([214, 212, 202], [222, 220, 212], moire);
    col3 = lerp3(col3, [150, 168, 128], 0.75 * green); col3 = lerp3(col3, [206, 150, 150], 0.8 * rose); col3 = lerp3(col3, [168, 104, 108], 0.7 * heart);
    set(o, 0.5 + 0.03 * Math.max(rose, green) + 0.01 * moire, col3, 1, mix(0.8, 0.7, moire));
  },
  'paper-vase'(u, v, o) {
    /* «тиснеными… съ рисункомъ, изображающимъ вазу» (photograph No. 30): an urn on a foot, its two handles and a spray over its mouth, on
       a half-drop, embossed and a shade darker than the ground */
    const rows = 2, cols = 2, y = v * rows, row = Math.floor(y), x = u * cols + (row % 2) * 0.5, col = Math.floor(x);
    const fx = Math.abs(x - col - 0.5), fy = y - row - 0.5;
    const body = smooth(0.01, -0.01, len(fx / 0.13, (fy + 0.02) / 0.15) - 1), neck = (fy > 0.1 && fy < 0.2 ? 1 : 0) * smooth(0.06, 0.05, fx);
    const foot = (fy < -0.16 && fy > -0.26 ? 1 : 0) * smooth(0.04 + 0.4 * Math.max(0, -0.21 - fy), 0.03 + 0.4 * Math.max(0, -0.21 - fy), fx);
    const handle = smooth(0.016, 0.006, Math.abs(len(fx - 0.15, fy - 0.05) - 0.045)) * (fx > 0.13 ? 1 : 0);
    const spray = smooth(0.02, 0.008, Math.abs(len(fx - 0.06, fy - 0.3) - 0.07)) * (fy > 0.24 ? 1 : 0), dot = smooth(0.03, 0.02, len(fx, fy - 0.38));
    const m = Math.max(body, neck, foot, handle, spray, dot), n = fbm(u, v, 6, 3, 256), weave = Math.sin(u * Math.PI * 2 * 90) * Math.sin(v * Math.PI * 2 * 90);
    set(o, 0.45 + 0.18 * m + 0.01 * weave, lerp3([156, 138, 108], [140, 122, 94], m), 1 + 0.04 * (n - 0.5) + 0.02 * weave, mix(0.82, 0.66, m));
  },
  parquet(u, v, o) {
    /* squares of six oak staves, each square turned a quarter to its neighbours (набор «в шашку») */
    const n = 2, sx = Math.floor(u * n), sy = Math.floor(v * n);
    const fx = u * n - sx, fy = v * n - sy, turn = (sx + sy) % 2;
    const along = turn ? fy : fx, across = turn ? fx : fy;
    const stave = Math.floor(across * 6), fa = across * 6 - stave;
    const id = hash(sx * 7 + stave, sy, 81);
    const gap = Math.min(fa, 1 - fa, Math.min(fx, 1 - fx) * 6, Math.min(fy, 1 - fy) * 6);
    const g = fbm(turn ? v * 0.4 + id : u * 0.4 + id, turn ? u * 9 : v * 9, 6, 4, 82);
    const grain = 0.5 + 0.5 * Math.sin((along * 3 + g * 4 + id * 7) * Math.PI * 2);
    const wear = fbm(u, v, 3, 3, 83);
    const col = lerp3(lerp3([150, 102, 58], [176, 124, 72], id), [110, 72, 40], 0.3 * grain);
    const line = smooth(0.0, 0.04, gap);
    set(o, 0.4 + 0.5 * line + 0.05 * grain, col, (0.85 + 0.2 * wear) * (0.45 + 0.55 * line), mix(0.42, 0.72, wear));
  },
  oak(u, v, o) {
    /* carved oak panelling: stiles and rails round a raised and fielded panel, the grain running up */
    const fx = mod(u * 2, 1), fy = v;
    const frame = 0.12 * 2, bevel = 0.07;
    const d = Math.min(fx, 1 - fx, (fy) * 0.5, (1 - fy) * 0.5);
    const panel = smooth(frame, frame + bevel, d), raised = smooth(frame + bevel, frame + bevel + 0.02, d);
    const groove = 1 - smooth(0, 0.015, Math.abs(d - frame));
    const g = fbm(u * 6, v * 0.5, 4, 4, 91), grain = 0.5 + 0.5 * Math.sin((u * 18 + g * 5) * Math.PI * 2);
    const col = lerp3([104, 70, 42], [78, 50, 30], 0.45 * grain);
    const h = 0.55 + 0.25 * (1 - panel) + 0.2 * raised - 0.35 * groove;
    set(o, h, col, (0.9 + 0.15 * g) * (1 - 0.4 * groove), 0.55 + 0.15 * g);
  },
  timber(u, v, o) {
    const row = Math.floor(v * 6), fy = v * 6 - row, id = hash(row, 0, 101);
    const g = fbm(u * 0.5 + id, v * 6, 8, 4, 102), grain = 0.5 + 0.5 * Math.sin((v * 40 + g * 6) * Math.PI);
    const seam = smooth(0, 0.06, Math.min(fy, 1 - fy));
    const col = lerp3([116, 80, 50], [92, 62, 38], 0.5 * grain + 0.3 * id);
    set(o, 0.3 + 0.6 * seam + 0.06 * grain, col, (0.85 + 0.2 * g) * (0.5 + 0.5 * seam), 0.8);
  },
  board(u, v, o) {
    const row = Math.floor(v * 10), fy = v * 10 - row, off = hash(row, 1, 111);
    const x = mod(u + off, 1), cut = Math.min(x, 1 - x) * 10, id = hash(row, Math.floor(u + off), 112);
    const g = fbm(u * 0.5 + id, v * 10, 8, 4, 113), grain = 0.5 + 0.5 * Math.sin((v * 60 + g * 5) * Math.PI);
    const seam = smooth(0, 0.06, Math.min(fy, 1 - fy, cut));
    const col = lerp3([148, 114, 78], [120, 90, 60], 0.4 * grain + 0.4 * id);
    set(o, 0.35 + 0.55 * seam + 0.05 * grain, col, (0.86 + 0.18 * fbm(u, v, 5, 3, 114)) * (0.5 + 0.5 * seam), 0.74);
  },
  fresco(u, v, o) {
    /* a whitewashed wall with a painted frieze at eye height and a dark dado; palmettes and rosettes in blue, red, black, white */
    const y = v * 3, base = fbm(u, v, 5, 4, 121);
    const ivory: [number, number, number] = [226, 214, 190], red: [number, number, number] = [150, 52, 38],
      blue: [number, number, number] = [44, 74, 120], black: [number, number, number] = [36, 30, 28];
    let col = ivory;
    if (y < 0.9) col = lerp3(red, [120, 40, 30], base);
    else if (y < 0.94 || (y > 1.46 && y < 1.5)) col = black;
    else if (y < 1.46) {
      const fy = (y - 0.94) / 0.52, cx = mod(u * 8, 1) - 0.5;
      const leaf = Math.abs(cx) < 0.42 * Math.sin(Math.PI * clamp(fy * 1.1)) && Math.abs(Math.sin(Math.atan2(fy - 0.15, cx) * 7)) > 0.25;
      const ring = Math.abs(Math.hypot(cx, fy - 0.5) - 0.3) < 0.04;
      col = ring ? ivory : leaf ? (Math.floor(u * 8) % 2 ? red : ivory) : blue;
    } else if (y < 1.6) col = mod(u * 24 + (y - 1.5) * 10, 1) < 0.5 ? red : ivory;
    const flake = smooth(0.7, 0.78, fbm(u, v, 9, 4, 122));
    col = lerp3(col, [196, 178, 150], 0.8 * flake);
    set(o, 0.55 + 0.2 * base - 0.2 * flake, col, 0.85 + 0.2 * base, 0.88);
  },
  cobble(u, v, o) {
    /* field stones set in sand: each rounded off, lower at its rim, of its own grey; some split, showing a paler face */
    const wu = u + 0.012 * (fbm(u, v, 14, 2, 133) - 0.5), wv = v + 0.012 * (fbm(u, v, 14, 2, 134) - 0.5);
    const [f1, f2, id] = worley(wu, wv, 9, 131), q = f1 / Math.max(1e-6, f2), n = fbm(u, v, 30, 3, 132), grit = fbm(u, v, 90, 2, 135);
    const stone = 1 - smooth(0.74, 0.9, q), dome = Math.sqrt(Math.max(0, 1 - Math.min(1, q / 0.9) ** 3));
    const tone = (id * 5.7) % 1, face = lerp3(lerp3([104, 102, 98], [134, 126, 114], id), [122, 104, 94], tone > 0.78 ? 0.7 : 0);
    const col = lerp3([92, 82, 66], face, stone);
    set(o, 0.15 + 0.46 * dome * stone + 0.05 * n + 0.05 * (1 - stone) * grit, col, (0.78 + 0.3 * n) * (0.66 + 0.34 * dome * stone + 0.2 * (1 - stone) * grit), mix(0.97, 0.74, stone * dome));
  },
  earth(u, v, o) {
    /* trodden earth: beaten smooth and pale where feet go, darker and crumbled between; a stone here and there, half sunk, no two of
       one size. Sparse, or from eye height the tile reads as a sheet of dots */
    const n = fbm(u, v, 5, 5, 141), beaten = smooth(0.4, 0.66, fbm(u, v, 3, 4, 143)), crumb = fbm(u, v, 70, 3, 144);
    const [p1, , id] = worley(u + 0.012 * (crumb - 0.5), v + 0.012 * (n - 0.5), 17, 142);
    const size = 0.05 + 0.15 * ((id * 7.31) % 1) ** 2, stone = id > 0.8 ? 1 - smooth(size * 0.55, size, p1) : 0;
    const base = lerp3(lerp3([88, 73, 56], [110, 92, 70], n), [126, 108, 84], 0.65 * beaten);
    const col = lerp3(base, lerp3([108, 100, 88], [130, 122, 108], (id * 13.7) % 1), 0.7 * stone);
    set(o, 0.4 + 0.22 * n + 0.07 * crumb * (1 - 0.6 * beaten) + 0.05 * stone, col, 0.84 + 0.12 * n + 0.14 * crumb * (1 - 0.5 * beaten), 0.98);
  },
  grass(u, v, o) {
    /* the dry patches are small and soft within a tile: the broad ones are laid in world space by the shader (fabric.ts GROUND_MAP),
       so the tile's own repeat never draws a pattern across a meadow seen from the air */
    const n = fbm(u, v, 5, 5, 151), blade = fbm(u, v, 120, 2, 152), dry = 0.3 * smooth(0.55, 0.9, fbm(u, v, 7, 3, 153));
    const col = lerp3(lerp3([62, 84, 40], [92, 110, 52], n), [148, 132, 82], dry);
    /* the blades kept low in contrast: from flight F a strong fine pattern beats against the tile's repeat (moiré) */
    set(o, 0.4 + 0.25 * n + 0.14 * blade, col, 0.88 + 0.18 * blade, 0.95);
  },
  snow(u, v, o) {
    const n = fbm(u, v, 4, 5, 161), drift = fbm(u, v, 18, 3, 162), sparkle = hash(Math.floor(u * 512), Math.floor(v * 512), 163) > 0.995 ? 1 : 0;
    set(o, 0.5 + 0.35 * n + 0.08 * drift, [238, 242, 246], 0.94 + 0.06 * n + 0.08 * sparkle, 0.88 - 0.4 * sparkle);
  },
  roof(u, v, o) {
    /* iron sheet on standing seams, painted and weathered */
    const x = mod(u * 3, 1), seam = 1 - smooth(0.0, 0.03, Math.min(x, 1 - x));
    const cross = 1 - smooth(0.0, 0.01, Math.abs(mod(v * 2, 1) - 0.5));
    /* the rust in many small soft stains and thin runs down the slope, never one big blotch: one blotch to a 1.8 m tile stood in rows
       over the whole roof (D-41). The roof's colour as a whole stays as it was */
    const stain = smooth(0.55, 0.8, fbm(u, v, 16, 3, 171)), run = smooth(0.6, 0.9, drawn(u, v, 48, 2, 2, 173));
    const rust = 0.5 * stain + 0.18 * run;
    const col = lerp3([78, 92, 86], [120, 74, 48], rust);
    set(o, 0.45 + 0.45 * seam + 0.06 * cross, col, 0.9 + 0.12 * fbm(u, v, 30, 2, 172), mix(0.55, 0.85, rust));
  },
  tile(u, v, o) {
    /* terracotta tiles, each course over the one below */
    const row = Math.floor(v * 8), fy = v * 8 - row, x = u * 6 + (row % 2) * 0.5, col0 = Math.floor(x), fx = x - col0;
    const id = hash(mod(col0, 6), row, 181), round = Math.sin(Math.PI * fx);
    const h = 0.25 + 0.5 * fy + 0.25 * round;
    const shade = 0.75 + 0.25 * smooth(0, 0.2, fy);
    const col = lerp3([170, 84, 52], [140, 70, 46], id);
    set(o, h, col, shade * (0.9 + 0.15 * fbm(u, v, 20, 3, 182)), 0.8);
  },
  copper(u, v, o) { metal(u, v, o, [176, 104, 62], [72, 120, 98], 0.32, 191); },
  /* old bronze and copper sheet out of doors: dark, with verdigris run down in soft streaks from the folds, not in islands — the islands
     read as a camouflage over a big chariot (A-23) */
  bronze(u, v, o) {
    const skin = fbm(u, v, 3, 4, 202), run = fbm(u * 5, v, 3, 3, 203), fine = fbm(u, v, 48, 2, 204), [f1] = worley(u, v, 9, 201);
    const p = 0.55 * smooth(0.42, 0.9, 0.62 * run + 0.38 * skin);
    set(o, 0.5 + 0.04 * f1 * f1 + 0.02 * fine, lerp3([150, 116, 72], [86, 118, 98], p), 0.88 + 0.1 * fine, mix(0.4 + 0.1 * skin, 0.8, p));
  },
  iron(u, v, o) { metal(u, v, o, [64, 62, 60], [110, 66, 44], 0.5, 211); },
  gilt(u, v, o) { metal(u, v, o, [212, 170, 80], [150, 112, 50], 0.25, 221); },
  paper(u, v, o) {
    /* a page in an iron-gall hand: lines of strokes, a margin, foxing */
    const fibre = fbm(u * 3, v, 60, 2, 231), fox = smooth(0.66, 0.82, fbm(u, v, 5, 4, 232));
    const line = Math.floor(v * 26), fy = v * 26 - line, inLine = fy > 0.35 && fy < 0.75 && u > 0.1 && u < 0.92;
    const word = fbm(u * 8, line * 0.37, 7, 2, 233) > 0.42;
    const stroke = inLine && word && Math.abs(Math.sin(u * 900 + fy * 6 + line)) > 0.55 && hash(Math.floor(u * 260), line, 234) > 0.2;
    const col = stroke ? [52, 40, 30] as [number, number, number] : lerp3([236, 224, 196], [196, 160, 112], 0.5 * fox);
    set(o, 0.5 + 0.05 * fibre, col, 0.94 + 0.08 * fibre, 0.9);
  },
  cloth(u, v, o) {
    const warp = 0.5 + 0.5 * Math.sin(u * 2 * Math.PI * 64), weft = 0.5 + 0.5 * Math.sin(v * 2 * Math.PI * 64);
    const over = (Math.floor(u * 64) + Math.floor(v * 64)) % 2 ? warp : weft;
    const n = fbm(u, v, 8, 3, 241);
    set(o, 0.4 + 0.4 * over, [96, 64, 54], 0.8 + 0.2 * over + 0.1 * n, 0.97);
  },
  log(u, v, o) {
    /* the wall of a log house (сруб): six round courses a tile (a log 26 cm through, architecture.ts LOG), hewn, silvered by the
       weather, split along the grain; dark moss caulk (мох, пакля) in the joints; a knot here and there */
    const y = v * 6, row = Math.floor(y), fy = y - row, id = hash(mod(row, 6), 0, 251);
    const round = Math.sqrt(Math.max(0, 1 - (2 * fy - 1) * (2 * fy - 1)));
    const caulk = 1 - smooth(0, 0.08, Math.min(fy, 1 - fy));
    const n = fbm(u, v, 6, 4, 252);
    const streak = 0.5 + 0.5 * Math.sin((fy * 9 + 2.5 * n + id * 7) * Math.PI);
    const crack = (1 - smooth(0, 0.03, Math.abs(fy - 0.3 - 0.35 * id + 0.12 * (n - 0.5)))) * smooth(0.5, 0.62, fbm(u, v, 4, 2, 253));
    const [k1] = worley(u, v, 7, 254), knot = (1 - smooth(0.03, 0.07, k1)) * (id > 0.4 ? 1 : 0);
    const grey = smooth(0.4, 0.7, fbm(u, v, 3, 3, 255));
    const wood = lerp3(lerp3([126, 96, 64], [104, 80, 56], id), [136, 128, 116], 0.6 * grey);
    const col = lerp3(lerp3(wood, [70, 54, 38], 0.6 * knot + 0.25 * streak * round), [48, 42, 32], Math.max(caulk, 0.85 * crack));
    set(o, 0.12 + 0.75 * round + 0.04 * streak - 0.25 * crack - 0.1 * knot, col, (0.55 + 0.45 * round) * (0.9 + 0.15 * n), 0.86 + 0.1 * caulk);
  },
  shingle(u, v, o) {
    /* split boards (тёс), seven courses a tile, each course over the butts of the one below; the grain down the slope, grey with
       weather, moss in the shade */
    const y = v * 7, row = Math.floor(y), fy = y - row;
    const x = u * 6 + hash(mod(row, 7), 1, 261) * 0.7 + (row % 2) * 0.5, col0 = Math.floor(x), fx = x - col0;
    const id = hash(mod(col0, 6), mod(row, 7), 262), n = fbm(u, v, 5, 3, 263);
    const gap = smooth(0, 0.05, Math.min(fx, 1 - fx)), butt = smooth(0, 0.12, fy);
    const grain = 0.5 + 0.5 * Math.sin((fx * 11 + 3 * fbm(u, v, 9, 2, 264) + id * 5) * Math.PI);
    const moss = smooth(0.62, 0.8, fbm(u, v, 4, 4, 265)) * (1 - fy);
    const wood = lerp3(lerp3([132, 122, 106], [108, 96, 80], id), [94, 82, 66], 0.35 * grain);
    const col = lerp3(lerp3(wood, [84, 98, 58], 0.7 * moss), [40, 36, 30], 1 - gap * butt);
    set(o, 0.2 + 0.6 * (1 - fy) * butt + 0.06 * grain, col, (0.86 + 0.18 * n) * (0.55 + 0.45 * butt), 0.84 + 0.1 * moss);
  },
  thatch(u, v, o) {
    /* straw laid in bundles, five courses a tile, the strands running down the slope; the sun has greyed the outer straw */
    const y = v * 5, row = Math.floor(y), fy = y - row, n = fbm(u, v, 6, 3, 271);
    const s1 = 0.5 + 0.5 * Math.sin((u * 160 + 1.5 * fbm(u, v, 10, 2, 272)) * Math.PI * 2);
    const strand = hash(Math.floor(u * 320), mod(row, 5), 273);
    const edge = smooth(0, 0.18, fy);
    const grey = smooth(0.45, 0.75, fbm(u, v, 3, 3, 274));
    const straw = lerp3(lerp3([182, 154, 98], [150, 124, 76], strand), [128, 118, 98], 0.7 * grey);
    const col = lerp3(straw, [60, 50, 34], 0.55 * (1 - edge) + 0.25 * (1 - s1));
    set(o, 0.25 + 0.45 * (1 - fy) * edge + 0.18 * s1 + 0.08 * strand, col, 0.85 + 0.2 * n, 1);
  },
  limestone(u, v, o) {
    /* white limestone ashlar (белый камень): large blocks in courses, thin joints, soft pits and the grey of weather */
    const c = courses(u, v, 4, 2, 0.005, 281, 0.43);
    const joint = smooth(0.3, 1.1, c.edge), n = fbm(u, v, 6, 4, 282);
    const [p1] = worley(u, v, 34, 283), pit = 1 - smooth(0.03, 0.12, p1);
    const grey = smooth(0.5, 0.78, fbm(u, v, 3, 3, 284));
    const col = lerp3(lerp3([232, 224, 206], [218, 208, 186], c.id), [176, 172, 160], 0.45 * grey);
    set(o, 0.4 + 0.45 * joint + 0.12 * n - 0.22 * pit, col, (0.88 + 0.14 * n) * (1 - 0.25 * pit) * (0.72 + 0.28 * joint), 0.88);
  },
  books(u, v, o) {
    /* 2.17: the backs of books on their shelves — four shelves a tile (35 cm apart), forty-four books a shelf of their own width,
       height and binding (calf, morocco, cloth: browns, reds, a green, a dark blue, vellum), gilt bands at a spine's head and foot
       and a darker title label, each spine rounded; the shelf's front edge under them and the dark of the case over the shorter
       ones. v = 0 is the foot (fabric.ts boxUv: walls read v upward). */
    const y = v * 4, row = Math.floor(y), fy = y - row, r = mod(row, 4);
    const U = u * 44, k0 = Math.floor(U), edge = (k: number) => k + 0.36 * (hash(mod(k, 44), r, 301) - 0.5);
    const k = U < edge(k0) ? k0 - 1 : U >= edge(k0 + 1) ? k0 + 1 : k0, b0 = edge(k), fx = (U - b0) / (edge(k + 1) - b0);
    const id = hash(mod(k, 44), r, 302), top = 0.6 + 0.32 * hash(mod(k, 44), r, 303), shelf = 0.075;
    const n = fbm(u, v, 12, 2, 304);
    if (fy < shelf) {
      /* the shelf's front: oak, its upper edge catching the light */
      const lip = smooth(shelf - 0.02, shelf, fy);
      set(o, 0.55 + 0.1 * lip, lerp3([104, 72, 44], [150, 112, 72], lip), 0.9 + 0.15 * n, 0.7);
      return;
    }
    const gap = fx < 0.05 || fx > 0.95;
    if (fy > top || gap) {
      /* the case's dark back over a short book, the slit between two */
      set(o, 0.08, [34, 26, 20], 0.8 + 0.2 * n, 0.95);
      return;
    }
    const BIND: [number, number, number][] = [[98, 34, 28], [122, 76, 44], [78, 54, 34], [46, 66, 50], [38, 46, 70], [150, 118, 76], [88, 30, 42], [62, 42, 30]];
    let col = BIND[Math.floor(id * BIND.length) % BIND.length]!;
    col = lerp3(col, [20, 14, 10], 0.25 * hash(mod(k, 44), r, 305));
    const h0 = (fy - shelf) / (top - shelf);                  /* 0 at the foot of the spine, 1 at its head */
    const label = h0 > 0.66 && h0 < 0.8 && id > 0.3;
    if (label) col = lerp3(col, [24, 16, 12], 0.45);
    const gilt = [0.06, 0.1, 0.9, 0.94].some((g) => Math.abs(h0 - g) < 0.012) || (label && (Math.abs(h0 - 0.66) < 0.008 || Math.abs(h0 - 0.8) < 0.008));
    if (gilt) col = [196, 158, 80];
    const round = Math.sin(Math.PI * fx);
    set(o, 0.3 + 0.35 * round + (gilt ? 0.05 : 0), col, (0.75 + 0.35 * round) * (0.92 + 0.12 * n), gilt ? 0.45 : 0.72);
  },
  sand(u, v, o) {
    /* river sand: wind ripples, fine grains, a broken shell now and then */
    const n = fbm(u, v, 3, 3, 291), ph = v * 14 + 1.8 * n;
    const ripple = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + 0.6 * Math.sin(ph * Math.PI * 2));
    const g = hash(Math.floor(u * 1024), Math.floor(v * 1024), 292);
    const [s1, , sid] = worley(u, v, 26, 293), shell = sid > 0.86 ? 1 - smooth(0.04, 0.07, s1) : 0;
    const damp = smooth(0.55, 0.8, fbm(u, v, 4, 3, 294));
    const col = lerp3(lerp3(lerp3([212, 192, 150], [186, 164, 122], damp), [168, 146, 108], 0.25 * (1 - ripple)), [236, 226, 214], shell);
    set(o, 0.35 + 0.35 * ripple + 0.05 * g + 0.15 * shell, col, 0.9 + 0.12 * g, 0.97 - 0.2 * shell);
  },
};

function metal(u: number, v: number, o: Px, bright: [number, number, number], patina: [number, number, number], rough: number, seed: number) {
  /* metal worked by hand: the faint facets of the hammer, a skin of wear, rust or verdigris spreading softly from a few places */
  const [f1] = worley(u, v, 11, seed), facet = f1 * f1, skin = fbm(u, v, 6, 5, seed + 1), fine = fbm(u, v, 60, 2, seed + 2);
  const p = smooth(0.56, 0.84, 0.8 * skin + 0.2 * fine);
  const col = lerp3(bright, patina, 0.7 * p);
  set(o, 0.5 + 0.06 * facet + 0.03 * p * fine, col, 0.9 + 0.08 * fine, mix(rough + 0.12 * skin, 0.9, p));
}

/** Paint a material at `size` × `size` pixels (a power of two). Null for a material without its own surface (glass, water, ice). */
export function paintSurface(kind: Material, size: number): Surface | null {
  const paint = PAINTERS[kind];
  if (!paint) return null;
  const n = size * size, height = new Float32Array(n), albedo = new Uint8Array(n * 4), normal = new Uint8Array(n * 4);
  const px: Px = { h: 0, r: 0, g: 0, b: 0, rough: 1 };
  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      paint((x + 0.5) / size, v, px);
      const i = y * size + x;
      height[i] = px.h;
      /* the painters work in display colour; the texture is read as sRGB */
      albedo[i * 4] = clamp(px.r) * 255; albedo[i * 4 + 1] = clamp(px.g) * 255; albedo[i * 4 + 2] = clamp(px.b) * 255;
      albedo[i * 4 + 3] = clamp(px.rough) * 255;
    }
  }
  /* the normal from the height by a Sobel filter, wrapping at the edges (the tile repeats) */
  const k = size / 256 * 2.2, m = size - 1;
  for (let y = 0; y < size; y++) {
    const up = ((y + m) & m) * size, row = y * size, dn = ((y + 1) & m) * size;
    for (let x = 0; x < size; x++) {
      const l = (x + m) & m, r = (x + 1) & m;
      const gx = height[up + r]! + 2 * height[row + r]! + height[dn + r]! - height[up + l]! - 2 * height[row + l]! - height[dn + l]!;
      const gy = height[dn + l]! + 2 * height[dn + x]! + height[dn + r]! - height[up + l]! - 2 * height[up + x]! - height[up + r]!;
      const nx = -gx * k, ny = -gy * k, inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const i = (row + x) * 4;
      normal[i] = (nx * inv * 0.5 + 0.5) * 255; normal[i + 1] = (ny * inv * 0.5 + 0.5) * 255; normal[i + 2] = (inv * 0.5 + 0.5) * 255; normal[i + 3] = 255;
    }
  }
  return { kind, size, albedo, normal };
}
