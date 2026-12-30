/* field3d/cover.ts — what grew on the field in 1812: the plan of the time where it reaches, a reconstruction elsewhere.

   Where a plan of the time is tied to the relief (field3d/plan1812.ts; Neelov's plan of 1839 for Borodino), its woods are the
   woods, and what today's canopy covers besides is drawn as shrub and young growth — the French survey of 1812 found far more
   «other wood and shrub» than standing timber (Paramonova, Aleksandrovsky 2023, pp. 97–98). Beyond the plan, and for what no
   plan draws, the land follows rules a student can read in the card, every one of them labelled «реконструкция»:
     · woods — where the radar survey finds a canopy today, in patches of a hectare and more, but never at the works, nor in the
       villages (the battle was fought on open ground there; the villages had gardens, not woods);
     · meadows — on the valley floors, where the fog of the morning pools (the floor of core/air.ts), and along the brooks;
     · shrub — on the steep sides of the ravines and along the brooks;
     · yards — round the villages;
     · arable — everything else: the village's three fields in strips (painted by the land's shader, not stored here).
   One RGBA byte texel per height point: R wood, G meadow, B shrub, A yard, each 0..255 with soft edges; arable is the rest.
   Deterministic: the same heights give the same cover, cell for cell. */
import * as THREE from 'three';
import type { Ground } from './ground';
import type { PlanLayer } from './plan1812';

export interface CoverPlace { x: number; z: number; r: number }
export interface CoverInput { villages: CoverPlace[]; works: CoverPlace[]; /** a town's rectangle (west, north, east, south): no wood, shrub, meadow or village yards there — and so no lone trees on its squares and embankments (field3d/trees.ts plants them by the yards and the meadows); the town paints its own ground (field3d/ground.ts) and its gardens are not in the sources */ clear?: [number, number, number, number];
  /** the band (metres) in from the town's rectangle where the clearing ends along a ragged line, not the rectangle's ruled edge — a
   *  plan cut by its sheet's frame (Paris, 1705), field3d/city.ts City.fringe; reconstruction. 0 or none: the rectangle itself */
  fade?: number }

/** a value noise 0..1 on a unit lattice, the same for the same point on every load */
function vnoise(x: number, z: number): number {
  const hash = (i: number, j: number): number => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
}

export class Cover {
  readonly tex: THREE.DataTexture;
  /** wood, meadow, shrub, yard, 0..1, one value a grid point */
  readonly wood: Float32Array; readonly meadow: Float32Array; readonly shrub: Float32Array; readonly yard: Float32Array;
  /** a town's orchards behind its houses (City.yardMask, b), 0..1 a grid point, or null: field3d/trees.ts plants fruit trees there */
  garden: Float32Array | null = null;
  /** the share of the land drawn as wood, meadow, shrub and yard (for the card) */
  readonly shares: { wood: number; meadow: number; shrub: number; yard: number };
  /** the same shares on the land the plan covers (null without a plan) */
  readonly planShares: { wood: number; meadow: number; shrub: number; yard: number } | null = null;
  /** woods where both documents reach, hectares: on both (подтверждено), on one only (упоминается) */
  readonly woodEvidence: { both: number; planOnly: number; surveyOnly: number } | null = null;

