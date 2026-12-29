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

const hash = (a: number, b: number): number => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
/** two trunks of a cell stand no closer, m; so many of a hundred sprang up beside another; a patch of one kind is so broad, m; so much of the
 *  cell to either side of its middle the trees take (the edge of the ploughland is reckoned by it) */
const APART = 0.95, BESIDE = 0.24, PATCH = 34, IN = 0.46;
/** the lot the kind is drawn by, 0–1: most trees of a patch of ground have the patch's own, so a wood is spruce here and birch there, and
 *  the shares of the whole stay what they are */
function lotAt(x: number, z: number, own: number, mine: number): number {
  if (mine > 0.62) return own;
  const i = Math.floor(x / PATCH), j = Math.floor(z / PATCH); let best = Infinity, lot = own;
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) {
    const d = Math.hypot((a + hash(a, b * 1.7)) * PATCH - x, (b + hash(a * 2.3, b)) * PATCH - z);
    if (d < best) { best = d; lot = hash(a * 0.71 + 3, b * 1.13); }
  }
  return lot;
}
export interface Place { x: number; z: number; lot: number }
/** The places of a cell's `n` trees: by its own number `k`, within its `dx` by `dz` metres round (cx, cz). */
export function standOf(k: number, n: number, cx: number, cz: number, dx: number, dz: number, out: Place[] = []): Place[] {
  out.length = 0;
  for (let t = 0; t < n; t++) {
    let x = cx, z = cz, by = -1, best = -1;
    /* a place too near another is drawn again; after some draws the widest is taken: no tree is given up */
    for (let q = 0; q < 6; q++) {
      const e = t + q * 0.413, from = t > 0 && hash(k * 1.9, e * 5.3) < BESIDE ? Math.floor(hash(e * 3.7, k * 0.71) * t) : -1, r1 = hash(k, e * 1.31), r2 = hash(e * 2.17, k);
      let X = cx + (r1 - 0.5) * 2 * IN * dx, Z = cz + (r2 - 0.5) * 2 * IN * dz;
      if (from >= 0) { const a = r1 * TAU, d = APART + 2.3 * r2 * r2; X = out[from]!.x + Math.cos(a) * d; Z = out[from]!.z + Math.sin(a) * d; }
      X = Math.min(cx + dx * IN, Math.max(cx - dx * IN, X)); Z = Math.min(cz + dz * IN, Math.max(cz - dz * IN, Z));
      let near = Infinity; for (const o of out) near = Math.min(near, Math.hypot(o.x - X, o.z - Z));
      if (near > best) { best = near; x = X; z = Z; by = from; }
      if (near >= APART) break;
    }
    /* what grew beside another is mostly of its kind */
    const own = hash(k * 0.37, t + 7.7), lot = by >= 0 && hash(k * 0.53, t * 2.9) < 0.7 ? out[by]!.lot : lotAt(x, z, own, hash(t * 1.7, k * 0.29));
    out.push({ x, z, lot });
  }
  return out;
}
/** What grows under the canopy of a cell with `n` trees: how many, and each one's place, kind and height. It stands in thickets, with ground one
 *  can see through between them. */
export function underOf(k: number, n: number, cx: number, cz: number, dx: number, dz: number): { x: number; z: number; kind: number; height: number }[] {
  const thick = 0.5 + 0.3 * Math.sin(cx * 0.031 + 1.7 * Math.sin(cz * 0.019)) + 0.2 * Math.sin(cz * 0.043 + cx * 0.011), many = Math.round(n * Math.max(0, 1.5 * (thick - 0.25)));
  return Array.from({ length: many }, (_, t) => {
    const r = hash(k * 0.83, t * 3.1), u = hash(t * 4.7, k * 0.61), a = hash(k * 1.3, t * 0.9), b = hash(t * 1.9, k * 2.1), mid = Math.floor(t / 3), ax = hash(k * 2.9, mid), az = hash(mid * 1.1, k * 3.7);
    const x = cx + Math.max(-0.5, Math.min(0.5, (ax - 0.5) * 0.8 + (a - 0.5) * 0.34)) * dx, z = cz + Math.max(-0.5, Math.min(0.5, (az - 0.5) * 0.8 + (b - 0.5) * 0.34)) * dz;
    return r < 0.44 ? { x, z, kind: 0, height: 0.9 + 4.6 * u * u } : r < 0.84 ? { x, z, kind: 5, height: 0.9 + 1.7 * u } : { x, z, kind: r < 0.94 ? 2 : 3, height: 2.6 + (LOW.tall - 2.6) * u };
  });
}
