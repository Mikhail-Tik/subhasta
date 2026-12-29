/* austerlitz/shaders.ts — BOARD AU-1: the sky straight above a man who lies on his back. Three layers, each at its own height and with its own way:
   heaped grey cloud at a kilometre with a real thickness (a ray goes through it step by step), a curdled sheet at three, and at eight a veil that
   all but stands. Every shader is a function of what look.ts gives it; nothing is remembered from frame to frame, so a second always has one sky.

   Axes of the world: x north, y up, z east. The man fell towards the west: his head lies east, his feet west, north is on his right. */

/** one triangle over the whole view */
export const FULL_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
out vec2 uv;
void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

/** The tile all the clouds are cut from, drawn once: 1024 points, without a seam.
 *  r the broad heaps, g their billows, b the curds of the middle sheet, a the threads of the high veil. */
export const TILE_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 tile;
uvec2 mixed(uvec2 v) { v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v; }
vec2 rnd(vec2 i, vec2 period, float seed) { i = mod(i, period); return vec2(mixed(uvec2(i + 7. * seed + 1.) + uvec2(uint(seed) * 977u, uint(seed) * 131u)) & 0xffffffu) / 16777215.; }
/* gradient noise, −1..1 */
float grad(vec2 p, vec2 period, float seed) {
  vec2 i = floor(p), f = p - i, w = f * f * f * (f * (f * 6. - 15.) + 10.);
  float v[4];
  for (int k = 0; k < 4; k++) { vec2 o = vec2(k & 1, k >> 1); float a = 6.2831853 * rnd(i + o, period, seed).x; v[k] = dot(vec2(cos(a), sin(a)), f - o); }
  return 1.42 * mix(mix(v[0], v[1], w.x), mix(v[2], v[3], w.x), w.y);
}
/* 1 in the middle of a cell, 0 between cells: round heads */
float cells(vec2 p, vec2 period, float seed) {
  vec2 i = floor(p), f = p - i; float d = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), r = o + rnd(i + o, period, seed) - f; d = min(d, dot(r, r)); }
  return 1. - clamp(sqrt(d), 0., 1.);
}
float turns(vec2 p, vec2 period, float seed, int n) { float s = 0., a = .5, t = 0.; for (int k = 0; k < n; k++) { s += a * grad(p, period, seed + float(k)); t += a; p *= 2.; period *= 2.; a *= .52; } return s / t; }
float heads(vec2 p, vec2 period, float seed, int n) { float s = 0., a = .6, t = 0.; for (int k = 0; k < n; k++) { s += a * cells(p, period, seed + float(k)); t += a; p *= 2.; period *= 2.; a *= .5; } return s / t; }
void main() {
  /* the plane is folded a little before it is cut, or the heads would stand like cobbles */
  vec2 fold = vec2(turns(uv * 5., vec2(5.), 31., 4), turns(uv * 5., vec2(5.), 37., 4)) * .055;
  vec2 u = uv + fold;
  float broad = .5 + .5 * turns(u * 7., vec2(7.), 1., 6);
  broad = broad * .72 + .28 * heads(u * 13., vec2(13.), 3., 3);
  vec2 v = uv + .35 * fold + .012 * vec2(turns(uv * 23., vec2(23.), 41., 3), turns(uv * 23., vec2(23.), 43., 3));
  float billow = .55 * heads(v * 9., vec2(9.), 5., 5) + .45 * (.5 + .5 * turns(v * 11., vec2(11.), 9., 6));
  /* curds in rows that wander */
  vec2 c = uv + .6 * fold;
  float curd = heads(c * 32., vec2(32.), 11., 3) * (.55 + .9 * smoothstep(-.35, .55, turns(uv * 4., vec2(4.), 13., 4)));
  vec2 s = uv + vec2(.12, .02) * turns(uv * 3., vec2(3.), 17., 5);
  float thread = .5 + .5 * turns(vec2(s.x * 5., s.y * 14.), vec2(5., 14.), 19., 6);
  thread = mix(thread, .5 + .5 * turns(s * 5., vec2(5.), 23., 7), .62);
  /* each spread over the whole of 0..1, half of it on either side of the middle */
  tile = clamp(vec4(.5 + (broad - .521) * 2.5, .5 + (billow - .541) * 2.7, curd, .5 + (thread - .5) * 2.6), 0., 1.);
}`;

/** what every sky shader is told; look.ts gives it */
export const SKY = /* glsl */ `
uniform vec3 right, up, ahead;   /* the eye's own axes */
uniform vec2 wide;               /* the tangents of half its angles */
uniform float time;              /* seconds of cloud: the drift */
uniform vec3 sun, sunlight, zenith, rim, dusk;
uniform vec4 deck;               /* the near heaps: base, top, how much sky they take, how thick their stuff is (1/m) */
uniform vec2 share;              /* how much the middle sheet and the high veil take */
uniform sampler2D tile;
`;

/** the lids: how far a point of the view is covered; the lashes' blur goes first */
export const LIDS = /* glsl */ `
uniform vec3 lids;               /* how far shut, how much light falls on them, how much of it is let through */
float shutAt(vec2 s) {
  if (lids.x <= .001) return 0.;
  float edge = mix(1.8, -.12, lids.x), bow = sqrt((s.y + .10) * (s.y + .10) + .010) - .06 + .30 * s.x * s.x;
  return smoothstep(edge - .42, edge + .10, bow);
}`;

/** The near heaps, drawn at half the size and laid over the rest: rgb their light, a what still shows through them. */
export const HEAP_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 heap;
${SKY}
const int STEPS = 24;
/* the broad mass at a place: two cuts of the tile that slide over each other, so that a cloud never comes back the same */
float mass(vec2 p) {
  /* no two cuts lie along each other or along the axes, or the seams of the noise would show as squares */
  return .62 * textureLod(tile, mat2(.891, .454, -.454, .891) * p / 9400., 0.).r + .38 * textureLod(tile, mat2(.574, -.819, .819, .574) * p / 3700. + vec2(time * .00031, -time * .00023), 0.).r;
}
float stuff(vec3 p, float far, bool rough) {
  float h = (p.y - deck.x) / (deck.y - deck.x);
  if (h <= 0. || h >= 1.) return 0.;
  vec2 q = p.xz + vec2(6.9, 8.4) * time;
  /* level below, heaped above; the top leans with the wind */
  float body = mass(q - vec2(60., 90.) * h) - deck.z;
  body -= .30 * h * h + .17 * (1. - smoothstep(0., .22, h));
  if (body < -.26) return 0.;
  if (!rough) return clamp((body + .04) * 4.2, 0., 1.);
  /* the billows differ upward as much as they do sideways: the small ones are read from standing sheets, or they would hang in threads; the sheets are bent, or their
     straight edges would show from below as a lattice */
  float y = p.y - time * .8;
  vec4 w = textureLod(tile, mat2(.956, .292, -.292, .956) * q / 1900. + .13, 1.);
  q += (w.rg - .5) * vec2(190., -170.) + (w.ga - .5) * vec2(-80., 95.);
  float a = textureLod(tile, mat2(.777, .629, -.629, .777) * q / 2100. + h * vec2(.38, .21) + vec2(time * .0009, 0.), 0.).g;
  vec4 e = vec4(textureLod(tile, vec2(q.x + .31 * q.y, y) / 610. + vec2(0., time * .0013), far).g, textureLod(tile, vec2(q.y - .27 * q.x, y) / 670. + .37, far).g,
    textureLod(tile, vec2(q.x - .45 * q.y, y) / 187. + vec2(time * .003, .11), far + .5).g, textureLod(tile, vec2(q.y + .39 * q.x, y) / 171. - vec2(time * .0024, .43), far + .5).g);
  float worn = .5 + .44 * (a - .5) + .30 * (e.x + e.y - 1.) + .14 * (e.z + e.w - 1.);
  /* scraps torn from a cloud are few: where there is little body the small wear counts for less */
  body += (worn - .5) * mix(.50, .80, h) * (.62 + .38 * smoothstep(-.06, .10, body));
  return smoothstep(0., .11, body) * (.30 + .70 * smoothstep(.02, .32, body));
}
void main() {
  vec2 s = uv * 2. - 1.;
  vec3 ray = normalize(ahead + right * s.x * wide.x + up * s.y * wide.y);
  if (ray.y < .03) { heap = vec4(0., 0., 0., 1.); return; }
  float t0 = deck.x / ray.y, t1 = deck.y / ray.y, len = (t1 - t0) / float(STEPS);
  /* where the steps begin differs from point to point by a pattern without clumps; the laying over smooths it out */
  float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  start = mix(start, .5, smoothstep(.45, .16, ray.y));
  vec3 light = vec3(0.); float clear = 1., soft = max(0., log2(len / 34.));   /* a long step towards the horizon reads broader pieces */
  float mu = dot(ray, sun);
  /* thin cloud near the way to the sun burns; from elsewhere the light comes evenly */
  float glow = .55 + 1.5 * pow(max(mu, 0.), 6.) + .35 * mu * mu;
  for (int i = 0; i < STEPS; i++) {
    vec3 p = ray * (t0 + (float(i) + start) * len);
    float d = stuff(p, soft, true);
    if (d > .004) {
      float h = (p.y - deck.x) / (deck.y - deck.x);
      /* towards the sun: what stands in the way of its low light */
      float way = 0.;
      way += 70. * stuff(p + sun * 45., 1. + soft, true);
      way += 150. * stuff(p + sun * 150., 1., false);
      way += 330. * stuff(p + sun * 390., 2., false);
      way *= deck.w;
      float shone = .78 * exp(-way) + .30 * exp(-.20 * way);
      /* from above: the sky's light, let down through what lies overhead */
      vec2 q = p.xz + vec2(6.9, 8.4) * time;
      float over = max(0., mass(q) - deck.z + .10) * 3.4 * (1. - h) * (deck.y - deck.x) * deck.w * .42;
      float fallen = 1. / (1. + .19 * over);
      vec3 c = sunlight * shone * glow * mix(.75, 1.15, h) + mix(zenith * .55 + rim * .75, dusk, .22) * fallen * mix(.74, 1.16, h);
      float cut = exp(-d * deck.w * len);
      light += clear * (1. - cut) * c;
      clear *= cut;
      if (clear < .012) { clear = 0.; break; }
    }
  }
  /* near the horizon they melt into the air */
  float low = smoothstep(.035, .17, ray.y); heap = vec4(light * low, mix(1., clear, low));
}`;

