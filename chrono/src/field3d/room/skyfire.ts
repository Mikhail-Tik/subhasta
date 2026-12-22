/* field3d/room/skyfire.ts — a city burning on the horizon (`blaze` items of a skyline: Moscow from the Petrovsky palace). Over each
   quarter on fire the smoke rises as a bent plume — steep above the flames, then carried off by the wind, wider, paler and thinner —
   rolling as it goes, lit red from below, by the sky from above and by the sun through its edges when the sun stands behind it. Under
   it tongues of flame lick up and their glow breathes.
   All of it is a function of the scene's second (the fabric's uTime): two draws, whatever the number of fires. The size, the height
   and the wind of each fire are the scene's data; the plume's bend and the pace of the flames are ours. */
import * as THREE from 'three';
import type { Fabric, SkylineItem } from '../../types/sandbox';

export type Fire = Extract<SkylineItem, { type: 'blaze' }>;
/** a fire where the skyline shows it: near enough to draw, its angle on the horizon the true one */
export interface Stand { fire: Fire; x: number; y: number; z: number; scale: number; haze: number }

const D2R = Math.PI / 180;
/** puffs of a plume; tongues of flame of a quarter, and one glow */
const PUFFS = 16, TONGUES = 4;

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

const NOISE = /* glsl */ `
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p) { return .54 * n2(p) + .29 * n2(p * 2.1 + 7.3) + .17 * n2(p * 4.3 + 19.1); }`;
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
varying vec2 vAt; varying float vK; varying float vSeed; varying float vHaze; varying float vA; varying vec3 vDir;
void main() {
  float size = aFire.x, high = aFire.y;
  /* a puff lives as long as the air takes to lift it: some nine metres a second */
  float life = high / 9., k = fract(aOwn.y + uTime / life);
  float up = (1. - exp(-2.1 * k)) / (1. - exp(-2.1)), rad = size * (.42 + 1.35 * k) * (.8 + .4 * aOwn.x);
  float gone = high * aFire.z * (.75 * k + .75 * k * k);
  float a = aOwn.x * 40., wob = size * .22 * (1. + k);
  vec3 at = vec3(aOwn.z * gone + wob * sin(a + k * 5.), size * .16 + (high - size * .16) * up, aOwn.w * gone + wob * cos(a * 1.7 + k * 4.));
  vAt = position.xy; vK = k; vSeed = aOwn.x; vHaze = aFire.w;
  vA = smoothstep(0., .04, k) * (1. - smoothstep(.55, 1., k)) * mix(1., .72, k);
  gl_Position = card(at, 2. * rad, 1.75 * rad);
  vDir = aStand.xyz + at * aStand.w - cameraPosition;
}`;
const SMOKE_FS = `${NOISE}
uniform float uTime; uniform vec3 uHaze, uSkyTop, uSun, uSunColor;
varying vec2 vAt; varying float vK; varying float vSeed; varying float vHaze; varying float vA; varying vec3 vDir;
void main() {
  vec2 c = vAt * 2.;
  float r = length(c);
  if (r > 1.) discard;
  /* the puff rolls: its billows turn slowly and boil upward */
  float a = (vSeed - .5) * (1.2 + .05 * uTime) + vSeed * 6.283, cs = cos(a), sn = sin(a);
  vec2 p = mat2(cs, sn, -sn, cs) * c * 1.7 + vSeed * 57. + vec2(0., -.07 * uTime);
  vec2 lift = mat2(cs, sn, -sn, cs) * vec2(0., .3);
  float n = fbm(p), relief = clamp(.5 + 1.5 * (n - fbm(p + lift)) + .3 * c.y, 0., 1.);
  float body = smoothstep(1., .42, r + (n - .5) * 1.0);
  /* soot low down, ashen above; the sky lights the crowns of the billows, the fire the underside */
  vec3 soot = mix(vec3(.05, .036, .028), vec3(.27, .235, .205), smoothstep(0., .85, vK));
  vec3 col = soot * (uSkyTop * 1.1 + uHaze * .9) * (.35 + 1.05 * relief);
  float toSun = max(0., dot(normalize(vDir), uSun));
  col += uSunColor * soot * (.25 + .75 * relief) * (.12 + .5 * pow(toSun, 5.) * (1. - body * .7));
  col += vec3(1., .3, .07) * exp(-vK * 11.) * (.45 + .55 * (1. - relief)) * (.8 + .2 * sin(uTime * 2.3 + vSeed * 30.)) * .85;
  gl_FragColor = vec4(mix(col, uHaze, vHaze * .42), vA * body);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const FLAME_VS = `${PLACE}
varying vec2 vAt; varying float vSeed; varying float vHaze; varying float vGlow;
void main() {
  float size = aFire.x; vGlow = aOwn.y < -1.5 ? 1. : 0.;
  vAt = position.xy + vec2(0., .5); vSeed = aOwn.x; vHaze = aFire.w;
  float w = vGlow > .5 ? size * 2.6 : size * (.34 + .3 * aOwn.x), h = vGlow > .5 ? size * 1.5 : size * (.4 + .34 * fract(aOwn.x * 7.3));
  /* the tongues stand across the quarter, the glow over all of it, both rooted a little below the roofs */
  vec3 at = vGlow > .5 ? vec3(0., size * .16, 0.) : vec3(aOwn.z * size * .42, h * .5 - size * .03, aOwn.w * size * .42);
  gl_Position = card(at, w, h);
}`;
const FLAME_FS = `${NOISE}
uniform float uTime; uniform vec3 uHaze; varying vec2 vAt; varying float vSeed; varying float vHaze; varying float vGlow;
void main() {
  float beat = .82 + .18 * n2(vec2(uTime * 1.6, vSeed * 91.)), x = vAt.x * 2., y = vAt.y;
  vec3 col; float a;
  if (vGlow > .5) {
    vec2 q = vec2(x, (y - .39) * 2.4);
    col = vec3(1., .27, .05); a = .42 * exp(-dot(q, q) * 3.2) * beat * (1. - smoothstep(.7, 1., max(abs(x), abs(y * 2. - 1.))));
  } else {
    /* the tongue: torn by a noise that runs up it, narrowing to its tip */
    float n = fbm(vec2(x * 1.6 + vSeed * 31., y * 2.2 - uTime * .55 + vSeed * 17.));
    float edge = (1. - y) * (.5 + .75 * n) - abs(x + (n - .5) * .7 * y) * (.75 + .5 * y) - .12 * y;
    a = smoothstep(0., .3, edge) * smoothstep(0., .06, y) * .92;
    col = mix(vec3(.95, .13, .015), vec3(1.25, .52, .1), smoothstep(.15, .7, edge)) * 1.25 * beat;
  }
  /* laid over what is behind it, not added to it: by day a flame against a bright sky stays a flame */
  gl_FragColor = vec4(mix(col, uHaze, vHaze * .25), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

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
    const w = s.fire.wind * D2R, seed = s.fire.seed;
    for (let i = 0; i < PUFFS; i++) add(rows.smoke, s, [of(seed * 31 + i), (i + 0.6 * of(seed * 57 + i)) / PUFFS, Math.sin(w), -Math.cos(w)]);
    add(rows.flame, s, [of(seed), -2, 0, 0]);
    for (let i = 0; i < TONGUES; i++) { const a = of(seed * 13 + i) * 2 * Math.PI, r = Math.sqrt(of(seed * 17 + i)); add(rows.flame, s, [of(seed * 19 + i), 0, r * Math.cos(a), r * Math.sin(a)]); }
  }
  const sun = { uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color(0) } };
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
  draw('Пламя пожара', rows.flame, -2, new THREE.ShaderMaterial({ ...common, uniforms: { uTime: shared.uTime, uHaze: shared.uHaze }, vertexShader: FLAME_VS, fragmentShader: FLAME_FS }));
  /* the scene's sun, read where the smoke is drawn */
  let light: THREE.DirectionalLight | null = null;
  smoke.onBeforeRender = (_r, scene) => {
    if (!light) scene.traverse((o) => { if (!light && (o as THREE.DirectionalLight).isDirectionalLight) light = o as THREE.DirectionalLight; });
    if (!light) return;
    sun.uSun.value.copy(light.position).sub(light.target.position).normalize();
    sun.uSunColor.value.copy(light.color).multiplyScalar(light.intensity);
    (smoke.material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
  };
  return { group, dispose() { group.removeFromParent(); own.forEach((o) => o.dispose()); } };
}
