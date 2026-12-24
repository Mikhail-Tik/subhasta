/* field3d/room/nooks.ts — where the soft light of a 1:1 scene reaches. The sun and its shadow are three's; the light of the sky and of
   the walls came from everywhere alike, so a table hung over its floor, a corner was as bright as the middle of a wall, and a room as
   bright in its depth as at its windows. Here the space of a scene is cut into cells, once, from what stands in it (walls, floor,
   furniture; never people or leaves), and each cell is asked two things:
     how much of what is around it within a pace is open — the shade of corners, of the foot of a wall, of the floor under a bench;
     in a room, how much daylight comes to it from the panes, and from which side, past whatever stands between.
   Both lie in two small textures of three dimensions that every solid material reads once a pixel: no pass, not one draw more. The
   mean light of a room stays what it was: the daylight is counted against the room's own mean, so it only moves from the depth to the
   windows, and at night (no light in the panes) it moves nothing. No random number: the same shade at every visit. */
import * as THREE from 'three';
import { LAMP_LIGHT, LAMP_PARS, type Lamplight } from './lamplight';

export interface Box { lo: [number, number, number]; hi: [number, number, number] }
export interface PaneAt { centre: THREE.Vector3; out: THREE.Vector3; along: THREE.Vector3; width: number; height: number }
export interface Volume {
  lo: THREE.Vector3; size: THREE.Vector3; cell: number;
  /** cells along x, y, z; `open` is 0…255 of the open share, 255 on an unobstructed wall */
  n: [number, number, number]; open: Uint8Array;
  /** the coarse cells of the daylight: a vector to the light each, its length the light against the room's mean */
  m: [number, number, number]; day: Float32Array | null;
  /** the mean of what the corners leave and of what the daylight gives, 1 for no change: a room is given back what they take */
  shade: number; light: number;
}

/** how far things shade one another, metres in a room; a street's houses shade as far as their cells are larger */
const REACH = 1.15, RAYS = 24, CELLS = 170000, FINEST = 0.1;

/** Mark the cells a triangle passes through: rows along its longest side, each cut to the box, half a cell apart. */
function mark(solid: Uint8Array, n: readonly number[], lo: readonly number[], cell: number, t: readonly number[]): void {
  const side = (a: number, b: number): number => (t[a]! - t[b]!) ** 2 + (t[a + 1]! - t[b + 1]!) ** 2 + (t[a + 2]! - t[b + 2]!) ** 2;
  const s = [side(0, 3), side(3, 6), side(6, 0)], k = s[0]! >= s[1]! && s[0]! >= s[2]! ? 0 : s[1]! >= s[2]! ? 3 : 6;
  const A = k, B = (k + 3) % 9, C = (k + 6) % 9, base = Math.sqrt(Math.max(...s));
  if (!(base > 1e-6)) return;
  const e1 = [t[B]! - t[A]!, t[B + 1]! - t[A + 1]!, t[B + 2]! - t[A + 2]!], e2 = [t[C]! - t[A]!, t[C + 1]! - t[A + 1]!, t[C + 2]! - t[A + 2]!];
  const nx = e1[1]! * e2[2]! - e1[2]! * e2[1]!, ny = e1[2]! * e2[0]! - e1[0]! * e2[2]!, nz = e1[0]! * e2[1]! - e1[1]! * e2[0]!, area = Math.hypot(nx, ny, nz);
  if (!(area > 1e-9)) return;
  /* a quarter of a cell behind the face: a floor at the edge of a cell belongs to the cell under it */
  const back = (-0.25 * cell) / area, off = [nx * back, ny * back, nz * back], step = cell * 0.5, rows = Math.max(1, Math.ceil(area / base / step));
  for (let r = 0; r <= rows; r++) {
    const v = r / rows, p = [0, 0, 0], d = [0, 0, 0];
    let u0 = 0, u1 = 1 - v;
    for (let a = 0; a < 3; a++) {
      p[a] = t[A + a]! + e2[a]! * v + off[a]! - lo[a]!; d[a] = e1[a]!;
      const top = n[a]! * cell;
      if (Math.abs(d[a]!) < 1e-9) { if (p[a]! < 0 || p[a]! >= top) u1 = -1; } else {
        const x0 = -p[a]! / d[a]!, x1 = (top - p[a]!) / d[a]!;
        u0 = Math.max(u0, Math.min(x0, x1)); u1 = Math.min(u1, Math.max(x0, x1));
      }
    }
    if (u1 < u0) continue;
    const many = Math.max(1, Math.ceil(((u1 - u0) * base) / step));
    for (let i = 0; i <= many; i++) {
      const u = u0 + ((u1 - u0) * i) / many;
      const x = Math.floor((p[0]! + d[0]! * u) / cell), y = Math.floor((p[1]! + d[1]! * u) / cell), z = Math.floor((p[2]! + d[2]! * u) / cell);
      if (x >= 0 && y >= 0 && z >= 0 && x < n[0]! && y < n[1]! && z < n[2]!) solid[x + n[0]! * (y + n[1]! * z)] = 1;
    }
  }
}

