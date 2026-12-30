import * as T from 'three';
import { COPPER } from './experiments';
import type { Air, Files, Part } from './load';

/* Light of the maps is stored as the root of light over its range; tools/lomonosov/pack.py writes the same numbers. */
export const RANGE = { day: 8, fire: 8, probe: 24 };
export const SHADES = 26;

const EXACT = /* glsl */ `
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float e3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

/** corners in a part's own box; `where` is the world matrix of the thing (three's own modelMatrix unless a hand bends it) */
/** A window: the yard all round as tools/lomonosov/yard.py drew it, two rows of half a circle, read by the way one looks and not by where the
    glass is, so that it moves as far things do; before it blown glass, no pane flat nor like its neighbour, with frost in the corners. */
const PANE = /* glsl */ `uniform sampler2D map; varying vec3 vP; centroid varying vec3 vN; varying vec2 vUv2;
  ${EXACT}
  vec3 far(vec3 d) {
    float side = d.x < 0. ? 0. : 1., a = side < .5 ? atan(-d.z, -d.x) : atan(d.z, d.x), v = (.6981 - asin(clamp(d.y, -1., 1.))) / 1.2217;
    return texture2D(map, vec2(clamp(a / 3.14159265 + .5, .0003, .9997), (side + clamp(v, .001, .999)) * .5)).rgb;
  }
  void main() {
    vec2 q = vUv2 * vec2(1.1, 1.8) - vec2(.03, .05), k = q / vec2(.34667, .34), c = floor(k), f = k - c;
    vec3 own = vec3(c, floor(vP.x * .5) * 3. + floor(vP.z * .5)), look = normalize(vP - cameraPosition);
    vec3 h = vec3(h3(own + .5), h3(own + 7.3), h3(own + 13.1)) - .5, w = vP * vec3(9., 5.5, 9.) + own;
    float s0 = e3(w), wave = .022;
    vec3 bend = vec3(e3(w + vec3(.35, 0., .35)) - s0, e3(w + vec3(0., .35, 0.)) - s0, 0.);
    vec3 d = normalize((vP - vec3(4.1, 1.6, -4.2)) + 26. * normalize(look + h * .018 + bend.xyx * wave));
    vec3 seen = far(d) * vec3(3.05, 3.17, 3.10) * (1. + h * vec3(.05, .02, .06) + h.x * .06);
    /* frost: it grows from the corners below, where the cold lead runs, in feathers */
    float low = f.y * 1.35 + .55 * abs(f.x - .5 + h.y * .5) * -1. + .28 + h.z * .5, n = e3(vP * 38.) * .6 + e3(vP * 90.) * .4;
    float feather = abs(e3(vec3(q.x * 46. + 9. * s0, q.y * 13., own.z)) - .5) * 2., rim = smoothstep(.30, .02, low + n * .28 - .10);
    float ice = rim * mix(.35, 1., smoothstep(.55, .05, feather)) * .82;
    seen = mix(seen, vec3(1.05, 1.13, 1.22) * (.72 + .5 * n), ice);
    float F = pow(1. - abs(dot(look, normalize(vN))), 5.);
    gl_FragColor = vec4(mix(seen, vec3(.16, .13, .10), F * .8), 1.);
  }`;

export const VERT = /* glsl */ `
uniform vec3 lo, span;
attribute float grain;
varying vec3 vP, vL;
centroid varying vec3 vN;
varying float vG;
varying vec2 vUv2;
invariant gl_Position;
#ifdef THREAD
uniform float wide;
#endif
#ifdef SKIN
attribute vec4 joint, weight;
uniform mat4 bones[17];
#endif
#ifdef SLEEVE
uniform mat4 upper;
uniform float elbow;
uniform vec3 sway;
varying float vFold;
${EXACT}
/* the folds of a wide sleeve gathered at the wrist: long ones down the arm, shorter ones across where it bends */
float ridge(float a) { a = 2. * a - 1.; return 1. - sqrt(a * a + .05); }
float fold(vec3 p) {
  vec2 d = normalize(p.xz + 1e-5);
  vec3 q = vec3(d * 1.9, p.y * 6.) + .45 * vec3(e3(p * 15.), e3(p * 15. + 5.), e3(p * 12. + 9.));
  /* where the linen is drawn into the band it stands in narrow gathers, which open out up the arm */
  float drawn = 1. - smoothstep(.05, .17, p.y), pleat = ridge(e3(vec3(d * 5.2, p.y * 3.4 + 11.)));
  return mix(ridge(e3(q)) * .60 + ridge(e3(q * vec3(2.1, 2.1, 1.6) + 7.)) * .28, pleat * .88, drawn * .75) + ridge(e3(p * vec3(15., 34., 15.) + 3.)) * .22;
}
#endif
void main() {
  vL = lo + position * span;
  vG = grain;
  vec4 q = vec4(vL, 1.);
  vec3 m = normal;
  #ifdef SKIN
  mat4 b = bones[int(joint.x)] * weight.x + bones[int(joint.y)] * weight.y + bones[int(joint.z)] * weight.z + bones[int(joint.w)] * weight.w;
  q = b * q; q /= q.w; m = mat3(b) * m;
  #endif
  #ifdef SLEEVE
  {
    vec3 a1 = normalize(cross(m, vec3(.3, .2, .9))), a2 = cross(m, a1);
    float amp = .0115 * smoothstep(.024, .062, vL.y), e = .0030, h = fold(vL);
    vec3 g = (a1 * (fold(vL + a1 * e) - h) + a2 * (fold(vL + a2 * e) - h)) * (amp / e);
    q.xyz += m * (h - .55) * amp; m = normalize(m - g);
    vFold = mix(1., .30 + .86 * smoothstep(.15, .85, h), smoothstep(.024, .062, vL.y));
  }
  /* a working shirt, cut no wider than it needs to be: the arm is told under it */
  q.xz *= 1. - .50 * smoothstep(.030, .115, vL.y);
  /* loose linen hangs from the arm and swings after it, most where it is widest; its upper side lies on the arm */
  q.xyz += sway * smoothstep(.030, .13, vL.y) * (.35 + .65 * smoothstep(-.6, .8, dot(normalize(vL.xz + 1e-5), normalize(sway.xz + 1e-5))));
  float bend = smoothstep(elbow - .075, elbow + .075, vL.y);
  q = mix(q, upper * q, bend); m = mix(m, mat3(upper) * m, bend);
  #endif
  #ifdef THREAD
  /* a silk is thinner than a point of the picture: drawn a point wide it neither breaks nor swims */
  q.xyz -= m * max(0., distance(cameraPosition, (modelMatrix * q).xyz) * wide - .00055);
  #endif
  vec4 p = modelMatrix * q;
  vP = p.xyz;
  vN = mat3(modelMatrix) * m;
  vUv2 = uv;
  gl_Position = projectionMatrix * viewMatrix * p;
}`;

/* What moves throws a soft shade on what stands and on what else moves: each thing is told as a few balls, and the window as a wide
   cone of light. `shade` gives x: the open sky of the surface, y: the window's light, z: the coals'. */
export const SHADE = /* glsl */ `
#define SHADES ${SHADES}
uniform vec4 balls[SHADES];
uniform int many;
uniform vec2 mine;
uniform vec3 coals;
/* a wax candle on the hearth: where its flame stands, and its strength; \`taper\` is what the things before it leave of its light */
uniform vec4 candle;
float taper = 1.;
vec3 candleAt(vec3 p, vec3 n) { vec3 d = candle.xyz - p; float r2 = dot(d, d) + .0012; return vec3(1., .60, .25) * candle.w * max(0., dot(n, d) * inversesqrt(r2) * .92 + .08) / r2 * taper; }
float block(vec3 l, float cone, vec3 v, float a) {
  float between = sqrt(max(0., 2. - 2. * dot(l, v)));
  float o = 1. - smoothstep(abs(cone - a), cone + a, between);
  return o * min(1., (a * a) / (cone * cone));
}
vec3 shade(vec3 p, vec3 n) {
  vec3 s = vec3(1.);
  vec3 w = normalize(vec3(-.80, 2.0, -1.0) - p), c = normalize(coals - p);
  vec3 t = candle.xyz - p; float tl = dot(t, t); bool lit = candle.w > 0. && tl < 2.2 && dot(t, n) > 0.; t *= inversesqrt(tl);
  for (int i = 0; i < SHADES; i++) {
    if (i >= many) break;
    vec4 b = balls[i];
    if (b.w <= 0. || (float(i) >= mine.x && float(i) < mine.y)) continue;
    vec3 v = b.xyz - p; float d2 = dot(v, v), r2 = b.w * b.w;
    if (d2 > r2 * 56.) continue;
    float ease = 1. - d2 / (r2 * 56.);
    float id = inversesqrt(max(d2, 1e-8)), a = min(b.w * id * 1.05, 1.5);
    v *= id;
    s.x *= 1. - clamp(dot(n, v) * .8 + .2, 0., 1.) * min(1., r2 / d2) * .85 * ease;
    s.y *= 1. - .90 * ease * block(w, .46, v, a);
    s.z *= 1. - .92 * ease * block(c, .22, v, a);
    if (lit && d2 < tl) taper *= 1. - .82 * ease * block(t, .07, v, a);
  }
  return s;
}
`;

/* the light of the air at a point, on a surface that looks towards n: six sides of the lattice, the finer one over the table */
export const AIR = /* glsl */ `
uniform highp sampler3D airA, airB;
uniform vec3 airLoA, airLoB, airNA, airNB;
uniform vec2 airStep;
/* a light held to one thing for a while: where, and how strong */
uniform vec4 lamp;
vec3 lampAt(vec3 p) { vec3 d = p - lamp.xyz; return vec3(1., .90, .76) * lamp.w * exp(-dot(d, d) * 34.); }
vec4 side(highp sampler3D t, vec3 g, vec3 n, float k) { return texture(t, vec3((g.xy + .5) / n.xy, (clamp(g.z, 0., n.z - 1.) + .5 + k * n.z) / (n.z * 6.))); }
vec4 six(highp sampler3D t, vec3 g, vec3 size, vec3 n) {
  g = clamp(g, vec3(0.), size - 1.);
  vec3 q = n * n;
  return side(t, g, size, n.x > 0. ? 0. : 1.) * q.x + side(t, g, size, n.y > 0. ? 2. : 3.) * q.y + side(t, g, size, n.z > 0. ? 4. : 5.) * q.z;
}
vec4 airAt(vec3 p, vec3 n) {
  vec3 a = (p - airLoA) / airStep.x, b = (p - airLoB) / airStep.y;
  vec3 e = min(a, airNA - 1. - a);
  float fine = smoothstep(-.4, 1.2, min(e.x, min(e.y, e.z)));
  vec4 c = six(airB, b, airNB, n);
  if (fine > 0.) c = mix(c, six(airA, a, airNA, n), fine);
  c.rgb += lampAt(p) * (.35 + .65 * max(0., n.y));
  return c;
}
`;

/* what stands round the scales, seen from a point of the room: the ray is carried to the walls first */
export const PROBE = /* glsl */ `
uniform sampler2D probe;
uniform float flicker;
vec3 around(vec3 p, vec3 d, float blur) {
  vec3 lo = vec3(-.64, 0., -7.995), hi = vec3(8.96, 4.4, 1.13);
  vec3 t = max((lo - p) / d, (hi - p) / d);
  vec3 q = p + d * min(min(t.x, t.y), t.z) - vec3(-.02, 1.06, -.52);
  q = normalize(mix(d * 3., q, .7));
  vec2 uv = vec2(atan(q.x, -q.z) / 6.2831853 + .5, .5 - asin(clamp(q.y, -1., 1.)) / 3.14159265);
  vec3 c = textureLod(probe, uv, blur).rgb;
  c = c * c * ${RANGE.probe.toFixed(1)};
  /* the warm part of what it mirrors breathes with the fire */
  float warm = smoothstep(1.4, 3.2, c.r / max(c.b, .003));
  return c * mix(1., flicker, warm);
}
`;

/* smooth noise out of a small block of chance numbers, one look-up a time */
export const NOISE = /* glsl */ `
uniform lowp sampler3D chance;
float n3(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture(chance, (i + f + .5) / 32.).r; }
float fbm(vec3 p) { float a = 0., k = .5; for (int i = 0; i < 4; i++) { a += k * n3(p); p = p * 2.03 + 7.1; k *= .5; } return a; }
`;

const TOOTH = /* glsl */ `
/* the same noise reckoned out in full: a look-up is too coarse for grain drawn out along a board */
${EXACT}/* finer than the map can hold: the pores of a board, threads, the tooth of clay and paper. Gone before it would shimmer. */
float shown(vec3 w) { return smoothstep(.95, .35, length(fwidth(w))); }
float tooth(vec3 p) {
  int g = int(vG + .5);
  if (g == 0) return 0.;
  if (g < 4) {
    /* long along the board, fine across it */
    vec3 w = p * (g == 1 ? vec3(.022, 1., 1.) : g == 2 ? vec3(1., 1., .022) : vec3(1., .022, 1.)) * 190., v = w * 2.7 + 9., u = w * 6.9 + 4.;
    float a = (e3(w) - .5) * .42 * shown(w), c = shown(v), k = shown(u);
    if (c > 0.) { float b = e3(v); a += ((b - .5) * .66 - smoothstep(.56, .80, b) * .52) * c; }
    if (k > 0.) { float d = e3(u); a += ((d - .5) * .55 - smoothstep(.62, .80, d) * .5) * k; }
    return a;
  }
  if (g == 4) {
    vec3 u = p * vec3(2600., 330., 2600.), v = p * vec3(330., 2600., 330.) + 5., w = p * 420.;
    return ((e3(u) - .5) * shown(u) + (e3(v) - .5) * shown(v)) * .24 + (e3(w) - .5) * .10 * shown(w);
  }
  vec3 u = p * 330., v = p * 900. + 3., w = p * 2300.;
  float su = shown(u), sv = shown(v), sw = shown(w), a = 0.;
  if (su > 0.) a += (e3(u) - .5) * su;
  if (sv > 0.) a += (e3(v) - .5) * sv;
  if (sw > 0.) a += (e3(w) - .5) * sw * .8;
  return a * (g == 5 ? .34 : g == 6 ? .09 : g == 8 ? .07 : .40);
}
`;

/* the grain catches the light: a slope read from what changes across the surface */
export const SLOPE = /* glsl */ `
vec3 sloped(vec3 n, vec3 p, float h) {
  vec3 px = dFdx(p), py = dFdy(p), r1 = cross(py, n), r2 = cross(n, px);
  float det = dot(px, r1);
  vec3 g = (dFdx(h) * r1 + dFdy(h) * r2) * .7;
  /* read four points at a time, a steep slope would come out as a row of dots: it is held low */
  g *= .055 / (.055 + length(g) / max(abs(det), 1e-12));
  return normalize(abs(det) * n - sign(det) * g);
}
`;

const SOLID = /* glsl */ `
uniform sampler2D colour, rough, day, fire;
uniform float metal;
varying vec3 vP, vL;
centroid varying vec3 vN;
varying float vG;
varying vec2 vUv2;
${PROBE}
${NOISE}
${TOOTH}
${SLOPE}
${SHADE}
#ifdef PEOPLED
${AIR}
#endif
void main() {
  vec3 base = texture2D(colour, vUv2).rgb;
  vec3 v = normalize(cameraPosition - vP), n = normalize(gl_FrontFacing ? vN : -vN);
  #if defined(HALL) && !defined(PEOPLED)
  vec3 s = vec3(1.);
  #else
  vec3 s = shade(vP, n);
  #endif
  vec3 d = texture2D(day, vUv2).rgb, f = texture2D(fire, vUv2).rgb;
  #if defined(PEOPLED) && defined(HALL)
  /* where Klementyev's things will lie in 1756 the maps keep their shade: until then the stone there has the light of the air over it */
  if (vP.y > .8 && vP.y < .9) {
    vec2 e = abs(vP.xz - vec2(2.68, -2.40)) - vec2(.19, .43);
    float bare = 1. - smoothstep(-.02, .06, max(e.x, e.y));
    if (bare > 0.) { vec4 a = airAt(vP + vec3(0., .05, 0.), vec3(0., 1., 0.)); d = mix(d, sqrt(a.rgb / ${RANGE.day.toFixed(1)}), bare); f = mix(f, sqrt(vec3(1.9, .86, .30) * a.a / ${RANGE.fire.toFixed(1)}), bare); }
  }
  #endif
  f *= f * ${RANGE.fire.toFixed(1)} * flicker * s.x * s.z;
  /* the eye soon takes some of the red out of firelight */
  f = mix(vec3(dot(f, vec3(.45, .45, .1))), f, .74);
  #ifdef HALL
  /* where little daylight comes the map's colour is only the noise of its reckoning */
  { float l = dot(d, vec3(.33)); d = mix(l * vec3(.985, 1.0, 1.015), d, smoothstep(.10, .34, l) * .6); }
  #endif
  vec3 light = d * d * ${RANGE.day.toFixed(1)} * s.x * s.y + f;
  #ifdef HALL
  /* within the thickness of the wall the whitewash stands right in the daylight: the eye still tells its brush strokes and hollows there, and does not see a white sheet */
  { float deep = max(max(-.65 - vP.x, vP.x - 8.98), max(vP.z - 1.14, -10.76 - vP.z)), in_ = vG > 4.5 && vG < 5.5 ? smoothstep(.0, .05, deep) : 0.;
    float l = dot(light, vec3(.33)), soft = l < .9 ? l : .9 + (l - .9) / (1. + (l - .9) * .9); light *= mix(1., soft / max(l, 1e-4), max(in_, .5));
    if (in_ > 0.) { vec3 q = vP + .03 * (n3(vP * 9.) - .5); float brush = n3(q * vec3(31., 11., 31.)) - .5, lay = n3(q * 5.3 + 3.) - .5, chip = smoothstep(.70, .76, n3(vP * 21. + 9.)); base *= 1. + in_ * (.30 * brush + .26 * lay - .22 * chip); } }
  #endif
  #ifdef PEOPLED
  light += lampAt(vP) * max(0., n.y) * s.x;
  light += candleAt(vP, n);
  #endif
  float r = texture2D(rough, vUv2).r;
  #ifdef PEOPLED
  /* the stone of the hearth's top has its own grain from near by, reckoned below: the finest tooth is not counted twice */
  float close = vP.x > 2.4 && vP.x < 5.9 && vP.z > -5.7 && vP.z < -1.1 && vP.y > .815 && vP.y < .885 && vG > 4.5 && vG < 5.5 && metal < .5 ? 1. - smoothstep(1.1, 2.6, distance(cameraPosition, vP)) : 0.;
  float fine = close < 1. ? tooth(vL) * (1. - close) : 0.;
  #else
  float fine = tooth(vL);
  #endif
  #ifdef PEOPLED
  /* the plaster of the walls: lime laid by hand, a sweep of the trowel and the sand in it. The stone and the bricks of the hearth are below */
  bool plain = vP.x < -.5 || vP.x > 8.88 || vP.z > 1. || vP.z < -7.9;
  if (plain && vG > 4.5 && vG < 5.5) { float near = 1. - smoothstep(1.2, 3.2, distance(cameraPosition, vP)); if (near > 0.) { vec3 q = vP + .05 * (n3(vP * 6.) - .5); float sweep = n3(q * vec3(23., 34., 23.)) - .5, sand = (n3(vP * 330.) - .5) * shown(vP * 330.), lime = (n3(vP * 95.) - .5) * shown(vP * 95.); base *= 1. + near * (.045 * sweep + .07 * lime + .12 * sand); fine += near * (.10 * sweep + .20 * lime + .28 * sand); } }
  /* close to the hearth the map has a point to several millimetres: pits, chips and hair cracks of the stone, dents and scale of the iron are reckoned here */
  { float near = 1. - smoothstep(1.1, 2.6, distance(cameraPosition, vP));
    bool iron = metal > .5 || vG < .5;
    if (near > 0. && (iron || !plain && vG > 4.5 && vG < 5.5)) {
      float w1 = n3(vP * 31.), w2 = n3(vP * 37. + 4.); vec3 w = vP + .004 * vec3(w1, w2, 1. - w1);
      float lump = n3(w * 26.) - .5, mid = (n3(w * 84. + 2.) - .5) * shown(w * 84.), small = (n3(w * 240. + 5.) - .5) * shown(w * 240.);
      if (iron) { fine += near * (lump * .34 + mid * .50 + small * .44); base = mix(base, base * vec3(1.25, .86, .62), near * .7 * smoothstep(.05, .28, mid + lump * .5)); }
      else {
        float wide = n3(w * 7.), crack = (1. - smoothstep(.0, .035, abs(n3(w * 13. + 3.) - .5))) * smoothstep(.52, .70, wide) * shown(w * 84.), pit = smoothstep(.13, .20, close > 0. ? small : n3(w * 260. + 9.) - .5) * smoothstep(-.10, .22, mid) * shown(w * 260.);
        float grit = ((close > 0. ? n3(vP * 620.) : e3(vP * 620.)) - .5) * shown(vP * 620.);
        /* the smears of the map give way to grains with an edge: dark ones, pale ones, and soot lying in the hollows */
        bool slab = vP.x > 2.4 && vP.x < 5.9 && vP.z > -5.7 && vP.z < -1.1 && vP.y > .815 && vP.y < .885;
        /* the hearth's top is of dressed stone, laid in blocks: grey under the soot, a dark seam between them */
        if (slab) { vec2 b = vec2(vP.z + 3.39, vP.x - 2.56) / vec2(.71, .575); b.x += .37 * mod(floor(b.y), 2.); vec2 id = floor(b), e = (.5 - abs(fract(b) - .5)) * vec2(.71, .575); float one = h3(vec3(id, 5.));
          float seam = 1. - smoothstep(.0014, .0042, min(e.x, e.y) + .0022 * (lump + .5) - .0010);
          base = mix(base, vec3(dot(base, vec3(.36))) * vec3(1.05, 1., .93), .80) * (1.12 + .30 * one) * (1. - .72 * seam); fine -= seam * .5; }
        base = mix(base, texture2D(colour, vUv2, slab ? 6. : 3.).rgb, (slab ? .80 : .62) * near);
        /* the slab has grains of its own, below: these are for the rest */
        if (!slab) { float g1 = n3(vP * 390. + 11.), g2 = n3(vP * 460. + 23.), g3 = n3(vP * 170. + 31.), sharp = near * shown(vP * 390.);
        base *= 1. - sharp * (.34 * smoothstep(.60, .68, g1) - .42 * smoothstep(.63, .70, g2)) - near * .26 * smoothstep(.70, .75, g3); }
        base *= 1. + near * ((slab ? .18 * (wide - .5) : .55 * (n3(w * 9. + 1.) - .5)) + .28 * lump);
        /* granular: pale feldspar, grey quartz and black mica a few millimetres across, worn level by use; soot has gone into the low places */
        if (slab) { vec3 k = vP * 176. + 2.2 * vec3(mid, small, -mid); float s1 = shown(k), one = n3(k), two = n3(k * 1.9 + 13.), low = smoothstep(.40, .66, wide * .6 + (lump + .5) * .4);
          base *= 1. + near * s1 * (.34 * smoothstep(.58, .70, one) - .40 * smoothstep(.63, .72, two) + .14 * (one - .5));
          base = mix(base, base * vec3(.42, .39, .38), near * .30 * low); }
        fine += near * (lump * .20 + mid * .34 + small * .50 + grit * .60 - crack * .34 - pit * .42);
        r += near * .10 * mid;
      }
    } }
  #endif
  #ifdef HALL
  /* the floor: square clay flags laid in sand, no two alike, worn and swept with ash */
  if (vP.y < .02 && n.y > .8) {
    vec2 q = vP.xz / .27 + .035 * vec2(n3(vP.xzy * 3.), n3(vP.zxy * 3. + 5.));
    q.x += .5 * mod(floor(q.y), 2.);
    vec2 id = floor(q), e = abs(fract(q) - .5);
    float one = h3(vec3(id, 3.)), two = h3(vec3(id, 9.)), w = length(fwidth(vP.xz)) / .27;
    float gap = smoothstep(.482 - w - .010 * two, .490 + w * .4, max(e.x, e.y) + .012 * (n3(vec3(vP.xz * 46., one)) - .5)) * (1. - smoothstep(.12, .4, w));
    base = mix(base, vec3(dot(base, vec3(.33))) * vec3(1.22, 1., .84), .6) * (.72 + .62 * one) * mix(1., .30, gap);
    fine += (n3(vP.xzz * 85.) - .5) * .30 * (1. - gap) - gap * .5;
    r = mix(r, .62, .5) + .2 * gap;
  }
  /* smoke has settled for years above the hearth and on the wall behind it, thickest where the hood lets it by */
  {
    if (vP.y > .9 || n.y < .8) { float up = smoothstep(.75, 3.1, vP.y), by = 1. - smoothstep(1.2, 5.2, distance(vP.xz, vec2(4.1, -3.3)));
    float drift = fbm(vec3(vP.x * 1.1, vP.y * .55, vP.z * 1.1)), soot = by * (.30 + .70 * up) * smoothstep(.22, .62, drift + .22 * up) * (n.y > .8 ? .35 : 1.);
    base = mix(base, vec3(dot(base, vec3(.33))) * vec3(.30, .26, .22), clamp(soot, 0., 1.) * .88); }
  }
  #endif
  /* where the map is stretched beyond its points it has no relief to give */
  float fit = smoothstep(.35, 1.1, length(fwidth(vUv2)) * 4096.);
  n = sloped(n, vP, fit * dot(base, vec3(.33)) * (metal > .5 ? .0004 : .0012) + fine * .00030);
  base *= max(.25, 1. + fine);
  r = clamp(r - fine * .35, .05, 1.);
  float nv = clamp(dot(n, v), 0., 1.);
  vec3 f0 = mix(vec3(.04), base, metal);
  vec3 F = f0 + (max(vec3(1. - r), f0) - f0) * pow(1. - nv, 5.) * .45;
  float seen = clamp(dot(light, vec3(.33)) * (metal > .5 ? 2.6 : 1.5) + (metal > .5 ? .38 : .0), 0., 1.);
  vec3 spec = around(vP, reflect(-v, n), 1.2 + r * 6.4) * F * seen;
  gl_FragColor = vec4(base * light * (1. - metal) + spec + base * light * metal * .18, 1.);
}`;

/* what glows of itself, by its heat in degrees: a dark red first, then orange, then nearly white */
export const EMBER = /* glsl */ `
vec3 ember(float t) {
  float h = clamp((t - 500.) / 760., 0., 1.), k = h * h;
  return vec3(1., .055 + .50 * h * h, .004 + .30 * k * k) * k * (1.1 + 5.2 * h);
}
`;
/* what the hand moves, and the hand: its colour, relief and hollows from maps, its light from the air where it is */
const LIVE = /* glsl */ `
uniform sampler2D colour, rough, relief;
uniform float metal, skin, lit;
#ifdef HOT
uniform float hot, seat;
${EMBER}
#endif
#ifdef CLOTH
varying float vFold;
#endif
#ifdef SKIN
uniform vec4 spot[5], fold[15];
uniform vec3 way[5], face[5];
#endif
varying vec3 vP, vL;
centroid varying vec3 vN;
varying float vG;
varying vec2 vUv2;
${PROBE}
${NOISE}
${TOOTH}
${SLOPE}
${SHADE}
${AIR}
void main() {
  vec3 base = texture2D(colour, vUv2).rgb, ra = texture2D(rough, vUv2).rgb, t = texture2D(relief, vUv2).rgb * 2. - 1.;
  vec3 v = normalize(cameraPosition - vP), g = normalize(gl_FrontFacing ? vN : -vN);
  vec3 px = dFdx(vP), py = dFdy(vP);
  vec2 ux = dFdx(vUv2), uy = dFdy(vUv2);
  vec3 q1 = cross(py, g), q0 = cross(g, px), T1 = q1 * ux.x + q0 * uy.x, B1 = q1 * ux.y + q0 * uy.y;
  float big = max(dot(T1, T1), dot(B1, B1));
  vec3 n = big > 0. ? normalize((T1 * t.x + B1 * t.y) * inversesqrt(big) * (gl_FrontFacing ? 1. : -1.) + g * t.z) : g;
  #ifdef CLOTH
  ra.g *= vFold;
  #endif
  float fine = tooth(vL);
  n = sloped(n, vP, fine * .00028);
  base *= max(.25, 1. + fine);
  float r = clamp(ra.r - fine * .3, .05, 1.);
  #ifdef SKIN
  { /* nails, and the skin folded over the joints: he is a man of forty who works with his hands */
    float h = 0., plate = 0., red = 0.;
    for (int f = 0; f < 5; f++) {
      vec3 d = vL - spot[f].xyz; if (dot(d, d) < .0009) {
        vec3 x = cross(way[f], face[f]); float w = spot[f].w; vec2 q = vec2(dot(d, x) / w, dot(d, way[f]) / (w * 1.28)); float up = dot(d, face[f]);
        /* square at the free edge, round at the root */
        float e = q.y > 0. ? pow(pow(abs(q.x), 3.) + pow(abs(q.y), 4.), .28) : length(q), on = (1. - smoothstep(.93, 1.02, e)) * step(-.0042, up);
        float moon = (1. - smoothstep(.36, .44, length(q - vec2(0., -.98)))) * on, edge = smoothstep(.80, .90, q.y) * on;
        plate = max(plate, on);
        h += on * .00016 - .00030 * exp(-pow((e - 1.03) / .055, 2.)) * step(-.0042, up) + on * .000018 * sin(q.x * 40.);
        base = mix(base, base * vec3(1.05, .93, .90) + vec3(.030, .010, .006), on * .8); base = mix(base, base * 1.10 + .03, moon * .7); base = mix(base, vec3(.62, .55, .44), edge * .75);
        base *= 1. - .42 * exp(-pow((e - 1.02) / .05, 2.)) * step(-.0042, up);
      }
      for (int k = 0; k < 3; k++) {
        vec4 j = fold[f * 3 + k]; vec3 c = vL - j.xyz; if (j.w > 0. && dot(c, c) < .0005) {
          float y = dot(c, way[f]), up = smoothstep(.0005, .0060, dot(c, face[f])), under = smoothstep(.0005, .0050, -dot(c, face[f])), x = dot(c, cross(way[f], face[f]));
          y += .0016 * (n3(vL * 420.) - .5) + x * x * 14.; float far = exp(-y * y / .0000300);
          float line = pow(.5 + .5 * cos(y * 2700.), 4.) * far; h -= (line * .00030 * up + pow(.5 + .5 * cos(y * 2100.), 9.) * far * .00026 * under) * j.w;
          red += far * up * j.w; base *= 1. - .22 * line * up * j.w;
        }
      }
    }
    base = mix(base, base * vec3(1.03, .84, .78), min(1., red) * .55);
    /* pores and the fine net of the back of the hand */
    if (plate < .5) h += (n3(vL * 1500.) - .5) * .00005 * smoothstep(.0009, .0002, length(px) + length(py));
    n = sloped(n, vP, h); r = mix(r, .24, plate);
  }
  #endif
  vec3 s = shade(vP + g * .002, g);
  /* skin lets light in: it turns the corner, reddened */
  vec4 a = airAt(vP + g * .01, normalize(mix(n, g, skin * .35)));
  /* the window is the one strong side of this light: the lattice alone is too even */
  float turned = dot(n, normalize(vec3(-.80, 2., -1.) - vP));
  vec3 day = a.rgb * s.y * mix(.30, 1.36, smoothstep(-.70, .95, turned)), fire = vec3(1.9, .86, .30) * a.a * s.z * flicker;
  fire = mix(vec3(dot(fire, vec3(.45, .45, .1))), fire, .74);
  vec3 light = ((day + fire) * s.x + candleAt(vP, n)) * mix(ra.g, 1., .12) * lit;
  if (skin > .5) {
    vec4 back = airAt(vP - g * .01, -g);
    light = mix(light, light * vec3(1.10, .97, .92), .6) + (back.rgb * s.y + vec3(1.9, .7, .2) * back.a * s.z) * vec3(.10, .025, .012) * ra.g;
  }
  float nv = clamp(dot(n, v), 0., 1.);
  vec3 f0 = mix(vec3(skin > .5 ? .028 : .04), base, metal);
  vec3 F = f0 + (max(vec3(1. - r), f0) - f0) * pow(1. - nv, 5.) * .45;
  float seen = clamp(dot(light, vec3(.33)) * (metal > .5 ? 2.4 : 1.5) + (metal > .5 ? .30 : .0), 0., 1.) * ra.g;
  vec3 spec = around(vP, reflect(-v, n), 1.2 + r * 6.4) * F * seen;
  gl_FragColor = vec4(base * light * (1. - metal) + spec + base * light * metal * .18, 1.);
  #ifdef HOT
  /* clay out of the fire glows from its foot, where the coals held it */
  gl_FragColor.rgb += ember(hot * (1. - seat * clamp(vL.y * 11., 0., 1.)) + 60. * (n3(vL * 90.) - .5)) * (.45 + .55 * ra.g);
  #endif
}`;

/* Filings and what the fire makes of them: a small hill, grain by grain. `burnt` 0 to 1, `heat` in degrees. */
export const HEAP_COLOUR = /* glsl */ `
uniform vec3 look[3];                      // fresh, half turned, burnt through (experiments.ts)
vec3 heapBase(float at, float burnt, out float shine) {
  /* bright copper dulls to brown-red first (copper(I) oxide), then to black */
  float b = clamp(burnt * 1.55 - .55 * at, 0., 1.);
  shine = 1. - smoothstep(.0, .22, b);
  vec3 c = mix(look[0], look[1], smoothstep(.02, .30, b));
  return mix(c, look[2], smoothstep(.34, .82, b));
}
vec3 glow(float heat) {
  float h = clamp((heat - 480.) / 420., 0., 1.);
  return vec3(1., .085 + .20 * h, .004 + .022 * h * h) * h * h * 2.1;
}
`;
const HEAP_V = /* glsl */ `
uniform float radius, height, rim, seed;
varying vec3 vP, vL, vN;
varying float vH;
${NOISE}
float hill(vec2 p) {
  float q = length(p) / max(radius, 1e-4), lump = n3(vec3(p * 260. + seed, seed)) * .6 + n3(vec3(p * 620., seed + 3.)) * .4;
  float edge = 1. + .16 * (n3(vec3(normalize(p + 1e-5) * 2.2, seed)) - .5);
  q /= edge;
  return height * (1. - pow(min(q, 1.), 1.7)) + (lump - .5) * min(.0032, height * .5) * smoothstep(1., .75, q) + rim * smoothstep(.55, 1.05, q) * q * q;
}
void main() {
  vec2 p = position.xz * radius * 1.12;
  float q = length(p) / max(radius, 1e-4), e = radius * .03 + 1e-5;
  float h = hill(p), hx = hill(p + vec2(e, 0.)), hz = hill(p + vec2(0., e));
  vL = vec3(p.x, h, p.y);
  vH = q;
  vec4 w = modelMatrix * vec4(p.x, h - smoothstep(1., 1.12, q) * .002, p.y, 1.);
  vP = w.xyz;
  vN = mat3(modelMatrix) * normalize(vec3(h - hx, e, h - hz));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const HEAP_F = /* glsl */ `
uniform float burnt, heat, time, sand;
varying vec3 vP, vL, vN;
varying float vH;
${PROBE}
${NOISE}
${SLOPE}
${SHADE}
${AIR}
${HEAP_COLOUR}
void main() {
  vec3 v = normalize(cameraPosition - vP), g = normalize(vN);
  float a = n3(vL * 1700.), b = n3(vL * 3400. + 7.), patchy = n3(vL * 330. + 2.) * .7 + a * .3;
  if (vH > 1.02 + (a - .5) * .25) discard;
  float shine; vec3 base = heapBase(patchy, burnt, shine);
  base *= .55 + .8 * a * (.6 + .4 * b);
  /* grains of river sand among the filings: pale, no metal in them */
  float grit = sand > 0. ? smoothstep(-.03, .03, sand - (.5 + (n3(vL * 1250. + 31.) - .5) * 1.7)) : 0.;
  base = mix(base, vec3(.50, .40, .27) * (.6 + .7 * b), grit); shine *= 1. - grit;
  vec3 n = sloped(g, vP, (a * .7 + b * .3) * .0011);
  vec3 s = shade(vP + g * .002, g);
  vec4 q = airAt(vP + g * .01, n);
  vec3 light = (q.rgb * s.y + vec3(1.7, .86, .36) * q.a * s.z * flicker) * s.x * (.5 + .5 * a) + candleAt(vP, n) * (.5 + .5 * a);
  float nv = clamp(dot(n, v), 0., 1.);
  vec3 F = mix(vec3(.03), base * 1.2, shine) + .12 * pow(1. - nv, 5.);
  vec3 c = base * light * (1. - shine * .55) + around(vP, reflect(-v, n), mix(5.2, 2.6, shine * b)) * F * clamp(dot(light, vec3(.7)), 0., 1.);
  /* it glows from within, darker where the crust is */
  c += glow(heat * (.93 + .12 * a) + 26. * (n3(vec3(vL.xz * 90., time * .5)) - .5)) * mix(1., .35 + .65 * a, .7);
  gl_FragColor = vec4(c, 1.);
}`;

const GLASS = /* glsl */ `
uniform sampler2D room;
uniform vec2 pixel;
uniform vec3 tint;
uniform float depth, own, turn, shine;
varying vec3 vP;
centroid varying vec3 vN;
varying vec2 vUv2;
${PROBE}
void main() {
  vec3 v = normalize(cameraPosition - vP), n = normalize(gl_FrontFacing ? vN : -vN);
  float nv = clamp(dot(n, v), 0., 1.);
  vec3 side = (viewMatrix * vec4(n, 0.)).xyz;
  float far = distance(cameraPosition, vP);
  vec2 uv = gl_FragCoord.xy * pixel;
  /* a thin wall bends little, a drop or a full phial turns the room over */
  vec2 bend = side.xy * mix(turn, .085, own) * (1. + 2. * (1. - nv)) / far;
  #ifdef FILL
  /* what fills a vessel is drawn before the vessel, and shows the room only as a ball of water does */
  vec3 through = around(vP, refract(-v, n, .66), 3.4) * .95 + around(vP, -v, 4.) * .15;
  #else
  vec3 through = textureLod(room, clamp(uv - bend, .002, .998), own * 1.5).rgb;
  through = mix(through, around(vP, refract(-v, n, .66), 3.) * .8, own * .55);
  #endif
  float path = depth * mix(1. + 1.8 * (1. - nv), .55 + .9 * nv, own);
  through *= pow(tint, vec3(path));
  float F = .04 + .96 * pow(1. - max(nv, .1), 5.);
  vec3 spec = around(vP, reflect(-v, n), .4) * F * 1.15;
  /* the wall seen edge on is dark, its very lip light */
  through *= 1. - .55 * smoothstep(.42, .06, nv) * (1. - own * .5);
  gl_FragColor = vec4(through + spec * shine + (shine - 1.) * .03 * (1. - nv), 1.);
}`;

const SHEET = /* glsl */ `
varying vec3 vP;
centroid varying vec3 vN;
varying vec2 vUv2;
${PROBE}
${NOISE}
void main() {
  vec3 v = normalize(cameraPosition - vP), n = normalize(vN);
  if (dot(n, v) < 0.) n = -n;
  /* blown glass is not flat: what it mirrors swims */
  n = normalize(n + .012 * vec3(sin(vP.y * 23. + vP.z * 9.), sin(vP.x * 19. + 2.), sin(vP.y * 17. + vP.x * 7.)));
  float nv = clamp(dot(n, v), 0., 1.);
  float F = .055 + .95 * pow(1. - nv, 5.);
  vec3 c = around(vP, reflect(-v, n), 1.) * F;
  float dust = .004 + .013 * smoothstep(.35, .8, fbm(vP * vec3(6., 11., 6.)));
  gl_FragColor = vec4(c + dust * vec3(.55, .6, .66), F * .5 + dust);
}`;


/** liquids that stand in a glass */
export const FILLS = new Set(['vitriol', 'pale']);

const COAL = /* glsl */ `
uniform float time, crust, blow;
varying vec3 vP;
centroid varying vec3 vN;
varying vec2 vUv2;
${NOISE}
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
  float veins = fbm(vP * mix(vP.x > 1.5 ? 38. : 62., 260., crust));
  float breath = fbm(vec3(vP.x * 9., vP.y * 9. - time * .11, vP.z * 9. + time * .07));
  float heat = smoothstep(.72, .30, veins + (breath - .5) * -.55 + crust * .06);
  heat *= .72 + .28 * clamp(1. - n.y, 0., 1.) + .25 * (1. - abs(dot(n, v)));
  vec3 c = vec3(1., .13, .008) * smoothstep(.05, .5, heat) * 1.5 + vec3(1., .42, .06) * smoothstep(.38, .95, heat) * 3.4 + vec3(1., .75, .32) * smoothstep(.85, 1.2, heat) * 3.;
  /* white ash on the coals' upper faces, black scale on the copper */
  float ash = smoothstep(.35, .85, n.y) * smoothstep(.40, .66, fbm(vP * 210.));
  c = mix(c, mix(mix(vec3(.030, .020, .016), vec3(.15, .115, .10), ash), vec3(.02, .012, .011), crust), max(ash * .7, smoothstep(.32, .12, heat)) * mix(1., .8, crust));
  /* the forge under the bellows: the red goes over to yellow and nearly white, from the middle outwards */
  if (blow > 0.) {
    float b = blow * smoothstep(.34, .05, distance(vP.xz, vec2(2.98, -1.75)) - .10 * blow);
    c = mix(c, c * 1.5 + vec3(2.6, 1.55, .72) * smoothstep(.12, .62, heat + .30 * b), b);
  }
  gl_FragColor = vec4(c, 1.);
}`;

const chance = (() => {
  const d = new Uint8Array(32 ** 3);
  let x = 20260;
  for (let i = 0; i < d.length; i++) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; d[i] = x >>> 24; }
  const t = new T.Data3DTexture(d, 32, 32, 32);
  t.format = T.RedFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
})();
export const CHANCE = { value: chance };

