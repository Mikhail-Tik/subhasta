/* field3d/materials.ts — what the ground and what stands on it are made of, as light sees it: no new texture in the page, only
   soft procedural variation in the shaders, so nothing reads as plastic.

   · The land: the valley floors (where the morning fog pools, core/air.ts) lusher and a shade darker, the crests drier and
     paler; broad soft patches of hue over hundreds of metres, as a painter's ground is never one flat colour.
   · The water of a river of the time (Moscow's Moskva, Smolensk's Dnieper — the ground's manifest marks their surface): smooth,
     a mirror of the hour's sky (the sun's side warm, the other cool, a town's fire glowing in it at night) by the angle of the
     eye (Fresnel), a slow ripple close by that dies away into a still mirror far off, the sun's glint where it is not in the
     land's shadow. A modern reservoir (Borodino's, 1960) stays hatched: the valley under it is unknown.
   · Walls and roofs (field3d/works.ts): masonry weathered in vertical streaks and darkened at its foot by the splash of the
     ground, boards and thatch with their grain; light that wraps a little round a form (a matt surface, not a glossy one).
   Every chunk is a pure function of the place and the hour: a frame is the same frame however it was reached. */

import { SURFACE_GLSL as PILOT_SURFACES } from './shared/surfaces';

/** GLSL: a value noise of its own (the chunks do not lean on the host shader's helpers). */
export const NOISE = /* glsl */ `
float mh1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh1(i), mh1(i + vec2(1, 0)), f.x), mix(mh1(i + vec2(0, 1)), mh1(i + vec2(1, 1)), f.x), f.y); }`;

/** GLSL shared by a town's open land and the grass that stands on it (field3d/trees.ts), after NOISE: the winding line, the colour of
 *  the sward by its place, and the paths trodden across it. */
export const OPEN_TONE_GLSL = /* glsl */ `
float way(vec2 p, float every, float seed) {
  vec2 q = p / every + seed;
  q += .55 * vec2(mn2(q * 2.3 + 5.), mn2(q * 2.3 + 11.)) + .05 * vec2(mn2(q * 8. + 3.), mn2(q * 8. + 7.));
  float v = mn2(q), gx = mn2(q + vec2(.03, 0.)) - v, gy = mn2(q + vec2(0., .03)) - v;
  return (v - .5) / max(length(vec2(gx, gy)) / .03, .35) * every;
}
vec3 openTone(vec2 p, float clump, float mid) {
  vec3 c = mix(vec3(.37, .46, .23), vec3(.52, .53, .30), smoothstep(.34, .72, mn2(p * .0105 + 4.) * .6 + clump * .28 + mid * .12));
  return mix(c, vec3(.31, .39, .19), .6 * smoothstep(.56, .76, clump * .7 + mid * .3));
}
/* a town's common round the plan's sheet (rect: west, north, east, south): 1 on the sheet and out to a ragged line 50 to 650 m
   beyond it, 0 in the fields — so that a town never lies on them as a ruled rectangle. Reconstruction */
float townCommon(vec2 p, vec4 rect) {
  float away = length(max(max(rect.xy - p, p - rect.zw), 0.));
  if (away <= 0.) return 1.;
  if (away > 720.) return 0.;
  float reach = 50. + 600. * smoothstep(.22, .78, mn2(p * .0019 + 3.) * .72 + mn2(p * .0071 + 9.) * .28), rag = 60. * (mn2(p * .03 + 1.) - .5);
  return 1. - smoothstep(reach - 35., reach + 35., away + rag);
}
float openPath(vec2 p) {
  float m = abs(way(p, 88., 3.1));
  return ((1. - smoothstep(.35, 1., m)) * .85 + (1. - smoothstep(.8, 3.4, m)) * .25) * smoothstep(.2, .45, mn2(p * .008 + 30.));
}`;

/** GLSL: the land of a town that is neither house nor paving (BOARD L-17), after NOISE; `span` is a pixel's breadth on the ground
 *  in metres: whatever is smaller than a pixel melts into its average before it could shimmer. All of it is reconstruction of
 *  texture: no path or rut here is a record's.
 *  · `way(p, every, seed)`: metres to the nearest of the winding lines that lie about `every` metres apart (a level line of a slow
 *    noise, its distance taken by the noise's own slope, so that a path keeps its breadth);
 *  · `openLand(p, span)`: a common or a bank — lush and dry reaches, rank clumps, bare spots, tussocks lit from the sun's side, a
 *    path or two trodden across;
 *  · `trodden(base, p, span)`: a yard or a square — packed and pale where feet go, dark where water stood, a pair of wheel ruts. */
