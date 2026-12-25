/* field3d/shared/clouds.ts — one sky of clouds for every engine: heaped fair-weather clouds on a deck above the eye and a thin veil
   far over them. They drift with the wind and slowly change their shape, both by the clock given to them, so a moment always has the
   same sky. The chunk says only where a cloud is and how the sun falls on it; the colours are the engine's own.

   clouds(ray, sun, time, cover):
     ray    the way the eye looks, a unit vector (y up)
     sun    the way to the sun, a unit vector
     time   the scene's seconds
     cover  how much of the sky is clouded: 0 clear, 1 overcast (about the share of the sky, not an exact one); from about .85 the heaps run
            together into one grey sheet with no blue left in it (L-68)
   gives
     x  how much of the sky behind is hidden, 0..1
     y  how brightly the sun lights what is seen: 0 the grey base, 1 the crown
     z  how thin the cloud is where it hides anything: there a sun behind it shines through */

/** the drift of the deck: ten metres a second at fifteen hundred metres, in heights of the deck a second */
export const CLOUD_DRIFT: readonly [number, number] = [0.0062, 0.0021];

export const CLOUDS_GLSL = /* glsl */ `
float cloudHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cloudNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(cloudHash(i), cloudHash(i + vec2(1., 0.)), f.x), mix(cloudHash(i + vec2(0., 1.)), cloudHash(i + vec2(1., 1.)), f.x), f.y);
}
vec3 clouds(vec3 ray, vec3 sun, float time, float cover) {
  float rise = smoothstep(.012, .13, ray.y);
  if (rise <= 0. || cover <= 0.) return vec3(0.);
  /* the deck, bent down towards the horizon; its small billows are left out where they would be finer than a pixel */
  vec2 q = ray.xz / (ray.y + .1) * 1.25 + vec2(${CLOUD_DRIFT[0]}, ${CLOUD_DRIFT[1]}) * 1.25 * time;
  float fine = smoothstep(.03, .3, ray.y), turn = time * .004;
  q += .55 * vec2(cloudNoise(q * .8 + 3.1), cloudNoise(q * .8 + 17.3 - turn));
  float broad = .62 * cloudNoise(q) + .38 * cloudNoise(q * 2.07 + 5.2 + turn);
  float small = .5 * cloudNoise(q * 4.3 - 1.7 * turn) + fine * (.31 * cloudNoise(q * 8.9 + 2.3 * turn) + .19 * cloudNoise(q * 18.7)) + (1. - fine) * .25;
  float mass = broad * .74 + small * .26, even = smoothstep(.84, .97, cover), edge = mix(.74, .3, cover) - .34 * even;
  float heap = smoothstep(edge, edge + .13, mass);
  /* the light: what stands towards the sun shades what lies behind it, and a thick cloud is grey below */
  vec2 way = sun.xz / (length(sun.xz) + 1e-4) * .3;
  float before = .62 * cloudNoise(q + way) + .38 * cloudNoise(q * 2.07 + 5.2 + turn + way * 2.07);
  float lit = clamp(.66 + 2.6 * (broad - before) + 1.5 * (small - .5) - .75 * smoothstep(edge + .07, edge + .34, mass), 0., 1.);
  /* a sky wholly overcast: no crowns and no bases, long dim folds, a little lighter towards the sun */
  lit = mix(lit, clamp(.36 + 1.5 * (broad - .5) + .5 * (small - .5) + .16 * dot(ray, sun), 0., 1.), even);
  /* the high veil: thin, curdled, slower than the deck; no long streaks — seen along their length they stand up like rays of light */
  vec2 h = ray.xz / (ray.y + .2) * vec2(1.5, 1.9) + vec2(.0024, .0006) * time;
  h += .9 * vec2(cloudNoise(h * .7 + 4.1), cloudNoise(h * .7 + 9.7));
  float curl = .5 * cloudNoise(h * 1.2) + .3 * cloudNoise(h * vec2(2.6, 3.4)) + .2 * mix(.5, cloudNoise(h * vec2(6.3, 9.1)), fine);
  float veil = smoothstep(.45, .85, curl) * .45 * smoothstep(.05, .3, ray.y) * min(1., 3. * cover);
  float hide = 1. - (1. - heap * mix(.96, 1., even)) * (1. - veil);
  return vec3(hide * rise, mix(.9, lit, heap / (heap + veil + 1e-3)), 4. * hide * (1. - hide));
}`;
