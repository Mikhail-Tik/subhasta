/* field3d/room/nature.ts — the living outdoors of a 1:1 scene (types/sandbox.ts 2.6): water with the sky in it and foam along its
   banks, trees, bushes and reeds swaying in the wind. Each class is one draw: all the water of a scene one mesh, each kind of tree
   one instanced mesh. The streets' things, the roads and the smoke are streets.ts; buildOutdoors gathers both for the engine.

   Everything that moves is a function of the scene's clock (CLAUDE.md §10): the waves, the sway, the foam are evaluated in the
   shaders from `t`, so a frame at a second is the same however it was reached. Placement is seeded from the scene's id: the same
   grove on every run and every device. Nothing is fetched. */

import * as THREE from 'three';
import { gregorianToJdn } from '../../core/calendar';
import { CLOUDS_GLSL } from '../shared/clouds';
import { buildStars } from '../shared/stars';
import { clock, FAIR } from './atmosphere';
import { buildTurf } from './land';
import { LEAF_CUT_GLSL, leafSheet, onSheet, type Tile } from './leaves';
import type { Grove, RoomScene, Tree, Water } from '../../types/sandbox';
import { buildClutter, buildRoads, buildSmoke } from './streets';

const TAU = Math.PI * 2, D2R = Math.PI / 180;
type V3 = [number, number, number];

/* ———— seeds and noise: the same numbers on every run (no Math.random) ———— */

