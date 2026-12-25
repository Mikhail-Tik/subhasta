/* field3d/room/land.ts — the ground of the 1:1 scenes near by: grass that stands. fabric.ts leaves here the plan of what it has built
   (which cells of the ground are turf, at what height, of what colour, and what lies on them), the roads and the water are taken out
   of it, and one instanced draw plants tufts round the eye wherever turf is left. A tuft belongs to its place in the world, not to the
   eye: walk away and come back, the same grass is there. The wind that bends it is the scene's. */

import * as THREE from 'three';
import { dryness } from '../../core/season';
import type { Fabric, FabricPart, Material, Road, RoomScene, Water } from '../../types/sandbox';
import { bendsOf, sheet } from './shore';
import { noise2 } from './wind';

type V3 = [number, number, number];

/** how dry the scene's meadow is (core/season.ts dryness), set with the scene's outdoors and read by the ground and by the standing
 *  grass: one scene is open at a time */
export const straw = { value: 0 };
const NOISE_GLSL = /* glsl */ `
float swH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float swN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(swH(i), swH(i + vec2(1., 0.)), f.x), mix(swH(i + vec2(0., 1.)), swH(i + vec2(1., 1.)), f.x), f.y); }`;
/** GLSL: bare ground that people, horses and carts have gone over — damp hollows, pale dust, wheel tracks two by two, footprints, straw
 *  and chips — for the open earth of a scene (fabric.ts) and for its dirt roads (streets.ts). Takes the earth's colour and gives it
 *  back; `w`: how damp (a damp place shines a little). `eye`: the distance to the eye, m: what is smaller than a pixel is not drawn.
 *  `carts` 0..1: how far wheels leave their own tracks (a road has its ruts already). The places are ours, by a fixed noise. */
export const TRODDEN_GLSL = /* glsl */ `
${NOISE_GLSL}
/* the tracks of carts that went one way: a wavering line now and then, two wheels 1.44 m apart, lost where the ground is hard */
float cartTracks(vec2 p, float a, float seed) {
  vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * p; q.x += 5. * (swN(q.yy * .021 + seed) - .5) + 1.6 * (swN(q.yy * .083 + seed) - .5);
  float lane = floor(q.x / 7.), x = q.x - (lane + .5) * 7. - 3.4 * (swH(vec2(lane, seed)) - .5);
  return smoothstep(.12, .04, abs(abs(x) - .72)) * smoothstep(.42, .62, swN(vec2(lane * 7.3 + seed, q.y * .06)));
}
vec4 trodden(vec3 c, vec2 p, float eye, float carts) {
  float broad = swN(p * .11 + 3.), mid = swN(p * .47 + 11.), n = broad * .62 + mid * .38;
  float damp = smoothstep(.57, .7, n), dust = smoothstep(.44, .28, n), wide = 1. - .7 * smoothstep(40., 160., eye);
  c *= mix(vec3(1.), vec3(.6, .57, .55), damp * wide) * mix(vec3(1.), vec3(1.24, 1.2, 1.12), dust * wide);
  float line = smoothstep(55., 18., eye) * carts;
  if (line > 0.) c *= 1. - .34 * line * min(1., cartTracks(p, .35, 3.) + cartTracks(p, 1.9, 17.));
  float close = smoothstep(17., 6., eye);
  if (close > 0.) {
    /* soles and hoofs: a shallow print here and there, its far edge catching the light */
    vec2 g = p / .62, i = floor(g), h = vec2(swH(i + 5.), swH(i + 9.)), d = (fract(g) - .25 - .5 * h) * .62; float t = 6.2832 * swH(i + 1.);
    d = mat2(cos(t), sin(t), -sin(t), cos(t)) * d; float foot = length(d / vec2(.055, .13));
    c *= 1. - close * step(.45, swH(i + 21.)) * (.26 * smoothstep(1., .55, foot) - .12 * smoothstep(1.35, 1.1, foot) * smoothstep(.85, 1.05, foot));
    /* straw and chips, thicker by places */
    float litter = smoothstep(.36, .7, swN(p * .31 + 47.) * .6 + swN(p * 1.7 + 3.) * .4);
    for (int k = 0; k < 2; k++) {
      vec2 s = p / .15 + float(k) * 7.7, j = floor(s); float a = 6.2832 * swH(j + 2.), l = .25 + .3 * swH(j + 4.);
      vec2 e = (fract(s) - .5) - .3 * (vec2(swH(j + 6.), swH(j + 8.)) - .5); e = mat2(cos(a), sin(a), -sin(a), cos(a)) * e;
      float stalk = smoothstep(.055, .03, abs(e.x)) * smoothstep(l, l - .06, abs(e.y)) * step(swH(j + 13.), .06 + .42 * litter);
      c = mix(c, vec3(.2, .15, .066) * (.55 + .75 * swH(j + 15.)), stalk * close * .75);
    }
  }
  return vec4(c, damp * wide);
}`;
/** GLSL: what grows at a place of a meadow — one rule for the painted ground (fabric.ts) and for the blades that stand on it. `near`
 *  0..1: how finely the ground is seen; what is smaller than a pixel melts into its mean. x: how rank the sward is (0 cropped or trodden,
 *  1 a thick clump), y: how dry, z: how bare. Its places are ours, by a fixed noise of the ground. */
