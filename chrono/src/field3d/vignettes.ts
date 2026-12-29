/* field3d/vignettes.ts — the people of a battlefield seen from an arm's length: the same bodies, faces, clothes and small stories as in the 1:1
   scenes (field3d/room/people.ts, core/stories.ts), set among the army's ranks where the viewer stands in the thick of it (BOARD H-38).

   A vignette is a handful of people about a point of the ground, by hours of the battle: who they are, what they do and say is the data's
   (data/stories/<battle>.ts), with its sources; here they are given the ground's own light, air and relief. They are read and built only when
   the eye is near, and drawn only while it is: from farther off the ranks of the army are what one sees. Everything is a function of the
   seconds handed in, like the rest of the field. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Doing, Figure, Sourced as Note } from '../types/sandbox';
import type { Tales } from '../core/stories';
import { AIR_GLSL } from './common';
import { SURFACE_GLSL } from './materials';
import { B, Builder, gun, horseBody, infantryman, P } from './geometry';
import { CASTS } from './sunshadow';

/** One place of a field with its people. `at`: the point their metres are counted from (x to the east, z to the south). */
export interface Vignette {
  id: string; at: { lat: number; lng: number };
  /** minutes of the day between which they are there */
  from: number; to: number;
  people: Figure[]; tales: Tales;
  /** what they are at work with: a light field gun with its limber, an empty ammunition chest, a fresh grave with a cross of a split stake; metres of the
   *  same frame, `turn` in degrees (0: to the north) */
  /** one carried lying on a greatcoat slung on two pikes: `who`, by the two bearers `by` (the first goes ahead on the way there), in those of the first one's doings (`when`,
   *  from 0) in which he lies on it; in the others the litter is empty */
  borne?: { who: Figure; by: [string, string]; when: number[] };
  things?: { kind: 'gun' | 'chest' | 'grave'; at: [number, number]; turn: number }[];
  /** F-44: a spent ball that comes rolling over the ground, by the seconds of the vignette's clock, every `round` of them: it is seen from `from`,
   *  rolls from the first point to the second losing its way all the time, lies there, and is gone at `to`. `r`: its radius, metres */
  rolls?: Roll[];
  /** F-44: what stands about the scene with no part in it — the rest of a company: guns with their limbers, chests, team horses, men too far to be told
   *  apart. Drawn as one thing, standing still; those farther than PARK_FAR from the zero in the field's plainer shapes */
  park?: Stood[];
  /** F-44: what the ground bears where a company has stood and driven */
  ground?: Ground;
  /** F-44: a story's caption a sentence at a time, each at its seconds of the story's round, in place of the whole of its `tells` held on the screen's
   *  foot for as long as one looks. Keyed by the story's id. Between two lines the foot is empty. The words are the `tells`' own. */
  lines?: Readonly<Record<string, readonly Line[]>>;
  /** F-44: the scene sounds for one who stands by it (field3d/ranksound.ts) — its men and horses, those who walk, a ball that rolls, and the guns as
   *  far off as `guns` metres. A reconstruction, synthesised; nothing is made until «Звук» is on. */
  sounds?: { guns: number; /** how much louder the whole of it is set — a quiet scene stands near −16 LUFS too (ranksound.ts; 1 if none) */ level?: number };
}
export interface Line { from: number; to: number; text: string }
/** what of a sounding scene is where at a second: men and horses that stand, those who may walk (by their number in the scene), balls on their way */
export interface Sounding { id: string; clock: number; guns: number; level: number; spots: { x: number; z: number; kind: 'man' | 'horse' }[]; walkers: { n: number; x: number; z: number }[]; rolls: { x: number; z: number; speed: number }[] }
/** how near (m) one must be to a sounding scene to hear it */
export const SOUNDS = 60;
/** `tone`: a horse's coat or a man's cloth, hex (none: the kind's own) */
export interface Stood { kind: 'gun' | 'chest' | 'horse' | 'man'; at: [number, number]; turn: number; tone?: number }
/** `trodden`: earth worn bare — x, z, half sizes, turn in degrees; `ruts`: where wheels went, from a point to a point (a pair of them is laid, a track
 *  apart); `sward`: the grass told blade by blade within so many metres of the zero, and `tufts` of it left standing there, so many */
export interface Ground { trodden?: [number, number, number, number, number][]; ruts?: [[number, number], [number, number]][]; sward?: number; tufts?: number }
export const PARK_FAR = 26;
export interface Roll { r: number; path: [[number, number], [number, number]]; round: number; from: number; stops: number; to: number }
/** Where a rolling ball is at a second of the clock, and how far it has come (m); null while it is not there. The way falls off evenly to a stop:
 *  it comes on at twice the speed it has in the mean and lies still at the end. */
export function rollAt(q: Roll, t: number): { x: number; z: number; far: number; still: boolean; sunk: number } | null {
  const u = ((t % q.round) + q.round) % q.round;
  if (u < q.from || u > q.to) return null;
  const k = Math.min(1, (u - q.from) / (q.stops - q.from)), w = 1 - (1 - k) * (1 - k), [a, b] = q.path, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  /* it does not vanish at a stroke: in its last seconds it settles into the ground it lies on */
  const s = Math.min(1, Math.max(0, (u - (q.to - SINKS)) / SINKS));
  return { x: a[0] + (b[0] - a[0]) * w, z: a[1] + (b[1] - a[1]) * w, far: len * w, still: k >= 1, sunk: s * s * (3 - 2 * s) };
}
const SINKS = 6;
/** the grounds that have such people */
const PLACES: Readonly<Record<string, () => Promise<{ VIGNETTES: readonly Vignette[]; SOURCES: readonly { id: string; title: string; url: string }[] }>>> = {
  /* (F-44: the Guard artillery in reserve, after Норов, is a file of its own: data/stories/reserve-borodino-1812.ts) */
  borodino: async () => { const [a, b] = await Promise.all([import('../data/stories/borodino-1812'), import('../data/stories/reserve-borodino-1812')]); return { VIGNETTES: [...a.VIGNETTES, ...b.VIGNETTES], SOURCES: [...a.SOURCES, ...b.SOURCES] }; },
};

/** how near (m) they are read, built, and drawn */
const READ = 400, SEEN = 160, HEARD = 16;

export interface VignettesOptions {
  battle: string; year: number;
  light: Record<string, THREE.IUniform>;
  toLocal(lat: number, lng: number): { x: number; z: number };
  heightAt(x: number, z: number): number;
  /** makes the shaders of what is about to be shown, off the page's thread where it can be */
  warm(o: THREE.Object3D): Promise<unknown>;
}
/** What is said now, and where over the ground. */
export interface Said { who: string; text: string; x: number; y: number; z: number }

