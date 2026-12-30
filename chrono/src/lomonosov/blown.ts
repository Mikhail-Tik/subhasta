import * as T from 'three';
import { AIR, CHANCE, NOISE, PROBE, SHADE, type finishes } from './finish';

/* Blown glass with something in it, told from the ray of the eye: a vessel is a line turned about its axis (its outer wall, its lip, its
   inner wall), what it holds has a level that stays level when the vessel leans, and light goes from air to glass to water and out again
   by the laws of refraction. So the thickness of the wall, the dark foot, the bright line where water climbs the glass, the turned-over
   room behind it are not painted: they come out. Lengths inside are centimetres.
   The shapes are after museum glass of the 18th century, not after Lomonosov's own: none of his is known to us with its size
   (London Museum A15313, C01815; Corning 51.3.332; see briefs/lomonosov-posuda-istochniki.md of the project). */
type Finishes = ReturnType<typeof finishes>;
/** how fine it is told, near the eye and far from it: points of the wall, passages of the light. Without a graphics card it is always told the short way */
const NEAR = [28, 8] as const, FAR = [20, 6] as const, N = NEAR[0];
/** taller than this on the picture, in its own points, a vessel is told in full */
const TALL_ON_PAGE = 150;

const VERT = /* glsl */ `
varying vec3 vP;
varying vec3 vN; varying float vY;
invariant gl_Position;
void main() { vN = normal; vY = uv.y; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const FRAG = /* glsl */ `
#define N ${N}
uniform mat4 inv, projectionMatrix;
uniform vec4 line[N];                 // radius, height, and the slope of the wall there
uniform int count, lip, most;
uniform sampler2D room;
uniform vec4 level;                   // the level of what it holds: its upward direction and how high, in the vessel's own measure
uniform vec3 wall, takes, sediment;   // what a centimetre of the glass and of the liquid takes out of the light
uniform float stone, filled, full, seed, time;
uniform float fallen, settled, fresh, sunk, ripple;
uniform vec2 strike;
uniform vec4 flow, falls;             // a stream inside it: where it meets the level and how thick; the way it comes down
uniform vec4 fire;                    // the coals: where, and how wide
uniform mat4 rod; uniform float rods; // a smith's nail standing in it: from the vessel's measure to the nail's own; none: 0
uniform float fizz, lump, milk;          // how hard gas rises through it; instead of a nail a lump of chalk so wide, centimetres; how white the liquid is of chalk too fine to be seen
uniform vec4 red;                     // the copper that settles on it, and how much of it is there
varying vec3 vP, vN; varying float vY;
uniform float brim;
${PROBE}
${NOISE}
${SHADE}
${AIR}
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
/* the room behind, seen along a ray that has left the glass: the stone it stands on where the ray comes down to it */
vec3 seen(vec3 p, vec3 d) {
  float t = d.y < -.002 ? min((stone - p.y) / d.y, 1.6) : 1.2;
  vec4 c = projectionMatrix * viewMatrix * vec4(p + d * max(t, 0.), 1.);
  vec3 far = around(p, d, 2.4);
  if (c.w < .05) return far;
  vec2 uv = c.xy / c.w * .5 + .5, e = min(uv, 1. - uv);
  return mix(far, textureLod(room, uv, .4).rgb, smoothstep(0., .04, min(e.x, e.y)));
}
/* what the surface mirrors: the room, and the open coals, which are brighter than the room's own picture can hold */
vec3 mirrored(vec3 p, vec3 d, float soft) {
  vec3 c = around(p, d, soft);
  float t = d.y > .004 || d.y < -.004 ? (fire.y - p.y) / d.y : -1.;
  vec3 k = fire.xyz - p; float a = max(0., dot(k, d)), off = length(k - d * a) / fire.w;
  c += vec3(3.4, 1.25, .26) * flicker * smoothstep(1.15, .35, off) * (.55 + .9 * n3((p + d * a) * 70.));
  if (candle.w > 0.) { k = candle.xyz - p; a = max(0., dot(k, d)); k -= d * a; k.y *= .42; c += vec3(5.0, 3.0, 1.2) * smoothstep(.0072 + soft * .004, .0022, length(k)); }
  return c;
}
float wallAt(vec3 o, vec3 d, float from, int first, out vec3 n, out bool inside) {
  float best = 1e6; n = vec3(0., 1., 0.); inside = false;
  float dd = d.x * d.x + d.z * d.z, od = o.x * d.x + o.z * d.z, oo = o.x * o.x + o.z * o.z;
  for (int i = 0; i < N - 1; i++) {
    if (i < first) continue;
    if (i >= count - 1) break;
    vec4 a = line[i], b = line[i + 1]; float h = b.y - a.y;
    if (abs(h) < 1e-4) {
      if (abs(d.y) < 1e-6) continue;
      float t = (a.y - o.y) / d.y; if (t <= from || t >= best) continue;
      vec2 q = o.xz + d.xz * t; float r = length(q), k = (r - a.x) / (b.x - a.x);
      if (k < -.001 || k > 1.001) continue;
      vec2 g = mix(a.zw, b.zw, clamp(k, 0., 1.)); q /= max(r, 1e-5); best = t; n = normalize(vec3(q.x * g.x, g.y, q.y * g.x)); inside = i >= lip;
      continue;
    }
    float k = (b.x - a.x) / h, c = a.x + k * (o.y - a.y), e = k * d.y;
    float A = dd - e * e, B = od - c * e, C = oo - c * c, D = B * B - A * C;
    if (D < 0.) continue;
    float s = sqrt(D), q = -B - (B < 0. ? -s : s);
    /* the two roots, the exact way for a shallow ray */
    float t0 = abs(A) > 1e-9 ? q / A : 1e6, t1 = abs(q) > 1e-9 ? C / q : 1e6;
    for (int j = 0; j < 2; j++) {
      float t = j == 0 ? t0 : t1;
      if (t <= from || t >= best) continue;
      float y = o.y + d.y * t, w = (y - a.y) / h;
      if (w < -.0005 || w > 1.0005 || c + e * t < 0.) continue;
      vec2 g = mix(a.zw, b.zw, clamp(w, 0., 1.)), p = o.xz + d.xz * t; p /= max(length(p), 1e-5);
      best = t; n = normalize(vec3(p.x * g.x, g.y, p.y * g.x)); inside = i >= lip;
    }
  }
  return best;
}
/* how wide it is inside at this height */
float bore(float y) {
  float r = 0.;
  for (int i = 0; i < N - 1; i++) { if (i < lip) continue; if (i >= count - 1) break; vec4 a = line[i], b = line[i + 1]; float lo = min(a.y, b.y), hi = max(a.y, b.y); if (y >= lo && y <= hi && hi > lo) r = max(r, mix(a.x, b.x, (y - a.y) / (b.y - a.y))); }
  return r;
}
/* the nail: a square shaft drawn thin, a head struck flat */
float nailAt(vec3 p) {
  if (lump > 0.) { vec3 q = p / lump; return (length(q * vec3(.86, 1.18, 1.)) - 1. + .20 * (n3(q * 1.7 + 4.) - .5) + .10 * (n3(q * 4.3) - .5) + .035 * (n3(q * 13.) - .5)) * lump * .72; }
  vec2 q = abs(vec2(p.x - .05 * sin(p.y * 1.6), p.z)); float w = mix(.05, .185, clamp((p.y + 5.8) / 5.8, 0., 1.)), crust = .05 * red.a * n3(p * 8.);
  float a = max(max(q.x, q.y) - w, abs(p.y + 2.9) - 2.9), b = max(length(p.xz) - .52, abs(p.y - .08) - .14);
  return min(a, b) - crust;
}
/* how far along the ray it stands; behind the end of it, or missed: -1 */
float nailOn(vec3 o, vec3 d, float far, out vec3 n) {
  n = vec3(0.); if (rods < .5) return -1.;
  vec3 a = (rod * vec4(o, 1.)).xyz, k = mat3(rod) * d;
  /* a tight barrel round it first: most rays pass by */
  float A = dot(k.xz, k.xz), B = dot(a.xz, k.xz), C = dot(a.xz, a.xz) - (lump > 0. ? lump * lump * 1.9 : .38), D = B * B - A * C; if (D < 0. || A < 1e-6) return -1.;
  float t = max(0., (-B - sqrt(D)) / A), end = min(far, (-B + sqrt(D)) / A);
  for (int i = 0; i < 28; i++) {
    if (t > end) return -1.;
    float h = nailAt(a + k * t);
    if (h < .006) { vec3 p = a + k * t; vec2 e = vec2(.012, 0.); n = transpose(mat3(rod)) * normalize(vec3(nailAt(p + e.xyy) - nailAt(p - e.xyy), nailAt(p + e.yxy) - nailAt(p - e.yxy), nailAt(p + e.yyx) - nailAt(p - e.yyx))); return t; }
    t += max(h * .9, .006);
  }
  return -1.;
}
/* its own colour: dark iron, and the copper that takes it over in grains, a matt red */
vec3 nailLit(vec3 p, vec3 n, vec3 d, vec3 sky, vec3 glow, vec3 sun, float deep) {
  vec3 q = (rod * vec4(p, 1.)).xyz; float g = n3(q * 7.) * .6 + n3(q * 19.) * .4, on = p.y < level.w + .15 ? smoothstep(1. - red.a - .15, 1.12 - red.a, g) : 0.;
  if (lump > 0.) { vec3 c = vec3(.78, .76, .69) * (.80 + .22 * n3(q * 9.) + .16 * n3(q * 26.)); return c * (sky * (.30 + .75 * smoothstep(-.5, 1., n.y)) + glow * (.10 + .9 * max(0., dot(n, sun)))) * exp(-takes * deep); }
  vec3 c = mix(mix(vec3(.105, .10, .10), vec3(.035, .03, .027), smoothstep(.3, .7, g)), red.rgb * (.45 + .95 * n3(q * 31.)), on), wet = exp(-takes * deep);
  float back = pow(max(0., dot(reflect(d, n), normalize(sun + vec3(0., .4, 0.)))), 14.);
  return c * (sky * (.22 + .55 * smoothstep(-.4, 1., n.y) + .28 * max(0., -dot(n, d))) + glow * (.12 + 1.1 * max(0., dot(n, sun)))) * wet + (sky + glow) * back * mix(.09, .03, on) * wet;
}
/* hand-blown: the wall is never quite even, drawn out along the turn of the pipe, and holds small bubbles pulled long */
vec3 uneven(vec3 n, vec3 p, float k) {
  vec3 q = vec3(p.x * .55, p.y * .28, p.z * .55) + seed;
  vec3 w = vec3(n3(q), n3(q + 11.3), n3(q + 23.7)) - .5;
  float cord = n3(vec3(atan(p.z, p.x) * 1.2 + p.y * .35, p.y * 3.1, seed)) - .5;
  return normalize(n + w * .10 * k + vec3(0., 1., 0.) * cord * .055 * k);
}
/* a seed in the glass: x a dark ring, y a bright point */
vec2 bubbles(vec3 p, vec3 v) {
  float a = atan(p.z, p.x), r = max(length(p.xz), .3); vec2 u = vec2(a * r / .62, p.y / .74), c = floor(u), out2 = vec2(0.);
  for (int i = 0; i < 4; i++) {
    vec2 k = c + vec2(i & 1, i >> 1) - .0; vec3 s = vec3(k, seed);
    if (hash(s) > .26) continue;
    vec2 m = (k + .2 + .6 * vec2(hash(s + 3.), hash(s + 5.)) - u) * vec2(.62, .74); float R = .016 + .034 * pow(hash(s + 9.), 3.);
    m.y *= .55; float l = length(m) / R;
    out2 = max(out2, vec2(smoothstep(.45, .85, l) * smoothstep(1.12, .92, l), smoothstep(.42, .1, length(m / R - vec2(-.3, .3)))));
  }
  return out2;
}
/* The sediment: loose flakes, each a thing of its own that hangs, turns the light and sinks, the large ones faster; they lie down in a soft
   bed, and the liquid over them clears from the top. The ray goes from cell to cell of a lattice that sinks; a cell holds one flake or none. */
