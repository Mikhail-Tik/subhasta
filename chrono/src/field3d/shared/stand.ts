/* field3d/shared/stand.ts — BOARD L-106: no two trees of a wood alike, and none of them set out by a rule.
   The fields had one shape a kind, turned about and stretched, on a grid of six metres and a half: posts in a yard. Here each tree of the
   list has, by its own number, its lean, the bow and the crook of its trunk, how stout it is, how its crown is fuller on one side, how its
   boughs are set round the trunk; and a cell of the ground has its trees as seed and light would leave them: some close together, mostly of
   one kind, gaps between, young ones and bushes under the canopy. A function of the tree's number and of the cell's alone: the wood is the
   same at every coming. The page (the soldiers who go round the trunks, shared/woods.ts) and the shaders of the trees in the round and of
   the flat ones (field3d/{neartrees,trees}.ts) reckon by one rule. All of it «реконструкция»: no forest survey of 1812 is used. */

/** by the kinds of the list (spruce, pine, birch, aspen, oak, bush): how far the top may stand off its foot, how far the trunk bows between
 *  them and how much it crooks, shares of the height; how much fuller one side of the crown may be */
const LEAN = [0.03, 0.075, 0.11, 0.06, 0.05, 0.12], BOW = [0.01, 0.034, 0.05, 0.024, 0.03, 0], CROOK = [0.002, 0.007, 0.009, 0.005, 0.01, 0], SIDED = [0.14, 0.34, 0.3, 0.26, 0.32, 0.3];
/** a trunk's half-breadth at a man's height for a metre of the tree's height, by the shapes of field3d/neartrees.ts (spruce, pine, birch, lime,
 *  oak, bush, apple, willow; a birch and a willow lean); a bush has none: a man pushes through it. Kept true by tests/woods.test.ts. */
export const GIRTH: readonly number[] = [0.0145, 0.0175, 0.0195, 0.0225, 0.0285, 0, 0.034, 0.05];
/* those shapes stood alone in a yard: in a wood a trunk is thinner, by the kinds of the list */
const SLIM = [0.84, 0.86, 0.66, 0.56, 0.92, 1];
/** a trunk's stoutness against its height, and a crown's breadth, the least and the most */
export const STOUT = [0.52, 1.24] as const, BROAD = [0.78, 1.26] as const;
/** a young tree under the canopy is listed with its height below nought; how high they stand, m; they are drawn whole to the first distance
 *  from the eye, and none are past the second; the cells listed reach farther than the eye can go before the next listing */
export const LOW = { tall: 6.5, whole: 100, gone: 134, cells: 236 } as const;
const TAU = Math.PI * 2, fr = (v: number): number => v - Math.floor(v);

export interface Own { leanX: number; leanZ: number; bowX: number; bowZ: number; crook: number; phase: number; stout: number; broad: number }
/** what one tree is like, by its kind and its own number (the list's fourth: kind + number) */
export function ownOf(kindSeed: number): Own {
  const kind = Math.min(5, Math.floor(kindSeed)), s = fr(kindSeed), a = fr(s * 97.3) * TAU, u = fr(s * 41.9), b = a + (fr(s * 59.1) - 0.5) * 4, v = fr(s * 23.3);
  /* most stand nearly straight, one in a few leans */
  const lean = LEAN[kind]! * u * u, bow = BOW[kind]! * v;
  return { leanX: Math.cos(a) * lean, leanZ: Math.sin(a) * lean, bowX: Math.cos(b) * bow, bowZ: Math.sin(b) * bow, crook: CROOK[kind]! * fr(s * 67.7), phase: s * TAU,
    stout: (STOUT[0] + (STOUT[1] - STOUT[0]) * fr(s * 13.7)) * SLIM[kind]!, broad: (BROAD[0] + (BROAD[1] - BROAD[0]) * fr(s * 31.1)) * (kind === 3 ? 0.72 : 1) };
}
/** how far the trunk stands off its foot at a share `y` of the height, in heights */
export function offAt(o: Own, y: number): [number, number] {
  const bow = 6.75 * y * y * (1 - y), c = o.crook * Math.min(1, y * 5);
  return [o.leanX * y + o.bowX * bow + c * Math.sin(y * 11 + o.phase), o.leanZ * y + o.bowZ * bow + c * Math.sin(y * 8 + o.phase * 1.7)];
}