export const SWARD_GLSL = /* glsl */ `
uniform float uStraw;
${NOISE_GLSL}
vec3 sward(vec2 p, float near) {
  float broad = swN(p * .021 + 2.), mid = swN(p * .12 + 8.), small = mix(.5, swN(p * .46 + 5.), near);
  /* a thick place ends in single tussocks, not along a line */
  float ragged = (swN(p * 1.15 + 3.) - .5) * .17 * near;
  float rank = smoothstep(.5, .62, broad * .16 + mid * .46 + small * .38 + ragged), bare = smoothstep(.62, .7, swN(p * .058 + 31.) * .66 + small * .34);
  float at = swN(p * .029 + 21.) * .3 + swN(p * .14 + 40.) * .42 + mix(.5, swN(p * .61 + 13.), near) * .28, line = .7 - .24 * uStraw;
  return vec3(rank * (1. - bare), smoothstep(line - .05, line + .08, at) * (.55 + .45 * uStraw), bare);
}
/* what it does to the green of the turf */
vec3 swardTint(vec3 s) {
  vec3 c = mix(vec3(1.12, 1.03, .92), vec3(.6, .76, .5), s.x);
  c = mix(c, vec3(3., 1.72, 2.5) * mix(1., .8, s.x), s.y * .82);
  return mix(c, vec3(1.8, .95, 1.8), s.z * .85);
}
/* the tussocks of a meadow as heights about nought: knee-wide clumps and the lay of the blades across them; px: how many metres of the
   ground a pixel covers — what is finer than that is left out, so nothing shimmers from the air */
float tussocks(vec2 p, float px) {
  vec2 lay = mat2(.8, .6, -.6, .8) * p + .45 * swN(p * .4 + 6.);
  return (swN(p * 1.15 + 3.) - .5) * .62 * smoothstep(.6, .2, px) + (swN(lay * vec2(4.3, 2.7)) - .5) * .42 * smoothstep(.17, .05, px)
       + (swN(p * .37 + 19.) - .5) * .4 * smoothstep(1.8, .6, px);
}`;

/** Earth trodden bare on the turf (L-72): the part of the scene's data it stands for, its triangles, how far each corner is from the edge
 *  (0 at the edge; the turf comes in over the last metre or, on a small patch, over a part of it: streets.ts `vRim`), its shade. */
export interface Tread { part: FabricPart; pos: number[]; rim: number[]; shade: number[] }
/** The thin sheets of earth a scene lays on its turf, as they are drawn: not a rug with straight sides, its top flickering through the
 *  grass it is level with, but a worn place with an uneven outline, spread a finger above the turf with the roads' own earth. Pure (tests/tread.test.ts). */