/** One within reach of the eye. */
export interface Near { id: string; note: Note; at: Doing | null; x: number; y: number; z: number; tall: number; d: number }

const PARS = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
${AIR_GLSL}
${SURFACE_GLSL}`;
const MAIN = /* glsl */ `
  float lit = 1., far = length(w - uEye);
  if (uShadeOn > .5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((w.xz - uHRect.xy) / uHRect.zw + .5) / s).r; }
  gl_FragColor = vec4(inAir(matt(base * 1.08, n, w, lit), w, far), 1.);`;

/** F-44: the ground's light as the people of the 1:1 scenes take it — for whatever else stands among them (the viewer's own hands, field3d/self.ts) */
export const ON_FIELD = { pars: PARS, main: MAIN,
  /* polished iron in that light (a musket's barrel, its bayonet): what is grey and bright in the thing's own colours gives back the sky over it and the
     ground under it, and the sun in a narrow streak; wood and brass are left as they are. Laid after `main`. */
  gleam: /* glsl */ `{ float grey = 1. - smoothstep(.03, .1, max(max(base.r, base.g), base.b) - min(min(base.r, base.g), base.b)), iron = grey * smoothstep(.3, .5, base.g);
    vec3 e = normalize(uEye - w), r = reflect(-e, n), around = mix(uGround * .55, uSky * 1.05, smoothstep(-.25, .55, r.y));
    float streak = pow(max(dot(n, normalize(uSun + e)), 0.), 46.);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, around * (.35 + .5 * base) + uSunColour * streak * .7 * lit, iron * .72); }` } as const;

/** the paint of a Russian field gun of 1805: a green carriage bound with black iron, a barrel of gun metal */
const PAINT: Partial<Record<number, number>> = { [P.wood]: 0x3b4a33, [P.steel]: 0x222327, [P.metal]: 0x9c7a3c, [P.boots]: 0x141312 }, IRON = 4, WOOD = 3;
/** worn paint in the ground's light: rubbed bright on the edges of planks, dusted from below by the ploughland, dull where it is iron. `aKind` 4: metal;
 *  `aFoot`: how high over the ground the point is */
const wornMaterial = (light: Record<string, THREE.IUniform>): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: light, side: THREE.DoubleSide,
  vertexShader: /* glsl */ `attribute vec3 color; attribute float aKind; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vP; varying float vK;
    void main() { vC = color; vP = position; vN = normalize(mat3(modelMatrix) * normal); vK = aKind; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `${PARS}
    varying vec3 vC; varying vec3 vN; varying vec3 vW; varying vec3 vP; varying float vK;
    float h31(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main() {
      vec3 n = normalize(vN), e = normalize(uEye - vW), w = vW, base = vC; if (dot(n, e) < 0.) n = -n;
      float metal = step(3.5, vK), worn = n3(vP * 9.) * .6 + n3(vP * 31.) * .4, streak = n3(vP * vec3(60., 60., 5.));
      base *= .8 + .32 * worn + .1 * (streak - .5) * (1. - metal);
      base = mix(base, vec3(.42, .37, .29), (1. - metal) * smoothstep(.66, .8, worn) * .35);
      /* dust: thick at the ground, thin at the axle, and on whatever lies face up */
      float dust = clamp(exp(-max(vW.y - groundUnder(vW.xz), 0.) * 2.4) * .75 + max(n.y, 0.) * .16, 0., 1.) * (.55 + .6 * worn);
      base = mix(base, vec3(.37, .305, .225), dust * mix(1., .55, metal));
      float shine = metal * (1. - dust) * (.16 + .5 * pow(max(dot(n, normalize(uSun + e)), 0.), 24.) + .22 * max(reflect(-e, n).y, 0.));
      ${MAIN.replace('base * 1.08', 'base')}
      gl_FragColor.rgb += vC * shine * uSky;
    }`,
});
/** the soft shade under what stands on the grass (as crowd.ts lays under its men) */
const shadeMaterial = (light: Record<string, THREE.IUniform>): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: light, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv * 2. - 1.; vec4 v = modelViewMatrix * vec4(position, 1.); v.xyz *= max(.2, 1. - .2 / max(length(v.xyz), .5)); gl_Position = projectionMatrix * v; }`,
  fragmentShader: /* glsl */ `varying vec2 vUv; void main() { float r = length(vUv); gl_FragColor = vec4(.045, .042, .035, .78 * pow(max(1. - r, 0.), 1.1)); }`,
});
/** the shade's patches: `put` lays the k-th over the relief round (x, z), `rx` and `rz` half its size, turned by `a` */
function shades(count: number, heightAt: (x: number, z: number) => number, material: THREE.Material): { mesh: THREE.Mesh; put(k: number, x: number, z: number, rx: number, rz: number, a?: number): void; done(): void } {
  const N = 3, g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(count * N * N * 3), 3), uv = new Float32Array(count * N * N * 2), idx: number[] = [];
  for (let k = 0; k < count; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const v = (k * N + j) * N + i; uv[v * 2] = i / (N - 1); uv[v * 2 + 1] = j / (N - 1);
    if (i < N - 1 && j < N - 1) idx.push(v, v + N, v + 1, v + 1, v + N, v + N + 1);
  }
  g.setAttribute('position', pos); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  /* A-37: after the battery's floor and its pits (battery-floor.ts, -3 and -2), so that the shade lies on them; both are drawn a little before the land along the eye's ray,
     which stands over them on its rises (the vertex shaders) */
  const mesh = new THREE.Mesh(g, material); mesh.frustumCulled = false; mesh.renderOrder = -1;
  return { mesh, done: () => { pos.needsUpdate = true; },
    put: (k, x, z, rx, rz, a = 0) => { const c = Math.cos(a), s = Math.sin(a);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i / (N - 1) * 2 - 1) * rx, w = (j / (N - 1) * 2 - 1) * rz, X = x + u * c + w * s, Z = z - u * s + w * c; pos.setXYZ((k * N + j) * N + i, X, heightAt(X, Z) + 0.03, Z); } } };
}
/** where each thing touches the ground: x, z, half sizes, in its own frame */
const FEET: Record<NonNullable<Vignette['things']>[number]['kind'], [number, number, number, number][]> = {
  gun: [[-0.74, 0, 0.24, 0.62], [0.74, 0, 0.24, 0.62], [0, 1.0, 0.55, 1.35], [-0.74, 7.5, 0.22, 0.5], [0.74, 7.5, 0.22, 0.5], [0, 7.6, 0.75, 0.8]], chest: [[0, 0, 0.75, 0.5]], grave: [[0, 0, 0.66, 1.25]] };
/** a thing's geometry (colour, and what catches the sun) */
function thing(kind: NonNullable<Vignette['things']>[number]['kind'], far = false): THREE.BufferGeometry {
  const paint = (g: THREE.BufferGeometry, colour: number, shine = WOOD): THREE.BufferGeometry => {
    const n = g.getAttribute('position').count, c = new THREE.Color(colour).convertLinearToSRGB(), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(shine), 1)); g.deleteAttribute('uv');
    return g.index ? g.toNonIndexed() : g;
  };
  if (kind === 'gun') {
    /* the iron hoop on the rim of a wheel */
    const tyre = (x: number, y: number, z: number): boolean => Math.abs(Math.abs(x) - 0.74) < 0.06 && (Math.hypot(y - 0.73, z) > 0.718 || Math.hypot(y - 0.62, z - 7.5) > 0.606 && z > 5);
    const q = gun('light', far, !far), part = q.getAttribute('part'), idx = q.index!, pos: number[] = [], nrm: number[] = [], col: number[] = [], shine: number[] = [], a = q.getAttribute('position'), b = q.getAttribute('normal'), c = new THREE.Color();
    for (let i = 0; i < idx.count; i += 3) {
      const three = [0, 1, 2].map((k) => idx.getX(i + k));
      if (three.some((v) => part.getX(v) === P.flash)) continue;
      for (const v of three) { const k = tyre(a.getX(v), a.getY(v), a.getZ(v)) ? P.steel : part.getX(v); c.setHex(PAINT[k] ?? 0x5a4a36).convertLinearToSRGB(); pos.push(a.getX(v), a.getY(v), a.getZ(v)); nrm.push(b.getX(v), b.getY(v), b.getZ(v)); col.push(c.r, c.g, c.b); shine.push(k === P.metal || k === P.steel ? IRON : WOOD); }
    }
    q.dispose();
    const g = new THREE.BufferGeometry();
    for (const [name, list, n] of [['position', pos, 3], ['normal', nrm, 3], ['color', col, 3], ['aKind', shine, 1]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    return g;
  }
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, colour: number, shine?: number, tilt = 0): THREE.BufferGeometry => paint(new THREE.BoxGeometry(w, h, d).rotateZ(tilt).translate(x, y, z), colour, shine);
  if (kind === 'chest') return mergeGeometries([...[0, 1, 2].map((k) => box(0.92, 0.108, 0.5 - 0.006 * (k % 2), 0, 0.06 + k * 0.114, 0, k % 2 ? 0x374630 : 0x3b4a33)), box(0.97, 0.032, 0.55, 0, 0.362, 0, 0x33412d), box(0.9, 0.03, 0.42, 0, 0.392, 0, 0x3b4a33), ...[-0.32, 0.32].map((x) => box(0.045, 0.366, 0.53, x, 0.19, 0, 0x222327, IRON)),
    ...[-0.32, 0.32].map((x) => box(0.045, 0.012, 0.57, x, 0.383, 0, 0x222327, IRON)), ...[-1, 1].map((k) => paint(new THREE.TorusGeometry(0.075, 0.013, 8, 18, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2).translate(k * 0.475, 0.26, 0), 0x8a7350))])!;
  /* a mound a man long, of clods, and a stake split at the top with a short stick laid into it */
  const ball = new THREE.IcosahedronGeometry(1, 9); ball.deleteAttribute('normal'); ball.deleteAttribute('uv');
  const mound = mergeVertices(ball), q = mound.getAttribute('position'), v = new THREE.Vector3();
  for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const n = 1 + 0.09 * Math.sin(v.x * 11 + v.z * 7) * Math.sin(v.y * 9 + v.x * 5) + 0.05 * Math.sin(v.z * 23 + v.x * 17); q.setXYZ(i, v.x * 0.42 * n, Math.max(-0.06, v.y * 0.2 * n), v.z * 0.98 * n); }
  mound.computeVertexNormals();
  return mergeGeometries([paint(mound, 0x4e3d2c), box(0.05, 0.95, 0.045, 0, 0.42, -0.98, 0x8a7350, WOOD, 0.05), box(0.4, 0.035, 0.03, -0.03, 0.74, -0.98, 0x9a835c, WOOD, -0.09)])!;
}

/** F-44: a man or a horse of the field's own plain shapes (geometry.ts) as a thing that stands still: its parts painted, and what the field's shader
 *  would have put into a hand or on a back left out (the rammer, the linstock, the pouch, the charge, a musket, a driver's seat) */
const LEFT_OUT: ReadonlySet<number> = new Set([B.musket, B.rammer, B.linstock, B.pouch, B.charge, B.seat]);
const GUNNER: Partial<Record<number, number>> = { [P.collar]: 0x18181a, [P.cuffs]: 0x18181a, [P.trousers]: 0x1b2b22, [P.headgear]: 0x151515, [P.plume]: 0x121212, [P.skin]: 0xc79f82, [P.belts]: 0xd3ccbc,
  [P.metal]: 0xa89f86, [P.boots]: 0x1d1b19, [P.pack]: 0x5b4d3f, [P.epaulettes]: 0xa3302a, [P.cords]: 0xcdc6b6, [P.wood]: 0x6b4a2e, [P.steel]: 0x8b9096 };
const HORSE: Partial<Record<number, number>> = { [P.boots]: 0x1d1b19, [P.belts]: 0x2a211a, [P.cloth]: 0x504a43, [P.metal]: 0xa89f86 };
function standing(kind: 'man' | 'horse', far: boolean, tone: number): THREE.BufferGeometry {
  let q: THREE.BufferGeometry;
  if (kind === 'man') q = infantryman(far ? 'far' : 'near', 'shako', { crew: true, pack: false });
  else { const b = new Builder(); horseBody(b, far ? 'far' : 'near', { tack: 'team' }); q = b.geometry(); }
  const part = q.getAttribute('part'), bone = q.getAttribute('bone'), idx = q.index!, a = q.getAttribute('position'), n = q.getAttribute('normal'), own = kind === 'man' ? GUNNER : HORSE;
  const pos: number[] = [], nrm: number[] = [], col: number[] = [], shine: number[] = [], c = new THREE.Color();
  for (let i = 0; i < idx.count; i += 3) {
    const three = [0, 1, 2].map((k) => idx.getX(i + k));
    if (three.some((v) => LEFT_OUT.has(bone.getX(v)) || part.getX(v) === P.flash)) continue;
    for (const v of three) {
      const k = part.getX(v);
      c.setHex(own[k] ?? tone).convertLinearToSRGB();
      pos.push(a.getX(v), a.getY(v), a.getZ(v)); nrm.push(n.getX(v), n.getY(v), n.getZ(v)); col.push(c.r, c.g, c.b); shine.push(k === P.metal || k === P.steel ? IRON : WOOD);
    }
  }
  q.dispose();
  const g = new THREE.BufferGeometry();
  for (const [name, list, size] of [['position', pos, 3], ['normal', nrm, 3], ['color', col, 3], ['aKind', shine, 1]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  return g;
}
/** where a standing thing of a park touches the ground, in its own frame (a gun's as FEET) */
const PARK_FEET: Record<Stood['kind'], [number, number, number, number][]> = { gun: FEET.gun, chest: FEET.chest, horse: [[0, -0.15, 0.36, 1.15]], man: [[0, 0, 0.3, 0.3]] };
/** F-44: earth worn bare and the ruts of wheels: crumbs of soil in the ground's light, soft at the edge, told by the point of the ground and so sharp
 *  at any nearness; and the sward, the same way: blades and straws laid over the grass the field has, which from a pace off is a blur */
const soilMaterial = (light: Record<string, THREE.IUniform>, sward: boolean): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: light, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: sward ? -1 : -1.5, polygonOffsetUnits: sward ? -2 : -3,
  vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vW; void main() { vUv = uv * 2. - 1.; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `${PARS}
    varying vec2 vUv; varying vec3 vW;
    float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
    void main() {
      vec3 w = vW, n = vec3(0., 1., 0.); float r = length(vUv), far = length(w - uEye), lit = 1.;
      if (uShadeOn > .5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((w.xz - uHRect.xy) / uHRect.zw + .5) / s).r; }
      /* how much ground a dot of the picture covers here: a pattern finer than that boils as one walks, so each is let fade before it gets so fine */
      float px = max(length(dFdx(w.xz)), length(dFdy(w.xz)));
      ${sward ? /* glsl */ `
      /* the sward's own unevenness: greener and thicker here, drier and thinner there, in soft patches from a hand to a pace across; and near the eye
         the lie of the blades, each patch of ground combed its own way. No dots: the blades themselves stand over it (the tufts, below) */
      float turn = n2(w.xz * .35) * 6.283, c = cos(turn), s = sin(turn); vec2 q = vec2(w.x * c - w.z * s, w.x * s + w.z * c);
      float patchy = n2(w.xz * 1.3) * .55 + mix(.5, n2(w.xz * 4.7 + 3.), 1. - smoothstep(.05, .14, px)) * .45;
      float lie = (n2(q * vec2(17., 3.5)) - .5) * (1. - smoothstep(.012, .04, px));
      float v = (patchy - .5) * 1.7 + lie * .7;
      float near = 1. - smoothstep(14., 27., far), edge = 1. - smoothstep(.72, 1., r);
      vec3 base = v > 0. ? vec3(.5, .46, .25) : vec3(.15, .2, .08);
      float a = min(.3, abs(v) * .5) * near * edge;
      gl_FragColor = vec4(inAir(matt(base, n, w, lit), w, far), a);` : /* glsl */ `
      float grain = n2(w.xz * 3.1) * .55 + mix(.5, n2(w.xz * 13.), 1. - smoothstep(.02, .055, px)) * .3 + mix(.5, n2(w.xz * 47.), 1. - smoothstep(.005, .015, px)) * .15;
      float a = (1. - smoothstep(.3, 1., r + (grain - .5) * .7)) * (.55 + .4 * grain);
      vec3 base = mix(vec3(.2, .16, .11), vec3(.4, .33, .23), grain);
      gl_FragColor = vec4(inAir(matt(base, n, w, lit), w, far), a * .9);`}
    }`,
});
/** F-44: the grass left standing about a small scene: blades in clumps, lit as the field lights its own grass (field3d/trees.ts) — by the sky and the
 *  sun, lighter to the tip, the low sun through the leaf — and bent by the same wind at the same second. Not by a surface's slope: a blade has none,
 *  and lit so it stood out black. `aTip`: 0 at the root, 1 at the tip; `aLean`: which way the blade gives, and how much */
const tuftMaterial = (light: Record<string, THREE.IUniform>): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: light, side: THREE.DoubleSide,
  vertexShader: /* glsl */ `uniform float uTime; attribute vec3 color; attribute float aTip; varying vec3 vC; varying vec3 vW; varying float vT;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.);
      float sway = sin(uTime * 1.6 + dot(w.xz, vec2(.21, .13))) * .6 + sin(uTime * .47 + w.x * .09 - w.z * .05) * .4;
      w.x += sway * aTip * aTip * .022;
      vW = w.xyz; vC = color; vT = aTip; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `${PARS}
    varying vec3 vC; varying vec3 vW; varying float vT;
    void main() {
      float lit = 1., far = length(vW - uEye);
      if (uShadeOn > .5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + .5) / s).r; }
      vec3 col = vC * (mix(uGround, uSky, .6) * (.5 + .5 * vT) + uSunColour * (.3 + .5 * vT) * lit);
      float back = pow(max(dot(normalize(vW - uEye), uSun), 0.), 4.) * vT * vT;
      col += vC * uSunColour * back * .9 * lit;
      gl_FragColor = vec4(inAir(col, vW, far), 1.); }`,
});
/** the litter: two pikes and a grey greatcoat between them, sunk under a man's weight or slack without; a pike's length along z, the head end at +z */
function litter(loaded: boolean): THREE.BufferGeometry {
  const paint = (g: THREE.BufferGeometry, colour: number): THREE.BufferGeometry => { const n = g.getAttribute('position').count, c = new THREE.Color(colour).convertLinearToSRGB(), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(WOOD), 1)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  const cloth = new THREE.PlaneGeometry(1, 1.72, 18, 34).rotateX(-Math.PI / 2), q = cloth.getAttribute('position'), sag = loaded ? 0.15 : 0.26, half = loaded ? 0.27 : 0.2;
  for (let i = 0; i < q.count; i++) { const u = q.getX(i) * 2, z = q.getZ(i), end = Math.abs(z) / 0.86;
    /* round the pike at each side, a bow between, folds drawn to the ends */
    q.setXYZ(i, u * half * (1 + 0.03 * Math.sin(z * 9)), 0.018 - sag * Math.cos(u * Math.PI / 2) ** 0.8 * (1 - 0.35 * end * end) + 0.012 * Math.sin(u * 14 + z * 5) * (0.4 + end), z + 0.03 * Math.sin(u * 5)); }
  cloth.computeVertexNormals();
  const pole = (x: number): THREE.BufferGeometry => paint(new THREE.CylinderGeometry(0.0155, 0.0155, 3.3, 10).rotateX(Math.PI / 2).translate(x, 0.01, 0), 0x7d6748);
  const parts = [paint(cloth, 0x76726a), pole(-0.27), pole(0.27)];
  if (loaded) { const over = new THREE.PlaneGeometry(1, 0.95, 20, 20).rotateX(-Math.PI / 2), o = over.getAttribute('position');
    /* a second coat over the legs */
    for (let i = 0; i < o.count; i++) { const u = o.getX(i) * 2, z = o.getZ(i); o.setXYZ(i, u * 0.32, 0.215 - 0.25 * Math.abs(u) ** 2.4 + 0.02 * Math.sin(u * 9 + z * 6) + 0.03 * Math.cos(u * Math.PI * 2) * (0.5 + z), z - 0.42 + 0.02 * Math.sin(u * 8)); }
    over.computeVertexNormals(); parts.push(paint(over, 0x6a665e)); }
  return mergeGeometries(parts)!;
}

