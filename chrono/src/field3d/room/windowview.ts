/* field3d/room/windowview.ts — what is seen through a window of a 1:1 scene (board task L-12): the ground outside, what stands on it
   and the sky, painted on the pane by the ray that passes through it. Not a picture: the rows of trees and houses stand at their own
   distances round the scene, so they slide against each other as the eye moves; the season is the scene's own date and latitude —
   bare trees and snow in a Petersburg February, yellow leaves at Yasnaya Polyana in October. What stands there is ours, a kind of
   country (`view` of the scene), not a survey. A function of the ray, the eye and the scene's clock. */
import * as THREE from 'three';
import type { RoomScene } from '../../types/sandbox';
import { CLOUDS_GLSL } from '../shared/clouds';

export type ViewKind = NonNullable<RoomScene['view']>;
export const VIEW_KIND: Record<ViewKind, number> = { city: 0, steppe: 1, mountains: 2, garden: 3, river: 4, street: 5 };

/** The year outside: how far the leaves have turned (0..1), whether the trees are bare, whether snow lies. */
export interface ViewSeason {
  autumn: number; bare: boolean; snow: boolean;
  /** the scene has a country of its own beyond the walls (its trees, its yard): from inside the pane is clear and shows that */
  open?: boolean;
}
export const viewSeason = (s: ViewSeason): THREE.Vector3 => new THREE.Vector3(s.autumn, s.bare ? 1 : 0, s.snow ? 1 : 0);