const f = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const pick = (t: readonly number[]): string => t.slice(0, 5).reduceRight((rest, v, i) => `kind < ${i}.5 ? ${f(v)} : ${rest}`, f(t[5]!));
/** the same for the shaders: `leanOf` alone for the flat tree, which is sheared */
export const LEAN_GLSL = /* glsl */ `
vec2 leanOf(float kind, float s) { float a = fract(s * 97.3) * 6.2831853, u = fract(s * 41.9); return vec2(cos(a), sin(a)) * (${pick(LEAN)}) * u * u; }
float stoutOf(float kind, float s) { return (${f(STOUT[0])} + ${f(Number((STOUT[1] - STOUT[0]).toFixed(4)))} * fract(s * 13.7)) * (${pick(SLIM)}); }
float girthOf(float kind, float H) { return kind < 4.5 ? (kind > 3.5 && H < 9.0 ? ${f(GIRTH[6]!)} : ${pick(GIRTH.slice(0, 5).concat(0))}) : H > 5.3 ? ${f(GIRTH[7]!)} : 0.0; }
float broadOf(float s) { return ${f(BROAD[0])} + ${f(Number((BROAD[1] - BROAD[0]).toFixed(4)))} * fract(s * 31.1); }
/* a young tree under the canopy is there round the eye alone, m */
float lowStands(float d) { return 1.0 - smoothstep(${f(LOW.whole)}, ${f(LOW.gone)}, d); }
`;
export const STAND_GLSL = /* glsl */ `${LEAN_GLSL}
vec2 trunkOff(float kind, float s, float y) {
  float b = fract(s * 97.3) * 6.2831853 + (fract(s * 59.1) - 0.5) * 4.0, bow = (${pick(BOW)}) * fract(s * 23.3) * 6.75 * y * y * (1.0 - y);
  float c = (${pick(CROOK)}) * fract(s * 67.7) * min(1.0, y * 5.0), ph = s * 6.2831853;
  return leanOf(kind, s) * y + vec2(cos(b), sin(b)) * bow + c * vec2(sin(y * 11.0 + ph), sin(y * 8.0 + ph * 1.7));
}
/* one tree's own shape out of its kind's: p in heights, r0 the trunk's half-breadth in heights; the trunk is made stouter or thinner by
   itself, spread at the foot, the crown broader or narrower, fuller to one side, its boughs set round the trunk in their own turns */
vec3 ownShape(vec3 p, float kind, float s, float r0, float H) {
  float r = length(p.xz), stout = stoutOf(kind, s), out_ = smoothstep(r0 * 1.1, r0 * 2.6 + 0.012, r);
  float th = atan(p.z, p.x), to = fract(s * 17.9) * 6.2831853, y = max(p.y, 0.0);
  float broad = broadOf(s) * (kind > 2.5 && kind < 3.5 ? 0.72 : 1.0) * (1.0 + (${pick(SIDED)}) * fract(s * 37.7) * cos(th - to));
  /* a birch's and an aspen's crown draws in to a leader; an oak's stays round */
  broad *= 1.0 - (kind < 1.5 ? 0.0 : kind < 3.5 ? 0.62 : 0.2) * smoothstep(0.72, 1.0, y);
  float foot = 1.0 + (0.34 + 0.16 * cos(th * 3.0 + s * 40.0) + 0.1 * cos(th * 5.0 + s * 90.0)) * exp(-max(p.y, 0.0) * H * 2.6);
  p.xz *= mix(stout * foot, broad, out_);
  /* the whorls higher or lower than its neighbours' */
  p.y = p.y > 0.0 ? pow(p.y, 0.9 + 0.22 * fract(s * 47.1)) : p.y;
  if (fract(s * 77.7) > 0.5) p.x = -p.x;
  float a = fract(s * 71.3) * 6.2831853 + (fract(s * 53.9) - 0.5) * 2.2 * y, c = cos(a), n = sin(a);
  p.xz = mat2(c, n, -n, c) * p.xz;
  return p;
}
vec3 ownTurn(vec3 q, float s, float y) {
  if (fract(s * 77.7) > 0.5) q.x = -q.x;
  float a = fract(s * 71.3) * 6.2831853 + (fract(s * 53.9) - 0.5) * 2.2 * max(y, 0.0), c = cos(a), n = sin(a);
  q.xz = mat2(c, n, -n, c) * q.xz; return q;
}
`;