float bedAt(vec2 q) { return line[count - 1].y + fallen * (.10 + .82 * smoothstep(0., .9, settled)) + (.16 * (n3(vec3(q * 2.3, seed)) - .5) + .09 * (n3(vec3(q * 6.1, seed + 4.)) - .5)) * smoothstep(0., .25, fallen); }
void flakes(vec3 o, vec3 d, float path, float S, float fast, float kind, vec3 sun, vec3 sky, vec3 glow, inout vec3 sum, inout vec3 thru) {
  float gone = smoothstep(0., .9, settled), top = mix(level.w + .8, line[count - 1].y + .9 * fallen, gone), foot = line[count - 1].y;
  vec3 shift = vec3(kind * 3.1, sunk * fast, kind * 1.7), q = (o + shift) / S, c = floor(q), g = sign(d + 1e-7), e = 1. / max(abs(d), vec3(1e-5)), next = ((c + max(g, 0.) - q) * g) * e;
  for (int i = 0; i < 22; i++) {
    float leave = min(next.x, min(next.y, next.z)) * S;
    vec3 k = c + seed * 7.; float h = hash(k), a = hash(k + 17.3);
    vec3 m = (c + .5 + (vec3(hash(k + 5.1), hash(k + 9.7), a) - .5) * .30) * S - shift;
    /* where the alkali has come to, and where it has not yet sunk away */
    float off = length(m.xz - strike), came = smoothstep(.2, -.25, off / 6. + .62 - fallen * 1.5 - .34 * fresh * smoothstep(2., .2, off)), here = came * (.20 + .52 * smoothstep(0., .8, fallen)) * smoothstep(top + .5, top - .5, m.y + (a - .5) * 2.6) * step(foot, m.y);
    if (h < here) {
      float R = S * (.13 + .19 * hash(k + 2.9)) * smoothstep(0., .10, here - h);
      vec3 w = m - o; float tc = dot(w, d); vec3 x = (o + d * tc - m) / max(R, 1e-3); float b = length(x);
      if (tc > 0. && tc < path && b < 1.2) {
        float n1 = n3(x * 1.35 + h * 91.), n2 = n3(x * 3.6 + a * 57.), rim = .50 + .85 * n1, body = smoothstep(rim, rim * .45, b) * (.50 + .62 * n2);
        if (body > .01) {
          vec3 f = normalize(x - d * sqrt(max(0., 1.3 - b * b)) + .9 * (vec3(n1, n2, n3(x * 3.1 + 7.)) - .5)); float deep = max(0., level.w - m.y);
          vec3 lit = sky * exp(-takes * deep * .7) * (.42 + .95 * smoothstep(-.4, 1., f.y)) + glow * exp(-takes * 1.6) * (.16 + 1.25 * max(0., dot(f, sun)));
          float al = min(.94, body * 1.15); vec3 fore = thru * exp(-takes * tc * .85);
          sum += fore * al * sediment * lit * (.80 + .45 * n2); thru *= 1. - al;
        }
      }
    }
    if (leave > path || max(thru.r, max(thru.g, thru.b)) < .02) break;
    vec3 go = step(next.xyz, min(next.yzx, next.zxy)); if (go.x + go.y + go.z < .5) go = vec3(1., 0., 0.); c += go * g; next += go * e;
  }
}
void main() {
  vec3 v = normalize(vP - cameraPosition), d = normalize(mat3(inv) * v), touch = (inv * vec4(vP, 1.)).xyz * 100., o = touch - d * 26.;
  mat3 back = transpose(mat3(inv));
  vec3 up = level.xyz, sum = vec3(0.), thru = vec3(1.);
  int in1 = 0;                          // 0 air, 1 glass, 2 the liquid
  bool hold = false; float from = 1e-3;
  vec4 q = airAt(vP + vec3(0., .03, 0.), vec3(0., 1., 0.)), qs = airAt(vP, normalize(vec3(fire.x - vP.x, .1, fire.z - vP.z)));
  vec3 sh = shade(vP, vec3(0., 1., 0.)), glow = vec3(1.9, .86, .30) * qs.a * flicker * sh.z, sky = q.rgb * sh.y + candleAt(vP, normalize(candle.xyz - vP)) * .7;
  for (int b = 0; b < ${NEAR[1]}; b++) {
    if (b >= most) break;
    /* the first meeting is told by the shape itself, as it was drawn */
    vec3 n; bool inside; float t; bool plane = false;
    if (b == 0) { t = 26.; n = normalize(vN); inside = vY > brim; hold = false; } else t = wallAt(o, d, from, in1 != 1 && hold ? lip : 0, n, inside);
    if (in1 != 1 && filled > 0.) {
      float dn = dot(d, up), tp = abs(dn) > 1e-5 ? (level.w - dot(o, up)) / dn : -1.;
      if (tp > from && tp < t) { vec3 p = o + d * tp; float R = bore(p.y), r = length(p.xz);
        if (hold || r < R && p.y > line[count - 1].y) { t = tp; plane = true; hold = true;
          /* water climbs the glass at its edge, and rings run out from where the stream strikes */
          float edge = max(0., R - r); vec3 radial = vec3(p.x, 0., p.z) / max(r, 1e-4);
          n = up - radial * exp(-edge / .11) * 1.25; vec2 k = p.xz - strike; float l = length(k) + .02;
          n += vec3(k.x, 0., k.y) / l * ripple * (.16 * sin(l * 9.5 - time * 24.) * exp(-l * .75) + .10 * sin(l * 17. - time * 37.) * exp(-l * 1.6));
          n.xz += ripple * .05 * (vec2(n3(vec3(p.xz * 2.4, time * 3.)), n3(vec3(p.xz * 2.4, time * 3. + 9.))) - .5); n = normalize(n); } }
    }
    /* the stream that falls into it, seen through the wall */
    if (in1 == 0 && hold && b > 0 && flow.w > 0.) {
      vec3 e = o - flow.xyz; float k = dot(d, falls.xyz), m = 1. - k * k, ta = (k * dot(e, falls.xyz) - dot(e, d)) / max(m, 1e-3), la = dot(e + d * ta, falls.xyz); vec3 x = e + d * ta - falls.xyz * la;
      float l = length(x) / flow.w;
      if (ta > 0. && ta < t && la > 0. && l < 1.) { vec3 g = normalize(x / flow.w - d * sqrt(1. - l * l)); vec3 at = back * (o + d * ta) * .01 + (vP - back * ((inv * vec4(vP, 1.)).xyz)); sum += thru * smoothstep(1., .8, l) * (mirrored(at, normalize(back * reflect(d, g)), .5) * (.05 + .8 * pow(l, 5.)) + (sky + glow) * .06); thru *= 1. - .45 * smoothstep(1., .75, l) * l; }
    }
    if (rods > .5 && in1 == 0) { vec3 nn; float tn = nailOn(o, d, min(t, 40.), nn); if (tn > 0. && (b > 0 || hold || inside || plane)) { sum += thru * nailLit(o + d * tn, nn, d, sky, glow, normalize(mat3(inv) * (fire.xyz - vP)), 0.); gl_FragColor = vec4(sum, 1.); return; } }
    if (t > 1e5) break;
    vec3 p = o + d * t; float path = min(t, 14.);
    if (b > 0) {
      if (in1 == 1) thru *= exp(-wall * path);
      else if (in1 == 2) {
        /* the bed at the bottom ends the ray */
        vec3 sun = normalize(mat3(inv) * (fire.xyz - vP)); bool lies = false; float len = path;
        vec3 nn; float tn = nailOn(o, d, len, nn); if (tn > 0.) len = tn;
        if (fallen > .02) {
          float y0 = bedAt(o.xz); if (o.y < y0) { lies = true; len = 0.; } else if (d.y < -1e-3) { float tb = (y0 - o.y) / d.y; for (int i = 0; i < 3; i++) tb = (bedAt(o.xz + d.xz * tb) - o.y) / d.y; if (tb < path) { lies = true; len = max(0., tb); } }
          flakes(o, d, len, .92, 1., 0., sun, sky, glow, sum, thru);
          if (most > 6) flakes(o, d, len, .50, .62, 1., sun, sky, glow, sum, thru);
          float mist = fallen * (1. - .85 * smoothstep(0., .8, settled)) * .055 * len; sum += thru * mist * sediment * (sky * .8 + glow * .35); thru *= exp(-mist);
        }
        thru *= exp(-takes * len);
        if (fizz > .01) {
          /* gas: beads that rise, layer behind layer, small at the foot and larger on the way; the top is covered with them */
          float wide = .16 + .10 * fizz;
          for (int i = 0; i < 9; i++) { float s = len * (float(i) + .5) / 9.; vec3 q = o + d * s; float k = float(i) * 3.7, high = clamp((q.y - .7) / max(.5, level.w - .7), 0., 1.);
            vec3 c = vec3(q.x + .05 * sin(time * 7. + q.y * 3. + k), q.y - time * (7. + 4. * hash(vec3(floor(q.xz / .34), k))), q.z) / .34, e = floor(c), h = vec3(hash(e + k), hash(e + k + 7.), hash(e + k + 13.)); if (h.x > fizz * .62) continue;
            float R = (.10 + .20 * h.y) * mix(.55, 1.15, high); vec3 m = (fract(c) - .5) - (h - .5) * .3; m -= d * dot(m, d); float l = length(m) / R; if (l > 1.) continue;
            float rim = smoothstep(.55, .95, l), spark = smoothstep(.34, .10, length(m / R - vec3(-.25, .30, -.12))); float al = (.10 + .62 * rim) * smoothstep(1., .92, l) * (.45 + .55 * fizz);
            sum += thru * (al * (sky * 1.05 + glow * .5) * (.55 + .6 * rim) + spark * (sky + glow) * .9); thru *= 1. - al * .8; }
          float up1 = level.w - (o.y + d.y * (d.y > 0. ? len : 0.)), thick = .10 + .62 * fizz; if (up1 < thick) { vec3 q = o + d * (d.y > 0. ? max(0., len - max(0., thick - up1) / max(d.y, .25)) : 0.);
            float f1 = n3(vec3(q * 8.) + vec3(0., -time * 1.7, 0.)), f2 = n3(q * 21. + vec3(time * .9, -time * 2., 0.)), a = smoothstep(thick, thick * .35, up1) * smoothstep(.30, .55, f1 * .55 + f2 * .45 + .22 * fizz) * min(1., fizz * 1.6) * .82; sum += thru * a * (sky * (.75 + .5 * f2) + glow * .42) * .92; thru *= 1. - a; }
        }
        if (milk > 0.) { float a = 1. - exp(-milk * 1.15 * len); sum += thru * a * vec3(.88, .89, .86) * (sky * (.62 + .30 * smoothstep(-1., 1., d.y)) + glow * (.16 + .34 * max(0., dot(d, sun)))); thru *= 1. - a; }
        /* the solution itself gives a little of the light back, in its own colour */
        sum += thru * (sky * .55 + glow * .22) * exp(-takes * 1.1) * .034 * len;
        if (tn > 0. && !lies) { vec3 b1 = o + d * len; sum += thru * nailLit(b1, nn, d, sky, glow, sun, min(1.2, max(0., level.w - b1.y)) * .7); gl_FragColor = vec4(sum, 1.); return; }
        if (lies) {
          vec3 b1 = o + d * len; float a = n3(b1 * 9. + seed), c1 = n3(b1 * 3.4 + 5.), h1 = bedAt(b1.xz), dx = bedAt(b1.xz + vec2(.09, 0.)) - h1, dz = bedAt(b1.xz + vec2(0., .09)) - h1; vec3 f = len > 0. ? normalize(vec3(-dx, .09, -dz)) : vec3(-d.x, .25, -d.z);
          vec3 lit = sky * exp(-takes * max(0., level.w - b1.y) * .7) * (.35 + .85 * smoothstep(-.2, 1., f.y)) + glow * exp(-takes * 1.6) * (.20 + 1.1 * max(0., dot(f, sun)));
          sum += thru * sediment * lit * (.66 + .50 * a * (.5 + c1)); gl_FragColor = vec4(sum, 1.); return;
        }
      }
    }
    if (dot(n, d) > 0.) n = -n;
    int next = plane ? (in1 == 2 ? 0 : 2) : in1 == 1 ? (inside && filled > 0. && dot(p, up) < level.w ? 2 : 0) : 1;
    if (in1 != 1 && !plane) hold = inside; else if (in1 == 1) hold = inside;
    vec3 w = back * p * .01 + (vP - back * ((inv * vec4(vP, 1.)).xyz));
    if (!plane) {
      n = uneven(n, p, in1 == 0 && b == 0 ? 1. : .7);
      if (b < 5 && next == 1) { vec2 s = bubbles(p, d); thru *= 1. - .55 * s.x; sum += thru * (sky * .9 + glow * .5) * s.y * .8; }
    }
    float a = in1 == 0 ? 1. : in1 == 1 ? 1.52 : 1.335, c = next == 0 ? 1. : next == 1 ? 1.52 : 1.335, e = a / c, nv = clamp(-dot(n, d), 0., 1.);
    float s2 = e * e * (1. - nv * nv), F = 1.;
    if (s2 < 1.) { float k = (a - c) / (a + c); k *= k; F = k + (1. - k) * pow(1. - (a > c ? sqrt(1. - s2) : nv), 5.); }
    vec3 r = reflect(d, n);
    if (s2 >= 1.) { d = r; next = in1; }
    else {
      if (b < 4) sum += thru * F * (b < 2 ? mirrored(w, normalize(back * r), b == 0 ? .3 : 1.6) : around(w, normalize(back * r), 1.8)) * (b == 0 ? 1.1 : .75);
      thru *= 1. - F; d = normalize(refract(d, n, e));
    }
    from = b == 0 && !plane ? (most < ${NEAR[1]} ? .11 : .035) : 2e-3; o = p; in1 = next;
    if (max(thru.r, max(thru.g, thru.b)) < .012) { gl_FragColor = vec4(sum, 1.); return; }
  }
  vec3 w = back * o * .01 + (vP - back * ((inv * vec4(vP, 1.)).xyz));
  gl_FragColor = vec4(sum + thru * seen(w, normalize(back * d)), 1.);
}`;

/** a line of the wall from the axis under the foot, out and up to the lip, down the inner wall to the axis; metres */
export interface Shape { outer: [number, number][]; inner: [number, number][] }
/** a wide-mouthed bottle, its foot pushed up into the body; after London Museum A15313, half as big again */
export const BOTTLE: Shape = {
  outer: [[0, .0135], [.010, .0125], [.020, .0065], [.0265, .0012], [.0305, 0], [.0350, .0014], [.0385, .0060], [.0400, .0160], [.0402, .0400], [.0400, .0640], [.0382, .0800], [.0330, .0925], [.0250, .1010], [.0180, .1065], [.0152, .1120], [.0146, .1200], [.0150, .1270], [.0172, .1310], [.0196, .1326], [.0200, .1338]],
  inner: [[.0190, .1346], [.0160, .1330], [.0132, .1290], [.0122, .1200], [.0128, .1118], [.0160, .1045], [.0232, .0985], [.0308, .0902], [.0356, .0788], [.0374, .0640], [.0376, .0400], [.0374, .0170], [.0356, .0090], [.0310, .0060], [.0265, .0066], [.0200, .0115], [.0100, .0170], [0, .0182]],
};
export const PHIAL: Shape = { outer: BOTTLE.outer.map(([r, y]) => [r * .86, y * .86]), inner: BOTTLE.inner.map(([r, y]) => [r * .86, y * .86]) };
/** a plain tumbler, thick in the foot, its rim rounded in the fire; after London Museum C01815 */
export const TUMBLER: Shape = {
  outer: [[0, .0016], [.014, .0014], [.0205, .0004], [.0248, 0], [.0272, .0010], [.0284, .0034], [.0292, .0100], [.0312, .0400], [.0328, .0700], [.0338, .0960], [.0340, .1012], [.0338, .1026]],
  inner: [[.0329, .1032], [.0320, .1026], [.0316, .1008], [.0312, .0960], [.0302, .0700], [.0287, .0400], [.0266, .0130], [.0252, .0088], [.0212, .0070], [.0120, .0066], [0, .0066]],
};

/** a sharper line drawn through the few points, and which way the wall looks at each */
function drawn(s: Shape, N: number): { at: T.Vector2[]; lean: T.Vector2[]; lip: number } {
  const all = [...s.outer, ...s.inner], tight = N - 1, curve = new T.SplineCurve(all.map(([r, y]) => new T.Vector2(r * 100, y * 100))), at: T.Vector2[] = [];
  /* most points where it turns most */
  const steps = 1200, pts = curve.getPoints(steps), turn = [0];
  for (let i = 1; i <= steps; i++) { const a = pts[i - 1]!, b = pts[i]!, c = pts[Math.min(steps, i + 1)]!, u = b.clone().sub(a), v = c.clone().sub(b); turn.push(turn[i - 1]! + u.length() * .16 + Math.abs(Math.atan2(u.x * v.y - u.y * v.x, u.dot(v))) * .8); }
  const whole = turn[steps]!; let j = 0, lip = 0, high = -1;
  for (let i = 0; i <= tight; i++) { while (j < steps && turn[j]! < whole * i / tight) j++; const p = pts[j]!.clone(); p.x = Math.max(0, p.x); at.push(p); }
  at[0]!.x = 0; at[tight]!.x = 0;
  at.forEach((p, i) => { if (p.y > high) { high = p.y; lip = i; } });
  const lean = at.map((_, i) => { const a = at[Math.max(0, i - 1)]!, b = at[Math.min(tight, i + 1)]!, d = b.clone().sub(a).normalize(); return new T.Vector2(d.y, -d.x); });
  lean[0]!.set(0, -1); lean[tight]!.set(0, 1);
  return { at, lean, lip };
}

export interface Vessel { mesh: T.Mesh; u: Record<string, T.IUniform>; /** how much of it is full, 0..1 of its room */ part: number; /** the lowest point of the lip is this far under the level, metres; below nothing it runs */ over: number; step(dt: number): void; /** the lip's point the liquid leaves by, in the world */ mouth: T.Vector3; /** the share of its room that lies under this height, metres */ share(height: number): number; dispose(): void }

export function blower(f: Finishes, room: T.Texture, coals: T.Vector3, stone: number) {
  const plain = new URLSearchParams(location.search).has('plain');
  const base = { ...f.mirror, chance: CHANCE, time: f.time, room: { value: room }, fire: { value: new T.Vector4(coals.x, coals.y, coals.z, .17) }, stone: { value: stone } };
  let seed = 0;
  return function vessel(shape: Shape, wall: [number, number, number], takes: [number, number, number], part: number): Vessel {
    const tell = (n: number): { at: T.Vector2[]; lip: number; line: T.Vector4[] } => { const { at, lean, lip } = drawn(shape, n), line = at.map((p, i) => new T.Vector4(p.x, p.y, lean[i]!.x, lean[i]!.y)); while (line.length < N) line.push(line[line.length - 1]!.clone()); return { at, lip, line }; };
    const full = tell(NEAR[0]), short = tell(FAR[0]), { at, lip } = full;
    const geometry = new T.LatheGeometry(at.map((p) => new T.Vector2(p.x / 100, p.y / 100)), 96);
    const u: Record<string, T.IUniform> = { ...base, mine: { value: new T.Vector2(-1, -1) }, inv: { value: new T.Matrix4() }, line: { value: full.line }, count: { value: full.at.length }, lip: { value: lip }, most: { value: NEAR[1] }, brim: { value: (lip - .5) / (at.length - 1) },
      level: { value: new T.Vector4(0, 1, 0, 0) }, wall: { value: new T.Vector3(...wall) }, takes: { value: new T.Vector3(...takes) }, sediment: { value: new T.Vector3(.5, .7, .6) }, filled: { value: part > 0 ? 1 : 0 }, full: { value: part }, seed: { value: 3.7 + seed++ * 5.3 },
      fallen: { value: 0 }, rod: { value: new T.Matrix4() }, rods: { value: 0 }, fizz: { value: 0 }, lump: { value: 0 }, milk: { value: 0 }, red: { value: new T.Vector4(.60, .115, .035, 0) }, settled: { value: 0 }, fresh: { value: 0 }, sunk: { value: 0 }, flow: { value: new T.Vector4() }, falls: { value: new T.Vector4(0, 1, 0, 0) }, ripple: { value: 0 }, strike: { value: new T.Vector2() } };
    const mesh = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: T.FrontSide }));
    /* its nearest side first, in depth alone: the ray is then followed once for a point, not again for the wall behind */
    const front = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'void main() { gl_FragColor = vec4(0.); }', colorWrite: false })); front.renderOrder = -5; mesh.add(front);
    mesh.matrixAutoUpdate = false; geometry.computeBoundingSphere(); const size = new T.Vector2(), here = new T.Vector3(), tall = (at[lip]!.y / 100);
    /* the long way of telling is only for what is near: how tall it stands on the picture decides */
    mesh.onBeforeRender = (gl, _s, camera) => { gl.getDrawingBufferSize(size); const px = tall / Math.max(.05, here.setFromMatrixPosition(mesh.matrixWorld).distanceTo(camera.getWorldPosition(q))) * camera.projectionMatrix.elements[5]! * .5 * size.y, by = plain || px < TALL_ON_PAGE; if (by === (u.most!.value === FAR[1])) return; const w = by ? short : full; u.line!.value = w.line; u.count!.value = w.at.length; u.lip!.value = w.lip; u.most!.value = by ? FAR[1] : NEAR[1]; (mesh.material as T.ShaderMaterial).uniformsNeedUpdate = true; };
    /* its room in small equal parts: the level stands where the filled share of them lies under it, however it leans */
    const inner = at.slice(lip), cells: T.Vector3[] = [];
    { const lo = inner[inner.length - 1]!.y, hi = inner[0]!.y, bore = (y: number): number => { let r = 0; for (let i = 0; i + 1 < inner.length; i++) { const a = inner[i]!, b = inner[i + 1]!; if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) r = Math.max(r, a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)); } return r; };
      const step = .30; for (let y = lo + step / 2; y < hi; y += step) { const R = bore(y); for (let x = -5 + step / 2; x < 5; x += step) for (let z = -5 + step / 2; z < 5; z += step) if (x * x + z * z < R * R) cells.push(new T.Vector3(x, y, z)); } }
    const heights = new Float32Array(cells.length), up = new T.Vector3(0, 1, 0), lag = new T.Vector3(), way = new T.Vector3(), was = new T.Vector3(), speed = new T.Vector3(), q = new T.Vector3(), top = at[lip]!; let told = '', first = true;
    const v: Vessel = { mesh, u, part, over: -1, mouth: new T.Vector3(), share: (h) => cells.reduce((n, c) => n + (c.y < h * 100 ? 1 : c.y < h * 100 + .3 ? 1 - (c.y - h * 100) / .3 : 0), 0) / cells.length, dispose() { geometry.dispose(); (mesh.material as T.Material).dispose(); (front.material as T.Material).dispose(); },
      step(dt) {
        const inv = (u.inv!.value as T.Matrix4).copy(mesh.matrix).invert(); mesh.matrixWorldNeedsUpdate = true;
        /* the liquid swings behind the vessel: a pendulum of its width */
        q.setFromMatrixPosition(mesh.matrix);
        if (first) { was.copy(q); first = false; }
        if (dt > 0) {
          const now = q.clone().sub(was).divideScalar(dt), pull = now.clone().sub(speed).divideScalar(dt).clampLength(0, 12); if (now.length() > 5) { now.set(0, 0, 0); pull.set(0, 0, 0); }
          speed.lerp(now, Math.min(1, dt * 30)); was.copy(q); pull.y = 0;
          for (let i = 0; i < 2; i++) { way.addScaledVector(lag, -20 * 20 * dt / 2).addScaledVector(pull, -20 * 20 / 9.8 * dt / 2).multiplyScalar(Math.exp(-2.3 * dt / 2)); lag.addScaledVector(way, dt / 2).clampLength(0, .32); }
        }
        if (!v.part) { u.filled!.value = 0; v.over = -1; return; }
        u.filled!.value = 1;
        up.set(lag.x, 1, lag.z).normalize().transformDirection(inv);
        const key = `${up.x.toFixed(3)} ${up.z.toFixed(3)} ${v.part.toFixed(4)}`, l = u.level!.value as T.Vector4;
        if (key !== told) { told = key; for (let i = 0; i < cells.length; i++) heights[i] = cells[i]!.dot(up); heights.sort(); const k = v.part * (cells.length - 1), a = Math.floor(k); l.set(up.x, up.y, up.z, heights[a]! + (heights[Math.min(cells.length - 1, a + 1)]! - heights[a]!) * (k - a)); }
        /* the lowest point of the lip */
        const r = Math.hypot(up.x, up.z), low = top.y * up.y - top.x * r; v.over = (l.w - low) / 100;
        v.mouth.set(r > 1e-4 ? -up.x / r * top.x : top.x, top.y, r > 1e-4 ? -up.z / r * top.x : 0).divideScalar(100).applyMatrix4(mesh.matrix);
      } };
    return v;
  };
}

/** what falls from a lip: it leaves with a small speed, gathers more, grows thin, and breaks into beads low down. It begins at the lip and
 *  ends there: `from` and `to` are the times of falling between which there is water */
export function falling(f: Finishes, room: T.Texture) {
  const u = { ...f.mirror, room: { value: room }, a: { value: new T.Vector3() }, v0: { value: new T.Vector3() }, wide: { value: .002 }, from: { value: 0 }, to: { value: 0 }, time: f.time, tint: { value: new T.Vector3(1, 1, 1) }, chance: CHANCE, mine: { value: new T.Vector2(-1, -1) } };
  const mesh = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 14, 40, true).translate(0, .5, 0), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.BackSide,
    vertexShader: /* glsl */ `uniform vec3 a, v0; uniform float wide, from, to, time; varying vec3 vN, vP; varying float vS;
      void main() { float s = 1. - position.y, t = mix(from, to, s); vS = t; vec3 p = a + v0 * t + vec3(0., -4.905 * t * t, 0.), v = v0 + vec3(0., -9.81 * t, 0.); float sp = length(v);
        vec3 y = v / sp, x = normalize(cross(y, vec3(0., 0., 1.))), z = cross(x, y);
        float age = time - t, thin = sqrt(max(length(v0), .12) / sp), wave = sin(age * 61. + 1.7) * .5 + sin(age * 97.) * .5;
        float r = wide * thin * (1. + smoothstep(.03, .16, t) * .34 * wave) * smoothstep(0., .03, s + .012) * (.25 + .75 * smoothstep(1., .96, s));
        p += (x * sin(age * 9.) + z * cos(age * 7.3)) * .0011 * smoothstep(.0, .15, t);
        vN = x * position.x + z * position.z; vP = p + vN * r * (1. + (1. - smoothstep(0., .022, t)) * vec3(.0, 0., 1.4)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    fragmentShader: /* glsl */ `uniform sampler2D room; uniform mat4 projectionMatrix; uniform vec3 tint; varying vec3 vN, vP; varying float vS;
      ${PROBE}
      ${AIR}
      uniform vec3 coals;
      void main() { vec3 v = normalize(vP - cameraPosition), n = normalize(vN); float nv = clamp(-dot(n, v), 0., 1.);
        vec3 b = refract(v, n, .75), q = vP + b * .16; vec4 c = projectionMatrix * viewMatrix * vec4(q, 1.); vec2 uv = clamp(c.xy / c.w * .5 + .5, .002, .998);
        vec3 r = reflect(v, n), k = coals - vP; float a = max(0., dot(k, r)), off = length(k - r * a) / .2, F = .02 + .98 * pow(1. - nv, 5.);
        vec4 l = airAt(vP, n);
        vec3 col = textureLod(room, uv, .6).rgb * tint * (.55 + .5 * nv) + (around(vP, r, .5) + vec3(3.4, 1.25, .26) * flicker * smoothstep(1.1, .3, off)) * F * 1.2 + (l.rgb * .10 + vec3(1.9, .86, .30) * l.a * flicker * .05);
        gl_FragColor = vec4(col, smoothstep(.0, .25, nv) * .92); }` }));
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 3;
  return { mesh, u, /** seconds from the lip down to this height */ fall: (h: number): number => { const v = u.v0.value.y; return (v + Math.sqrt(Math.max(0, v * v + 19.62 * h))) / 9.81; } };
}