  constructor(private readonly g: Ground, input: CoverInput, plan: PlanLayer | null = null) {
    const { cols, rows } = g, n = cols * rows, mk = g.marks, h = g.h, pool = g.pool;
    const wood0 = new Uint8Array(n), meadow = new Float32Array(n), shrub = new Float32Array(n), yard = new Float32Array(n);
    /* A place cannot affect a cell beyond radius + pad (smooth is then
       exactly 1). Visit only its bounding rectangle, keeping the same maximum
       in double precision. Moscow alone has 620 village records. */
    const influence = (places: CoverPlace[], pad: number) => {
      const mask = new Float64Array(n);
      for (const p of places) {
        const r = p.r + pad;
        const left = Math.max(0, Math.floor((p.x - r - g.x0) / g.dx));
        const right = Math.min(cols - 1, Math.ceil((p.x + r - g.x0) / g.dx));
        const north = Math.max(0, Math.floor((p.z - r - g.z0) / g.dz));
        const south = Math.min(rows - 1, Math.ceil((p.z + r - g.z0) / g.dz));
        for (let j = north; j <= south; j++) for (let i = left; i <= right; i++) {
          const k = j * cols + i;
          const d = Math.hypot(g.x0 + i * g.dx - p.x, g.z0 + j * g.dz - p.z);
          mask[k] = Math.max(mask[k]!, 1 - smooth(p.r + pad * .5, r, d));
        }
      }
      return mask;
    };
    const villages = influence(input.villages, 60), works = influence(input.works, 120);
    /* 1. today's canopy, cleared at the works and in the villages; 2. the slope and the valley floor. Round a city the radar's bump is
       today's roofs, not a wood (as on the far land: tools/horizon.py CITY_KM), so there only a document can draw one */
    const roofs = plan?.meta.todayCover === 'city';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, m = mk[k]!;
      const village = villages[k]!, work = works[k]!;
      if (m & 1 && !roofs && !(m & 4) && village < 0.5 && work < 0.5) wood0[k] = 1;
      yard[k] = village;
      const gx = (h[j * cols + Math.min(cols - 1, i + 1)]! - h[j * cols + Math.max(0, i - 1)]!) / (2 * g.dx);
      const gz = (h[Math.min(rows - 1, j + 1) * cols + i]! - h[Math.max(0, j - 1) * cols + i]!) / (2 * g.dz);
      const slope = Math.hypot(gx, gz);
      const depth = h[k]! - pool[k]!;
      const brook = m & 8 ? Math.min(1, (m >> 4) / 6) : 0;
      meadow[k] = Math.max(1 - smooth(1.2, 5.5, depth), brook, m & 4 ? 1 : 0) * (1 - work);
      shrub[k] = Math.max(smooth(0.11, 0.2, slope) * (1 - work * 0.8), brook * 0.55);
    }
    /* the floodplains: a band along the brooks and the river (up to ≈ 150 m each side), where the valley floor is low —
       hay meadows (the survey of 1812 counts «river floodplains and meadows» as 15.7 % of the field) */
    let brookBand: Float32Array = new Float32Array(n);
    for (let k = 0; k < n; k++) brookBand[k] = mk[k]! & 8 && (mk[k]! >> 4) >= 3 ? 1 : 0;
    for (let pass = 0; pass < 5; pass++) brookBand = blur(brookBand, cols, rows);
    for (let k = 0; k < n; k++) {
      const depth = h[k]! - pool[k]!;
      meadow[k] = Math.max(meadow[k]!, smooth(0.02, 0.07, brookBand[k]!) * (1 - smooth(3, 8, depth)));
    }
    /* drop lines of trees and lone clumps: a wood is a patch that survives being thinned by one point and grown back */
    const thin = new Uint8Array(n);
    for (let j = 1; j < rows - 1; j++) for (let i = 1; i < cols - 1; i++) {
      const k = j * cols + i;
      thin[k] = wood0[k]! & wood0[k - 1]! & wood0[k + 1]! & wood0[k - cols]! & wood0[k + cols]!;
    }
    const wood = new Float32Array(n);
    for (let j = 1; j < rows - 1; j++) for (let i = 1; i < cols - 1; i++) {
      const k = j * cols + i;
      wood[k] = thin[k]! | thin[k - 1]! | thin[k + 1]! | thin[k - cols]! | thin[k + cols]! ? 1 : 0;
    }
    /* the woods of the documents where they reach (the plan of 1839 and the French survey of 1812): wood where either draws it;
       today's canopy there besides them is shrub and young growth. Where both reach, each wood cell is counted by how many draw it */
    const ev = { both: 0, planOnly: 0, surveyOnly: 0 }, sv = plan?.survey ?? null;
    if (plan) for (let k = 0; k < n; k++) {
      const a = plan.covered[k] ? plan.wood[k]! : -1, b = sv && sv.covered[k] ? sv.wood[k]! : -1;
      if (a < 0 && b < 0) continue;
      const tall = Math.max(a, b, 0);
      if (!roofs) shrub[k] = Math.max(shrub[k]!, wood[k]! * (1 - tall) * 0.9 * (1 - smooth(0.5, 0.9, meadow[k]!)));
      wood[k] = tall;
      if (a >= 0 && b >= 0 && !(mk[k]! & 4)) { if (a > 0.5 && b > 0.5) ev.both++; else if (a > 0.5) ev.planOnly++; else if (b > 0.5) ev.surveyOnly++; }
    }
    if (sv) { const ha = (g.dx * g.dz) / 1e4; this.woodEvidence = { both: ev.both * ha, planOnly: ev.planOnly * ha, surveyOnly: ev.surveyOnly * ha }; }
    /* a town one walks in: no wood and no shrub over its streets and quarters (field3d/city.ts) */
    const cl = input.clear;
    if (cl) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = g.x0 + i * g.dx, z = g.z0 + j * g.dz;
      if (!(x > cl[0] && x < cl[2] && z > cl[1] && z < cl[3])) continue;
      const k = j * cols + i, fade = input.fade ?? 0;
      /* how cleared: wholly, or towards the frame less and less along a ragged line (two scales of a fixed value noise) */
      const keep = fade > 0 ? smooth(0, fade, Math.min(x - cl[0], cl[2] - x, z - cl[1], cl[3] - z) + (vnoise(x / 320, z / 320) - 0.5) * 260 + (vnoise(x / 90 + 7, z / 90) - 0.5) * 80) : 1;
      wood[k] *= 1 - keep; shrub[k] *= 1 - keep; yard[k] *= 1 - keep; meadow[k] *= 1 - keep;
    }
    /* soft edges: one pass of a 3×3 mean */
    this.wood = blur(wood, cols, rows); this.meadow = blur(meadow, cols, rows); this.shrub = blur(shrub, cols, rows); this.yard = blur(yard, cols, rows);
    const px = new Uint8Array(n * 4);
    const sh = { wood: 0, meadow: 0, shrub: 0, yard: 0 };
    for (let k = 0; k < n; k++) {
      const w = this.wood[k]!, me = this.meadow[k]! * (1 - w), s = this.shrub[k]! * (1 - w), y = this.yard[k]!;
      px[k * 4] = Math.round(w * 255); px[k * 4 + 1] = Math.round(me * 255); px[k * 4 + 2] = Math.round(s * 255); px[k * 4 + 3] = Math.round(y * 255);
      if (mk[k]! & 4) continue;
      sh.wood += w > 0.5 ? 1 : 0; sh.yard += y > 0.5 && w <= 0.5 ? 1 : 0;
      sh.meadow += me > 0.5 && y <= 0.5 ? 1 : 0; sh.shrub += s > 0.5 && me <= 0.5 && y <= 0.5 ? 1 : 0;
    }
    let land = 0;
    for (let k = 0; k < n; k++) if (!(mk[k]! & 4)) land++;
    this.shares = { wood: sh.wood / land, meadow: sh.meadow / land, shrub: sh.shrub / land, yard: sh.yard / land };
    if (plan) {
      const ps = { wood: 0, meadow: 0, shrub: 0, yard: 0 };
      let pl = 0;
      for (let k = 0; k < n; k++) {
        if (!plan.covered[k] || mk[k]! & 4) continue;
        pl++;
        const w = this.wood[k]!, me = this.meadow[k]! * (1 - w), s = this.shrub[k]! * (1 - w), y = this.yard[k]!;
        ps.wood += w > 0.5 ? 1 : 0; ps.yard += y > 0.5 && w <= 0.5 ? 1 : 0;
        ps.meadow += me > 0.5 && y <= 0.5 ? 1 : 0; ps.shrub += s > 0.5 && me <= 0.5 && y <= 0.5 ? 1 : 0;
      }
      this.planShares = { wood: ps.wood / pl, meadow: ps.meadow / pl, shrub: ps.shrub / pl, yard: ps.yard / pl };
    }
    this.tex = new THREE.DataTexture(px, cols, rows, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.tex.magFilter = THREE.LinearFilter; this.tex.minFilter = THREE.LinearFilter;
    this.tex.needsUpdate = true;
  }

  /** a channel under a point (bilinear between grid points) */
  at(ch: Float32Array, x: number, z: number): number {
    const g = this.g;
    const gx = Math.min(g.cols - 1.001, Math.max(0, (x - g.x0) / g.dx)), gz = Math.min(g.rows - 1.001, Math.max(0, (z - g.z0) / g.dz));
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, c = g.cols;
    const a = ch[j * c + i]! + (ch[j * c + i + 1]! - ch[j * c + i]!) * fx, b = ch[(j + 1) * c + i]! + (ch[(j + 1) * c + i + 1]! - ch[(j + 1) * c + i]!) * fx;
    return a + (b - a) * fz;
  }

  /** The town's orchards (the b of a yards' mask over its rectangle): a grid point in an orchard gets its fruit trees. */
  setGardens(mask: Uint8Array, n: number, rect: [number, number, number, number]): void {
    const g = this.g, out = new Float32Array(g.cols * g.rows);
    for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) {
      const x = g.x0 + i * g.dx, z = g.z0 + j * g.dz;
      const u = Math.floor(((x - rect[0]) / (rect[2] - rect[0])) * n), v = Math.floor(((z - rect[1]) / (rect[3] - rect[1])) * n);
      if (u < 0 || v < 0 || u >= n || v >= n) continue;
      out[j * g.cols + i] = mask[(v * n + u) * 4 + 2]! / 255;
    }
    this.garden = out;
    this.orchards = { mask, n, rect };
  }
  private orchards: { mask: Uint8Array; n: number; rect: [number, number, number, number] } | null = null;
  /** whether a point is in a town's orchard (a tree's own place, finer than the grid) */
  inOrchard(x: number, z: number): boolean {
    const o = this.orchards;
    if (!o) return false;
    const u = Math.floor(((x - o.rect[0]) / (o.rect[2] - o.rect[0])) * o.n), v = Math.floor(((z - o.rect[1]) / (o.rect[3] - o.rect[1])) * o.n);
    return u >= 0 && v >= 0 && u < o.n && v < o.n && o.mask[(v * o.n + u) * 4 + 2]! > 128;
  }
  dispose(): void { this.tex.dispose(); }
}

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function blur(src: Float32Array, cols: number, rows: number): Float32Array {
  const out = new Float32Array(src.length);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    let s = 0, c = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const ii = i + a, jj = j + b;
      if (ii < 0 || jj < 0 || ii >= cols || jj >= rows) continue;
      s += src[jj * cols + ii]!; c++;
    }
    out[j * cols + i] = s / c;
  }
  return out;
}