export const OPEN_LAND_GLSL = /* glsl */ `
${OPEN_TONE_GLSL}
float seen(float size, float span) { return 1. - smoothstep(size * .45, size * 1.3, span); }
vec3 openLand(vec2 p, float span) {
  float clump = mn2(p * .083 - 2.), mid = mn2(p * .31 + 9.), fine = mn2(p * 1.1 + 2.);
  float k2 = seen(3., span), k3 = seen(.9, span);
  vec3 c = openTone(p, clump, mix(.5, mid, k2));
  c *= 1. + .2 * (mid - .5) * k2 + .2 * (fine - .5) * k3;
  float bare = smoothstep(.57, .72, mn2(p * .046 + 17.) * .55 + mid * .3 + fine * .15);
  c = mix(c, vec3(.52, .45, .33) * (.92 + .16 * fine), .62 * bare);
  /* tussocks: one in a cell of a bent grid at most, thick in the rank places and few elsewhere, the lit side towards the sun */
  float kt = seen(1.1, span) * smoothstep(.006, .03, span);   /* at the eye's own feet the blades stand instead (field3d/trees.ts Grass) */
  if (kt > 0.) {
    vec2 b = p + 5. * vec2(mn2(p * .17 + 40.), mn2(p * .17 + 60.)), g = vec2(b.x * .83 + b.y * .55, b.y * .83 - b.x * .55) / 1.9, i = floor(g), f = fract(g); float r1 = mh1(i), r2 = mh1(i + 37.), r3 = mh1(i + 91.);
    float size = .08 + .2 * r3 * r3; vec2 o = (f - vec2(size + (1. - 2. * size) * r1, size + (1. - 2. * size) * r2)) / size; float l = length(o);
    float grows = step(1.02 - .85 * smoothstep(.3, .8, clump), fract(r3 * 7.3 + r1));
    vec2 to = normalize(uSun.xz + 1e-4); to = vec2(to.x * .83 + to.y * .55, to.y * .83 - to.x * .55);   /* the sun, in the grid's own turn */
    float on = (1. - smoothstep(.6, 1., l)) * grows * kt * (1. - bare);
    c = mix(c, vec3(.35, .43, .2) * (1. + .45 * dot(o, to)), .7 * on);
    c *= 1. - .2 * grows * kt * (1. - smoothstep(.6, 1.5, length(o + 1.1 * to))) * (1. - on);
  }
  return mix(c, vec3(.60, .53, .41) * (.94 + .12 * fine), min(openPath(p), .9) * seen(2.2, span));
}
vec3 trodden(vec3 base, vec2 p, float span) {
  float broad = mn2(p * .021 + 6.), mid = mn2(p * .12 - 8.), fine = mn2(p * .7 + 13.), k = seen(1.2, span);
  vec3 c = base * mix(vec3(.84, .82, .8), vec3(1.1, 1.08, 1.03), smoothstep(.25, .75, broad * .6 + mid * .4)) * (1. + .12 * (fine - .5) * k);
  c = mix(c, base * vec3(.7, .68, .66), .5 * smoothstep(.66, .8, mid * .65 + fine * .2 * k + broad * .25));
  float m = way(p, 46., 9.7), rut = 1. - smoothstep(.08, .4, abs(abs(m) - .72));
  return c * (1. - .2 * rut * seen(.16, span) * smoothstep(.35, .6, mn2(p * .017 + 21.)));
}`;

/** GLSL for the land's fragment shader, after AIR_GLSL (it reads the fog's floor): `landMaterial(base, p, h, n, woodK, d)` —
 *  `p` the point's x, z; `h` its height on the flat (the earth's curve added back); `n` the normal; `woodK` how much of it is a
 *  wood's floor. And `riverWater(w, d, lit, coverage)` — the colour of a river's surface at a point. Needs uSun, uSunColour, uSky, uEye. */