interface Stand { v: Vignette; x: number; z: number; mesh: THREE.Object3D; people: Figure[]; /** F-44: the men and horses of its park, where they stand on the field */ spots: { x: number; z: number; kind: 'man' | 'horse' }[]; update(t: number): void; now(t: number): { f: Figure; d: Doing; x: number; z: number }[]; dispose(): void }

export class Vignettes {
  readonly group = new THREE.Group();
  private list: readonly Vignette[] | null = null;
  private readonly stands = new Map<string, Stand>();
  private asked = false; private dead = false;
  /** the spot the ranks leave free for those who are near now (crowd.ts `uAway`) */
  readonly room = new THREE.Vector3();
  constructor(private readonly o: VignettesOptions) { this.group.name = 'Люди рядом'; }
  static has(battle: string): boolean { return battle in PLACES; }

  /* F-44: people who are not of the data's list — those of the ranks round a viewer who has taken a man's place in them (field3d/ranks.ts) */
  private own: { v: Vignette; p: { x: number; z: number }; room: { x: number; z: number; r: number }; books: readonly { id: string; title: string; url: string }[]; /** the second of their own clock at which they first stand (to go in step with something of the field); 0 if none */ lead?: () => number; /** small scenes of the field whose people are of this set while it stands: they are not drawn a second time */ covers?: readonly string[] } | null = null;
  /** F-44: set a handful of people about a point given in the ground's own metres: there while they are kept, whatever the hour. `room`: the spot the
   *  ranks leave for them (they stand in the very places of the men it takes away). Null puts them away. One such set at a time. */
  put(own: { v: Vignette; p: { x: number; z: number }; room: { x: number; z: number; r: number }; books: readonly { id: string; title: string; url: string }[]; /** the second of their own clock at which they first stand (to go in step with something of the field); 0 if none */ lead?: () => number; /** small scenes of the field whose people are of this set while it stands: they are not drawn a second time */ covers?: readonly string[] } | null): void {
    if (this.own && this.own.v.id !== own?.v.id) { const s = this.stands.get(this.own.v.id); if (s) { this.group.remove(s.mesh); s.dispose(); this.stands.delete(this.own.v.id); } this.building.delete(this.own.v.id); }
    this.own = own; this.ownFrom = null;
  }
  private ownFrom: number | null = null;
  private clockOf(v: Vignette, t: number): number { return this.own?.v === v && this.ownFrom !== null ? t - this.ownFrom : t; }
  /** F-44: the seconds of the set that was put, counted from when it first stood (−1 before that) */
  ownClock(t: number): number { return this.own && this.ownFrom !== null && this.stands.has(this.own.v.id) ? t - this.ownFrom : -1; }
  /** F-44: sets the clock of the set that was put to a second of its own at the field's second `t` — an order given: its people go on from that
   *  second of their story (a story of several courses, each from a second of its own; what is seen is a function of the time, the order and the
   *  second it was given at) */
  ownAt(clock: number, t: number): void { if (this.own && this.ownFrom !== null) this.ownFrom = t - clock; }
  /** F-44: the set that was put is built and stands */
  get ownReady(): boolean { return !!this.own && this.stands.has(this.own.v.id); }

