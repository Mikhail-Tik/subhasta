/* field3d/room/breath.ts — what hard frost does to the living (board task L-51): the breath of the people, of the crowd and of the horses
   stands in the air of a scene where snow lies, and a horse that waits digs the snow with its hoof and throws up its dust.

   A breath leaves the mouth as a small jet, slows within a pace, widens, rises a little and is gone in about three seconds; the wind of
   the scene carries it. It is grey-blue in the shade of a house and catches fire where the low sun reaches it, most of all against the
   light: whether a mouth stands in the sun is reckoned from the scene's own walls. Where a walker breathed out, there the breath stays,
   and he walks on. One draw for all of it; nothing is remembered: every puff is a function of the scene's second. */
import * as THREE from 'three';
import type { FabricPart, RoomScene, Scatter } from '../../types/sandbox';
import type { OutdoorLight } from './nature';
import type { DayWeather } from './weather';
import { inScene, MAX_FIGURES } from './people';
import { habit, seenAt } from './gait';
import { alive, muzzleAt, PAW, pawing, pawPhase, pawSide } from './horse';
import { companyOf, type Peopled } from './throng';
import { PUFF_GLSL, puffTile } from '../shared/puffs';
import { wh } from './wind';

const D2R = Math.PI / 180;
/** the part of a breath that is breathed out, seconds; how long its last wisp lives */
const OUT = 1.5, LIFE = 3.2;
/** puffs of one breath: a figure's, one of a crowd's (farther off, hundreds of them), a horse's (two nostrils) */
export const PUFFS = { figure: 9, crowd: 6, horse: 14 } as const;
/** the snow of one stroke of a hoof: powder that hangs, and grains that fly */
const POWDER = 12, GRAINS = 26;
/** the most puffs one draw of a scene carries (tests/breath.test.ts holds every scene under 5000) */
export const BREATHS = 4900;

export interface Mouth {
  kind: 'figure' | 'crowd' | 'horse';
  /** where it is and which way it breathes, at a second */
  at(t: number): { x: number; y: number; z: number; dx: number; dz: number };
  /** it moves: read anew every frame */
  goes: boolean;
  /** seconds from breath to breath, and where in it this one begins, 0..1 */
  period: number; phase: number; size: number;
}

/** Whether a point of the scene lies within a room: under its ceiling, inside its walls. */
const indoors = (spaces: RoomScene['spaces'], x: number, y: number, z: number): boolean =>
  spaces.some((s) => s.kind === 'interior' && x > s.bounds[0] && x < s.bounds[1] && z > s.bounds[2] && z < s.bounds[3] && y > (s.floor ?? 0) - 0.6 && y < s.ceiling);

/** Everyone who breathes under the open sky of the scene. A horse of bronze on an attic does not. */
export function mouthsOf(data: Peopled): Mouth[] {
  const out: Mouth[] = [], open = new Set(data.spaces.filter((s) => s.kind !== 'interior').map((s) => s.id));
  for (const f of inScene(data.id, (data.people ?? []).slice(0, MAX_FIGURES))) {
    if (!open.has(f.space)) continue;
    const h = f.height ?? 1.68, k = h / 1.7, low = f.pose === 'sit' || f.pose === 'write' || f.pose === 'row' ? 0.42 * k : 0;
    const y = 0.916 * h - low - (f.depth ?? 0), goes = !!f.path?.length || !!f.part;
    const at = (t: number): ReturnType<Mouth['at']> => { const p = seenAt(f, t), dx = -Math.sin(p.heading), dz = -Math.cos(p.heading); return { x: p.x + dx * 0.13 * k, y, z: p.z + dz * 0.13 * k, dx, dz }; };
    out.push({ kind: 'figure', at, goes, period: (goes ? 3.1 : 3.9) + 1.1 * habit(f.id, 41), phase: habit(f.id, 42), size: 1 });
  }
  for (const c of data.clutter ?? []) {
    if (c.kind !== 'horse') continue;
    for (const [x, z, turn = 0, y = 0] of c.at) {
      const s = c.scale ?? 1;
      if (indoors(data.spaces, x, y + 1, z) || !alive(y)) continue;
      out.push({ kind: 'horse', at: (t) => muzzleAt(x, z, turn, s, y, t), goes: true, period: 4.6 + 1.6 * wh(x * 1.7 + 3, z * 2.3 + 1), phase: wh(z * 1.1 + 5, x * 3.7 + 2), size: 1.7 * s });
    }
  }
  const company = companyOf(data);
  company.souls.forEach((s, i) => {
    if (indoors(data.spaces, s.x, s.y + 1, s.z)) return;
    out.push({ kind: 'crowd', at: (t) => company.mouth(i, t), goes: false, period: 3.6 + 1.5 * wh(s.x * 1.7 + 3, s.z * 2.3 + 1), phase: wh(s.z * 1.1 + 5, s.x * 3.7 + 2), size: 1.05 });
  });
  return out;
}

