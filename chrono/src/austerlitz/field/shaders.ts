/* austerlitz/field/shaders.ts — BOARD AU-3: the height above Pratzen about nine in the morning: clay and dead grass underfoot, fog in the hollows below, the sky of the other place
   (austerlitz/shaders.ts) over it. Axes: x north, y up, z east; metres. The sun stands behind him on his left. */
import { BEYOND, LIDS, SKY } from '../shaders';

/** the lie of the land, from the measured grids; `flat` smooths them as land.ts height() does */
const LAND = /* glsl */ `
uniform sampler2D near_, wide_; uniform vec4 nearAt, wideAt;   /* x, z of the first point; one over the size, north and east */
uniform vec3 eye;
float spline(sampler2D t, vec2 uv) {
  vec2 n = vec2(textureSize(t, 0)), p = uv * n - .5, i = floor(p), f = p - i;
  vec2 a = f * f * f, w3 = a / 6., w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (3. * a - 6. * f * f + 4.) / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (i - .5 + w1 / g0) / n, h1 = (i + 1.5 + w3 / g1) / n;
  return (textureLod(t, h0, 0.).r * g0.x + textureLod(t, vec2(h1.x, h0.y), 0.).r * g1.x) * g0.y + (textureLod(t, vec2(h0.x, h1.y), 0.).r * g0.x + textureLod(t, h1, 0.).r * g1.x) * g1.y;
}
/* the shade of the clouds that go over */
float under(vec2 p) { vec2 q = p + sun.xz / sun.y * 1100. + vec2(6.9, 8.4) * time; return mix(.18, 1., smoothstep(.60, .40, .62 * textureLod(tile, mat2(.891, .454, -.454, .891) * q / 9400., 1.).r + .38 * textureLod(tile, mat2(.574, -.819, .819, .574) * q / 3700., 1.).r)); }
float lie(vec2 p) {
  vec2 a = ((p - nearAt.xy) * nearAt.zw).yx, b = ((p - wideAt.xy) * wideAt.zw).yx, e = min(a, 1. - a);
  float in_ = smoothstep(0., .04, min(e.x, e.y));
  return in_ <= 0. ? spline(wide_, b) : in_ >= 1. ? spline(near_, a) : mix(spline(wide_, b), spline(near_, a), in_);
}
`;
/** where dead grass stands thick and where the clay is bare; and what stands up from the smooth ground */
const SOIL = /* glsl */ `
uniform vec2 track;   /* the way that he and those before him have gone: north, east of it */
/* how much a place has been trodden: strips where they went by in crowds, never straight */
float trodden(vec2 p) {
  vec2 q = vec2(dot(p, track), dot(p, vec2(-track.y, track.x))); q.y += 5. * (textureLod(tile, vec2(q.x / 90., .31), 0.).r - .5); float a = textureLod(tile, vec2(q.x / 140. + .2, q.y / 23.), 0.).g, b = textureLod(tile, q / 11. + .7, 0.).r;
  return clamp(smoothstep(.50, .66, a + .20 * (b - .5)) + .85 * smoothstep(2.6, .4, abs(q.y - .7)) * smoothstep(.25, .60, b), 0., 1.);
}
float grassy(vec2 p) { return smoothstep(.40, .60, textureLod(tile, p / 31., 0.).r * .50 + textureLod(tile, mat2(.8, .6, -.6, .8) * p / 7.3, 0.).g * .50) * (1. - .85 * trodden(p)); }
/* a print of a boot: x how deep, y how wet the heel stands; each cell has its own foot, or none */
vec2 print_(vec2 p, float many) {
  vec2 q = vec2(dot(p, track), dot(p, vec2(-track.y, track.x))) / vec2(.46, .30), i = floor(q); vec2 r = vec2(0.);
  vec4 h = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i, vec2(39.35, 11.14)), dot(i, vec2(73.16, 52.24)), dot(i, vec2(9.15, 47.85)))) * 43758.5); if (h.x > many) return r;
  vec2 f = (q - i - .5 - .22 * (h.yz - .5)) * vec2(.46, .30); float a = (h.w - .5) * 1.1, c = cos(a), s = sin(a); f = vec2(c * f.x + s * f.y, c * f.y - s * f.x); f.y += .010 * sin(f.x * 14.);
  float sole = length(f / vec2(.148, mix(.036, .050, smoothstep(-.05, .06, f.x)))), heel = length((f + vec2(.085, 0.)) / vec2(.045, .036));
  return vec2(smoothstep(1.08, .86, sole) - .35 * exp(-pow((sole - 1.18) / .13, 2.)) + .4 * smoothstep(1.1, .8, heel), smoothstep(1., .5, heel) * step(.5, h.y));
}
/* metres: tussocks, clods, the grain of the clay; w how much of the fine is kept */
float rough(vec2 p, float w) {
  float t = textureLod(tile, p / 9.1 + .3, 0.).r, c = texture(soil, p / 2.6).r, f = texture(soil, mat2(.6, .8, -.8, .6) * p / .83).r;
  return .17 * (t - .5) + .034 * c + .013 * f * w - (w > 0. ? .030 * w * print_(p, .72 * trodden(p) + .10).x : 0.);
}
`;
/** The soil's tile: clods pressed and broken by feet, cracks between them, grit. r height, g how wet the hollow lies. */
export const SOIL_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 soil;
uvec2 mixed(uvec2 v) { v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v; }
vec2 rnd(vec2 i, vec2 period, float seed) { i = mod(i, period); return vec2(mixed(uvec2(i + 7. * seed + 1.) + uvec2(uint(seed) * 977u, uint(seed) * 131u)) & 0xffffffu) / 16777215.; }
float grad(vec2 p, float n, float seed) { vec2 i = floor(p), f = p - i, w = f * f * f * (f * (f * 6. - 15.) + 10.); float v[4]; for (int k = 0; k < 4; k++) { vec2 o = vec2(k & 1, k >> 1); float a = 6.2831853 * rnd(i + o, vec2(n), seed).x; v[k] = dot(vec2(cos(a), sin(a)), f - o); } return 1.42 * mix(mix(v[0], v[1], w.x), mix(v[2], v[3], w.x), w.y); }
/* a lump: the distance to its middle and to its neighbour's, its own number */
vec3 lump(vec2 p, float n, float seed) { vec2 i = floor(p), f = p - i; vec3 d = vec3(9., 9., 0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), h = rnd(i + o, vec2(n), seed), r = o + h - f; float q = dot(r, r); if (q < d.x) d = vec3(q, d.x, h.x); else if (q < d.y) d.y = q; } return vec3(sqrt(d.xy), d.z); }
void main() {
  vec2 warp = vec2(grad(uv * 6., 6., 3.), grad(uv * 6., 6., 5.)) * .05 + vec2(grad(uv * 24., 24., 7.), grad(uv * 24., 24., 9.)) * .014, u = uv + warp;
  float h = 0., a = .5;
  for (int k = 0; k < 4; k++) { float n = 15. * exp2(float(k)) + float(k); vec3 l = lump(u * n, n, 11. + float(k)); float up_ = smoothstep(0., .55, l.y - l.x) * (.15 + .85 * l.z * l.z) * sqrt(max(0., 1. - .9 * l.x * l.x)); h += a * up_; a *= .50; }
  float g = 0.; a = .5; for (int k = 0; k < 6; k++) { float n = 16. * exp2(float(k)); g += a * grad(uv * n, n, 21. + float(k)); a *= .62; }
  h = h * .86 + .16 * g; float low = 1. - smoothstep(.16, .42, h + .12 * grad(uv * 3., 3., 33.));
  soil = vec4(h, low, .5 + .5 * g, 1.);
}`;

const TOLD = /* glsl */ `
uniform vec3 right, up, ahead, sun, sunlight, zenith, rim, dusk; uniform vec2 wide; uniform float time;
uniform sampler2D tile, soil;
uniform vec4 fog;                /* its level, how it heaves, 1/m deep inside, 1/m of the haze above it */
`;
export const LAND_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec2 at;
${TOLD}${LAND}${SOIL}
uniform vec2 course;             /* the middle of what is drawn, half its angle */
uniform vec2 lens;               /* near and far */
out vec3 place; out float flat_;
void main() {
  float r = .35 * pow(44000. / .35, at.x), a = course.x + at.y * course.y; vec2 p = eye.xz + r * vec2(cos(a), sin(a));
  flat_ = lie(p); place = vec3(p.x, flat_ + rough(p, 0.) * (1. - smoothstep(30., 90., r)), p.y);
  vec3 v = place - eye; float z = dot(v, ahead); gl_Position = vec4(dot(v, right) / wide.x, dot(v, up) / wide.y, (z * (lens.y + lens.x) - 2. * lens.x * lens.y) / (lens.y - lens.x), z);
}`;
/** the shade of the colour he carries: how much of the sun is left behind it */
const SHADE = /* glsl */ `
uniform sampler2D dark; uniform vec3 castX, castY; uniform vec4 cast_;   /* the sun's own axes, one over half the map each way; the map's middle (relative to the eye) along them */
float behind(vec3 v, float wide_, float least, float turn) {
  vec2 m = (vec2(dot(v, castX), dot(v, castY)) - cast_.xy) * cast_.zw; if (max(abs(m.x), abs(m.y)) > 1.2) return 1.;
  float z = dot(v, sun), s = 0.;
  for (int i = 0; i < 14; i++) { float r = sqrt((float(i) + .5) / 14.) * wide_, a = turn + 2.39996 * float(i); vec4 d = textureLod(dark, (m + r * vec2(cos(a), sin(a)) * cast_.zw) * .5 + .5, 0.); s += step(z + least, d.r) * d.g; }
  return 1. - s / 14.;
}
`;
/** the shade of the men about him, from a wider map of the same kind */
const THEIRS = /* glsl */ `
uniform sampler2D dark2; uniform vec4 cast2;
float theirs(vec3 v, float least, float turn) {
  vec2 m = (vec2(dot(v, castX), dot(v, castY)) - cast2.xy) * cast2.zw; if (max(abs(m.x), abs(m.y)) > .99) return 1.;
  float z = dot(v, sun), s = 0.;
  for (int i = 0; i < 10; i++) { float r = sqrt((float(i) + .5) / 10.) * .055, a = turn + 2.39996 * float(i); s += step(z + least, textureLod(dark2, (m + r * vec2(cos(a), sin(a)) * cast2.zw) * .5 + .5, 0.).r); }
  return 1. - s / 10.;
}
`;
const TURN = /* glsl */ `
#define TURN (6.283 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))))
`;
/** the light on a thing that stands in the open: the sun, the sky over it, the pale ground under it */
const LIGHT = /* glsl */ `
vec3 shone(vec3 dye, vec3 n, float open, float lit) { return dye * (sunlight * vec3(2.9, 2.55, 2.1) * max(dot(n, sun), 0.) * lit + (zenith * .74 + rim * .60) * (.55 + .45 * n.y) * open); }
`;
export const LAND_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec3 place; in float flat_; layout(location = 0) out vec4 seen;
${TOLD}${LAND}${SOIL}${LIGHT}${SHADE}${THEIRS}${TURN}
uniform vec2 feet[16];   /* where the nearest men stand */
void main() {
  vec2 p = place.xz; float far = distance(place, eye), fine = 1. - smoothstep(12., 45., far), e = max(.0035, far * .0011);
  float w = smoothstep(40., 5., far);
  float h0 = rough(p, w), hx = rough(p + vec2(e, 0.), w), hz = rough(p + vec2(0., e), w), E = 6. + far * .02;
  vec2 big = vec2(lie(p + vec2(E, 0.)) - lie(p - vec2(E, 0.)), lie(p + vec2(0., E)) - lie(p - vec2(0., E))) / (2. * E);
  vec3 n = normalize(vec3(-big.x - (hx - h0) / e * fine, 1., -big.y - (hz - h0) / e * fine));
  vec4 s = texture(soil, p / 2.6), t = texture(soil, mat2(.6, .8, -.8, .6) * p / .83), b = texture(tile, p / 210.), m = texture(tile, p / 47. + .4);
  float g = grassy(p), hollow = smoothstep(.10, .55, s.r + .25 * t.r);
  /* heavy wet clay, darker in its hollows, paler where a clod has dried; dead grass lies over it, flattened and dirty */
  vec3 clay = mix(vec3(.060, .044, .031), vec3(.175, .130, .088), hollow * (.65 + .5 * t.b)) * (.85 + .3 * m.g);
  float mat_ = g * smoothstep(.30, .62, .5 * t.r + .5 * m.b + .25 * s.b);
  vec3 straw = mix(vec3(.150, .118, .066), vec3(.270, .222, .130), t.b) * (.75 + .5 * m.r);
  vec3 dye = mix(clay, straw, mat_ * .85); vec2 foot = far < 26. ? print_(p, .72 * trodden(p) + .10) * w : vec2(0.); dye *= 1. - .34 * max(foot.x, 0.); dye *= mix(1., .80, trodden(p) * w);
  /* farther off only strips of tillage and grass are told apart */
  vec2 q = mat2(.94, .34, -.34, .94) * p; float strip = fract(sin(floor(q.x / 38. + 3. * b.r) * 12.9 + floor(q.y / 420. + 2. * b.g) * 7.7) * 4375.5);
  vec3 away = mix(mix(vec3(.115, .088, .060), vec3(.200, .168, .098), smoothstep(.25, .75, strip)), vec3(.120, .128, .070), step(.86, strip)) * (.8 + .4 * m.r);
  dye = mix(dye, away, smoothstep(25., 160., far));
  /* rime that the sun has not reached yet */
  float rime = smoothstep(.62, .95, 1. - dot(n, sun) * 2.2) * smoothstep(.45, .7, m.g) * .30 * smoothstep(4., 20., far); dye = mix(dye, vec3(.52, .55, .58), rime);
  float lit = smoothstep(-.02, .10, dot(vec3(-big.x, 1., -big.y), sun)) * under(p) * behind(place - eye, .006 * min(far, 30.) + .02, .2, TURN) * theirs(place - eye, .25, TURN);
  float roofed = 1.; if (far < 40.) for (int i = 0; i < 16; i++) { vec2 d = p - feet[i]; roofed *= 1. - .55 * exp(-dot(d, d) * 5.) - .16 * exp(-dot(d, d) * .9); }
  vec3 c = shone(dye, n, mix(.55, 1., hollow) * roofed, lit);
  /* water in the footprints: the sky in it */
  vec3 v = normalize(place - eye); float wet = max(s.g * smoothstep(.63, .84, m.r), .8 * foot.y) * (1. - mat_) * smoothstep(60., 10., far), fr = pow(1. - max(-v.y, 0.), 5.);
  c = mix(c, mix(rim, zenith, .5) * .9, wet * (.05 + .8 * fr)); c += (rim * .45) * (1. - mat_) * .16 * fr * hollow * w;
  seen = vec4(c, log2(far));
}`;

export const GRASS_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec2 blade;      /* up along it, across */
layout(location = 1) in vec4 root;       /* north, east within the patch; two hashes */
${TOLD}${LAND}${SOIL}${SHADE}${THEIRS}
uniform vec2 lens; uniform float tall, patch_, inner; uniform vec3 wind;
out vec3 dye; out vec3 bent; out float dist_; out float up_; out float lit_;
void main() {
  vec2 p = eye.xz + ahead.xz * patch_ * .46, o = p + mod(root.xy * (patch_ / 22.) - p, patch_) - patch_ * .5; float far = distance(o, eye.xz), g = grassy(o);
  /* thinner with the distance, and each then stands for more; at the rim of the patch they sink into the ground */
  float keep = inner > 0. ? 1. : mix(1., .30, smoothstep(5., 22., far)), rimmed = 1. - smoothstep(patch_ * .40, patch_ * .5, max(abs(o.x - p.x), abs(o.y - p.y)));
  float h1 = root.z, h2 = root.w, h3 = fract(h1 * 57.3 + h2 * 13.7), h4 = fract(h1 * 113.1 + h2 * 71.9);
  float t0 = trodden(o), weed = step(.955, fract(h2 * 91.7)) * smoothstep(.45, .7, textureLod(tile, o / 13. + .4, 0.).g), long_ = (.06 + .24 * h1 * h1 + .30 * weed) * (.35 + .9 * g) * rimmed; if (far < inner * (.8 + .4 * h4) || h3 > keep || g < .02 + .8 * h4 * h4 || rimmed <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  /* the wind of many weeks has laid it one way here and another there; feet have laid it flat */
  float flow = 12.57 * textureLod(tile, o / 17. + .6, 1.).r, tuft = flow + 7. * (textureLod(tile, o / 1.9, 0.).g - .5), turn = tuft + mix(5., 1.8, smoothstep(.35, .7, textureLod(tile, o / 9., 0.).g)) * (h2 - .5), lean = (.30 + 1.3 * h4) * (1. + 2.6 * t0 + 1.4 * smoothstep(.55, .75, textureLod(tile, o / 5.3 + .1, 0.).r)) * (1. - .7 * weed); vec2 way = vec2(cos(turn), sin(turn));
  vec3 foot = vec3(o.x, lie(o) + rough(o, 0.) - .012, o.y); float u = blade.x;
  float stir = wind.z * (sin(time * 5.1 + dot(o, vec2(1.7, 2.3))) * .5 + sin(time * 8.3 + 9. * h2) * .25 + .6);
  vec2 bow = way * lean * u * u + wind.xy * stir * u * u * .6; float down = 1. / sqrt(1. + dot(bow, bow));
  vec3 q = foot + vec3(bow.x * down, u * down, bow.y * down) * long_; vec3 along = normalize(vec3(2. * bow.x, 1., 2. * bow.y)), v = q - eye;
  float z = max(dot(v, ahead), .05), width = (.0013 + .0019 * h2) * (1. - .85 * u) * (inner > 0. ? 4.5 : mix(1., 2.6, smoothstep(5., 22., far))), least = 1.1 * wide.y * z / tall, w = max(width, least * .5);
  vec3 side = normalize(cross(along, v)); q += side * blade.y * w; v = q - eye; z = dot(v, ahead);
  bent = normalize(cross(side, along)); if (dot(bent, v) > 0.) bent = -bent;
  dye = mix(vec3(.150, .112, .066), vec3(.40, .335, .215), clamp(h3 * .6 + .9 * (textureLod(tile, o / 6.1 + .2, 0.).g - .35), 0., 1.)); dye = mix(dye, vec3(.165, .155, .078), .7 * smoothstep(.55, .72, textureLod(tile, o / 11. + .5, 0.).r)); dye *= mix(.38, 1.05, u) * mix(1., .62, t0); dye = mix(dye, vec3(.20, .165, .10) * mix(.6, 1., u), 1. - min(1., width / w));
  dist_ = log2(length(v)); up_ = u; lit_ = under(o) * (far < 34. ? behind(q - eye, .006 * far + .02, .2, 6.28 * h3) * theirs(q - eye, .25, 6.28 * h3) : 1.);
  gl_Position = vec4(dot(v, right) / wide.x, dot(v, up) / wide.y, (z * (lens.y + lens.x) - 2. * lens.x * lens.y) / (lens.y - lens.x), z);
}`;
export const GRASS_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec3 dye; in vec3 bent; in float dist_; in float up_; in float lit_; layout(location = 0) out vec4 seen;
${TOLD}${LIGHT}
void main() { /* a blade thinner than a point is told from beside itself: what is told there is kept within bounds */ vec3 dye = clamp(dye, 0., .42); float up_ = clamp(up_, 0., 1.), lit_ = clamp(lit_, 0., 1.); vec3 n = normalize(bent + vec3(0., .8, 0.)); float through = max(-dot(bent, sun), 0.); seen = vec4(min(vec3(1.2), shone(dye, n, .35 + .65 * up_, (.25 + .75 * up_) * lit_) + dye * sunlight * through * 1.6 * up_ * lit_), dist_); }`;

/** Far people: lit pictures of living men's movement (tools/austerlitz/men.py), each a whole man on the ground where run.ts puts him. */
export const MEN_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec2 corner;     /* −1..1 across, 0..1 up */
layout(location = 1) in vec4 man;        /* north, east; the picture now and the next */
layout(location = 2) in vec3 more;       /* how far between them, his height as a share, his own shade */
${TOLD}${LAND}${SOIL}
uniform vec2 lens; uniform vec4 sheet;   /* cells across and down; how high a cell is, metres, and how much of it lies under the feet */
out vec4 at_; out float mix_; out float dist_; out float lit_;
void main() {
  float h = sheet.z * more.y; vec3 foot = vec3(man.x, lie(man.xy) + rough(man.xy, 0.), man.y), side = normalize(vec3(right.x, 0., right.z)), q = foot + side * corner.x * h * .5 + vec3(0., corner.y * h - sheet.w * more.y, 0.), v = q - eye;
  vec2 c = vec2(corner.x * .5 + .5, 1. - corner.y); at_ = vec4((vec2(mod(man.z, sheet.x), floor(man.z / sheet.x)) + c) / sheet.xy, (vec2(mod(man.w, sheet.x), floor(man.w / sheet.x)) + c) / sheet.xy); mix_ = more.x;
  float z = max(dot(v, ahead), .05); dist_ = log2(length(v)); lit_ = more.z * mix(.55, 1., under(man.xy)); gl_Position = vec4(dot(v, right) / wide.x, dot(v, up) / wide.y, (z * (lens.y + lens.x) - 2. * lens.x * lens.y) / (lens.y - lens.x), z);
}`;
export const MEN_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec4 at_; in float mix_; in float dist_; in float lit_; uniform sampler2D men; layout(location = 0) out vec4 seen;
void main() { vec4 a = texture(men, at_.xy), b = texture(men, at_.zw), c = vec4(mix(a.rgb * a.a, b.rgb * b.a, mix_), mix(a.a, b.a, mix_)); if (c.a < .5) discard; c.rgb /= c.a; seen = vec4(c.rgb * c.rgb * lit_, dist_); }`;

/** Things that stand and lie on the field (things.ts). */
export const THING_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec3 spot; layout(location = 1) in vec3 face; layout(location = 2) in vec4 paint; layout(location = 3) in vec2 stand;   /* from its own place on the ground; its colour, and how much it shines */
${TOLD}${LAND}${SOIL}${SHADE}
uniform vec2 lens; out vec3 n; out vec3 v; out vec4 dye; out float open_; out float lit_;
void main() {
  /* what lies follows the ground under it; what stands keeps its own level */
  vec2 p = stand + spot.xz; float flat_ = smoothstep(.55, .25, abs(spot.y)); vec3 q = vec3(p.x, mix(lie(stand) + rough(stand, 0.), lie(p) + rough(p, 0.), flat_) + spot.y, p.y); v = q - eye; n = face; dye = paint; open_ = smoothstep(-.05, .35, spot.y); lit_ = under(stand) * behind(v, .03, .2, 1.);
  float z = dot(v, ahead); gl_Position = vec4(dot(v, right) / wide.x, dot(v, up) / wide.y, (z * (lens.y + lens.x) - 2. * lens.x * lens.y) / (lens.y - lens.x), z);
}`;
export const THING_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec3 n; in vec3 v; in vec4 dye; in float open_; in float lit_; layout(location = 0) out vec4 seen;
${TOLD}${LIGHT}
void main() {
  vec3 e = -normalize(v), m = normalize(n); if (dot(m, e) < 0.) m = -m; vec3 h = normalize(sun + e), r = reflect(-e, m); float g = texture(tile, (v.xz + v.y) * 1.7).g;
  vec3 c = shone(dye.rgb * (.72 + .55 * g), m, mix(.45, 1., open_), lit_) + dye.a * (sunlight * 2.6 * lit_ * pow(max(dot(m, h), 0.), 40.) * 1.6 + mix(vec3(.06), zenith * .5 + rim * .6, smoothstep(-.2, .4, r.y)) * .5) * mix(vec3(1.), dye.rgb * 2.2, .7);
  seen = vec4(c, log2(length(v)));
}`;

/** What he carries. The silk is told by silk.ts in his own axes from the eye; the staff in its own (staff.ts), laid where his arms hold it. */
const HOLD = /* glsl */ `
uniform vec3 bodyRight, bodyAhead, staffTop, staffDown;   /* his course on the ground; the point of the staff's head from the eye and the way down it, in his axes */
uniform vec3 nod;               /* how far his head is from its even way at this step, in his axes */
vec3 fromHis(vec3 p) { return bodyRight * p.x + vec3(0., p.y, 0.) + bodyAhead * p.z; }
`;
const HELD_IN = /* glsl */ `
layout(location = 0) in vec3 spot; layout(location = 1) in vec3 face; layout(location = 2) in vec3 thing;
uniform float silk;
void lay(out vec3 p, out vec3 n) {
  if (silk > .5) { p = fromHis(spot - nod); n = fromHis(face); return; }
  /* the leaf stands in the plane of the silk's upper edge as it hangs */
  vec3 y = staffDown, x = normalize(cross(y, vec3(0., 0., 1.))), z = cross(x, y);
  p = fromHis(staffTop - nod + x * spot.x + y * spot.y + z * spot.z); n = fromHis(x * face.x + y * face.y + z * face.z);
}
`;
export const HELD_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
${TOLD}${HOLD}${HELD_IN}
uniform vec2 lens2; out vec3 v; out vec3 n; out vec3 what;
void main() { lay(v, n); what = thing; float z = dot(v, ahead); gl_Position = vec4(dot(v, right) / wide.x, dot(v, up) / wide.y, (z * (lens2.y + lens2.x) - 2. * lens2.x * lens2.y) / (lens2.y - lens2.x), z); }`;
export const DARK_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
uniform vec3 sun; ${HOLD}${HELD_IN}
uniform vec3 castX, castY; uniform vec4 cast_; out float deep; out vec3 what;
void main() { vec3 v, n; lay(v, n); what = thing; deep = dot(v, sun); gl_Position = vec4((vec2(dot(v, castX), dot(v, castY)) - cast_.xy) * cast_.zw, -deep / 40., 1.); }`;
export const DARK_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in float deep; in vec3 what; uniform float silk; uniform sampler2D leaf; layout(location = 0) out vec4 seen;
/* silk lets a quarter of the sun through */
void main() { if (silk < .5 && what.z > 1.5 && textureLod(leaf, what.xy, 0.).a < .5) discard; seen = vec4(deep, silk > .5 ? .78 : 1., 0., 1.); }`;
export const HELD_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec3 v; in vec3 n; in vec3 what; layout(location = 0) out vec4 seen;
${TOLD}${SHADE}${TURN}${HOLD}
uniform vec3 eye; uniform float silk; uniform vec3 staffAxis; uniform sampler2D eagle, leaf, band;
vec3 round_(vec3 m) { return mix(vec3(.085, .070, .046), zenith * .55 + rim * .62, smoothstep(-.35, .55, m.y)); }   /* what lies on that side of a thing: sky above, the dun field below */
float shine(vec3 m, vec3 l, vec3 e, float r) { vec3 h = normalize(l + e); float c = max(dot(m, h), 0.), a = r * r, d = c * c * (a * a - 1.) + 1.; return a * a / (3.1416 * d * d) * .25 / max(.12, max(dot(m, e), .1)); }
void main() {
  vec3 e = -normalize(v), m = normalize(n), S = sunlight * vec3(2.9, 2.55, 2.1), c;
  if (silk > 1.5) {
    /* silver thread, worked in zigzags; the tassel's fringe */
    vec4 g = texture(band, what.xy); if (g.a < .03) discard; if (dot(m, e) < 0.) m = -m; m = normalize(m + fromHis(vec3(1., 0., 0.)) * (what.x - .5) * 1.5); float lit = behind(v, .006, .05, TURN), on = max(dot(m, sun), 0.) * lit;
    c = vec3(.50, .485, .45) * (.10 + .95 * g.r) * (S * on * .9 + round_(m)) + vec3(.6, .58, .54) * g.r * g.r * (S * shine(m, sun, e, .38) * on * .5 + round_(reflect(-e, m)) * .25); seen = vec4(c * g.a, g.a); return;
  }
  if (silk > .5) {
    /* metres down the staff and away from it; the fine creases of a cloth long rolled up, the ribs of the damask */
    vec2 p = what.xy; float side = dot(m, e) < 0. ? -1. : 1.; vec3 du = normalize(dFdx(v) * dFdy(p.y) - dFdy(v) * dFdx(p.y)), dw = normalize(dFdy(v) * dFdx(p.x) - dFdx(v) * dFdy(p.x)); du *= sign(dFdx(p.x) * dFdy(p.y) - dFdy(p.x) * dFdx(p.y)); dw *= sign(dFdx(p.x) * dFdy(p.y) - dFdy(p.x) * dFdx(p.y));
    float s = .004; vec2 q = p * vec2(.34, .23) + .17; float k0 = textureLod(tile, q, 1.).g + .5 * textureLod(tile, q * 2.7, 1.).g, kx = textureLod(tile, q + vec2(s, 0.), 1.).g + .5 * textureLod(tile, (q + vec2(s, 0.)) * 2.7, 1.).g, ky = textureLod(tile, q + vec2(0., s), 1.).g + .5 * textureLod(tile, (q + vec2(0., s)) * 2.7, 1.).g;
    vec2 seam = abs(vec2(abs(p.x - .711) , abs(p.y - .711)) ); float corner_ = min(min(p.x, 1.422 - p.x), min(p.y, 1.422 - p.y)), band = .284 - .156 * corner_ / .5;
    vec2 o = vec2(p.x < .711 ? p.x : 1.422 - p.x, p.y < .711 ? p.y : 1.422 - p.y); float off = band - abs(o.x - o.y), mid = length(p - .711), aa = max(length(fwidth(p)), .0004);
    /* where two silks are sewn together the seam draws them a little */
    float drawn_ = exp(-pow(off / .006, 2.)) + exp(-pow((mid - .262) / .006, 2.)) + step(0., off) * exp(-pow((o.x - o.y) / .005, 2.));
    m = normalize(m + (du * (k0 - kx) + dw * (k0 - ky)) * .26 + (du * sin(p.y * 520.) * .05 + dw * sin(p.x * 470. + .6) * .05) * step(.262, mid) * drawn_);
    vec3 f = m * side;
    vec3 white = vec3(.50, .465, .385), dye = mix(white, o.x > o.y ? vec3(.36, .125, .130) : vec3(.150, .240, .325), smoothstep(-aa, aa, off) * step(.262, mid));
    vec4 em = texture(eagle, (p - .711) / .528 * vec2(1., 1.) + .5); vec2 r = (p.yx - .711) / .528 + .5; em = texture(eagle, vec2(r.x, r.y)); float paint = em.a * step(mid, .268); dye = mix(dye, mix(em.rgb * em.rgb, vec3(.42, .34, .25), .16) * .80, paint * (1. - .22 * smoothstep(.70, .95, texture(tile, p * 6.3).g)));
    float worn = texture(tile, p * .7 + .3).r, dirt = texture(tile, p * 1.9 + .6).g; dye *= 1. - .10 * smoothstep(.45, .8, worn) - .05 * smoothstep(.5, .9, dirt); dye = mix(dye, vec3(.23, .185, .13), .55 * smoothstep(1.05, 1.42, p.y + .35 * (dirt - .5)) * smoothstep(.45, .75, worn));
    /* gros de Tours: a fine rib across the cloth, a little over a millimetre, the warp thin over a thick weft; no two wefts quite alike. Close by the ribs are told one by one, farther off only
       as a dull lustre that goes with them */
    float rib = p.y * 5240. + .9 * sin(p.x * 31. + 4. * k0), near2 = smoothstep(.0011, .0003, aa), slub = textureLod(tile, vec2(p.x * .8, p.y * 41.), 0.).g - .5; dye *= 1. + near2 * (.10 * sin(rib) + .07 * sin(p.x * 9100.) * (.5 + .5 * sin(rib))) + .07 * slub * smoothstep(.004, .0008, aa);
    m = normalize(m + du * (.30 * cos(rib) * near2 + .07 * slub)); f = m * side;
    /* rubbed along the folds in which it lay in its case, and thin at the edge that beats in the wind */
    float lay_ = min(abs(fract(p.x / .356 + .5) - .5), 1.) * .356, rubbed = exp(-pow(lay_ / .006, 2.)) * smoothstep(.35, .7, texture(tile, p * vec2(1.3, 2.9)).r) + .8 * smoothstep(1.34, 1.42, p.x) * smoothstep(.4, .7, dirt); dye = mix(dye, dye * 1.18 + .02, .5 * rubbed); dye *= 1. - .22 * drawn_;
    float lit = behind(v, .012, .035, TURN), fold = clamp(1. + 26. * what.z * side, .42, 1.12), on = dot(f, sun);
    /* the sun on this side of it, or through it from the other; the sky and the field on both */
    /* through a single silk the light comes in the silk's own colour, deeper than on its face; where it is sewn double, or painted, hardly at all */
    float thin = mix(.46, .10, paint) * (1. - .55 * drawn_) * (1. + .35 * rubbed + .25 * slub); vec3 through = pow(dye, vec3(1.25)) * 1.5 * S * max(-on, 0.) * thin * mix(.40, 1., lit);
    c = dye * (S * max(on, 0.) * lit * .86 + round_(f) * fold * .92 + round_(-f) * .16) + through;
    float rough_ = mix(.52, .32, paint); c += S * lit * max(on, 0.) * shine(f, sun, e, rough_) * .15 + round_(reflect(-e, f)) * fold * (.06 + .34 * pow(1. - max(dot(f, e), 0.), 4.));
    /* the hem that flies has lost some threads */
    float edge_ = 1.4215 - .010 * smoothstep(.50, .80, texture(tile, vec2(p.y * 1.7, .2)).r) * (.4 + .6 * texture(tile, vec2(p.y * 19., .6)).g), a_ = clamp((edge_ - p.x) / aa + .5, 0., 1.); if (a_ < .02) discard; seen = vec4(c * a_, a_); return;
  }
  float leafy = 1.; if (dot(m, e) < 0. && what.z > 1.5) m = -m; float lit = behind(v, .006, .03, TURN), on = max(dot(m, sun), 0.) * lit;
  if (what.z > 1.5) {
    vec4 g = texture(leaf, what.xy); leafy = clamp((g.a - .5) / max(fwidth(g.a), .02) + .5, 0., 1.); leafy = mix(leafy, g.a, smoothstep(1.5, 5., length(fwidth(what.xy)) * 512.)); if (leafy < .02) discard; float s = .006; vec2 d = vec2(textureLod(leaf, what.xy + vec2(s, 0.), 0.).r - textureLod(leaf, what.xy - vec2(s, 0.), 0.).r, textureLod(leaf, what.xy + vec2(0., s), 0.).r - textureLod(leaf, what.xy - vec2(0., s), 0.).r);
    vec3 x = normalize(cross(m, vec3(0., 1., 0.))); m = normalize(m + 1.2 * (x * d.x + cross(m, x) * d.y)); on = max(dot(m, sun), 0.) * lit;
    vec3 gold = vec3(.83, .56, .22) * (.45 + .75 * g.r); c = gold * (S * (on * .42 + shine(m, sun, e, .34) * on * .9) + round_(reflect(-e, m)) * .95 + round_(m) * .25);
  } else if (what.z > .5) {
    float d = texture(tile, vec2(what.y * 3., what.x * .4)).g; m = normalize(m); vec3 gold = vec3(.83, .56, .22) * (1. - .45 * smoothstep(.45, .8, d)); c = gold * (S * (on * .40 + shine(m, sun, e, .28) * on) + round_(reflect(-e, m)) * .9 + round_(m) * .25);
  } else {
    /* black paint on ash, rubbed to the wood where hands have held it; the silk's sleeve nailed over its upper part with small brass nails (drawing 1224) */
    float y = what.y - .244, a = what.x; vec4 g = texture(tile, vec2(y * 1.3, a * .30)), h = texture(tile, vec2(y * 2.1, a * .12 + .2)); float bare = smoothstep(.62, .84, g.a * .6 + h.g * .5) * (.25 + .65 * smoothstep(1.35, 1.9, y)), sleeve = step(y, 1.424) * smoothstep(.001, .003, y);
    vec3 dye = mix(vec3(.024, .021, .020), vec3(.30, .21, .125) * (.7 + .6 * g.a), bare * .8); 
    vec3 cloth = vec3(.50, .465, .385);   /* the sleeve goes by the colour of the cross, all of it (p. 42) */
    float pull = sin(y / .083 * 6.283 + 2.5 * sin(a * 6.283) + 3. * g.r) * .5 + (h.g - .5) * 1.6; m = normalize(m + sleeve * staffAxis * pull * .30); on = max(dot(m, sun), 0.) * lit;
    dye = mix(dye, cloth * (.80 + .3 * g.g) * (1. - .3 * smoothstep(.55, .85, h.r)), sleeve);
    float r = mix(.52, .8, sleeve) + .16 * (h.g - .5); c = dye * (S * on + round_(m)) + (S * shine(m, sun, e, r) * on + round_(reflect(-e, m)) * (.03 + .30 * pow(1. - max(dot(m, e), 0.), 5.))) * mix(1., .25, sleeve) * .7;
    float n_ = y / .083, f = (fract(n_) - .5) * .083; vec2 q = vec2(f, (fract(a * 2.) - .5) * .055); float nail = sleeve * smoothstep(.0046, .0036, length(q)); c = mix(c, vec3(.70, .47, .19) * (S * on * .6 + round_(m) * 1.1 + S * on * smoothstep(.0025, .0, length(q - .0012)) * .8), nail);
  }
  seen = vec4(c * leafy, leafy);
}`;

/** Living men (flesh.ts): a dressed body, each bone laid where the recording has it, mixed between two of its pictures. The clothes are told by the place on the body as it stands at rest. */
const LIMBS = /* glsl */ `
layout(location = 0) in vec4 rest; layout(location = 1) in vec4 face; layout(location = 2) in vec4 bone; layout(location = 3) in vec4 hang; layout(location = 4) in float kind; layout(location = 8) in vec2 sheet_;
uniform highp sampler2D limbs;   /* a row for a picture, three points for a bone */
void moved(float r0, float r1, float k, vec3 q, out vec3 p, out vec3 n) {
  vec4 a = vec4(0.), b = vec4(0.), c = vec4(0.); ivec2 r = ivec2(int(r0 + .5), int(r1 + .5));
  for (int i = 0; i < 4; i++) { float w = hang[i]; if (w <= 0.) continue; int x = 3 * int(bone[i] + .5);
    a += w * mix(texelFetch(limbs, ivec2(x, r.x), 0), texelFetch(limbs, ivec2(x, r.y), 0), k); b += w * mix(texelFetch(limbs, ivec2(x + 1, r.x), 0), texelFetch(limbs, ivec2(x + 1, r.y), 0), k); c += w * mix(texelFetch(limbs, ivec2(x + 2, r.x), 0), texelFetch(limbs, ivec2(x + 2, r.y), 0), k); }
  vec4 o = vec4(q, 1.); p = vec3(dot(a, o), dot(b, o), dot(c, o)); n = vec3(dot(a.xyz, face.xyz), dot(b.xyz, face.xyz), dot(c.xyz, face.xyz));
}
`;
const THEM = /* glsl */ `
layout(location = 5) in vec4 man; layout(location = 6) in vec4 play; layout(location = 7) in vec4 look;
uniform float cap;
void there(out vec3 v, out vec3 n, out vec3 q) {
  q = rest.xyz * (32767. / 16000.); vec3 p, m, r = q; if (cap > .5 && look.z != 0.) { float s = sin(look.z), c = cos(look.z); r -= vec3(0., 1.70, .03); r = vec3(c * r.x - s * r.y, s * r.x + c * r.y, r.z) + vec3(0., 1.705, .03); }
  moved(play.x, play.y, play.z, r, p, m); p *= man.w; p.xz *= 1.; vec2 f = vec2(cos(man.z), sin(man.z)), l = vec2(f.y, -f.x);
  vec2 g = man.xy + l * p.x + f * p.z; v = vec3(g.x, lie(man.xy) + rough(man.xy, 0.) - .02 + p.y, g.y) - eye; n = vec3(l.x * m.x + f.x * m.z, m.y, l.y * m.x + f.y * m.z);
}
`;
/** what a man wears, by the place on him: cloth and leather, buttons, whiskers. x left, y up, z before him */
const DRESS = /* glsl */ `
in vec3 v; in vec3 n; in vec3 q; in vec4 its; in float kind_;
/* what is not there: a soldier's coat of 1805 ends at the waist before and has two short tails behind */
bool gone_() { if (kind_ > .5) return false; float low = .985 - q.y; return low > 0. && (q.z > -.035 - .10 * low || q.y < .60 || abs(q.x) < .012 + .05 * low); }
vec3 noise3(vec3 p) { return vec3(texture(tile, p.xy).g, texture(tile, p.yz + .3).g, texture(tile, p.zx + .6).g) - .5; }
vec3 dressed(inout vec3 m, inout float gloss, vec3 e) {
  float own = its.x, who = its.y, grain = texture(tile, q.xy * 2.3 + own + q.z).g, big = texture(tile, q.xy * .7 + own * 3. + q.z * .4).r; gloss = .03; vec3 c;
  m = normalize(m + .10 * noise3(q * 3.1 + own));
  float arm = clamp(dot(q - vec3(sign(q.x) * .355, 1.208, .019), vec3(sign(q.x) * -.133, -.126, .188) * vec3(-1., 1., 1.)) / .0689, -1., 2.);   /* elbow 0, wrist 1 */
  if (kind_ < .5) {
    vec3 cloth = who < .5 ? vec3(.026, .044, .031) : who < 1.5 ? vec3(.030, .046, .034) : who < 2.5 ? vec3(.024, .034, .078) : vec3(.026, .046, .034), trim = who < .5 ? vec3(.42, .33, .17) : who < 1.5 ? vec3(.016) : who < 2.5 ? vec3(.30, .035, .03) : vec3(.24, .03, .028);
    c = cloth * (.8 + .5 * grain) * (.85 + .4 * own); c = mix(c, vec3(.10, .078, .055), .30 * smoothstep(.45, .8, big) * smoothstep(1.3, .7, q.y)); m = normalize(m + .16 * noise3(q * 11.));
    float inner = smoothstep(.20, .17, abs(q.x)), front = step(.02, q.z) * inner;
    if (q.y > 1.462 && abs(q.x) < .15) c = trim * (.8 + .4 * grain);
    if (arm > .62 && abs(q.x) > .3) { float edge = smoothstep(.66, .67, arm); c = who > 2.5 ? c * mix(1., .5, smoothstep(.012, .0, abs(arm - .668))) + trim * .55 * smoothstep(.0045, .0025, abs(arm - .678)) : mix(c, trim * (.8 + .4 * grain), edge); m = normalize(m + vec3(0., .4, 0.) * exp(-pow((arm - .668) / .010, 2.))); }
    if (who > 1.5 && who < 2.5 && front > .5 && abs(q.x) < .085) c = vec3(.40, .38, .33) * (.85 + .3 * grain);
    /* two rows of brass buttons */
    if (front > .5 && q.y > 1.0 && q.y < 1.42) { float y = (fract(q.y / .066) - .5) * .066, x = abs(q.x) - .058 - .05 * (q.y - 1.); float b = smoothstep(.0105, .0085, length(vec2(x, y))); c = mix(c, vec3(.55, .38, .14), b); gloss = max(gloss, .8 * b); c *= 1. - .4 * smoothstep(.015, .010, length(vec2(x, y + .003))) * (1. - b); }
    if (who < 2.5) {
      /* the pouch belt over the left shoulder, the sword's belt about the waist */
      float d = abs(dot(q.xy - vec2(.135, 1.46), normalize(vec2(.49, -.305)))), w = abs(q.y - 1.005); if (who > .5 && who < 1.5) d = 1.;
      float s = max(smoothstep(.033, .030, d) * inner, smoothstep(.026, .023, w) * step(abs(q.x), .23)); c = mix(c * (1. - .35 * smoothstep(.045, .033, d) * inner), vec3(.44, .42, .37) * (.82 + .3 * grain) * (1. - .3 * smoothstep(.5, .8, big)), s);
    }
    if (q.y < .985 && dot(m, e) > 0. && abs(q.x) > .15) c = mix(c, trim, .0);
  } else if (kind_ < 1.5) { c = (who < 1.5 && who > .5 ? vec3(.20, .195, .185) : vec3(.36, .345, .305)) * (.8 + .4 * grain); c = mix(c, vec3(.13, .10, .07), clamp(.25 + .75 * smoothstep(.75, .35, q.y + .3 * (big - .5)), 0., .8)); m = normalize(m + .25 * noise3(q * 5.)); }
  else if (kind_ < 2.5) { c = mix(vec3(.018, .016, .015), vec3(.12, .09, .062), smoothstep(.34, .02, q.y + .25 * (big - .5)) * .85); gloss = .12; }
  else if (kind_ < 3.5) {
    c = mix(vec3(.40, .235, .165), vec3(.33, .175, .115), fract(own * 5.3)) * (.9 + .2 * grain); vec3 hair = its.w > .5 ? vec3(.27, .085, .022) : mix(vec3(.045, .028, .018), vec3(.20, .135, .070), fract(own * 11.7) * fract(own * 3.1));
    if (q.y > 1.45) {
      /* red with frost and running; the eyes; whiskers down to the ear's lobe, a moustache on the older ones, two days' beard */
      c = mix(c, vec3(.44, .15, .11), .55 * exp(-dot((vec3(abs(q.x), q.yz) - vec3(.042, 1.602, .118)) / vec3(.026, .022, .05), (vec3(abs(q.x), q.yz) - vec3(.042, 1.602, .118)) / vec3(.026, .022, .05))) + .45 * exp(-pow(length((q - vec3(0., 1.604, .168)) / vec3(.018, .02, .03)), 2.)));
      vec2 i = vec2(abs(q.x) - .0295, q.y - 1.640); float ball = smoothstep(1., .8, length(i / vec2(.0135, .0062))) * step(.10, q.z); c = mix(c, vec3(.46, .43, .40), ball); c = mix(c, vec3(.03, .025, .02), smoothstep(.0062, .0048, length(i)) * step(.10, q.z)); c *= 1. - .45 * smoothstep(1.5, 1., length((i - vec2(0., .001)) / vec2(.0165, .0105))) * (1. - ball) * step(.10, q.z);
      float brow = smoothstep(1., .6, length((i - vec2(.002, .0165 - .10 * abs(i.x))) / vec2(.021, .0042))) * step(.10, q.z), jaw_ = smoothstep(1.585, 1.555, q.y) * smoothstep(.0, .05, q.z), lip = smoothstep(1., .7, length((q.xy - vec2(0., 1.5625)) / vec2(.024, .0062))) * step(.12, q.z);
      float scalp = max(smoothstep(.030, .012, q.z) * smoothstep(1.565, 1.585, q.y), max(smoothstep(1.685, 1.695, q.y), smoothstep(1.575, 1.59, q.y) * smoothstep(.052, .044, q.z) * step(.055, abs(q.x)))) * (1. - smoothstep(.008, .0, abs(q.z - .012)) * 0.);
      float tache = step(.45, fract(own * 9.1)) * smoothstep(1., .75, length((vec2(abs(q.x), q.y) - vec2(.016, 1.578 - .25 * max(abs(q.x) - .01, 0.))) / vec2(.024, .0068))) * step(.12, q.z);
      c = mix(c, hair, .20 * jaw_); c = mix(c, vec3(.34, .12, .10), .5 * lip); c = mix(c, hair * (.7 + .6 * texture(tile, vec2(q.x * 9., q.z * 9. + q.y)).g), max(max(brow * .8, tache * .85), scalp)); gloss = mix(.10, .03, scalp);
    } else c = mix(c, vec3(.42, .17, .13), .35 * smoothstep(1.06, .99, q.y));
    c *= mix(1., .55 + .3 * grain, .35 * smoothstep(.35, .8, big));
  }
  else if (kind_ < 4.5) { c = vec3(.017, .016, .016) * (.8 + .6 * grain); gloss = .10; } else if (kind_ < 5.5) { c = (its.y > .5 && its.y < 1.5 ? vec3(.30, .215, .125) : vec3(.115, .062, .032)) * (.7 + .7 * texture(tile, vec2(q.z * 1.1, q.x * 6.)).g); gloss = .20; } else if (kind_ < 6.5) { c = vec3(.20, .20, .205) * (.7 + .5 * grain); gloss = .75; }
  else if (kind_ < 7.5) { c = vec3(.42, .39, .33) * (.75 + .4 * grain); } else if (kind_ < 8.5) { c = vec3(.46, .31, .11); gloss = .7; } else if (kind_ < 9.5) { c = its.w > .5 ? vec3(.24, .075, .02) : vec3(.040, .028, .020); gloss = .05; } else { c = vec3(.30, .045, .035); }
  return c;
}
vec3 around(vec3 m) { return mix(vec3(.085, .070, .046), zenith * .55 + rim * .62, smoothstep(-.35, .55, m.y)); }
/* how much of the sky a place on him sees: under the arms, between the legs, below the cap */
float open_() { float a = 1.; a *= mix(.55, 1., smoothstep(.10, .30, abs(q.x) + abs(q.z) + max(0., q.y - 1.05) * 3.)); a *= 1. - .45 * smoothstep(1.52, 1.47, q.y) * smoothstep(1.42, 1.47, q.y) * step(2.5, kind_); a *= 1. - .30 * smoothstep(1.66, 1.70, q.y) * step(2.5, kind_) * step(kind_, 3.5); a *= 1. - .3 * smoothstep(.98, .90, q.y) * step(.5, kind_) * step(kind_, 1.5) * smoothstep(.80, .92, q.y); return a; }
vec3 lit_flesh(vec3 m0, float sunned, vec3 e) {
  vec3 m = normalize(m0); if (dot(m, e) < -.15) m = -m; float gloss; vec3 g = m, dye = dressed(m, gloss, e); float a = open_(), on = max(dot(m, sun), 0.) * sunned; vec3 S = sunlight * vec3(2.9, 2.55, 2.1), h = normalize(sun + e);
  bool skin = kind_ > 2.5 && kind_ < 3.5; vec3 c = dye * (S * (skin ? mix(vec3(on), vec3(max(dot(m, sun) * .8 + .2, 0.) * sunned), vec3(.7, .25, .12)) : vec3(on)) + around(m) * a);
  float rough_ = gloss > .5 ? 60. : gloss > .08 ? 18. : 6.; vec3 tint = gloss > .5 ? dye * 2.2 : vec3(1.);
  c += tint * gloss * (S * on * pow(max(dot(m, h), 0.), rough_) * (gloss > .5 ? 1.6 : .5) + around(reflect(-e, m)) * a * (gloss > .5 ? .8 : .10 + .5 * pow(1. - max(dot(m, e), 0.), 4.)));
  /* the nap of the cloth takes the light at its edge */
  if (kind_ < 1.5) c += dye * around(m) * a * 1.1 * pow(1. - max(dot(m, e), 0.), 3.); return c;
}
`;
export const FLESH_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
${TOLD}${LAND}${SOIL}${LIMBS}${THEM}
uniform vec2 lens; out vec3 v; out vec3 n; out vec3 q; out vec4 its; out float kind_; out float over;
void main() { there(v, n, q); its = vec4(play.w, look.x, look.y, look.w); kind_ = kind; over = under(man.xy); float z = dot(v, ahead); gl_Position = vec4(dot(v, right) / wide.x, dot(v, up) / wide.y, (z * (lens.y + lens.x) - 2. * lens.x * lens.y) / (lens.y - lens.x), z); }`;
export const FLESH_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
layout(location = 0) out vec4 seen; in float over;
${TOLD}${SHADE}${THEIRS}${TURN}${DRESS}
void main() { if (gone_()) discard; vec3 e = -normalize(v); seen = vec4(lit_flesh(n, over * theirs(v, .035, TURN) * behind(v, .03, .1, TURN), e), log2(length(v))); }`;
export const FLESH_DARK_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
${TOLD}${LAND}${SOIL}${LIMBS}${THEM}
uniform vec3 castX, castY; uniform vec4 cast2; out float deep; out vec3 q; out float kind_;
void main() { vec3 v, n; there(v, n, q); kind_ = kind; deep = dot(v, sun); gl_Position = vec4((vec2(dot(v, castX), dot(v, castY)) - cast2.xy) * cast2.zw, -deep / 120., 1.); }`;
export const FLESH_DARK_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in float deep; in vec3 q; in float kind_; layout(location = 0) out vec4 seen;
void main() { if (kind_ < .5) { float low = .985 - q.y; if (low > 0. && (q.z > -.035 - .10 * low || q.y < .60)) discard; } seen = vec4(deep, 1., 0., 1.); }`;
/** himself: the same body, told in his own axes from the eye */
export const MINE_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
${TOLD}${HOLD}${LIMBS}
uniform vec2 lens2; uniform vec3 own; out vec2 uv_; out vec3 v; out vec3 n; out vec3 q; out vec4 its; out float kind_;
void main() { uv_ = sheet_; vec3 p, m; q = rest.xyz * (32767. / 16000.); moved(own.x, own.y, own.z, q, p, m); v = fromHis(vec3(-p.x, p.y, p.z) - nod); n = fromHis(vec3(-m.x, m.y, m.z)); its = vec4(.4, 3., 1., 0.); kind_ = kind; float z = dot(v, ahead); gl_Position = vec4(dot(v, right) / wide.x, dot(v, up) / wide.y, (z * (lens2.y + lens2.x) - 2. * lens2.x * lens2.y) / (lens2.y - lens2.x), z); }`;
export const MINE_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
layout(location = 0) out vec4 seen;
${TOLD}${SHADE}${TURN}${DRESS}
in vec2 uv_; uniform sampler2D hand, handN;
/* a turn of the surface told by a picture, without its axes: they are found from what lies beside the point */
vec3 bent(vec3 m, vec2 u, vec2 d) { vec3 px = dFdx(v), py = dFdy(v); vec2 ux = dFdx(u), uy = dFdy(u); vec3 a = cross(py, m), b = cross(m, px), T = a * ux.x + b * uy.x, B = a * ux.y + b * uy.y; float s = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20)); return normalize(m + (T * d.x + B * d.y) * s); }
void main() {
  if (gone_()) discard; vec3 e = -normalize(v), m = normalize(n); if (dot(m, e) < 0.) m = -m; float lit = behind(v, .006, .02, TURN); vec3 S = sunlight * vec3(2.9, 2.55, 2.1), h = normalize(sun + e);
  if (kind_ > 2.5 && kind_ < 3.5) {
    /* his own hand, bare and cold: the lines and the freckles of a living one (field3d/living/hands.webp), knuckles and finger-ends red with the frost, clay from the staff in the folds */
    vec3 t = pow(texture(hand, uv_).rgb * 2., vec3(2.4)), g = texture(handN, uv_).xyz * 2. - 1.; m = bent(m, uv_, g.xy * 2.0);
    float clay = smoothstep(.52, .80, texture(tile, uv_ * 5.).r * .6 + .5 * (1. - g.z)); vec3 dye = vec3(.335, .215, .165) * t; dye = mix(dye, vec3(.36, .165, .13) * t, .28); dye = mix(dye, vec3(.10, .072, .050), .42 * clay);
    float d = dot(m, sun), on = max(d, 0.) * lit; vec3 soft = vec3(max(d * .78 + .22, 0.), max(d * .90 + .10, 0.), max(d * .95 + .05, 0.)) * lit;
    vec3 c = dye * (S * soft + around(m) * .92) + (S * on * pow(max(dot(m, h), 0.), 14.) * .13 + around(reflect(-e, m)) * (.02 + .16 * pow(1. - max(dot(m, e), 0.), 5.))) * (1. - .7 * clay); seen = vec4(c, 1.); return;
  }
  float cloth = step(kind_, .5), near2 = smoothstep(.0007, .0003, length(fwidth(q))); vec3 w = q * 2600.;   /* the twill of fine cloth, told only close by */
  vec3 a = vec3(sin(w.x + w.y), sin(w.y + w.z), sin(w.z + w.x)); vec3 c = lit_flesh(normalize(m + cloth * near2 * .10 * a), lit, e); c *= 1. + cloth * near2 * .10 * a.x; seen = vec4(c, 1.);
}`;
export const MINE_DARK_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
uniform vec3 sun; ${HOLD}${LIMBS}
uniform vec3 castX, castY, own; uniform vec4 cast_; out float deep; out vec3 q; out float kind_;
void main() { vec3 p, m; q = rest.xyz * (32767. / 16000.); moved(own.x, own.y, own.z, q, p, m); vec3 v = fromHis(vec3(-p.x, p.y, p.z) - nod); kind_ = kind; deep = dot(v, sun); gl_Position = vec4((vec2(dot(v, castX), dot(v, castY)) - cast_.xy) * cast_.zw, -deep / 40., 1.); }`;

