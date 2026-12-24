/* field3d/room/skyfire.ts — a city burning on the horizon (`blaze` items of a skyline: Moscow from the Petrovsky palace). Over each
   quarter on fire the smoke rises as a bent plume — steep above the flames, then carried off by the wind, wider, paler and thinner —
   rolling as it goes, lit red from below, by the sky from above and by the sun through its edges when the sun stands behind it. Under
   it tongues of flame lick up and their glow breathes. After dark the fire lights the country: the sky over it and the bellies of the
   clouds (atmosphere.ts, `burn`), the ground and the men on it, from its side of the horizon.
   All of it is a function of the scene's second (the fabric's uTime): two draws, whatever the number of fires. The size, the height
   and the wind of each fire are the scene's data; the plume's bend and the pace of the flames are ours. */
import * as THREE from 'three';
import type { Fabric, SkylineItem } from '../../types/sandbox';
import { PUFF_GLSL, puffTile } from '../shared/puffs';
import { burn } from './atmosphere';

export type Fire = Extract<SkylineItem, { type: 'blaze' }>;
/** a fire where the skyline shows it: near enough to draw, its angle on the horizon the true one */
export interface Stand { fire: Fire; x: number; y: number; z: number; scale: number; haze: number }

const D2R = Math.PI / 180;
const smooth = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** puffs of a plume; tongues of flame of a quarter, and one glow */
const PUFFS = 26, TONGUES = 7;
/** B-59: the share of the night's glare that a burning city casts on its sky in daylight */
const DAY_GLARE = 0.75;
/** the same for a camp's fire or a single house, some thirty metres across at most: there are hundreds of them */
const FEW = { puffs: 9, tongues: 3 };

/** The fires taken out of the features of a fabric, and the features left without them (the same list when there are none). */
export function takeFires(features: Fabric['features']): { features: Fabric['features']; stands: Stand[] } {
  const stands: Stand[] = [];
  if (!features?.some((f) => f.kind === 'skyline' && f.items.some((it) => it.type === 'blaze'))) return { features, stands };
  const left = features.map((f) => {
    if (f.kind !== 'skyline') return f;
    /* the skyline's own order in depth: true up to `near`, then a twentieth or so of every further metre (russian.ts, baroque.ts) */
    const proxy = f.proxy ?? 700, vis = f.visibility ?? 4500, near = Math.min(300, proxy), reach = (proxy * 1.2 - near) / 30000;
    for (const it of f.items) {
      if (it.type !== 'blaze') continue;
      const b = it.bearing * D2R, d = it.distance <= near ? it.distance : near + (it.distance - near) * reach, scale = d / it.distance;
      stands.push({ fire: it, x: Math.sin(b) * d, y: (it.base ?? 0) * scale, z: -Math.cos(b) * d, scale, haze: 1 - Math.exp(-it.distance / vis) });
    }
    return { ...f, items: f.items.filter((it) => it.type !== 'blaze') };
  });
  /* the farthest first, so that a near plume lies over a far one */
  stands.sort((a, b) => Math.hypot(b.x, b.z) - Math.hypot(a.x, a.z));
  return { features: left, stands };
}

const PLACE = /* glsl */ `
attribute vec4 aStand;   // where the fire stands, the scale it is seen at
attribute vec4 aFire;    // the quarter's size, the plume's height, how far the wind leans it, the haze of its distance
attribute vec4 aOwn;     // seed 0..1, its place in the cycle (or across the quarter), the way of the wind
uniform float uTime;
/* the corner of a card that faces the eye and stands upright: w and h metres of the fire's own measure */
vec4 card(vec3 at, float w, float h) {
  vec3 c = aStand.xyz + at * aStand.w, side = normalize(vec3(c.z - cameraPosition.z, 0., cameraPosition.x - c.x));
  return projectionMatrix * viewMatrix * vec4(c - side * position.x * w * aStand.w + vec3(0., position.y * h * aStand.w, 0.), 1.);
}`;

