import * as T from 'three';
import type { Bench, Part } from './load';

/* Light of the maps is stored as the root of light over its range; tools/lomonosov/pack.py writes the same numbers. */
export const RANGE = { day: 8, fire: 8, probe: 24 };

const VERT = /* glsl */ `
uniform vec3 lo, span;
attribute float grain;
varying vec3 vP, vL;
centroid varying vec3 vN;
varying float vG;
varying vec2 vUv2;
void main() {
  vL = lo + position * span;
  vG = grain;
  vec4 p = modelMatrix * vec4(vL, 1.);
  vP = p.xyz;
  vN = mat3(modelMatrix) * normal;
  vUv2 = uv;
  gl_Position = projectionMatrix * viewMatrix * p;
}`;

/* what stands round the scales, seen from a point of the room: the ray is carried to the walls first */
const PROBE = /* glsl */ `
uniform sampler2D probe;
uniform float flicker;
vec3 around(vec3 p, vec3 d, float blur) {
  vec3 lo = vec3(-.64, 0., -7.2), hi = vec3(8., 4.6, 2.4);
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

export const NOISE = /* glsl */ `
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = 0., k = .5; for (int i = 0; i < 4; i++) { a += k * n3(p); p = p * 2.03 + 7.1; k *= .5; } return a; }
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
/* finer than the map can hold: the pores of a board, threads, the tooth of clay and paper. Gone before it would shimmer. */
float shown(vec3 w) { return smoothstep(.95, .35, length(fwidth(w))); }
float tooth(vec3 p) {
  int g = int(vG + .5);
  if (g == 0) return 0.;
  if (g < 4) {
    /* long along the board, fine across it */
    vec3 w = p * (g == 1 ? vec3(.022, 1., 1.) : g == 2 ? vec3(1., 1., .022) : vec3(1., .022, 1.)) * 190., v = w * 2.7 + 9., u = w * 6.9 + 4.;
    float a = (n3(w) - .5) * .42 * shown(w), b = n3(v), c = shown(v);
    a += ((b - .5) * .66 - smoothstep(.56, .80, b) * .52) * c;
    float d = n3(u);
    return a + ((d - .5) * .55 - smoothstep(.62, .80, d) * .5) * shown(u);
  }
  if (g == 4) {
    vec3 u = p * vec3(2600., 330., 2600.), v = p * vec3(330., 2600., 330.) + 5., w = p * 420.;
    return ((n3(u) - .5) * shown(u) + (n3(v) - .5) * shown(v)) * .24 + (n3(w) - .5) * .10 * shown(w);
  }
  vec3 u = p * 330., v = p * 900. + 3., w = p * 2300.;
  float a = (n3(u) - .5) * shown(u) + (n3(v) - .5) * shown(v) + (n3(w) - .5) * shown(w) * .8;
  return a * (g == 5 ? .34 : g == 6 ? .09 : g == 8 ? .07 : .40);
}
void main() {
  vec3 base = texture2D(colour, vUv2).rgb;
  vec3 d = texture2D(day, vUv2).rgb, f = texture2D(fire, vUv2).rgb;
  f *= f * ${RANGE.fire.toFixed(1)} * flicker;
  /* the eye soon takes some of the red out of firelight */
  f = mix(vec3(dot(f, vec3(.45, .45, .1))), f, .74);
  vec3 light = d * d * ${RANGE.day.toFixed(1)} + f;
  float r = texture2D(rough, vUv2).r;
  vec3 v = normalize(cameraPosition - vP), n = normalize(gl_FrontFacing ? vN : -vN);
  float fine = tooth(vL);
  /* the grain catches the light: a slope read from the colour itself */
  float h = dot(base, vec3(.33)) * (metal > .5 ? .0004 : .0012) + fine * .00030;
  base *= max(.25, 1. + fine);
  r = clamp(r - fine * .35, .05, 1.);
  vec3 px = dFdx(vP), py = dFdy(vP), r1 = cross(py, n), r2 = cross(n, px);
  float det = dot(px, r1);
  vec3 slope = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  n = normalize(abs(det) * n - slope * .7);
  float nv = clamp(dot(n, v), 0., 1.);
  vec3 f0 = mix(vec3(.04), base, metal);
  vec3 F = f0 + (max(vec3(1. - r), f0) - f0) * pow(1. - nv, 5.);
  float seen = clamp(dot(light, vec3(.33)) * (metal > .5 ? 2.6 : 1.5) + (metal > .5 ? .38 : .0), 0., 1.);
  vec3 spec = around(vP, reflect(-v, n), 1.2 + r * 6.4) * F * seen;
  gl_FragColor = vec4(base * light * (1. - metal) + spec + base * light * metal * .18, 1.);
}`;

const GLASS = /* glsl */ `
uniform sampler2D room;
uniform vec2 pixel;
uniform vec3 tint;
uniform float depth, own;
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
  vec2 bend = side.xy * mix(.012, .085, own) * (1. + 2. * (1. - nv)) / far;
  vec3 through = textureLod(room, clamp(uv - bend, .002, .998), own * 1.5).rgb;
  through = mix(through, around(vP, refract(-v, n, .66), 3.) * .8, own * .55);
  float path = depth * mix(1. + 1.8 * (1. - nv), .55 + .9 * nv, own);
  through *= pow(tint, vec3(path));
  float F = .04 + .96 * pow(1. - max(nv, .1), 5.);
  vec3 spec = around(vP, reflect(-v, n), .4) * F * 1.15;
  /* the wall seen edge on is dark, its very lip light */
  through *= 1. - .55 * smoothstep(.42, .06, nv) * (1. - own * .5);
  gl_FragColor = vec4(through + spec, 1.);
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