/** the clear air and the two far layers, for any place of the sky; towards the horizon the layers go into the haze */
export const BEYOND = /* glsl */ `
vec3 beyond(vec3 ray) {
  float mu = max(dot(ray, sun), 0.), low = 1. - clamp(ray.y, 0., 1.);
  /* the clear air: deepest a little off the zenith on the side away from the sun, paler towards the rim and the light */
  vec3 c = mix(zenith, rim, pow(low, .62) * .92) * (.93 + .22 * mu * mu) + sunlight * (.035 * mu * mu + .16 * pow(mu, 9.));
  float up_ = max(ray.y, .03), far_ = smoothstep(.03, .22, ray.y);
  /* eight kilometres up: threads, almost still */
  vec2 q = ray.xz / up_ * 8200. + vec2(7., 3.) * time;
  float thin = textureLod(tile, mat2(.84, .54, -.54, .84) * q / 39000., 0.).a * .66 + texture(tile, mat2(.78, .62, -.62, .78) * q / 15500. + .37).a * .34;
  float veil = smoothstep(.56 - .34 * share.y, 1.02 - .22 * share.y, thin) * .60 * far_;
  c = mix(c, rim * 1.02 + sunlight * (.17 + .3 * mu * mu), veil);
  /* three kilometres: curds, with lit edges on the sun's side */
  q = ray.xz / up_ * 3100. + vec2(3.0, 6.6) * time;
  float where = textureLod(tile, q / 21000. + .21, 0.).r;
  vec2 near = q / 13500. + vec2(time * .00006, 0.);
  /* the curds: two cuts laid across each other at an odd angle and both bent, so that they stand in no rows */
  vec4 bent = textureLod(tile, mat2(.839, .545, -.545, .839) * q / 23000. + .4, 3.);
  near += (bent.rg - .5) * .020 + (bent.ga - .5) * .008; vec2 other = mat2(.485, .875, -.875, .485) * near * .77 + .19, lean = normalize(sun.xz) * .0045;
  float curd = .56 * texture(tile, near).b + .44 * texture(tile, other).b, shade = .56 * texture(tile, near + lean).b + .44 * texture(tile, other + mat2(.485, .875, -.875, .485) * lean * .77).b;
  float field = smoothstep(.74 - .5 * share.x, 1.0 - .42 * share.x, where + .10 * (curd - .4));
  float sheet = field * smoothstep(.12, .78, curd + .30 * field) * .72 * far_;
  c = mix(c, mix(rim * .80 + dusk * .10, rim * .98 + sunlight * .34, clamp(.42 + 1.5 * (curd - shade), 0., 1.)), sheet);
  return c;
}`;