/** The age, in seconds, of the puff that left `late` seconds after its breath began; below zero it has not left yet. The shader counts
 *  the same way. */
export const ageOf = (t: number, period: number, phase: number, late: number): number => { const c = t / period + phase; return (c - Math.floor(c)) * period - late; };

/* ———— which mouths stand in the sun ———— */

interface Wall { x: number; z: number; y0: number; y1: number; hx: number; hz: number; c: number; s: number }
/** the walls of a scene that throw a man into the shade: every solid part taller and wider than he is */
export const wallsOf = (parts: readonly FabricPart[]): Wall[] => parts
  .filter((p) => p.material !== 'glass' && p.size[1] > 1.9 && p.size[0] * p.size[2] > 1.2 && Math.max(p.size[0], p.size[2]) > 1.6)
  .map((p) => ({ x: p.at[0], z: p.at[2], y0: p.at[1], y1: p.at[1] + p.size[1], hx: p.size[0] / 2, hz: p.size[2] / 2, c: Math.cos((p.turn ?? 0) * D2R), s: Math.sin((p.turn ?? 0) * D2R) }));
/** What the scene's shadow map covers: a box about `centre`, `reach` to each side across the sun's way, its light standing `from` metres off.
 *  A wall behind the light throws no shadow in the picture, and what lies outside the box is drawn sunlit: the breath follows the picture. */
export interface ShadowBox { centre: THREE.Vector3; reach: number; from: number }
/** Whether the sun at `dir` (unit) reaches the point past the walls. */
export function inSun(walls: readonly Wall[], x: number, y: number, z: number, dir: { x: number; y: number; z: number }, box?: ShadowBox): boolean {
  if (dir.y <= 0) return false;
  let limit = Infinity;
  if (box) {
    const dx = x - box.centre.x, dy = y - box.centre.y, dz = z - box.centre.z, along = dx * dir.x + dy * dir.y + dz * dir.z, flat = Math.hypot(dir.x, dir.z) || 1;
    const across = (dx * dir.z - dz * dir.x) / flat, up = (dy - along * dir.y) / flat;
    if (Math.abs(across) > box.reach || Math.abs(up) > box.reach) return true;
    limit = box.from - along;
  }
  for (const w of walls) {
    /* into the wall's own axes: a turn about y */
    const px = x - w.x, pz = z - w.z, ax = w.c * px - w.s * pz, az = w.s * px + w.c * pz, bx = w.c * dir.x - w.s * dir.z, bz = w.s * dir.x + w.c * dir.z;
    let near = 0, far = Infinity, hit = true;
    for (const [o, d, lo, hi] of [[ax, bx, -w.hx, w.hx], [az, bz, -w.hz, w.hz], [y, dir.y, w.y0, w.y1]] as const) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { hit = false; break; } continue; }
      const a = (lo - o) / d, b = (hi - o) / d;
      near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
      if (near > far) { hit = false; break; }
    }
    if (hit && far > 0.05 && near < limit) return false;
  }
  return true;
}

export interface Breath {
  readonly mesh: THREE.Mesh;
  light(l: OutdoorLight, box?: ShadowBox): void;
  /** the scene's second; `outside`: the eye is under the open sky */
  update(t: number, outside: boolean): void;
  dispose(): void;
}

interface Pawer { x: number; z: number; turn: number; y: number; s: number }
/** A scene with more breathing things than one draw carries keeps the breath and the hooves' powder of those nearest the places the
 *  viewer is set down in, nearest first, until the draw is full: a breath a hundred metres off is less than a pixel (B-66: Berezina's
 *  throng, its wagons and two armies in the field). A scene within the draw keeps all of it, as before. */