/** The fog in the hollows, at half the size: rgb its light, a what is still seen through it. */
export const FOG_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 heap;
${TOLD}${LAND}
uniform sampler2D land; uniform vec4 smoke;
/* how high it stands over a place */
float top_(vec2 p, float lod) {
  vec2 q = p + vec2(1.1, 1.7) * time; float a = textureLod(tile, q / 4100., lod).r, b = textureLod(tile, mat2(.8, .6, -.6, .8) * q / 1270. + time * .0004, lod).g, c = textureLod(tile, mat2(.6, -.8, .8, .6) * q / 390. - time * .001, lod + .5).g;
  return fog.x + fog.y * (2.2 * (a - .5) + 1.6 * (b - .5) + .75 * (c - .5));
}
void main() {
  vec2 s = uv * 2. - 1.; vec3 ray = normalize(ahead + right * s.x * wide.x + up * s.y * wide.y);
  float far = exp2(texture(land, uv).a), high = fog.x + fog.y * 2.4; vec3 light = vec3(0.); float clear = 1., mu = dot(ray, sun);
  float t0 = eye.y > high ? (ray.y < 0. ? (high - eye.y) / ray.y : 1e9) : 0., t1 = min(far, 42000.);
  if (t0 < t1) {
    float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), glow = .60 + .5 * mu * mu + 1.6 * pow(max(mu, 0.), 8.); start = mix(.5, start, smoothstep(.004, .03, -ray.y)); const int N = 44;
    /* the steps are short where it begins and widen inward: the look of it is made at its face */
    float len = t1 - t0, k = clamp(len / (30. / max(-ray.y, .004)), 0., 1.), last = 0.;
    for (int i = 0; i < N; i++) {
      float u = (float(i) + start) / float(N), t = t0 + len * mix(u, u * u * u, .85), step_ = len * mix(1., 3. * u * u + .02, .85) / float(N); vec3 p = eye + ray * t; float lod = clamp(log2(step_ * abs(ray.y) / 6. + t / 9000.), 0., 5.);
      float deep_ = top_(p.xz, lod) - p.y; if (deep_ <= 0.) continue;
      float d = fog.z * smoothstep(0., 26., deep_);
      /* towards the sun: what of it stands in the way */
      float way = max(0., top_(p.xz + sun.xz * 90., lod) - p.y - sun.y * 90.) * 1.2 + max(0., top_(p.xz + sun.xz * 330., lod + 1.) - p.y - sun.y * 330.) * 2.6;
      float shade = under(p.xz), shone = shade * .85 * exp(-way * fog.z * 1.5) + shade * .25 * exp(-way * fog.z * .25), deep = exp(-deep_ * fog.z * .9);
      vec3 c = sunlight * shone * glow * .62 + mix(zenith * .55 + rim * .50, dusk, .30) * mix(.50, 1., deep);
      float cut = exp(-d * step_); light += clear * (1. - cut) * c; clear *= cut; if (clear < .01) { clear = 0.; break; }
    }
  }
  /* powder smoke: it comes out white, lies on the ground and goes off slowly with the air */
  float s0 = max(12., smoke.y - 2. * smoke.z), s1 = min(far, smoke.y + 2.4 * smoke.z);
  if (smoke.x > 0. && s0 < s1 && ray.y < .16) {
    float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 17., vec2(.06711056, .00583715)))), len = (s1 - s0) / 26.; vec3 puffs = vec3(0.); float through = 1.;
    for (int i = 0; i < 26; i++) {
      vec3 p = eye + ray * (s0 + (float(i) + start) * len); float over = p.y - lie(p.xz); if (over < -.5 || over > smoke.w * 5.) continue;
      vec2 q = p.xz + vec2(.9, -.5) * time; float where = textureLod(tile, q / 340. + .13, 1.).r, a = textureLod(tile, vec2(q.x + .4 * p.y, q.y) / 61. + vec2(0., .012 * time), 1.).g, b = textureLod(tile, vec2(q.y - .5 * p.y, q.x) / 19. - vec2(.02 * time, 0.), 1.).g, off = (length(p.xz - eye.xz) - smoke.y) / smoke.z;
      float tall_ = smoke.w * (.5 + 2.2 * a), held_ = smoothstep(.24, .74, where + .10 * (a - .5)), d = smoke.x * (.05 + held_ * held_ * 1.6) * smoothstep(tall_, tall_ * .25, over + 2.2 * (b - .5)) * (.35 + 1.3 * b) * exp(-off * off); if (d <= 0.) continue;
      vec3 c = sunlight * under(p.xz) * (.62 + .5 * smoothstep(0., tall_, over)) * 1.05 + mix(zenith * .6 + rim * .62, dusk, .25) * mix(.6, 1., smoothstep(0., tall_, over));
      float cut = exp(-d * len); puffs += through * (1. - cut) * c; through *= cut;
    }
    light = puffs + through * light; clear *= through;
  }
  heap = vec4(light, clear);
}`;

/** The whole of it laid together: sky, land with the air before it, fog, the colour he carries, the lids, the shoulder of the light. */
export const WHOLE_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 seen;
${SKY}
uniform sampler2D heaps, land, mists, held; uniform vec2 grain; uniform vec4 fog; uniform float sharp; uniform vec3 eye, steam;   /* his breath in the cold: how long out (0 … 1), how thick, its own number */
${BEYOND}
${LIDS}
/* the pattern of the steps' beginnings is even over any nine neighbours: they are taken together */
vec4 laid(sampler2D t, vec2 p) { vec4 s = vec4(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(t, p + grain * vec2(x, y)); return s / 9.; }
/* the air before a thing is taken only from beside things as far off as it is */
vec4 before(sampler2D t, vec2 p, float far) { vec4 s = vec4(0.); float n = 0.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 q = p + grain * vec2(x, y); float w = (exp(-abs(texture(land, q).a - far) * 9.) + 1e-4) * exp(-.22 * float(x * x + y * y)); s += w * texture(t, q); n += w; } return s / n; }
void main() {
  vec2 s = uv * 2. - 1.; vec3 ray = normalize(ahead + right * s.x * wide.x + up * s.y * wide.y);
  vec4 g = texture(land, uv); float far = exp2(g.a), mu = max(dot(ray, sun), 0.);
  vec3 air = mix(rim * 1.02, rim * .92 + sunlight * .55, .35 + .5 * mu * mu); vec3 c;
  if (g.a > 15.3) { c = beyond(ray); vec4 h = laid(heaps, uv); c = c * h.a + h.rgb + (1. - h.a) * rim * .035; c = mix(c, air, .75 * exp(-max(ray.y, 0.) * 13.)); }
  else { float thick = fog.w * exp(-max(0., eye.y + ray.y * far * .5) / 180.); vec3 cut = exp(-far * thick * vec3(.85, 1., 1.22)); c = g.rgb * cut + air * (1. - cut); }
  vec4 m = before(mists, uv, g.a); c = c * m.a + m.rgb;
  vec4 f = texture(held, uv); c = c * (1. - f.a) + f.rgb;
  if (steam.y > 0.) { float a = steam.x; vec2 o = s * vec2(wide.x / wide.y, 1.) - vec2(.10 * (steam.z - .5) - .30 * a, -1.12 + .62 * sqrt(a)); float r = .22 + .85 * a, w = textureLod(tile, o * .16 / (.6 + a) + steam.z + vec2(0., -.10 * a), 1.).g * .6 + textureLod(tile, o * .43 / (.6 + a) + steam.z * 3. - vec2(0., .2 * a), 1.).r * .4;
    float d = steam.y * exp(-dot(o, o) / (r * r) * 1.6) * smoothstep(.22, .70, w + .10) * smoothstep(0., .10, a) * pow(1. - a, 1.4); c = mix(c, rim * .92 + sunlight * .30, d * .46); }
  c *= 1. - .12 * dot(s, s) * .5; float shut = shutAt(s); if (shut > 0.) c = mix(c, vec3(.02, .015, .013), shut);
  c *= 1.12; c = c / (1. + .22 * dot(c, vec3(.2126, .7152, .0722))); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * floor(mod(sharp * 60., 64.)), vec2(.06711056, .00583715)))); seen = vec4(c + (n - .5) / 200., 1.);
}`;
