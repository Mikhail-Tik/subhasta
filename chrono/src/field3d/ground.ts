/* field3d/ground.ts — the relief of a battlefield at 1:1: heights on a grid, read once, drawn as one mesh, lit by the sun of
   the hour with the land's own shadows.

   The heights come from a surface model with the modern cover taken off (tools/terrain_borodino.py says how): the shape of
   the land is measured, the cover of 1812 is not yet tied from an old map: until it is, the land is painted by the labelled
   reconstruction of field3d/cover.ts (strips of the three fields, meadows, shrub, yards, woods). The lines of equal height and
   the estimate's tint are there when asked; the reservoir of 1960 is hatched.

   One frame for everything on the field: x east, z south, y up, in metres from the field's centre (the manifest's origin),
   the land dropping by d²/2R with the earth's curve. Between four grid points the ground is two triangles, the same in the
   mesh, in the figures' shader and in heightAt() — so a man's feet, a marker's foot and the surface drawn are one. */
import type { RoadNet } from './crossing';
import * as THREE from 'three';
import { poolFloor } from '../core/air';
import { D2R } from '../core/math';
import { AIR_GLSL } from './common';
import { isGridFile, readGridFile } from './gridfile';
import { LAND_GLSL, STRIP_GLSL } from './cover';
import { DAPPLE_GLSL, LAND_MATERIAL_GLSL } from './materials';
import { fitBanks, riverOf, type River } from './river';

const R_EARTH = 6371008.8;

import type { GroundManifest } from './manifest';
export { type GroundManifest, readGrounds } from './manifest';

export interface Stream { cls: number; pts: THREE.Vector3[] }

/** The bytes of the ground file: heights (uint16, centimetres above the base) and marks (a byte a point) — from its grid file
 *  (field3d/gridfile.ts), or from the older JSON with both in base64. */
export async function groundBytes(raw: unknown): Promise<{ heights: ArrayBuffer; marks: ArrayBuffer }> {
  if (raw instanceof ArrayBuffer && isGridFile(raw)) {
    const g = await readGridFile(raw), h = g.layers.get('heights'), m = g.layers.get('marks');
    if (!h || !m || !(h.data instanceof Uint16Array)) throw new Error('ground file without heights or marks');
    return { heights: h.data.buffer as ArrayBuffer, marks: m.data.buffer as ArrayBuffer };
  }
  const r = raw as { heights?: unknown; marks?: unknown } | null;
  if (!r || typeof r.heights !== 'string' || typeof r.marks !== 'string') throw new Error('ground file without heights or marks');
  const bytes = (b64: string): ArrayBuffer => {
    const s = atob(b64), out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out.buffer;
  };
  return { heights: bytes(r.heights), marks: bytes(r.marks) };
}

export class Ground {
  readonly cols: number; readonly rows: number;
  /** the first grid point (north-west) and the spacing, metres */
  readonly x0: number; readonly z0: number; readonly dx: number; readonly dz: number;
  /** the height every y is counted from (the ground at the field's centre, rounded), metres above the sea */
  readonly yRef: number;
  readonly curve = 1 / (2 * R_EARTH);
  /** heights above yRef, metres, rows from north to south */
  readonly h: Float32Array;
  readonly marks: Uint8Array;
  readonly heightTex: THREE.DataTexture;
  /** red: the heights are an estimate (modern cover taken off); green: the reservoir — filtered, for soft edges */
  readonly coverTex: THREE.DataTexture;
  /** the floor the valley fog lies on (core/air.ts), above yRef, metres: on the CPU and as a filtered texture for the shaders */
  readonly pool: Float32Array;
  readonly poolTex: THREE.DataTexture;
  readonly grid: THREE.Vector4;
  private readonly kx: number; private readonly kz: number;

