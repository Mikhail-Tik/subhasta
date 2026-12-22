/* field3d/room/wind.ts — the seeded numbers, the noise and the wind of a 1:1 scene: one wind for its trees, reeds, smoke and still
   water. The same numbers on every run and every device. */

const TAU = Math.PI * 2;

/* ———— seeds and noise: the same numbers on every run (no Math.random) ———— */

/** FNV-1a of a string: a scene's seed from its id. */
export function seedOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
/** mulberry32: a seeded stream in [0, 1). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const fract = (x: number) => x - Math.floor(x);
export const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** value noise on the plane: the GLSL `wn` below is the same formula */
export const wh = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export function noise2(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = wh(ix, iy), b = wh(ix + 1, iy), c = wh(ix, iy + 1), d = wh(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
export const NOISE_GLSL = /* glsl */ `
float wh(vec2 p){ return fract(sin(p.x * 127.1 + p.y * 311.7) * 43758.5453); }
float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(wh(i), wh(i + vec2(1., 0.)), f.x), mix(wh(i + vec2(0., 1.)), wh(i + vec2(1., 1.)), f.x), f.y); }`;

/** The scene's prevailing wind, a unit vector [x, z] (x east, z south): one direction for the trees, the reeds, the smoke and the
 *  ripples of still water. Seeded from the scene's id: no source gives the wind of the moment, so it is a reconstruction. */
export function windOf(sceneId: string): [number, number] {
  const a = (seedOf(sceneId + ':wind') / 4294967296) * TAU;
  return [Math.cos(a), Math.sin(a)];
}
/** The gust: the wind's strength 0.5..1 as a function of the clock (the GLSL in the tree and smoke shaders is the same). */
export const gust = (t: number): number => 0.75 + 0.15 * Math.sin(t * 0.21) + 0.1 * Math.sin(t * 0.53 + 1.3);
export const GUST_GLSL = /* glsl */ `float gust(float t){ return .75 + .15 * sin(t * .21) + .1 * sin(t * .53 + 1.3); }`;