/** a number of its own, 0–1, for two whole ones (whole numbers alone: a wood of thousands is set out in a frame) */
const lot2 = (a: number, b: number): number => {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b + 0x7f4a7c15) | 0, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
/** two trunks of a cell stand no closer, m; so many of a hundred sprang up beside another; a patch of one kind is so broad, m; so much of the
 *  cell to either side of its middle the trees take (the edge of the ploughland is reckoned by it) */
const APART = 0.95, BESIDE = 0.24, PATCH = 34, IN = 0.46;
/** the patches of ground that can lie under a cell, each its middle and its lot, three numbers a patch */
const patches: number[] = [];
function patchesAt(cx: number, cz: number, dx: number, dz: number): void {
  patches.length = 0;
  const i0 = Math.floor((cx - dx / 2) / PATCH) - 1, i1 = Math.floor((cx + dx / 2) / PATCH) + 1, j0 = Math.floor((cz - dz / 2) / PATCH) - 1, j1 = Math.floor((cz + dz / 2) / PATCH) + 1;
  for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) patches.push((a + lot2(a, b * 4 + 1)) * PATCH, (b + lot2(a, b * 4 + 2)) * PATCH, lot2(a, b * 4 + 3));
}
/** the lot the kind is drawn by, 0–1: most trees of a patch of ground have the patch's own, so a wood is spruce here and birch there, and
 *  the shares of the whole stay what they are */
function lotAt(x: number, z: number): number {
  let best = Infinity, lot = 0;
  for (let i = 0; i < patches.length; i += 3) { const u = patches[i]! - x, v = patches[i + 1]! - z, d = u * u + v * v; if (d < best) { best = d; lot = patches[i + 2]!; } }
  return lot;
}
export interface Place { x: number; z: number; lot: number }
/** The places of a cell's `n` trees: by its own number `k`, within its `dx` by `dz` metres round (cx, cz); `out` is filled again, and may be longer. */
export function standOf(k: number, n: number, cx: number, cz: number, dx: number, dz: number, out: Place[] = []): Place[] {
  if (n) patchesAt(cx, cz, dx, dz);
  const X0 = cx - dx * IN, X1 = cx + dx * IN, Z0 = cz - dz * IN, Z1 = cz + dz * IN;
  for (let t = 0; t < n; t++) {
    let x = cx, z = cz, by = -1, best = -1;
    /* a place too near another is drawn again; after some draws the widest is taken: no tree is given up */
    for (let q = 0; q < 5; q++) {
      const e = t * 40 + q * 4, r1 = lot2(k, e), r2 = lot2(k, e + 1), r3 = lot2(k, e + 2);
      let X = X0 + r1 * (X1 - X0), Z = Z0 + r2 * (Z1 - Z0), from = -1;
      if (t && r3 < BESIDE) {
        from = Math.floor((r3 / BESIDE) * t); const a = r1 * TAU, d = APART + 2.3 * r2 * r2, o = out[from]!;
        X = Math.min(X1, Math.max(X0, o.x + Math.cos(a) * d)); Z = Math.min(Z1, Math.max(Z0, o.z + Math.sin(a) * d));
      }
      let near = Infinity; for (let i = 0; i < t; i++) { const u = out[i]!.x - X, v = out[i]!.z - Z, w = u * u + v * v; if (w < near) near = w; }
      if (near > best) { best = near; x = X; z = Z; by = from; }
      if (near >= APART * APART) break;
    }
    /* what grew beside another is mostly of its kind */
    const u = lot2(k, t * 40 + 30), lot = by >= 0 && u < 0.7 ? out[by]!.lot : u < 0.62 ? lotAt(x, z) : lot2(k, t * 40 + 31), to = out[t];
    if (to) { to.x = x; to.z = z; to.lot = lot; } else out.push({ x, z, lot });
  }
  return out;
}
/** What grows under the canopy of a cell with `n` trees: how many, and each one's place, kind and height. It stands in thickets, with ground one
 *  can see through between them. */