/** every triangle of the solids that touches the box, in the scene's own metres */
function markAll(solid: Uint8Array, n: readonly number[], lo: readonly number[], cell: number, solids: readonly THREE.Object3D[]): void {
  const v = new THREE.Vector3(), t = new Array<number>(9).fill(0), hi = lo.map((x, a) => x + n[a]! * cell), at = new THREE.Matrix4(), one = new THREE.Matrix4(), box = new THREE.Box3();
  const region = new THREE.Box3(new THREE.Vector3(...(lo as [number, number, number])), new THREE.Vector3(...(hi as [number, number, number])));
  for (const root of solids) root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !casts(mesh)) return;
    const g = mesh.geometry, pos = g.getAttribute('position'), idx = g.index, many = (mesh as THREE.InstancedMesh).isInstancedMesh ? (mesh as THREE.InstancedMesh).count : 1;
    mesh.updateWorldMatrix(true, false);
    if (!g.boundingBox) g.computeBoundingBox();
    for (let k = 0; k < many; k++) {
      at.copy(mesh.matrixWorld);
      if ((mesh as THREE.InstancedMesh).isInstancedMesh) { (mesh as THREE.InstancedMesh).getMatrixAt(k, one); at.multiply(one); }
      if (!box.copy(g.boundingBox!).applyMatrix4(at).intersectsBox(region)) continue;
      const count = idx ? idx.count : pos.count;
      for (let i = 0; i + 2 < count; i += 3) {
        for (let j = 0; j < 3; j++) {
          v.fromBufferAttribute(pos, idx ? idx.getX(i + j) : i + j).applyMatrix4(at);
          t[j * 3] = v.x; t[j * 3 + 1] = v.y; t[j * 3 + 2] = v.z;
        }
        if (Math.max(t[0]!, t[3]!, t[6]!) < lo[0]! || Math.min(t[0]!, t[3]!, t[6]!) > hi[0]! || Math.max(t[1]!, t[4]!, t[7]!) < lo[1]! || Math.min(t[1]!, t[4]!, t[7]!) > hi[1]!
          || Math.max(t[2]!, t[5]!, t[8]!) < lo[2]! || Math.min(t[2]!, t[5]!, t[8]!) > hi[2]!) continue;
        mark(solid, n, lo, cell, t);
      }
    }
  });
}
/** a solid thing: not a pane, not leaves, not a veil */
const casts = (mesh: THREE.Mesh): boolean => {
  const m = mesh.material as THREE.MeshStandardMaterial;
  return !Array.isArray(mesh.material) && m.isMeshStandardMaterial && !m.transparent && !mesh.userData.soft && mesh.name !== 'skyline';
};

/** RAYS directions spread evenly over the ball */
const AROUND: readonly [number, number, number][] = Array.from({ length: RAYS }, (_, i) => {
  const y = 1 - (2 * i + 1) / RAYS, r = Math.sqrt(1 - y * y), a = i * 2.399963;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});
/** what a thing at the share `t` of the reach leaves open */
const left = (t: number): number => (t >= 1 ? 1 : t * t * (3 - 2 * t));