export function treadsOf(fabric: Pick<Fabric, 'parts'>): Tread[] {
  const turfs = fabric.parts.filter((p) => p.kind === 'box' && p.material === 'grass' && !p.turn && Math.min(p.size[0], p.size[2]) >= 8);
  return fabric.parts.flatMap((part, order): Tread[] => {
    if (part.kind !== 'box' || part.material !== 'earth' || part.dress || part.size[1] > 0.08 || Math.min(part.size[0], part.size[2]) < 1.2) return [];
    const a = ((part.turn ?? 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), hu = part.size[0] / 2, hv = part.size[2] / 2, top = part.at[1] + part.size[1], small = Math.min(hu, hv);
    const world = (u: number, v: number): [number, number] => [part.at[0] + u * c + v * s, part.at[2] - u * s + v * c];
    const under = turfs.filter((t) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).every(([i, j]) => { const [x, z] = world(i * hu, j * hv); return Math.abs(x - t.at[0]) <= t.size[0] / 2 && Math.abs(z - t.at[2]) <= t.size[2] / 2; }))
      .map((t) => t.at[1] + t.size[1]).filter((y) => top - y > -0.006 && top - y < 0.08);
    if (!under.length) return [];
    const turf = Math.max(...under), scale = Math.min(1.7, Math.max(0.3, small * 0.62)), amp = Math.min(0.26 * small, 1.1), round = Math.min(0.6 * small, 2.5), high = Math.max(top, turf + 0.008) + order * 0.00001;
    /* the outline: the rectangle a little outward, its corners round, its sides wavering */
    const edge: { u: number; v: number; ou: number; ov: number }[] = [], put = (u: number, v: number, ou: number, ov: number): void => {
      const [x, z] = world(u, v), out = 0.42 * scale + amp * (1.5 * (noise2(x * 0.31 + 3, z * 0.31) - 0.5) + 0.8 * (noise2(x * 1.05, z * 1.05 + 5) - 0.5));
      edge.push({ u: u + ou * out, v: v + ov * out, ou, ov });
    };
    for (const [ou, ov, tu, tv] of [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1]] as const) {
      const half = (tu ? hu : hv) - round, away = ou ? hu : hv;
      for (let q = -half; q < half;) { const u = ou * away + tu * q, v = ov * away + tv * q, [x, z] = world(u, v); put(u, v, ou, ov); q += Math.min(6, Math.max(0.35, 0.035 * Math.hypot(x, z))); }
      for (let k = 0; k <= 5; k++) { const t = (k / 6) * (Math.PI / 2), ru = ou * Math.cos(t) + tu * Math.sin(t), rv = ov * Math.cos(t) + tv * Math.sin(t); put(ou * (away - round) + tu * half + ru * round, ov * (away - round) + tv * half + rv * round, ru, rv); }
    }
    /* from the edge in to where the earth is whole, and on to the middle line */
    const lu = Math.max(0, hu - small), lv = Math.max(0, hv - small), rows = edge.map((e) => {
      const at = [[e.u, e.v, 0], [e.u - e.ou * 0.5 * scale, e.v - e.ov * 0.5 * scale, 0.5], [e.u - e.ou * 1.05 * scale, e.v - e.ov * 1.05 * scale, 1.05], [Math.max(-lu, Math.min(lu, e.u)), Math.max(-lv, Math.min(lv, e.v)), 3]] as const;
      return at.map(([u, v, rim]) => { const [x, z] = world(u, v); return { p: [x, rim === 0 ? turf + 0.004 : rim === 0.5 ? (turf + 0.004 + high) / 2 : high, z] as V3, rim, shade: 0.9 + 0.16 * noise2(x * 0.4 + 8, z * 0.4) }; });
    });
    const out: Tread = { part, pos: [], rim: [], shade: [] };
    const tri = (...q: (typeof rows)[number]): void => {
      const [a0, b0, c0] = q as [(typeof rows)[number][number], (typeof rows)[number][number], (typeof rows)[number][number]], area = (b0.p[2] - a0.p[2]) * (c0.p[0] - a0.p[0]) - (b0.p[0] - a0.p[0]) * (c0.p[2] - a0.p[2]);
      if (Math.abs(area) < 1e-6) return;
      /* seen from above, whichever way the outline runs */
      for (const w of area > 0 ? [a0, b0, c0] : [a0, c0, b0]) { out.pos.push(...w.p); out.rim.push(w.rim); out.shade.push(w.shade); }
    };
    for (let i = 0; i < rows.length; i++) { const p = rows[i]!, q = rows[(i + 1) % rows.length]!; for (let k = 0; k < 3; k++) { tri(p[k]!, q[k]!, p[k + 1]!); tri(q[k]!, q[k + 1]!, p[k + 1]!); } }
    return [out];
  });
}

/** The plan of a scene's turf: cells `cell` metres wide from (x0, z0); a cell holds the turf's height (NaN: none) and its colour. */
export interface Plan { x0: number; z0: number; cell: number; nx: number; nz: number; top: Float32Array; tint: Float32Array; turf: number }

const built = new WeakMap<Fabric, ReadonlyMap<Material, THREE.BufferGeometry>>();
/** fabric.ts: the merged geometry of every material, kept until the scene's outdoors are built */
export const notePlan = (fabric: Fabric, geometries: ReadonlyMap<Material, THREE.BufferGeometry>): void => { built.set(fabric, geometries); };