  constructor(readonly m: GroundManifest, heights: ArrayBuffer, marks: ArrayBuffer) {
    const { cols, rows } = m.grid;
    if (heights.byteLength !== cols * rows * 2 || marks.byteLength !== cols * rows) throw new Error('ground files do not match the manifest');
    this.cols = cols; this.rows = rows;
    this.kz = D2R * R_EARTH; this.kx = this.kz * Math.cos(m.origin.lat * D2R);
    this.x0 = (m.grid.west - m.origin.lng) * this.kx; this.z0 = (m.origin.lat - m.grid.north) * this.kz;
    this.dx = m.grid.stepLng * this.kx; this.dz = m.grid.stepLat * this.kz;
    this.grid = new THREE.Vector4(this.x0, this.z0, this.dx, this.dz);
    const view = new DataView(heights);
    const abs = (k: number): number => m.heights.base + view.getUint16(k * 2, true) * m.heights.unit;
    const ci = Math.round(-this.x0 / this.dx), cj = Math.round(-this.z0 / this.dz);
    this.yRef = Math.round(abs(Math.min(rows - 1, Math.max(0, cj)) * cols + Math.min(cols - 1, Math.max(0, ci))));
    this.h = new Float32Array(cols * rows);
    for (let k = 0; k < cols * rows; k++) this.h[k] = abs(k) - this.yRef;
    this.marks = new Uint8Array(marks);
    this.heightTex = new THREE.DataTexture(this.h, cols, rows, THREE.RedFormat, THREE.FloatType);
    this.heightTex.needsUpdate = true;
    const rg = new Uint8Array(cols * rows * 2);
    for (let k = 0; k < cols * rows; k++) { rg[k * 2] = this.marks[k]! & 3 ? 255 : 0; rg[k * 2 + 1] = this.marks[k]! & 4 ? 255 : 0; }
    this.coverTex = new THREE.DataTexture(rg, cols, rows, THREE.RGFormat, THREE.UnsignedByteType);
    this.coverTex.magFilter = THREE.LinearFilter; this.coverTex.minFilter = THREE.LinearFilter;
    this.coverTex.needsUpdate = true;
    this.pool = poolFloor(this.h, cols, rows, this.dx, this.dz);
    /* half floats filter on every WebGL 2 device (full floats need an extension); a few centimetres of rounding do not show */
    const half = new Uint16Array(cols * rows);
    for (let k = 0; k < cols * rows; k++) half[k] = THREE.DataUtils.toHalfFloat(this.pool[k]!);
    this.poolTex = new THREE.DataTexture(half, cols, rows, THREE.RedFormat, THREE.HalfFloatType);
    this.poolTex.magFilter = THREE.LinearFilter; this.poolTex.minFilter = THREE.LinearFilter;
    this.poolTex.needsUpdate = true;
  }

  /** the fog's floor under a point of the field, metres above yRef (bilinear between grid points) */
  poolAt(x: number, z: number): number {
    const gx = Math.min(this.cols - 1.001, Math.max(0, (x - this.x0) / this.dx)), gz = Math.min(this.rows - 1.001, Math.max(0, (z - this.z0) / this.dz));
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, c = this.cols, p = this.pool;
    const a = p[j * c + i]! + (p[j * c + i + 1]! - p[j * c + i]!) * fx, b = p[(j + 1) * c + i]! + (p[(j + 1) * c + i + 1]! - p[(j + 1) * c + i]!) * fx;
    return a + (b - a) * fz;
  }

  /** a place on the field, in the field's frame */
  toLocal(lat: number, lng: number): { x: number; z: number } { return { x: (lng - this.m.origin.lng) * this.kx, z: (this.m.origin.lat - lat) * this.kz }; }
  toLatLng(x: number, z: number): { lat: number; lng: number } { return { lat: this.m.origin.lat - z / this.kz, lng: this.m.origin.lng + x / this.kx }; }
  /** the extent of the heights, metres: west, north, east, south */
  get bounds(): [number, number, number, number] { return [this.x0, this.z0, this.x0 + (this.cols - 1) * this.dx, this.z0 + (this.rows - 1) * this.dz]; }
  contains(x: number, z: number, margin = 0): boolean {
    const [w, n, e, s] = this.bounds;
    return x >= w + margin && x <= e - margin && z >= n + margin && z <= s - margin;
  }
  private at(i: number, j: number): number {
    return this.h[Math.min(this.rows - 1, Math.max(0, j)) * this.cols + Math.min(this.cols - 1, Math.max(0, i))]!;
  }
  /** the ground under a point — the same two triangles per cell as the mesh and the figures' shader */
  heightAt(x: number, z: number): number {
    const gx = Math.min(this.cols - 1.001, Math.max(0, (x - this.x0) / this.dx)), gz = Math.min(this.rows - 1.001, Math.max(0, (z - this.z0) / this.dz));
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
    const h00 = this.at(i, j), h10 = this.at(i + 1, j), h01 = this.at(i, j + 1), h11 = this.at(i + 1, j + 1);
    const h = fx + fz < 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
    return h - this.curve * (x * x + z * z);
  }
  /** metres above the sea at a point (for the page's readouts) */
  altitude(x: number, z: number): number { return this.heightAt(x, z) + this.curve * (x * x + z * z) + this.yRef; }
  /** where a ray from the eye first meets the ground, or null (marching in steps, then halving) */
  pick(origin: THREE.Vector3, dir: THREE.Vector3, far = 30000): THREE.Vector3 | null {
    let t = 0, step = 4, prev = 0;
    const p = new THREE.Vector3();
    for (let k = 0; k < 600 && t < far; k++) {
      t += step; step = Math.min(step * 1.06, 120);
      p.copy(origin).addScaledVector(dir, t);
      if (!this.contains(p.x, p.z)) { if (dir.y >= 0 || p.y < -2000) return null; continue; }
      if (p.y <= this.heightAt(p.x, p.z)) {
        let a = prev, b = t;
        for (let s = 0; s < 24; s++) { const c = (a + b) / 2; p.copy(origin).addScaledVector(dir, c); if (p.y <= this.heightAt(p.x, p.z)) b = c; else a = c; }
        p.copy(origin).addScaledVector(dir, b);
        p.y = this.heightAt(p.x, p.z);
        return p;
      }
      prev = t;
    }
    return null;
  }