export function buildVolume(box: Box, solids: readonly THREE.Object3D[], panes: readonly PaneAt[]): Volume {
  const dims = [0, 1, 2].map((a) => box.hi[a]! - box.lo[a]!), cell = Math.max(FINEST, Math.cbrt((dims[0]! * dims[1]! * dims[2]!) / CELLS));
  const n = dims.map((d) => Math.max(4, Math.ceil(d / cell))) as [number, number, number], lo = box.lo, total = n[0] * n[1] * n[2];
  const solid = new Uint8Array(total), open = new Uint8Array(total).fill(255), sx = 1, sy = n[0], sz = n[0] * n[1];
  markAll(solid, n, lo, cell, solids);
  /* ── what is open about a cell ── */
  const reach = Math.max(REACH, cell * 5), steps = Math.ceil(reach / cell), at = (x: number, y: number, z: number): number => x + sy * y + sz * z;
  const ways = AROUND.map((d) => Array.from({ length: steps }, (_, s) => d.map((c) => Math.round(c * (s + 1))) as [number, number, number]));
  /* a cell on a bare wall, one cell off it: the whole of this is fully open */
  const bare = AROUND.reduce((sum, d) => sum + (d[1] < 0 ? left(cell / -d[1] / reach) : 1), 0) / RAYS;
  /* only the cells beside something solid are asked: elsewhere no surface reads them */
  const beside = new Uint8Array(total);
  for (let z = 0, i = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, i++) {
    if (!solid[i]) continue;
    for (let c = z ? -1 : 0; c <= (z < n[2] - 1 ? 1 : 0); c++) for (let b = y ? -1 : 0; b <= (y < n[1] - 1 ? 1 : 0); b++) for (let a = x ? -1 : 0; a <= (x < n[0] - 1 ? 1 : 0); a++) beside[i + a + b * sy + c * sz] = 1;
  }
  const hops = ways.map((way) => Int32Array.from(way, (w) => w[0] + w[1] * sy + w[2] * sz)), leaves = Float64Array.from({ length: steps }, (_, s) => left(((s + 1) * cell) / reach));
  for (let z = 0, i = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, i++) {
    if (solid[i] || !beside[i]) continue;
    const deep = x >= steps && y >= steps && z >= steps && x < n[0] - steps && y < n[1] - steps && z < n[2] - steps;
    let sum = 0;
    for (let r = 0; r < RAYS; r++) {
      const hop = hops[r]!, way = ways[r]!;
      let got = 1;
      for (let s = 0; s < steps; s++) {
        if (!deep) { const w = way[s]!, X = x + w[0], Y = y + w[1], Z = z + w[2]; if (X < 0 || Y < 0 || Z < 0 || X >= n[0] || Y >= n[1] || Z >= n[2]) break; }
        if (solid[i + hop[s]!]) { got = leaves[s]!; break; }
      }
      sum += got;
    }
    open[i] = Math.round(255 * Math.min(1, sum / RAYS / bare));
  }
  /* a solid cell takes the mean of the open ones beside it: the texture is read between cells, and stone must not darken its own face */
  const seen = open.slice();
  for (let z = 0, i = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, i++) {
    if (!solid[i]) continue;
    let sum = 0, k = 0;
    for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const X = x + a, Y = y + b, Z = z + c;
      if (X < 0 || Y < 0 || Z < 0 || X >= n[0] || Y >= n[1] || Z >= n[2]) continue;
      const j = i + a * sx + b * sy + c * sz;
      if (!solid[j]) { sum += seen[j]!; k++; }
    }
    open[i] = k ? sum / k : 90;
  }
  /* ── the daylight ── */
  let day: Float32Array | null = null;
  const wide = 3, m = n.map((c) => Math.ceil(c / wide) + 1) as [number, number, number];
  if (panes.length) {
    /* each pane by a few points of it, at most ten in all, the largest panes first */
    const lit = [...panes].sort((a, b) => b.width * b.height - a.width * a.height).slice(0, 10), each = lit.length > 5 ? 1 : lit.length > 2 ? 2 : 4;
    const points = lit.flatMap((p) => Array.from({ length: each }, (_, k) => {
      const u = each === 1 ? 0 : (k % 2 ? 0.25 : -0.25) * p.width, v = each < 4 ? 0 : (k > 1 ? 0.25 : -0.25) * p.height;
      return { x: p.centre.x + p.along.x * u - p.out.x * 0.1, y: p.centre.y + v, z: p.centre.z + p.along.z * u - p.out.z * 0.1, out: p.out, area: (p.width * p.height) / each };
    }));
    day = new Float32Array(m[0] * m[1] * m[2] * 4);
    let mean = 0, among = 0;
    for (let z = 0, i = 0; z < m[2]; z++) for (let y = 0; y < m[1]; y++) for (let x = 0; x < m[0]; x++, i += 4) {
      const px = lo[0] + x * wide * cell, py = lo[1] + y * wide * cell, pz = lo[2] + z * wide * cell;
      let vx = 0, vy = 0, vz = 0;
      for (const p of points) {
        const dx = p.x - px, dy = p.y - py, dz = p.z - pz, d = Math.hypot(dx, dy, dz) + 1e-6, face = (dx * p.out.x + dz * p.out.z) / d;
        if (face <= 0) continue;
        /* from the pane inwards: the light stops at the first solid thing, but not at the wall the cell itself lies in */
        const many = Math.floor(d / cell), free = Math.max(0, many - 2);
        let clear = 1;
        for (let s = 2; s < free; s++) {
          const k = s / many, X = Math.floor((p.x - dx * k - lo[0]) / cell), Y = Math.floor((p.y - dy * k - lo[1]) / cell), Z = Math.floor((p.z - dz * k - lo[2]) / cell);
          if (X >= 0 && Y >= 0 && Z >= 0 && X < n[0] && Y < n[1] && Z < n[2] && solid[at(X, Y, Z)]) { clear = 0; break; }
        }
        const w = (clear * p.area * face) / (d * d + p.area) / d;
        vx += dx * w; vy += dy * w; vz += dz * w;
      }
      day[i] = vx; day[i + 1] = vy; day[i + 2] = vz;
      const len = Math.hypot(vx, vy, vz);
      if (len > 0) { mean += len; among++; }
    }
    mean = among ? mean / among : 1;
    for (let i = 0; i < day.length; i++) day[i]! /= mean;
    /* the light a wall and a floor throw on: each cell shares with its neighbours, along each way in turn, twice over */
    const row = [4, 4 * m[0], 4 * m[0] * m[1]], was = new Float32Array(day.length);
    for (let turn = 0; turn < 6; turn++) {
      const a = turn % 3;
      was.set(day);
      for (let z = 0, i = 0; z < m[2]; z++) for (let y = 0; y < m[1]; y++) for (let x = 0; x < m[0]; x++, i += 4) {
        const c = [x, y, z][a]!, lower = c > 0 ? i - row[a]! : i, upper = c < m[a]! - 1 ? i + row[a]! : i;
        for (let k = 0; k < 3; k++) day[i + k] = 0.5 * was[i + k]! + 0.25 * (was[lower + k]! + was[upper + k]!);
      }
    }
  }
  let shade = 0, among = 0, light = 0, lit = 0;
  for (const o of open) if (o < 255) { shade += shadeOf(o / 255); among++; }
  /* a face turned any way takes about two thirds of the light about it */
  if (day) for (let i = 0; i < day.length; i += 4) { const l = Math.hypot(day[i]!, day[i + 1]!, day[i + 2]!); if (l > 0) { light += lightOf(l * 0.67); lit++; } }
  return { lo: new THREE.Vector3(...lo), size: new THREE.Vector3(n[0] * cell, n[1] * cell, n[2] * cell), cell, n, open, m, day, shade: among ? shade / among : 1, light: lit ? light / lit : 1 };
}