export function finishes(b: Files, room: T.Texture, coals: T.Vector3, sheet: T.Texture, hearth?: T.Vector3) {
  const time = { value: 0 }, flicker = { value: 1 }, pixel = { value: new T.Vector2(1, 1) }, wide = { value: .0006 }, blow = { value: 0 };
  const probe = { value: b.probe }, coal = { value: coals };
  const balls = { value: Array.from({ length: SHADES }, () => new T.Vector4(0, 0, 0, 0)) };
  const lamp = { value: new T.Vector4() }, candle = { value: new T.Vector4(0, 9, 0, 0) };
  const [A, B] = b.air as [Air, Air];
  const air = {
    airA: { value: A.map }, airB: { value: B.map }, airLoA: { value: A.lo }, airLoB: { value: B.lo }, airNA: { value: A.n }, airNB: { value: B.n },
    airStep: { value: new T.Vector2(A.step, B.step) }, lamp,
  };
  const all = { value: SHADES };
  /** of all the balls only those that can reach a piece of the room are asked about there */
  function reach(mesh: T.Mesh): void {
    const mine = Array.from({ length: SHADES }, () => new T.Vector4()), ball = mesh.geometry.boundingSphere!;
    mesh.onBeforeRender = (_r, _s, _c, _g, m) => {
      const u = (m as T.ShaderMaterial).uniforms;
      let n = 0;
      for (const b of balls.value) if (b.w > 0 && Math.hypot(b.x - ball.center.x, b.y - ball.center.y, b.z - ball.center.z) < b.w * 7.5 + ball.radius) mine[n++]!.copy(b);
      u.balls!.value = mine; u.many!.value = n; (m as T.ShaderMaterial).uniformsNeedUpdate = true;
    };
  }
  const nobody = { value: new T.Vector2(-1, -1) };
  const box = (p: Part) => ({ chance: CHANCE, lo: { value: p.geometry.userData.lo as T.Vector3 }, span: { value: p.geometry.userData.span as T.Vector3 } });
  function material(p: Part): T.Material {
    if (p.kind === 'solid' || p.kind === 'metal') {
      const m = p.set === 'c' ? b.c : p.set === 'b' ? b.b : b.a;
      return new T.ShaderMaterial({
        vertexShader: VERT, fragmentShader: SOLID, side: T.DoubleSide, defines: { ...(p.set !== 'a' ? { HALL: '' } : {}), ...(hearth ? { PEOPLED: '' } : {}) },
        uniforms: { ...box(p), ...(hearth ? air : {}), probe, flicker, candle, balls: { value: balls.value }, many: { value: SHADES }, coals: hearth && p.set !== 'a' ? { value: hearth } : coal, mine: nobody, metal: { value: p.kind === 'metal' ? 1 : 0 }, colour: { value: m.colour }, rough: { value: m.rough }, day: { value: m.day }, fire: { value: m.fire } },
      });
    }
    if (p.kind === 'fire') return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: COAL, side: T.DoubleSide, uniforms: { ...box(p), time, blow, crust: { value: 0 } },
    });
    if (p.kind === 'write') return new T.ShaderMaterial({
      vertexShader: VERT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { ...box(p), ...air, flicker, candle, balls, many: all, coals: coal, mine: nobody, ink: { value: sheet } },
      fragmentShader: /* glsl */ `uniform sampler2D ink; varying vec3 vP; centroid varying vec3 vN; varying vec2 vUv2;
        ${SHADE} ${AIR}
        void main() { vec4 c = texture2D(ink, vUv2); if (c.a < .01) discard; vec4 a = airAt(vP + vec3(0., .02, 0.), vec3(0., 1., 0.)); gl_FragColor = vec4(vec3(.05, .026, .012) * a.rgb, c.a); }`,
    });
    if (p.kind === 'yard') return new T.ShaderMaterial({ vertexShader: VERT, side: T.DoubleSide, uniforms: { ...box(p), map: { value: b.yard } }, fragmentShader: PANE });
    if (p.kind === 'sheet') return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: SHEET, side: T.DoubleSide, uniforms: { ...box(p), probe, flicker },
      transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    });
    const full = ['vitriol', 'pale', 'seaglass', 'beryl', 'ruby', 'crystal'].includes(p.mat);
    return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: GLASS, defines: FILLS.has(p.mat) ? { FILL: '' } : {}, side: full ? T.FrontSide : T.DoubleSide,
      uniforms: { ...box(p), probe, flicker, room: { value: room }, pixel, tint: { value: new T.Color(parseInt(p.tint ?? 'ffffff', 16)) }, depth: { value: full ? 1.15 : .8 }, own: { value: full ? 1 : 0 }, /* the vessel is blown thin: what lies in it is seen where it lies */ turn: { value: p.item ? .0014 : .003 }, shine: { value: p.item === 'shards' ? 5 : 1 } },
    });
  }
  const depth = (p: Part): T.Material => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'void main() { gl_FragColor = vec4(0.); }', side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, uniforms: box(p) });
  const look = { value: COPPER.matter.look.map((c) => new T.Vector3(...c)) };
  const mirror = { probe, flicker, candle, balls, many: all, coals: coal, ...air };
  /** `mine`: the balls that tell this very thing, which must not shade it */
  function live(p: Part, mine: T.Vector2, more: Record<string, T.IUniform> = {}, defines: Record<string, string> = {}, own: Pick<Files['own'], 'colour' | 'rough' | 'normal'> = b.own): T.ShaderMaterial {
    return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: LIVE, side: T.DoubleSide, defines: p.item.startsWith('sleeve') && p.kind === 'solid' ? { ...defines, CLOTH: '' } : p.item === 'pan' && p.kind === 'solid' ? { ...defines, THREAD: '' } : defines,
      uniforms: { ...box(p), ...mirror, mine: { value: mine }, wide, metal: { value: p.kind === 'metal' ? 1 : 0 }, skin: { value: defines.SKIN ? 1 : 0 }, lit: { value: p.item.startsWith('sleeve') && p.kind === 'solid' ? .72 : 1 },
        colour: { value: own.colour }, rough: { value: own.rough }, relief: { value: own.normal }, ...more },
    });
  }
  const disc = (() => {                      // rings of a flat round, for the hills
    const R = 26, S = 72, at: number[] = [0, 0, 0], ix: number[] = [];
    for (let i = 1; i <= R; i++) for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2, r = (i / R) ** .85; at.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
    for (let j = 0; j < S; j++) { ix.push(0, 1 + (j + 1) % S, 1 + j); for (let i = 0; i < R - 1; i++) { const a = 1 + i * S + j, c = 1 + i * S + (j + 1) % S; ix.push(a, c, c + S, a, c + S, a + S); } }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setIndex(ix);
    return g;
  })();
  /** a hill of filings; set radius, height, burnt and heat as it changes */
  function heap(seed: number, mine: T.Vector2) {
    const u = { ...mirror, look, chance: CHANCE, time, mine: { value: mine }, seed: { value: seed }, radius: { value: .02 }, height: { value: .005 }, rim: { value: 0 }, burnt: { value: 0 }, heat: { value: 16 }, sand: { value: 0 } };
    const m = new T.Mesh(disc, new T.ShaderMaterial({ vertexShader: HEAP_V, fragmentShader: HEAP_F, uniforms: u }));
    m.frustumCulled = false;
    return { mesh: m, u };
  }
  return { material, reach, depth, live, heap, air, lamp, candle, blow, mirror, disc, look, time, flicker, pixel, wide, balls };
}
