/* field3d/room/water.ts — the water of a 1:1 scene: a river, a canal, a pond, the sea off a harbour. One mesh for all of a scene's water.

   The ripples are those of the river in the towns' fields and in the Paris pilot (field3d/shared/surfaces.ts, riverNormal), turned
   into each water's own current; over them the wind's patches — ruffled water beside smooth — and, on the sea, its chop. The banks,
   the trees, the people and the clouds stand in the water: a second look from under its level, drawn at half the size, and only
   while the eye is near enough to see it (none on the low tier, where the sky's gradient answers alone).

   Everything that moves is a function of the scene's clock. */

import * as THREE from 'three';
import type { Fabric, Material, Water } from '../../types/sandbox';
import { SURFACE_GLSL } from '../shared/surfaces';
import type { OutdoorLight } from './nature';
import { GUST_GLSL, noise2, NOISE_GLSL, smooth } from './wind';

const D2R = Math.PI / 180;

/** The water's own colour by kind (linear in the shader after THREE.Color): a green-brown river, a darker canal, a pond, the sea. */
export const WATER_TINT: Record<Water['kind'], number> = { river: 0x30483f, canal: 0x2c3b36, pond: 0x2a3a2b, sea: 0x1c4757 };
export const WATER_KIND: Record<Water['kind'], number> = { river: 0, canal: 1, pond: 2, sea: 3 };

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
  /** the moon over the water: the way to it and how much light it gives (0: none) */
  moon(way: THREE.Vector3, light: number): void;
  update(t: number): void;
  /** the banks reflected (a second look at the scene, without the things in `hide`), or only the sky */
  mirror(on: boolean, hide?: THREE.Object3D[]): void;
  dispose(): void;
}

/** water that lies on the face of the land, with no bed cut for it: its edge may wander within its rectangle */
export type LaidWater = Water & { laid?: boolean };
const LAND: ReadonlySet<Material> = new Set(['grass', 'earth', 'sand', 'gravel']);
/** The water of a scene laid where it is seen: a pond or a stream whose level stands a hand's breadth under the block of land it lies
 *  on is brought to that land's face (a block of the fabric has no hollow cut for it). Deeper water has its own bed and stays. */
export function surfaced(water: Water[], fabric?: Fabric): LaidWater[] {
  return water.map((w) => {
    const x = (w.bounds[0] + w.bounds[1]) / 2, z = (w.bounds[2] + w.bounds[3]) / 2;
    let top = -Infinity;
    for (const p of fabric?.parts ?? []) {
      if (p.kind !== 'box' || p.turn || !LAND.has(p.material) || Math.abs(x - p.at[0]) > p.size[0] / 2 || Math.abs(z - p.at[2]) > p.size[2] / 2) continue;
      const y = p.at[1] + p.size[1];
      /* (or a few fingers over it, as the Sorot and its lakes are given; a basin that stands higher keeps its walls) */
      if (y > w.level - (w.kind === 'river' || w.kind === 'pond' ? 0.06 : 0.02) && y < w.level + 0.25) top = Math.max(top, y);
    }
    return top > -Infinity ? { ...w, level: Math.max(w.level, top + 0.03), laid: true } : w;
  });
}

/** Whether the mirror is worth its look: 1 near the water, 0 far from it or under its level; `d` the way over the ground to the
 *  nearest of it, `h` the eye's height over it (from high up more of the water is seen at once), `wide` its narrower side: a pond
 *  is let go sooner than a river. */
export const mirrorShare = (d: number, h: number, wide: number): number => {
  const near = Math.min(70, 1.5 * wide) + 3 * h;
  return h < 0.05 ? 0 : 1 - smooth(near, near * 1.8, d);
};

/** Where another water of the same level comes in at one of the sides there is no bank: the side (0 n, 1 s, 2 e, 3 w; −1 none) and the
 *  mouth's two ends along it. */
export function mouthOf(w: Water, all: readonly Water[]): [number, number, number] {
  const [x0, x1, z0, z1] = w.bounds;
  for (const o of all) {
    if (o === w || Math.abs(o.level - w.level) > 0.05) continue;
    const [a0, a1, b0, b1] = o.bounds, u0 = Math.max(x0, a0), u1 = Math.min(x1, a1), v0 = Math.max(z0, b0), v1 = Math.min(z1, b1), side = (w.shores ?? []).find((s) =>
      (s === 'n' ? Math.abs(b1 - z0) < 0.5 && u1 > u0 : s === 's' ? Math.abs(b0 - z1) < 0.5 && u1 > u0 : s === 'e' ? Math.abs(a0 - x1) < 0.5 && v1 > v0 : Math.abs(a1 - x0) < 0.5 && v1 > v0));
    if (side) return side === 'n' || side === 's' ? [side === 'n' ? 0 : 1, u0, u1] : [side === 'e' ? 2 : 3, v0, v1];
  }
  return [-1, 0, 0];
}