/** every cell whose middle lies in a triangle (seen from above), with the triangle's height there */
function eachCell(p: ArrayLike<number>, i: number, plan: Plan, visit: (c: number, y: number) => void): void {
  const ax = p[i]!, ay = p[i + 1]!, az = p[i + 2]!, bx = p[i + 3]!, by = p[i + 4]!, bz = p[i + 5]!, cx = p[i + 6]!, cy = p[i + 7]!, cz = p[i + 8]!;
  const det = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
  if (Math.abs(det) < 1e-6) return;
  const { x0, z0, cell, nx, nz } = plan;
  const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / cell - 0.5)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / cell - 0.5));
  const j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / cell - 0.5)), j1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - z0) / cell - 0.5));
  for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) {
    const x = x0 + (k + 0.5) * cell - ax, z = z0 + (j + 0.5) * cell - az, u = (x * (cz - az) - (cx - ax) * z) / det, v = ((bx - ax) * z - x * (bz - az)) / det;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) visit(j * nx + k, ay + u * (by - ay) + v * (cy - ay));
  }
}

const nearLine = (line: Road['line'], x: number, z: number): number => {
  let d = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1]!, [bx, bz] = line[i]!, l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l));
    d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)));
  }
  return d;
};

/** a pond is round-cornered in its rectangle (water.ts): the grass stands in the corners */
const offCorner = ([x0, x1, z0, z1]: readonly number[], x: number, z: number): boolean =>
  Math.abs((2 * x - x0! - x1!) / (x1! - x0!)) ** 2.7 + Math.abs((2 * z - z0! - z1!) / (z1! - z0!)) ** 2.7 > 0.82;

/** The turf about the places one can walk to. */
export function planOf(data: RoomScene, geometries: ReadonlyMap<Material, THREE.BufferGeometry>): Plan | null {
  const turf = geometries.get('grass'), open = data.spaces.filter((s) => s.kind !== 'interior');
  if (!turf || !open.length) return null;
  const b = open.reduce((m, s) => [Math.min(m[0]!, s.bounds[0]), Math.max(m[1]!, s.bounds[1]), Math.min(m[2]!, s.bounds[2]), Math.max(m[3]!, s.bounds[3])], [Infinity, -Infinity, Infinity, -Infinity]);
  const pad = 16, w = b[1]! - b[0]! + 2 * pad, d = b[3]! - b[2]! + 2 * pad, cell = Math.max(0.4, Math.max(w, d) / 480), nx = Math.ceil(w / cell), nz = Math.ceil(d / cell);
  const plan: Plan = { x0: b[0]! - pad, z0: b[2]! - pad, cell, nx, nz, top: new Float32Array(nx * nz).fill(NaN), tint: new Float32Array(nx * nz * 3).fill(1), turf: 0 };
  const flat = (g: THREE.BufferGeometry): THREE.BufferGeometry => (g.index ? g.toNonIndexed() : g);
  const g = flat(turf), pos = g.getAttribute('position').array, col = g.getAttribute('color').array;
  for (let i = 0; i < pos.length; i += 9) eachCell(pos, i, plan, (c, y) => { if (!(plan.top[c]! >= y)) { plan.top[c] = y; plan.tint.set([col[i]!, col[i + 1]!, col[i + 2]!], c * 3); } });
  /* whatever lies on the turf or stands on it within a man's height of the ground: a path, a floor, a wall's foot, a cart */
  for (const [name, geometry] of geometries) if (name !== 'grass' && name !== 'glass') {
    const f = flat(geometry), p = f.getAttribute('position').array;
    for (let i = 0; i < p.length; i += 9) eachCell(p, i, plan, (c, y) => { if (y > plan.top[c]! - 0.03 && y < plan.top[c]! + 1.6) plan.top[c] = NaN; });
    if (f !== geometry) f.dispose();
  }
  if (g !== turf) g.dispose();
  /* no tuft on trodden earth, but at its worn edge */
  for (const t of treadsOf(data.fabric)) for (let i = 0; i < t.pos.length; i += 9) if (t.rim[i / 3]! + t.rim[i / 3 + 1]! + t.rim[i / 3 + 2]! > 1.2) eachCell(t.pos, i, plan, (c, y) => { if (Math.abs(y - plan.top[c]!) < 0.1) plan.top[c] = NaN; });
  const spots = [...data.items.map((i) => [i.at[0], i.at[2]] as const), ...(data.clutter ?? []).flatMap((s) => s.at.map((a) => [a[0], a[1]] as const))];
  const bends = bendsOf(data);
  for (let j = 0; j < nz; j++) for (let k = 0; k < nx; k++) {
    const c = j * nx + k, y = plan.top[c]!, x = plan.x0 + (k + 0.5) * cell, z = plan.z0 + (j + 0.5) * cell;
    if (Number.isNaN(y)) continue;
    if ((data.roads ?? []).some((r) => Math.abs((r.y ?? 0) - y) < 0.6 && nearLine(r.line, x, z) < r.width / 2 + (r.surface === 'dirt' && !r.kerbs ? -0.3 : 0.15))
      || (data.water ?? []).some((w) => {
        const bend = bends.get(w.id), flat = w.bounds[1] - w.bounds[0] > w.bounds[3] - w.bounds[2], u = x - (bend && !flat ? bend(z) : 0), v = z - (bend && flat ? bend(x) : 0);
        return w.level > y - 0.15 && u > w.bounds[0] - 0.4 && u < w.bounds[1] + 0.4 && v > w.bounds[2] - 0.4 && v < w.bounds[3] + 0.4 && !(w.kind === 'pond' && offCorner(w.bounds, x, z));
      })
      || spots.some(([sx, sz]) => Math.abs(sx - x) < 0.45 && Math.abs(sz - z) < 0.45)) plan.top[c] = NaN;
    else plan.turf += cell * cell;
  }
  return plan;
}

