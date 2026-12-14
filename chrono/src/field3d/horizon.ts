/* field3d/horizon.ts — the land beyond the measured square, out to ≈ 40 km: the field runs to the horizon, the square is not read
   as a square.

   The file beside the page (tools/horizon.py: Copernicus GLO-30 averaged to 3″, a near grid at 6″ and a far one at 12″) gives a
   height and a class at each point: land, wood (today's canopy, as the square's reconstruction takes it), water (where the model is
   flat as a mirror), today's town (neutral land). The mesh is a set of rings round the square: the first is the square's own edge
   point for point (so there is no crack and no step), the next ones farther apart the farther out (30 m, then ×1.09 a ring) and with
   fewer points, out to the file's edge less a kilometre; neighbouring rings are zipped by their places along the ring. Within the
   first 2.5 km the height goes over from the square's edge to the far model (the two models do not quite agree where the square
   took the cover off); the paint goes over from the square's own land use at its edge to the far classes in 500 m. A far wood
   keeps the surface model's canopy, so it stands on the horizon as a wood. The Earth's curve is in the
   heights as in the square's; the air (AIR_GLSL) takes the far land into its haze, and the outer few kilometres go to the fog's
   colour, so the end of the data is never an edge. One mesh, one draw call. */
import * as THREE from 'three';
import { AIR_GLSL } from './common';
import { LAND_GLSL, STRIP_GLSL } from './cover';
import type { Ground } from './ground';
import { isGridFile, readGridFile } from './gridfile';
import { LAND_MATERIAL_GLSL } from './materials';

interface FarGrid { north: number; west: number; stepLat: number; stepLng: number; rows: number; cols: number; q: Uint16Array }
export interface FarLand { base: number; unit: number; near: FarGrid; far: FarGrid; note: string; notice: string }

/** The far land's file: its grid file (field3d/gridfile.ts: the heights and the classes of each grid as layers, the rest in its
 *  header), or the older JSON with each grid in base64. A point is a height and a class in 16 bits (14 and 2), as tools/horizon.py
 *  computes it. */
export async function readFar(raw: unknown): Promise<FarLand | null> {
  let r = raw as { base?: number; unit?: number; near?: Record<string, unknown>; far?: Record<string, unknown>; note?: string; source?: { notice?: string } } | null;
  let q: ((name: 'near' | 'far') => Uint16Array | null) = (name) => {
    const s = atob(r![name]!.data as string), b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return new Uint16Array(b.buffer);
  };
  if (raw instanceof ArrayBuffer && isGridFile(raw)) {
    const g = await readGridFile(raw);
    r = g.meta as typeof r;
    q = (name) => {
      const h = g.layers.get(`${name}.h`)?.data, c = g.layers.get(`${name}.c`)?.data;
      if (!h || !c || h.length !== c.length) return null;
      const out = new Uint16Array(h.length);
      for (let i = 0; i < h.length; i++) out[i] = (h[i]! & 16383) | (c[i]! << 14);
      return out;
    };
  }
  if (!r || typeof r.base !== 'number' || !r.near || !r.far) return null;
  const grid = (name: 'near' | 'far'): FarGrid | null => {
    const g = r![name]!, data = q(name);
    return data ? { north: g.north as number, west: g.west as number, stepLat: g.stepLat as number, stepLng: g.stepLng as number, rows: g.rows as number, cols: g.cols as number, q: data } : null;
  };
  const near = grid('near'), far = grid('far');
  return near && far ? { base: r.base, unit: r.unit ?? 0.5, near, far, note: r.note ?? '', notice: r.source?.notice ?? '' } : null;
}

