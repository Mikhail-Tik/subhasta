/* field3d/room/smoke.ts — the smoke of a 1:1 scene: what rises from its chimneys and hearths, and its open fires with their tongues,
   smoke and the light they throw on the ground about them. The puffs and the flames are those of every fire of the globe
   (shared/puffs.ts); the wind is the scene's own (wind.ts), the same that moves its trees. One draw for the smoke and the flames of
   all the mouths, one more for the light on the ground where fires burn in the open. A function of the scene's clock. */

import * as THREE from 'three';
import type { Scatter } from '../../types/sandbox';
import type { OutdoorLight } from './nature';
import { PUFF_GLSL, puffTile } from '../shared/puffs';
import { GUST_GLSL, wh } from './wind';

export interface BuiltSmoke {
  points: THREE.Mesh;
  light(l: OutdoorLight): void;
  update(t: number): void;
  dispose(): void;
}

/** Smoke from each mouth ([x, y, z]): puffs that rise, widen, lean down the wind and fray, each on its own cycle; bluish grey by day,
 *  warm from the fire below at night. */
export function buildSmoke(mouths: [number, number, number][], wind: [number, number] = [1, 0], perMouth = 22): BuiltSmoke | null {
  if (!mouths.length) return null;
  const n = mouths.length * perMouth, mouth = new Float32Array(n * 3), own = new Float32Array(n * 2);
  mouths.forEach((m, j) => {
    for (let i = 0; i < perMouth; i++) { const k = j * perMouth + i; mouth.set(m, k * 3); own.set([wh(j * 3.1 + 1, i * 1.7 + 2), (i + 0.6 * wh(i, j + 9)) / perMouth], k * 2); }
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aMouth', new THREE.InstancedBufferAttribute(mouth, 3));
  g.setAttribute('aOwn', new THREE.InstancedBufferAttribute(own, 2));
  g.instanceCount = n;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uT: { value: 0 }, uWind: { value: new THREE.Vector2(...wind) }, uDay: { value: 1 }, uSunK: { value: 1 }, uSun: { value: new THREE.Vector3(0, 1, 0) },
    uTop: { value: new THREE.Color(0x4f7fb8) }, uHorizon: { value: new THREE.Color(0xc9d2d8) },
  }]) as Record<string, THREE.IUniform>;
  uniforms.uPuffs = { value: puffTile() };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uT, uDay; uniform vec2 uWind; uniform vec3 uSun; attribute vec3 aMouth; attribute vec2 aOwn;
      varying vec2 vQ; varying float vA, vK, vSeed, vWarm; varying vec3 vSunV;
      #include <fog_pars_vertex>
      ${GUST_GLSL}
      void main(){
        /* a puff lives 9..14 s from the mouth; its age k runs 0..1 and starts over */
        float seed = aOwn.x, life = 9. + 5. * seed, k = fract(aOwn.y + uT / life), born = uT - k * life;
        vec3 p = aMouth;
        /* the draught lifts it, the wind bends it over: what the wind was when it left the mouth stays in its path */
        p.y += .15 + 10.5 * (1. - exp(-1.7 * k)) / .817 * (.85 + .3 * seed);
        p.xz += uWind * (1.6 * k + 9.5 * k * k) * gust(born);
        float turn = seed * 40. + uT * .3;
        p.xz += vec2(sin(turn + k * 5.), cos(turn * 1.3 + k * 4.)) * (.05 + .95 * k);
        float size = (.34 + 2.4 * pow(k, .85)) * (.8 + .4 * seed);
        vec4 mvPosition = viewMatrix * vec4(p, 1.);
        vA = smoothstep(0., .015, k) * (1. + .7 * exp(-k * 14.)) * (1. - smoothstep(.35, 1., k)) * smoothstep(1., 4., -mvPosition.z);
        /* after dark only what the fire lights is seen of it; higher up it is a breath over the stars */
        vA *= mix(.2 + .8 * exp(-k * 7.), 1., uDay);
        mvPosition.xy += position.xy * size;
        gl_Position = projectionMatrix * mvPosition;
        vQ = position.xy; vK = k; vSeed = seed;
        /* a fire on the ground lights its own smoke; a chimney's comes out of the dark with a breath of it */
        vWarm = aMouth.y < 2.5 ? .26 : .05;
        vSunV = normalize((viewMatrix * vec4(uSun, 0.)).xyz);
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      ${PUFF_GLSL}
      uniform float uT, uDay, uSunK; uniform vec3 uTop, uHorizon, uSun; varying vec2 vQ; varying float vA, vK, vSeed, vWarm; varying vec3 vSunV;
      #include <fog_pars_fragment>
      void main(){
        vec4 b = puffBody(vQ, vSeed, vK * .8, uT * .12 * (vSeed - .5), uT * .5);
        float a = b.w * vA * .5;
        if (a < .004) discard;
        /* wood smoke: bluish against the dark, whiter where the sun is in it; at night dark, warm near the fire it rises from */
        vec3 sky = mix(uHorizon, uTop, .35), sun = mix(vec3(1., .62, .34), vec3(1., .95, .87), smoothstep(0., .35, uSun.y)) * uSunK * smoothstep(-.03, .06, uSun.y);
        vec3 col = puffLight(mix(vec3(.6, .64, .71), vec3(.74, .76, .79), vK), b, vSunV, sun * .85, sky * mix(1.5, .8, uDay), sky * mix(1.15, .42, uDay));
        col += vec3(1., .42, .13) * (1. - uDay) * exp(-vK * 6.) * vWarm;
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const points = new THREE.Mesh(g, material);
  points.name = 'Дым';
  points.frustumCulled = false;
  points.renderOrder = 6;
  return {
    points,
    light(l) {
      uniforms.uDay!.value = l.day; uniforms.uSunK!.value = l.sunK;
      (uniforms.uSun!.value as THREE.Vector3).copy(l.sun); (uniforms.uTop!.value as THREE.Color).copy(l.top); (uniforms.uHorizon!.value as THREE.Color).copy(l.horizon);
    },
    update(t) { uniforms.uT!.value = t; },
    dispose() { points.removeFromParent(); g.dispose(); material.dispose(); puffTile().dispose(); },
  };
}

/* ———— the fires that burn in the open: bivouac fires among the streets' things ———— */

export interface OpenFires {
  group: THREE.Group;
  draws: number;
  light(l: OutdoorLight): void;
  update(t: number): void;
  dispose(): void;
}
/** tongues of a bivouac fire; how far its light reaches on the ground, metres; how many of the nearest fires light men and walls too */
const TONGUES = 6, REACH = 9, LAMPS = 2;
/** A house on fire is laid out as three or more fires within a few paces of one another: the middle of each. */
export function housesAfire(fires: readonly { x: number; z: number; k: number }[]): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [], left = new Set(fires.filter((f) => f.k > 1.2 && f.k < 3));
  for (const f of left) {
    const own = [...left].filter((q) => Math.hypot(q.x - f.x, q.z - f.z) < 5);
    if (own.length < 3) continue;
    out.push({ x: own.reduce((s, q) => s + q.x, 0) / own.length, z: own.reduce((s, q) => s + q.z, 0) / own.length });
    own.forEach((q) => left.delete(q));
  }
  return out;
}
/** The light of the houses on fire where the eye is: the way to them (weighed by nearness) and how strong, by the square of the distance:
 *  one house fifty metres off lights a face as a bivouac fire does at three paces. Never more than a low sun's. */