/** a space of a scene as nooks.ts reads it: where its eye may go (x0, x1, z0, z1), its ceiling and floor */
export interface Space { id: string; kind: string; bounds: readonly number[]; ceiling: number; floor?: number }

/** the box of a space: a room with its walls, floor and ceiling; of a street or a yard the part about the first eye */
export function boxOf(s: Space, eye: readonly number[]): Box {
  const [x0, x1, z0, z1] = s.bounds as [number, number, number, number], floor = s.floor ?? 0;
  if (s.kind === 'interior') return { lo: [x0 - 1.4, floor - 0.35, z0 - 1.4], hi: [x1 + 1.4, (floor < 0 ? 0 : floor) + s.ceiling + 0.6, z1 + 1.4] };
  const far = 34, cut = (a: number, b: number, e: number): [number, number] => (b - a <= 2 * far ? [a - 2, b + 2] : [Math.max(a - 2, Math.min(b + 2 - 2 * far, e - far)), Math.min(b + 2, Math.max(a - 2 + 2 * far, e + far))]);
  const [xa, xb] = cut(x0, x1, eye[0]!), [za, zb] = cut(z0, z1, eye[2]!);
  return { lo: [xa, floor - 0.6, za], hi: [xb, floor + 9, zb] };
}

/** how dark a corner is by its open share, and how light a place by the daylight on it: the shader's lines, and the means of a room */
const DARK = 0.08, DEEP = 0.48, BRIGHT = 0.6, EVEN = 1.65, MOST = 2.8;
const shadeOf = (open: number): number => DARK + (1 - DARK) * open * Math.sqrt(open), lightOf = (light: number): number => DEEP + BRIGHT * Math.min(light * EVEN, MOST);
/** in the open the shade is laid by a part: the light of the whole sky reaches into a street's corners, and nothing gives it back there */
const STREET = 0.65;
/** the light of a room given back to it, so that its frame stays as bright as it was */
export const gainOf = (v: Volume, day: number): number => Math.min(1.5, v.shade ** -0.6 / (1 + (v.light - 1) * day));