/** the height (m above the sea) and the shares of wood, water and town at a place, bilinear on the finer grid that covers it */
function sample(f: FarLand, lat: number, lng: number): { h: number; wood: number; water: number; town: number; inside: boolean } {
  for (const g of [f.near, f.far]) {
    const gx = (lng - g.west) / g.stepLng, gz = (g.north - lat) / g.stepLat;
    if (gx < 0 || gz < 0 || gx > g.cols - 1.001 || gz > g.rows - 1.001) continue;
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
    let h = 0, wood = 0, water = 0, town = 0;
    for (const [di, dj, w] of [[0, 0, (1 - fx) * (1 - fz)], [1, 0, fx * (1 - fz)], [0, 1, (1 - fx) * fz], [1, 1, fx * fz]] as const) {
      const v = g.q[(j + dj) * g.cols + i + di]!, c = v >> 14;
      h += (f.base + (v & 16383) * f.unit) * w;
      if (c === 1) wood += w; else if (c === 2) water += w; else if (c === 3) town += w;
    }
    return { h, wood, water, town, inside: true };
  }
  return { h: f.base, wood: 0, water: 0, town: 0, inside: false };
}

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Horizon {
  readonly mesh: THREE.Mesh;
  /** the far land's reach from the square's middle, metres (west–east and north–south half-widths) */
  readonly reach: [number, number];

  constructor(g: Ground, f: FarLand, uniforms: Record<string, THREE.IUniform>) {
    const [w0, n0, e0, s0] = g.bounds, cx = (w0 + e0) / 2, cz = (n0 + s0) / 2, hx0 = (e0 - w0) / 2, hz0 = (s0 - n0) / 2;
    /* the far file's reach round the square's middle, less a kilometre */
    const nw = g.toLocal(f.far.north, f.far.west), se = g.toLocal(f.far.north - f.far.stepLat * (f.far.rows - 1), f.far.west + f.far.stepLng * (f.far.cols - 1));
    const HX = Math.max(hx0 + 2000, Math.min(cx - nw.x, se.x - cx) - 1000), HZ = Math.max(hz0 + 2000, Math.min(cz - nw.z, se.z - cz) - 1000);
    this.reach = [HX, HZ];
    /* the rings' offsets: 30 m, then each ×1.09, scaled so the last reaches the file's reach on both axes */
    const offs: number[] = [0];
    for (let sp = 30, o = 0; o < Math.max(HX - hx0, HZ - hz0); sp *= 1.09) { o += sp; offs.push(o); }
    const K = offs.length - 1, oK = offs[K]!;
    /* ring 0: the square's edge, point for point, clockwise from the north-west corner; its places along the ring (0..1) */
    const edge: { i: number; j: number }[] = [];
    for (let i = 0; i < g.cols - 1; i++) edge.push({ i, j: 0 });
    for (let j = 0; j < g.rows - 1; j++) edge.push({ i: g.cols - 1, j });
    for (let i = g.cols - 1; i > 0; i--) edge.push({ i, j: g.rows - 1 });
    for (let j = g.rows - 1; j > 0; j--) edge.push({ i: 0, j });
    const per0 = 4 * (hx0 + hz0);
    const along = (x: number, z: number, hx: number, hz: number): number => {
      /* the place along a rectangle's ring (clockwise from its north-west corner), 0..1 */
      const L = 4 * (hx + hz);
      if (Math.abs(z - (cz - hz)) < 1e-3 && x < cx + hx) return (x - (cx - hx)) / L;
      if (Math.abs(x - (cx + hx)) < 1e-3 && z < cz + hz) return (2 * hx + z - (cz - hz)) / L;
      if (Math.abs(z - (cz + hz)) < 1e-3 && x > cx - hx) return (2 * hx + 2 * hz + (cx + hx - x)) / L;
      return (4 * hx + 2 * hz + (cz + hz - z)) / L;
    };
    const onRing = (s: number, hx: number, hz: number): [number, number] => {
      let d = s * 4 * (hx + hz);
      if (d < 2 * hx) return [cx - hx + d, cz - hz]; d -= 2 * hx;
      if (d < 2 * hz) return [cx + hx, cz - hz + d]; d -= 2 * hz;
      if (d < 2 * hx) return [cx + hx - d, cz + hz]; d -= 2 * hx;
      return [cx - hx, cz + hz - d];
    };
    void per0;
    const pos: number[] = [], seam: number[] = [], cls: number[] = [], idx: number[] = [];
    const flatAt = (x: number, z: number): number => g.heightAt(x, z) + g.curve * (x * x + z * z);
    let prev: { s: number; v: number }[] = [];
    for (let k = 0; k <= K; k++) {
      const t = offs[k]! / oK, hx = hx0 + (HX - hx0) * t, hz = hz0 + (HZ - hz0) * t;
      const ring: { s: number; v: number }[] = [];
      const add = (x: number, z: number, s: number, flat: number): void => {
        const o = offs[k]!;
        const ll = g.toLatLng(x, z), far = sample(f, ll.lat, ll.lng);
        /* the square's edge height carried out, going over to the far model in 2.5 km */
        const ex = Math.min(e0, Math.max(w0, x)), ez = Math.min(s0, Math.max(n0, z));
        const blend = k === 0 ? 0 : smooth(0, 2500, o);
        const h = k === 0 ? flat : flatAt(ex, ez) * (1 - blend) + (far.h - g.yRef) * blend;
        ring.push({ s, v: pos.length / 3 });
        pos.push(x, h - g.curve * (x * x + z * z), z);
        /* how far out of the square (m); fade: 1 in the last tenth of the reach (to the fog's colour) */
        const fade = smooth(0.82, 1, Math.max(Math.abs(x - cx) / HX, Math.abs(z - cz) / HZ));
        seam.push(o, fade);
        cls.push(far.wood * (1 - far.town), far.water, far.town);
      };
      if (k === 0) {
        for (const p of edge) {
          const x = g.x0 + p.i * g.dx, z = g.z0 + p.j * g.dz;
          add(x, z, along(x, z, hx0, hz0), g.h[p.j * g.cols + p.i]!);
        }
      } else {
        const sp = offs[k]! - offs[k - 1]!, per = 4 * (hx + hz);
        const n = Math.max(240, Math.min(edge.length, Math.round(per / (sp * 1.6))));
        for (let q = 0; q < n; q++) { const s = q / n, [x, z] = onRing(s, hx, hz); add(x, z, s, 0); }
      }
      if (k > 0) {
        /* zip the two rings by their places along the ring */
        let i = 0, j = 0;
        const A = prev, B = ring, nA = A.length, nB = B.length;
        const sA = (q: number): number => (q < nA ? A[q]!.s : 1 + A[q - nA]!.s), sB = (q: number): number => (q < nB ? B[q]!.s : 1 + B[q - nB]!.s);
        while (i < nA || j < nB) {
          const a = A[i % nA]!.v, b = B[j % nB]!.v;
          if (j >= nB || (i < nA && sA(i + 1) < sB(j + 1))) { idx.push(a, B[j % nB]!.v, A[(i + 1) % nA]!.v); i++; }
          else { idx.push(a, b, B[(j + 1) % nB]!.v); j++; }
        }
      }
      prev = ring;
    }
    /* every triangle faces up */
    for (let q = 0; q < idx.length; q += 3) {
      const a = idx[q]! * 3, b = idx[q + 1]! * 3, c = idx[q + 2]! * 3;
      const ux = pos[b]! - pos[a]!, uz = pos[b + 2]! - pos[a + 2]!, vx = pos[c]! - pos[a]!, vz = pos[c + 2]! - pos[a + 2]!;
      if (uz * vx - ux * vz < 0) { const t = idx[q + 1]!; idx[q + 1] = idx[q + 2]!; idx[q + 2] = t; }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aSeam', new THREE.Float32BufferAttribute(seam, 2));
    geo.setAttribute('aClass', new THREE.Float32BufferAttribute(cls, 3));
    geo.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: FAR_VS, fragmentShader: FAR_FS });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
  }

  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