export function nearest(data: Peopled, mouths: Mouth[], horses: Pawer[]): { mouths: Mouth[]; horses: Pawer[] } {
  const dust = PAW.strokes * (POWDER + GRAINS);
  if (mouths.reduce((sum, m) => sum + PUFFS[m.kind], 0) + horses.length * dust <= BREATHS) return { mouths, horses };
  const eyes = data.spaces.filter((s) => s.kind !== 'interior').map((s) => s.eye);
  const away = (x: number, z: number): number => eyes.reduce((d, e) => Math.min(d, Math.hypot(x - e[0], z - e[2])), Infinity);
  const all = [...mouths.map((m) => { const p = m.at(0); return { d: away(p.x, p.z), n: PUFFS[m.kind], of: m as Mouth | Pawer }; }),
    ...horses.map((h) => ({ d: away(h.x, h.z), n: dust, of: h as Mouth | Pawer }))].sort((a, b) => a.d - b.d);
  const keep = new Set<Mouth | Pawer>();
  let left = BREATHS;
  for (const one of all) { if (one.n > left) break; left -= one.n; keep.add(one.of); }
  return { mouths: mouths.filter((m) => keep.has(m)), horses: horses.filter((h) => keep.has(h)) };
}

/** The breath and the snow dust of a scene, or nothing where no snow lies or nobody stands in the open. */
export function buildBreath(data: Peopled & Pick<RoomScene, 'fabric'>, day: DayWeather): Breath | null {
  if (!day.snow) return null;
  const { mouths, horses } = nearest(data, mouthsOf(data), (data.clutter ?? []).filter((c: Scatter) => c.kind === 'horse')
    .flatMap((c) => c.at.map(([x, z, turn = 0, y = 0]) => ({ x, z, turn, y, s: c.scale ?? 1 }))).filter((h) => alive(h.y) && !indoors(data.spaces, h.x, h.y + 1, h.z)));
  if (!mouths.length) return null;
  const strokes = horses.length * PAW.strokes, n = mouths.reduce((sum, m) => sum + PUFFS[m.kind], 0) + strokes * (POWDER + GRAINS);
  const at = new Float32Array(n * 4), way = new Float32Array(n * 4), own = new Float32Array(n * 4);
  /* at: the place it leaves from, and whether the sun reaches it; way: which way (x, z), how big, what it is (0 breath, 1 powder, 2 grain);
     own: its period, its phase, how late in it, a number of its own */
  let i = 0;
  const first: number[] = [];
  mouths.forEach((m, j) => {
    first.push(i);
    const p = m.at(0), many = PUFFS[m.kind];
    for (let q = 0; q < many; q++, i++) {
      const step = m.kind === 'horse' ? q >> 1 : q, steps = m.kind === 'horse' ? many >> 1 : many;
      at.set([p.x, p.y, p.z, 1], i * 4); way.set([p.dx, p.dz, m.size, 0], i * 4); own.set([m.period, m.phase, (step / steps) * OUT, wh(j * 1.37 + 2, q * 2.9 + 7)], i * 4);
    }
  });
  const dust = i;
  for (const h of horses) for (let s = 0; s < PAW.strokes; s++) {
    const c = Math.cos(h.turn * D2R), d = Math.sin(h.turn * D2R), hx = 0.15 * h.s * pawSide(h.x, h.z), hz = -0.62 * h.s;
    for (let q = 0; q < POWDER + GRAINS; q++, i++) {
      const side = wh(q * 3.1 + s, h.x + 4) - 0.5, bx = side * 0.9, bz = 1, l = Math.hypot(bx, bz), r = wh(q + 11, s * 5 + h.z);
      at.set([h.x + c * (hx + side * 0.08) + d * hz, h.y + 0.03, h.z - d * (hx + side * 0.08) + c * hz, 1], i * 4);
      way.set([(c * bx + d * bz) / l, (-d * bx + c * bz) / l, h.s, q < POWDER ? 1 : 2], i * 4);
      own.set([PAW.cycle, pawPhase(h.x, h.z), (s + PAW.strike) * PAW.beat + 0.06 * r, r], i * 4);
    }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const aAt = new THREE.InstancedBufferAttribute(at, 4), aWay = new THREE.InstancedBufferAttribute(way, 4);
  g.setAttribute('aAt', aAt); g.setAttribute('aWay', aWay); g.setAttribute('aOwn', new THREE.InstancedBufferAttribute(own, 4));
  g.instanceCount = n;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uT: { value: 0 }, uWind: { value: new THREE.Vector2(...day.wind) }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunK: { value: 1 },
    uTop: { value: new THREE.Color(0x4f7fb8) }, uHorizon: { value: new THREE.Color(0xc9d2d8) },
  }]) as Record<string, THREE.IUniform>;
  uniforms.uPuffs = { value: puffTile() };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uT; uniform vec2 uWind; uniform vec3 uSun; attribute vec4 aAt, aWay, aOwn;
      varying vec2 vQ; varying float vA, vK, vSeed, vLit, vKind, vAgainst;
      #include <fog_pars_vertex>
      void main(){
        float seed = aOwn.w, age = fract(uT / aOwn.x + aOwn.y) * aOwn.x - aOwn.z, kind = aWay.w;
        float life = kind < .5 ? ${LIFE.toFixed(2)} * (.72 + .5 * seed) : kind < 1.5 ? 1.5 + .9 * seed : .45 + .3 * seed, k = clamp(age / life, 0., 1.);
        vec3 p = aAt.xyz, dir = vec3(aWay.x, 0., aWay.y); float size, a;
        vec2 blown = uWind * .5 * age * smoothstep(0., .9, age);
        if (kind < .5) {
          /* the jet slows within a pace; what is left of it hangs, rises and is carried off */
          p += (dir + vec3(0., -.22, 0.)) * (.33 + .16 * seed) * aWay.z * (1. - exp(-3.1 * age));
          p.y += .1 * age * (.6 + .8 * seed);
          p += .05 * k * vec3(sin(seed * 41. + age * 1.9), sin(seed * 23. + age * 1.3), cos(seed * 37. + age * 1.6));
          p.xz += blown;
          size = (.035 + .27 * pow(k, .6)) * aWay.z;
          a = smoothstep(0., .04, k) * pow(1. - k, 1.15) * .85;
        } else if (kind < 1.5) {
          /* the powder a hoof throws back: it spreads low and hangs */
          p += dir * (.25 + .75 * seed) * (1. - exp(-2.6 * age)) + vec3(0., (.12 + .42 * fract(seed * 7.7)) * (1. - exp(-2.2 * age)) - .05 * age, 0.);
          p.xz += blown;
          size = .06 + .3 * pow(k, .6);
          a = smoothstep(0., .04, k) * pow(1. - k, 1.2) * .95;
        } else {
          /* the grains: up, back and down by their weight */
          p += dir * (.7 + 1.5 * seed) * age + vec3(0., (1.1 + 1.5 * fract(seed * 5.3)) * age - 4.9 * age * age, 0.);
          size = .004 + .008 * fract(seed * 9.1) * fract(seed * 9.1);
          a = step(0., p.y - aAt.y + .03) * (1. - k * .3);
        }
        vec4 mvPosition = viewMatrix * vec4(p, 1.);
        /* never a veil on the lens: what comes within arm's reach of the eye thins out */
        vA = age < 0. || age > life ? 0. : a * smoothstep(.3, 1.1, -mvPosition.z);
        vLit = aAt.w; vKind = kind; vQ = position.xy; vK = k; vSeed = seed;
        vAgainst = pow(max(dot(normalize(p - cameraPosition), uSun), 0.), 6.);
        mvPosition.xy += position.xy * size * step(.0001, vA);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      ${PUFF_GLSL}
      uniform float uT, uSunK; uniform vec3 uTop, uHorizon, uSun; varying vec2 vQ; varying float vA, vK, vSeed, vLit, vKind, vAgainst;
      #include <fog_pars_fragment>
      void main(){
        float r = dot(vQ, vQ);
        if (r > 1. || vA < .003) discard;
        /* a soft body with a little of the smoke's fold in it: the finer the older */
        vec2 o = vec2(vSeed * 7.13, vSeed * 3.71 + uT * .02);
        float n = texture2D(uPuffs, vQ * .16 + o).r * .6 + texture2D(uPuffs, vQ * .41 - o.yx).r * .4;
        float a = vKind > 1.5 ? vA : vA * (1. - r) * (1. - r) * mix(1., smoothstep(.2 + .3 * vK, .75, n) * 1.5, .75);
        vec3 air = mix(uHorizon, uTop, .45), sky = mix(air, dot(air, vec3(.2126, .7152, .0722)) * (vKind < .5 ? vec3(.86, .98, 1.24) : vec3(.78, .98, 1.4)), .85), sun = mix(vec3(1., .66, .38), vec3(1., .95, .87), smoothstep(0., .35, uSun.y)) * uSunK * smoothstep(-.03, .06, uSun.y);
        vec3 col = sky * .95 + sun * vLit * (.3 + 1.05 * vAgainst);
        /* at night a breath is a little lit by whatever lamp is near: thin and pale, never darker than the air behind it */
        float night = 1. - smoothstep(.015, .09, dot(air, vec3(.2126, .7152, .0722)));
        col = mix(col, max(col, vec3(.2, .185, .165)), night); a *= mix(1., .4, night);
        gl_FragColor = vec4(col, min(1., a * (1. + .25 * vLit * vAgainst)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  pawing.value = 1;
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'Пар дыхания'; mesh.frustumCulled = false; mesh.renderOrder = 7;
  const walls = wallsOf(data.fabric.parts), sun = new THREE.Vector3(0, 1, 0), moving = mouths.map((m, j) => ({ m, j })).filter(({ m }) => m.goes), standing = mouths.map((m, j) => ({ m, j, drawn: NaN })).filter(({ m }) => m.kind === 'crowd');
  aAt.setUsage(THREE.DynamicDrawUsage); aWay.setUsage(THREE.DynamicDrawUsage);
  return {
    mesh,
    light(l, box) {
      sun.copy(l.sun).normalize();
      (uniforms.uSun!.value as THREE.Vector3).copy(sun); uniforms.uSunK!.value = l.sunK; (uniforms.uTop!.value as THREE.Color).copy(l.top); (uniforms.uHorizon!.value as THREE.Color).copy(l.horizon);
      mouths.forEach((m, j) => { const o = first[j]!, lit = inSun(walls, at[o * 4]!, at[o * 4 + 1]!, at[o * 4 + 2]!, sun, box) ? 1 : 0; for (let q = 0; q < PUFFS[m.kind]; q++) at[(o + q) * 4 + 3] = lit; });
      for (let q = dust; q < n; q += POWDER + GRAINS) { const lit = inSun(walls, at[q * 4]!, at[q * 4 + 1]! + 0.3, at[q * 4 + 2]!, sun, box) ? 1 : 0; for (let e = 0; e < POWDER + GRAINS; e++) at[(q + e) * 4 + 3] = lit; }
      aAt.needsUpdate = true;
    },
    update(t, outside) {
      mesh.visible = outside;
      if (!outside) return;
      uniforms.uT!.value = t;
      for (const { m, j } of moving) {
        const o = first[j]!, many = PUFFS[m.kind];
        for (let q = 0; q < many; q++) {
          const age = Math.max(0, ageOf(t, m.period, m.phase, own[(o + q) * 4 + 2]!));
          /* where the mouth was when this puff left it */
          const p = m.at(t - age), side = m.kind === 'horse' ? ((q & 1) - 0.5) * 0.085 * m.size / 1.7 : 0;
          at[(o + q) * 4] = p.x - p.dz * side; at[(o + q) * 4 + 1] = p.y; at[(o + q) * 4 + 2] = p.z + p.dx * side;
          way[(o + q) * 4] = p.dx - p.dz * side * 3; way[(o + q) * 4 + 1] = p.dz + p.dx * side * 3;
        }
      }
      /* one of the crowd breathes out the way the head is turned: reckoned once for each breath */
      let anew = moving.length > 0;
      for (const s of standing) {
        const { m, j } = s, drawn = Math.floor(t / m.period + m.phase);
        if (drawn === s.drawn) continue;
        s.drawn = drawn; anew = true;
        const o = first[j]!, p = m.at((drawn - m.phase) * m.period + OUT / 2);
        for (let q = o; q < o + PUFFS.crowd; q++) { at[q * 4] = p.x; at[q * 4 + 1] = p.y; at[q * 4 + 2] = p.z; way[q * 4] = p.dx; way[q * 4 + 1] = p.dz; }
      }
      if (anew) { aAt.needsUpdate = true; aWay.needsUpdate = true; }
    },
    dispose() { pawing.value = 0; mesh.removeFromParent(); g.dispose(); material.dispose(); puffTile().dispose(); },
  };
}
