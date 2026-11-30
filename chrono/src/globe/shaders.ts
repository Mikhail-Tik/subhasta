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
void main(){
  vec3 c = texture2D(map, vUv).rgb;
  float sr = texture2D(shade, mix(rect.xy, rect.zw, vUv)).r;
  float l = lum(c);
  float wa = 0.0;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) wa += wm(vUv + vec2(float(i), float(j)) * texel * 2.2);
  wa /= 25.0;
  float water = smoothstep(.34, .66, wa);
  vec3 land = mix(vec3(.034, .044, .060), vec3(.56, .52, .42), pow(l, 1.5));
  land += (c - l) * .34;
  land *= mix(.5, 1.32, smoothstep(.25, .95, sr));
  vec3 sea = mix(vec3(.012, .022, .040), vec3(.03, .05, .085), sr);
  vec3 col = mix(land, sea, water);
  float coast = smoothstep(.22, .5, wa) * (1.0 - smoothstep(.5, .78, wa));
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
  float day = smoothstep(-.10, .30, nd);
  vec3 warm = mix(vec3(1., .62, .36), vec3(1., .96, .9), smoothstep(0., .5, nd));
  col = col * (.26 + 1.15 * day * warm) + col * vec3(.05, .08, .16) * (1. - day);
  vec3 v = normalize(camP - vP);
  float fr = pow(1. - max(dot(n, v), 0.), 3.2);
  vec3 hz = haze * (.25 + .9 * smoothstep(-.2, .35, nd));
  col = mix(col, hz, clamp(fr * 1.05, 0., .9));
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
  float a = pow(clamp((shell - d) / (shell - 1.0), 0., 1.), 1.7);
  float s = smoothstep(-.35, .45, dot(n, sun));
  vec3 c = mix(vec3(.10, .2, .42), rim, s);
  gl_FragColor = vec4(c * a * (.22 + 1.0 * s), 1.0);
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