const SMOKE_VS = `${PLACE}
uniform vec3 uSun; varying vec2 vAt; varying float vK; varying float vSeed; varying float vHaze; varying float vA; varying vec3 vSunV;
void main() {
  float size = aFire.x, high = aFire.y;
  /* a puff lives as long as the air takes to lift it: some nine metres a second */
  float life = high / 9., k = fract(aOwn.y + uTime / life);
  float up = (1. - exp(-1.2 * k)) / .6988, rad = size * (.62 + 1.6 * k) * (.8 + .4 * aOwn.x);
  float gone = high * aFire.z * (.75 * k + .75 * k * k);
  float a = aOwn.x * 40., wob = size * .22 * (1. + k);
  vec3 at = vec3(aOwn.z * gone + wob * sin(a + k * 5.), size * .16 + (high - size * .16) * up, aOwn.w * gone + wob * cos(a * 1.7 + k * 4.));
  vAt = position.xy; vK = k; vSeed = aOwn.x; vHaze = aFire.w;
  vA = smoothstep(0., .04, k) * (1. - smoothstep(.3, 1., k)) * mix(1., .7, k);
  gl_Position = card(at, 2. * rad, 1.75 * rad);
  vSunV = normalize((viewMatrix * vec4(uSun, 0.)).xyz);
}`;
const SMOKE_FS = /* glsl */ `
${PUFF_GLSL}
uniform float uTime, uDark; uniform vec3 uHaze, uSkyTop, uSunColor;
varying vec2 vAt; varying float vK; varying float vSeed; varying float vHaze; varying float vA; varying vec3 vSunV;
void main() {
  /* the puff rolls: its billows turn slowly and boil upward */
  vec4 b = puffBody(vAt * 2., vSeed, vK * .55, .05 * uTime * (vSeed - .5), .22 * uTime);
  float a = b.w * vA;
  if (a < .004) discard;
  /* soot low down, ashen above; the fire lights the bellies of the billows — by day over the flames, by night far up the column */
  vec3 soot = mix(vec3(.075, .058, .046), vec3(.34, .305, .27), smoothstep(0., .8, vK));
  vec3 col = puffLight(soot, b, vSunV, uSunColor * .55, uSkyTop * .9 + uHaze * .7, uHaze * .55);
  float belly = clamp(.55 - .8 * b.y, 0., 1.), beat = .85 + .15 * sin(uTime * 2.3 + vSeed * 30.);
  col += vec3(1., .3, .07) * (exp(-vK * 12.) * .8 + uDark * exp(-vK * 3.) * .4) * (.2 + .8 * belly) * beat;
  gl_FragColor = vec4(mix(col, uHaze, vHaze * .42), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const FLAME_VS = `${PLACE}