export const LAND_MATERIAL_GLSL = /* glsl */ `
${NOISE}
${PILOT_SURFACES}
${OPEN_LAND_GLSL}
uniform float uRainFilm;   // scene rain amount, 0..1
uniform float uRiver;      // 1: the marked water is a river of the time (drawn as water); 0: a modern reservoir (hatched)
uniform vec3 uSkyTop; uniform vec3 uSkyHor; uniform vec3 uSkyAnti; uniform float uWaterTime;
uniform sampler2D uContact; uniform vec4 uContactRect; uniform float uContactK;
/* the land's material is called where the land's own shade (\`lit\`) is already read: the call also takes the sun's shadow of what
   stands on the land into that shade (field3d/sunshadow.ts), and the contact shadow round the buildings' feet into the paint */
#define landMaterial(base, p, h, n, woodK, d) landMaterialLit(base, p, h, n, woodK, d, lit)
vec3 landMaterialF(vec3 base, vec2 p, float h, vec3 n, float woodK, float d);
vec3 landMaterialLit(vec3 base, vec2 p, float h, vec3 n, float woodK, float d, inout float lit) {
  lit *= sunShadow(vec3(p.x, vW.y, p.y) + n * 0.3);
  if (uContactK > 0.0) {
    vec2 u = (p - uContactRect.xy) / uContactRect.zw;
    if (u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) base *= 1.0 - uContactK * texture(uContact, u).r;
  }
  return landMaterialF(base, p, h, n, woodK, d);
}
vec3 landMaterialF(vec3 base, vec2 p, float h, vec3 n, float woodK, float d) {
  /* the moisture of the land: how high a point stands over the valley's floor */
  float wet = 1.0 - smoothstep(1.5, 16.0, h - airFloor(p));
  float open = 1.0 - woodK;
  base = mix(base, base * vec3(0.84, 0.95, 0.8), wet * 0.32 * open);
  base = mix(base, base * vec3(1.08, 1.03, 0.9), (1.0 - wet) * smoothstep(0.9, 0.99, n.y) * 0.14 * open);
  /* broad soft patches of hue and of value: a painter's ground, never one flat colour */
  float m1 = mn2(p * 0.0042), m2 = mn2(p * 0.017 + 7.3), m3 = mn2(p * 0.06 - 3.1);
  base *= mix(vec3(0.95, 0.98, 1.03), vec3(1.05, 1.01, 0.93), m1);
  base *= 0.93 + 0.12 * m2 + 0.06 * (m3 - 0.5) * (1.0 - smoothstep(200.0, 1500.0, d));
  /* near the eye, the grain of the ground itself — tufts, trodden patches, small stones — so a street's earth or a yard is
     never a flat fill at a man's height (reconstruction of texture, not of any record) */
  float nearK = 1.0 - smoothstep(25.0, 220.0, d);
  if (nearK > 0.0) {
    float m4 = mn2(p * 0.55 + 1.7), m5 = mn2(p * 2.4 - 4.1), m6 = surfNoise(p * 7.5 + 2.2);
    /* the ground darkens first in the low places, on the same rain track as the sky */
    base *= 1.0 - 0.22 * uRainFilm * nearK * (0.3 + 0.7 * wet) * (0.6 + 0.4 * m4);
    base *= 1.0 + nearK * (0.13 * (m4 - 0.5) + 0.09 * (m5 - 0.5) + 0.06 * (m6 - 0.5));
    base = mix(base, base * vec3(0.86, 0.82, 0.76), nearK * smoothstep(0.6, 0.78, m4) * 0.35);
  }
  return base;
}
/* the hour's sky in a direction, as the dome draws it (common.ts skyDome), with a town's fire on the low sky */
vec3 skyIn(vec3 r, vec2 from) {
  float up = max(r.y, 0.0);
  vec2 dh = normalize(r.xz + vec2(1e-5)), sh = normalize(uSun.xz + vec2(1e-5));
  float side = dot(dh, sh) * 0.5 + 0.5, low = 1.0 - smoothstep(0.1, 0.6, uSun.y);
  vec3 hor = mix(uSkyAnti, uSkyHor, mix(0.55 + 0.25 * side, side * side * (3.0 - 2.0 * side), low));
  vec3 c = mix(hor, uSkyTop, pow(up, 0.42));
  if (uFire.w > 0.0) {
    vec2 to = uFire.xy - from; float L = length(to);
    float t = dot(dh, to / max(L, 1.0)) * 0.5 + 0.5;
    c += uFireAir * uFire.w * pow(t, 4.0) * exp(-up * 4.0) * (0.5 + 0.5 * exp(-max(0.0, L - uFire.z) / 2500.0));
  }
  return c;
}
vec3 riverWater(vec3 w, float d, float lit, float coverage) {
  vec2 q = w.xz;
  /* a slow ripple close by, dying away into a still mirror far off */
  float near = 1.0 - smoothstep(30.0, 700.0, d);
  float bank = 1. - smoothstep(.42, .95, coverage);
  vec2 g = riverNormal(q, uWaterTime) * near * (1. - .55*bank);
  vec3 n = normalize(vec3(g.x, 1.0, g.y));
  vec3 v = normalize(w - uEye);
  vec3 r = reflect(v, n); r.y = abs(r.y);
  /* Fresnel, a little stronger than glass-smooth water's: a river seen from a height reads as a band of the sky's light */
  float F = waterFresnel(dot(-v,n));
  /* the river's own body: dark, a little green-brown, lit by the sky above it */
  vec3 body = vec3(0.12, 0.15, 0.14) * (uSky * 1.1 + uSunColour * 0.25 * max(uSun.y, 0.0));
  vec3 c = mix(body, skyIn(r,q), F) * (1. - bank*.39);
  return c + uSunColour * lit * waterGlint(dot(r,uSun)) * (.22 + .78*near) * (1.-.62*bank);
}`;