  /** The land as one mesh: a vertex on every grid point (the curve baked in), two triangles a cell, smooth normals. */
  surface(): THREE.BufferGeometry {
    const { cols, rows } = this;
    const pos = new Float32Array(cols * rows * 3), nor = new Float32Array(cols * rows * 3);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, x = this.x0 + i * this.dx, z = this.z0 + j * this.dz;
      pos[k * 3] = x; pos[k * 3 + 1] = this.at(i, j) - this.curve * (x * x + z * z); pos[k * 3 + 2] = z;
      const gx = (this.at(i + 1, j) - this.at(i - 1, j)) / ((Math.min(i + 1, cols - 1) - Math.max(i - 1, 0)) * this.dx);
      const gz = (this.at(i, j + 1) - this.at(i, j - 1)) / ((Math.min(j + 1, rows - 1) - Math.max(j - 1, 0)) * this.dz);
      const l = Math.hypot(gx, 1, gz);
      nor[k * 3] = -gx / l; nor[k * 3 + 1] = 1 / l; nor[k * 3 + 2] = -gz / l;
    }
    const idx = new Uint32Array((cols - 1) * (rows - 1) * 6);
    let n = 0;
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
      /* the diagonal from (i+1, j) to (i, j+1): the split the shader's ground() makes */
      idx[n++] = a; idx[n++] = c; idx[n++] = b;
      idx[n++] = b; idx[n++] = c; idx[n++] = d;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    return g;
  }

  /** The sides of the block the data makes: where the measured land ends, it is cut, as on a museum's relief model. */
  sides(depth: number): THREE.BufferGeometry {
    const ring: [number, number][] = [];
    for (let i = 0; i < this.cols; i++) ring.push([i, 0]);
    for (let j = 1; j < this.rows; j++) ring.push([this.cols - 1, j]);
    for (let i = this.cols - 2; i >= 0; i--) ring.push([i, this.rows - 1]);
    for (let j = this.rows - 2; j > 0; j--) ring.push([0, j]);
    ring.push(ring[0]!);
    const pos: number[] = [], nor: number[] = [];
    let low = Infinity;
    for (const v of this.h) if (v < low) low = v;
    const bottom = low - depth;
    for (let k = 0; k < ring.length - 1; k++) {
      const [i0, j0] = ring[k]!, [i1, j1] = ring[k + 1]!;
      const x0 = this.x0 + i0 * this.dx, z0 = this.z0 + j0 * this.dz, x1 = this.x0 + i1 * this.dx, z1 = this.z0 + j1 * this.dz;
      const y0 = this.at(i0, j0) - this.curve * (x0 * x0 + z0 * z0), y1 = this.at(i1, j1) - this.curve * (x1 * x1 + z1 * z1);
      const nx = z1 - z0, nz = -(x1 - x0), l = Math.hypot(nx, nz) || 1;
      pos.push(x0, y0, z0, x0, bottom, z0, x1, y1, z1, x1, y1, z1, x0, bottom, z0, x1, bottom, z1);
      for (let v = 0; v < 6; v++) nor.push(nx / l, 0, nz / l);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return g;
  }

  /** The watercourses from the streams file, in the field's frame, smoothed (corners cut twice) and laid on the ground. */
  streams(raw: unknown): Stream[] {
    const lines = (raw as { lines?: { c: number; p: number[] }[] } | null)?.lines ?? [];
    const out: Stream[] = [];
    for (const l of lines) {
      let pts: [number, number][] = [];
      for (let k = 0; k + 1 < l.p.length; k += 2) pts.push([this.x0 + l.p[k]! * this.dx, this.z0 + l.p[k + 1]! * this.dz]);
      for (let pass = 0; pass < 2; pass++) {
        const next: [number, number][] = [pts[0]!];
        for (let k = 0; k < pts.length - 1; k++) {
          const [ax, az] = pts[k]!, [bx, bz] = pts[k + 1]!;
          next.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
        }
        next.push(pts[pts.length - 1]!);
        pts = next;
      }
      /* points every ~8 m, so the line follows the ground between grid points */
      const dense: THREE.Vector3[] = [];
      for (let k = 0; k < pts.length - 1; k++) {
        const [ax, az] = pts[k]!, [bx, bz] = pts[k + 1]!, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8));
        for (let s = 0; s < n; s++) { const x = ax + ((bx - ax) * s) / n, z = az + ((bz - az) * s) / n; dense.push(new THREE.Vector3(x, this.heightAt(x, z), z)); }
      }
      const [lx, lz] = pts[pts.length - 1]!;
      dense.push(new THREE.Vector3(lx, this.heightAt(lx, lz), lz));
      out.push({ cls: l.c, pts: dense });
    }
    return out;
  }

  /** the river of a town, once its banks are fitted to it (field3d/river.ts) */
  river: River | null = null;
  /** Reads the river out of the marks and fits the banks to it: before anything takes a height from this ground. */
  fitRiver(): void {
    this.river = riverOf(this);
    if (this.river && fitBanks(this.h, this.river)) this.heightTex.needsUpdate = true;
  }

  /** the brooks of the place (field3d/brook.ts BrookMap), for what must not stand in them */
  brooks: { near(x: number, z: number): number } | null = null;
  /** the plan's roads, the same way: metres from a road's edge */
  lanes: { near(x: number, z: number): number } | null = null;
  /** L-69: the plan's bridges, the streets and the gates of its wall, for the columns that go over a bridge (field3d/crossing.ts) */
  roads: RoadNet | null = null;
  /** how much of a point is the town's river, 0..1: its edge is at EDGE (field3d/river.ts); 0 where no river is fitted */
  waterAt(x: number, z: number): number {
    const s = this.river?.share, c = this.cols;
    const gx = (x - this.x0) / this.dx, gz = (z - this.z0) / this.dz, i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
    if (!s || i < 0 || j < 0 || i >= c - 1 || j >= this.rows - 1) return 0;
    const k = j * c + i, a = s[k]! + (s[k + 1]! - s[k]!) * fx, b = s[k + c]! + (s[k + c + 1]! - s[k + c]!) * fx;
    return a + (b - a) * fz;
  }

  /** A town that draws its own river (field3d/city.ts, buildWater): the relief's water is not hatched as a reservoir.
   *  A trace of the mark stays, too faint for the ground's paint to draw: by it the grass keeps out of the river (field3d/trees.ts). */
  plainWater(): void {
    const d = this.coverTex.image.data as Uint8Array;
    for (let k = 0; k < this.cols * this.rows; k++) d[k * 2 + 1] = d[k * 2 + 1] ? 12 : 0;
    this.coverTex.needsUpdate = true;
  }

  dispose(): void { this.heightTex.dispose(); this.coverTex.dispose(); this.poolTex.dispose(); }
}

