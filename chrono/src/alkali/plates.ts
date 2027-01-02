import * as T from 'three';
import book from './plates/plates.json';
import { AIR, LIGHT } from './light';

/* The still part of the room is painted by light once, in Blender, from the two seats of the scene: over the tile and over the dish.
   Here the paintings are thrown back on to the simple shapes they were taken from, like slides on to white models: standing in the
   same seat gives the painting itself, and a step aside gives the true shift of near against far. */
export type Way = 'l' | 'p';
type Card = { eye: number[]; at: number[]; half: number; aspect: number; rect: number[]; size: number[] };
const files = import.meta.glob<string>('./plates/**/*.webp', { query: '?url&no-inline', import: 'default', eager: true });
const cards = book as unknown as Record<string, Card>;

/** where the dish stands and how it is blown, the same numbers as in tools/alkali/room.py */
export const DISH = { r: .095, wall: .0036, h: .060, water: .0385 };
export const TILE = { x: -.012, y: -.165, top: .0061, w: .118, d: .074, turn: -.05 };

const look = (eye: number[], at: number[], half: number, aspect: number): T.Matrix4 => {
  const c = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(half)), aspect, .01, 10);
  c.up.set(0, 0, 1); c.position.fromArray(eye); c.lookAt(at[0]!, at[1]!, at[2]!); c.updateMatrixWorld(); c.updateProjectionMatrix();
  return new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
};