varying vec2 vAt; varying float vSeed; varying float vHaze; varying float vGlow;
void main() {
  float size = aFire.x; vGlow = aOwn.y < -1.5 ? 1. : 0.;
  vAt = position.xy + vec2(0., .5); vSeed = aOwn.x; vHaze = aFire.w;
  float w = vGlow > .5 ? size * 2.6 : size * (.5 + .4 * aOwn.x), h = vGlow > .5 ? size * 1.5 : size * (.4 + .34 * fract(aOwn.x * 7.3));
  /* the tongues stand across the quarter, the glow over all of it, both rooted a little below the roofs */
  vec3 at = vGlow > .5 ? vec3(0., size * .16, 0.) : vec3(aOwn.z * size * .42, h * .5 - size * .03, aOwn.w * size * .42);
  gl_Position = card(at, w, h);
}`;
const FLAME_FS = /* glsl */ `
${PUFF_GLSL}
uniform float uTime; uniform vec3 uHaze; varying vec2 vAt; varying float vSeed; varying float vHaze; varying float vGlow;
void main() {
  float beat = .84 + .16 * texture2D(uPuffs, vec2(uTime * .037, vSeed * 9.1)).r, x = vAt.x * 2., y = vAt.y;
  vec3 col; float a;
  if (vGlow > .5) {
    vec2 q = vec2(x, (y - .39) * 2.4);
    col = vec3(1., .27, .05); a = .42 * exp(-dot(q, q) * 3.2) * beat * (1. - smoothstep(.7, 1., max(abs(x), abs(y * 2. - 1.))));
  } else {
    vec4 f = flameTongue(vec2(x, y), vSeed, uTime);
    col = f.rgb * beat; a = f.a * .94;
  }
  /* laid over what is behind it, not added to it: by day a flame against a bright sky stays a flame */
  gl_FragColor = vec4(mix(col, uHaze, vHaze * .25), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** The ground in flames of a fire of the skyline, square metres. A bivouac's fire is drawn larger than it was, so that it is seen from
 *  afar (the scene's data says so); it is known by its low flame, and gives the light of a couple of metres of burning wood. */
const flaming = (f: Fire): number => 2 + f.size * f.size * smooth(10, 20, f.height);
/** How a skyline on fire lights the country about it: the bearing of its middle and how wide it spreads (radians), and how strong it
 *  is where the viewer stands: the ground in flames over the square of its distance — near 1 for a city burning on the horizon, not much
 *  less for a small town that burns across the river, a faint blush for the fires of a camp. */
export function glare(stands: readonly Stand[]): { x: number; z: number; spread: number; k: number } {
  let X = 0, Z = 0, light = 0;
  const lit = stands.map(({ fire }) => ({ b: fire.bearing * D2R, w: flaming(fire) / fire.distance ** 2 }));
  for (const { b, w } of lit) { X += w * Math.sin(b); Z -= w * Math.cos(b); light += w; }
  const l = Math.hypot(X, Z) || 1;
  let S = 0;
  for (const { b, w } of lit) { const off = Math.acos(Math.max(-1, Math.min(1, (X * Math.sin(b) - Z * Math.cos(b)) / l))); S += w * off * off; }
  return { x: X / l, z: Z / l, spread: 0.3 + Math.sqrt(S / (light || 1)), k: 1 - Math.exp(-light / 0.009) };
}

export interface Skyfire { group: THREE.Group; dispose(): void }

/** The fires of a skyline, drawn by the fabric's own clock and sky (`shared`). */
export function buildSkyfire(stands: Stand[], shared: { uTime: THREE.IUniform; uHaze: THREE.IUniform; uSkyTop: THREE.IUniform }): Skyfire | null {
  if (!stands.length) return null;
  const rows = { smoke: [[], [], []] as number[][], flame: [[], [], []] as number[][] };
  const add = (to: number[][], s: Stand, own: number[]): void => {
    to[0]!.push(s.x, s.y, s.z, s.scale);
    to[1]!.push(s.fire.size, s.fire.height, Math.tan(s.fire.lean * D2R), s.haze);
    to[2]!.push(...own);
  };
  const of = (n: number): number => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  for (const s of stands) {
    const w = s.fire.wind * D2R, seed = s.fire.seed, small = s.fire.size < 30, puffs = small ? FEW.puffs : PUFFS, tongues = small ? FEW.tongues : TONGUES;
    for (let i = 0; i < puffs; i++) add(rows.smoke, s, [of(seed * 31 + i), (i + 0.6 * of(seed * 57 + i)) / puffs, Math.sin(w), -Math.cos(w)]);
    add(rows.flame, s, [of(seed), -2, 0, 0]);
    for (let i = 0; i < tongues; i++) { const a = of(seed * 13 + i) * 2 * Math.PI, r = Math.sqrt(of(seed * 17 + i)); add(rows.flame, s, [of(seed * 19 + i), 0, r * Math.cos(a), r * Math.sin(a)]); }
  }
  const sun = { uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color(0) }, uDark: { value: 0 }, uPuffs: { value: puffTile() } };
  const group = new THREE.Group(), own: { dispose(): void }[] = [];
  const draw = (name: string, data: number[][], order: number, material: THREE.ShaderMaterial): THREE.Mesh => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    ['aStand', 'aFire', 'aOwn'].forEach((n, i) => g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(data[i]!), 4)));
    g.instanceCount = data[0]!.length / 4;
    const mesh = new THREE.Mesh(g, material);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    own.push(g, material);
    group.add(mesh);
    return mesh;
  };
  const common = { transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false } as const;
  const smoke = draw('Дым пожара', rows.smoke, -3, new THREE.ShaderMaterial({ ...common, uniforms: { ...shared, ...sun }, vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS }));
  draw('Пламя пожара', rows.flame, -2, new THREE.ShaderMaterial({ ...common, uniforms: { uTime: shared.uTime, uHaze: shared.uHaze, uPuffs: sun.uPuffs }, vertexShader: FLAME_VS, fragmentShader: FLAME_FS }));
  /* the light of the fire on the land: low, from its side */
  const g = glare(stands), glow = new THREE.DirectionalLight(0xff7a34, 0);
  glow.position.set(g.x * 100, 16, g.z * 100);
  group.add(glow, glow.target);
  /* the scene's sun, read where the smoke is drawn */
  let light: THREE.DirectionalLight | null = null;
  smoke.onBeforeRender = (_r, scene) => {
    if (!light) scene.traverse((o) => { if (!light && o !== glow && (o as THREE.DirectionalLight).isDirectionalLight) light = o as THREE.DirectionalLight; });
    if (!light) return;
    sun.uSun.value.copy(light.position).sub(light.target.position).normalize();
    sun.uSunColor.value.copy(light.color).multiplyScalar(light.intensity);
    const dark = 1 - smooth(-0.1, 0.12, sun.uSun.value.y), t = Number(shared.uTime.value);
    /* B-59: by day too the fire lights the bellies of its smoke some way up the column (Ségur, t. II, p. 55: «le colorait fortement») */
    sun.uDark.value = Math.max(dark, DAY_GLARE * 0.6);
    /* a city's fire does not flicker as a candle does: it breathes */
    const breath = 0.9 + 0.06 * Math.sin(t * 0.9) + 0.04 * Math.sin(t * 2.3 + 1.1);
    glow.intensity = 1.1 * g.k * dark * breath;
    /* B-59: a city's fire colours its sky by day too, under its own smoke — «une vaste trombe de feu qui s'élevait en tourbillonnant
       jusqu'au ciel, et le colorait fortement» (Ségur, t. II, p. 55: the morning of 17 September); weaker than at night, and the
       land is not lit by it while the sun is up */
    burn.value.set(g.x, g.z, g.spread, g.k * Math.max(dark, DAY_GLARE) * breath);
    (smoke.material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
  };
  return { group, dispose() { burn.value.w = 0; glow.dispose(); puffTile().dispose(); group.removeFromParent(); own.forEach((o) => o.dispose()); } };
}