/** `vec3 viewOf(vec3 d)`: the light that comes along the ray d (from the eye). Deterministic: its only clock is uViewTime, the scene's. */
export const VIEW_GLSL = /* glsl */ `
uniform vec3 uSkyTop, uSkyLow, uSkyAnti, uSeason, uViewSun; uniform float uViewKind, uInside, uViewTime, uViewCover;
${CLOUDS_GLSL}
float vh(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(vh(i), vh(i + vec2(1., 0.)), f.x), mix(vh(i + vec2(0., 1.)), vh(i + vec2(1.)), f.x), f.y); }
float vf(vec2 p) { return .5 * vn(p) + .3 * vn(p * 2.13 + 3.7) + .2 * vn(p * 4.4 + 1.9); }
/* a bare tree, p in its own heights from the root: a trunk that forks, and each fork again, thinner and shorter; no two alike */
float viewBoughs(vec2 p, vec2 id, float blur) {
  p.x += (vn(vec2(p.y * 3.1, vh(id) * 40.)) - .5) * .14 * p.y;
  float d = 9., len = .3, wide = .017, size = 1.;
  for (int i = 0; i < 7; i++) {
    float r = vh(id + float(i) * 2.7), h = clamp(p.y / len, 0., 1.);
    d = min(d, (length(p - vec2(0., h * len)) - wide * (1. - .3 * h)) * size);
    p.y -= len * (.8 + .2 * r);
    float side = p.x < 0. ? -1. : 1., a = .3 + .34 * r + side * (.16 * vh(id - float(i) * 1.9) - .08);
    p.x = abs(p.x);
    p = vec2(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y) / .79;
    size *= .79; wide *= .84; len *= .97;
    id += side * 1.3;
  }
  return smoothstep(blur, 0., d);
}
/* a whole number of cells round a ring of radius R, so that the row closes on itself: x how many, y how wide */
vec2 viewCells(float cell, float R) { float n = max(3., floor(6.28318 * R / cell + .5)); return vec2(n, 6.28318 * R / n); }
/* a row of trees: at = metres along the row and over the ground; rgb the colour, a how much of the sky it hides */
vec4 viewTrees(vec2 at, float cell, float tall, float seed, float gaps, float R) {
  vec4 o = vec4(0.); vec2 ring = viewCells(cell, R); cell = ring.y;
  float c = floor(at.x / cell);
  for (int k = -1; k <= 1; k++) {
    vec2 id = vec2(mod(c + float(k), ring.x), seed); float r = vh(id);
    if (r < gaps) continue;
    float x = at.x - (c + float(k) + .5 + .5 * (vh(id + 3.) - .5)) * cell, H = tall * (.66 + .5 * vh(id + 7.)), y = at.y / H;
    if (y > 1.25 || abs(x) > cell) continue;
    vec2 q = vec2(x / (H * .3), (y - .62) / .4);
    float grain = vf(vec2(x, at.y) * .75 + id * 9.1), leafy = mix(vf(vec2(x, at.y) * 4.3 + id), .5, smoothstep(30., 130., R)), in0 = 1. - dot(q, q), trunk = smoothstep(.05, .0, abs(x) - .16 * (1.15 - y) * H / 12.) * step(y, .92);
    /* the crown: leaves in masses, light above and dark within; in winter only its boughs, finer towards the edge */
    float leaves = smoothstep(.0, .14, in0 + (grain - .5) * 1.5 + (leafy - .5) * .9) * (1. - uSeason.y);
    float bare = uSeason.y > .5 ? viewBoughs(vec2(x, at.y) / H, id, .0011 * R / H) : 0.;
    vec3 green = mix(vec3(.1, .17, .055), vec3(.24, .33, .11), vh(id + 11.)), turned = mix(vec3(.5, .33, .05), vec3(.42, .17, .05), step(.72, vh(id + 13.)));
    vec3 leaf = mix(green, turned, uSeason.x * smoothstep(1. - uSeason.x - .2, 1. - uSeason.x + .2, vh(id + 5.))) * (.2 + .75 * grain + .5 * leafy + .3 * q.y);
    vec3 bark = vec3(.1, .085, .075) + uSeason.z * .1 * smoothstep(.6, .85, grain);
    float a = max(max(leaves, bare), trunk * (1. - uSeason.y));
    o = vec4(mix(o.rgb, leaves > .5 ? leaf : bark, a), max(o.a, a));
  }
  return o;
}
/* a row of houses: walls of plaster (or logs, wood = 1; below 0, some of the one and some of the other), rows of windows, a pitched roof, a chimney; snow on the roofs */
vec4 viewHouses(vec2 at, float cell, float tall, float seed, float wood, float gaps, float ring0) {
  vec2 ring = viewCells(cell, ring0); cell = ring.y;
  float c = floor(at.x / cell); vec2 id = vec2(mod(c, ring.x), seed);
  if (vh(id) < gaps) return vec4(0.);
  if (wood < 0.) wood = step(.4, vh(id + 5.));
  float w = cell * mix(.5, .34, gaps > .2 ? vh(id + 2.) : 0.), x = at.x - (c + .5) * cell, H = tall * (.72 + .5 * vh(id + 4.)), R = min(w * .55, 3.4) * (.8 + .4 * vh(id + 6.));
  float eave = H + (abs(x) < w + .35 ? R * (1. - abs(x) / (w + .35)) : -99.), y = at.y;
  float stack = step(abs(x - w * .4), .45) * step(y, H + R * .6 + 1.4);
  if (abs(x) > w + .35 || y > max(eave, stack > 0. ? 99. : eave)) return vec4(vec3(.24, .13, .1), stack * step(H, y));
  if (y > H) return vec4(mix(mix(vec3(.17, .15, .14), vec3(.2, .1, .07), vh(id + 8.)), vec3(.5, .55, .64) * (.78 + .22 * vn(at * .9)), uSeason.z * smoothstep(H + .1, H + .22, y) * smoothstep(.12, .3, vn(at * vec2(.5, 2.)))), 1.);
  if (abs(x) > w) return vec4(0.);
  float tone = vh(id + 10.);
  vec3 wall = mix(tone < .3 ? vec3(.55, .43, .2) : tone < .55 ? vec3(.56, .54, .5) : tone < .8 ? vec3(.44, .36, .3) : vec3(.36, .42, .36), vec3(.15, .105, .07) * (.8 + .4 * step(.5, fract(y * 3.))), wood);
  wall *= .84 + .24 * vf(at * .8 + id * 3.);
  /* the windows: a frame, a dark pane with the sky in its upper half, a lamp behind some of them after sunset */
  vec2 g = vec2((x + w) / 2.3, y / 3.1), f = fract(g) - vec2(.5, .52);
  float pane = step(abs(f.x), .21) * step(abs(f.y), .27) * step(.6, x + w) * step(x, w - .6) * step((floor(g.y) + 1.) * 3.1, H + .5), frame = step(abs(f.x), .27) * step(abs(f.y), .33) * step(.6, x + w) * step(x, w - .6) * step((floor(g.y) + 1.) * 3.1, H + .5);
  wall = mix(wall, vec3(.6, .58, .54) * mix(1., .6, wood), frame);
  float lamp = step(.62, vh(floor(g) + id * 7.)) * (1. - smoothstep(.02, .16, uSkyAnti.g));
  return vec4(mix(wall, mix(mix(vec3(.05, .06, .07), uSkyAnti * .5, .5 * step(0., f.y)), vec3(1.6, .95, .4) / max(.06, dot(uSkyAnti, vec3(.33))) * .2, lamp), pane), 1.);
}
/* a paling along a garden: stakes on two rails, snow on their heads */
vec4 viewFence(vec2 at) {
  float n = floor(at.x * 5.), top = 1.12 + .1 * vh(vec2(n, 3.)), stake = step(abs(fract(at.x * 5.) - .5), .33) * step(at.y, top), rail = step(abs(abs(at.y - .62) - .3), .045);
  vec3 wood = vec3(.13, .105, .08) * (.7 + .6 * vh(vec2(n, 1.))) * (rail > stake ? .7 : 1.);
  return vec4(mix(wood, vec3(.56, .61, .68), uSeason.z * step(top - .07, at.y)), max(stake, rail));
}
/* the point of the ray over a ring of radius R about the scene: metres along the ring, metres over the ground */
vec2 viewRing(vec3 eye, vec3 d, float R) {
  vec2 h = d.xz / max(1e-4, length(d.xz));
  float b = dot(eye.xz, h), t = -b + sqrt(max(0., b * b - dot(eye.xz, eye.xz) + R * R)); vec2 p = eye.xz + h * t;
  return vec2((atan(p.x, -p.y) + 3.14159) * R, eye.y + d.y / max(1e-4, length(d.xz)) * t);
}
vec3 viewOf(vec3 ray) {
  vec3 d = normalize(ray), eye = cameraPosition;
  vec3 sun = normalize(uViewSun);
  /* the horizon is gold on the sun's side only; what stands outside is lit by the whole sky, and by the sun from its side of it */
  float side = dot(normalize(d.xz + 1e-4), normalize(sun.xz + 1e-4)), up = smoothstep(-.03, .12, sun.y);
  vec3 low = mix(uSkyAnti, uSkyLow, smoothstep(-.6, .9, side)), sky = mix(low, uSkyTop, pow(smoothstep(-.02, .62, d.y), .7)), cl = clouds(d, sun, uViewTime, uViewCover);
  sky = mix(sky, mix(mix(low, uSkyTop, .34) * .66, mix(low, uSkyLow, .5 * up) * 1.12, cl.y), cl.x);
  float day = dot(uSkyAnti, vec3(.3, .55, .15)), k = uViewKind;
  vec3 light = mix(vec3(day), uSkyAnti, .4) * 1.25 + uSkyLow * up * (.32 - .24 * side);
  /* the ground outside, by where the ray meets it */
  vec3 col = sky;
  float far = 1e4;
  if (d.y < -.002) {
    far = (eye.y + .02) / -d.y; vec2 p = eye.xz + d.xz * far;
    float spots = vf(p * .11), fine = mix(vf(p * 1.7), .5, smoothstep(20., 90., far));
    vec3 land = k < .5 || k > 4.5 ? vec3(.27, .25, .22) * (.75 + .5 * fine) : k < 1.5 ? vec3(.34, .31, .15) : mix(vec3(.13, .2, .065), vec3(.27, .24, .09), .25 + .5 * uSeason.x + .25 * uSeason.y);
    land *= .72 + .55 * spots;
    land = mix(land, vec3(.56, .61, .68) * (.6 + .56 * spots + .2 * fine), uSeason.z * smoothstep(.2, .34, spots + .2));
    col = land * light;
    if (k > 3.5 && k < 4.5) {
      /* the river beyond its near bank: the sky in it, broken by the wind; under snow and ice in winter */
      float r = length(p), wet = smoothstep(24., 25.5, r + 2. * spots) * (1. - uSeason.z);
      float wave = vn(p * vec2(.9, .5) + uViewTime * vec2(.35, .2)) - .5;
      vec3 water = mix(vec3(.05, .085, .095) * (day + .1), mix(low, uSkyTop, .35 + .4 * wave), .3 + .55 * pow(1. - min(1., -d.y), 6.));
      col = mix(col, water, wet);
    }
    col = mix(col, low, 1. - exp(-far / 900.));
  }
  /* what stands on it, the far rows first; each fades into the haze by its distance */
  #define ROW(METRES, CALL) { float R = max(METRES, length(eye.xz) * 1.4 + 6.); vec2 at = viewRing(eye, d, R); if (at.y > 0.) { vec4 r = CALL; col = mix(col, mix(r.rgb * light, low, 1. - exp(-R / 900.)), r.a); } }
  if (k > 1.5 && k < 2.5) {
    /* mountains: two ridges, snow on the higher */
    vec2 u = normalize(d.xz + 1e-5), a = viewRing(eye, d, 9000.); float ha = 500. + 1500. * pow(vf(u * 3.8 + 11.), 1.6) + 160. * vf(u * 27. + 40.);
    if (a.y < ha && a.y > 0.) col = mix(mix(vec3(.3, .29, .28), vec3(.85, .88, .92), smoothstep(950., 1250., a.y + 260. * vf(vec2(u.x * 36. + u.y * 29., a.y * .004)))) * light, low, .62);
    vec2 b = viewRing(eye, d, 3000.); float hb = 90. + 330. * vf(u * 3.3 + 23.);
    if (b.y < hb && b.y > 0.) col = mix(vec3(.3, .27, .17) * (.8 + .4 * vf(vec2(u.x * 60. + u.y * 47., b.y * .02))) * light, low, .4);
  }
  if (k > .5 && k < 1.5) ROW(420., viewTrees(at, 26., 8., 2., .14, R))
  if (k < .5) {
    ROW(260., viewHouses(at, 19., 15., 1., 0., .0, R)) ROW(120., viewHouses(at, 21., 11.5, 2., 0., .06, R))
    ROW(46., viewHouses(at, 17., 9.5, 3., 0., .12, R)) ROW(38., viewTrees(at, 15., 8., 4., .55, R))
  } else if (k > 4.5) {
    ROW(90., viewHouses(at, 16., 8., 2., .5, .1, R)) ROW(24., viewHouses(at, 14., 6.2, 3., -1., .16, R))
  } else if (k > 3.5) {
    ROW(330., viewTrees(at, 15., 14., 1., .14, R)) ROW(300., viewHouses(at, 24., 10., 2., 0., .22, R)) ROW(21., viewTrees(at, 19., 8., 3., .5, R))
  } else if (k > 2.5) {
    ROW(170., viewTrees(at, 8., 15., 1., .14, R)) ROW(95., viewHouses(at, 20., 4.4, 2., 1., .4, R)) ROW(80., viewTrees(at, 11., 13., 3., .14, R)) ROW(34., viewTrees(at, 12.5, 10.5, 4., .3, R)) ROW(15., viewFence(at))
  }
  return max(col, vec3(0.));
}`;