export function underOf(k: number, n: number, cx: number, cz: number, dx: number, dz: number): { x: number; z: number; kind: number; height: number }[] {
  const thick = 0.5 + 0.3 * Math.sin(cx * 0.031 + 1.7 * Math.sin(cz * 0.019)) + 0.2 * Math.sin(cz * 0.043 + cx * 0.011), many = Math.round(n * Math.max(0, 1.5 * (thick - 0.25)));
  const within = (mid: number, own: number): number => Math.max(-0.5, Math.min(0.5, (mid - 0.5) * 0.8 + (own - 0.5) * 0.34));
  return Array.from({ length: many }, (_, t) => {
    const e = 5000 + t * 8, mid = 9000 + Math.floor(t / 3) * 2, r = lot2(k, e), u = lot2(k, e + 1);
    const x = cx + within(lot2(k, mid), lot2(k, e + 2)) * dx, z = cz + within(lot2(k, mid + 1), lot2(k, e + 3)) * dz;
    return r < 0.44 ? { x, z, kind: 0, height: 0.9 + 4.6 * u * u } : r < 0.84 ? { x, z, kind: 5, height: 0.9 + 1.7 * u } : { x, z, kind: r < 0.94 ? 2 : 3, height: 2.6 + (LOW.tall - 2.6) * u };
  });
}

/** L-107: bushes on an open slope grow in thickets — where one took root the next has shade and seed — with grass between them. A thicket may lie
 *  in every square of so many metres; some squares have none; its half-breadth, m; so many of a hundred bushes stand by themselves */
const CLUMP = 40, BARE = 0.22, WIDE = [3.5, 10.5] as const, ALONE = 0.14;
export interface Bush { x: number; z: number; /** 0 in the middle of its thicket, 1 at its edge */ out: number }
/** the thickets round a cell, four numbers each: the middle, the half-breadth, which way it is drawn out */
const clumps: number[] = [];
/** finds the thickets round a cell: before its bushes are asked for */
export function clumpsAt(cx: number, cz: number, dx: number, dz: number): void {
  clumps.length = 0;
  const a0 = Math.floor((cx - dx / 2) / CLUMP) - 1, a1 = Math.floor((cx + dx / 2) / CLUMP) + 1, b0 = Math.floor((cz - dz / 2) / CLUMP) - 1, b1 = Math.floor((cz + dz / 2) / CLUMP) + 1;
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) if (lot2(a, b * 5 + 1) >= BARE)
    clumps.push((a + 0.08 + 0.84 * lot2(a, b * 5 + 2)) * CLUMP, (b + 0.08 + 0.84 * lot2(a, b * 5 + 3)) * CLUMP, WIDE[0] + (WIDE[1] - WIDE[0]) * lot2(a, b * 5 + 4) ** 1.4, lot2(a, b * 5 + 5) * Math.PI);
}
/** Where a bush stands whose seed fell at (x, z): in the thicket nearest to it; one in seven stays where it fell. `k`, `t`: its cell's number and its own. */
export function bushOf(k: number, t: number, x: number, z: number): Bush {
  const e = 20000 + t * 4;
  let best = Infinity, c = -1;
  for (let i = 0; i < clumps.length; i += 4) { const u = clumps[i]! - x, v = clumps[i + 1]! - z, d = u * u + v * v; if (d < best) { best = d; c = i; } }
  if (c < 0 || lot2(k, e) < ALONE) return { x, z, out: 0.7 };
  const out = Math.sqrt(lot2(k, e + 1)), a = lot2(k, e + 2) * TAU, r = clumps[c + 2]! * out, p = Math.cos(a) * r * 1.4, q = Math.sin(a) * r * 0.72, C = Math.cos(clumps[c + 3]!), S = Math.sin(clumps[c + 3]!);
  return { x: clumps[c]! + p * C - q * S, z: clumps[c + 1]! + p * S + q * C, out };
}
/** L-135: a thicket begins beside a body of troops that stands on its ground for hours, not in the midst of its ranks: the bush whose place is taken grows elsewhere
 *  in its thicket or at the thicket's edge, by its own number, so it is there all day and at every coming. Undefined — there is no room round it: it stays, broken down. */