/* ───────── the shader's side ───────── */
// Trees are scattered across cells with wood > .30. At their outermost
// trunks the interpolated value has already fallen below the canopy cutoff.
// Допущение. A grassy margin follows the thinned wood, leaving its survey intact.
export const woodMargin = { start: 0.17, full: 0.24, noise: 0.09 };
/** GLSL, safe in a vertex shader too: which of the three fields a point lies in, and its strip. Needs h1 (a hash). */
export const STRIP_GLSL = /* glsl */ `
uniform sampler2D uLand;
/* a field of the village: blocks of about 400 m (jittered cells), each one of the three fields; edge = metres to its balk */
vec2 fieldBlock(vec2 p0, out float edge) {
  /* the field's edges wander with the land (a warped grid), they are not drawn with a ruler */
  vec2 p = p0 + 160.0 * vec2(n2(p0 * 0.0024) - 0.5, n2(p0 * 0.0024 + 7.1) - 0.5) + 35.0 * vec2(n2(p0 * 0.013) - 0.5, n2(p0 * 0.013 + 3.3) - 0.5);
  /* furlongs are longer than wide: the cells are stretched along a direction that turns slowly over the land */
  float ang = n2(p0 * 0.0007) * 3.14159;
  vec2 ax = vec2(cos(ang), sin(ang));
  p = vec2(dot(p, ax) * 0.55, dot(p, vec2(-ax.y, ax.x)) * 1.15);
  vec2 g = floor(p / 260.0), bid = g;
  float b1 = 1e9, b2 = 1e9;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = g + vec2(float(i), float(j));
    vec2 o = (c + 0.1 + 0.8 * vec2(h1(c), h1(c + 17.3))) * 260.0;
    float dd = length(p - o);
    if (dd < b1) { b2 = b1; b1 = dd; bid = c; } else if (dd < b2) { b2 = dd; }
  }
  edge = (b2 - b1) * 0.5;
  return bid;
}
/* L-127: no field was ruled. How far its strips bend, all together, m (a: the way along them, m; q: the field's own number, 0..1);
   where the balk of number i runs, counted in the field's mean breadth (each off its place, so no two neighbours are of one breadth;
   here they draw together, there they part); how much broader than 0.35 m to a side it is there, m. The breadths, the bends and
   how often they come are ours, a reconstruction */
float stripBend(float a, float q) { return (5.0 + 6.0 * q) * sin(a * 0.0125 + q * 41.0) + (1.2 + 1.3 * fract(q * 7.0)) * sin(a * 0.043 + q * 97.0); }
float balkAt(float i, float a, float w, float q) { float h = h1(vec2(i, q * 61.0)); return i + 0.4 * (h - 0.5) + 0.13 * sin(a * 0.011 + h * 40.0) + 0.3 * sin(a * 0.16 + h * 70.0) / w; }
float fieldSwells(float x, float z) { return 0.25 + 0.45 * sin(x * 0.071 + 1.7 * sin(z * 0.053)) + 0.3 * sin(z * 0.17 + 1.3 * sin(x * 0.11)); }
float balkSwells(float i, float a, float q) { return 0.125 + 0.275 * sin(a * 0.13 + i * 2.4 + q * 23.0); }
/* use: 0 rye stubble, 1 the winter field ploughed and sown, 2 oats; hs: the strip's own number 0..1; s: across the strips, bent with
   them, m; w: their mean breadth, m; cut: to the nearest balk, m; along: along them */
struct Strip { float use; float hs; float s; float w; float cut; float along; float edge; vec2 bid; };
Strip stripAt(vec2 p) {
  Strip st;
  st.bid = fieldBlock(p, st.edge);
  /* the broad balk between two fields, too, is now a pace and now three: of the place alone, so both fields see it alike */
  st.edge -= fieldSwells(p.x, p.y);
  float u = h1(st.bid + 5.7);
  st.use = u < 0.34 ? 0.0 : u < 0.62 ? 1.0 : u < 0.84 ? 2.0 : 3.0;
  float th = h1(st.bid * 3.1 + 1.3) * 3.14159;
  vec2 ax = vec2(cos(th), sin(th));
  st.along = dot(p, vec2(-ax.y, ax.x));
  float q = h1(st.bid + 8.4);
  st.s = dot(p, ax) + stripBend(st.along, q);
  st.w = 6.5 + 7.0 * h1(st.bid + 2.2);
  /* a balk is never half a breadth off its place: the nearest number's is one side of the strip, and the next that way the other */
  float x = st.s / st.w, i = floor(x + 0.5), at = balkAt(i, st.along, st.w, q), up = x < at ? -1.0 : 1.0, other = balkAt(i + up, st.along, st.w, q);
  bool near = abs(x - at) < abs(other - x);
  st.cut = min(abs(x - at), abs(other - x)) * st.w - balkSwells(near ? i : i + up, st.along, q);
  st.hs = h1(vec2(x < at ? i - 1.0 : i, st.bid.x * 7.0 + st.bid.y));
  return st;
}
/* the land's use under a point, from the cover texture and a noise that roughens its edges: wood, meadow, shrub, yard */
vec4 landUse(vec2 p, vec2 uv) {
  vec4 lc = textureLod(uLand, uv, 0.0);
  float en = n2(p * 0.045) * 0.5 + n2(p * 0.19) * 0.3 + n2(p * 0.8) * 0.2 - 0.5;
  float verge = smoothstep(${woodMargin.start}, ${woodMargin.full}, lc.r + en * ${woodMargin.noise});
  return vec4(smoothstep(0.42, 0.58, lc.r + en * 0.35), max(verge, smoothstep(0.38, 0.62, lc.g + en * 0.4)),
              smoothstep(0.40, 0.62, lc.b + en * 0.5), smoothstep(0.40, 0.60, lc.a + en * 0.3));
}`;

