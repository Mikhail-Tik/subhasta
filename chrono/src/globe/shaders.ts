/* globe/shaders.ts — the GLSL of the globe.

   The earth is drawn in two steps. Once, at load, the relief is turned into the map's own look (a dark museum grade of the land,
   a deep sea, a soft lit coast) and kept as a texture: that pass is heavy, so it runs once and not sixty times a second. Then
   every frame only lights that texture by the sun, lays snow by the date and the place (core/season.ts) and veils the limb in haze. */

import { SNOW_GLSL, WHITE } from '../core/season';

export const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/* rgb: the land and the sea in the map's grade, unlit; a: how much of the pixel is water. A piece of the earth at a time (a tile of the
   relief's pyramid, globe/earth.ts): `mapRect` of the relief's picture is baked onto the piece, which is `rect` of the whole earth;
   the hillshade is `shadeTex` of its own picture and covers `shadeWorld` of the earth (a tile's margins round its piece, so that
   every pixel reads its neighbours as a bake of the whole would) */
export const BAKE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D map, shade;
uniform vec2 texel;           /* a pixel of the relief's picture, in its uv */
uniform float spread;         /* the step of the water's and the rivers' look-round, in those pixels: 2.2 at 4096 px the earth, as many 4k pixels at any level */
uniform float coastK;         /* the lit coast's strength: 1, less on the deep level over a town, where a pixel is some 80 m and the rim was a pale band */
uniform vec4 rect;            /* where this piece lies on the whole earth: u0, v0, u1, v1 */
uniform vec4 mapRect, shadeWorld, shadeTex;
uniform vec2 shadeStep;      /* a pixel of the hillshade's own level in the earth's uv: (1/4096, 1/2048) for levels 0–1, finer below */
varying vec2 vUv;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float wm(vec3 c){ return smoothstep(.012, .075, c.b - max(c.r, c.g)); }
/* how much a colour looks like a painted river against the land round it: darker, and bluer than that land */
float th(vec3 q, vec3 avg){ return smoothstep(.03, .11, avg.r - q.r) * smoothstep(0.0, .05, (q.b - q.r) - (avg.b - avg.r)); }
void main(){
  vec2 mu = mix(mapRect.xy, mapRect.zw, vUv);
  vec3 c = texture2D(map, mu).rgb;
  /* the shade (hillshade, 4k for the whole earth) is soft-sampled: read through the sharp theatre tiles its texels drew river
     valleys as stepped grooves */
  vec2 su = mix(rect.xy, rect.zw, vUv);
  vec2 sk = (shadeTex.zw - shadeTex.xy) / (shadeWorld.zw - shadeWorld.xy);
  vec2 sp = shadeTex.xy + (su - shadeWorld.xy) * sk;
  float sr = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sr += texture2D(shade, sp + vec2(float(i), float(j)) * shadeStep * 1.3 * sk).r;
  sr /= 9.0;
  /* the plains: the hillshade of the Moscow country differs by two or three steps of 255, and lit by it the land close by was one
     smooth stain. On the close levels (2–6) the shade is read against its own neighbourhood — as far as the tile's margin lets every
     tile see the same — and what is there, the true valleys and rises, is brought out; the mountains, strong enough, stay as they are. */
  float relief = 0.0;
  if (shadeStep.x < 1. / 9000.) {
    /* a valley is wider than a pixel: what is read is smoothed (four taps, each between four pixels), or the picture's own compression
       shows as a weave; its neighbourhood is two rings of six */
    float soft = 0.0, m = 0.0, m2 = 0.0;
    vec2 st = shadeStep * sk;
    for (int k = 0; k < 4; k++) soft += .25 * texture2D(shade, sp + st * (k == 0 ? vec2(1.5, .5) : k == 1 ? vec2(-.5, 1.5) : k == 2 ? vec2(-1.5, -.5) : vec2(.5, -1.5))).r;
    for (int k = 0; k < 12; k++) {
      float a = 1.0472 * float(k) + (k < 6 ? 0.0 : .5236);
      float q = texture2D(shade, sp + st * vec2(cos(a), sin(a)) * (k < 6 ? 5.5 : 11.5)).r;
      m += q; m2 += q * q;
    }
    m /= 12.0; m2 /= 12.0;
    float dev = sqrt(max(m2 - m * m, 0.0));
    relief = clamp((mix(soft, sr, .25) - m) / (dev * .8 + .003), -2.2, 2.2) * smoothstep(.075, .02, dev)
      /* from high up (level 2) a hint of it, close by (level 4 and on) the whole */
      * clamp(.35 - .325 * log2(shadeStep.x * 16384.), .35, 1.);
  }
  float wa = 0.0;
  vec3 avg = vec3(0.0), near[25];      /* the neighbours, read once: a tile is baked within a frame */
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
    vec3 q = texture2D(map, mu + vec2(float(i), float(j)) * texel * spread).rgb;
    near[(i + 2) * 5 + j + 2] = q; wa += wm(q); avg += q;
  }
  wa /= 25.0; avg /= 25.0;
  /* a river painted into the map is a thin thread darker and bluer than the land round it: it takes the land's colour here, because
     the rivers are drawn as smooth lines over the globe (linework.ts) and the painted copy, a few kilometres off, read as an
     embossed frontier beside them. The land's colour is the mean of the neighbours that are not darker than the neighbourhood. */
  vec3 la = vec3(0.0); float ls = 0.0;
  for (int k = 0; k < 25; k++) {
    vec3 q = near[k];
    float w = step(avg.r - .03, q.r);
    la += q * w; ls += w;
  }
  /* a pixel of the thread, or one beside it (the painted line is two or three pixels wide with soft edges) */
  float thread = th(c, avg);
  for (int k = 0; k < 4; k++) {
    vec2 d = k == 0 ? vec2(1., 0.) : k == 1 ? vec2(-1., 0.) : k == 2 ? vec2(0., 1.) : vec2(0., -1.);
    thread = max(thread, .85 * th(texture2D(map, mu + d * texel).rgb, avg) * step(.015, avg.r - c.r));
  }
  thread *= 1.0 - smoothstep(.22, .42, wa);
  c = mix(c, ls > .5 ? la / ls : avg, thread);
  float l = lum(c);
  float water = smoothstep(.34, .66, wa);
  vec3 land = mix(vec3(.034, .044, .060), vec3(.56, .52, .42), pow(l, 1.5));
  land += (c - l) * .34;
  land *= mix(.56, 1.28, smoothstep(.25, .95, sr)) * (1.0 + .13 * relief);
  vec3 sea = mix(vec3(.012, .022, .040), vec3(.03, .05, .085), sr);
  vec3 col = mix(land, sea, water);
  float coast = smoothstep(.36, .5, wa) * (1.0 - smoothstep(.5, .78, wa));
  col += vec3(.10, .14, .19) * coast * coastK;
  gl_FragColor = vec4(col, water);
}`;

/* a tile's place in its level's picture, emptied when no frame wants it */
export const CLEAR_FRAG = /* glsl */ `
precision highp float;
void main(){ gl_FragColor = vec4(0.0); }`;

export const EARTH_VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vP;
void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/* the relief's pyramid (globe/earth.ts): level 0 everywhere; level 1 over it, a tile at a time as it fades in (`fadeHigh`, one
   texel a 45° tile); level 2 over the era's theatre, the same (`fadeNear`, one texel a 22.5° tile of its window). Every level is
   read on every pixel, so that the screen's derivatives — the pictures' sharpness — are the same wherever a tile ends */
export const EARTH_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D baked, bakedHigh, fadeHigh, fineAtlas;
#define FINE_SLOTS 32
uniform vec4 fineRect[FINE_SLOTS];   /* levels 2–6: where each place's tile lies on the earth (u0, v0, u1, v1), coarse to fine */
uniform vec4 fineAt[FINE_SLOTS];     /* and where it lies in the fine picture (x, y, w, h in its uv) */
uniform float fineFade[FINE_SLOTS];
uniform vec4 fineEdge[FINE_SLOTS];   /* 1 where a side has no tile of its level beside it: west, south, east, north */
uniform float fineOn, highOn;
uniform vec3 sun, camP, haze, tint;
uniform float snowLine, saturation, exposure;
varying vec2 vUv; varying vec3 vP;
${SNOW_GLSL}
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float seaHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float seaNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(seaHash(i), seaHash(i + vec3(1., 0., 0.)), f.x), mix(seaHash(i + vec3(0., 1., 0.)), seaHash(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(seaHash(i + vec3(0., 0., 1.)), seaHash(i + vec3(1., 0., 1.)), f.x), mix(seaHash(i + vec3(0., 1., 1.)), seaHash(i + vec3(1., 1., 1.)), f.x), f.y), f.z);
}
void main(){
  vec3 n = normalize(vP);
  vec4 b = texture2D(baked, vUv);
  b = mix(b, texture2D(bakedHigh, vUv), highOn * texture2D(fadeHigh, vUv).r);
  if (fineOn > .5) for (int i = 0; i < FINE_SLOTS; i++) {
    float f = fineFade[i];
    if (f <= 0.) continue;
    vec4 r = fineRect[i];
    vec2 p = (vUv - r.xy) / (r.zw - r.xy);
    /* half a pixel of overlap: a pixel on the line between two tiles belongs to both, never to neither */
    if (p.x < -.001 || p.x > 1.001 || p.y < -.001 || p.y > 1.001) continue;
    vec4 a = fineAt[i];
    /* half a pixel in from the place's edge: the neighbouring place is another tile */
    vec2 q = a.xy + clamp(p, vec2(.5 / 512.), vec2(1. - .5 / 512.)) * a.zw;
    vec4 eg = fineEdge[i];
    float e = mix(1., smoothstep(0., .08, p.x), eg.x) * mix(1., smoothstep(0., .08, p.y), eg.y)
            * mix(1., smoothstep(1., .92, p.x), eg.z) * mix(1., smoothstep(1., .92, p.y), eg.w);
    b = mix(b, texture2D(fineAtlas, q), f * e);
  }
  float water = b.a;
  float l = lum(b.rgb);
  vec3 land = mix(vec3(l), b.rgb, saturation) * mix(vec3(1.0), tint / vec3(.56, .52, .42), .5);
  /* snow lies where the date and the place let it (core/season.ts), its edge torn by valleys, its field darkened by woods */
  float snow = 0.;
  if (snowLine < 86.) {
    float broad = seaNoise(n * 70.), near = seaNoise(n * 260.);
    snow = ${WHITE} * snowCover(vUv.y * 180. - 90., vUv.x * 360. - 180., snowLine, (broad - .5) * 4. + (near - .5) * 2.6, (l - .2) * 60.);
    vec3 snowc = mix(vec3(.2, .25, .335), vec3(.8, .86, .94), smoothstep(.03, .42, l)) * (.8 + .2 * broad + .2 * near);
    land = mix(land, snowc, snow);
  }
  vec3 col = mix(land, b.rgb, water);
  float nd = dot(n, sun);
  /* a soft terminator: the dusk band wide, warm towards the day and lazurite into the night */
  float day = smoothstep(-.22, .42, nd);
  vec3 warm = mix(vec3(1., .66, .42), vec3(1., .96, .9), smoothstep(-.05, .55, nd));
  col = col * (.3 + 1.1 * day * warm) + col * vec3(.08, .11, .19) * (1. - day);
  vec3 v = normalize(camP - vP);
  if (water > .01) {
    /* the sea: a blue of its own under the day, uneven as currents and shelves make it, and the sun lying on it — a wide sheen that
       the swell breaks, where the eye, the water and the sun of that date and hour meet */
    float broad = seaNoise(n * 23.), swell = .6 * seaNoise(n * 140.) + .4 * seaNoise(n * 420.);
    float nh = max(dot(n, normalize(v + sun)), 0.), up = smoothstep(-.03, .3, nd);
    float sheen = .1 * pow(nh, 22.) + .26 * pow(nh, 130.) * (.5 + swell) + .3 * pow(nh, 900.) * (.4 + 1.2 * swell);
    vec3 sea = vec3(.016, .037, .062) * (.4 + .95 * day) * (.72 + .56 * broad);
    sea += mix(vec3(1., .66, .4), vec3(1., .93, .82), smoothstep(.0, .5, nd)) * sheen * up;
    col += sea * water * (1. - snow * .5);
  }
  float fr = pow(1. - max(dot(n, v), 0.), 3.6);
  vec3 hz = haze * (.25 + .85 * smoothstep(-.35, .5, nd));
  col = mix(col, hz, clamp(fr * .95, 0., .82));
  gl_FragColor = vec4(col * exposure, 1.0);
}`;