  /** `t`: the seconds their doings go by; `minute`: the hour of the battle. */
  update(t: number, minute: number, eye: THREE.Vector3): void {
    if (!this.asked) { this.asked = true; void PLACES[this.o.battle]?.().then((m) => { if (!this.dead) { this.list = m.VIGNETTES; for (const s of m.SOURCES) this.books.set(s.id, s); } }); }
    this.room.z = 0; let nearest = SEEN;
    if (this.own) {
      const { v, p, room, books } = this.own, s = this.stands.get(v.id);
      for (const b of books) this.books.set(b.id, b);
      /* their doings begin when they first stand: whenever the viewer steps in, he sees them from their first second */
      if (!s) void this.build(v, p); else { this.ownFrom ??= t - (this.own.lead?.() ?? 0); s.mesh.visible = true; s.update(t - this.ownFrom); }
      /* their spot is kept free before they are built, so that no man of the ranks is seen fading at the viewer's elbow */
      this.room.set(room.x, room.z, room.r); nearest = -1;
    }
    for (const v of this.list ?? []) {
      const p = this.o.toLocal(v.at.lat, v.at.lng), far = Math.hypot(p.x - eye.x, p.z - eye.z, Math.max(0, eye.y - this.o.heightAt(p.x, p.z) - 40)), here = minute >= v.from && minute < v.to;
      const s = this.stands.get(v.id);
      if (!s) { if (here && far < READ) void this.build(v, p); continue; }
      s.mesh.visible = here && far < SEEN && !this.own?.covers?.includes(v.id);
      if (s.mesh.visible) { s.update(t); if (far < nearest) { nearest = far; this.room.set(p.x + 2, p.z + 1, 8.5); } }
    }
  }
  /** the words being said within hearing of the eye, the nearest first */
  said(t: number, eye: THREE.Vector3): Said[] {
    const out: (Said & { d: number })[] = [];
    for (const s of this.stands.values()) if (s.mesh.visible) for (const { f, d, x, z } of s.now(this.clockOf(s.v, t))) {
      if (!d.says) continue;
      const far = Math.hypot(x - eye.x, z - eye.z);
      if (far < HEARD) out.push({ who: f.id, text: d.says, x, y: this.o.heightAt(x, z) + (f.height ?? 1.7) + (f.wears?.hat === 'bare' ? 0.12 : 0.36), z, d: far });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  private books = new Map<string, { title: string; url: string }>();
  /** those who stand near enough to be spoken of, with what each is at */
  near(t: number, eye: THREE.Vector3): Near[] {
    const out: Near[] = [];
    for (const s of this.stands.values()) if (s.mesh.visible) for (const f of s.people) {
      const u = this.clockOf(s.v, t), q = this.placeAt!(f, u), x = s.x + q.x, z = s.z + q.z, d = Math.hypot(x - eye.x, z - eye.z);
      if (d < HEARD) out.push({ id: f.id, note: f.note!, at: s.now(u).find((n) => n.f === f)?.d ?? null, x, y: this.o.heightAt(x, z), z, tall: f.height ?? 1.7, d });
    }
    return out;
  }
  /** what the small story about `id` tells */
  tale(id: string, t?: number): { id: string; tells: Note; /** F-44: the story's caption at this second, where it has lines of its own ('' between two of them) */ line?: string } | null {
    for (const s of this.stands.values()) if (s.mesh.visible) {
      const q = s.v.tales.stories.find((k) => k.cast[id]); if (!q) continue;
      const lines = s.v.lines?.[q.id], out = { id: `${s.v.id}/${q.id}`, tells: q.tells };
      if (!lines || t === undefined) return out;
      const u = this.clockOf(s.v, t), at = ((u % q.round) + q.round) % q.round;
      return { ...out, line: lines.find((l) => at >= l.from && at < l.to)?.text ?? '' };
    }
    return null;
  }
  /** F-44: the nearest scene that sounds, within SOUNDS metres of the eye, and what of it is where at the field's second `t` */
  sounding(t: number, eye: THREE.Vector3): Sounding | null {
    let best: Stand | null = null, least = SOUNDS;
    for (const s of this.stands.values()) if (s.mesh.visible && s.v.sounds) { const d = Math.hypot(s.x - eye.x, s.z - eye.z); if (d < least) { least = d; best = s; } }
    if (!best || !this.placeAt) return null;
    const s = best, u = this.clockOf(s.v, t);
    const walkers = s.people.map((f, n) => { const q = this.placeAt!(f, u); return { n, x: s.x + q.x, z: s.z + q.z }; });
    const rolls = (s.v.rolls ?? []).flatMap((q) => { const a = rollAt(q, u), b = rollAt(q, u + 0.1); return a && b && !a.still ? [{ x: s.x + a.x, z: s.z + a.z, speed: (b.far - a.far) / 0.1 }] : []; });
    return { id: s.v.id, clock: u, guns: s.v.sounds!.guns, level: s.v.sounds!.level ?? 1, spots: [...s.spots, ...walkers.map((w) => ({ x: w.x, z: w.z, kind: 'man' as const }))], walkers, rolls };
  }
  /** where a note is read: the book and the page, with the book's address */
  cites(n: Note): { text: string; url: string }[] { return n.provenance.flatMap((p) => { const b = this.books.get(p.sourceId); return b ? [{ text: `${b.title}. ${p.citationDetail ?? ''}`.trim(), url: b.url }] : []; }); }
  private placeAt: ((f: Figure, t: number) => { x: number; z: number }) | null = null;
  private building = new Set<string>();
  private stuff: THREE.ShaderMaterial | null = null; private dark: THREE.ShaderMaterial | null = null; private soil: THREE.ShaderMaterial | null = null; private grassy: THREE.ShaderMaterial | null = null; private blades: THREE.ShaderMaterial | null = null;
  private async build(v: Vignette, p: { x: number; z: number }): Promise<void> {
    if (this.building.has(v.id)) return;
    this.building.add(v.id);
    const [{ bodiesInTurn, buildPeople }, { withStories }, { beatAt, placeAt }] = await Promise.all([import('./room/people'), import('../core/stories'), import('./room/gait')]);
    if (this.dead) return;
    this.placeAt = placeAt;
    const people = withStories({ id: v.id, people: v.people } as Parameters<typeof withStories>[0], v.tales).people ?? [];
    /* a breath between two bodies, so that the picture goes on; where a frame itself takes long the breaths would only keep them waiting */
    let slow = false;
    const pause = async (): Promise<void> => { if (slow) return; const t = performance.now(); await new Promise((r) => setTimeout(r, 24)); slow = performance.now() - t > 180; }, bodies = await bodiesInTurn(people, { year: this.o.year, scene: v.id }, pause), other = v.borne ? await bodiesInTurn([v.borne.who], { year: this.o.year, scene: v.id }, pause) : undefined;
    const shapes: THREE.BufferGeometry[] = []; for (const q of v.things ?? []) { shapes.push(thing(q.kind)); await pause(); }
    if (this.dead) { for (const g of shapes) g.dispose(); return; }
    const built = buildPeople(people, { bodies, year: this.o.year, scene: v.id, field: { uniforms: this.o.light, pars: PARS, main: MAIN, heightAt: (x, z) => this.o.heightAt(p.x + x, p.z + z) } });
    if (!built) return;
    const made: THREE.Mesh[] = [];
    built.mesh.position.set(p.x, 0, p.z);
    built.mesh.updateMatrixWorld(true);
    this.stuff ??= wornMaterial(this.o.light); this.dark ??= shadeMaterial(this.o.light);
    const land = (x: number, z: number): number => this.o.heightAt(p.x + x, p.z + z), feet = (v.things ?? []).flatMap((q) => FEET[q.kind].map((f) => ({ q, f })));
    const rolls = v.rolls ?? [], park = v.park ?? [], stood = park.flatMap((q) => PARK_FEET[q.kind].map((f) => ({ q, f })));
    const under = shades(people.length + feet.length + rolls.length + stood.length, land, this.dark);
    stood.forEach(({ q, f }, k) => { const a = (q.turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); under.put(people.length + feet.length + rolls.length + k, q.at[0] + f[0] * c + f[1] * s, q.at[1] - f[0] * s + f[1] * c, f[2], f[3], a); });
    feet.forEach(({ q, f }, k) => { const a = (q.turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); under.put(people.length + k, q.at[0] + f[0] * c + f[1] * s, q.at[1] - f[0] * s + f[1] * c, f[2], f[3], a); });
    built.mesh.add(under.mesh);
    for (const [k, q] of (v.things ?? []).entries()) {
      const m = new THREE.Mesh(shapes[k]!, this.stuff), x = p.x + q.at[0], z = p.z + q.at[1];
      /* it stands on the slope as it is: the height of the land before and behind it gives its tilt */
      const a = (q.turn * Math.PI) / 180, fx = -Math.sin(a), fz = -Math.cos(a), front = this.o.heightAt(x + fx, z + fz), back = this.o.heightAt(x - fx, z - fz);
      m.rotation.set(Math.atan2(front - back, 2), a, 0, 'YXZ'); m.position.set(q.at[0], this.o.heightAt(x, z), q.at[1]);
      m.name = q.kind; m.layers.enable(CASTS); built.mesh.add(m); made.push(m);
    }
    /* F-44: the rest of the company, standing still: one thing for all of it (each shape made once, set in its place on the slope) */
    if (park.length) {
      const shapes = new Map<string, THREE.BufferGeometry>(), laid: THREE.BufferGeometry[] = [], m4 = new THREE.Matrix4(), yaw = new THREE.Matrix4(), tilt = new THREE.Matrix4();
      for (const q of park) {
        const plain = Math.hypot(q.at[0], q.at[1]) > PARK_FAR, made1 = q.kind === 'gun' || q.kind === 'chest', tone = q.tone ?? (q.kind === 'horse' ? 0x5e3f29 : 0x1e3126), key = `${q.kind}/${plain}/${made1 ? 0 : tone}`;
        let g = shapes.get(key);
        if (!g) { g = q.kind === 'gun' || q.kind === 'chest' ? thing(q.kind, plain) : standing(q.kind, plain, tone); shapes.set(key, g); await pause(); }
        const x = p.x + q.at[0], z = p.z + q.at[1], a = (q.turn * Math.PI) / 180, fx = -Math.sin(a), fz = -Math.cos(a);
        /* a gun and a horse stand on the slope as it is, a man upright */
        const pitch = q.kind === 'man' ? 0 : Math.atan2(this.o.heightAt(x + fx, z + fz) - this.o.heightAt(x - fx, z - fz), 2);
        laid.push(g.clone().applyMatrix4(m4.makeTranslation(q.at[0], this.o.heightAt(x, z), q.at[1]).multiply(yaw.makeRotationY(a)).multiply(tilt.makeRotationX(pitch))));
      }
      for (const g of shapes.values()) g.dispose();
      const all = mergeGeometries(laid); for (const g of laid) g.dispose();
      if (this.dead) { all?.dispose(); return; }
      if (all) { const m = new THREE.Mesh(all, this.stuff); m.name = 'park'; m.layers.enable(CASTS); built.mesh.add(m); made.push(m); }
    }
    /* F-44: the ground of it: the sward told blade by blade about the scene, earth worn bare where they stand, the ruts of their wheels with the marks
       of hoofs between them, tufts of grass left standing */
    const gr = v.ground;
    if (gr) {
      this.soil ??= soilMaterial(this.o.light, false); this.blades ??= soilMaterial(this.o.light, true);
      const reach = gr.sward ?? 0, rnd = (i: number, k: number): number => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
      if (reach > 0) {
        const n = Math.ceil(reach), pos: number[] = [], uv: number[] = [], idx: number[] = [];
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * reach, z = (j / n * 2 - 1) * reach; pos.push(x, land(x, z) + 0.02, z); uv.push(i / n, j / n); if (i < n && j < n) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
        const m = new THREE.Mesh(g, this.blades); m.name = 'sward'; m.frustumCulled = false; m.renderOrder = -4; built.mesh.add(m); made.push(m);
      }
      const pieces: [number, number, number, number, number][] = (gr.trodden ?? []).map(([x, z, rx, rz, t]) => [x, z, rx, rz, (t * Math.PI) / 180]);
      (gr.ruts ?? []).forEach(([a, b], r) => {
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len, turn = Math.atan2(dx, dz), n = Math.ceil(len / 1.7);
        /* two tracks an axle apart, in overlapping lengths; and hoofs between them, where the team went */
        for (const side of [-1, 1]) for (let k = 0; k < n; k++) { const t = (k + 0.5) / n * len; pieces.push([a[0] + ux * t - uz * side * 0.74, a[1] + uz * t + ux * side * 0.74, 0.085 + 0.03 * rnd(r * 97 + k, side + 3), 1.25, turn]); }
        for (let k = 0; k < len / 0.45; k++) { const t = rnd(r * 131 + k, 1) * len, off = (rnd(r * 131 + k, 2) - 0.5) * 0.9; pieces.push([a[0] + ux * t - uz * off, a[1] + uz * t + ux * off, 0.07, 0.08, turn]); }
      });
      if (pieces.length) { const earth = shades(pieces.length, land, this.soil); pieces.forEach((q, k) => earth.put(k, ...q)); earth.done(); earth.mesh.name = 'soil'; earth.mesh.renderOrder = -3; built.mesh.add(earth.mesh); made.push(earth.mesh); }
      if (gr.tufts && reach > 0) {
        this.grassy ??= tuftMaterial(this.o.light);
        const pos: number[] = [], col: number[] = [], tip: number[] = [], c = new THREE.Color();
        const bare = (x: number, z: number): boolean => pieces.some(([tx, tz, rx, rz, a]) => { const dx = x - tx, dz = z - tz, u = dx * Math.cos(a) - dz * Math.sin(a), w = dx * Math.sin(a) + dz * Math.cos(a); return (u / (rx + 0.15)) ** 2 + (w / (rz + 0.15)) ** 2 < 0.85; });
        /* grass grows in patches: where the sward is thick the clumps stand close, where it is thin there are few (the same soft unevenness the sward's
           paint has, by the same kind of number) */
        const lump = (x: number, z: number): number => { const f = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); }, ix = Math.floor(x / 2.3), iz = Math.floor(z / 2.3), fx = x / 2.3 - ix, fz = z / 2.3 - iz, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz); return (f(ix, iz) * (1 - sx) + f(ix + 1, iz) * sx) * (1 - sz) + (f(ix, iz + 1) * (1 - sx) + f(ix + 1, iz + 1) * sx) * sz; };
        for (let i = 0; i < gr.tufts; i++) {
          const far = reach * 0.97 * Math.pow(rnd(i, 1), 0.62), a = rnd(i, 2) * 6.2832, x = Math.cos(a) * far, z = Math.sin(a) * far;
          if (rnd(i, 5) > 0.25 + 0.95 * lump(x, z) || bare(x, z)) continue;
          /* a clump: a dozen blades from one root, the outer ones lower and leaning out, the inner ones taller and nearly upright; now and then a
             stalk gone to seed stands over it; farther from the scene's middle the clumps are plainer */
          const y = land(x, z), tall = 0.07 + 0.15 * rnd(i, 3) * rnd(i, 6), n = far > reach * 0.6 ? 5 : 8 + Math.floor(6 * rnd(i, 4)), dry = rnd(i, 7), wide = 0.03 + 0.05 * rnd(i, 8);
          for (let b = 0; b < n + (rnd(i, 9) < 0.14 ? 1 : 0); b++) {
            const seed = b === n, d = rnd(i, 10 + b) * 6.2832, out = seed ? 0.1 : Math.sqrt(rnd(i, 60 + b)), ox = Math.cos(d), oz = Math.sin(d);
            const h = seed ? tall * 2.1 + 0.1 : tall * (1.15 - 0.6 * out) * (0.75 + 0.5 * rnd(i, 30 + b)), lean = seed ? 0.03 : h * (0.12 + 0.75 * out), wd = seed ? 0.0025 : 0.0035 + 0.0035 * rnd(i, 40 + b);
            const sx = x + ox * wide * out, sz = z + oz * wide * out;
            c.setHex(seed || rnd(i, 50 + b) < 0.18 + 0.4 * dry ? 0xb09a5e : rnd(i, 51 + b) < 0.5 ? 0x66803a : 0x7a8a42).convertLinearToSRGB();
            const v = 0.82 + 0.36 * rnd(i, 70 + b);
            pos.push(sx - oz * wd, y - 0.01, sz + ox * wd, sx + oz * wd, y - 0.01, sz - ox * wd, sx + ox * lean, y + h, sz + oz * lean);
            for (let k = 0; k < 3; k++) { col.push(c.r * v, c.g * v, c.b * v); tip.push(k === 2 ? 1 : 0); }
          }
        }
        if (pos.length) {
          const g = new THREE.BufferGeometry();
          for (const [name, list, size] of [['position', pos, 3], ['color', col, 3], ['aTip', tip, 1]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
          const m = new THREE.Mesh(g, this.grassy); m.name = 'tufts'; m.frustumCulled = false; built.mesh.add(m); made.push(m);
        }
      }
    }
    /* F-44: a ball of cast iron that rolls in over the ground: dark, with the rust and the scorch of it in patches, so that one sees it turn */
    const balls = rolls.map((q) => {
      const whole = new THREE.IcosahedronGeometry(q.r, 3), g = whole.index ? whole.toNonIndexed() : whole, n = g.getAttribute('position').count, col = new Float32Array(n * 3), c = new THREE.Color();
      for (let i = 0; i < n; i += 3) { const k = (Math.sin(i * 12.9898) * 43758.5453) % 1, dark = Math.abs(k) < 0.3; c.setHex(dark ? 0x2a2420 : 0x17181a).convertLinearToSRGB(); for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (i + j) * 3); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(IRON), 1)); g.deleteAttribute('uv');
      const m = new THREE.Mesh(g, this.stuff!); m.name = 'ball'; m.visible = false; m.layers.enable(CASTS); built.mesh.add(m); made.push(m);
      const [a, b] = q.path, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, axis = new THREE.Vector3((b[1] - a[1]) / len, 0, -(b[0] - a[0]) / len);
      return { q, m, axis };
    });
    const roll = (t: number): void => {
      balls.forEach(({ q, m, axis }, k) => {
        const at = rollAt(q, t), n = people.length + feet.length + k;
        m.visible = !!at;
        if (!at) { under.put(n, 0, 0, 0, 0); return; }
        m.position.set(at.x, land(at.x, at.z) + q.r - at.sunk * (2 * q.r + 0.01), at.z); m.quaternion.setFromAxisAngle(axis, at.far / q.r);
        under.put(n, at.x, at.z, q.r * 1.5 * (1 - at.sunk), q.r * 1.5 * (1 - at.sunk));
      });
    };
    /* the one who is carried: the same body laid on its back between the bearers, the litter under it */
    const load = v.borne, bed = load ? [true, false].map((k) => new THREE.Mesh(litter(k), this.stuff!)) : [], raft = new THREE.Group(), lying = load ? buildPeople([load.who], { ...(other ? { bodies: other } : {}), year: this.o.year, scene: v.id, field: { uniforms: this.o.light, pars: PARS, main: MAIN, heightAt: () => 0 } }) : null;
    const pair = load ? load.by.map((id) => people.find((f) => f.id === id)!) : [];
    if (load && lying) {
      /* laid along the litter: the head to the bearer behind, a man's length centred on it */
      lying.mesh.rotation.x = Math.PI / 2; lying.mesh.position.set(0, -0.02, -0.88); lying.update(3, load.who.space, new Set());
      raft.add(lying.mesh, ...bed); built.mesh.add(raft); for (const m of bed) { made.push(m); m.frustumCulled = false; }
    }
    const carry = (t: number): void => {
      if (!load || !lying) return;
      const a = placeAt(pair[0]!, t), b = placeAt(pair[1]!, t), d = beatAt(pair[0]!, t), n = d ? d.does : -1; if (n >= 0) raft.userData.on = load.when.includes(n);
      const on = raft.userData.on !== false, ya = land(a.x, a.z), yb = land(b.x, b.z); lying.mesh.visible = bed[0]!.visible = on; bed[1]!.visible = !on;
      raft.position.set((a.x + b.x) / 2, (ya + yb) / 2 + 0.75, (a.z + b.z) / 2); raft.rotation.set(-Math.atan2(yb - ya, Math.hypot(a.x - b.x, a.z - b.z)), Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ');
      if (on) lying.update(t, load.who.space, none);
    };
    const none = new Set<string>();
    built.update(0, people[0]!.space, none); carry(0); roll(0);
    try { await Promise.race([this.o.warm(built.mesh), new Promise((r) => setTimeout(r, 5000))]); } catch { /* made at the first frame instead */ }
    if (this.dead) { built.dispose(); lying?.dispose(); for (const m of made) m.geometry.dispose(); return; }
    built.mesh.visible = false; this.group.add(built.mesh);
    /* (F-44: a set that was put away while it was being made is not kept) */
    if (this.own?.v !== v && !this.list?.includes(v)) { built.dispose(); under.mesh.geometry.dispose(); lying?.dispose(); for (const m of made) m.geometry.dispose(); return; }
    this.stands.set(v.id, { v, x: p.x, z: p.z, mesh: built.mesh, people, spots: (v.park ?? []).flatMap((q) => q.kind === 'horse' || q.kind === 'man' ? [{ x: p.x + q.at[0], z: p.z + q.at[1], kind: q.kind }] : []), update: (t) => { built.update(t, people[0]!.space, none); people.forEach((f, k) => { const q = placeAt(f, t); under.put(k, q.x, q.z, f.pose === 'sit' ? 0.66 : 0.5, f.pose === 'sit' ? 0.66 : 0.5); }); roll(t); under.done(); carry(t); }, dispose: () => { built.dispose(); under.mesh.geometry.dispose(); lying?.dispose(); for (const m of made) m.geometry.dispose(); },
      now: (t) => people.flatMap((f) => { const b = f.part ? beatAt(f, t) : null, d = b && b.since > 0.4 && b.left > 0.4 ? f.does![b.does] : undefined, q = placeAt(f, t); return d ? [{ f, d, x: p.x + q.x, z: p.z + q.z }] : []; }) });
  }
  dispose(): void { this.dead = true; for (const s of this.stands.values()) { this.group.remove(s.mesh); s.dispose(); } this.stands.clear(); this.stuff?.dispose(); this.dark?.dispose(); this.soil?.dispose(); this.grassy?.dispose(); this.blades?.dispose(); }
}