/* the edge's canopy is raised as the square raises it (TERRAIN_VS), fading out over the first rings, so the seam has no step */
const FAR_VS = /* glsl */ `
uniform sampler2D uLand; uniform vec4 uGrid; uniform vec3 uEye; uniform float uTreeR;
attribute vec2 aSeam; attribute vec3 aClass;
varying vec3 vW; varying vec3 vN; varying vec2 vSeam; varying vec3 vClass; varying vec2 vEdgeUV;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec2 size = vec2(textureSize(uLand, 0));
  vec2 uv = clamp(((w.xz - uGrid.xy) / uGrid.zw + 0.5) / size, 0.5 / size, 1.0 - 0.5 / size);
  float wood = textureLod(uLand, uv, 0.0).r;
  float d = length(w.xyz - uEye);
  w.y += smoothstep(0.4, 0.85, wood) * 18.0 * smoothstep(uTreeR * 0.78, uTreeR * 1.02, d) * (1.0 - smoothstep(0.0, 120.0, aSeam.x));
  vW = w.xyz; vN = normal; vSeam = aSeam; vClass = aClass; vEdgeUV = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FAR_FS = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform vec4 uGrid;
${AIR_GLSL}
varying vec3 vW; varying vec3 vN; varying vec2 vSeam; varying vec3 vClass; varying vec2 vEdgeUV;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
${STRIP_GLSL}
${LAND_GLSL}
${LAND_MATERIAL_GLSL}
void main() {
  vec3 n = normalize(vN);
  vec2 p = vW.xz;
  float d = length(vW - uEye);
  /* the square's own land use at its edge, carried out 250–1550 m — a wandering line, so the square's edge is never a ruler's */
  float woodE;
  vec3 edge = landPaint(p, vEdgeUV, d, 10.0, woodE);
  float seamK = 1.0 - smoothstep(0.0, 1.0, vSeam.x / (250.0 + 1300.0 * n2(p * 0.0016) * n2(p * 0.0007 + 4.0)));
  /* the far classes: fields and meadows of a neutral tone (their strips while they can be seen), today's canopy as wood, water,
     today's town as plain land */
  float mid = 1.0 - smoothstep(2500.0, 9000.0, d);
  vec3 fields = mix(vec3(0.55, 0.52, 0.37), vec3(0.47, 0.5, 0.32), n2(p * 0.0011)) * (0.9 + 0.18 * n2(p * 0.004));
  fields = mix(fields, arable(p, d) * 0.97, mid * 0.75);
  /* the wood's canopy as the square paints it from afar: spruce dark, birch and aspen lighter, crowns mottled */
  float crowns = n2(p * 0.16) * 0.6 + n2(p * 0.5) * 0.4;
  vec3 wood = mix(vec3(0.16, 0.22, 0.15), vec3(0.29, 0.36, 0.19), smoothstep(0.35, 0.65, n2(p * 0.011 + 3.0)));
  wood *= mix(0.62 + 0.55 * crowns, 0.9, smoothstep(800.0, 4000.0, d));
  /* a far wood lies in the air as a softer, lighter green, not a hole in the land */
  wood = mix(wood, vec3(0.36, 0.4, 0.27), smoothstep(5000.0, 22000.0, d) * 0.55);
  vec3 c = mix(fields, vec3(0.5, 0.49, 0.42) * (0.92 + 0.12 * n2(p * 0.003)), smoothstep(0.3, 0.7, vClass.z) * 0.6);
  c = mix(c, wood, smoothstep(0.15, 0.75, vClass.x));
  c = mix(c, edge, seamK);
  float woodK = mix(smoothstep(0.15, 0.75, vClass.x), woodE, seamK);
  /* no shadow map out here: the material without the land shade (landMaterialF) */
  c = landMaterialF(c, p, vW.y + uCurveAir * dot(vW.xz, vW.xz), n, woodK, d);
  /* light: the sun on the slope as the square has it (no shadow map out here) */
  float rel = min(max(dot(n, uSun), 0.0) / max(uSun.y, 0.08), 2.2);
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
  vec3 col = c * (amb * (0.85 - 0.3 * woodK) + uSunColour * rel * 0.55 * (1.0 - 0.6 * woodK));
  /* water: the hour's sky in it */
  float wat = smoothstep(0.35, 0.65, vClass.y) * (1.0 - seamK);
  if (wat > 0.0) col = mix(col, riverWater(vW, d, 1.0, wat), wat);
  col = inAir(col, vW, d);
  /* the end of the data: the fog's own colour, never an edge */
  col = mix(col, uFog, vSeam.y);
  gl_FragColor = vec4(col, 1.0);
}`;