const NOOK_PARS = /* glsl */ `
uniform highp sampler3D uNookOpen; uniform highp sampler3D uNookDay;
uniform vec3 uNookLo; uniform vec3 uNookSize; uniform vec3 uNookCoarse; uniform vec4 uNook; /* the cell, the daylight's share, the gain (0: off), how much of the shade is laid */
`;
/** `much`: how far a material gives in to it — a face stays to be read with its back to the window */
const nookShade = (much: string): string => /* glsl */ `
if (uNook.z > 0.) {
  vec3 nkN = (vec4(nonPerturbedNormal, 0.) * viewMatrix).xyz, nkP = cameraPosition + (vec4(-vViewPosition, 0.) * viewMatrix).xyz - uNookLo + nkN * uNook.x * .85;
  vec3 nkA = nkP / uNookSize, nkO = (abs(nkA - .5) - .5) * uNookSize;
  float nkIn = 1. - smoothstep(-.1, .5, max(nkO.x, max(nkO.y, nkO.z))), nkK = 1., nkF = 1.;
  if (nkIn > 0.) {
    nkK = texture(uNookOpen, nkA).r; nkK = mix(1., mix(${DARK}, 1., nkK * sqrt(nkK)), uNook.w * nkIn);
    if (uNook.y > 0.) {
      vec3 nkL = texture(uNookDay, (nkP / (3. * uNook.x) + .5) / uNookCoarse).xyz;
      nkF = mix(1., ${DEEP} + ${BRIGHT} * min((.4 * length(nkL) + .6 * max(0., dot(nkL, nkN))) * ${EVEN}, ${MOST}), uNook.y * nkIn);
    }
  }
  nkK = mix(1., nkK, ${much}); nkF = mix(1., nkF, ${much});
  nkF *= mix(1., uNook.z, nkIn);
  reflectedLight.indirectDiffuse *= nkK * nkF; reflectedLight.indirectSpecular *= nkK * mix(1., nkF, .6);
  reflectedLight.directDiffuse *= mix(1., nkK, .35);
}`;

export interface Nooks {
  /** count a space's shade ahead (about a tenth of a second), so that a door crossed in the arrival costs nothing */
  prepare(id: string): void;
  /** the eye is in a space: its shade, and how much light its panes give now (0 at night, 1 by day) */
  enter(id: string, day: number): void;
  /** a thing in the hand is lit by its own studio: off while it is drawn */
  on(on: boolean): void;
  dispose(): void;
}

