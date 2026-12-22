/* field3d/shared/puffs.ts — smoke and flame, one look for every engine: the powder smoke of a volley, a town on fire, the plumes on a
   skyline, the smoke of a chimney and of a bivouac fire.

   A cloud is many puffs. Each is a card with a rolling, torn body: its billows are read from one small tiling noise that carries its
   own slopes, so a puff is lit as a rounded, folded thing — bright on the sun's side, blue-grey in its own shade, glowing at its thin
   edge when the sun stands behind it, red from below over a fire. It frays as it ages instead of only fading.
   Where the puffs are is each engine's own affair (a function of its clock); nothing here keeps a state. */

import * as THREE from 'three';

/** the side of the noise tile, texels; how many folds of the coarsest octave lie across it */
export const TILE = 256, FOLDS = 4;

const hash = (x: number, y: number, o: number): number => { const v = Math.sin(x * 127.1 + y * 311.7 + o * 74.7) * 43758.5453; return v - Math.floor(v); };

/** The billows at a point of the tile (u, v in 0..1), 0..1: five octaves of value noise, each wrapping at the tile's edge; the coarse
 *  ones folded (|2n−1|), which gives the cauliflower creases of smoke. */
export function billow(u: number, v: number): number {
  let sum = 0, amp = 0.5, all = 0;
  for (let o = 0; o < 5; o++) {
    const n = FOLDS << o, x = u * n, y = v * n, ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10), sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10), w = (i: number): number => ((i % n) + n) % n;
    const a = hash(w(ix), w(iy), o), b = hash(w(ix + 1), w(iy), o), c = hash(w(ix), w(iy + 1), o), d = hash(w(ix + 1), w(iy + 1), o);
    const val = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    sum += amp * (o < 3 ? 1 - Math.abs(2 * val - 1) : val); all += amp; amp *= 0.52;
  }
  return sum / all;
}

let tile: THREE.DataTexture | null = null;
/** The noise tile, baked once: r the billows, g and b their slopes (0.5 is level). Whoever draws with it calls dispose() on it when it
 *  goes: the card's memory is freed, and another engine that still needs it sends it up again by itself. */
export function puffTile(): THREE.DataTexture {
  if (tile) return tile;
  const h = new Float32Array(TILE * TILE), data = new Uint8Array(TILE * TILE * 4);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) h[y * TILE + x] = billow(x / TILE, y / TILE);
  let lo = Infinity, hi = -Infinity;
  for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const at = (x: number, y: number): number => (h[((y + TILE) % TILE) * TILE + ((x + TILE) % TILE)]! - lo) / (hi - lo);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const i = (y * TILE + x) * 4, level = (s: number): number => Math.max(0, Math.min(255, Math.round(127.5 + s * 127.5 * 6)));
    data[i] = Math.round(at(x, y) * 255);
    data[i + 1] = level((at(x + 2, y) - at(x - 2, y)) / 2); data[i + 2] = level((at(x, y + 2) - at(x, y - 2)) / 2); data[i + 3] = 255;
  }
  tile = new THREE.DataTexture(data, TILE, TILE, THREE.RGBAFormat);
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
  tile.minFilter = THREE.LinearMipmapLinearFilter; tile.magFilter = THREE.LinearFilter; tile.generateMipmaps = true;
  tile.name = 'клубы'; tile.needsUpdate = true;
  return tile;
}

/** For a fragment shader: `uniform sampler2D uPuffs` is declared here. `c` is the card's own point, −1..1, y up. */
export const PUFF_GLSL = /* glsl */ `
uniform sampler2D uPuffs;
/* the body of a puff — xyz: its face towards the eye's frame, w: how thick the smoke is there (0 at the edge). seed 0..1; age 0..1;
   roll: how far it has turned, radians; churn: how far its billows have boiled past */
vec4 puffBody(vec2 c, float seed, float age, float roll, float churn) {
  float r = length(c), a = seed * 6.2832 + roll, cs = cos(a), sn = sin(a);
  if (r >= 1.) return vec4(0., 0., 1., 0.);
  vec2 p = mat2(cs, sn, -sn, cs) * c, o = vec2(seed * 7.13, seed * 3.71);
  vec3 big = texture2D(uPuffs, p * .17 + o + vec2(0., churn * .05)).rgb, small = texture2D(uPuffs, p * .43 - o.yx + vec2(churn * .08, big.r * .12)).rgb;
  float n = big.r * .64 + small.r * .36;
  /* old smoke is torn: its thin places open first */
  float body = smoothstep(1., .3, r + (.56 - n) * 1.25) * smoothstep(1., .72, r) * smoothstep(age * .62 - .3, age * .62 + .22, n);
  vec2 slope = (big.gb - .5) * 1.5 + (small.gb - .5) * 1.1;
  slope = mat2(cs, -sn, sn, cs) * slope;
  return vec4(normalize(vec3(c * .95 - slope, sqrt(max(.06, 1. - r * r)))), body);
}
/* the light on it: \`sunV\` the way to the sun in the eye's frame; the sky lights the crowns, the ground the bellies */
vec3 puffLight(vec3 own, vec4 body, vec3 sunV, vec3 sun, vec3 sky, vec3 ground) {
  float w = clamp(.5 + .5 * dot(body.xyz, sunV), 0., 1.), against = pow(max(-sunV.z, 0.), 4.);
  vec3 air = mix(ground, sky, clamp(.5 + .5 * body.y, 0., 1.));
  return own * (air + sun * (.1 + .9 * w * w)) + sun * own * against * (1. - body.w) * 1.5;
}
/* flames in their card: x −1..1 across, y 0..1 from the root up — rgb their colour, a how much of it covers. Several tongues of uneven
   height share a card; they lean, split and let go of shreds, and their heights change slowly while the turbulence runs up through them */
vec4 flameTongue(vec2 at, float seed, float t) {
  vec2 q = vec2(at.x * .15 + seed * 5.7, at.y * .2 - t * .15 + seed * 3.3);
  float n = texture2D(uPuffs, q).r, m = texture2D(uPuffs, q * 2.6 + vec2(.37, -t * .1)).r;
  float x = at.x + ((n - .5) * 1.1 + (m - .5) * .5) * at.y, env = max(0., 1. - x * x);
  float peaks = texture2D(uPuffs, vec2(x * .19 + seed * 3.1, seed * 7.7 + t * .03)).r;
  float edge = sqrt(env) * (.12 + 1.05 * peaks * env) - at.y * (.72 + .62 * (1. - m)), heat = smoothstep(.02, .46, edge);
  float a = smoothstep(0., .13, edge) * smoothstep(0., .13, at.y - .16 * x * x + .07 * (n - .3)) * smoothstep(0., .25, env);
  vec3 c = mix(vec3(.85, .1, .01), vec3(1.25, .42, .06), smoothstep(0., .5, heat));
  return vec4(mix(c, vec3(1.5, 1.02, .42), smoothstep(.5, 1., heat)), a);
}`;