/** GLSL for the land's fragment shader: the paint of the land of 1812 at a point. Needs h1/n2 and STRIP_GLSL before it. */
export const LAND_GLSL = /* glsl */ `
uniform vec2 uFoliage;   /* the leaves of the day: x how far the autumn has come, y 1 when they are down (core/season.ts) */
float lc_yard(vec2 uv) { return texture(uLand, uv).a; }
/* arable in late August (old style): rye reaped (stubble), the winter field ploughed and sown, oats being cut; a balk (межа)
   between strips, a wider one between fields */
/* the ground of a strip near by, as a man on foot sees it (L-59; a reconstruction of texture, each part melting into its mean
   before a pixel could shimmer): the length of a strip is worked in passes a few paces broad; the wooden plough's furrows run
   along it, bending with the horse and broken by clods; rye sown by hand and cut by the sickle has no rows — tufts of stubble
   with the earth between them, trodden where the reapers went */
/* Допущение. Broken stalks and their contact shadows, in metres. One short
   stroke fits inside each jittered cell. No texture, no change to the surveyed land. */
float surfNoise(vec2 p);
float straw(vec2 p, float span) {
  vec2 id = floor(p), f = fract(p) - 0.5;
  vec2 h = vec2(h1(id), h1(id + 7.2));
  vec2 axis = vec2(h.x - 0.5, h.y - 0.5);
  axis *= inversesqrt(max(dot(axis, axis), 0.0001));
  f += 0.42 * (h.yx - 0.5);
  float across = dot(f, vec2(-axis.y, axis.x));
  float ends = max(0.0, abs(dot(f, axis)) - (0.1 + h.x * 0.11));
  float blur = max(0.012, span * 3.0);
  float stem = 1.0 - smoothstep(0.0, 0.033 + blur, length(vec2(ends, across)));
  float hollow = 1.0 - smoothstep(0.0, 0.07 + blur, length(vec2(ends, across - 0.045)));
  return (0.6 * stem - 0.26 * hollow) * (0.032 / (blur + 0.02));
}
vec3 tilth(vec2 p, Strip st, float h2, float d) {
  if (d > 420.0) return vec3(1.0);
  float span = max(length(dFdx(p)), length(dFdy(p)));
  vec3 k = vec3(1.0 + (0.2 * n2(vec2(st.s * 0.55, st.along * 0.05)) + 0.12 * n2(vec2(st.s * 1.7, st.along * 0.19) + 7.0) - 0.16) * (1.0 - smoothstep(140.0, 420.0, d)));
  float clod = 1.0 - smoothstep(0.05, 0.22, span), fine = 1.0 - smoothstep(0.012, 0.06, span);
  if (st.use > 0.5 && st.use < 1.5) {
    /* furrows about 0.3 m apart */
    float q = (st.s + 0.5 * (n2(vec2(st.along * 0.11, st.s * 0.08)) - 0.5) + 0.16 * (n2(vec2(st.along * 0.6, st.s * 0.9) + 3.0) - 0.5)) / 0.3;
    float row = 1.0 - smoothstep(0.1, 0.42, fwidth(q)), f = fract(q), own = h1(vec2(floor(q), st.bid.x));
    float ridge = smoothstep(0.0, 0.38, f) * (1.0 - smoothstep(0.62, 1.0, f));
    k *= 1.0 + row * (0.25 + 0.75 * n2(p * 0.7 + 4.0)) * (0.34 * (ridge - 0.55) + 0.12 * (own - 0.5));
    if (clod > 0.0) {
      // Angular crumbs below the ridge, with bare breaks along its crest.
      vec2 along = vec2(st.s, st.along);
      vec2 slip = vec2(n2(p * 1.43), n2(along * 2.6)) - 0.5;
      vec2 cut = mat2(0.6, -0.8, 0.8, 0.6) * p + slip * 0.19;
      float lumps = surfNoise(cut * vec2(6.5, 4.8));
      float lip = smoothstep(0.39, 0.61, lumps) - smoothstep(0.39, 0.61, surfNoise(cut * vec2(6.5, 4.8) + 0.18));
      float split = smoothstep(0.26, 0.76, slip.x + 0.5);
      k *= 1.0 + clod * (0.29 * (lumps - 0.5) + 0.18 * lip - 0.16 * split * row * (ridge - 0.55))
        + fine * 0.32 * (surfNoise(along * 22.0 + slip) - 0.5);
    }
  } else if (st.use < 2.5) {
    // fine fades at 6 cm per pixel, before clod fades at 22 cm.
    if (clod > 0.0) {
      /* Two directions, neither on the grid of the field. Let soil show between
         clusters instead of giving every tuft an equally bright square. */
      vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * p;
      vec2 knot = vec2(n2(p * 2.1), n2(q * 2.1 + 9.0)) - 0.5;
      float stalks = surfNoise(q * vec2(7.2, 13.7) + 2.4 * knot);
      float tuft = smoothstep(0.15, 0.85, surfNoise(p * 5.3 + 1.6 * knot) * 0.45 + stalks * 0.55);
      k *= mix(vec3(1.0), mix(vec3(0.76, 0.74, 0.70), vec3(1.17, 1.16, 1.09), tuft), 0.75 * clod);
      if (fine > 0.0) {
        float strawK = straw(q * 6.0 + knot * 0.33, span) * (0.45 + stalks);
        k *= 1.0 + fine * (0.26 * (surfNoise(q * 31.0) - 0.5) + vec3(1.1, 0.92, 0.55) * strawK);
      }
    }
    /* gone to weeds in patches, and bare where feet went */
    k = mix(k, k * vec3(0.8, 0.98, 0.72), 0.6 * smoothstep(0.56, 0.74, n2(p * 0.33 + h2 * 9.0) * 0.7 + n2(p * 1.3) * 0.3) * (1.0 - smoothstep(0.3, 1.2, span)));
  } else k *= 1.0 + clod * 0.24 * (n2(p * 3.7) - 0.5);
  return k;
}
vec3 arable(vec2 p, float d) {
  Strip st = stripAt(p);
  float hs = st.hs;
  vec3 c;
  float h2 = h1(vec2(hs * 91.0, st.bid.y));
  if (st.use < 0.5) {        /* rye stubble, straw grey-gold, each household's strip its own shade; some gone green with weeds */
    c = mix(vec3(0.71, 0.64, 0.45), vec3(0.54, 0.49, 0.35), hs);
    c = mix(c, vec3(0.47, 0.51, 0.32), step(0.8, h2) * 0.75);
  } else if (st.use < 1.5) { /* the winter field: ploughed, the new rye a green haze on brown */
    c = mix(vec3(0.35, 0.28, 0.21), vec3(0.48, 0.41, 0.30), hs);
    c = mix(c, vec3(0.39, 0.45, 0.26), smoothstep(0.45, 1.0, h2) * 0.65);
  } else if (st.use < 2.5) { /* oats: standing gold, or cut */
    c = hs < 0.55 && uFoliage.y < 0.5 ? mix(vec3(0.77, 0.68, 0.41), vec3(0.68, 0.60, 0.36), h2) : mix(vec3(0.66, 0.61, 0.44), vec3(0.58, 0.55, 0.40), h2);
  } else {                   /* a strip left to grass, grazed */
    c = mix(vec3(0.50, 0.53, 0.33), vec3(0.58, 0.57, 0.38), hs);
  }
  /* long after the harvest: stubble grey from the rains, the grazed strips faded; the winter rye stays green */
  if (st.use < 0.5 || st.use > 1.5) c = mix(c, vec3(0.50, 0.46, 0.35) * (0.9 + 0.2 * h2), 0.55 * uFoliage.y);
  c *= tilth(p, st, h2, d);
  /* balks: a strip of grass between neighbours (0.4 m), a wider one between the fields (2 m) */
  float fw = fwidth(st.s);
  /* The same edge on both sides of the property line. At walking distance
     the last furrow turns into a ragged fringe of clods, stubble and grass. */
  float fringe = 1.0 - smoothstep(15.0, 60.0, d);
  float scatter = 0.0;
  if (fringe > 0.0) {
    scatter = (n2(p * 0.77) - 0.5) * 0.58 + (surfNoise(p * 4.3) - 0.5) * 0.32;
  }
  float balk = 1.0 - smoothstep(0.35 - 0.26 * fringe, 0.35 + 0.39 * fringe + fw * 1.5, st.cut + scatter * 0.48 * fringe);
  float field = 1.0 - smoothstep(1.6 - 0.86 * fringe, 1.6 + 0.85 * fringe + fw * 2.0, st.edge + scatter * fringe);
  float g = max(balk * (1.0 - smoothstep(0.6, 3.0, fw)), field);
  vec3 turf = mix(vec3(0.46, 0.50, 0.32), vec3(0.49, 0.46, 0.33), 0.7 * uFoliage.y);
  if (g > 0.0 && d < 60.0) turf *= 1.0 + fringe * (vec3(0.5, 0.42, 0.5) * (n2(p * 3.1) - 0.5) + 0.36 * (n2(p * 11.0) - 0.5));
  return mix(c, turf, g * (0.85 + 0.15 * fringe));
}
/* the land's mix at a point: returns the colour, and how much of it is wood (for the canopy's light) */
vec3 landPaint(vec2 p, vec2 uv, float d, float canopy, out float woodK) {
  vec4 lu = landUse(p, uv);
  // Keep the strip derivatives on every lane. The following overlays have
  // no derivatives and a zero weight is an exact identity for mix().
  vec3 c = arable(p, d);
  /* meadows: the aftergrass of late summer, greener by the brooks */
  if (lu.y > 0.0) {
    vec3 me = mix(vec3(0.47, 0.52, 0.31), vec3(0.38, 0.48, 0.29), n2(p * 0.03)) * (0.92 + 0.16 * n2(p * 0.6));
    me = mix(me, vec3(0.49, 0.46, 0.32), 0.65 * uFoliage.y);
    c = mix(c, me, lu.y);
  }
  /* shrub: hazel and willow, dark and mottled */
  if (lu.z > 0.0) {
    float clump = n2(p * 0.06) * 0.6 + n2(p * 0.23) * 0.4;
    vec3 sh = mix(vec3(0.25, 0.31, 0.18), vec3(0.40, 0.42, 0.26), clump) * (0.82 + 0.3 * n2(p * 1.7));
    sh = mix(sh, vec3(0.34, 0.29, 0.23) * (0.8 + 0.4 * clump), 0.8 * uFoliage.y);
    c = mix(c, sh, lu.z * (0.7 + 0.3 * smoothstep(0.3, 0.7, clump)));
  }
  /* yards: trodden ground, kitchen gardens */
  // Sample before branching: the mip level depends on neighbouring fragments.
  float yard = lc_yard(uv);
  if (lu.w > 0.0) {
    float plot = smoothstep(0.6, 0.66, n2(vec2(dot(p, vec2(0.8, 0.6)) / 6.0, dot(p, vec2(-0.6, 0.8)) / 18.0))) * smoothstep(0.55, 0.85, yard);
    vec3 yd = mix(vec3(0.45, 0.46, 0.31), vec3(0.39, 0.33, 0.24), plot * 0.5) * (0.92 + 0.16 * n2(p * 0.5));
    c = mix(c, yd, lu.w);
  }
  /* the wood: its floor close by (the trees stand there as trees), its canopy from afar — spruce dark, birch and aspen lighter,
     a yellowing birch here and there in early September, more as the autumn comes; bare boughs after it (core/season.ts) */
  woodK = lu.x;
  if (woodK == 0.0) return c;
  float crowns = n2(p * 0.16) * 0.6 + n2(p * 0.5) * 0.4;
  float kind = n2(p * 0.011 + 3.0);
  vec3 can = mix(vec3(0.16, 0.22, 0.15), vec3(0.29, 0.36, 0.19), smoothstep(0.35, 0.65, kind));
  can = mix(can, vec3(0.55, 0.50, 0.22), step(1.0 - max(0.04, 0.5 * uFoliage.x), h1(floor(p / 7.0))) * 0.6);
  can = mix(can, vec3(0.33, 0.28, 0.23), 0.85 * uFoliage.y * smoothstep(0.3, 0.55, kind + 0.35 * (h1(floor(p / 7.0) + 5.0) - 0.5)));
  can *= 0.62 + 0.55 * crowns;
  /* the floor of a wood: old leaves and needles, moss, the first yellow leaves of September */
  vec3 floor_ = mix(vec3(0.36, 0.30, 0.20), vec3(0.29, 0.35, 0.18), smoothstep(0.38, 0.66, n2(p * 0.37 + 2.0) * 0.7 + n2(p * 1.9) * 0.3)) * (0.85 + 0.3 * n2(p * 0.9));
  floor_ = mix(floor_, vec3(0.38, 0.30, 0.20) * (0.8 + 0.4 * n2(p * 1.4)), 0.65 * uFoliage.y);
  if (d < 60.0) {
    vec2 lf = p * 7.0, li = floor(lf), lo = fract(lf) - 0.3 - 0.4 * vec2(h1(li + 3.1), h1(li + 8.7)); float la = h1(li + 1.9) * 6.2832;
    lo = vec2(lo.x * cos(la) + lo.y * sin(la), (lo.y * cos(la) - lo.x * sin(la)) * 1.7);
    float leaf = step(0.8 - 0.45 * max(0.6 * uFoliage.x, uFoliage.y), h1(li)) * (1.0 - smoothstep(0.2, 0.27, length(lo))) * (1.0 - smoothstep(12.0, 60.0, d));
    floor_ = mix(floor_, mix(mix(vec3(0.62, 0.50, 0.20), vec3(0.46, 0.34, 0.20), uFoliage.y), vec3(0.48, 0.33, 0.17), h1(li + 5.5)), 0.75 * leaf);
  }
  if (d < 60.0) floor_ *= (1.0 + 0.4 * (n2(p * 7.0) - 0.5) * (1.0 - smoothstep(15.0, 60.0, d)));
  /* under the trees the eye opens to the shade */
  floor_ *= 1.0 + 0.4 * (1.0 - smoothstep(20.0, 90.0, d));
  c = mix(c, mix(floor_, can, clamp(canopy / 10.0, 0.0, 1.0)), lu.x);
  return c;
}`;