/** light that has gone through a full glass and lies on the stone beyond it, in the liquid's own colour */
export function cast(f: Finishes, coals: T.Vector3) {
  const u = { ...f.mirror, mine: { value: new T.Vector2(-1, -1) }, takes: { value: new T.Vector3() }, cloudy: { value: 0 }, at: { value: new T.Vector3() }, chance: CHANCE, hot: { value: coals } };
  const mesh = new T.Mesh(new T.PlaneGeometry(.44, .44).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: 'varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `uniform vec3 at, takes, hot; uniform float cloudy; varying vec3 vP;
      ${PROBE}
      ${NOISE}
      ${SHADE}
      ${AIR}
      /* a full glass is a lens on its side: a bright spindle behind it, then the light falls apart */
      float lens(vec2 p, vec2 way, float reach) { float l = dot(p, way), s = abs(dot(p, vec2(-way.y, way.x))); float w = mix(.022, .004, smoothstep(.025, .062, l)) + .16 * max(0., l - .062); return smoothstep(w, w * .25, s) * smoothstep(.026, .036, l) * smoothstep(reach, .05, l) * .02 / w; }
      void main() { vec2 p = vP.xz - at.xz; vec3 w = at - vec3(-.80, 2., -1.), c = at - hot;
        vec4 q = airAt(vP + vec3(0., .02, 0.), vec3(0., 1., 0.)); vec3 s = shade(vP, vec3(0., 1., 0.));
        float swim = .7 + .6 * n3(vec3(p * 90., 3.));
        vec3 a = q.rgb * 1.1 * lens(p, normalize(w.xz), .17) * exp(-takes * 3.2), b = vec3(1.9, .86, .30) * q.a * flicker * 1.3 * lens(p, normalize(c.xz), .13) * exp(-takes * 3.);
        vec2 e = at.xz - candle.xz; float k2 = dot(e, e) + .02; b += vec3(1., .60, .25) * candle.w / k2 * .30 * lens(p, normalize(e), .16) * exp(-takes * 3.);
        gl_FragColor = vec4((a + b) * swim * .12 * (1. - .85 * cloudy) * smoothstep(.22, .14, length(p)), 1.); }` }));
  mesh.renderOrder = 4;
  return { mesh, u };
}

/** a little heap of dried sediment as it slides out of a paper: a cone at its own slope, slumped to one side, crumbs run down to its foot */
export function mound(f: Finishes, colour: T.Vector3, wide: number, high: number, seed: number) {
  let x = seed * 7919 + 13; const chance = (): number => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
  const lumps = Array.from({ length: 9 }, () => { const a = chance() * 6.283, r = Math.sqrt(chance()) * .8; return [Math.cos(a) * r, Math.sin(a) * r, .10 + chance() * .22, chance() * .28 - .06] as const; }), ox = (chance() - .5) * .3, oz = (chance() - .5) * .3;
  const top = (px: number, pz: number): number => { const r = Math.hypot(px - ox * (1 - Math.hypot(px, pz)), pz - oz * (1 - Math.hypot(px, pz))), a = Math.atan2(pz, px), k = 1 + .09 * Math.sin(a * 2 + seed) + .035 * Math.sin(a * 3 + seed * 3) + .022 * Math.sin(a * 7 + seed) + .018 * Math.sin(a * 13 + seed * 5); let h = Math.max(0, 1 - r / k); /* the slope runs out gently at the foot, the top is round */ h = h * h * (3 - 2 * h) * .35 + h * .65; h = .93 - Math.log(1 + Math.exp((.93 - h) * 14)) / 14 + .004; for (const [lx, lz, lr, lh] of lumps) h += lh * .8 * Math.exp(-((px - lx) ** 2 + (pz - lz) ** 2) / (lr * lr)) * Math.min(1, Math.max(0, h) * 5); return h; };
  const at: number[] = [], ix: number[] = [], R = 30, S = 88;
  at.push(0, top(0, 0) * high, 0);
  for (let i = 1; i <= R; i++) for (let j = 0; j < S; j++) { const a = j / S * 6.2832, r = i / R * 1.14, px = Math.cos(a) * r, pz = Math.sin(a) * r, h = top(px, pz); at.push(px * wide, h * high - (h <= 0 ? .0006 : 0), pz * wide); }
  for (let j = 0; j < S; j++) { ix.push(0, 1 + (j + 1) % S, 1 + j); for (let i = 0; i < R - 1; i++) { const a = 1 + i * S + j, c = 1 + i * S + (j + 1) % S; ix.push(a, c, c + S, a, c + S, a + S); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setIndex(ix); g.computeVertexNormals();
  const u = { ...f.mirror, mine: { value: new T.Vector2(-1, -1) }, chance: CHANCE, colour: { value: colour.clone() }, seed: { value: seed } };
  const paint = (many: boolean): T.ShaderMaterial => new T.ShaderMaterial({ uniforms: u, defines: many ? { MANY: '' } : {},
    vertexShader: /* glsl */ `varying vec3 vP, vN, vL; varying float vC;
      void main() { vec4 p = vec4(position, 1.); vN = normal; vC = .5;
        #ifdef MANY
        p = instanceMatrix * p; vN = normalize(normalize(mat3(instanceMatrix) * normal) * .75 + normalize(vec3(p.x, .012, p.z))); vC = fract(sin(dot(instanceMatrix[3].xz, vec2(12989.8, 78233.))) * 43758.5);
        #endif
        vL = p.xyz; vec4 w = modelMatrix * p; vP = w.xyz; vN = normalize(mat3(modelMatrix) * vN); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `uniform vec3 colour; uniform float seed; varying vec3 vP, vN, vL; varying float vC;
      ${PROBE}
      ${NOISE}
      ${SLOPEZ}
      ${SHADE}
      ${AIR}
      void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
        float a = n3(vL * 1500. + seed), b = n3(vL * 620. + 3.), c = n3(vL * 210. + seed);
        #ifndef MANY
        n = tilted(n, vP, (a * .42 + b * .58) * .0009);
        #endif
        vec3 s = shade(vP + n * .002, n); vec4 q = airAt(vP + n * .008, n);
        vec3 fire = vec3(1.9, .86, .30) * q.a * flicker * s.z * (.25 + 1.25 * clamp(dot(n, normalize(coals - vP)), 0., 1.));
        float turned = dot(n, normalize(vec3(-.80, 2., -1.) - vP));
        vec3 light = (q.rgb * s.y * 1.15 * mix(.30, 1.45, smoothstep(-.15, .95, turned)) + mix(vec3(dot(fire, vec3(.45, .45, .1))), fire, .72)) * s.x + candleAt(vP, n);
        /* between the grains it is darker and its colour is deeper; a broken face is pale */
        float pit = smoothstep(.58, .24, a * .5 + b * .5) * .55;
        vec3 k = mix(colour, vec3(dot(colour, vec3(.34))), .10) * mix(vec3(1.14), colour * .6 + .45, pit) * (.86 + .24 * c + .16 * (vC - .5));
        gl_FragColor = vec4(k * light * (1.10 - .30 * pit) + vec3(.02) * pow(1. - clamp(dot(n, v), 0., 1.), 4.) * light, 1.); }` });
  const mesh = new T.Mesh(g, paint(false)), grain = new T.IcosahedronGeometry(1, 0), n = 900, many = new T.InstancedMesh(grain, paint(true), n), m = new T.Matrix4(), e = new T.Euler(), qq = new T.Quaternion();
  for (let i = 0; i < n; i++) {
    /* most lie on the slope, some have run off it */
    const a = chance() * 6.283, off = i > n * .84, r = off ? 1.0 + chance() ** 2 * .26 : Math.sqrt(chance()) * 1.04, px = Math.cos(a) * r, pz = Math.sin(a) * r, size = (.00025 + .00095 * chance() ** 4) * (off ? .85 : 1);
    qq.setFromEuler(e.set(chance() * 6, chance() * 6, chance() * 6)); m.compose(new T.Vector3(px * wide, Math.max(0, top(px, pz)) * high + size * .45 + (off ? (r - 1) * .0035 : 0), pz * wide), qq, new T.Vector3(size, size * (.6 + .5 * chance()), size * (.7 + .5 * chance()))); many.setMatrixAt(i, m);
  }
  mesh.frustumCulled = many.frustumCulled = false; mesh.add(many);
  return { mesh, u };
}
const SLOPEZ = /* glsl */ `
vec3 tilted(vec3 n, vec3 p, float h) { vec3 px = dFdx(p), py = dFdy(p), r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1); vec3 g = (dFdx(h) * r1 + dFdy(h) * r2) * .8; g *= .10 / (.10 + length(g) / max(abs(det), 1e-12)); return normalize(abs(det) * n - sign(det) * g); }`;