const COAL = /* glsl */ `
uniform float time, crust;
varying vec3 vP;
centroid varying vec3 vN;
varying vec2 vUv2;
${NOISE}
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
  float veins = fbm(vP * mix(62., 260., crust));
  float breath = fbm(vec3(vP.x * 9., vP.y * 9. - time * .11, vP.z * 9. + time * .07));
  float heat = smoothstep(.72, .30, veins + (breath - .5) * -.55 + crust * .06);
  heat *= .72 + .28 * clamp(1. - n.y, 0., 1.) + .25 * (1. - abs(dot(n, v)));
  vec3 c = vec3(1., .13, .008) * smoothstep(.05, .5, heat) * 1.5 + vec3(1., .42, .06) * smoothstep(.38, .95, heat) * 3.4 + vec3(1., .75, .32) * smoothstep(.85, 1.2, heat) * 3.;
  /* white ash on the coals' upper faces, black scale on the copper */
  float ash = smoothstep(.35, .85, n.y) * smoothstep(.40, .66, fbm(vP * 210.));
  c = mix(c, mix(mix(vec3(.030, .020, .016), vec3(.15, .115, .10), ash), vec3(.02, .012, .011), crust), max(ash * .7, smoothstep(.32, .12, heat)) * mix(1., .8, crust));
  gl_FragColor = vec4(c, 1.);
}`;

export function finishes(b: Bench, room: T.Texture) {
  const time = { value: 0 }, flicker = { value: 1 }, pixel = { value: new T.Vector2(1, 1) };
  const probe = { value: b.probe };
  const box = (p: Part) => ({ lo: { value: p.geometry.userData.lo as T.Vector3 }, span: { value: p.geometry.userData.span as T.Vector3 } });
  function material(p: Part): T.Material {
    if (p.kind === 'solid' || p.kind === 'metal') return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: SOLID, side: T.DoubleSide,
      uniforms: { ...box(p), probe, flicker, metal: { value: p.kind === 'metal' ? 1 : 0 }, colour: { value: b.colour }, rough: { value: b.rough }, day: { value: b.day }, fire: { value: b.fire } },
    });
    if (p.kind === 'fire') return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: COAL, side: T.DoubleSide, uniforms: { ...box(p), time, crust: { value: p.mat === 'melt' ? 1 : 0 } },
    });
    if (p.kind === 'yard') return new T.ShaderMaterial({
      vertexShader: VERT, side: T.DoubleSide, uniforms: { ...box(p), map: { value: b.yard } },
      fragmentShader: /* glsl */ `uniform sampler2D map; varying vec3 vP;
centroid varying vec3 vN; varying vec2 vUv2;
        void main() { gl_FragColor = vec4(texture2D(map, vec2(vUv2.x, 1. - vUv2.y)).rgb * 1.75, 1.); }`,
    });
    if (p.kind === 'sheet') return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: SHEET, side: T.DoubleSide, uniforms: { ...box(p), probe, flicker },
      transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    });
    const full = ['vitriol', 'pale', 'seaglass', 'beryl', 'ruby', 'crystal'].includes(p.mat);
    return new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: GLASS, side: full ? T.FrontSide : T.DoubleSide,
      uniforms: { ...box(p), probe, flicker, room: { value: room }, pixel, tint: { value: new T.Color(parseInt(p.tint ?? 'ffffff', 16)) }, depth: { value: full ? 1.15 : .8 }, own: { value: full ? 1 : 0 } },
    });
  }
  return { material, time, flicker, pixel };
}
