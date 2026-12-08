/* globe/shaders.ts — the GLSL of the globe.

   The earth is drawn in two steps. Once, at load, the relief is turned into the map's own look (a dark museum grade of the land,
   a deep sea, a soft lit coast) and kept as a texture: that pass is heavy, so it runs once and not sixty times a second. Then
   every frame only lights that texture by the sun, lays snow by the air's mood and veils the limb in haze. */

export const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/* rgb: the land and the sea in the map's grade, unlit; a: how much of the pixel is water */
export const BAKE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D map, shade;
uniform vec2 texel;
uniform vec4 rect;            /* where this piece lies on the whole earth: u0, v0, u1, v1 */
varying vec2 vUv;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float wm(vec2 u){ vec3 c = texture2D(map, u).rgb; return smoothstep(.012, .075, c.b - max(c.r, c.g)); }
/* how much a colour looks like a painted river against the land round it: darker, and bluer than that land */
float th(vec3 q, vec3 avg){ return smoothstep(.03, .11, avg.r - q.r) * smoothstep(0.0, .05, (q.b - q.r) - (avg.b - avg.r)); }
void main(){
  vec3 c = texture2D(map, vUv).rgb;
  /* the shade (hillshade, 4k for the whole earth) is soft-sampled: read through the sharp theatre tiles its texels drew river
     valleys as stepped grooves */
  vec2 su = mix(rect.xy, rect.zw, vUv);
  float sr = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sr += texture2D(shade, su + vec2(float(i) / 4096.0, float(j) / 2048.0) * 1.3).r;
  sr /= 9.0;
  float wa = 0.0;
  vec3 avg = vec3(0.0);
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
    vec2 u = vUv + vec2(float(i), float(j)) * texel * 2.2;
    wa += wm(u); avg += texture2D(map, u).rgb;
  }
  wa /= 25.0; avg /= 25.0;
  /* a river painted into the map is a thin thread darker and bluer than the land round it: it takes the land's colour here, because
     the rivers are drawn as smooth lines over the globe (linework.ts) and the painted copy, a few kilometres off, read as an
     embossed frontier beside them. The land's colour is the mean of the neighbours that are not darker than the neighbourhood. */
  vec3 la = vec3(0.0); float ls = 0.0;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
    vec3 q = texture2D(map, vUv + vec2(float(i), float(j)) * texel * 2.2).rgb;
    float w = step(avg.r - .03, q.r);
    la += q * w; ls += w;
  }
  /* a pixel of the thread, or one beside it (the painted line is two or three pixels wide with soft edges) */
  float thread = th(c, avg);
  for (int k = 0; k < 4; k++) {
    vec2 d = k == 0 ? vec2(1., 0.) : k == 1 ? vec2(-1., 0.) : k == 2 ? vec2(0., 1.) : vec2(0., -1.);
    thread = max(thread, .85 * th(texture2D(map, vUv + d * texel).rgb, avg) * step(.015, avg.r - c.r));
  }
  thread *= 1.0 - smoothstep(.22, .42, wa);
  c = mix(c, ls > .5 ? la / ls : avg, thread);
  float l = lum(c);
  float water = smoothstep(.34, .66, wa);
  vec3 land = mix(vec3(.034, .044, .060), vec3(.56, .52, .42), pow(l, 1.5));
  land += (c - l) * .34;
  land *= mix(.56, 1.28, smoothstep(.25, .95, sr));
  vec3 sea = mix(vec3(.012, .022, .040), vec3(.03, .05, .085), sr);
  vec3 col = mix(land, sea, water);
  float coast = smoothstep(.36, .5, wa) * (1.0 - smoothstep(.5, .78, wa));
  col += vec3(.10, .14, .19) * coast;
  gl_FragColor = vec4(col, water);
}`;

export const EARTH_VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vP;
void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const EARTH_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D baked, bakedNear;
uniform vec4 nearRect;        /* the theatre of the era, kept sharper: u0, v0, u1, v1 */
uniform float nearOn;
uniform vec3 sun, camP, haze, tint;
uniform float snow, saturation, exposure;
varying vec2 vUv; varying vec3 vP;
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
  vec3 n = normalize(vP);
  vec4 b = texture2D(baked, vUv);
  vec2 p = (vUv - nearRect.xy) / (nearRect.zw - nearRect.xy);
  if (nearOn > .5 && p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1.) {
    float e = smoothstep(0., .04, p.x) * smoothstep(1., .96, p.x) * smoothstep(0., .04, p.y) * smoothstep(1., .96, p.y);
    b = mix(b, texture2D(bakedNear, p), e);
  }
  float water = b.a;
  float l = lum(b.rgb);
  vec3 land = mix(vec3(l), b.rgb, saturation) * mix(vec3(1.0), tint / vec3(.56, .52, .42), .5);
  vec3 snowc = mix(vec3(.16, .2, .27), vec3(.80, .86, .94), smoothstep(.03, .4, l));
  land = mix(land, snowc, snow);
  vec3 col = mix(land, b.rgb, water);
  float nd = dot(n, sun);
  /* a soft terminator: the dusk band wide, warm towards the day and lazurite into the night */
  float day = smoothstep(-.22, .42, nd);
  vec3 warm = mix(vec3(1., .66, .42), vec3(1., .96, .9), smoothstep(-.05, .55, nd));
  col = col * (.3 + 1.1 * day * warm) + col * vec3(.08, .11, .19) * (1. - day);
  vec3 v = normalize(camP - vP);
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