export function houseLight(houses: readonly { x: number; z: number }[], x: number, z: number): { x: number; z: number; k: number } {
  let X = 0, Z = 0, k = 0;
  for (const h of houses) { const d = Math.max(12, Math.hypot(h.x - x, h.z - z)), w = 1 / (d * d); X += ((h.x - x) / d) * w; Z += ((h.z - z) / d) * w; k += w; }
  const l = Math.hypot(X, Z) || 1;
  return { x: X / l, z: Z / l, k: 1.1 * (1 - Math.exp(-k * 700)) };
}

/** The living flames of a scene's bivouac fires, and their light: a pool on the ground about each (one draw for all), and two lamps
 *  that stand in the fires nearest the eye, so that the men about them are lit from the fire's side. The streets' kit draws only the
 *  logs, the embers and the ring of ash (2.14), so nothing of it is cut away here; the second argument is kept for the caller. */
export function buildOpenFires(clutter: readonly Scatter[], _street: THREE.Object3D | null): OpenFires | null {
  const fires = clutter.filter((c) => c.kind === 'campfire').flatMap((c) => c.at.map((a) => ({ x: a[0], z: a[1], y: a[3] ?? 0, k: c.scale ?? 1 })));
  if (!fires.length) return null;
  const group = new THREE.Group(), uT = { value: 0 }, uNight = { value: 0 };
  group.name = 'Костры';
  const cards = new THREE.InstancedBufferGeometry(), root: number[] = [], own: number[] = [];
  fires.forEach((f, j) => { for (let i = 0; i < TONGUES; i++) { const a = i * 2.4 + j, r = i ? 0.17 * Math.sqrt(wh(i, j + 3)) : 0; root.push(f.x + Math.cos(a) * r * f.k, f.y + 0.06, f.z + Math.sin(a) * r * f.k); own.push(wh(j * 1.9, i * 5.3), (i ? 0.5 + 0.4 * wh(i * 2.2, j) : 1.15) * f.k); } });
  cards.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  cards.setIndex([0, 1, 2, 0, 2, 3]);
  cards.setAttribute('aRoot', new THREE.InstancedBufferAttribute(new Float32Array(root), 3));
  cards.setAttribute('aOwn', new THREE.InstancedBufferAttribute(new Float32Array(own), 2));
  cards.instanceCount = fires.length * TONGUES;
  const flame = new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uT, uNight, uPuffs: { value: puffTile() } }, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uT; attribute vec3 aRoot; attribute vec2 aOwn; varying vec2 vAt; varying float vSeed;
      #include <fog_pars_vertex>
      void main(){
        float h = aOwn.y * (.86 + .14 * sin(uT * 6.1 + aOwn.x * 40.) * sin(uT * 2.7 + aOwn.x * 17.));
        vec3 side = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
        vec3 p = aRoot + side * position.x * h * .5 + vec3(0., position.y * h, 0.);
        vAt = position.xy; vSeed = aOwn.x;
        vec4 mvPosition = viewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      ${PUFF_GLSL}
      uniform float uT, uNight; varying vec2 vAt; varying float vSeed;
      #include <fog_pars_fragment>
      void main(){
        vec4 f = flameTongue(vAt, vSeed, uT * 2.6 + vSeed * 9.);
        if (f.a < .01) discard;
        gl_FragColor = vec4(f.rgb * (1.1 + .5 * uNight), f.a * mix(.8, .96, uNight));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const flames = new THREE.Mesh(cards, flame);
  flames.name = 'Пламя костров'; flames.frustumCulled = false; flames.renderOrder = 5;
  /* the pool: a disc a finger over the ground, added to what lies under it, gone by day; the ash and the charred earth under the fire give little of it back */
  const disc = new THREE.InstancedBufferGeometry(), flat = new THREE.CircleGeometry(REACH, 28).rotateX(-Math.PI / 2);
  disc.setAttribute('position', flat.getAttribute('position')); disc.setIndex(flat.getIndex());
  disc.setAttribute('aRoot', new THREE.InstancedBufferAttribute(new Float32Array(fires.flatMap((f) => [f.x, f.y + 0.05, f.z])), 3));
  disc.instanceCount = fires.length;
  const pool = new THREE.ShaderMaterial({
    uniforms: { uT, uNight }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: /* glsl */ `
      uniform float uT; attribute vec3 aRoot; varying vec2 vAt; varying float vBeat, vFar;
      void main(){ vAt = position.xz / ${REACH.toFixed(1)}; float ph = dot(aRoot.xz, vec2(1.7, 2.3));
        vBeat = .84 + .1 * sin(uT * 9.1 + ph) * sin(uT * 3.7 + ph) + .06 * sin(uT * 21. + ph * 2.);
        vec4 mv = viewMatrix * vec4(position + aRoot, 1.); vFar = 1. - smoothstep(90., 260., -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float uNight; varying vec2 vAt; varying float vBeat, vFar;
      void main(){ float r = length(vAt); if (r > 1.) discard;
        gl_FragColor = vec4(vec3(1., .42, .12) * uNight * vBeat * vFar * .5 * mix(.03, 1., smoothstep(.09, .16, r)) * (1. - r) * (1. - r) / (1. + 9. * r * r), 1.); }`,
  });
  const pools = new THREE.Mesh(disc, pool);
  pools.name = 'Свет костров'; pools.frustumCulled = false; pools.renderOrder = 1;
  const lamps = Array.from({ length: Math.min(LAMPS, fires.filter((f) => f.k < 3).length) }, () => new THREE.PointLight(0xff8a3c, 0, 13, 1.7));
  const houses = housesAfire(fires), glow = houses.length ? new THREE.DirectionalLight(0xff8540, 0) : null;
  const at = new THREE.Vector3(), lit = fires.filter((f) => f.k < 3);
  /* the nearest fires take the lamps; a lamp fades with the way to its fire, so the change of hands is not seen */
  flames.onBeforeRender = (_r, _s, camera) => {
    at.setFromMatrixPosition(camera.matrixWorld);
    const near = lit.map((f, i) => ({ f, i, d: Math.hypot(f.x - at.x, f.z - at.z) })).sort((a, b) => a.d - b.d), next = near[lamps.length]?.d ?? Infinity;
    if (glow) {
      const h = houseLight(houses, at.x, at.z), t = uT.value;
      glow.target.position.copy(at); glow.position.set(at.x + h.x * 100, at.y + 26, at.z + h.z * 100); glow.target.updateMatrixWorld();
      glow.intensity = h.k * uNight.value * (0.88 + 0.07 * Math.sin(t * 2.9) * Math.sin(t * 1.3 + 1) + 0.05 * Math.sin(t * 7.7));
    }
    lamps.forEach((l, i) => {
      const { f, d } = near[i]!, ph = f.x * 1.7 + f.z * 2.3, t = uT.value;
      l.position.set(f.x + 0.05 * Math.sin(t * 7 + ph), f.y + 0.75 * f.k, f.z + 0.05 * Math.cos(t * 6.1 + ph));
      l.intensity = 9 * f.k * uNight.value * (0.84 + 0.1 * Math.sin(t * 9.1 + ph) * Math.sin(t * 3.7 + ph) + 0.06 * Math.sin(t * 21 + ph)) * Math.min(1, Math.max(0, (next - d) / 6)) * Math.min(1, Math.max(0, (60 - d) / 25));
    });
  };
  group.add(flames, pools, ...lamps);
  if (glow) group.add(glow, glow.target);
  return {
    group, draws: 2,
    light(l) { uNight.value = 1 - Math.min(1, Math.max(0, (l.day - 0.1) / 0.6)); pools.visible = uNight.value > 0.01; },
    update(t) { uT.value = t; },
    dispose() { group.removeFromParent(); cards.dispose(); disc.dispose(); flat.dispose(); flame.dispose(); pool.dispose(); lamps.forEach((l) => l.dispose()); glow?.dispose(); puffTile().dispose(); },
  };
}