/** The sky behind, the two far layers, the heaps laid over, the breath in the air, the lids. */
export const SKY_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 seen;
${SKY}
uniform sampler2D heaps;
uniform vec2 grain;              /* one point of the heaps' picture */
uniform vec4 mist;               /* a breath in the cold: how thick, how far up it has gone, where it bends, its seed */
uniform float sharp;             /* seconds of the frame, for the grain only */
uniform float focus, pupil;      /* the eye that has taken hold of a near thing sees the sky soft */
uniform sampler2D words;         /* a line of the book, white on black */
uniform vec3 wordRight, wordUp, wordAhead; uniform vec2 word;   /* where in the sky it stands, half its size (tangents) */
uniform vec4 told;               /* how far it has come, how far it has gone, light 0 … dark 1 */
/* the letters out of focus: rings of taps, so that no square of the picture's smaller copies is seen */
float soft(vec2 m, float lod) {
  if (lod < .05) return textureLod(words, m, 0.).r;
  vec2 r = exp2(lod) / vec2(textureSize(words, 0)); float s = textureLod(words, m, lod * .8).r * 2., l = max(lod - .7, 0.);
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec2 o = vec2(cos(a), sin(a)); s += textureLod(words, m + o * r * .75, l).r * 1.3 + textureLod(words, m + o.yx * r * 1.5, l).r * .7; }
  return s / 14.;
}
/* smooth from four taps: the heaps are half the size */
vec4 laid(vec2 p) {
  vec4 a = texture(heaps, p + grain * vec2(-.75, -.75)), b = texture(heaps, p + grain * vec2(.75, -.75));
  vec4 c = texture(heaps, p + grain * vec2(-.75, .75)), d = texture(heaps, p + grain * vec2(.75, .75));
  vec4 all = .25 * (a + b + c + d);
  vec2 r = .5 * pupil * focus / (2. * wide); if (r.y < .0008) return all;
  vec4 ring = vec4(0.); for (int i = 0; i < 12; i++) { float k = sqrt((float(i) + .5) / 12.), an = float(i) * 2.39996; ring += texture(heaps, p + r * k * vec2(cos(an), sin(an))); }
  return mix(all, ring / 12., smoothstep(.0008, .003, r.y));
}
${LIDS}
float puff(vec2 p) { return texture(tile, p).g; }
${BEYOND}
void main() {
  vec2 s = uv * 2. - 1.;
  vec3 ray = normalize(ahead + right * s.x * wide.x + up * s.y * wide.y);
  vec3 c = beyond(ray);
  /* the heaps, with a little of the air between them and the eye */
  vec4 h = laid(uv);
  c = c * h.a + h.rgb + (1. - h.a) * rim * .035;
  /* a line of the book, as high as the far clouds: all of it comes at once, as the light does when a cloud grows thin, and goes so; the near heaps go over it */
  if (told.x > 0. && told.y < 1.) {
    vec2 w = vec2(dot(ray, wordRight), dot(ray, wordUp)) / max(dot(ray, wordAhead), .2) / word;
    if (abs(w.x) < 1. && abs(w.y) < 1.) {
      vec2 m = w * .5 + .5;
      float come = smoothstep(0., 1., told.x), gone = smoothstep(0., 1., told.y), there = come * (1. - gone);
      float letters = soft(m, max(2.6 * (1. - come) + 2.6 * gone, 1.6 * focus)), glow = textureLod(words, m, 3.4).r, haze = textureLod(words, m, 5.6).r;
      /* round the letters the cloud is a little thinner: the deep sky helps them to be read */
      c = mix(c, c * mix(.60, 1.16, told.z), there * smoothstep(.0, .42, haze) * .45);
      vec3 lit = mix(rim * 1.75 + sunlight * .50, zenith * .16, told.z);
      /* a cloud before it takes a little of its light, never so much that a letter is lost */
      c = mix(c, lit, clamp(letters * 1.12 + .16 * glow, 0., 1.) * there * mix(.88, 1., h.a));
    }
  }
  /* his breath: it leaves the mouth below the edge of what he sees, goes up past his face and is gone */
  if (mist.x > .001) {
    vec2 m = vec2(s.x * wide.x / wide.y, s.y);
    float r = m.y + 1.25, x = m.x - .10 - mist.z * r;
    float shape = exp(-x * x / (.035 + .22 * r * r)) * smoothstep(mist.y + .55, mist.y - .75, r) * smoothstep(-.2, .5, r);
    vec2 w = vec2(m.x * .16 + mist.w, m.y * .12 - mist.y * .10 + mist.w * 1.7);
    w += .05 * vec2(puff(w * .7), puff(w.yx * .7 + .3));
    float curl = smoothstep(.36, .74, puff(w) * .65 + puff(w * 2.3 + .4) * .35);
    c = mix(c, rim * .98 + sunlight * .14, mist.x * shape * (.25 + .75 * curl));
  }
  /* what an eye does with it: a soft shoulder to the light, the corners a shade darker */
  c *= 1. - .10 * dot(s, s) * .5;
  /* the lids: the lashes' blur first, then the red dark of the light through them */
  float shut = shutAt(s);
  if (shut > 0.) {
    /* half open they are only a dark edge; a little of the day comes through them, dull and warm, once they are quite down */
    vec3 through = mix(vec3(.020, .015, .013), vec3(.098, .046, .031) * lids.y * lids.z * (1. - .5 * dot(s, s) * .5) * (.90 + .20 * puff(s * .08 + time * .0004)), smoothstep(.82, 1., lids.x));
    c = mix(c, through, shut);
  }
  c = c / (1. + .10 * dot(c, vec3(.2126, .7152, .0722)));
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  /* the last step between two shades is broken up, or the sky would lie in bands */
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * floor(mod(sharp * 60., 64.)), vec2(.06711056, .00583715))));
  seen = vec4(c + (n - .5) / 200., 1.);
}`;

/** The dry grass by his head and the staff of the colour, nearer than the eye can hold sharp: ribbons with the blur across them. */
export const NEAR_VS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec3 spine;   /* metres from the eye, in its resting axes: right, towards the brow, ahead */
layout(location = 1) in vec3 along;
layout(location = 2) in vec4 body;    /* −1..1 across, half its width, how far up the stem 0..1, which stem */
layout(location = 3) in vec4 stuff;   /* what it is: 0 grass, 1 staff, 2 brass, 3 an ear; its own shade; how it stirs; how it falls back */
uniform vec3 nod;                     /* the head's small turns: right, up, about the line of sight */
uniform vec2 wide;
uniform float time, pupil, tall, focus;   /* the disc a far focus makes of a near point: the pupil's width; the picture's height; 1/m of what the eye holds sharp */
uniform vec4 stir;                    /* the air by the ground, the stem that springs back, the staff that rises with his breath, the silk torn off and carried away */
out float side; out float soft; out float hazy; out float upward; out vec4 what; out float turn; out vec2 place;
void main() {
  vec3 p = spine;
  float k = stuff.x > .5 && stuff.x != 3. ? 0. : body.z * body.z, id = body.w;
  p.xy += k * stuff.z * stir.x * vec2(sin(time * (1.1 + .13 * id) + id * 2.4) + .5 * sin(time * 2.7 + id), .5 * sin(time * .9 + id * 1.7)) * .012;
  p.xy += k * stuff.w * stir.y * vec2(.085, .055);
  if ((stuff.x > .5 && stuff.x < 2.5) || stuff.x > 3.5) {
    float up_ = stuff.x > 4.5 ? 1. - .175 * (1. - body.z) : body.z;
    p.yz += vec2(1., -.25) * stir.z * (.4 + .6 * up_);
    /* thrown down again without its silk, the staff lies a little lower */
    p.xy += stir.w * up_ * vec2(.035, -.075);
  }
  /* the silk moves in the air of the ground, its free side most */
  if (stuff.x > 3.5 && stuff.x < 4.5) { float free = body.x * body.x; p += free * stir.x * vec3(.016 * sin(time * .83 + body.z * 9.) + .007 * sin(time * 1.9 + body.z * 23.), .012 * sin(time * .67 + body.z * 13. + 1.), .014 * sin(time * 1.13 + body.z * 17. + 2.)); }
  p.xy += nod.z * vec2(p.y, -p.x) + nod.xy * p.z;
  vec2 a = p.xy / p.z, b = (p + along * .004).xy / (p.z + along.z * .004);
  vec2 t = normalize(b - a + 1e-7), n = vec2(-t.y, t.x);
  float half_ = body.y / p.z, blur = .5 * pupil * abs(1. / p.z - focus);
  float r = half_ + blur + 1.5 * wide.y / tall;
  hazy = blur * p.z;
  if (stuff.x > 3.5 && stuff.x < 4.5) { side = body.x; soft = 1.; } else { a += n * body.x * r; side = body.x * r / half_; soft = blur / half_; }
  upward = body.z; what = stuff; turn = n.x;
  place = a / wide; gl_Position = vec4(place, 0., 1.);
}`;
export const NEAR_FS = /* glsl */ `#version 300 es
precision highp float; precision highp int;
in float side; in float soft; in float hazy; in float upward; in vec4 what; in float turn;
uniform vec3 sunlight, rim, dusk;
uniform vec4 stir;
uniform sampler2D tile;
${LIDS}
in vec2 place;
out vec4 seen;
void main() {
  /* a strip seen through a round pupil: full in the middle, away over the width of the blur */
  float w = max(soft, .04), a = clamp((1. + w - abs(side)) / (2. * w), 0., 1.);
  a = a * a * (3. - 2. * a) * min(1., 1.15 / max(w, 1.));
  float s = clamp(side, -1., 1.);
  vec3 c;
  if (what.x > 4.5) {
    /* the head of the staff, 14 cm by 8: a leaf of gilded brass cut through round the eagle (Viskovatov, part 9, drawing 1225). Millimetres; the blur is the eye's */
    float v = upward, x = abs(side) * 41., y = v * 140., h = 1000. * hazy + .7;
    float leaf = 40. * pow(max(sin(3.14159 * pow(clamp(v, 0., 1.), .62)), 0.), .75), out_ = leaf - x;
    float cut = max(8. - length(vec2(x - 14., y - 74.)), 7. - length(vec2((x - 24.) * .8, (y - 40.) * .42)));
    cut = max(cut, 6. - length(vec2(x - 13., (y - 14.) * .8))); cut = max(cut, 5. - length(vec2((x - 9.) * 1.1, (y - 101.) * .42)));
    a = smoothstep(-h, h, out_) * (1. - smoothstep(-h, h, cut)) * smoothstep(-h, h, y) ;
    float rimmed = 1. - smoothstep(0., 9., out_), bird = (1. - rimmed) * (.5 + .5 * sin(x * .9 + y * .35)) ;
    vec3 gold = vec3(.80, .56, .25);
    c = gold * (rim * (.40 + .26 * rimmed + .10 * side) + sunlight * (.10 + .30 * smoothstep(3., 6., out_) * rimmed)) * (.72 + .28 * bird);
    c = mix(c, vec3(.10, .075, .05), .35 * smoothstep(.55, .9, texture(tile, vec2(x, y) / 170.).g));
  } else if (what.x > 3.5) {
    /* the silk: the light of the sky comes through it; its folds were reckoned with its shape. Metres from the staff's head and from the staff */
    vec2 m = what.yz; float edge = min(m.x, 1.42 - m.x), h = hazy + .0006;
    a = smoothstep(-h, h, edge + .002) * (1. - stir.w);
    /* white cross, corners half rose, half light blue (p. 44, drawing 1228 l) */
    float band = .284 - .156 * min(m.x, m.y) / .5, corner = smoothstep(.004, -.004, abs(m.x - m.y) - band);
    vec3 dye = mix(vec3(.70, .665, .585), mix(vec3(.42, .52, .59), vec3(.62, .39, .38), smoothstep(-.003, .003, m.x - m.y)), corner);
    dye *= 1. - .26 * smoothstep(.35, 1., textureLod(tile, m * .37 + .3, 3.).r) - .07 * texture(tile, m * 7.).g;
    c = dye * (rim * .74 + sunlight * .34) * what.w;
  } else if (what.x < .5 || what.x > 2.5) {
    /* dead grass against the sky: the light comes through it, straw where it is thin, dark along the rib and near the ground */
    vec3 straw = mix(vec3(.20, .150, .085), vec3(.42, .335, .20), what.y);
    c = straw * (rim * .62 + sunlight * (.30 + .28 * upward)) * mix(.42, 1., smoothstep(0., .55, upward));
    c *= .86 + .22 * s * turn;
    if (what.x > 2.5) c *= .74;
  } else {
    /* round: lit from above and from both sides by the sky, dark where it turns to the ground. what.y is metres from the staff's head downward */
    float sunny = .5 + .5 * s * sign(turn), round_ = sqrt(max(0., 1. - s * s)), m = what.y;
    vec3 fall = rim * (.20 + .52 * sunny + .34 * (1. - round_)) + sunlight * .40 * sunny * sunny;
    vec4 dirt = texture(tile, vec2(m * 2.1, s * .035 + .2)), fine = texture(tile, vec2(m * 1.3, s * .30));
    if (what.x > 1.5) {
      /* the tube under the leaf, with its rings */
      float ring = smoothstep(.0045, .0015, min(min(abs(m - .004), abs(m - .024)), min(abs(m - .052), abs(m - .098))));
      c = vec3(.78, .54, .24) * fall * (.72 + .5 * ring + .25 * smoothstep(.75, 1., 1. - abs(s - .35 * sign(turn)))); c = mix(c, vec3(.10, .075, .05), .40 * smoothstep(.5, .85, dirt.g));
    } else {
      /* black paint on wood, rubbed by hands down to the ash along its ridge, scratched, clay on it */
      float bare = smoothstep(.62, .80, fine.a * .6 + dirt.g * .5), scratch = smoothstep(.80, .92, fine.g);
      vec3 wood = mix(vec3(.030, .027, .026), vec3(.33, .235, .145) * (.7 + .6 * fine.a), clamp(.75 * bare + .5 * scratch, 0., 1.));
      wood = mix(wood, vec3(.20, .155, .11), .55 * smoothstep(.56, .82, dirt.r));
      c = wood * fall * 1.25 + rim * .05 * smoothstep(.75, .98, abs(s));
      /* under the silk its sleeve is drawn round the staff and nailed with small brass nails (drawing 1224); when the silk is torn off, scraps stay under the nails */
      float n = m / .083, i = floor(n), f = (fract(n) - .5) * 83., wide_ = 17.5 * s, sleeve = smoothstep(.100, .103, m);
      float scrap = smoothstep(.59, .63, .80 * texture(tile, vec2(m * 2.3, s * .13 + .61)).g + .34 * exp(-(f * f * .4 + (wide_ - 2.) * (wide_ - 2.)) / 90.) - .24 * texture(tile, vec2(m * .7, .4)).r), keep = sleeve * mix(1., scrap, stir.w);
      vec3 silk = vec3(.70, .665, .585) * (rim * (.62 + .16 * sunny) + sunlight * .30 * sunny) * (.86 + .22 * fine.g) * (1. - .25 * smoothstep(.55, .9, dirt.g));
      c = mix(c, silk, keep);
      float nail = sleeve * smoothstep(4.6 + 1000. * hazy, max(0., 4.2 - 1000. * hazy), length(vec2(f, wide_ - 2.)));
      c = mix(c, vec3(.62, .43, .19) * fall * 1.2, nail);
    }
  }
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  a *= 1. - shutAt(place);
  seen = vec4(c * a, a);
}`;
