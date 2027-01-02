import * as T from 'three';
import book from './plates/plates.json';

/* Картины комнаты сняты светом в Blender из одного глаза (tools/sosud/room.py). Взгляд только поворачивается, поэтому картина на своём месте
   всегда верна; подвижная вещь стоит отдельной картой на своей глубине и ходит в настоящем пространстве. Метры, z вверх. */
type V3 = [number, number, number];
interface Entry { rect: [number, number, number, number]; at?: V3; t?: number; p?: number }
export const WORLD = book.world as unknown as { eye: V3; at: V3; half: number; aspect: number; stand: V3; hung: V3; heated: V3; ring: number; tip: number; globe: number; pillar: V3; beam: number; arm: number; hook: V3; jet: V3; coals: V3; wayA: V3[]; wayB: V3[] };
const cards = book.cards as unknown as Record<string, Entry>;
export const entry = (key: string): Entry => cards[key]!;
const files = import.meta.glob<string>('./plates/*.webp', { query: '?url&no-inline', import: 'default', eager: true });
export const v = (a: readonly number[]): T.Vector3 => new T.Vector3(a[0], a[1], a[2]);

const seat = new T.PerspectiveCamera(T.MathUtils.radToDeg(2 * Math.atan(WORLD.half)), WORLD.aspect, .01, 10);
seat.up.set(0, 0, 1); seat.position.copy(v(WORLD.eye)); seat.lookAt(v(WORLD.at)); seat.updateMatrixWorld(); seat.updateProjectionMatrix();
export const VIEW = new T.Matrix4().multiplyMatrices(seat.projectionMatrix, seat.matrixWorldInverse);
const AXIS = v(WORLD.at).sub(v(WORLD.eye)).normalize();

export async function load(key: string, signal: AbortSignal): Promise<T.Texture> {
  const r = await fetch(files[`./plates/${key}.webp`]!, { signal }); if (!r.ok) throw Error(`${key} ${r.status}`);
  const t = new T.Texture(await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' }) as unknown as HTMLImageElement);
  t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/** прямоугольник картины, поставленный на глубину своей вещи */
export function quad(rect: readonly number[], depth: T.Vector3, air = 0): T.BufferGeometry {
  const eye = v(WORLD.eye), d = depth.clone().sub(eye).dot(AXIS), back = VIEW.clone().invert(), p: number[] = [];
  for (const [x, y] of [[rect[0]! - air, rect[1]! - air], [rect[2]! + air, rect[1]! - air], [rect[2]! + air, rect[3]! + air], [rect[0]! - air, rect[3]! + air]] as const) {
    const q = new T.Vector3(x * 2 - 1, y * 2 - 1, .5).applyMatrix4(back).sub(eye); q.multiplyScalar(d / q.dot(AXIS)).add(eye); p.push(q.x, q.y, q.z);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g;
}

export const VERTEX = /* glsl */ `varying vec3 Q; void main() { Q = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;
export const NOISE = /* glsl */ `
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y); }
`;
export const TAKE = /* glsl */ `
uniform mat4 seat; varying vec3 Q;
/* 9,1 вместо 12: плёнка «Натрия» светлее Blender, с этим множителем страница и снимок одного тона */
vec3 undo(vec3 c) { return c * c * c * 9.1; }
vec2 at(vec4 rect) { vec4 q = seat * vec4(Q, 1.); return (q.xy / q.w * .5 + .5 - rect.xy) / (rect.zw - rect.xy); }
/* свет вещи уже умножен на её плотность: блик на стекле прозрачен и всё же светит */
vec4 card(sampler2D m, vec2 u) { vec4 c = texture2D(m, u); vec2 e = step(vec2(0.), u) * step(u, vec2(1.)); return vec4(undo(c.rgb) * smoothstep(0., .02, c.a), c.a) * e.x * e.y; }
/* плотная вещь хранит свой цвет до самого края, плотность умножается здесь */
vec4 solid(sampler2D m, vec2 u) { vec4 c = texture2D(m, u); vec2 e = step(vec2(0.), u) * step(u, vec2(1.)); return vec4(undo(c.rgb) * c.a, c.a) * e.x * e.y; }
${NOISE}`;
export const OVER: T.ShaderMaterialParameters = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

/** карта с одной или двумя картинами одного места; `mix` ведёт от первой ко второй, `grain` темнит медь крупинками, а не ровной шторкой */
export function card(key: string, a: T.Texture, depth: T.Vector3, order: number, second?: T.Texture, grain = false): T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  const rect = entry(key).rect, u: Record<string, T.IUniform> = { seat: { value: VIEW }, rect: { value: new T.Vector4(...rect) }, A: { value: a }, B: { value: second ?? a }, mix_: { value: 0 }, show: { value: 1 }, light: { value: 1 }, metal: { value: 0 } }, solid = /^(hand|beam|pan|hook|twee)/.test(key);
  const m = new T.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, ...OVER, fragmentShader: /* glsl */ `${TAKE} uniform vec4 rect; uniform sampler2D A, B; uniform float mix_, show, light, metal;
void main() { vec2 u = at(rect); vec4 a = ${solid ? 'solid' : 'card'}(A, u), b = ${solid ? 'a' : 'card(B, u)'}; float k = ${grain ? 'smoothstep(-.16, .16, mix_ * 1.32 - .16 - (noise(u * vec2(46., 104.)) * .6 + .4 * (1. - u.y * 2.2)))' : 'mix_'};
  vec4 c = mix(a, b, clamp(k, 0., 1.)); ${grain ? 'float cu = smoothstep(.006, .05, abs(a.r - b.r)); c.rgb += cu * metal * vec3(1.1, .62, .22);' : ''}
  gl_FragColor = vec4(c.rgb * light, c.a) * show; }` });
  const o = new T.Mesh(quad(rect, depth), m); o.renderOrder = order; o.frustumCulled = false; o.matrixAutoUpdate = false; return o;
}