/** a metal may have its own jar on the table; the rest of the room is common */
const file = (key: string, own = ''): string | undefined => files[`./plates/${own}/${key}.webp`] ?? files[`./plates/${key}.webp`];
async function load(key: string, signal: AbortSignal, own?: string): Promise<T.Texture> {
  const r = await fetch(file(key, own)!, { signal });
  if (!r.ok) throw Error(`${key} ${r.status}`);
  const picture = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' });
  const t = new T.Texture(picture as unknown as HTMLImageElement);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

export interface Slide { map: T.Texture | null; view: T.Matrix4; rect: T.Vector4 }
const VOID: Slide = { map: null, view: new T.Matrix4(), rect: new T.Vector4(0, 0, 1, 1) };

const vertexShader = /* glsl */ `
varying vec3 P;
void main() { vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

export const SLIDE = /* glsl */ `
uniform sampler2D mapCut, mapDish; uniform mat4 viewCut, viewDish; uniform vec4 rectCut, rectDish; uniform float hasCut, hasDish;
vec4 slide(sampler2D m, mat4 view, vec4 rect, vec3 P, out float inside) {
  vec4 q = view * vec4(P, 1.);
  vec2 u = (q.xy / max(q.w, 1e-4) * .5 + .5 - rect.xy) / (rect.zw - rect.xy);
  vec2 e = smoothstep(vec2(-.002), vec2(.03), u) * smoothstep(vec2(-.002), vec2(.03), 1. - u);
  inside = q.w > 0. ? e.x * e.y : 0.;
  vec4 c = texture2D(m, clamp(u, .001, .999));
  /* A projected plate may be edge-on outside its own seat. Mesa can
     return NaN for anisotropic taps there, even with zero blend weight. */
  if (any(isnan(c)) || any(isinf(c))) c = textureLod(m, clamp(u, .001, .999), 0.);
  return vec4(undo(c.rgb), c.a);
}
vec4 both(vec3 P, float forward) {
  float a, b; vec4 A = slide(mapCut, viewCut, rectCut, P, a), B = slide(mapDish, viewDish, rectDish, P, b);
  a = hasCut * (1. - forward) * (a + .0005) + .00001 * hasCut; b = hasDish * forward * (b + .0005) + .00001 * hasDish;
  return (A * a + B * b) / max(a + b, 1e-7);
}
/* a card is empty where its painting ends */
vec4 card(vec3 P, float forward) {
  float a, b; vec4 A = slide(mapCut, viewCut, rectCut, P, a), B = slide(mapDish, viewDish, rectDish, P, b);
  /* what the packer leaves under full clearness is nobody's colour */
  A.rgb *= smoothstep(0., .08, A.a); B.rgb *= smoothstep(0., .08, B.a);
  return A * step(.001, a) * hasCut * (1. - forward) + B * step(.001, b) * hasDish * forward;
}`;

export interface Set3 { group: T.Group; slides: Record<string, { cut: Slide; dish: Slide }>; mirror: Slide; airCut: T.Texture; airDish: T.Texture; uniforms: (key: string) => Record<string, T.IUniform>; paint: T.ShaderMaterial[] }

/** the plates of one way of holding the screen, and the white models under them */
export async function plates(way: Way, shared: Record<string, T.IUniform>, signal: AbortSignal, own?: string, spill = ''): Promise<Set3> {
  const slide = async (key: string): Promise<Slide> => {
    const c = cards[key]; if (!c || !file(key, own)) return VOID;
    return { map: await load(key, signal, own), view: look(c.eye, c.at, c.half, c.aspect), rect: new T.Vector4().fromArray(c.rect) };
  };
  const names = ['back', 'lamp', 'jar', 'dish'] as const;
  const [mirror, airCut, airDish, ...rest] = await Promise.all([slide(`${way}-mirror`), load('air-cut', signal), load('air-dish', signal),
    ...names.flatMap((n) => [slide(`${way}-cut-${n}`), slide(`${way}-dish-${n}`)])]);
  for (const t of [airCut, airDish]) t.wrapS = T.RepeatWrapping;
  const slides = Object.fromEntries(names.map((n, i) => [n, { cut: rest[2 * i]!, dish: rest[2 * i + 1]! }])) as Set3['slides'];
  const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
  const uniforms = (key: string): Record<string, T.IUniform> => {
    const { cut, dish } = slides[key]!;
    return { ...shared, mapCut: { value: cut.map ?? blank }, mapDish: { value: dish.map ?? blank }, viewCut: { value: cut.view }, viewDish: { value: dish.view },
      rectCut: { value: cut.rect }, rectDish: { value: dish.rect }, hasCut: { value: +!!cut.map }, hasDish: { value: +!!dish.map } };
  };
  const paint: T.ShaderMaterial[] = [];
  const surface = (key: string, fragment: string, more: Record<string, T.IUniform> = {}, extra: T.ShaderMaterialParameters = {}): T.ShaderMaterial => {
    const m = new T.ShaderMaterial({ vertexShader, fragmentShader: `${LIGHT}\nvarying vec3 P;\n${SLIDE}\n${spill}\n${fragment}`, uniforms: { ...uniforms(key), ...more }, depthWrite: false, depthTest: false, transparent: true, blending: T.NoBlending, ...extra });
    paint.push(m); return m;
  };
  const group = new T.Group();
  const add = (g: T.BufferGeometry, m: T.Material, order: number): T.Mesh => { const o = new T.Mesh(g, m); o.renderOrder = order; o.frustumCulled = false; group.add(o); return o; };

  /* the far room, the table, the tile with the shadows of what lies on it */
  const ground = surface('back', /* glsl */ `
uniform float forward, flick; uniform vec4 disc, discFlat, rodA[4], rodB[4];
/* soft shade from one point of light: of a round flat thing, and of a stick between two ends */
float shade(vec3 P, vec3 L) {
  if (disc.w <= 0.) return 1.;
  vec3 c = (disc.xyz - P) / discFlat.xyz, d = unit((L - P) / discFlat.xyz); float t = max(0., dot(c, d));
  float m = length(c - d * t), soft = .06 + t * .035;
  return smoothstep(1. - soft, 1. + soft, m);
}
float shade(vec3 P, vec3 L, vec4 A, vec4 B, out float near) {
  near = 1e3; if (A.w <= 0.) return 1.;
  vec3 u = L - P, v = B.xyz - A.xyz, w = P - A.xyz;
  near = length(w - v * clamp(dot(w, v) / dot(v, v), 0., 1.)) - A.w;
  float a = dot(u, u), b = dot(u, v), c = dot(v, v), d = dot(u, w), e = dot(v, w), D = max(a * c - b * b, 1e-12);
  float s = clamp((b * e - c * d) / D, 0., 1.), t = clamp((b * s + e) / c, 0., 1.); s = clamp((b * t - d) / a, 0., 1.);
  float m = length(w + u * s - v * t), r = mix(A.w, B.w, t), soft = .00022 + s * length(u) * .030;
  return smoothstep(r - soft, r + soft, m);
}
void main() {
  vec3 c = both(P, forward).rgb; float n, lamp = shade(P, FLAME), side = shade(P, CANDLE), dark = 1.;
  for (int i = 0; i < 4; i++) {
    lamp *= shade(P, FLAME, rodA[i], rodB[i], n); side *= shade(P, CANDLE, rodA[i], rodB[i], n);
    if (rodA[i].w > 0.) dark *= 1. - .60 * exp(-max(n, 0.) / (rodA[i].w * .42));
  }
  if (disc.w > 0.) dark *= 1. - .60 * exp(-2.6 * max(0., length((disc.xyz - P) / discFlat.xyz) - 1.));
  c *= mix(vec3(.30, .33, .40), vec3(1.), lamp) * mix(.62, 1., side) * dark * mix(1., flick, .55);
  ${spill ? 'c = litRoom(c, P);' : ''}
  gl_FragColor = vec4(c, 1.);
}`, { disc: shared.disc!, discFlat: shared.discFlat!, rodA: shared.rodA!, rodB: shared.rodB! });
  const flat = new T.PlaneGeometry(1.9, 1.24); flat.translate(0, .02, 0); add(flat, ground, 1);
  const wall = new T.PlaneGeometry(4, 2.4).rotateX(Math.PI / 2); wall.translate(0, .652, 1.2); add(wall, ground, 0);
  const near = new T.PlaneGeometry(4, 1).rotateX(Math.PI / 2); near.translate(0, -.6, -.5); add(near, ground, 0);
  const tile = new T.BoxGeometry(TILE.w, TILE.d, TILE.top); tile.translate(0, 0, TILE.top / 2);
  const t = add(tile, Object.assign(ground.clone(), { uniforms: ground.uniforms, stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }), 2); t.position.set(TILE.x, TILE.y, 0); t.rotation.z = TILE.turn;

  /* turned things stand as flat cards through their axis, facing the seat */
  const card = (key: 'lamp' | 'jar', x: number, y: number, w: number, h: number, order: number, more = ''): void => {
    const g = new T.PlaneGeometry(w, h, 1, 1).rotateX(Math.PI / 2); g.translate(0, 0, h / 2 - .004);
    const o = add(g, surface(key, /* glsl */ `uniform float forward, flick, time;
void main() { vec3 Q = P; ${more} vec4 c = card(Q, forward); ${spill ? 'c.rgb = litRoom(c.rgb, P);' : ''} gl_FragColor = vec4(c.rgb * mix(1., flick, .7), c.a); }`, {}, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }), order);
    o.position.set(x, y, 0); o.userData.face = true;
  };
  card('lamp', .138, .245, .16, .42, 4, /* glsl */ `
  float up = clamp((P.z - .149) / .034, 0., 1.); float in1 = step(P.z, .186) * step(.147, P.z);
  Q.x += in1 * up * up * .0016 * (sin(time * 7.1 + P.z * 90.) + .6 * sin(time * 12.7 + P.z * 140.));`);
  card('jar', -.125, .185, .10, .14, 3);

  /* the dish: its outside, its rim and what of its inside is over the water */
  const { r, wall: w, h, water } = DISH, b = .012;
  const line: T.Vector2[] = [];
  for (let i = 0; i <= 10; i++) line.push(new T.Vector2(r - b + b * Math.sin(Math.PI / 20 * i), b - b * Math.cos(Math.PI / 20 * i)));
  line.push(new T.Vector2(r, h * .8), new T.Vector2(r + .0004, h * .92));
  for (let i = 0; i <= 14; i++) { const a = -Math.PI * .3 + Math.PI * 1.35 * i / 14; line.push(new T.Vector2(r - .0019 + .0031 * Math.cos(a), h + .0031 * Math.sin(a))); }
  line.push(new T.Vector2(r - w, h * .9), new T.Vector2(r - w, water));
  const body = new T.LatheGeometry(line, 192).rotateX(Math.PI / 2);
  const glass = surface('dish', /* glsl */ `uniform float forward, flick; void main() { vec4 c = both(P, forward); ${spill ? 'c.rgb = litGlass(c.rgb, P);' : ''} gl_FragColor = vec4(c.rgb * mix(1., flick, .5), 1.); }`, {}, { side: T.DoubleSide, depthWrite: true, depthTest: true });
  add(body, glass, 6);
  return { group, slides, mirror, airCut, airDish, uniforms, paint };
}

/** three's own programs know nothing of the air pictures: they are unfolded once into real light, with their soft levels */
export function unfold(renderer: T.WebGLRenderer, map: T.Texture): T.WebGLRenderTarget {
  const to = new T.WebGLRenderTarget(1024, 512, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, depthBuffer: false });
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const m = new T.ShaderMaterial({ uniforms: { map: { value: map } }, depthTest: false,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `${LIGHT}\nuniform sampler2D map; varying vec2 u; void main() { gl_FragColor = vec4(undo(texture2D(map, u).rgb), 1.); }` });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); scene.add(q);
  const was = renderer.getRenderTarget(); renderer.setRenderTarget(to); renderer.render(scene, camera); renderer.setRenderTarget(was);
  q.geometry.dispose(); m.dispose();
  return to;
}
void AIR;