export function clearOf(k: number, t: number, b: Bush, free: (b: Bush) => boolean): Bush | undefined {
  const a = lot2(k, 40000 + t) * TAU;
  for (let q = 0; q < 24; q++) {
    const r = 2.5 + q * 0.9, w = a + q * 2.399963, at = { x: b.x + Math.cos(w) * r, z: b.z + Math.sin(w) * r, out: Math.min(1, b.out + q * 0.02) };
    if (free(at)) return at;
  }
  return undefined;
}
/** a bush's height by its place: the oldest in the middle; `lot` its own, 0–1 */
export const bushTall = (b: Bush, lot: number): number => (2.4 + 2.8 * lot) * (1.06 - 0.56 * b.out * b.out);

/** L-107: what has fallen in a wood: a tree the wind threw with its roots, one that broke, a stump alone. How long the trunk that lies is and how
 *  thick at its butt, m; `yaw` — where its top points, from north, clockwise; `kind` — its bark, as in the list; `old` 0–1: from this year's to mossy */
export interface Dead { x: number; z: number; yaw: number; long: number; r: number; kind: number; what: 0 | 1 | 2; old: number; lot: number }
export const THROWN = 0, BROKEN = 1, STUMP = 2;
/** The dead wood of a cell with `n` trees standing at `places`: a trunk in two cells of five, a stump or two in most. A trunk lies where it has room
 *  between the living. Most were thrown by the same winds and point one way: from the west to the east, give or take. */
export function deadOf(k: number, n: number, places: readonly Place[], cx: number, cz: number, dx: number, dz: number): Dead[] {
  const out: Dead[] = [], many = n < 4 ? 0 : 1 + (lot2(k, 30000) < 0.42 ? 1 : 0) + (lot2(k, 30001) < 0.4 ? 1 : 0);
  for (let t = 0; t < many; t++) {
    const e = 30010 + t * 40, lies = t === 0 && lot2(k, e) < 0.42, l = lot2(k, e + 1), old = lot2(k, e + 2), what = lies ? (lot2(k, e + 3) < 0.55 ? THROWN : BROKEN) : STUMP;
    const kind = l < 0.45 ? 0 : l < 0.6 ? 1 : 2, r = [0.17, 0.2, 0.13][kind]! * (0.75 + 0.6 * lot2(k, e + 4)), long = lies ? 5.5 + 8.5 * lot2(k, e + 5) : 0;
    let best = -1, x = cx, z = cz, yaw = 0;
    for (let q = 0; q < 7; q++) {
      const a = Math.PI / 2 + (lot2(k, e + 8 + q * 3) - 0.5) * (what === THROWN ? 1.3 : 4.4), X = cx + (lot2(k, e + 9 + q * 3) - 0.5) * dx * 0.86, Z = cz + (lot2(k, e + 10 + q * 3) - 0.5) * dz * 0.86;
      const s = Math.sin(a), c = -Math.cos(a);
      let near = 9;
      for (let i = 0; i < n; i++) { const u = places[i]!.x - X, v = places[i]!.z - Z, along = Math.min(long, Math.max(0, u * s + v * c)); near = Math.min(near, Math.hypot(u - s * along, v - c * along)); }
      if (near > best) { best = near; x = X; z = Z; yaw = a; }
    }
    if (best > (lies ? 0.55 : 0.8)) out.push({ x, z, yaw, long, r, kind, what: what as 0 | 1 | 2, old, lot: lot2(k, e + 6) });
  }
  return out;
}