/** FNV-1a of a string: a scene's seed from its id. */
export function seedOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
/** mulberry32: a seeded stream in [0, 1). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const fract = (x: number) => x - Math.floor(x);
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** value noise on the plane: the GLSL `wn` below is the same formula */
const wh = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export function noise2(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = wh(ix, iy), b = wh(ix + 1, iy), c = wh(ix, iy + 1), d = wh(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const NOISE_GLSL = /* glsl */ `
float wh(vec2 p){ return fract(sin(p.x * 127.1 + p.y * 311.7) * 43758.5453); }
float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(wh(i), wh(i + vec2(1., 0.)), f.x), mix(wh(i + vec2(0., 1.)), wh(i + vec2(1., 1.)), f.x), f.y); }`;

/** The scene's prevailing wind, a unit vector [x, z] (x east, z south): one direction for the trees, the reeds, the smoke and the
 *  ripples of still water. Seeded from the scene's id: no source gives the wind of the moment, so it is a reconstruction. */
export function windOf(sceneId: string): [number, number] {
  const a = (seedOf(sceneId + ':wind') / 4294967296) * TAU;
  return [Math.cos(a), Math.sin(a)];
}
/** The gust: the wind's strength 0.5..1 as a function of the clock (the GLSL in the tree and smoke shaders is the same). */
export const gust = (t: number): number => 0.75 + 0.15 * Math.sin(t * 0.21) + 0.1 * Math.sin(t * 0.53 + 1.3);
const GUST_GLSL = /* glsl */ `float gust(float t){ return .75 + .15 * sin(t * .21) + .1 * sin(t * .53 + 1.3); }`;

/** The light of the hour, as index.ts light() computes it: the sky's zenith and horizon, the sun's direction, its strength (0..1)
 *  and how far the day has come (0 night, 1 day). */
export interface OutdoorLight { top: THREE.Color; horizon: THREE.Color; sun: THREE.Vector3; sunK: number; day: number }

/* ———— water ———— */

/** The water's own colour by kind (linear in the shader after THREE.Color): a green-brown river, a darker canal, a pond, the sea. */
export const WATER_TINT: Record<Water['kind'], number> = { river: 0x30483f, canal: 0x2c3b36, pond: 0x2a3a2b, sea: 0x1c4757 };
const WATER_KIND: Record<Water['kind'], number> = { river: 0, canal: 1, pond: 2, sea: 3 };

/** The current as [x, z, speed]: the bearing (degrees from north, clockwise) turned into the scene's axes (north is −z). */
export function flowOf(w: Water): [number, number, number] {
  const [bearing, speed] = w.flow ?? [0, 0];
  return [Math.sin(bearing * D2R), -Math.cos(bearing * D2R), speed];
}
/** Distance from a point on the water to the nearest of its land sides, metres; Infinity when no side is land. North is −z. */
export function shoreDistance(w: Water, x: number, z: number): number {
  const [minX, maxX, minZ, maxZ] = w.bounds;
  let d = Infinity;
  for (const s of w.shores ?? []) {
    const e = s === 'n' ? z - minZ : s === 's' ? maxZ - z : s === 'e' ? maxX - x : x - minX;
    d = Math.min(d, Math.max(0, e));
  }
  return d;
}
/** Foam at a point at second `t`, 0..1: a band along the land sides whose width the drifting noise breaks and the wash moves, laced
 *  by a finer noise. The water's shader computes the same (FOAM_GLSL). */
export function foamAt(w: Water, x: number, z: number, t: number): number {
  const d = shoreDistance(w, x, z);
  if (!Number.isFinite(d)) return 0;
  const [fx, fz, sp] = flowOf(w);
  const n = noise2(x * 0.45 + fx * sp * t * 0.5, z * 0.45 + fz * sp * t * 0.5);
  const width = Math.max(0.25, 0.45 + 1.3 * n + 0.25 * Math.sin(t * 0.8 + n * 6));
  const band = 1 - smooth(0, width, d);
  const lace = smooth(0.3, 0.7, noise2(x * 2.1 - t * 0.23 + fx * sp * t, z * 2.1 + t * 0.19 + fz * sp * t));
  return Math.max(0, Math.min(1, band * (0.35 + 0.65 * lace)));
}
const FOAM_GLSL = /* glsl */ `
float shoreDist(vec2 p, vec4 box, vec4 shore){
  float d = 1e4;
  if (shore.x > .5) d = min(d, max(0., p.y - box.z));
  if (shore.y > .5) d = min(d, max(0., box.w - p.y));
  if (shore.z > .5) d = min(d, max(0., box.y - p.x));
  if (shore.w > .5) d = min(d, max(0., p.x - box.x));
  return d;
}
float foamAt(vec2 p, float d, vec3 flow, float t){
  if (d > 5e3) return 0.;
  vec2 cur = flow.xy * flow.z * t;
  float n = wn(p * .45 + cur * .5);
  float width = max(.25, .45 + 1.3 * n + .25 * sin(t * .8 + n * 6.));
  float band = 1. - smoothstep(0., width, d);
  float lace = smoothstep(.3, .7, wn(vec2(p.x * 2.1 - t * .23, p.y * 2.1 + t * .19) + cur));
  return clamp(band * (.35 + .65 * lace), 0., 1.);
}`;

export interface BuiltWater {
  mesh: THREE.Mesh;
  light(l: OutdoorLight): void;
  update(t: number): void;
  dispose(): void;
}

/** All the water of a scene as one mesh: each rectangle a grid (fine enough for the fog and the varyings), its own bounds, shores,
 *  current and colour carried in attributes; the shader draws the waves, the sky in them, the sun's glint and the foam. */
export function buildWater(water: Water[], wind: [number, number] = [1, 0]): BuiltWater | null {
  if (!water.length) return null;
  const pos: number[] = [], box: number[] = [], shore: number[] = [], flow: number[] = [], tint: number[] = [], kind: number[] = [];
  const index: number[] = [];
  for (const w of water) {
    const [minX, maxX, minZ, maxZ] = w.bounds;
    const nx = Math.max(1, Math.min(32, Math.ceil((maxX - minX) / 16))), nz = Math.max(1, Math.min(32, Math.ceil((maxZ - minZ) / 16)));
    const [fx, fz, sp] = flowOf(w);
    /* still water ripples down the wind */
    const dir = sp > 0 ? [fx, fz] : wind;
    const c = new THREE.Color(w.tint ?? WATER_TINT[w.kind]);
    const sh = ['n', 's', 'e', 'w'].map((s) => (w.shores ?? []).includes(s as 'n') ? 1 : 0);
    const base = pos.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      pos.push(minX + ((maxX - minX) * i) / nx, w.level, minZ + ((maxZ - minZ) * j) / nz);
      box.push(minX, maxX, minZ, maxZ);
      shore.push(...sh);
      flow.push(dir[0]!, dir[1]!, sp);
      tint.push(c.r, c.g, c.b);
      kind.push(WATER_KIND[w.kind]);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = base + j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1;
      index.push(a, d, b, b, d, e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aBox', new THREE.Float32BufferAttribute(box, 4));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 4));
  g.setAttribute('aFlow', new THREE.Float32BufferAttribute(flow, 3));
  g.setAttribute('aTint', new THREE.Float32BufferAttribute(tint, 3));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  g.setIndex(index);
  g.computeBoundingSphere();
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uT: { value: 0 }, uTop: { value: new THREE.Color(0x4f7fb8) }, uHorizon: { value: new THREE.Color(0xc9d2d8) },
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunK: { value: 1 }, uDay: { value: 1 },
  }]);
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: true, fog: true,
    vertexShader: /* glsl */ `
      attribute vec4 aBox; attribute vec4 aShore; attribute vec3 aFlow; attribute vec3 aTint; attribute float aKind;
      varying vec4 vBox; varying vec4 vShore; varying vec3 vFlow; varying vec3 vTint; varying float vKind; varying vec3 vWorld;
      #include <fog_pars_vertex>
      void main(){
        vBox = aBox; vShore = aShore; vFlow = aFlow; vTint = aTint; vKind = aKind;
        vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT, uSunK, uDay; uniform vec3 uTop, uHorizon, uSun;
      varying vec4 vBox; varying vec4 vShore; varying vec3 vFlow; varying vec3 vTint; varying float vKind; varying vec3 vWorld;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      ${GUST_GLSL}
      ${FOAM_GLSL}
      /* six travelling waves about the current (or the wind), deep-water dispersion, carried downstream; a wave shorter than the
         distance can resolve fades out, so the far water does not shimmer */
      const float WL[6] = float[6](5.3, 3.1, 1.7, 1.05, .63, .37);
      const float WA[6] = float[6](0., .45, -.35, .8, -.9, 1.5);
      const float WS[6] = float[6](.08, .09, .1, .1, .09, .08);
      vec2 slope(vec2 p, vec2 dir, float cur, float rough, float dist, float t){
        vec2 g = vec2(0.);
        for (int i = 0; i < 6; i++){
          float k = 6.2832 / WL[i], om = sqrt(9.81 * k) * .6;
          float c = cos(WA[i]), s = sin(WA[i]);
          vec2 d = vec2(c * dir.x - s * dir.y, s * dir.x + c * dir.y);
          float ph = k * dot(d, p - dir * cur * t) - om * t + float(i) * 1.7;
          float fade = 1. - smoothstep(WL[i] * 30., WL[i] * 120., dist);
          g += d * WS[i] * rough * cos(ph) * fade;
        }
        /* a flowing river shows long streaks down the current */
        vec2 across = vec2(-dir.y, dir.x);
        float streak = wn(vec2(dot(p, dir) * .07 - t * cur * .07, dot(p, across) * .5));
        return g * mix(1., .45 + 1.1 * streak, step(.01, cur));
      }
      vec3 skyOf(vec3 d){ float h = max(d.y, 0.); return mix(uHorizon, uTop, pow(smoothstep(0., .7, h), .6)); }
      void main(){
        vec3 toEye = cameraPosition - vWorld; float dist = length(toEye); vec3 V = toEye / dist;
        /* how rough by kind: a river's ripple, a canal's and a pond's calm, the sea's chop */
        int ki = int(vKind + .5);
        float rough = (ki == 0 ? .55 : ki == 1 ? .3 : ki == 2 ? .25 : 1.) * (.6 + .5 * gust(uT));
        vec2 g = slope(vWorld.xz, normalize(vFlow.xy), vFlow.z, rough, dist, uT);
        vec3 N = normalize(vec3(-g.x, 1., -g.y));
        float d = shoreDist(vWorld.xz, vBox, vShore);
        /* the sky in the water by Fresnel; a dark bank reflected near the shore */
        float F = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        vec3 refl = skyOf(R) * mix(.55, 1., smoothstep(0., 8., d));
        /* the body of the water: its colour by the light of the hour, paler over the shallows */
        float sunUp = smoothstep(-.05, .3, uSun.y);
        vec3 body = vTint * (.12 + .88 * uDay) * (.65 + .35 * sunUp) * mix(1.5, 1., smoothstep(0., 4., d));
        vec3 sunC = mix(vec3(1., .55, .25), vec3(1., .95, .86), smoothstep(0., .35, uSun.y));
        float s = max(dot(R, normalize(uSun)), 0.);
        vec3 glint = sunC * uSunK * smoothstep(-.02, .05, uSun.y) * (pow(s, 260.) * 7. + pow(s, 30.) * .18);
        vec3 col = mix(body, refl, F) + glint;
        float foam = foamAt(vWorld.xz, d, vec3(normalize(vFlow.xy), vFlow.z), uT);
        col = mix(col, vec3(.84, .87, .86) * (.12 + .88 * uDay), foam * .85);
        gl_FragColor = vec4(col, max(mix(.62, .97, smoothstep(0., 1.5, d)), foam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'Вода';
  mesh.renderOrder = 2;
  return {
    mesh,
    light(l) {
      uniforms.uTop!.value.copy(l.top); uniforms.uHorizon!.value.copy(l.horizon); uniforms.uSun!.value.copy(l.sun);
      uniforms.uSunK!.value = l.sunK; uniforms.uDay!.value = l.day;
    },
    update(t) { uniforms.uT!.value = t; },
    dispose() { g.dispose(); material.dispose(); },
  };
}

/* ———— trees ———— */

/** Height of a grown tree by kind, metres. */
export const TREE_HEIGHT: Record<Tree, number> = {
  oak: 18, birch: 16, pine: 20, spruce: 22, lime: 20, apple: 5.5, willow: 12, poplar: 25, cypress: 14, 'stone-pine': 14, olive: 6,
  shrub: 1.6, reed: 2.2,
};
/** How far the top of a grown tree sways in a gust, metres, and how its leaves flutter. */
const SWAY: Record<Tree, [number, number]> = {
  oak: [0.18, 0.05], birch: [0.35, 0.06], pine: [0.25, 0.02], spruce: [0.2, 0.015], lime: [0.22, 0.05], apple: [0.06, 0.04],
  willow: [0.3, 0.06], poplar: [0.45, 0.06], cypress: [0.25, 0.015], 'stone-pine': [0.2, 0.02], olive: [0.08, 0.04],
  shrub: [0.06, 0.04], reed: [0.25, 0.03],
};
/** foliage in leaf and in autumn; the evergreens keep theirs */
const LEAF: Record<Tree, [number, number]> = {
  oak: [0x3f5c2b, 0x8a6a2c], birch: [0x7a9a46, 0xd9b43c], pine: [0x3a5236, 0x3a5236], spruce: [0x2b4330, 0x2b4330],
  lime: [0x4d6e33, 0xc8a83c], apple: [0x56793a, 0x9a8a3a], willow: [0x86984f, 0xb0a656], poplar: [0x527431, 0xd6bb48],
  cypress: [0x2e472b, 0x2e472b], 'stone-pine': [0x4a6337, 0x4a6337], olive: [0x7d8a63, 0x7d8a63], shrub: [0x4b6531, 0x9a5a2a],
  reed: [0x7f9150, 0xae9a63],
};
const EVERGREEN = new Set<Tree>(['pine', 'spruce', 'cypress', 'stone-pine', 'olive']);

export type Season = 'leaf' | 'autumn' | 'bare';
/** The season of the trees on a scene's date: autumn September to November (turning by degrees), bare December to March; the
 *  southern hemisphere half a year on. `k` is how far the autumn has come (0..1). */
export function seasonOf(dateIso: string, lat: number): { season: Season; k: number; month: number } {
  const m = /^[+-]?\d+-(\d\d)/.exec(dateIso);
  let month = m ? Number(m[1]) : 6;
  if (lat < 0) month = ((month + 5) % 12) + 1;
  if (month === 12 || month <= 3) return { season: 'bare', k: 1, month };
  if (month >= 9) return { season: 'autumn', k: month === 9 ? 0.35 : month === 10 ? 0.8 : 1, month };
  return { season: 'leaf', k: 0, month };
}

/** The builder of one tree: bark limbs, foliage clumps, cone tiers, blades. Each vertex carries its colour in leaf and in autumn,
 *  how much it sways (by height: the crown sways, the trunk barely) and whether it is a leaf (it flutters). */
class TreeKit {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private fall: number[] = [];
  private sway: number[] = []; private leaf: number[] = []; private card: number[] = [];
  constructor(readonly height: number) {}
  private add(g: THREE.BufferGeometry, colour: number, fall: number, leaf: number, crown?: THREE.Vector3, fixedSway?: number, dark = 1) {
    const geo = g.index ? g.toNonIndexed() : g;
    if (g !== geo) g.dispose();
    geo.computeVertexNormals();
    const p = geo.getAttribute('position'), n = geo.getAttribute('normal'), sheet = geo.getAttribute('card') as THREE.BufferAttribute | undefined;
    const c = new THREE.Color(colour), f = new THREE.Color(fall), v = new THREE.Vector3(), m = new THREE.Vector3(), r = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); m.fromBufferAttribute(n, i);
      let shade = dark;
      if (crown) {
        /* foliage normals turned out from the crown's middle: a soft mass, not facets; the underside and the inside darker */
        r.subVectors(v, crown); r.y = Math.max(r.y * 0.6, -0.45 * Math.hypot(r.x, r.z)); r.normalize(); r.y += 0.3;
        m.lerp(r.normalize(), 0.92).normalize();
        shade *= 0.66 + 0.34 * (0.5 + 0.5 * r.y);
      }
      if (leaf && m.y < -0.5) shade *= 0.7;
      if (!sheet) shade *= 0.93 + 0.14 * wh(Math.round(v.x * 7), Math.round(v.y * 7 + v.z * 3));
      this.pos.push(v.x, v.y, v.z); this.nor.push(m.x, m.y, m.z);
      this.col.push(c.r * shade, c.g * shade, c.b * shade); this.fall.push(f.r * shade, f.g * shade, f.b * shade);
      this.sway.push(fixedSway ?? Math.pow(Math.max(0, Math.min(1, v.y / this.height)), 1.8));
      this.leaf.push(leaf); this.card.push(...(sheet ? [sheet.getX(i), sheet.getY(i)] : [-1, -1]));
    }
    geo.dispose();
  }
  /** a bark limb from a to b, radius r0 at a and r1 at b, open at its ends (a crown or a joint hides them) */
  limb(a: V3, b: V3, r0: number, r1: number, colour: number, seg = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    this.add(g, colour, colour, 0);
  }
  /** cards of leaves: each a square of the sheet's tile at its place, its up and its right given, the foliage's light from the crown */
  private cards(list: { at: THREE.Vector3; x: THREE.Vector3; y: THREE.Vector3 }[], tile: Tile, colour: number, fall: number, crown: THREE.Vector3, sway: number | undefined, tone: (i: number) => number) {
    list.forEach((k, i) => {
      const g = new THREE.BufferGeometry(), p: number[] = [], uv: number[] = [];
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
        const q = k.at.clone().addScaledVector(k.x, u * 2 - 1).addScaledVector(k.y, v * 2 - 1);
        p.push(q.x, q.y, q.z); uv.push(...onSheet(tile, u, v));
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('card', new THREE.Float32BufferAttribute(uv, 2));
      this.add(g, colour, fall, 1, crown, sway, tone(i));
    });
  }
  /** a clump of foliage: cards of leaves over a rounded mass, turned every way so that its edge is leaves against the sky, about a dark
   *  middle that keeps the light from falling through; a clump of a few centimetres (an apple, a reed's plume) is a small solid */
  clump(c: V3, r: number, colour: number, fall: number, o: { sy?: number; sx?: number; detail?: number; crown?: V3; jitter?: number; sway?: number; tile?: Tile; fill?: number; heart?: number } = {}) {
    const solid = r < 0.3 || o.jitter === 0, core = solid ? 1 : o.heart ?? 0.5;
    const g = new THREE.IcosahedronGeometry(1, solid ? o.detail ?? 1 : 0), p = g.getAttribute('position');
    const j = o.jitter ?? 0.22, sx = o.sx ?? 1, sy = o.sy ?? 1, crown = new THREE.Vector3(...(o.crown ?? c));
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = core * (1 + j * (wh(Math.round(x * 50) + c[0] * 3.1, Math.round(y * 50) + Math.round(z * 50) * 0.37 + c[2]) - 0.5) * 2);
      p.setXYZ(i, c[0] + x * r * sx * k, c[1] + y * r * sy * k, c[2] + z * r * sx * k);
    }
    if (core > 0) this.add(g, colour, fall, 1, crown, o.sway, solid ? 1 : 0.5); else g.dispose();
    if (solid) return;
    const seed = c[0] * 7.3 + c[1] * 3.7 + c[2] * 5.1, h = (i: number, k: number): number => wh(i * 1.7 + k * 9.1, seed + k), half = Math.max(0.2, Math.min(1.25, r * 0.54));
    const n = Math.round(Math.max(12, Math.min(34, (13 * r * r * sx * Math.max(sx, sy)) / (half * half * 4)) * (o.fill ?? 1)));
    this.cards(Array.from({ length: n }, (_, i) => {
      /* spread evenly over the ball, a few deeper in */
      const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + seed, q = Math.sqrt(1 - y * y), out = new THREE.Vector3(q * Math.cos(a), y, q * Math.sin(a)), d = 0.62 + 0.34 * h(i, 1);
      const at = new THREE.Vector3(c[0] + out.x * r * sx * d, c[1] + out.y * r * sy * d, c[2] + out.z * r * sx * d);
      /* the card faces outward, thrown off by up to a quarter turn */
      const face = out.clone().add(new THREE.Vector3(h(i, 2) - 0.5, h(i, 3) - 0.5, h(i, 4) - 0.5).multiplyScalar(1.7)).normalize(), roll = h(i, 5) * TAU, size = half * (0.8 + 0.45 * h(i, 6));
      const x0 = new THREE.Vector3(0, 1, 0).cross(face); if (x0.lengthSq() < 1e-4) x0.set(1, 0, 0); x0.normalize();
      const y0 = face.clone().cross(x0), x = x0.clone().multiplyScalar(Math.cos(roll)).addScaledVector(y0, Math.sin(roll)), up0 = face.clone().cross(x);
      return { at, x: x.multiplyScalar(size), y: up0.multiplyScalar(size) };
    }), o.tile ?? 'broad', colour, fall, crown, o.sway, (i) => 0.86 + 0.3 * h(i, 7));
  }
  /** hanging strands: tall cards from `top`, one across the other */
  strands(top: V3, w: number, len: number, turn: number, colour: number, fall: number, crown: V3, sway: number) {
    this.cards([0, 1].map((i) => {
      const a = turn + i * 1.25, x = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(w / 2);
      return { at: new THREE.Vector3(top[0], top[1] - len / 2, top[2]), x, y: new THREE.Vector3(0, len / 2, 0) };
    }), 'strands', colour, fall, new THREE.Vector3(...crown), sway, (i) => 0.95 + 0.12 * i);
  }
  /** a cone of foliage (a spruce's tier): its rim cut into points, a darker underside */
  tier(y: number, r: number, h: number, colour: number, seg = 9, spin = 0) {
    const g = new THREE.ConeGeometry(r, h, seg, 1, false, spin), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), py = p.getY(i);
      if (py < -h / 2 + 1e-4 && Math.hypot(x, z) > 1e-4) {
        const a = Math.atan2(z, x), k = 1 + 0.2 * Math.cos(a * seg) + 0.1 * Math.sin(a * 3 + y);
        p.setXYZ(i, x * k, py - 0.25 * (k - 1) * h, z * k);
      }
    }
    g.translate(0, y + h / 2, 0);
    /* the boughs: the sheet's skirt wound round the cone, its lower edge the drooping ends of the sprays */
    const flat = g.toNonIndexed(), q = flat.getAttribute('position'), t = flat.getAttribute('uv'), card = new Float32Array(q.count * 2), repeats = Math.max(2, Math.round((r * TAU) / 2.6));
    g.dispose();
    for (let i = 0; i < q.count; i += 3) {
      /* a side of the cone takes its own part of the tile, so that no face runs over the tile's edge; the floor is solid and dark */
      const floor = [0, 1, 2].every((k) => q.getY(i + k) < y + h * 0.12), us = [0, 1, 2].map((k) => t.getX(i + k)), u0 = Math.min(...us), part = Math.floor(u0 * seg) % Math.max(1, Math.round(seg / repeats));
      for (let k = 0; k < 3; k++) {
        const span = Math.max(1, Math.round(seg / repeats)), u = ((us[k]! - u0) * seg + part) / span, v = Math.max(0, Math.min(1, (q.getY(i + k) - y) / h));
        card.set(floor ? [-1, -1] : onSheet('skirt', Math.min(1, u), v), (i + k) * 2);
      }
    }
    if (!flat.getAttribute('position')) return;
    flat.setAttribute('card', new THREE.BufferAttribute(card, 2));
    /* without its floor the cone is open below: the next tier's boughs are seen there */
    const keep: number[] = []; for (let i = 0; i < q.count; i += 3) if (card[i * 2]! >= 0) keep.push(i, i + 1, i + 2);
    const open = new THREE.BufferGeometry();
    for (const [name, size, from] of [['position', 3, q.array], ['card', 2, card]] as const) open.setAttribute(name, new THREE.Float32BufferAttribute(keep.flatMap((i) => Array.from({ length: size }, (_, k) => from[i * size + k]!)), size));
    flat.dispose();
    this.add(open, colour, colour, 1, new THREE.Vector3(0, y + h * 0.4, 0));
  }
  /** a body of foliage turned on a profile of [radius, height] (a cypress's flame), its surface broken by a hash */
  spindle(profile: [number, number][], colour: number, fall: number, seg = 10, jitter = 0.18) {
    const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.round((Math.atan2(z, x) / TAU) * seg);
      const k = 1 + jitter * (wh(((a % seg) + seg) % seg, Math.round(y * 10)) - 0.5) * 2;
      p.setXYZ(i, x * k, y, z * k);
    }
    const top = profile[profile.length - 1]![1], heart = new THREE.Vector3(0, top * 0.45, 0);
    g.scale(0.72, 1, 0.72);
    this.add(g, colour, fall, 1, heart, undefined, 0.6);
    /* sprays pressed upward against it */
    const n = 96, radius = (y: number): number => { let i = 1; while (i < profile.length - 1 && profile[i]![1] < y) i++; const [r0, y0] = profile[i - 1]!, [r1, y1] = profile[i]!; return r0 + (r1 - r0) * Math.max(0, Math.min(1, (y - y0) / Math.max(1e-3, y1 - y0))); };
    this.cards(Array.from({ length: n }, (_, i) => {
      const y = profile[0]![1] + (top - profile[0]![1]) * ((i + 0.5) / n) * 0.96, a = i * 2.39996, rr = Math.max(0.12, radius(y) * 0.8), out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      return { at: new THREE.Vector3(out.x * rr, y, out.z * rr), x: new THREE.Vector3(-out.z, 0, out.x).multiplyScalar(0.42), y: new THREE.Vector3(out.x * 0.12, 0.8, out.z * 0.12) };
    }), 'needles', colour, fall, heart, undefined, (i) => 0.85 + 0.3 * wh(i, 3));
  }
  /** a blade (a reed's leaf): one narrow triangle, drawn from both sides */
  blade(base: V3, tip: V3, w: number, colour: number, fall: number) {
    const dx = tip[0] - base[0], dz = tip[2] - base[2], l = Math.hypot(dx, dz) || 1, sx = (-dz / l) * w, sz = (dx / l) * w;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([base[0] - sx, base[1], base[2] - sz, base[0] + sx, base[1], base[2] + sz, ...tip], 3));
    this.add(g, colour, fall, 1);
  }
  /** a limb and its branches, `depth` forks deep; the ends of the last are returned (where the clumps go) */
  branch(r: () => number, a: V3, dir: THREE.Vector3, len: number, rad: number, depth: number, colour: number, o: { spread: number; up: number; forks?: number }, tips: V3[]) {
    const b: V3 = [a[0] + dir.x * len, a[1] + dir.y * len, a[2] + dir.z * len];
    this.limb(a, b, rad, rad * 0.68, colour, rad > 0.08 ? 6 : 4);
    if (depth <= 0) { tips.push(b); return; }
    const n = (o.forks ?? 2) + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const az = r() * TAU, rnd = new THREE.Vector3(Math.cos(az), r() - 0.3, Math.sin(az));
      const d = dir.clone().lerp(rnd.normalize(), o.spread).add(new THREE.Vector3(0, o.up, 0)).normalize();
      this.branch(r, b, d, len * (0.62 + 0.15 * r()), rad * 0.62, depth - 1, colour, o, tips);
    }
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('fall', new THREE.Float32BufferAttribute(this.fall, 3));
    g.setAttribute('sway', new THREE.Float32BufferAttribute(this.sway, 1));
    g.setAttribute('leaf', new THREE.Float32BufferAttribute(this.leaf, 1));
    g.setAttribute('card', new THREE.Float32BufferAttribute(this.card, 2));
    g.computeBoundingSphere();
    return g;
  }
}

const up = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();
/** a broadleaf: a trunk, limbs forking out from its top, clumps at their ends in leaf, more and finer twigs and a thin haze bare */
function broadleaf(k: TreeKit, r: () => number, s: Season, o: {
  trunk: number; radius: number; bark: number; limbs: number; limbLen: number; rise: number; depth: number; spread: number; lift: number;
  sy: number; leaf: [number, number]; lean?: number;
  /** the crown: how high its middle stands, its half breadth and half height; how many clumps make it */
  crown: [number, number, number, number]; tile?: Tile;
}) {
  const lean = o.lean ?? 0.04;
  const top: V3 = [lean * o.trunk, o.trunk, 0];
  k.limb([0, 0, 0], top, o.radius, o.radius * 0.8, o.bark, 8);
  const tips: V3[] = [], bare = s === 'bare';
  for (let i = 0; i < o.limbs; i++) {
    const a = (i / o.limbs) * TAU + r() * 0.8;
    /* bare, the limbs reach where the crown's clumps did */
    k.branch(r, top, up(Math.cos(a), o.rise * (bare ? 1.4 : 1), Math.sin(a)), o.limbLen * (bare ? 1.3 : 0.72), o.radius * 0.55, o.depth + (bare ? 1 : 0), o.bark, { spread: o.spread, up: o.lift + (bare ? 0.2 : 0) }, tips);
  }
  const [summer, fall] = o.leaf;
  if (bare) {
    /* bare: the limbs and the twigs alone (an opaque haze would read as lumps) */
    return;
  }
  dome(k, r, o.crown, [lean * o.trunk * 1.5, 0], o.sy, summer, fall, o.tile);
}

/** a crown as clumps set over a rounded body — fuller below its middle, uneven, with gaps where the sky and the limbs show */
function dome(k: TreeKit, r: () => number, [cy, rx, ry, n]: [number, number, number, number], [x0, z0]: [number, number], sy: number, summer: number, fall: number, tile?: Tile) {
  const heart: V3 = [x0, cy - ry * 0.15, z0], size = 0.92 * Math.cbrt((rx * rx * ry) / n) * 1.12;
  for (let i = 0; i < n; i++) {
    const y = 0.96 - (1.72 * (i + 0.5)) / n, a = i * 2.39996 + r() * 0.7, q = Math.sqrt(1 - y * y), d = 0.6 + 0.2 * r();
    k.clump([x0 + Math.cos(a) * q * rx * d, cy + y * ry * (d + 0.06), z0 + Math.sin(a) * q * rx * d], size * (0.85 + 0.35 * r()), summer, fall, { sy, crown: heart, tile, heart: 0 });
  }
  /* leaves within, and one small dark middle for the whole crown: the light does not fall through, and no smooth ball shows */
  const m = Math.ceil(n * 0.45);
  for (let i = 0; i < m; i++) {
    const y = 0.8 - (1.6 * (i + 0.5)) / m, a = i * 2.39996 + 1, q = Math.sqrt(1 - y * y);
    k.clump([x0 + Math.cos(a) * q * rx * 0.36, cy + y * ry * 0.42, z0 + Math.sin(a) * q * rx * 0.36], size, summer, fall, { sy, crown: heart, tile, heart: 0, fill: 0.8 });
  }
  k.clump([x0, cy, z0], rx * 0.38, summer, fall, { sy: (ry / rx) * 0.95, crown: heart, heart: 1, jitter: 0.2, fill: 0.01, tile });
}

/** Each kind's tree, built once at its default height (its own seeded shape); the instances scale, turn and tint it. */
export function treeGeometry(tree: Tree, season: Season, month = 6): THREE.BufferGeometry {
  const H = TREE_HEIGHT[tree], k = new TreeKit(H), r = rng(seedOf('tree:' + tree));
  const [summer, fall] = LEAF[tree], s = EVERGREEN.has(tree) ? 'leaf' : season;
  switch (tree) {
    case 'oak':
      broadleaf(k, r, s, { trunk: 5.5, radius: 0.55, bark: 0x4e4236, limbs: 4, limbLen: 4.6, rise: 0.6, depth: 1, spread: 0.5, lift: 0.25, sy: 0.8, leaf: [summer, fall], crown: [11, 7.6, 6.6, 19] });
      break;
    case 'lime':
      broadleaf(k, r, s, { trunk: 5, radius: 0.45, bark: 0x4f4a42, limbs: 5, limbLen: 4.2, rise: 1.3, depth: 1, spread: 0.35, lift: 0.45, sy: 0.95, leaf: [summer, fall], crown: [11.6, 5.4, 8.2, 18] });
      break;
    case 'apple':
      broadleaf(k, r, s, { trunk: 1.3, radius: 0.18, bark: 0x5a4a3c, limbs: 4, limbLen: 1.6, rise: 0.8, depth: 1, spread: 0.6, lift: 0.15, sy: 0.8, leaf: [summer, fall], crown: [3.4, 2.7, 2, 12], lean: 0.12, tile: 'small' });
      if (s !== 'bare') {
        /* fruit from August to October */
        if (month >= 8 && month <= 10) for (let i = 0; i < 14; i++) {
          const a = r() * TAU, d = 1.2 + 1.4 * r();
          k.clump([Math.cos(a) * d, 2.4 + 1.6 * r(), Math.sin(a) * d], 0.07, 0xa8302a, 0xa8302a, { detail: 0, jitter: 0 });
        }
      }
      break;
    case 'olive': {
      /* a split, twisted grey trunk; a loose silvery crown */
      k.limb([0, 0, 0], [0.4, 1.6, 0.1], 0.32, 0.22, 0x6e6658, 7);
      k.limb([0, 0, 0], [-0.35, 1.5, -0.2], 0.28, 0.2, 0x6e6658, 7);
      const tips: V3[] = [];
      k.branch(r, [0.4, 1.6, 0.1], up(0.8, 1, 0.3), 1.6, 0.16, 1, 0x6e6658, { spread: 0.6, up: 0.2 }, tips);
      k.branch(r, [-0.35, 1.5, -0.2], up(-0.8, 1, -0.4), 1.6, 0.15, 1, 0x6e6658, { spread: 0.6, up: 0.2 }, tips);
      for (const t of tips) k.clump(t, 1.2 + 0.4 * r(), summer, fall, { sy: 0.7, crown: [0, 4, 0], jitter: 0.3, tile: 'small', fill: 1.6 });
      break;
    }
    case 'birch': {
      /* a white trunk with its black marks, darker at the foot; a light crown hanging on drooping twigs */
      k.limb([0, 0, 0], [0, 1.2, 0], 0.24, 0.21, 0x4a4540, 8);
      k.limb([0, 1.2, 0], [0.15, 13, 0.05], 0.21, 0.08, 0xdcd8cc, 7);
      for (let i = 0; i < 9; i++) {
        const y = 1.6 + i * 1.25 + r() * 0.5, rr = 0.2 - (y / 13) * 0.11 + 0.008;
        k.limb([0.15 * (y / 13), y, 0.05 * (y / 13)], [0.15 * (y / 13), y + 0.12, 0.05 * (y / 13)], rr, rr, 0x23211f, 7);
      }
      const tips: V3[] = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + r(), y0 = 6.5 + i * (s === 'bare' ? 1.3 : 1);
        k.branch(r, [0.1, y0, 0], up(Math.cos(a), 0.9, Math.sin(a)), s === 'bare' ? 2.4 : 1.35, 0.08, s === 'bare' ? 2 : 1, 0x6a4f48, { spread: 0.5, up: -0.05 }, tips);
      }
      if (s === 'bare') { for (const t of tips) if (r() < 0.4) k.clump(t, 0.45, 0x5e5450, 0x5e5450, { detail: 0, sy: 1.5, jitter: 0.3, crown: [0, 10, 0] }); break; }
      dome(k, r, [10, 2.9, 5.2, 13], [0.15, 0], 1.15, summer, fall, 'small');
      /* the hanging ends of the twigs */
      for (let i = 0; i < 9; i++) { const a = i * 2.39996, d = 1.5 + 1.2 * r(), y = 8 + 2.6 * r(); k.strands([0.15 + Math.cos(a) * d, y, Math.sin(a) * d], 1.3, 2.6 + r(), a, summer, fall, [0.15, y - 0.5, 0], 0.5); }
      break;
    }
    case 'willow': {
      /* a short, thick, leaning trunk; a round crown and its weeping curtain */
      k.limb([0, 0, 0], [0.6, 3.2, 0], 0.5, 0.42, 0x5a5044, 8);
      const tips: V3[] = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + r() * 0.6;
        k.branch(r, [0.6, 3.2, 0], up(Math.cos(a), 1.4, Math.sin(a)), 3.4, 0.25, s === 'bare' ? 2 : 1, 0x6b5a40, { spread: 0.45, up: 0.2 }, tips);
      }
      if (s === 'bare') { for (const t of tips) if (r() < 0.4) k.clump(t, 0.6, 0x8a7d5a, 0x8a7d5a, { detail: 0, sy: 1.6, jitter: 0.3, crown: [0.6, 8, 0] }); break; }
      for (const t of tips) k.clump(t, 2.3 + 0.5 * r(), summer, fall, { sy: 0.8, crown: [0.6, 8.5, 0], tile: 'small' });
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU + r() * 0.3, d = 2.6 + r() * 2.2, top = 9.2 + r() - 0.25 * d;
        k.strands([0.6 + Math.cos(a) * d, top, Math.sin(a) * d], 2.5, 5.2 + 1.3 * r(), a + Math.PI / 2, summer, fall, [0.6, top - 1, 0], 0.9);
      }
      break;
    }
    case 'poplar': {
      /* columnar: a stack of narrow clumps close up the trunk */
      k.limb([0, 0, 0], [0, 22, 0], 0.4, 0.1, 0x5d574c, 7);
      if (s === 'bare') {
        for (let i = 0; i < 14; i++) {
          const y = 3 + i * 1.4, a = r() * TAU;
          k.limb([0, y, 0], [Math.cos(a) * 1.1, y + 3.5, Math.sin(a) * 1.1], 0.06, 0.02, 0x5d574c, 4);
        }
        for (let i = 0; i < 5; i++) k.clump([0, 7 + i * 3.4, 0], 1.3, 0x6a6157, 0x6a6157, { detail: 0, sy: 2.2, jitter: 0.3, crown: [0, 14, 0] });
        break;
      }
      for (let i = 0; i < 8; i++) {
        const y = 4.5 + i * 2.55, w = 1.9 * Math.sin(Math.PI * (0.18 + 0.82 * (i + 0.5) / 8)) + 0.4, a = r() * TAU;
        k.clump([Math.cos(a) * 0.3, y, Math.sin(a) * 0.3], w, summer, fall, { sy: 1.6, crown: [0, 14, 0] });
      }
      break;
    }
    case 'pine': {
      /* the Scots pine: a tall bare trunk, grey below, foxy-red above; loose flattened tiers of needles at the top */
      k.limb([0, 0, 0], [0, 7, 0], 0.38, 0.3, 0x5d5046, 7);
      k.limb([0, 7, 0], [0.4, 19.5, 0.2], 0.3, 0.09, 0xa0623a, 7);
      const tips: V3[] = [];
      for (let i = 0; i < 6; i++) {
        const y = 11 + i * 1.5, a = i * 2.4 + r();
        k.branch(r, [0.04 * y, y, 0.02 * y], up(Math.cos(a), 0.35, Math.sin(a)), 2.6 - i * 0.25, 0.09, 0, 0x8a5a3a, { spread: 0, up: 0 }, tips);
      }
      for (const t of tips) k.clump(t, 2.3, summer, summer, { fill: 1.5, sy: 0.5, crown: [0.3, 16, 0.1], jitter: 0.3, tile: 'needles' });
      k.clump([0.4, 18.6, 0.2], 2.1, summer, summer, { fill: 1.3, sy: 0.75, crown: [0.3, 16, 0.1], tile: 'needles' });
      break;
    }
    case 'spruce': {
      k.limb([0, 0, 0], [0, 21.5, 0], 0.32, 0.05, 0x4a3d33, 6);
      for (let i = 0; i < 11; i++) {
        const f = i / 11, y = 0.9 + f * 18.4, rr = 3.5 * (1 - f) ** 0.9 + 0.5;
        k.tier(y, rr * (0.92 + 0.16 * r()), 4.2 - f * 1.6, i < 3 ? 0x25392a : summer, 12, i * 0.7);
      }
      k.tier(19.4, 0.5, 2.6, summer, 8);
      break;
    }
    case 'cypress':
      k.limb([0, 0, 0], [0, 1.2, 0], 0.2, 0.18, 0x5a4a3c, 6);
      k.spindle([[0, 0.7], [0.55, 1.1], [1.0, 3], [1.15, 6], [0.95, 9.5], [0.5, 12.6], [0, 14]], summer, summer, 10, 0.2);
      break;
    case 'stone-pine': {
      /* a tall, leaning, forked trunk under a flat umbrella */
      k.limb([0, 0, 0], [0.8, 6.5, 0], 0.36, 0.28, 0x7b5a45, 7);
      const tips: V3[] = [];
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.4;
        k.branch(r, [0.8, 6.5, 0], up(Math.cos(a), 1.6, Math.sin(a)), 4.2, 0.2, 1, 0x7b5a45, { spread: 0.65, up: -0.05 }, tips);
      }
      for (const t of tips) k.clump([t[0], Math.max(t[1], 11.6), t[2]], 2.4 + 0.4 * r(), summer, summer, { sy: 0.38, crown: [0.8, 11, 0], tile: 'needles' });
      k.clump([0.8, 12.6, 0], 3, summer, summer, { sy: 0.32, crown: [0.8, 11, 0], tile: 'needles' });
      break;
    }
    case 'shrub': {
      if (s === 'bare') {
        for (let i = 0; i < 9; i++) { const a = r() * TAU, l = 0.6 + 0.6 * r(); k.limb([0, 0, 0], [Math.cos(a) * l * 0.7, 1.1 + 0.4 * r(), Math.sin(a) * l * 0.7], 0.025, 0.01, 0x5a4a3a, 4); }
        k.clump([0, 0.8, 0], 0.7, 0x5e544b, 0x5e544b, { detail: 0, jitter: 0.4 });
        break;
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + r(), d = i === 0 ? 0 : 0.55;
        k.clump([Math.cos(a) * d, 0.55 + 0.45 * r(), Math.sin(a) * d], 0.6 + 0.25 * r(), summer, fall, { sy: 0.85, crown: [0, 0.6, 0], tile: 'small' });
      }
      break;
    }
    case 'reed': {
      /* a clump of blades leaning out, some with a brown plume */
      const green = s === 'bare' ? fall : summer;
      for (let i = 0; i < 28; i++) {
        const a = r() * TAU, d = 0.35 * Math.sqrt(r()), h = 1.4 + 0.8 * r(), lean = 0.15 + 0.35 * r();
        const b: V3 = [Math.cos(a) * d, 0, Math.sin(a) * d];
        const t: V3 = [b[0] + Math.cos(a) * lean, h, b[2] + Math.sin(a) * lean];
        k.blade(b, t, 0.025, green, fall);
        if (i % 6 === 0) k.clump([t[0], t[1] + 0.1, t[2]], 0.045, 0x7a6248, 0x7a6248, { detail: 0, sy: 3.2, jitter: 0 });
      }
      break;
    }
  }
  /* each kind exactly its height: an instance's scale is then its height over the kind's */
  const g = k.geometry();
  g.computeBoundingBox();
  g.scale(H / g.boundingBox!.max.y, H / g.boundingBox!.max.y, H / g.boundingBox!.max.y);
  g.computeBoundingSphere();
  return g;
}

/** A tree where it stands: position, height, turn (radians), its scale across and up, and a hue offset (−1..1). */
export interface Placed { x: number; y: number; z: number; height: number; turn: number; spread: number; hue: number }

/** Where a grove's trees stand. Explicit `at` entries keep their place (and their height, if given); an `area` is filled by a
 *  best-candidate scatter (each tree the farthest of a few seeded candidates from those already set), so the trees are spaced as
 *  a wood is, not in a grid and not in clumps. Pure and deterministic: the same seed gives the same grove. */
export function placeGrove(g: Grove, seed: number): Placed[] {
  const H = g.height ?? TREE_HEIGHT[g.tree], out: Placed[] = [];
  const r = rng(g.area?.seed ?? seed);
  const traits = (fixed?: number) => {
    const s = fixed ? 1 : 0.82 + 0.3 * r();
    return { height: (fixed ?? H) * s, turn: r() * TAU, spread: 0.88 + 0.24 * r(), hue: r() * 2 - 1 };
  };
  const y = g.y ?? 0;
  for (const a of g.at ?? []) out.push({ x: a[0], y, z: a[1], ...traits(a[2] ?? undefined) });
  if (g.area) {
    const [minX, maxX, minZ, maxZ] = g.area.bounds, set: [number, number][] = [];
    for (let i = 0; i < g.area.count; i++) {
      let best: [number, number] = [minX, minZ], bestD = -1;
      for (let c = 0; c < 8; c++) {
        const x = minX + (maxX - minX) * r(), z = minZ + (maxZ - minZ) * r();
        let d = Infinity;
        for (const p of set) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2);
        if (d > bestD) { bestD = d; best = [x, z]; }
      }
      set.push(best);
      out.push({ x: best[0], y, z: best[1], ...traits() });
    }
  }
  return out;
}

export interface BuiltGroves {
  group: THREE.Group;
  /** draws (one a kind) and triangles, for the budget */
  draws: number;
  triangles: number;
  update(t: number): void;
  dispose(): void;
}

/** One instanced draw a kind of tree: the shape built once, the instances placed, turned, scaled and tinted; the wind sways the
 *  crowns in the vertex shader (a function of the clock and of the tree's place, so a gust travels through a wood); autumn turns
 *  the leaves tree by tree. */
export function buildGroves(groves: Grove[], seedScene: string, at: { date?: string; lat?: number } = {}): BuiltGroves | null {
  if (!groves.length) return null;
  const { season, k: autumn, month } = seasonOf(at.date ?? '2000-06-21', at.lat ?? 50);
  const wind = windOf(seedScene), base = seedOf(seedScene);
  const byKind = new Map<Tree, Placed[]>();
  groves.forEach((g, i) => {
    const list = byKind.get(g.tree) ?? [];
    list.push(...placeGrove(g, (base + Math.imul(i + 1, 0x9e3779b1)) >>> 0));
    byKind.set(g.tree, list);
  });
  const group = new THREE.Group();
  group.name = 'Деревья';
  const sheet = leafSheet(), uT = { value: 0 }, uWind = { value: new THREE.Vector2(...wind) }, uLeaves = { value: sheet.map };
  /* the sun's shadow of a tree: cut by the same leaves */
  const shadow = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uLeaves });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 card; varying vec2 vCard;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCard = card;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${LEAF_CUT_GLSL}`).replace('#include <map_fragment>', 'leafCut(0.);');
  };
  shadow.customProgramCacheKey = () => 'room-tree-shadow';
  const meshes: THREE.InstancedMesh[] = [];
  let triangles = 0;
  for (const [tree, placed] of byKind) {
    if (!placed.length) continue;
    const geometry = treeGeometry(tree, season, month), H = TREE_HEIGHT[tree];
    const fallK = new Float32Array(placed.length);
    const [sway, flutter] = SWAY[tree];
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.25 });
    const own = { uSway: { value: sway }, uFlutter: { value: flutter } };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own, { uT, uWind, uLeaves });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 fall; attribute float sway; attribute float leaf; attribute float aFall; attribute vec2 card; varying vec2 vCard;
          uniform float uT, uSway, uFlutter; uniform vec2 uWind;
          varying vec3 vLeafP; varying float vLeaf;
          ${GUST_GLSL}`)
        .replace('#include <color_vertex>', `#include <color_vertex>
          vec3 fallC = fall;
          #ifdef USE_INSTANCING_COLOR
          fallC *= instanceColor.rgb;
          #endif
          vColor.rgb = mix(vColor.rgb, fallC, leaf * aFall);`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vLeafP = position; vLeaf = leaf; vCard = card;
          /* the wind, turned into the instance's own frame: a lean down the wind with the gust, a slower swing across it, the
             leaves' flutter; the gust reaches a tree later the farther downwind it stands */
          vec3 ip = instanceMatrix[3].xyz;
          float ph = fract(sin(dot(ip.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
          float tl = uT - dot(ip.xz, uWind) * .08;
          float g = gust(tl);
          mat3 iM = mat3(instanceMatrix); float s2 = dot(iM[0], iM[0]);
          vec3 wl = transpose(iM) * vec3(uWind.x, 0., uWind.y) / s2;
          vec3 sl = transpose(iM) * vec3(-uWind.y, 0., uWind.x) / s2;
          float bend = sway * uSway * g * (.55 + .45 * sin(tl * 1.3 + ph) + .15 * sin(tl * 2.9 + ph * 1.7));
          transformed += wl * bend + sl * sway * uSway * .25 * sin(tl * 1.1 + ph * 2.3);
          transformed.y -= sway * sway * uSway * g * .1;
          transformed += normal * leaf * uFlutter * (.6 + .4 * g) * sin(uT * 6.3 + dot(position, vec3(3.1, 1.7, 2.3)) + ph);`);
      /* the foliage as leaves, not a cut stone: clusters of light and shade inside the crown from a noise on the tree's own points
         (it moves with the tree), and the crown's edge broken into gaps where the eye grazes it, so no straight facet outlines it */
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vLeafP; varying float vLeaf;
          ${LEAF_CUT_GLSL}
          float lHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float lNoise(vec3 x) {
            vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
            return mix(mix(mix(lHash(i), lHash(i + vec3(1, 0, 0)), f.x), mix(lHash(i + vec3(0, 1, 0)), lHash(i + vec3(1, 1, 0)), f.x), f.y),
                       mix(mix(lHash(i + vec3(0, 0, 1)), lHash(i + vec3(1, 0, 1)), f.x), mix(lHash(i + vec3(0, 1, 1)), lHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
          }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          if (vLeaf > .5) {
            float ln = .62 * lNoise(vLeafP * 2.6) + .38 * lNoise(vLeafP * 7.3 + 11.);
            float side = abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition)));
            diffuseColor.rgb *= (.66 + .56 * ln) * leafCut(1.2 * smoothstep(.34, .08, side));
          }`)
        /* a leaf is lit as its crown is, whichever of its sides one sees */
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (vLeaf > .5) normal = normalize(vNormal);');
    };
    material.customProgramCacheKey = () => 'room-tree';
    const mesh = new THREE.InstancedMesh(geometry, material, placed.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    placed.forEach((p, i) => {
      const s = p.height / H;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.turn);
      m.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(s * p.spread, s, s * p.spread));
      mesh.setMatrixAt(i, m);
      c.setRGB(1 + 0.07 * p.hue, 1 + 0.03 * Math.sin(p.hue * 5), 1 - 0.06 * p.hue);
      mesh.setColorAt(i, c);
      /* autumn comes tree by tree: some still green in September, all turned by November */
      fallK[i] = season === 'autumn' ? Math.max(0, Math.min(1, autumn * (0.7 + 0.6 * (0.5 + 0.5 * p.hue)))) : 0;
    });
    geometry.setAttribute('aFall', new THREE.InstancedBufferAttribute(fallK, 1));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    if (mesh.boundingSphere) mesh.boundingSphere.radius += 2;
    mesh.castShadow = tree !== 'reed';
    mesh.customDepthMaterial = shadow;
    mesh.receiveShadow = true;
    mesh.name = 'Деревья: ' + tree;
    group.add(mesh);
    meshes.push(mesh);
    triangles += (geometry.getAttribute('position').count / 3) * placed.length;
  }
  return {
    group, draws: meshes.length, triangles,
    update(t) { uT.value = t; },
    dispose() {
      group.removeFromParent();
      for (const m of meshes) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); }
      shadow.dispose(); sheet.drop();
    },
  };
}

/* ———— the outdoors gathered for the engine ———— */

export interface Outdoors {
  group: THREE.Group;
  /** the draws this adds by day (one a class), for the budget; a night sky takes up to three more, when the sun's shadows take none */
  draws: number;
  light(l: OutdoorLight): void;
  /** the clock; true while a frame is needed (something moves, or a surface has just arrived) */
  update(t: number): boolean;
  /** the roads' painted surfaces at a size (pixels a side) */
  paint(size: number): void;
  dispose(): void;
}

/** The stars and the moon of the scene's own date over its place, and the moon's light on the ground. The hour is read back from
 *  the sun's direction, which the engine gives with the light of the hour. */
function buildNight(data: RoomScene) {
  const [, y = 1800, m = 6, d = 21] = (/^([+-]?\d+)-(\d\d)-(\d\d)/.exec(data.date) ?? []).map(Number), jdn = gregorianToJdn({ y, m, d }), phi = data.lat * D2R;
  const stars = buildStars({ glsl: `${CLOUDS_GLSL}\nuniform float uVeilT; float veiled(vec3 ray) { return clouds(ray, vec3(0., 1., 0.), uVeilT, ${FAIR.toFixed(2)}).x; }`, uniforms: { uVeilT: clock } }, 100.2, clock, 1);
  const moonlight = new THREE.DirectionalLight(0xa9bfe6, 0), sun = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  moonlight.visible = false;
  stars.group.add(moonlight, moonlight.target);
  return {
    group: stars.group, stars,
    light(l: OutdoorLight): void {
      sun.copy(l.sun).applyAxisAngle(up, -(data.north ?? 0) * D2R);
      const hour = 12 + (Math.atan2(-sun.x, sun.y * Math.cos(phi) + sun.z * Math.sin(phi)) * 12) / Math.PI;
      stars.set(jdn, hour, data.lat, data.lng, l.sun.y, 1, data.north ?? 0);
      moonlight.position.copy(stars.moon).multiplyScalar(100); moonlight.intensity = 0.9 * stars.light; moonlight.visible = stars.light > 0.02;
    },
    dispose(): void { moonlight.dispose(); stars.dispose(); },
  };
}

/** The water, the trees, the streets' things, the roads and the smoke of a scene, as one group; null when it has none. */
export function buildOutdoors(data: RoomScene): Outdoors | null {
  const wind = windOf(data.id);
  const water = buildWater(data.water ?? [], wind);
  const groves = buildGroves(data.groves ?? [], data.id, { date: data.date, lat: data.lat });
  const clutter = buildClutter(data.clutter ?? []);
  const roads = buildRoads(data.roads ?? []);
  const smoke = buildSmoke(data.smoke ?? [], wind);
  const { season, k: turned } = seasonOf(data.date, data.lat);
  const turf = buildTurf(data, wind, season === 'leaf' ? 0 : season === 'bare' ? 1 : turned, GUST_GLSL);
  if (!water && !groves && !clutter && !roads && !smoke && !turf) return null;
  const night = buildNight(data);
  const group = new THREE.Group();
  group.name = 'Природа и улицы';
  if (water) group.add(water.mesh);
  if (groves) group.add(groves.group);
  if (clutter) group.add(clutter.group);
  if (roads) group.add(roads.mesh);
  if (smoke) group.add(smoke.points);
  if (turf) group.add(turf.mesh);
  group.add(night.group);
  const animated = !!(water || groves || smoke || turf || clutter?.animated);
  return {
    group,
    draws: (water ? 1 : 0) + (groves?.draws ?? 0) + (clutter?.draws ?? 0) + (roads ? 1 : 0) + (smoke ? 1 : 0) + (turf ? 1 : 0),
    light(l) { water?.light(l); clutter?.light(l); smoke?.light(l); night.light(l); },
    update(t) {
      water?.update(t); groves?.update(t); clutter?.update(t); smoke?.update(t); turf?.update(t);
      return animated || (roads?.fresh() ?? false);
    },
    paint(size) { roads?.paint(size); },
    dispose() { water?.dispose(); groves?.dispose(); clutter?.dispose(); roads?.dispose(); smoke?.dispose(); turf?.dispose(); night.dispose(); group.removeFromParent(); },
  };
}