/** The soft shade of a scene: every standard material under `scene` reads it; what stands and shades is `solids`. */
export function buildNooks(scene: THREE.Object3D, solids: readonly THREE.Object3D[], spaces: readonly (Space & { eye: readonly number[] })[], panes: readonly PaneAt[], people?: THREE.Object3D, lamps?: Lamplight): Nooks {
  const uniforms = { uNookOpen: { value: null as THREE.Data3DTexture | null }, uNookDay: { value: null as THREE.Data3DTexture | null }, uNookLo: { value: new THREE.Vector3() }, uNookSize: { value: new THREE.Vector3(1, 1, 1) },
    uNookCoarse: { value: new THREE.Vector3(1, 1, 1) }, uNook: { value: new THREE.Vector4(1, 0, 0, 1) } };
  const taught = new Set<THREE.Material>(), alive = new Set<THREE.Object3D>();
  people?.traverse((o) => { alive.add(o); });
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || taught.has(m) || o.userData.soft || o.name === 'skyline') return;
    taught.add(m);
    const shade = nookShade(alive.has(o) ? '.5' : '1.');
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = function (this: THREE.Material, shader, renderer) {
      before.call(this, shader, renderer);
      Object.assign(shader.uniforms, uniforms, lamps?.uniforms);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${NOOK_PARS}${lamps ? LAMP_PARS : ''}`).replace('#include <aomap_fragment>', `#include <aomap_fragment>${lamps ? LAMP_LIGHT : ''}${shade}`);
    };
    m.customProgramCacheKey = function (this: THREE.Material) { return `${key === THREE.Material.prototype.customProgramCacheKey ? before.toString() : key.call(this)}|nooks${alive.has(o) ? '-soft' : ''}${lamps ? '-lamps' : ''}`; };
  });
  const three = (data: Uint8Array | Uint16Array, n: readonly number[], half: boolean): THREE.Data3DTexture => {
    const t = new THREE.Data3DTexture(data as Uint8Array<ArrayBuffer>, n[0], n[1], n[2]);
    t.format = half ? THREE.RGBAFormat : THREE.RedFormat; t.type = half ? THREE.HalfFloatType : THREE.UnsignedByteType;
    t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    return t;
  };
  const dark = three(new Uint16Array(4), [1, 1, 1], true), known = new Map<string, { v: Volume; open: THREE.Data3DTexture; day: THREE.Data3DTexture | null }>();
  uniforms.uNookDay.value = dark; uniforms.uNookOpen.value = three(new Uint8Array([255]), [1, 1, 1], false);
  const plain = uniforms.uNookOpen.value;
  let gain = 1;
  const volumeOf = (s: Space & { eye: readonly number[] }) => {
    const have = known.get(s.id);
    if (have) return have;
    const box = boxOf(s, s.eye), mid = new THREE.Vector3((box.lo[0] + box.hi[0]) / 2, 0, (box.lo[2] + box.hi[2]) / 2);
    /* the panes of this room, each looking out of it */
    const own = s.kind !== 'interior' ? [] : panes.filter((p) => p.centre.x > box.lo[0] && p.centre.x < box.hi[0] && p.centre.z > box.lo[2] && p.centre.z < box.hi[2] && p.centre.y > box.lo[1] && p.centre.y < box.hi[1])
      .map((p) => ({ ...p, out: p.out.clone().multiplyScalar(p.out.x * (p.centre.x - mid.x) + p.out.z * (p.centre.z - mid.z) < 0 ? -1 : 1) }));
    const v = buildVolume(box, solids, own), one = { v, open: three(v.open, v.n, false), day: v.day ? three(Uint16Array.from(v.day, THREE.DataUtils.toHalfFloat), v.m, true) : null };
    known.set(s.id, one);
    return one;
  };
  return {
    prepare(id) { const s = spaces.find((x) => x.id === id); if (s) volumeOf(s); },
    enter(id, day) {
      const s = spaces.find((x) => x.id === id) ?? spaces[0];
      if (!s) return;
      const { v, open, day: light } = volumeOf(s);
      uniforms.uNookOpen.value = open; uniforms.uNookDay.value = light ?? dark;
      uniforms.uNookLo.value.copy(v.lo); uniforms.uNookSize.value.copy(v.size); uniforms.uNookCoarse.value.set(...v.m);
      const k = light ? Math.min(1, Math.max(0, day)) : 0;
      uniforms.uNook.value.set(v.cell, k, gain = s.kind === 'interior' ? gainOf(v, k) : 1, s.kind === 'interior' ? 1 : STREET);
    },
    on(on) { uniforms.uNook.value.z = on ? gain : 0; lamps?.on(on); },
    dispose() { for (const k of known.values()) { k.open.dispose(); k.day?.dispose(); } dark.dispose(); plain.dispose(); known.clear(); },
  };
}