/** All the water of a scene as one mesh: each rectangle a grid (fine enough for the fog and the varyings), its own bounds, shores,
 *  current and colour carried in attributes. */
export function buildWater(water: LaidWater[], wind: [number, number] = [1, 0], bends: ReadonlyMap<string, (along: number) => number> = new Map()): BuiltWater | null {
  if (!water.length) return null;
  const pos: number[] = [], box: number[] = [], shore: number[] = [], flow: number[] = [], tint: number[] = [], kind: number[] = [], laid: number[] = [], line: number[] = [], mouth: number[] = [];
  const index: number[] = [];
  for (const w of water) {
    const [minX, maxX, minZ, maxZ] = w.bounds;
    /* a stream that winds (shore.ts bendsOf) has a joint every few metres of its length */
    const bend = bends.get(w.id), flat = maxX - minX > maxZ - minZ, cells = (long: number, on: boolean): number => (bend && on ? Math.ceil(long / 5) : Math.max(1, Math.min(32, Math.ceil(long / 16))));
    const nx = cells(maxX - minX, flat), nz = cells(maxZ - minZ, !flat);
    const [fx, fz, sp] = flowOf(w);
    /* still water ripples down the wind */
    const dir = sp > 0 ? [fx, fz] : wind;
    const c = new THREE.Color(w.tint ?? WATER_TINT[w.kind]);
    const sh = ['n', 's', 'e', 'w'].map((s) => (w.shores ?? []).includes(s as 'n') ? 1 : 0);
    const open = mouthOf(w, water), base = pos.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = minX + ((maxX - minX) * i) / nx, z = minZ + ((maxZ - minZ) * j) / nz;
      pos.push(x + (bend && !flat ? bend(z) : 0), w.level, z + (bend && flat ? bend(x) : 0)); line.push(x, z); mouth.push(...open);
      box.push(minX, maxX, minZ, maxZ);
      shore.push(...sh);
      flow.push(dir[0]!, dir[1]!, sp);
      tint.push(c.r, c.g, c.b);
      kind.push(WATER_KIND[w.kind]); laid.push(w.laid ? 1 : 0);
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
  g.setAttribute('aLaid', new THREE.Float32BufferAttribute(laid, 1));
  g.setAttribute('aLine', new THREE.Float32BufferAttribute(line, 2));
  g.setAttribute('aMouth', new THREE.Float32BufferAttribute(mouth, 3));
  g.setIndex(index);
  g.computeBoundingSphere();
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uT: { value: 0 }, uTop: { value: new THREE.Color(0x4f7fb8) }, uHorizon: { value: new THREE.Color(0xc9d2d8) },
    uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunK: { value: 1 }, uDay: { value: 1 }, uMoon: { value: new THREE.Vector4(0, 1, 0, 0) },
    uMirror: { value: null }, uMirrorM: { value: new THREE.Matrix4() }, uMirrorK: { value: 0 }, uLevel: { value: 0 }, uMirrorPx: { value: new THREE.Vector2(1, 1) },
  }]) as Record<string, THREE.IUniform>;
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: true, fog: true,
    /* only a stream that lies on the turf, a finger's breadth over it, must be drawn before it; a river in its bed would run over its low banks */
    polygonOffset: water.some((w) => w.laid), polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      attribute vec4 aBox; attribute vec4 aShore; attribute vec3 aFlow; attribute vec3 aTint; attribute float aKind; attribute float aLaid; attribute vec2 aLine; attribute vec3 aMouth; uniform mat4 uMirrorM; varying float vLaid; varying vec2 vLine; varying vec3 vMouth;
      varying vec4 vBox; varying vec4 vShore; varying vec3 vFlow; varying vec3 vTint; varying float vKind; varying vec3 vWorld; varying vec4 vMirror; varying float vP11;
      #include <fog_pars_vertex>
      void main(){
        vBox = aBox; vShore = aShore; vFlow = aFlow; vTint = aTint; vKind = aKind; vLaid = aLaid; vLine = aLine; vMouth = aMouth;
        vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; vMirror = uMirrorM * w; vP11 = projectionMatrix[1][1];
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float uT, uSunK, uDay, uMirrorK, uLevel; uniform vec3 uTop, uHorizon, uSun; uniform vec4 uMoon; uniform sampler2D uMirror; uniform vec2 uMirrorPx;
      varying vec4 vBox; varying vec4 vShore; varying vec3 vFlow; varying vec3 vTint; varying float vKind; varying float vLaid; varying vec2 vLine; varying vec3 vMouth; varying vec3 vWorld; varying vec4 vMirror; varying float vP11;
      #include <fog_pars_fragment>
      ${SURFACE_GLSL}
      ${NOISE_GLSL}
      ${GUST_GLSL}
      ${FOAM_GLSL}
      /* the slope of the water at a point: the river's ripples in the current's own frame, carried down it; the chop of open water,
         whose trains cross and whose phase a slow noise bends, so no two crests run side by side for long */
      vec2 waterSlope(vec2 p, vec3 flow, float sea, float ruffle, float span, float t) {
        vec2 dir = flow.xy, across = vec2(-dir.y, dir.x), q = vec2(dot(p, across), dot(p, dir));
        float pace = flow.z > 0. ? flow.z : .1;
        vec2 s = riverNormal(q - vec2(0., (pace - .145) * t), t) * mix(.35, 1.15, ruffle) * (1. - .75 * smoothstep(.12, .7, span));
        vec2 g = across * s.x + dir * s.y;
        float bend = 4.6 * wn(p * .043 + dir * t * .02) + 2.1 * wn(p * .17 - dir * t * .05);
        for (int i = 0; i < 6; i++) {
          float fi = float(i), L = 7.4 / pow(1.62, fi), k = 6.2832 / L, turn = 2.4 * fract(fi * .618 + .31) - 1.2;
          vec2 d = cos(turn) * dir + sin(turn) * across;
          float ph = k * dot(d, p) - sqrt(9.81 * k) * .62 * t + bend * (1. + .5 * fi) + fi * 1.7;
          g += d * cos(ph) * mix(.012, .062, sea) * mix(.5, 1.2, ruffle) * (1. - smoothstep(L * .16, L * .6, span));
        }
        return g;
      }
      vec3 skyOf(vec3 d){ float h = max(d.y, 0.); return mix(uHorizon, uTop, pow(smoothstep(0., .7, h), .6)); }
      void main(){
        vec3 toEye = cameraPosition - vWorld; float dist = length(toEye); vec3 V = toEye / dist;
        int ki = int(vKind + .5);
        vec2 p = vWorld.xz, dir = normalize(vFlow.xy); vec3 flow = vec3(dir, vFlow.z);
        /* how far the land is, measured in the rectangle as it was before the stream was bent */
        vec4 banks = vShore; float mAt = vMouth.x < 1.5 ? vLine.x : vLine.y;
        if (vMouth.x > -.5 && mAt > vMouth.y && mAt < vMouth.z) banks *= 1. - vec4(equal(vec4(0., 1., 2., 3.), vec4(floor(vMouth.x + .5))));
        float d = shoreDist(vLine, vBox, banks);
        /* no ruled lines on the land: a pond is round-cornered and lobed, a stream's bank wanders */
        if (vLaid > .5) {
          vec2 half2 = .5 * vec2(vBox.y - vBox.x, vBox.w - vBox.z), c = p - .5 * vec2(vBox.x + vBox.y, vBox.z + vBox.w); float small = min(half2.x, half2.y);
          if (ki == 2) { vec2 e = pow(abs(c) / half2, vec2(2.7)); d = (1. - pow(e.x + e.y, 1. / 2.7)) * small - small * .24 * wn(p / small * 1.3 + 5.) - .12 * small * wn(p / small * 3.7); }
          else d -= min(3., small * .3) * (.75 * wn(p * .055 + 2.) + .25 * wn(p * .27));
          if (d < 0.) discard;
        }
        float sea = ki == 3 ? 1. : ki == 0 ? .25 : 0., span = length(fwidth(p));
        /* the wind's patches: cat's paws tens of metres long beside slicks that lie like glass */
        vec2 across = vec2(-dir.y, dir.x), q = vec2(dot(p, across), dot(p, dir) - (vFlow.z * .7 + .12) * uT);
        float ruffle = smoothstep(.3, .72, .6 * wn(q * vec2(.052, .02)) + .4 * wn(q * vec2(.15, .058) + 7.3)) * (.55 + .5 * gust(uT)) * (ki == 2 ? .5 : ki == 1 ? .6 : 1.);
        vec2 g = waterSlope(p, flow, sea, ruffle, span, uT);
        vec3 N = normalize(vec3(-g.x, 1., -g.y));
        /* seen low over a rough water the wave's near side fills the eye: it mirrors higher and less than a flat one would */
        float ndv = max(dot(N, V), 0.), F = waterFresnel(mix(ndv, max(ndv, .16 + .1 * sea), .35 + .5 * ruffle));
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        vec3 refl = skyOf(R) * mix(.6, 1., smoothstep(0., 8., d));
        float here = uMirrorK * step(abs(vWorld.y - uLevel), .03);
        if (here > 0.) {
          /* what stands over the water, shaken by the ripples: far more along the line of sight than across it */
          vec2 h = normalize(V.xz + 1e-5), uv = vMirror.xy / vMirror.w;
          vec2 shake = vec2(dot(g, vec2(-h.y, h.x)) * .3, dot(g, h)) * vP11 * mix(.34, .2, smoothstep(5., 40., dist));
          float smear = (.005 + .017 * ruffle) * smoothstep(3., 40., dist) + uMirrorPx.y;
          /* rough water keeps no thin line: a mast or a rope is lost in it, a hull stays a dark stain */
          float soft = (.6 + 2.6 * ruffle + 1.4 * sea) * smoothstep(2., 45., dist);
          vec3 m = vec3(0.);
          float own = wh(gl_FragCoord.xy) - .5;
          for (int i = 0; i < 5; i++) { float o = float(i) - 2. + own; m += textureLod(uMirror, clamp(uv + shake + vec2(o * uMirrorPx.x * .6, o * smear), .002, .998), soft).rgb; }
          refl = mix(refl, m * .2, here);
        }
        /* the body of the water: its colour by the light of the hour, paler over the shallows */
        float sunUp = smoothstep(-.05, .3, uSun.y);
        vec3 body = vTint * (.1 + .9 * uDay) * (.62 + .38 * sunUp) * mix(1.45, 1., smoothstep(0., 5., d)) * (.9 + .2 * wn(q * .09));
        vec3 sunC = mix(vec3(1., .55, .25), vec3(1., .95, .86), smoothstep(0., .35, uSun.y));
        vec3 col = mix(body, refl, F) + sunC * uSunK * smoothstep(-.02, .05, uSun.y) * waterGlint(dot(R, normalize(uSun))) * 1.6;
        col += vec3(.62, .72, .9) * uMoon.w * waterGlint(dot(R, uMoon.xyz)) * .55;
        /* the edge of a natural water is not a ruled line: wet silt runs out into it */
        float bank = 0.;
        if ((ki == 0 || ki == 2) && d < 6.) {
          float edge = .18 + (vLaid > .5 ? .9 : 2.1) * wn(p * .19 + 3.) * wn(p * .61) + .5 * wn(p * 1.9), wetSilt = 1. - smoothstep(edge - .12, edge + .55, d); bank = wetSilt;
          vec3 silt = vec3(.074, .055, .031) * (.8 + .35 * wn(p * 3.7)) * (.1 + .9 * uDay) * (.55 + .45 * sunUp);
          col = mix(col, silt + refl * .035, wetSilt * .95);
        }
        float foam = foamAt(p, d, flow, uT) * (ki == 3 ? 1. : (ki == 0 ? .42 : .15) * (1. - smoothstep(20., 80., dist)));
        col = mix(col, vec3(.84, .87, .86) * (.1 + .9 * uDay), foam * .8);
        /* mud hides the turf under it and thins out into the grass over a hand's breadth */
        float cover = max(max(mix(.72, .98, smoothstep(0., 1.8, d)), foam), bank);
        gl_FragColor = vec4(col, vLaid > .5 ? cover * smoothstep(0., .22 + .3 * wn(p * 2.3), d) : cover);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'Вода';
  mesh.renderOrder = 2;

  /* ———— the mirror: the scene seen from as far under the water as the eye is over it ———— */
  let on = false, slow = 0, full = 0, target: THREE.WebGLRenderTarget | null = null, hidden: THREE.Object3D[] = [], looking = false;
  const under = new THREE.PerspectiveCamera(), eye = new THREE.Vector3(), to = new THREE.Vector3(), turn = new THREE.Matrix4(), size = new THREE.Vector2();
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4();
  const seen = new THREE.Frustum(), box3 = new THREE.Box3(), low = new THREE.Vector3(), high = new THREE.Vector3();
  const flip = (v: THREE.Vector3, level: number): THREE.Vector3 => v.setY(2 * level - v.y);
  mesh.onBeforeRender = (renderer, scene, camera) => {
    if (looking) return;
    uniforms.uMirrorK!.value = 0;
    /* a machine that has had to draw at under three quarters of its picture for two seconds does without the second look */
    const ratio = renderer.getPixelRatio(); full = Math.max(full, ratio); slow = slow < 120 ? (ratio < full * 0.75 ? slow + 1 : 0) : slow;
    if (!on || slow >= 120) return;
    eye.setFromMatrixPosition(camera.matrixWorld);
    /* the water the eye is nearest to, of what is in the picture */
    seen.setFromProjectionMatrix(turn.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let best = 0, level = 0;
    for (const w of water) {
      const [x0, x1, z0, z1] = w.bounds, d = Math.hypot(Math.max(x0 - eye.x, 0, eye.x - x1), Math.max(z0 - eye.z, 0, eye.z - z1)), k = mirrorShare(d, eye.y - w.level, Math.min(x1 - x0, z1 - z0)) * (1 + 1 / (1 + d));
      if (k > best && seen.intersectsBox(box3.set(low.set(x0, w.level, z0), high.set(x1, w.level, z1)))) { best = k; level = w.level; }
    }
    if (best <= 0) return;
    renderer.getDrawingBufferSize(size);
    const s = Math.min(1, 1280 / size.x) * (size.x > 1280 ? 1 : 0.6), W = Math.max(2, Math.round(size.x * s)), H = Math.max(2, Math.round(size.y * s));
    target ??= new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    if (target.width !== W || target.height !== H) target.setSize(W, H);
    turn.extractRotation(camera.matrixWorld);
    to.set(0, 0, -1).applyMatrix4(turn).add(eye);
    under.position.copy(flip(eye, level));
    under.up.set(0, 1, 0).applyMatrix4(turn); under.up.y *= -1;
    under.lookAt(flip(to, level));
    under.near = (camera as THREE.PerspectiveCamera).near; under.far = (camera as THREE.PerspectiveCamera).far;
    under.updateMatrixWorld(); under.projectionMatrix.copy(camera.projectionMatrix);
    (uniforms.uMirrorM!.value as THREE.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(under.projectionMatrix).multiply(under.matrixWorldInverse);
    /* the near plane laid on the water itself: nothing below it is drawn (Lengyel, oblique clipping) */
    plane.setFromNormalAndCoplanarPoint(to.set(0, 1, 0), eye.set(0, level - 0.02, 0)).applyMatrix4(under.matrixWorldInverse);
    const e = under.projectionMatrix.elements;
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    corner.set((Math.sign(clip.x) + e[8]!) / e[0]!, (Math.sign(clip.y) + e[9]!) / e[5]!, -1, (1 + e[10]!) / e[14]!);
    clip.multiplyScalar(2 / clip.dot(corner));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    under.projectionMatrixInverse.copy(under.projectionMatrix).invert();
    const was = renderer.getRenderTarget(), shown = hidden.filter((o) => o.visible);
    looking = true; mesh.visible = false; for (const o of shown) o.visible = false;
    renderer.setRenderTarget(target); renderer.state.buffers.depth.setMask(true); renderer.clear(); renderer.render(scene, under);
    renderer.setRenderTarget(was);
    looking = false; mesh.visible = true; for (const o of shown) o.visible = true;
    uniforms.uMirror!.value = target.texture; uniforms.uLevel!.value = level; uniforms.uMirrorK!.value = Math.min(1, best);
    (uniforms.uMirrorPx!.value as THREE.Vector2).set(1 / W, 1 / H);
    material.uniformsNeedUpdate = true;
  };
  return {
    mesh,
    light(l) {
      uniforms.uTop!.value.copy(l.top); uniforms.uHorizon!.value.copy(l.horizon); uniforms.uSun!.value.copy(l.sun);
      uniforms.uSunK!.value = l.sunK; uniforms.uDay!.value = l.day;
    },
    moon(way, light) { (uniforms.uMoon!.value as THREE.Vector4).set(way.x, way.y, way.z, light); },
    update(t) { uniforms.uT!.value = t; },
    mirror(want, hide) { on = want; slow = full = 0; if (hide) hidden = hide; if (!on) { target?.dispose(); target = null; uniforms.uMirror!.value = null; uniforms.uMirrorK!.value = 0; } },
    dispose() { g.dispose(); material.dispose(); target?.dispose(); target = null; },
  };
}