/** GLSL for the works' fragment shader (walls, towers, houses, roofs), after its own declarations of uHRect and AIR_GLSL:
 *  `weathered(c, n, w, kind, d)` — the surface's age on top of its kind's own grain; `matt(c, n, w, lit)` — the light on a
 *  matt surface (wrapped a little round the form, the foot of a wall in the ground's shade). */
export const SURFACE_GLSL = /* glsl */ `
${NOISE}
uniform sampler2D uHeight; uniform float uCurve;
float groundUnder(vec2 xz) {
  vec2 size = vec2(textureSize(uHeight, 0));
  vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
  vec2 i = floor(g), f = g - i; ivec2 c = ivec2(i);
  float h00 = texelFetch(uHeight, c, 0).r, h10 = texelFetch(uHeight, c + ivec2(1, 0), 0).r, h01 = texelFetch(uHeight, c + ivec2(0, 1), 0).r, h11 = texelFetch(uHeight, c + ivec2(1, 1), 0).r;
  float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
  return h - uCurve * dot(xz, xz);
}
vec3 weathered(vec3 c, inout vec3 n, vec3 w, float kind, float d) {
  float near = 1.0 - smoothstep(40.0, 700.0, d);
  float up = w.y - groundUnder(w.xz);
  float wall = 1.0 - smoothstep(0.55, 0.85, abs(n.y));
  /* masonry and limewash (kinds 3 and 5 up): the rain's streaks down the face, the splash of the ground at its foot */
  if (kind > 2.5 && (kind < 3.5 || kind > 4.5)) {
    float streak = mn2(vec2((w.x + w.z) * 1.9, w.y * 0.07)) * mn2(vec2((w.x - w.z) * 0.6, w.y * 0.02 + 3.0));
    c *= 1.0 - wall * (0.16 * streak * (0.4 + 0.6 * near));
    c = mix(c, c * vec3(0.72, 0.68, 0.62), wall * (1.0 - smoothstep(0.0, 1.6, up)) * 0.55);
  }
  /* boards and logs, thatch (kinds 1 and 2): grey with weather in patches, darker where the rain runs off */
  if (kind > 0.5 && kind < 2.5) {
    float g = mn2(w.xz * 0.9 + w.y * 0.4);
    c = mix(c, c * vec3(0.86, 0.86, 0.88) + vec3(0.03), smoothstep(0.45, 0.85, g) * 0.5);
    c *= 0.9 + 0.12 * mn2(vec2(w.x * 3.1 - w.z * 2.3, w.y * 9.0)) * near;
  }
  /* every surface: a breath of variation over the building, so two walls of one kind are not one paint */
  // A grazing highlight breaks up on hewn timber and lime mortar. Taper
  // grooves before their projected width falls below a pixel.
  if (wall > .01 && d < 90. && kind > .5) {
    vec3 tangent = normalize(vec3(-n.z,0.,n.x));
    float along = dot(w,tangent);
    bool logWall = kind < 2.5;
    vec2 face = vec2(along,w.y);
    float flake = mn2(face * (logWall ? vec2(2.1,22.) : vec2(7.,5.))) - .5;
    float groove = fract(w.y/(logWall ? .24 : .32)) - .5;
    float relief = (1.-smoothstep(24.,90.,d))*wall;
    float slope = groove * smoothstep(.32,.49,abs(groove));
    n = normalize(n + (tangent * flake*.125 + vec3(0.,slope*(logWall ? .78 : .29)+.08*flake,0.))*relief);
    c *= 1.+relief*(.16*flake-.22*abs(slope));
  }
  c *= 0.95 + 0.1 * mn2(w.xz * 0.045 + kind);
  return c;
}
vec3 matt(vec3 c, vec3 n, vec3 w, float lit) {
  lit *= sunShadow(w + n * 0.25);
  float up = w.y - groundUnder(w.xz);
  float sun = clamp((dot(n, uSun) + 0.18) / 1.18, 0.0, 1.0);
  /* the foot of a wall sees less sky: the ground's own shade, half a metre to two */
  float ao = mix(0.72, 1.0, smoothstep(0.0, 2.2, up));
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5) * ao;
  return c * (amb * .96 + (uSunColour * sun * .88 + edgeLight(n,w)) * lit);
}`;

/** the sun through the crowns: spots that lie on the floor of a wood and climb its trunks, moving with the sun (a reconstruction); `up` — how
 *  far below the crowns the point is. Needs n2 and uSun. */
export const DAPPLE_GLSL = /* glsl */ `
float dapple(vec2 p, float up) {
  vec2 q = p - uSun.xz / max(uSun.y, 0.25) * up;
  return smoothstep(0.6, 0.72, n2(q * 0.42) * 0.55 + n2(q * 1.7 + 5.0) * 0.45);
}`;