/** how many tufts on a side of the square about the eye, how far apart (m), how many blades each */
const SIDE = 118, STEP = 0.25, BLADES = 7;

export interface Turf { mesh: THREE.Mesh; draws: number; update(t: number): void; dispose(): void }

/** The standing grass of a scene, one draw; null where there is no turf to speak of. `dry` 0..1: the season's straw among the green. */
export function buildTurf(data: RoomScene, wind: [number, number], dry: number, gust: string): Turf | null {
  const [, month = 6, day = 21] = (/-(\d\d)-(\d\d)$/.exec(data.date) ?? []).map(Number);
  straw.value = dryness(month * 30.4 - 30 + day);
  const geometries = built.get(data.fabric), plan = geometries ? planOf(data, geometries) : null;
  built.delete(data.fabric);
  if (!plan || plan.turf < 30) return null;
  const cells = new Float32Array(plan.nx * plan.nz * 4);
  plan.top.forEach((y, c) => cells.set([Number.isNaN(y) ? -1e4 : y, plan.tint[c * 3]!, plan.tint[c * 3 + 1]!, plan.tint[c * 3 + 2]!], c * 4));
  const map = new THREE.DataTexture(cells, plan.nx, plan.nz, THREE.RGBAFormat, THREE.FloatType);
  map.needsUpdate = true;
  const g = new THREE.InstancedBufferGeometry(), pos: number[] = [], blade: number[] = [];
  for (let b = 0; b < BLADES; b++) { pos.push(-1, 0, 0, 1, 0, 0, 0, 1, 0); blade.push(b, b, b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('aBlade', new THREE.Float32BufferAttribute(blade, 1));
  g.instanceCount = SIDE * SIDE;
  const uniforms = { uT: { value: 0 }, uPlan: { value: map }, uRect: { value: new THREE.Vector3(plan.x0, plan.z0, plan.cell) }, uWind: { value: new THREE.Vector2(...wind) }, uDry: { value: dry }, uStraw: straw };
  const material = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.2 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aBlade; uniform float uT, uDry; uniform sampler2D uPlan; uniform vec3 uRect; uniform vec2 uWind; varying vec3 vTurf;
        ${gust}
        ${SWARD_GLSL}
        float tHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float tNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(tHash(i), tHash(i + vec2(1., 0.)), f.x), mix(tHash(i + vec2(0., 1.)), tHash(i + vec2(1., 1.)), f.x), f.y); }`)
      .replace('#include <begin_vertex>', `
        /* the tuft's own cell of the world, wrapped about the eye */
        float id = float(gl_InstanceID); vec2 grid = vec2(mod(id, ${SIDE}.), floor(id / ${SIDE}.)) - ${SIDE / 2}.;
        vec2 cellId = floor(cameraPosition.xz / ${STEP}) + grid;
        vec2 h2 = vec2(tHash(cellId), tHash(cellId + 17.3)), at = (cellId + h2) * ${STEP};
        ivec2 pc = ivec2(floor((at - uRect.xy) / uRect.z)), size = textureSize(uPlan, 0);
        vec4 here = pc.x < 0 || pc.y < 0 || pc.x >= size.x || pc.y >= size.y ? vec4(-1e4, 1., 1., 1.) : texelFetch(uPlan, pc, 0);
        float far = distance(at, cameraPosition.xz), above = cameraPosition.y - here.x;
        float keep = here.x < -9e3 ? 0. : smoothstep(${(SIDE * STEP * 0.5).toFixed(2)}, ${(SIDE * STEP * 0.28).toFixed(2)}, far) * smoothstep(14., 5., above);
        float lush = tNoise(at * .55) * .65 + tNoise(at * 2.3 + 9.) * .35, b1 = tHash(cellId + aBlade * 3.7 + 5.), b2 = tHash(cellId - aBlade * 5.1 + 2.);
        float a = b1 * 6.2832;
        /* cropped and trodden short in one place, a thick clump to the knee in another; now and then a stalk gone to seed over the rest */
        vec3 sw = sward(at, 1.);
        float grew = (.035 + .1 * lush * lush + .04 * b2) * (1. - .75 * sw.z) + .24 * sw.x * (.45 + .55 * b1);
        float stalk = step(.955, tHash(cellId * 1.7 + aBlade)) * (.35 + .65 * max(sw.x, sw.y)) * (1. - sw.z);
        float tall = mix(grew, .24 + .3 * b1, stalk) * keep, lean = (.25 + .6 * b2) * tall * (1. - .7 * stalk);
        vec2 dir = vec2(cos(a), sin(a)), root = at + dir * .1 * sqrt(b2);
        /* a blade turns its breadth to the eye, wider afar so that it is not lost between the pixels */
        vec2 look = normalize(root - cameraPosition.xz + 1e-4), across = vec2(-look.y, look.x) * (.003 + .0009 * far) * (1. - .45 * stalk) * keep;
        vec2 xz = root + across * position.x + dir * lean * position.y;
        float tl = uT - dot(at, uWind) * .12;
        xz += uWind * position.y * tall * (.35 * gust(tl) + .22 * sin(tl * 2.1 + h2.x * 6.3));
        vec3 transformed = keep > 0. ? vec3(xz.x, here.x + tall * position.y, xz.y) : vec3(0., -1e3, 0.);
        /* the colour of the turf below, darker at the root, paler and drier at the tip; now and then a straw */
        float macro = .55 * tNoise(at * .017) + .3 * tNoise(at * .052 + 7.3) + .15 * tNoise(at * .19 + 3.1);
        vec3 green = vec3(.086, .128, .032) * here.yzw * (.82 + .34 * macro) * mix(vec3(.9, 1.02, .9), vec3(1.14, 1.06, .78), smoothstep(.42, .78, macro)) * swardTint(sw);
        vec3 hay = mix(green * 1.6, vec3(.2, .175, .08), .6);
        vTurf = mix(green * mix(.62, 1.5, position.y) * (.85 + .3 * b1), hay * mix(.5, 1., position.y), max(stalk, step(1. - .05 - .3 * uDry - .22 * sw.y, b2)) * .8);`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTurf;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vTurf;')
      /* grass is lit as the ground it stands on */
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  material.customProgramCacheKey = () => 'room-turf';
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'Трава'; mesh.userData.soft = true; mesh.frustumCulled = false; mesh.receiveShadow = true;
  return { mesh, draws: 1, update(t) { uniforms.uT.value = t; }, dispose() { g.dispose(); material.dispose(); map.dispose(); } };
}

/** The land of a scene given as a block — a plateau tens of metres high — has slopes, not walls: its top keeps the given outline, the
 *  sides run out below it and are cut by gullies. About the block's middle, its foot at −h/2 (as a box is). Not indexed. */
export function plateauGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const rows = 9, step = Math.max(14, Math.max(w, d) / 34), out: [number, number, number, number][] = [];
  const nx = Math.max(4, Math.round(w / step)), nz = Math.max(4, Math.round(d / step));
  for (let i = 0; i < nx; i++) out.push([-w / 2 + (w * i) / nx, -d / 2, 0, -1]);
  for (let i = 0; i < nz; i++) out.push([w / 2, -d / 2 + (d * i) / nz, 1, 0]);
  for (let i = 0; i < nx; i++) out.push([w / 2 - (w * i) / nx, d / 2, 0, 1]);
  for (let i = 0; i < nz; i++) out.push([-w / 2, d / 2 - (d * i) / nz, -1, 0]);
  const n = out.length, pos: number[] = [], idx: number[] = [];
  out.forEach(([x, z, ox, oz], i) => {
    /* at a corner the slope runs out along the diagonal */
    const [, , px, pz] = out[(i + n - 1) % n]!, dx = ox + px, dz = oz + pz, l = Math.max(1, Math.hypot(dx, dz) / Math.SQRT2);
    const gully = 0.5 + 0.5 * Math.sin(i * 0.9 + 1.7 * Math.sin(i * 0.37)), run = h * (1.25 + 0.5 * gully);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows, k = t ** 1.25 - 0.1 * gully * Math.sin(Math.PI * t);
      pos.push(x + ((dx / l) / (px === ox && pz === oz ? 2 : 1)) * run * k, h / 2 - h * (0.5 - 0.5 * Math.cos(Math.PI * t)), z + ((dz / l) / (px === ox && pz === oz ? 2 : 1)) * run * k);
    }
  });
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const a = i * (rows + 1) + j, b = ((i + 1) % n) * (rows + 1) + j;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const side = g.toNonIndexed(); g.dispose();
  const top = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(0, h / 2, 0).toNonIndexed(), join = new THREE.BufferGeometry();
  for (const k of ['position', 'normal']) join.setAttribute(k, new THREE.Float32BufferAttribute([...side.getAttribute(k).array, ...top.getAttribute(k).array], 3));
  side.dispose(); top.dispose();
  return join;
}

/** what goes on beyond a scene: turf, trodden earth, snow, a town's paving */
const GOES_ON = ['grass', 'earth', 'snow', 'cobble'] as const;
type Lasting = (typeof GOES_ON)[number];
const lasting = (m: Material): m is Lasting => (GOES_ON as readonly Material[]).includes(m);
/** The country beyond the scene's own ground: where its largest level sheet of turf, earth, snow or paving ends within sight, a ring goes on from its
 *  edge at the same height, far enough to be lost in the haze, or up to the town that stands on the horizon (`proxy`). It goes round what lies beside the
 *  sheet at its level or under it (a canal, a railway's bed, the farther quay), never over it. Not indexed; `like` is the sheet. */
export function apronOf(parts: readonly FabricPart[], proxy?: number, water: readonly Water[] = []): { material: Lasting; geometry: THREE.BufferGeometry; like: FabricPart } | null {
  /* a court of a building is ground already; a bed or a path is not */
  const sheets = parts.filter((p) => p.kind === 'box' && lasting(p.material) && p.size[1] < 1 && !p.turn && Math.min(p.size[0], p.size[2]) >= 45 && p.size[0] * p.size[2] >= 4000);
  const base = sheets.reduce<FabricPart | null>((m, p) => (!m || p.size[0] * p.size[2] > m.size[0] * m.size[2] ? p : m), null);
  if (!base || Math.min(base.size[0], base.size[2]) > 1200) return null;
  const y = base.at[1] + base.size[1], hole = [base.at[0] - base.size[0] / 2, base.at[0] + base.size[0] / 2, base.at[2] - base.size[2] / 2, base.at[2] + base.size[2] / 2] as [number, number, number, number];
  const beside: (readonly [number, number, number, number])[] = [
    ...parts.filter((p) => p !== base && p.kind === 'box' && p.size[1] < 1 && !p.turn && Math.min(p.size[0], p.size[2]) >= 8 && p.at[1] + p.size[1] < y + 0.02)
      .map((p) => [p.at[0] - p.size[0] / 2, p.at[0] + p.size[0] / 2, p.at[2] - p.size[2] / 2, p.at[2] + p.size[2] / 2] as const),
    ...water.filter((q) => q.level < y - 0.05).map((q) => q.bounds)];
  for (let grown = true; grown;) {
    grown = false;
    for (const [a, b, c, e] of beside) {
      if (a > hole[1] + 3 || b < hole[0] - 3 || c > hole[3] + 3 || e < hole[2] - 3 || (a >= hole[0] && b <= hole[1] && c >= hole[2] && e <= hole[3])) continue;
      hole[0] = Math.min(hole[0], a); hole[1] = Math.max(hole[1], b); hole[2] = Math.min(hole[2], c); hole[3] = Math.max(hole[3], e); grown = true;
    }
  }
  const w = hole[1] - hole[0], d = hole[3] - hole[2], x0 = (hole[0] + hole[1]) / 2, z0 = (hole[2] + hole[3]) / 2, far = proxy ? proxy * 0.93 : 1500, n = 72, pos: number[] = [];
  const inner = (i: number): V3 => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = Math.min(w / 2 / Math.max(1e-6, Math.abs(c)), d / 2 / Math.max(1e-6, Math.abs(s))); return [x0 + c * k, y, z0 + s * k]; };
  const outer = (i: number): V3 => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * far, y, Math.sin(a) * far]; };
  /* the sheet's corners are points of the ring, or it would cut across them */
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => (((Math.atan2(sz! * d, sx! * w) / (Math.PI * 2) + 1) % 1) * n));
  const at = [...Array.from({ length: n }, (_, i) => i), ...corners].sort((a, b) => a - b);
  at.forEach((a, i) => {
    const b = i + 1 < at.length ? at[i + 1]! : n, p = inner(a), q = inner(b), r = outer(a), t = outer(b);
    if (b - a < 1e-6 || Math.hypot(p[0], p[2]) >= far || Math.hypot(q[0], q[2]) >= far) return;
    pos.push(...p, ...q, ...r, ...q, ...t, ...r);
  });
  const count = pos.length / 3;
  return { like: base, material: base.material as Lasting, geometry: sheet(pos, Array.from({ length: count * 3 }, (_, i) => (i % 3 === 1 ? 1 : 0))) };
}

/** The height of a mound's ground at a place (the rings of moundGeometry, fabric.ts), or null beyond its foot. */
export function moundAt(hill: FabricPart, x: number, z: number): number | null {
  const [w, h, d] = hill.size, u = ((x - hill.at[0]) * 2) / w, v = ((z - hill.at[2]) * 2) / d, r = Math.hypot(u, v), a = Math.atan2(v, u);
  if (r >= 1) return null;
  const lump = (k: number): number => 1 + (0.07 * Math.sin(3 * a + 1.3) + 0.04 * Math.sin(7 * a + 0.4)) * Math.sin(Math.PI * k);
  const ring = (i: number): number => h * (i ? lump(i / 12) : 1) * (0.5 + 0.5 * Math.cos((Math.PI * i) / 12)), i = Math.floor(r * 12);
  return hill.at[1] + ring(i) + (ring(i + 1) - ring(i)) * (r * 12 - i);
}

/** The level crown laid on a hill (a square of turf on a mound) meets the hill's slope in a gentle fall, not in a wall: a rim from the
 *  square's edge out to the ground under it. */
export function brimsOf(parts: readonly FabricPart[]): { material: 'grass' | 'earth'; geometry: THREE.BufferGeometry }[] {
  const out: { material: 'grass' | 'earth'; geometry: THREE.BufferGeometry }[] = [];
  for (const p of parts) {
    if (p.kind !== 'box' || p.turn || (p.material !== 'grass' && p.material !== 'earth') || p.size[1] < 0.5 || p.size[1] > 4 || Math.min(p.size[0], p.size[2]) < 20) continue;
    const [w, h, d] = p.size, top = p.at[1] + h, hill = parts.find((q) => q.kind === 'mound' && !q.turn && q.material === p.material && Math.min(q.size[0], q.size[2]) > 3 * Math.max(w, d)
      && Math.hypot(q.at[0] - p.at[0], q.at[2] - p.at[2]) < Math.max(w, d) && Math.abs(q.at[1] + q.size[1] - top) < h);
    if (!hill) continue;
    const n = 96, rows = 6, grid: V3[][] = [];
    for (let i = 0; i < n; i++) {
      /* round the square's edge from corner to corner, then straight out from its middle */
      const s = (i / n) * 4, side = Math.floor(s), f = (s - side) * 2 - 1, [ex, ez] = ([[f, -1], [1, f], [-f, 1], [-1, -f]] as const)[side]!;
      const x = p.at[0] + (ex * w) / 2, z = p.at[2] + (ez * d) / 2, l = Math.hypot(ex * w, ez * d), dx = (ex * w) / l, dz = (ez * d) / l;
      const drop = Math.max(0, top - (moundAt(hill, x, z) ?? top)), run = Math.min(40, Math.max(12, drop * 22));
      grid.push(Array.from({ length: rows + 1 }, (_, j): V3 => {
        const t = j / rows, k = t * t * (3 - 2 * t), gx = x + dx * run * t, gz = z + dz * run * t, ground = moundAt(hill, gx, gz) ?? hill.at[1];
        return [gx, top + (Math.min(top, ground) - 0.09 * t - top) * k, gz];
      }));
    }
    const pos: number[] = [], normal: number[] = [];
    const put = (...v: V3[]): void => {
      const [a, b, c] = v as [V3, V3, V3], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const m = [u[1]! * q[2]! - u[2]! * q[1]!, u[2]! * q[0]! - u[0]! * q[2]!, u[0]! * q[1]! - u[1]! * q[0]!], k = Math.hypot(...m) || 1;
      pos.push(...a, ...b, ...c); for (let e = 0; e < 3; e++) normal.push(m[0]! / k, m[1]! / k, m[2]! / k);
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      const a = grid[i]![j]!, b = grid[(i + 1) % n]![j]!, c = grid[i]![j + 1]!, e = grid[(i + 1) % n]![j + 1]!;
      put(a, b, c); put(b, e, c);
    }
    out.push({ material: p.material, geometry: sheet(pos, normal) });
  }
  return out;
}