export const AIR_VERT = /* glsl */ `
varying vec3 vP;
void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/* the air at the limb: brightest where the line of sight grazes the ground, lit on the sun's side */
export const AIR_FRAG = /* glsl */ `
precision highp float;
uniform vec3 sun, camP, rim;
uniform float shell;
varying vec3 vP;
void main(){
  vec3 n = normalize(vP);
  vec3 v = normalize(vP - camP);
  float d = length(cross(camP, v));
  /* a softer limb: the glow falls off gently outwards, the day side's rim not a hard band, the night side a faint lazurite */
  float a = pow(clamp((shell - d) / (shell - 1.0), 0., 1.), 2.3);
  float s = smoothstep(-.5, .6, dot(n, sun));
  vec3 c = mix(vec3(.1, .17, .3), rim * .9, s);
  gl_FragColor = vec4(c * a * (.2 + .82 * s), 1.0);
}`;

/* a line on the map as a ribbon: its width is a number from the source, its length grows with the clock */
export const RIBBON_VERT = /* glsl */ `
attribute vec3 side;
attribute float halfW, along, edge;
uniform float uScale, uWiden, uPad, uRadius;
varying float vAlong, vEdge, vHalf;
void main(){
  float w = halfW * uScale * uWiden + uPad;
  vec3 p = normalize(position + side * edge * w) * uRadius;
  vAlong = along; vEdge = edge; vHalf = w * 6371.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

export const RIBBON_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uProgress, uOpacity, uSoft, uDash, uLengthKm, uHead;
varying float vAlong, vEdge, vHalf;
void main(){
  if (vAlong > uProgress) discard;
  /* both ends are rounded: half a circle of the line's own width, its tip where the head stands (and where the line began) */
  float behind = (uProgress - vAlong) * uLengthKm;
  float cap = max(0.0, 1.0 - min(behind, vAlong * uLengthKm) / max(vHalf, 1e-3));
  float rad = cap > 0.0 ? sqrt(cap * cap + vEdge * vEdge) : abs(vEdge);
  if (rad > 1.0) discard;
  float e = 1.0 - smoothstep(uSoft, 1.0, rad);
  float rel = vAlong / max(uProgress, 1e-4);
  float lit = mix(.42, 1.0, pow(rel, 1.6));
  float head = exp(-behind / (vHalf * 2.4 + 3.0)) * uHead;
  float dash = 1.0;
  if (uDash > 0.0) { float d = fract(vAlong * uLengthKm / uDash); dash = smoothstep(0.0, .07, d) * (1.0 - smoothstep(.58, .66, d)); }
  float rimLine = smoothstep(.55, .9, rad) * (1.0 - smoothstep(.9, 1.0, rad));
  vec3 c = uColor * lit * 1.12 + uColor * rimLine * .55 + vec3(1., .9, .75) * head * .9;
  gl_FragColor = vec4(c, e * uOpacity * mix(.62, .96, lit) * dash);
}`;

/* The head of a ribbon that carries a count: a pool of light on the ground, as wide as the army. */
export const EMBER_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const EMBER_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main(){
  float r = length(vUv);
  if (r > 1.0) discard;
  float a = exp(-r * r * 3.4) * (1.0 - smoothstep(.8, 1.0, r));
  gl_FragColor = vec4(mix(uColor, vec3(1., .9, .75), a * a * .55), a * uOpacity);
}`;