/* ───────── the land's own shadows: for every grid point, can it see the sun over the land between? ───────── */
export class ShadowMap {
  readonly target: THREE.WebGLRenderTarget;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly material: THREE.ShaderMaterial;
  private readonly last = new THREE.Vector3(0, -1, 0);

  constructor(private readonly ground: Ground, scale = 1) {
    this.target = new THREE.WebGLRenderTarget(Math.ceil(ground.cols * scale), Math.ceil(ground.rows * scale), { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.material = new THREE.ShaderMaterial({
      uniforms: { uCell: { value: new THREE.Vector2(ground.cols / this.target.width, ground.rows / this.target.height) }, uHeight: { value: ground.heightTex }, uGrid: { value: ground.grid }, uCurve: { value: ground.curve }, uSun: { value: new THREE.Vector3(0, 1, 0) } },
      vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec2 uCell; uniform sampler2D uHeight; uniform vec4 uGrid; uniform float uCurve; uniform vec3 uSun;
        float hAt(ivec2 c, ivec2 s) { return texelFetch(uHeight, clamp(c, ivec2(0), s - 1), 0).r; }
        float hGrid(vec2 g, ivec2 s) {
          vec2 i = floor(g), f = g - i; ivec2 c = ivec2(i);
          return mix(mix(hAt(c, s), hAt(c + ivec2(1, 0), s), f.x), mix(hAt(c + ivec2(0, 1), s), hAt(c + ivec2(1, 1), s), f.x), f.y);
        }
        void main() {
          ivec2 s = textureSize(uHeight, 0);
          vec2 g0 = gl_FragCoord.xy * uCell - 0.5;
          vec2 xz0 = uGrid.xy + g0 * uGrid.zw;
          if (uSun.y < -0.01) { gl_FragColor = vec4(0.0); return; }
          float y0 = hAt(ivec2(g0 + 0.5), s) - uCurve * dot(xz0, xz0) + 0.4;
          vec2 dir = normalize(uSun.xz + vec2(1e-6));
          float tanE = uSun.y / max(length(uSun.xz), 1e-4);
          float vis = 1.0, t = 0.0, stepM = 0.6 * min(uGrid.z, uGrid.w);
          for (int k = 0; k < 110; k++) {
            t += stepM; stepM *= 1.035;
            vec2 xz = xz0 + dir * t;
            vec2 g = (xz - uGrid.xy) / uGrid.zw;
            if (g.x < 0.0 || g.y < 0.0 || g.x > float(s.x - 1) || g.y > float(s.y - 1)) break;
            float ray = y0 + t * tanE, land = hGrid(g, s) - uCurve * dot(xz, xz);
            /* a soft edge: the sun is a disc, and the heights are 30 m apart */
            vis = min(vis, clamp(0.5 + (ray - land) / (t * 0.04), 0.0, 1.0));
            if (vis <= 0.0) break;
          }
          gl_FragColor = vec4(vis, vis, vis, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const mesh = new THREE.Mesh(tri, this.material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  resize(scale: number): void {
    const { cols, rows } = this.ground;
    const w = Math.ceil(cols * scale), h = Math.ceil(rows * scale);
    if (this.target.width === w && this.target.height === h) return;
    this.target.setSize(w, h);
    (this.material.uniforms.uCell!.value as THREE.Vector2).set(cols / w, rows / h);
    this.last.set(0, 0, 0);
  }

  /** Bakes the map for a sun, when the sun has moved by more than a tenth of a degree since the last time. */
  bake(renderer: THREE.WebGLRenderer, sun: THREE.Vector3): void {
    if (this.last.dot(sun) > Math.cos(0.1 * D2R)) return;
    this.last.copy(sun);
    (this.material.uniforms.uSun!.value as THREE.Vector3).copy(sun);
    const was = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(was);
  }

  dispose(): void { this.target.dispose(); this.material.dispose(); (this.scene.children[0] as THREE.Mesh).geometry.dispose(); }
}

/* ───────── how the land is painted ───────── */
/* The canopy of a wood far from the eye is raised to the height of its trees, so woods stand on the horizon as woods; within
   uTreeR of the eye the trees themselves stand there (field3d/trees.ts) and the land under them is the wood's floor. */
export const TERRAIN_VS = /* glsl */ `
uniform sampler2D uLand; uniform vec4 uGrid; uniform vec3 uEye; uniform float uTreeR; uniform float uSide;
varying vec3 vW; varying vec3 vN; varying float vCan;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec2 size = vec2(textureSize(uLand, 0));
  float wood = textureLod(uLand, ((w.xz - uGrid.xy) / uGrid.zw + 0.5) / size, 0.0).r;
  float d = length(w.xyz - uEye);
  float can = uSide > 0.5 ? 0.0 : smoothstep(0.4, 0.85, wood) * 18.0 * smoothstep(uTreeR * 0.78, uTreeR * 1.02, d);
  w.y += can;
  vCan = can; vW = w.xyz; vN = normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const TERRAIN_FS = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${AIR_GLSL}
uniform sampler2D uShadeMap; uniform sampler2D uCover; uniform vec4 uGrid; uniform float uYRef; uniform float uCurveK;
uniform float uShowCover; uniform float uContours;
uniform vec4 uRing; uniform vec3 uRingColour;
uniform float uSide;
/* a town's paving (field3d/city.ts): r the plan's streets, g its squares, b inside a quarter; over the rectangle uCityRect */
uniform sampler2D uCity; uniform vec4 uCityRect; uniform float uCityOn;
/* a plan that stops at its sheet's frame (Paris, 1705): over this many metres in from the frame its streets and squares melt into
   the fields along a ragged line (0: no melting) — reconstruction, field3d/city.ts City.fringe */
uniform float uCityFade;
/* the yards behind the houses (City.yardMask): r a trodden yard, g a kitchen garden's beds, b an orchard, a the lot's direction */
uniform sampler2D uYard; uniform float uYardOn;
/* a castle's dry moat (field3d/works.ts draws it under the street): the land is cut away where uCut's r is set, over uCutRect */
uniform sampler2D uCut; uniform vec4 uCutRect; uniform float uCutOn;
varying vec3 vW; varying vec3 vN; varying float vCan;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
${STRIP_GLSL}
${LAND_GLSL}
${DAPPLE_GLSL}
${LAND_MATERIAL_GLSL}
float line(float v, float stepv, float w) { float fw = max(fwidth(v), 1e-4); float d = abs(fract(v / stepv + 0.5) - 0.5) * stepv; return 1.0 - smoothstep(w * fw, (w + 1.2) * fw, d); }
void main() {
  vec2 size = vec2(textureSize(uCover, 0));
  vec2 uv = ((vW.xz - uGrid.xy) / uGrid.zw + 0.5) / size;
  vec3 n = normalize(vN);
  float d = length(vW - uEye);
  vec3 col;
  if (uSide > 0.5) {
    /* the cut side of the block: plain, darker, so the edge of the measured land reads as an edge */
    col = vec3(0.42, 0.39, 0.33) * (0.55 + 0.45 * max(dot(n, uSun), 0.0));
  } else {
    if (uCutOn > 0.5) {
      vec2 cu = (vW.xz - uCutRect.xy) / (uCutRect.zw - uCutRect.xy);
      if (cu.x > 0.0 && cu.y > 0.0 && cu.x < 1.0 && cu.y < 1.0 && texture(uCut, cu).r > 0.5) discard;
    }
    vec2 mk = texture(uCover, uv).rg;
    float lit = texture(uShadeMap, uv).r;
    vec2 p = vW.xz;
    float far_ = smoothstep(60.0, 900.0, d);
    /* the land of 1812, reconstructed (field3d/cover.ts) */
    float woodK;
    vec3 base = landPaint(p, uv, d, vCan, woodK);
    /* the ground's own grain close by, so distance and size read at a man's height (it fades before it could shimmer) */
    float span = length(fwidth(p));
    float detail = 1. - smoothstep(.035,.24,span);
    float closeUp = 1. - smoothstep(20.,95.,d);
    float patchTone = n2(p * .07);
    vec4 grain = vec4(.5);
    if (d < 220.) grain = vec4(n2(p*.37),n2(p*1.3),n2(p*4.7),surfNoise(p*13.));
    float grit = dot(grain-.5, vec4(.3,.35,.2*detail,.15*detail));
    base *= .96 + .08 * patchTone + .26 * (1.-smoothstep(20.,220.,d)) * grit;
    float hard = 0., polish = 0.;
#ifndef WINTER_SQUARE
    // Damp soil catches the sky where rain collects in shallow hollows.
    // Exclude the modern reservoir, steep slopes and the floor under trees.
    float bank = uRiver * smoothstep(.015,.48,mk.g);
    float hollow = smoothstep(.12,.32,grit) * smoothstep(.986,.999,n.y);
    float dew = .13*uMist.z*(1.-smoothstep(.09,.36,uSun.y));
    float pool = (1.-woodK) * max(.34*bank,max(dew,uRainFilm)*hollow);
    base *= 1. - .25 * bank - .32 * dew * closeUp;
    /* a town: cobbles on the plan's streets and squares, trodden earth at a street's edge and in the yards (reconstruction) */
    if (uCityOn > 0.5) {
      vec2 cuv = (p - uCityRect.xy) / (uCityRect.zw - uCityRect.xy);
      if (cuv.x > 0.0 && cuv.y > 0.0 && cuv.x < 1.0 && cuv.y < 1.0) {
        vec3 m = texture(uCity, cuv).rgb;
        /* cobbles: rounded stones of ≈ 22 cm, each its own shade, the joints dark with sand; near the eye only (they would shimmer
           farther), the stone's average colour beyond */
        float nearC = 1.0 - smoothstep(10.0, 60.0, d);
        vec3 cob = vec3(0.5, 0.47, 0.42) * (0.92 + 0.1 * n2(p * 0.9)) * (0.94 + 0.12 * n2(p * 0.13));
        vec3 earth = trodden(vec3(0.47, 0.41, 0.32) * (0.9 + 0.16 * n2(p * 0.45) + 0.06 * n2(p * 3.1)), p, span);
        cob = mix(trodden(cob, p, span), cob, nearC);
        float street = smoothstep(0.3, 0.6, m.r), sq = smoothstep(0.3, 0.6, m.g);
        float edgeK = 1.0;
        if (uCityFade > 0.0) {
          vec2 dd = min(p - uCityRect.xy, uCityRect.zw - p);
          float de = min(dd.x, dd.y) + ((n2(p * 0.004) - 0.5) * 220.0 + (n2(p * 0.021) - 0.5) * 70.0) * uCityFade / 420.0;
          edgeK = smoothstep(10.0, uCityFade, de);
          street *= edgeK; sq *= edgeK;
        }
        hard = max(street * smoothstep(.55,.95,m.r),sq);
        float paved = hard * nearC;
        if (paved > 0.) {
          // Reuse the same bevel for colour and light. The puddles in
          // the joints follow the rain track and flatten the local slope.
          vec4 stone = pavingSample(p);
          // Darker grit between the polished crowns, wet only in the
          // deepest pockets in dry weather. Rain joins these into puddles.
          float low = smoothstep(.78,.99,stone.y);
          pool = mix(pool, stone.y * mix(.23*low,1.,uRainFilm),paved);
          polish = paved * (.17 + .54*stone.y);
          vec2 slope = stone.zw * (1. - .92 * pool);
          float side = dot(slope,uSun.xz);
          vec3 face = cob * (.16 + .98 * stone.x) * (1. - .15*uRainFilm);
          face *= 1. + .48 * side;
          cob = mix(cob,face,nearC);
          n = normalize(n + vec3(slope.x,0.,slope.y)*paved);
        }
        base = mix(base, mix(earth, cob, smoothstep(0.55, 0.95, m.r)), street * 0.96);
        base = mix(base, cob * vec3(1.02, 1.0, 0.97), sq);
        /* the town's open land that is neither street, square nor quarter (a bank, a waste, a garden's edge): grass, not fields */
        vec3 grass = openLand(p, span);
        /* inside a quarter: trodden yards and kitchen gardens, patchy — not the furrows of a field */
        vec3 yard = mix(earth * 1.04, grass * 0.95, smoothstep(0.35, 0.75, n2(p * 0.045) * 0.7 + n2(p * 0.21) * 0.3));
        base = mix(base, yard, 0.92 * smoothstep(0.4, 0.75, m.b) * (1.0 - street) * (1.0 - sq) * mix(0.35, 1.0, edgeK));
        float rowLane = 0.0;
        if (uYardOn > 0.5) {
          vec4 y4 = texture(uYard, cuv);
          float inQ = smoothstep(0.4, 0.75, m.b) * (1.0 - street) * (1.0 - sq);
          /* a yard: trodden earth, a little straw and grass at its edges */
          /* A-33: a lane of the trading rows (r and g both): trodden earth, darker in the ruts, wherever it lies, not under a street */
          rowLane = y4.r * y4.g;
          base = mix(base, earth * (0.86 + 0.12 * n2(p * 0.9) + 0.06 * n2(p * 6.0)) * vec3(0.98, 0.96, 0.93), rowLane * (1.0 - street) * (1.0 - sq) * 0.95);
          base = mix(base, earth * (0.97 + 0.08 * n2(p * 1.3)), y4.r * (1.0 - y4.g) * inQ * 0.9);
          /* a kitchen garden: beds across the lot, soil and greens in turn, the rows melting into their average far off */
          float th = y4.a * 3.14159265, s = dot(p, vec2(cos(th), sin(th)));
          float rowK = 1.0 - smoothstep(60.0, 220.0, d);
          float bed = mix(0.5, smoothstep(0.3, 0.55, abs(fract(s / 1.8) - 0.5) * 2.0), rowK);
          vec3 soil = vec3(0.34, 0.28, 0.2) * (0.9 + 0.2 * n2(p * 0.8)), greens = mix(vec3(0.3, 0.4, 0.18), vec3(0.42, 0.46, 0.22), n2(p * 0.11 + 3.0));
          base = mix(base, mix(soil, greens, bed), y4.g * (1.0 - y4.r) * inQ * 0.95);
          /* an orchard: mown grass under the trees */
          base = mix(base, grass * vec3(0.88, 0.98, 0.86), y4.b * inQ * 0.9);
        }
        /* the town's open land is grass, but not a lane of the trading rows (A-33) */
        base = mix(base, grass, (1.0 - smoothstep(0.3, 0.7, m.b)) * (1.0 - street) * (1.0 - sq) * (1.0 - rowLane));
      } else {
        /* beyond the plan's sheet the town's common runs out into the fields along a ragged line (materials.ts) */
        float green = townCommon(p, uCityRect) * (1.0 - woodK);
        if (green > 0.0) base = mix(base, openLand(p, span), green);
      }
    }
    /* steep banks show their earth */
    base = mix(base, vec3(0.45, 0.38, 0.28), clamp((1.0 - n.y) * 3.0 - 0.25, 0.0, 0.45) * (1.0 - woodK));
#else
    // Drifting snow bridges the joints in the stone. Two worn grooves
    // about 1.35 m apart bend along the square, revealing slush and grit.
    vec2 lane = vec2(dot(p,vec2(.986,-.167)),dot(p,vec2(.167,.986)));
    float bend = n2(p*.055)-.5;
    float across = mod(lane.y + 1.36*bend + 4.5, 9.) - 4.5;
    float groove = abs(abs(across + .1*grit)-.675);
    float rut = (1.-smoothstep(.047,.139 + .13*grain.z, groove))*closeUp
                * (1.-smoothstep(.18,.46,fwidth(lane.y)));
    // An alternating line of boot prints, partly filled by drifting snow.
    float foot = lane.x*1.52 + bend;
    vec2 sole = vec2((fract(foot)-.5)*.66,across-1.35-.19*mod(floor(foot),2.)-.18*grit);
    float printK = (1.-smoothstep(.58,1.25,length(sole*vec2(7.,16.)))) * detail;
    float packedSnow = max(rut,printK) * (.48 + .52*grain.x);
    // Laid along the wind in long low drifts, as on the river's ice (city.ts).
    vec2 lee = vec2(dot(p,vec2(.92,.39)), dot(p,vec2(-.39,.92)));
    float drift = n2(lee*vec2(.105,.21) + 2.6*vec2(n2(p*.031+17.),patchTone));
    vec3 powder = vec3(.77,.837,.90) + .20*grit + .05*(patchTone-.5) + .11*(drift-.5);
    // The plan's streets and squares are trodden and driven: grey packed snow, in patches
    // on a square, the ruts of sledges along a street (reconstruction).
    if (uCityOn > .5) {
      vec2 cuv = (p - uCityRect.xy) / (uCityRect.zw - uCityRect.xy);
      if (cuv.x > 0. && cuv.y > 0. && cuv.x < 1. && cuv.y < 1.) {
        /* no kerb shows through the snow: the plan's edge is spread over some twenty metres */
        vec2 o = 11./(uCityRect.zw - uCityRect.xy);
        vec3 m = .2*(texture(uCity,cuv) + texture(uCity,cuv+o*vec2(1.,.4)) + texture(uCity,cuv+o*vec2(-.4,1.)) + texture(uCity,cuv-o*vec2(1.,.4)) + texture(uCity,cuv-o*vec2(-.4,1.))).rgb;
        float tread = n2(p*.037+5.)*.55 + n2(p*.13+1.)*.3 + mix(.5,n2(p*.61),1.-smoothstep(.4,1.5,span))*.15;
        float driven = max(smoothstep(.1,.9,m.r)*(.45+.55*smoothstep(.25,.6,tread)), smoothstep(.1,.9,m.g)*smoothstep(.3,.7,tread));
        powder = mix(powder, vec3(.60,.625,.645) + .12*(tread-.5), driven*.6);
      }
    }
    vec3 ice = mix(vec3(.52,.60,.67),vec3(.37,.315,.27),grain.y);
    base = mix(powder,ice,packedSnow*.82);
    polish = .13+.68*packedSnow;
    float pool = .38*packedSnow*smoothstep(.34,.75,grain.z);
#endif
    // Shared micro-slope for earth and snow. Do not displace the surveyed mesh.
    float relief = (1.-hard)*detail*(1.-woodK)*(1.-pool)*.115;
    n = normalize(n+vec3(grain.z-.5,0.,grain.w-.5)*relief);
    base = landMaterial(base, p, vW.y - vCan + uCurveK * dot(vW.xz, vW.xz), n, woodK, d);
    base *= 1.-.35*pool*closeUp;
    /* lines of equal height (off unless asked): thin every 2.5 m, firmer every 10 m; they fade where they would crowd */
    float hAbs = vW.y - vCan + uYRef + uCurveK * dot(vW.xz, vW.xz);
    float fade = 1.0 - smoothstep(0.35, 0.9, fwidth(hAbs) / 2.5);
    float c = (line(hAbs, 2.5, 0.35) * 0.14 + line(hAbs, 10.0, 0.6) * 0.26) * fade * uContours;
    base = mix(base, vec3(0.22, 0.18, 0.12), c);
    /* where the heights are an estimate (under today's woods and villages), when asked */
    float est = mk.r * uShowCover;
    float hatch = 1.0 - smoothstep(0.42, 0.5, abs(fract((p.x - p.y) / 18.0) - 0.5));
    base = mix(base, mix(vec3(0.62, 0.66, 0.52), vec3(0.42, 0.48, 0.36), hatch * (1.0 - far_)), est * 0.55);
    /* the reservoir of 1960: hatched, the valley under it unknown */
    if (mk.g > 0.5 && uRiver < 0.5) {
      float hw = 1.0 - smoothstep(0.30, 0.42, abs(fract((p.x + p.y) / 22.0) - 0.5));
      base = mix(vec3(0.70, 0.72, 0.72), vec3(0.47, 0.53, 0.58), hw * (1.0 - far_ * 0.7));
      lit = 1.0;
      pool = polish = 0.;
    }
    /* the ring of a place the sources put only roughly: dashed, on the ground */
    if (uRing.z > 0.0) {
      float r = length(p - uRing.xy);
      float w = max(fwidth(r), 0.5) * 1.6;
      float ring = 1.0 - smoothstep(w, w * 2.0, abs(r - uRing.z));
      float dash = step(0.5, fract(atan(p.y - uRing.y, p.x - uRing.x) * uRing.z / 60.0));
      base = mix(base, uRingColour, ring * dash * 0.85);
      base = mix(base, uRingColour, (1.0 - smoothstep(uRing.z - w, uRing.z, r)) * 0.08);
    }
    /* the sun's light measured against what it gives flat open ground at this hour: the eye adapts to the low sun, the relief
       keeps its light and shade; a canopy shades its own floor, and its crowns catch the light unevenly */
    float direct = max(dot(n, uSun), 0.0) * lit;
    float rel = min(direct / max(uSun.y, 0.08), 2.2);
    float under = woodK * (1.0 - clamp(vCan / 10.0, 0.0, 1.0));
    /* the sun through the crowns: spots on the floor of a wood that move with it (a reconstruction) */
    if (under > 0.0 && d < 90.0 && uSun.y > 0.0) {
      rel = max(rel, under * 2.4 * dapple(p, 13.0) * (1.0 - smoothstep(40.0, 90.0, d)) * smoothstep(0.0, 0.2, uSun.y));
    }
    vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
    col = base * (amb * (0.85 - 0.12 * under) + uSunColour * (rel * 0.55 * (1.0 - 0.6 * under) + 0.05 * under));
    // Environment reflection is already lit. Apply it after diffuse shading.
    if (closeUp > 0. && polish+pool > .001) {
      vec3 view = (uEye-vW)/max(d,.001);
      vec3 normal = normalize(mix(n,vec3(0.,1.,0.),pool*.95));
      vec3 ray = reflect(-view,normal);
      float grazing = 1.-clamp(dot(normal,view),0.,1.);
      float fresnel = .025+.85*pow(grazing,5.);
      float roughness = mix(.82-.35*polish,.18,pool);
      float sun = pow(max(0.,dot(ray,uSun)), 12./(roughness*roughness));
      float sheen = closeUp * (.15*polish + .76*pool);
      col = mix(col,skyIn(ray,p),sheen*fresnel);
      col += uSunColour * lit * sun * sheen;
    }
    /* a river of the time: water, a mirror of the hour's sky (field3d/materials.ts) */
    if (uRiver > 0.5 && mk.g > 0.05) col = mix(col, riverWater(vW, d, lit, mk.g), smoothstep(0.3, 0.7, mk.g));
  }
  col = inAir(col, vW, d);
  gl_FragColor = vec4(col, 1.0);
}`;
