/* What every surface of the scene asks of the light. The plates hold real light under a cube root (tools/alkali/pack.py); the page
   undoes it, adds what moves, and looks at the sum through the same film the plates were judged by (lut.webp, tools/alkali/lut.py). */
export const FLAME = [.138, .245, .164] as const;
export const CANDLE = [.52, -.55, .52] as const;

export const LIGHT = /* glsl */ `
const float PI = 3.14159265;
const vec3 FLAME = vec3(${FLAME.join(',')}), CANDLE = vec3(${CANDLE.join(',')});
/* the brightest places keep their colour: a flame is yellow, not white */
vec3 undo(vec3 c) { c = c * c * c * 12.; float k = max(c.r, max(c.g, c.b)); return k > 2.2 ? c * (2.2 + .16 * (k - 2.2)) / k : c; }
vec3 unit(vec3 a) { return a * inversesqrt(max(dot(a, a), 1e-20)); }
float sq(float x) { return x * x; }`;

/** The room about one point: a picture of all directions, soft ones in its smaller levels. */
export const AIR = /* glsl */ `
uniform sampler2D airCut, airDish;
uniform float forward, flick;
vec2 round2(vec3 d) { return vec2(.5 + atan(d.x, d.y) / (2. * PI), .5 + asin(clamp(d.z, -1., 1.)) / PI); }
vec3 airAt(vec3 d, float lod) {
  vec2 q = round2(d);
  return mix(textureLod(airCut, q, lod).rgb, textureLod(airDish, q, lod).rgb, forward);
}
/* a polished thing: the widest footprint of the pixel or of the roughness decides the level */
vec3 mirrorOf(vec3 r, float rough) {
  float spread = max(length(dFdx(r)), length(dFdy(r))) * 230.;
  float lod = max(log2(max(spread, 1e-4)), rough <= .001 ? 0. : log2(max(1., rough * rough * 420.)));
  /* a window seen in metal is bright, not blinding: the eye has got used to it */
  vec3 c = airAt(r, clamp(lod, 0., 7.)) * (1. - .62 * smoothstep(.15, .75, r.z)); return c / (1. + .55 * max(0., max(c.r, max(c.g, c.b)) - .35));
}
float ggx(float nh, float a) { float d = nh * nh * (a * a - 1.) + 1.; return a * a / (PI * d * d); }
vec3 lampOn(vec3 P) { vec3 l = FLAME - P; return vec3(1., .60, .27) * .055 * flick / (dot(l, l) + .0006); }
vec3 candleOn(vec3 P) { vec3 l = CANDLE - P; return vec3(1., .62, .31) * .62 / dot(l, l); }
/* f0: colour of the metal; skin: how much of it is dull matter with its own colour */
vec3 shine(vec3 P, vec3 n, vec3 v, vec3 f0, float rough, vec3 matter, float open) {
  float nv = max(dot(n, v), .001), a = max(rough * rough, .0025);
  vec3 r = reflect(-v, n);
  vec3 F = f0 + (max(vec3(1. - rough), f0) - f0) * pow(1. - nv, 5.);
  /* behind the viewer a candle warms the wall: metal turned that way is gold, not black */
  vec3 wall = vec3(1., .50, .18) * (.50 * exp(-6.5 * (1. - dot(r, unit(CANDLE - P)))) + .006) + vec3(.004, .005, .007) + vec3(.020, .022, .028) * smoothstep(.12, .85, r.z);
  vec3 c = (mirrorOf(r, rough) + wall * (.93 + .07 * flick)) * F * mix(1., open, .75);
  /* dull matter gathers light from half the room: no hard line where the window ends */
  vec3 t1 = unit(cross(n, vec3(.31, .17, .93)) + 1e-4), t2 = cross(n, t1);
  vec3 soft = airAt(n, 6.2) * .30 + (airAt(unit(n + t1 * .95), 6.4) + airAt(unit(n - t1 * .95), 6.4) + airAt(unit(n + t2 * .95), 6.4) + airAt(unit(n - t2 * .95), 6.4)) * .165 + airAt(unit(n + vec3(0., 0., .6)), 6.6) * .19;
  c += matter * soft * open;
  vec3 p[2]; p[0] = FLAME; p[1] = CANDLE;
  for (int i = 0; i < 2; i++) {
    vec3 l = unit(p[i] - P), h = unit(l + v), on = i == 0 ? lampOn(P) : candleOn(P);
    float nl = max(dot(n, l), 0.), nh = max(dot(n, h), 0.);
    float b = i == 0 ? a : max(a, .16);
    float k = nl * ggx(nh, b) / (4. * mix(nl * nv, 1., .35) + .02);
    c += on * (matter * nl / PI + min(k, 60.) * F * .30) * mix(1., open, .6);
  }
  return c;
}`;

/** Value noise and its sums, for grain that has to hold at any distance. */
export const NOISE = /* glsl */ `
float hash(vec3 p) { p = fract(p * .3183099 + vec3(.1, .2, .3)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float heap(vec3 p) { return .5 * noise(p) + .25 * noise(p * 2.03 + 7.) + .125 * noise(p * 4.1 + 3.) + .0625 * noise(p * 8.3); }`;
