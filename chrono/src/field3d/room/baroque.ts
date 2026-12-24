/* field3d/room/baroque.ts — the parametric architecture and garden kit of the 1:1 scenes (types/sandbox.ts `Fabric.features`).

   A palace front is not a box with a picture on it: here a façade is built as a wall of real thickness with real openings (the panes
   set back in the reveal, so an interior can be lit and the reveals throw their own shadows), its storeys, banded rustication, the
   order on the piers, string courses and a profiled main cornice swept round the whole outline with mitred corners, window surrounds
   with ears, sills, keystones and pediments, risalits with their pediments, an attic and a balustrade with figures. Roofs rise from the
   eaves ring by a profile of insets (a hip, a mansard's break, a bell, an octagonal dome, an ogee helmet), with lanterns, dormers and
   chimneys. The garden: terraces and their slopes, parterres with box scrolls drawn from a seed, basins with fountains, cascades,
   stairs, obelisks, sculpture and clipped trees. Far off: the city's skyline by bearing and distance.

   The kit knows no building by name: every measure is the data's. It returns geometry only (no materials, no renderer), so the
   tests can weigh it: one merged geometry a material for what is always drawn; near and far buckets per LOD group; one instanced
   prototype a repeated thing (a baluster, a box hedge, a yew, a sphinx); one skyline mesh. Normals on every face, no UVs (the
   materials map their surfaces in world space). Everything is a function of the data: the same data give the same vertices. */

import * as THREE from 'three';
import type {
  BalustradeFeature, BasinFeature, CascadeFeature, FacadeFeature, Feature, HedgeFeature, Lod, Material, ObeliskFeature,
  ParterreFeature, Risalit, RoofFeature, SculptureFeature, SkylineFeature, SkylineItem, StairFeature, TerraceFeature, TreeFeature, V2, V3,
} from '../../types/sandbox';
import { MATERIALS } from './fabric';
import { armOf, band, faceOf, hairOf, hand, head, legOf, shoe, skirt, trunk } from './figure';
import { isRussian, russianItem } from './russian';

const D2R = Math.PI / 180;
const UP = new THREE.Vector3(0, 1, 0);

/** A seeded generator: the same seed, the same garden on every device. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash3 = (x: number, y: number, z: number): number => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

/** Consecutive repeated points dropped (a zero chamfer gives them). */
function dedupe(pts: V3[], closed: boolean): V3[] {
  const out: V3[] = [];
  for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-6) out.push(p); }
  if (closed && out.length > 1) { const a = out[0]!, b = out[out.length - 1]!; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-6) out.pop(); }
  return out;
}

/* ———————————————————————————— the writer: triangles with normals, colour and the glow channel ———————————————————————————— */

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3(), _h = new THREE.Vector3();
const _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3(), _col = new THREE.Color();
const _na = new THREE.Vector3(), _nb = new THREE.Vector3(), _nc = new THREE.Vector3();

/** Writes triangles of one material in a local frame. `glow` is the material's extra channel: the light of a pane, the flow coordinate
 *  of moving water (metres along the fall; 0 is still water), the haze of a far silhouette. */
export class Writer {
  readonly pos: number[];
  readonly nor: number[];
  readonly col: number[];
  readonly glw: number[];
  /** colour multiplier: the inner faces of walls and the floors seen through windows are dim */
  shade = 1;
  /** a colour in place of the material's own (a trunk under a crown, a tiled roof far off) */
  tint: number | null = null;
  glow = 0;
  glowAt: ((p: THREE.Vector3) => number) | null = null;
  private m: THREE.Matrix4 | null = null;
  private readonly nm = new THREE.Matrix3();
  private readonly base: THREE.Color;
  private readonly grainK: number;
  /** a pen of its own (frame, shade, tint, glow) writing into `into`'s buffers, or into new ones */
  constructor(readonly material: Material, into?: Writer) {
    this.pos = into?.pos ?? []; this.nor = into?.nor ?? []; this.col = into?.col ?? []; this.glw = into?.glw ?? [];
    const m = MATERIALS[material];
    this.base = new THREE.Color(m.color);
    this.grainK = m.grain;
  }
  get count(): number { return this.pos.length / 3; }
  frame(m: THREE.Matrix4 | null): this {
    this.m = m;
    if (m) this.nm.getNormalMatrix(m);
    return this;
  }
  /** Draw `fn` in a frame nested in the current one (the current frame times `m`), then restore it. */
  within(m: THREE.Matrix4, fn: () => void): this {
    const outer = this.m;
    this.frame(outer ? outer.clone().multiply(m) : m);
    fn();
    this.frame(outer);
    return this;
  }
  private local(p: V3, out: THREE.Vector3): THREE.Vector3 {
    out.set(p[0], p[1], p[2]);
    return this.m ? out.applyMatrix4(this.m) : out;
  }
  private dir(d: V3, out: THREE.Vector3): THREE.Vector3 {
    out.set(d[0], d[1], d[2]);
    return this.m ? out.applyMatrix3(this.nm) : out;
  }
  private put(p: THREE.Vector3, n: THREE.Vector3) {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    const k = (1 - this.grainK * hash3(Math.floor(p.x * 3), Math.floor(p.y * 3), Math.floor(p.z * 3))) * this.shade;
    if (this.tint === null) _col.copy(this.base); else _col.setHex(this.tint);
    _col.multiplyScalar(k);
    this.col.push(_col.r, _col.g, _col.b);
    this.glw.push(this.glowAt ? this.glowAt(p) : this.glow);
  }
  /** A shape built elsewhere (a figure's trunk, a limb, a head from figure.ts), written in the current frame triangle by triangle, its
   *  own normals kept; its colours give way to the material's (A-26: a statue of the figures' own soft bodies) */
  geom(g: THREE.BufferGeometry): this {
    const p = g.getAttribute('position'), nr = g.getAttribute('normal'), ix = g.index;
    const n = ix ? ix.count : p.count, P = new THREE.Vector3(), N = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const k = ix ? ix.getX(i) : i;
      this.local([p.getX(k), p.getY(k), p.getZ(k)], P);
      if (nr) this.dir([nr.getX(k), nr.getY(k), nr.getZ(k)], N).normalize(); else N.set(0, 1, 0);
      this.put(P, N);
    }
    g.dispose();
    return this;
  }
  /** A flat triangle; `hint` (local) says which way its face looks, and the winding follows it. */
  tri(a: V3, b: V3, c: V3, hint?: V3): this {
    const A = this.local(a, _a), B = this.local(b, _b), C = this.local(c, _c);
    _n.crossVectors(_e1.subVectors(B, A), _e2.subVectors(C, A));
    const len = _n.length();
    if (len < 1e-9) return this;
    _n.divideScalar(len);
    if (hint && _n.dot(this.dir(hint, _h)) < 0) {
      _n.negate();
      this.put(A, _n); this.put(C, _n); this.put(B, _n);
    } else {
      this.put(A, _n); this.put(B, _n); this.put(C, _n);
    }
    return this;
  }
  /** A smooth triangle with its vertices' own normals (local). */
  triN(a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3): this {
    const A = this.local(a, _a), B = this.local(b, _b), C = this.local(c, _c);
    _n.crossVectors(_e1.subVectors(B, A), _e2.subVectors(C, A));
    if (_n.lengthSq() < 1e-18) return this;
    const NA = this.dir(na, _na).normalize(), NB = this.dir(nb, _nb).normalize(), NC = this.dir(nc, _nc).normalize();
    _h.copy(NA).add(NB).add(NC);
    if (_n.dot(_h) < 0) { this.put(A, NA); this.put(C, NC); this.put(B, NB); } else { this.put(A, NA); this.put(B, NB); this.put(C, NC); }
    return this;
  }
  quad(a: V3, b: V3, c: V3, d: V3, hint?: V3): this { return this.tri(a, b, c, hint).tri(a, c, d, hint); }
  /** An axis-aligned box in the local frame. `skip`: faces left out (b t l r f k: −y +y −x +x −z +z); `inner` dims the +z face. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = '', inner = 1): this {
    if (x1 - x0 < 1e-5 || y1 - y0 < 1e-5 || z1 - z0 < 1e-5) return this;
    if (!skip.includes('l')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    if (!skip.includes('r')) this.quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]);
    if (!skip.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    if (!skip.includes('t')) this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0]);
    if (!skip.includes('f')) this.quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [0, 0, -1]);
    if (!skip.includes('k')) {
      const s = this.shade;
      this.shade = s * inner;
      this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
      this.shade = s;
    }
    return this;
  }
  /** A polygon in the local x–y plane extruded from z0 to z1 (any winding; concave allowed). */
  prism(shape: V2[], z0: number, z1: number, caps = true, inner = 1): this {
    const n = shape.length;
    if (n < 3) return this;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = shape[i]!, q = shape[(i + 1) % n]!; area += p[0] * q[1] - q[0] * p[1]; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = shape[i]!, q = shape[(i + 1) % n]!;
      const dx = q[0] - p[0], dy = q[1] - p[1];
      this.quad([p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1], [s * dy, -s * dx, 0]);
    }
    if (caps) {
      const tris = THREE.ShapeUtils.triangulateShape(shape.map(([x, y]) => new THREE.Vector2(x, y)), []);
      for (const [i, j, k] of tris) {
        const a = shape[i]!, b = shape[j]!, c = shape[k]!;
        this.tri([a[0], a[1], z0], [b[0], b[1], z0], [c[0], c[1], z0], [0, 0, -1]);
        const sh = this.shade;
        this.shade = sh * inner;
        this.tri([a[0], a[1], z1], [b[0], b[1], z1], [c[0], c[1], z1], [0, 0, 1]);
        this.shade = sh;
      }
    }
    return this;
  }
  /** A body of revolution about the local y axis: profile [radius, height] from the foot up; smooth or faceted. */
  lathe(profile: V2[], segs: number, at: V3 = [0, 0, 0], smooth = true, phase = 0): this {
    const nrm: V2[] = profile.map((_, j) => {
      const acc: V2 = [0, 0];
      for (const k of [j - 1, j]) {
        const p = profile[k], q = profile[k + 1];
        if (!p || !q) continue;
        const dr = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dr, dy) || 1;
        acc[0] += dy / l; acc[1] += -dr / l;
      }
      const l = Math.hypot(acc[0], acc[1]) || 1;
      return [acc[0] / l, acc[1] / l];
    });
    for (let j = 0; j + 1 < profile.length; j++) {
      const [r0, y0] = profile[j]!, [r1, y1] = profile[j + 1]!;
      const dr = r1 - r0, dy = y1 - y0;
      for (let k = 0; k < segs; k++) {
        const t0 = phase + (k / segs) * Math.PI * 2, t1 = phase + ((k + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
        const P = (r: number, y: number, c: number, s: number): V3 => [at[0] + r * c, at[1] + y, at[2] + r * s];
        const a = P(r0, y0, c0, s0), b = P(r0, y0, c1, s1), c = P(r1, y1, c1, s1), d = P(r1, y1, c0, s0);
        if (smooth) {
          const N = (jj: number, cc: number, ss: number): V3 => [nrm[jj]![0] * cc, nrm[jj]![1], nrm[jj]![0] * ss];
          this.triN(a, b, c, N(j, c0, s0), N(j, c1, s1), N(j + 1, c1, s1));
          this.triN(a, c, d, N(j, c0, s0), N(j + 1, c1, s1), N(j + 1, c0, s0));
        } else {
          const tm = (t0 + t1) / 2, hint: V3 = [dy * Math.cos(tm), -dr, dy * Math.sin(tm)];
          this.quad(a, b, c, d, hint);
        }
      }
    }
    return this;
  }
  /** Rings of equal count joined face to face (a roof from its eaves to its ridge, a spire): each face looks away from the axis. */
  loft(rings: V3[][], closeTop = false, closeBottom = false): this {
    for (let i = 0; i + 1 < rings.length; i++) {
      const A = rings[i]!, B = rings[i + 1]!, n = A.length;
      const cx = (A.reduce((s, p) => s + p[0], 0) + B.reduce((s, p) => s + p[0], 0)) / (2 * n);
      const cz = (A.reduce((s, p) => s + p[2], 0) + B.reduce((s, p) => s + p[2], 0)) / (2 * n);
      for (let k = 0; k < n; k++) {
        const a = A[k]!, b = A[(k + 1) % n]!, c = B[(k + 1) % n]!, d = B[k]!;
        const mx = (a[0] + b[0] + c[0] + d[0]) / 4 - cx, mz = (a[2] + b[2] + c[2] + d[2]) / 4 - cz;
        const hint: V3 = Math.hypot(mx, mz) > 1e-6 ? [mx, 0, mz] : [0, 1, 0];
        this.quad(a, b, c, d, hint);
      }
    }
    if (closeTop) this.cap(rings[rings.length - 1]!, 1);
    if (closeBottom) this.cap(rings[0]!, -1);
    return this;
  }
  /** A flat polygon (local x–z at its own y) facing up (+1) or down (−1). */
  cap(ring0: V3[], up: 1 | -1): this {
    const ring = dedupe(ring0, true);
    if (ring.length < 3) return this;
    const tris = THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(p[0], p[2])), []);
    for (const [i, j, k] of tris) this.tri(ring[i]!, ring[j]!, ring[k]!, [0, up, 0]);
    return this;
  }
  fill(poly: V2[], y: number, up: 1 | -1 = 1): this { return this.cap(poly.map(([x, z]) => [x, y, z] as V3), up); }
  /** A profile [out, up] swept along a path (x, y, z each vertex) with mitred corners; out is away from the loop (closed) or to the
   *  path's right (open). Open paths get their ends capped. */
  sweep(path0: V3[], profile: V2[], closed: boolean, caps = !closed): this {
    const path = dedupe(path0, closed), n = path.length;
    if (n < 2) return this;
    const edges = closed ? n : n - 1;
    let area = 0;
    if (closed) for (let i = 0; i < n; i++) { const p = path[i]!, q = path[(i + 1) % n]!; area += p[0] * q[2] - q[0] * p[2]; }
    const sg = closed && area < 0 ? -1 : 1;
    const en: V2[] = [];
    for (let i = 0; i < edges; i++) {
      const p = path[i]!, q = path[(i + 1) % n]!;
      const dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1;
      en.push([sg * dz / l, -sg * dx / l]);
    }
    const miter: V2[] = path.map((_, i) => {
      const prev = closed ? en[(i - 1 + edges) % edges]! : en[Math.max(0, i - 1)]!;
      const next = closed ? en[i % edges]! : en[Math.min(edges - 1, i)]!;
      const d = 1 + prev[0] * next[0] + prev[1] * next[1];
      if (d < 0.15) return next;
      return [(prev[0] + next[0]) / d, (prev[1] + next[1]) / d];
    });
    const at = (i: number, o: number, u: number): V3 => {
      const p = path[i % n]!, m = miter[i % n]!;
      return [p[0] + m[0] * o, p[1] + u, p[2] + m[1] * o];
    };
    for (let i = 0; i < edges; i++) {
      const nn = en[i]!;
      for (let j = 0; j + 1 < profile.length; j++) {
        const [o0, u0] = profile[j]!, [o1, u1] = profile[j + 1]!;
        const dout = o1 - o0, dup = u1 - u0;
        const hint: V3 = [nn[0] * dup, -dout, nn[1] * dup];
        this.quad(at(i, o0, u0), at(i + 1, o0, u0), at(i + 1, o1, u1), at(i, o1, u1), hint);
      }
    }
    if (caps && !closed && profile.length >= 3) {
      const tris = THREE.ShapeUtils.triangulateShape(profile.map(([o, u]) => new THREE.Vector2(o, u)), []);
      const d0 = [path[1]![0] - path[0]![0], 0, path[1]![2] - path[0]![2]] as V3;
      const d1 = [path[n - 1]![0] - path[n - 2]![0], 0, path[n - 1]![2] - path[n - 2]![2]] as V3;
      for (const [a, b, c] of tris) {
        this.tri(at(0, ...profile[a]!), at(0, ...profile[b]!), at(0, ...profile[c]!), [-d0[0], 0, -d0[2]]);
        this.tri(at(n - 1, ...profile[a]!), at(n - 1, ...profile[b]!), at(n - 1, ...profile[c]!), d1);
      }
    }
    return this;
  }
  /** A low-poly ball (an icosahedron, subdivided once), squashed by `sy`. */
  ball(r: number, at: V3, sy = 1, detail = 1, jitter = 0, seed = 1): this {
    const g = new THREE.IcosahedronGeometry(1, detail), p = g.getAttribute('position');
    const R = rng(seed), bump = new Map<string, number>();
    const key = (x: number, y: number, z: number) => `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    const v = (i: number): V3 => {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = key(x, y, z);
      if (!bump.has(k)) bump.set(k, 1 + jitter * (R() - 0.5) * 2);
      const s = bump.get(k)! * r;
      return [at[0] + x * s, at[1] + y * s * sy, at[2] + z * s];
    };
    for (let i = 0; i < p.count; i += 3) {
      const a = v(i), b = v(i + 1), c = v(i + 2);
      this.tri(a, b, c, [(a[0] + b[0] + c[0]) / 3 - at[0], (a[1] + b[1] + c[1]) / 3 - at[1], (a[2] + b[2] + c[2]) / 3 - at[2]]);
    }
    g.dispose();
    return this;
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(this.glw, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

/* ———————————————————————————— the kit: buckets by material, LOD groups, instanced prototypes ———————————————————————————— */

type Detail = 'base' | 'near' | 'far';
interface Group { far: number; near: Map<Material, Writer>; farW: Map<Material, Writer> }
interface Instances { key: string; proto: string; material: Material; far: number; group: string; mats: THREE.Matrix4[]; tones: number[] }

export interface BuiltFeatures {
  /** always drawn: one geometry a material */
  base: Map<Material, THREE.BufferGeometry>;
  /** LOD groups: `near` drawn while the eye is within `far` metres of `box`, `farParts` beyond it */
  groups: { name: string; far: number; box: THREE.Box3; near: Map<Material, THREE.BufferGeometry>; farParts: Map<Material, THREE.BufferGeometry> }[];
  /** one instanced mesh each: a prototype and its placements */
  instanced: { key: string; material: Material; geometry: THREE.BufferGeometry; matrices: THREE.Matrix4[]; tones: number[]; far: number; box: THREE.Box3 }[];
  /** the distant city and hills, hazed by their true distance (glow channel) */
  skyline: THREE.BufferGeometry | null;
  /** moving water: the frame must be drawn while it runs */
  animated: boolean;
  /** the box of what casts shadows (the buildings, the sculpture, the trees), or null */
  shadowBox: THREE.Box3 | null;
}

class Kit {
  readonly base = new Map<Material, Writer>();
  readonly groups = new Map<string, Group>();
  readonly inst = new Map<string, Instances>();
  sky: Writer | null = null;
  animated = false;
  readonly shadow = new THREE.Box3();
  lod: Lod | undefined;
  id = '';
  /** a writer of the material in the current feature's bucket; the frame is set by the caller */
  w(material: Material, detail: Detail = 'base', frame: THREE.Matrix4 | null = null): Writer {
    let map = this.base;
    if (detail !== 'base' && this.lod) {
      const name = this.lod.group ?? this.id;
      let g = this.groups.get(name);
      if (!g) { g = { far: this.lod.far, near: new Map(), farW: new Map() }; this.groups.set(name, g); }
      g.far = Math.max(g.far, this.lod.far);
      map = detail === 'near' ? g.near : g.farW;
    } else if (detail === 'far') {
      /* no LOD: the far stand-in is never needed, the near detail is always drawn */
      return new Writer(material);
    }
    let root = map.get(material);
    if (!root) { root = new Writer(material); map.set(material, root); }
    return new Writer(material, root).frame(frame);
  }
  /** a placement of an instanced prototype; `tone` varies its colour (foliage) */
  place(proto: string, material: Material, m: THREE.Matrix4, tone = 1) {
    const group = this.lod ? this.lod.group ?? this.id : '';
    /* one set of instances a prototype and a material: a bronze Glory is not drawn in the stone of the warriors beside her (A-24) */
    const key = material === 'stone' ? `${proto}|${group}` : `${proto}|${group}|${material}`;
    let e = this.inst.get(key);
    if (!e) { e = { key, proto, material, far: this.lod?.far ?? Infinity, group, mats: [], tones: [] }; this.inst.set(key, e); }
    e.mats.push(m.clone());
    e.tones.push(tone);
  }
  cast(box: THREE.Box3) { this.shadow.union(box); }
}

/** The feature's own frame: at, turned about y (degrees, counter-clockwise seen from above). */
export function frameOf(at: V3, turn = 0): THREE.Matrix4 {
  return new THREE.Matrix4().makeRotationY(turn * D2R).setPosition(at[0], at[1], at[2]);
}
/** A frame on a wall edge: x along the edge from a to b, y up, z into the wall (the outer face at z = 0). */
function edgeFrame(parent: THREE.Matrix4, a: V2, b: V2, y = 0): THREE.Matrix4 {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  const X = new THREE.Vector3(dx / l, 0, dz / l), Z = new THREE.Vector3(-dz / l, 0, dx / l);
  /* outward is (dz, −dx); into the wall is its opposite, and X × Y = Z keeps the frame right-handed */
  const m = new THREE.Matrix4().makeBasis(X, UP, Z).setPosition(a[0], y, a[1]);
  return parent.clone().multiply(m);
}
/** A frame running from a towards b in plan: x across (to the right of the way down), y up, z along the way. */
function runFrame(from: V3, to: V3): { m: THREE.Matrix4; run: number } {
  const dx = to[0] - from[0], dz = to[2] - from[2], run = Math.hypot(dx, dz) || 1;
  const Z = new THREE.Vector3(dx / run, 0, dz / run), X = new THREE.Vector3(Z.z, 0, -Z.x);
  return { m: new THREE.Matrix4().makeBasis(X, UP, Z).setPosition(from[0], from[1], from[2]), run };
}
const apply = (m: THREE.Matrix4, p: V3): V3 => { const v = new THREE.Vector3(...p).applyMatrix4(m); return [v.x, v.y, v.z]; };

/* ———————————————————————————— profiles ———————————————————————————— */

/** The main cornice of a Viennese palace, [out, up] as shares of its projection and height: a frieze band, a bed moulding, the
 *  corona's soffit and drip, the cyma on top and the flat back to the wall. */
const CORNICE: V2[] = [[0, 0], [0.12, 0], [0.12, 0.1], [0.2, 0.16], [0.2, 0.3], [0.3, 0.36], [0.34, 0.44], [0.86, 0.5], [0.9, 0.56], [0.9, 0.74],
  [0.95, 0.78], [1, 0.9], [1, 1], [0, 1]];
const STRING: V2[] = [[0, 0], [0.07, 0], [0.07, 0.12], [0.12, 0.17], [0.12, 0.24], [0, 0.24]];
const scaleProfile = (p: V2[], w: number, h: number): V2[] => p.map(([o, u]) => [o * w, u * h]);

/* ———————————————————————————— the block's outline ———————————————————————————— */

export interface Edge { a: V2; b: V2; len: number; kind: 'front' | 'back' | 'side' | 'chamfer' | 'risalit' | 'return'; risalit?: Risalit }

/** The footprint of a block: a rectangle (or an octagon by its chamfer) with its risalits jutting from the front (−z) and the back.
 *  Wound so that the outward normal of an edge a→b is (dz, −dx). */
export function blockOutline(length: number, depth: number, chamfer = 0, risalits: Risalit[] = []): { pts: V2[]; edges: Edge[] } {
  const hx = length / 2, hz = depth / 2, c = Math.min(chamfer, hx * 0.99, hz * 0.99);
  const pts: V2[] = [], kinds: Edge['kind'][] = [], owners: (Risalit | undefined)[] = [];
  const push = (p: V2, k: Edge['kind'], r?: Risalit) => { pts.push(p); kinds.push(k); owners.push(r); };
  push([-hx + c, -hz], 'front');
  for (const r of [...risalits].filter((r) => r.side === 'front').sort((a, b) => a.offset - b.offset)) {
    const x0 = r.offset - r.width / 2, x1 = r.offset + r.width / 2;
    push([x0, -hz], 'return', r); push([x0, -hz - r.project], 'risalit', r); push([x1, -hz - r.project], 'return', r); push([x1, -hz], 'front');
  }
  if (c > 0) push([hx - c, -hz], 'chamfer');
  push([hx, -hz + c], 'side');
  if (c > 0) push([hx, hz - c], 'chamfer');
  push([hx - c, hz], 'back');
  for (const r of [...risalits].filter((r) => r.side === 'back').sort((a, b) => b.offset - a.offset)) {
    const x0 = r.offset - r.width / 2, x1 = r.offset + r.width / 2;
    push([x1, hz], 'return', r); push([x1, hz + r.project], 'risalit', r); push([x0, hz + r.project], 'return', r); push([x0, hz], 'back');
  }
  if (c > 0) push([-hx + c, hz], 'chamfer');
  push([-hx, hz - c], 'side');
  if (c > 0) push([-hx, -hz + c], 'chamfer');
  /* drop repeated points (a zero chamfer) */
  const P: V2[] = [], K: Edge['kind'][] = [], O: (Risalit | undefined)[] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, q = P[P.length - 1];
    if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6) { K[K.length - 1] = kinds[i]!; O[O.length - 1] = owners[i]; continue; }
    P.push(p); K.push(kinds[i]!); O.push(owners[i]);
  }
  if (P.length > 1 && Math.hypot(P[0]![0] - P[P.length - 1]![0], P[0]![1] - P[P.length - 1]![1]) < 1e-6) { P.pop(); K.pop(); O.pop(); }
  const edges: Edge[] = P.map((a, i) => {
    const b = P[(i + 1) % P.length]!;
    return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), kind: K[i]!, risalit: O[i] };
  });
  return { pts: P, edges };
}

/** The eaves height of a block: plinth, storeys, cornice and attic (where its roof stands). */
export function eavesOf(f: Pick<FacadeFeature, 'plinth' | 'storeys' | 'cornice' | 'attic'>): number {
  return f.plinth + f.storeys.reduce((s, x) => s + x.height, 0) + f.cornice.height + (f.attic ?? 0);
}

/** How many window axes each edge carries. */
function axesOf(f: FacadeFeature, edges: Edge[]): number[] {
  const out = edges.map((e) => {
    if (e.kind === 'risalit') return e.risalit!.axes;
    if (e.kind === 'return') return e.len >= 1.4 * f.bay ? Math.round(e.len / f.bay) : 0;
    if (e.kind === 'chamfer') return e.len >= 0.8 * f.bay ? 1 : 0;
    return e.len >= 0.7 * f.bay ? Math.max(1, Math.round(e.len / f.bay)) : 0;
  });
  if (f.axes !== undefined) {
    /* the long fronts' plain axes, shared by the plain edges of each front by their lengths (largest remainder) */
    for (const side of ['front', 'back'] as const) {
      const idx = edges.map((e, i) => (e.kind === side ? i : -1)).filter((i) => i >= 0);
      const total = idx.reduce((s, i) => s + edges[i]!.len, 0);
      if (!total) continue;
      const want = idx.map((i) => (f.axes! * edges[i]!.len) / total), got = want.map(Math.floor);
      let left = f.axes - got.reduce((s, x) => s + x, 0);
      const order = want.map((w, k) => [w - Math.floor(w), k] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      for (const [, k] of order) { if (left <= 0) break; got[k]!++; left--; }
      idx.forEach((i, k) => { out[i] = got[k]!; });
    }
  }
  return out;
}

/* ———————————————————————————— the façade ———————————————————————————— */

interface Opening { u0: number; u1: number; y0: number; y1: number; arch: boolean; open: boolean; axis: number; storey: number }

function arcPoints(cx: number, cy: number, r: number, from: number, to: number, n: number): V2[] {
  const out: V2[] = [];
  for (let i = 0; i <= n; i++) { const t = from + ((to - from) * i) / n; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return out;
}

/** A pediment's outline over a base of width w at y = 0: a triangle or a segment of a circle. */
function pedimentShape(kind: 'triangle' | 'segment', w: number, rise: number): V2[] {
  if (kind === 'triangle') return [[-w / 2, 0], [w / 2, 0], [0, rise]];
  const half = w / 2, R = (half * half + rise * rise) / (2 * rise), a = Math.asin(half / R);
  return arcPoints(0, rise - R, R, Math.PI / 2 - a, Math.PI / 2 + a, 14);
}
/** The band of a pediment's raking cornice: the outline's top run and the same run lowered by `t`. */
function pedimentBand(kind: 'triangle' | 'segment', w: number, rise: number, t: number): V2[] {
  const top = kind === 'triangle' ? [[-w / 2, 0], [0, rise], [w / 2, 0]] as V2[] : pedimentShape('segment', w, rise).reverse();
  const inner = kind === 'triangle'
    ? [[w / 2 - t * 2.2, 0], [0, rise - t * 1.15], [-w / 2 + t * 2.2, 0]] as V2[]
    : pedimentShape('segment', w - t * 2, rise - t);
  return [...top, ...inner];
}

function facade(k: Kit, f: FacadeFeature) {
  const T = f.wallThickness ?? 0.9, wallM = f.wall ?? 'plaster', trimM = f.trim ?? 'stone';
  const F = frameOf(f.at, f.turn);
  const { pts, edges } = blockOutline(f.length, f.depth, f.chamfer ?? 0, f.risalits ?? []);
  const axes = axesOf(f, edges);
  const floors: number[] = [];
  let y = f.plinth;
  for (const s of f.storeys) { floors.push(y); y += s.height; }
  const H = y, Hc = f.cornice.height, attic = f.attic ?? 0, top = H + Hc + attic;
  const order = f.order ?? { kind: 'none' as const, width: 0 };
  const posts: V2[] = [];

  edges.forEach((e, ei) => {
    const n = axes[ei]!, E = edgeFrame(F, e.a, e.b);
    const wall = k.w(wallM, 'base', E), trim = k.w(trimM, 'base', E), glass = k.w('glass', 'base', E), bars = k.w('timber', 'base', E);
    const fine = k.w(trimM, 'near', E), fineWall = k.w(wallM, 'near', E);
    const bayW = n ? e.len / n : e.len;
    const risalit = e.kind === 'risalit' ? e.risalit : undefined;
    /* the openings, storey by storey */
    const open: Opening[][] = f.storeys.map((s, si) => {
      const list: Opening[] = [];
      for (let i = 0; i < n; i++) {
        const uc = (i + 0.5) * bayW, win = s.window;
        const mid = n % 2 === 1 && i === (n - 1) / 2;
        if (si === 0 && risalit?.portal && mid) {
          list.push({ u0: uc - risalit.portal / 2, u1: uc + risalit.portal / 2, y0: 0, y1: floors[0]! + s.height - 0.45, arch: true, open: true, axis: i, storey: si });
          continue;
        }
        const w = Math.min(win.width, bayW * 0.72);
        list.push({ u0: uc - w / 2, u1: uc + w / 2, y0: floors[si]! + win.sill, y1: floors[si]! + win.sill + Math.min(win.height, s.height - win.sill - 0.25), arch: !!win.arch, open: !!win.open, axis: i, storey: si });
      }
      return list;
    });
    /* the wall, band by band, round its openings; storey 0 takes the plinth into its band */
    f.storeys.forEach((s, si) => {
      const yb = si === 0 ? 0 : floors[si]!, yt = floors[si]! + s.height;
      let cursor = 0;
      const piece = (u0: number, u1: number, y0: number, y1: number) => {
        wall.box(u0, u1, y0, y1, 0, T, 'bt', 0.32);
        if (s.rustic && y1 > f.plinth) rustic(wall, u0, u1, Math.max(y0, f.plinth), y1, s.rustic);
      };
      for (const o of open[si]!) {
        piece(cursor, o.u0, yb, yt);
        piece(o.u0, o.u1, yb, o.y0);
        const r = (o.u1 - o.u0) / 2;
        if (o.arch) {
          const spring = o.y1 - r;
          const shape: V2[] = [[o.u0, spring], ...arcPoints((o.u0 + o.u1) / 2, spring, r, Math.PI, 0, 12).slice(1, -1), [o.u1, spring], [o.u1, yt], [o.u0, yt]];
          wall.frame(E).prism(shape, 0, T, true, 0.32);
          if (s.rustic) rustic(wall, o.u0, o.u1, Math.max(o.y1, f.plinth), yt, s.rustic);
          /* the reveals below the springing */
        } else piece(o.u0, o.u1, o.y1, yt);
        cursor = o.u1;
        windowParts(o, s.window, T, glass, bars, trim, fine, fineWall, k, E, si === 0 && !!s.rustic);
      }
      piece(cursor, e.len, yb, yt);
    });
    /* the order on the piers: at the corners and between the axes */
    if (order.kind !== 'none' && e.len > order.width * 1.6) {
      const pw = Math.min(order.width, n ? (bayW - Math.max(...f.storeys.map((s) => Math.min(s.window.width, bayW * 0.72)))) * 0.8 : order.width);
      const at = [pw / 2, ...Array.from({ length: Math.max(0, n - 1) }, (_, i) => (i + 1) * bayW), e.len - pw / 2];
      const from = order.from ?? 0, pd = order.kind === 'pilaster' ? 0.16 : 0.07;
      for (const u of at) {
        const spans: [number, number][] = order.giant ? [[floors[from]!, H]] : f.storeys.slice(from).map((s, i) => [floors[from + i]!, floors[from + i]! + s.height - (i + from < f.storeys.length - 1 ? 0.24 : 0)]);
        for (const [y0, y1] of spans) {
          if (order.kind === 'pilaster') {
            trim.box(u - pw / 2 - 0.06, u + pw / 2 + 0.06, y0, y0 + 0.3, -pd - 0.07, 0.02);
            trim.box(u - pw / 2, u + pw / 2, y0 + 0.3, y1 - 0.5, -pd, 0.02, 'b');
            trim.box(u - pw / 2 - 0.08, u + pw / 2 + 0.08, y1 - 0.5, y1 - 0.12, -pd - 0.08, 0.02);
            trim.box(u - pw / 2 - 0.13, u + pw / 2 + 0.13, y1 - 0.12, y1, -pd - 0.14, 0.02);
            /* the capital's volutes and the flutes' shadow: near detail */
            fine.box(u - pw / 2 - 0.12, u - pw / 2 + 0.06, y1 - 0.42, y1 - 0.2, -pd - 0.13, -pd);
            fine.box(u + pw / 2 - 0.06, u + pw / 2 + 0.12, y1 - 0.42, y1 - 0.2, -pd - 0.13, -pd);
            fine.box(u - pw * 0.16, u + pw * 0.16, y0 + 0.5, y1 - 0.75, -pd - 0.03, -pd + 0.01);
          } else trim.box(u - pw / 2, u + pw / 2, y0, y1, -pd, 0.02, 'b');
        }
        if (u > pw && u < e.len - pw) {
          /* a post of the parapet over each pier between the axes (the corners have theirs) */
          const p = new THREE.Vector3(u, 0, 0).applyMatrix4(edgeFrame(new THREE.Matrix4(), e.a, e.b));
          posts.push([p.x, p.z]);
        }
      }
    }
    /* the attic */
    if (attic > 0) {
      wall.box(0, e.len, H + Hc, top, 0.1, T, 'b', 0.32);
      for (let i = 0; i < n; i++) fineWall.box((i + 0.5) * bayW - bayW * 0.25, (i + 0.5) * bayW + bayW * 0.25, H + Hc + attic * 0.22, top - attic * 0.22, 0.04, 0.12);
    }
    /* the risalit's pediment over its cornice */
    if (risalit?.pediment && risalit.pediment !== 'none') {
      const kind = risalit.pediment, w = e.len + 0.4, rise = kind === 'triangle' ? w * 0.2 : w * 0.16;
      const P = new THREE.Matrix4().makeTranslation(e.len / 2, top, 0);
      const PE = E.clone().multiply(P);
      k.w(wallM, 'base', PE).prism(pedimentShape(kind, w - 0.6, rise - 0.35), 0.15, T, true, 0.32);
      k.w(trimM, 'base', PE).prism(pedimentBand(kind, w, rise, 0.42), -Hc * 0.8, T);
      /* the cartouche in the tympanum */
      k.w('gilt', 'near', PE).prism(arcPoints(0, rise * 0.38, Math.min(rise * 0.26, 1.4), 0, Math.PI * 2, 16).slice(0, -1).map(([x, yy]) => [x * 0.8, yy] as V2), 0, 0.2);
    }
  });

  /* the courses swept round the outline */
  const loop = (yy: number): V3[] => pts.map(([x, z]) => [x, yy, z]);
  const sweepW = k.w(trimM, 'base', F);
  sweepW.sweep(loop(0), [[0, 0], [0.14, 0], [0.14, f.plinth - 0.12], [0.05, f.plinth], [0, f.plinth]], true);
  floors.forEach((fy, si) => { if (si > 0) sweepW.sweep(loop(fy - 0.24), STRING, true); });
  sweepW.sweep(loop(H), scaleProfile(CORNICE, f.cornice.project, Hc), true);
  if (attic > 0) sweepW.sweep(loop(top - 0.3), [[0, 0], [0.1, 0], [0.18, 0.18], [0.18, 0.3], [0, 0.3]], true);
  /* the floors and ceilings seen through the windows */
  const inside = k.w(wallM, 'base', F);
  inside.shade = 0.28;
  for (const fy of floors) { inside.fill(pts, fy, 1); inside.fill(pts, fy - 0.05, -1); }
  inside.fill(pts, H - 0.05, -1);
  if (attic === 0 || f.balustrade) inside.fill(pts, top, 1);

  /* the parapet */
  if (f.balustrade) {
    const path = pts.map(([x, z]) => apply(F, [x, top, z]));
    const postsW = posts.map((q) => apply(F, [q[0], top, q[1]]));
    balustradeAlong(k, path, true, 1.05, postsW, f.figures ?? 'none');
  }
  const box = new THREE.Box3();
  for (const [x, z] of pts) for (const yy of [0, top]) box.expandByPoint(new THREE.Vector3(...apply(F, [x, yy, z])));
  k.cast(box);
}

/** Banded rustication over a piece of wall: courses standing 6 cm proud with chamfered (V) joints, swept along the wall. */
const ACROSS = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), UP, new THREE.Vector3(-1, 0, 0));
function rustic(w: Writer, u0: number, u1: number, y0: number, y1: number, band: number) {
  if (u1 - u0 < 0.05) return;
  w.within(ACROSS, () => {
    for (let yy = y0; yy < y1 - 0.08; yy += band) {
      const top = Math.min(y1, yy + band), c = Math.min(0.06, (top - yy) / 3);
      /* the course's section in (depth, height): out from the wall face, chamfered at both edges */
      w.prism([[0.01, yy], [-0.01, yy], [-0.06, yy + c], [-0.06, top - c], [-0.01, top], [0.01, top]], -u1, -u0, true);
    }
  });
}

function windowParts(o: Opening, spec: FacadeFeature['storeys'][number]['window'], T: number, glass: Writer, bars: Writer, trim: Writer,
  fine: Writer, fineWall: Writer, k: Kit, E: THREE.Matrix4, rusticated: boolean) {
  const w = o.u1 - o.u0, h = o.y1 - o.y0, uc = (o.u0 + o.u1) / 2, r = w / 2, inset = Math.min(0.32, T * 0.4);
  /* the pane and its bars, set back in the reveal */
  if (!o.open) {
    if (o.arch) {
      const spring = o.y1 - r;
      glass.prism([[o.u0, o.y0], [o.u1, o.y0], ...arcPoints(uc, spring, r, 0, Math.PI, 10)], inset, inset + 0.03, true);
    } else glass.box(o.u0, o.u1, o.y0, o.y1, inset, inset + 0.03, '');
    bars.box(uc - 0.035, uc + 0.035, o.y0, o.y1 - (o.arch ? 0 : 0.02), inset - 0.05, inset, 'k');
    const tr = o.y0 + h * 0.68;
    bars.box(o.u0, o.u1, tr - 0.04, tr + 0.04, inset - 0.05, inset, 'k');
    bars.box(o.u0, o.u1, o.y0, o.y0 + 0.08, inset - 0.06, inset, 'k');
  } else {
    /* an open arch: the passage's dark soffit and floor */
    const dark = k.w('stone', 'base', E);
    dark.shade = 0.35;
    dark.box(o.u0, o.u1, o.y0 - 0.02, o.y0, 0, T, 't');
  }
  const s = spec.surround ?? 0.2;
  /* the sill on its two consoles */
  if (!o.open && o.y0 > 0.3) {
    trim.box(o.u0 - s - 0.1, o.u1 + s + 0.1, o.y0 - 0.13, o.y0, -0.17, 0.04);
    fine.box(o.u0 - s * 0.6, o.u0 - s * 0.6 + 0.16, o.y0 - 0.38, o.y0 - 0.13, -0.12, 0.01);
    fine.box(o.u1 + s * 0.6 - 0.16, o.u1 + s * 0.6, o.y0 - 0.38, o.y0 - 0.13, -0.12, 0.01);
    if (!rusticated) fineWall.box(o.u0 + 0.05, o.u1 - 0.05, o.y0 - 0.85, o.y0 - 0.42, -0.04, 0.01);
  }
  if (s > 0) {
    /* the architrave round the opening, with ears at the head */
    const d = -0.08;
    if (o.arch) {
      const spring = o.y1 - r;
      const outer = arcPoints(uc, spring, r + s, 0, Math.PI, 12), inner = arcPoints(uc, spring, r, Math.PI, 0, 12);
      trim.prism([[o.u1 + s, o.y0], ...outer, [o.u0 - s, o.y0], [o.u0, o.y0], ...inner, [o.u1, o.y0]], d, 0.02);
    } else {
      trim.box(o.u0 - s, o.u0, o.y0, o.y1, d, 0.02);
      trim.box(o.u1, o.u1 + s, o.y0, o.y1, d, 0.02);
      trim.box(o.u0 - s - s * 0.45, o.u1 + s + s * 0.45, o.y1, o.y1 + s, d, 0.02);
      fine.box(o.u0 - s - s * 0.45, o.u0 - s, o.y1 - s * 0.7, o.y1, d, 0.02);
      fine.box(o.u1 + s, o.u1 + s + s * 0.45, o.y1 - s * 0.7, o.y1, d, 0.02);
    }
  }
  const headY = o.y1 + (o.arch ? s : s);
  /* the keystone */
  if (spec.keystone || o.open || rusticated) {
    const kw = Math.max(0.22, w * 0.16);
    trim.prism([[uc - kw * 0.42, o.y1 - 0.2], [uc + kw * 0.42, o.y1 - 0.2], [uc + kw * 0.6, headY + 0.28], [uc - kw * 0.6, headY + 0.28]], -0.16, 0.02);
  }
  /* the pediment */
  const ped = spec.pediment === 'alternate' ? (o.axis % 2 === 0 ? 'triangle' : 'segment') : spec.pediment;
  if (ped && ped !== 'none' && !o.open) {
    const pw = w + 2 * s + 0.5, rise = ped === 'triangle' ? pw * 0.22 : pw * 0.17;
    const P = E.clone().multiply(new THREE.Matrix4().makeTranslation(uc, headY + 0.16, 0));
    trim.box(o.u0 - s - 0.2, o.u1 + s + 0.2, headY, headY + 0.16, -0.22, 0.02);
    k.w(trim.material, 'base', P).prism(pedimentBand(ped, pw, rise, 0.17), -0.24, 0.02);
    k.w(trim.material, 'near', P).prism(pedimentShape(ped, pw - 0.5, rise - 0.2), -0.06, 0.02);
  }
}

/* ———————————————————————————— balustrades ———————————————————————————— */

/** Balusters between posts along a path (world metres, y the balustrade's foot), rails swept over them; posts at the path's corners,
 *  at the given points and every 3.2 m; figures on the posts. Far off, a panel stands in for the balusters. */
function balustradeAlong(k: Kit, path: V3[], closed: boolean, height: number, extraPosts: V3[], figures: 'vase' | 'statue' | 'none') {
  const n = path.length, edges = closed ? n : n - 1, stone = k.w('stone', 'base'), farW = k.w('stone', 'far');
  const plinthH = 0.2, railH = 0.16, half = 0.2;
  const P = path;
  stone.sweep(P, [[-half, 0], [half, 0], [half, plinthH], [-half, plinthH]], closed);
  stone.sweep(P.map(([x, y, z]) => [x, y + height - railH, z] as V3), [[-half - 0.03, 0], [half + 0.03, 0], [half + 0.05, railH * 0.6], [half + 0.03, railH], [-half - 0.03, railH], [-half - 0.05, railH * 0.6]], closed);
  const balH = height - plinthH - railH;
  const postAt: V3[] = [];
  for (let i = 0; i < edges; i++) {
    const a = P[i]!, b = P[(i + 1) % n]!, len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (len < 0.2) continue;
    const dx = (b[0] - a[0]) / len, dz = (b[2] - a[2]) / len, dy = (b[1] - a[1]) / len;
    /* the posts on this run: its start, the given ones that lie on it, and enough between so that no span exceeds 3.2 m */
    const ts = [0];
    for (const q of extraPosts) {
      const t = (q[0] - a[0]) * dx + (q[2] - a[2]) * dz, off = Math.abs((q[0] - a[0]) * dz - (q[2] - a[2]) * dx);
      if (t > 0.4 && t < len - 0.4 && off < 0.3) ts.push(t);
    }
    ts.push(len);
    ts.sort((x, y) => x - y);
    const full: number[] = [];
    for (let j = 0; j + 1 < ts.length; j++) {
      const t0 = ts[j]!, t1 = ts[j + 1]!, m = Math.max(1, Math.ceil((t1 - t0) / 3.2));
      for (let q = 0; q < m; q++) full.push(t0 + ((t1 - t0) * q) / m);
    }
    if (!closed && i === edges - 1) full.push(len);
    const at = (t: number): V3 => [a[0] + dx * t, a[1] + dy * t, a[2] + dz * t];
    for (const t of full) postAt.push(at(t));
    const angle = Math.atan2(-dz, dx);
    for (let j = 0; j < full.length; j++) {
      const t0 = full[j]! + 0.25, t1 = (full[j + 1] ?? len) - 0.25;
      if (t1 - t0 < 0.2) continue;
      const m = Math.max(1, Math.round((t1 - t0) / 0.3));
      for (let q = 0; q < m; q++) {
        const p = at(t0 + ((t1 - t0) * (q + 0.5)) / m);
        k.place('baluster', 'stone', new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1] + plinthH, p[2]), new THREE.Quaternion().setFromAxisAngle(UP, angle), new THREE.Vector3(1, balH, 1)));
      }
      /* the far stand-in: a thin panel between the rails */
      const p0 = at(t0), p1 = at(t1);
      farW.quad([p0[0], p0[1] + plinthH, p0[2]], [p1[0], p1[1] + plinthH, p1[2]], [p1[0], p1[1] + height - railH, p1[2]], [p0[0], p0[1] + height - railH, p0[2]], [dz, 0, -dx]);
      farW.quad([p0[0], p0[1] + plinthH, p0[2]], [p1[0], p1[1] + plinthH, p1[2]], [p1[0], p1[1] + height - railH, p1[2]], [p0[0], p0[1] + height - railH, p0[2]], [-dz, 0, dx]);
    }
  }
  for (const p of postAt) {
    const s = 0.24;
    stone.frame(new THREE.Matrix4().makeTranslation(p[0], p[1], p[2]));
    stone.box(-s, s, 0, height + 0.05, -s, s, 'b');
    stone.box(-s - 0.05, s + 0.05, height + 0.05, height + 0.17, -s - 0.05, s + 0.05, 'b');
    stone.frame(null);
    if (figures !== 'none') k.place(figures, 'stone', new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1] + height + 0.17, p[2]), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1).multiplyScalar(figures === 'statue' ? 1 : 0.9)));
  }
}

function balustrade(k: Kit, f: BalustradeFeature) {
  balustradeAlong(k, f.path, !!f.closed, f.height ?? 1, [], f.figures ?? 'none');
}

/* ———————————————————————————— roofs ———————————————————————————— */

/** The eaves ring inset by i: the rectangle (or chamfered rectangle) shrunk on every side; 8 points always. */
function insetRing(length: number, depth: number, chamfer: number, i: number, y: number): V3[] {
  const hx = Math.max(0, length / 2 - i), hz = Math.max(0, depth / 2 - i);
  const c = Math.min(Math.max(0, chamfer - i * (2 - Math.SQRT2)), hx, hz);
  return [[-hx + c, y, -hz], [hx - c, y, -hz], [hx, y, -hz + c], [hx, y, hz - c], [hx - c, y, hz], [-hx + c, y, hz], [-hx, y, hz - c], [-hx, y, -hz + c]];
}
/** A roof's profile, [inset, height] in metres, from the eaves ring (inset −overhang) up. */
export function roofProfile(f: Pick<RoofFeature, 'shape' | 'height' | 'length' | 'depth' | 'overhang' | 'profile'>): V2[] {
  if (f.profile) return f.profile;
  const o = f.overhang ?? 0.35, R = Math.min(f.length, f.depth) / 2, H = f.height;
  const s = (pts: V2[]): V2[] => pts.map(([a, b]) => [-o + a * (R + o), b * H]);
  switch (f.shape) {
    case 'flat': return [[-o, 0], [-o, H], [R, H]];
    case 'mansard': return s([[0, 0], [0.06, 0.1], [0.3, 0.66], [0.36, 0.7], [1, 1]]);
    case 'bell': return s([[0, 0], [0.07, 0.07], [0.13, 0.2], [0.19, 0.38], [0.25, 0.56], [0.34, 0.72], [0.48, 0.86], [0.66, 0.95], [1, 1]]);
    case 'dome': return s(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * Math.PI / 2; return [1 - Math.cos(t), Math.sin(t)] as V2; }));
    case 'ogee': return s([[0, 0], [-0.1, 0.12], [-0.12, 0.24], [-0.06, 0.38], [0.14, 0.52], [0.42, 0.6], [0.62, 0.68], [0.74, 0.78], [0.8, 0.9], [1, 1]]);
    default: return s([[0, 0], [0.04, 0.05], [1, 1]]);
  }
}

function roof(k: Kit, f: RoofFeature) {
  const F = frameOf(f.at, f.turn), mat = f.material ?? 'roof', c = f.chamfer ?? 0;
  const prof = roofProfile(f);
  const rings = prof.map(([i, h]) => insetRing(f.length, f.depth, c, i, h));
  const w = k.w(mat, 'base', F);
  if (f.color !== undefined) w.tint = f.color;
  w.loft(rings, true, false);
  w.cap(rings[0]!, -1);
  /* the eaves board */
  k.w('stone', 'base', F).sweep(rings[0]!.map(([x, , z]) => [x, -0.18, z] as V3), [[0, 0], [0.04, 0], [0.04, 0.18], [0, 0.18]], true);
  const H = prof[prof.length - 1]![1];
  const topRing = rings[rings.length - 1]!;
  const tx = (Math.min(...topRing.map((p) => p[0])) + Math.max(...topRing.map((p) => p[0]))) / 2;
  if (f.lantern) {
    const L = f.lantern, gold = k.w('gilt', 'base', F), drum = k.w('plaster', 'base', F);
    const ring = (r: number, yy: number) => insetRing(r * 2, r * 2, r * 0.586, 0, yy).map(([x, y2, z]) => [x + tx, y2, z] as V3);
    drum.loft([ring(L.width / 2, H - 0.3), ring(L.width / 2, H + L.height)], false, false);
    const winW = k.w('glass', 'base', F);
    winW.shade = 0.5;
    winW.loft([ring(L.width / 2 + 0.01, H + L.height * 0.25), ring(L.width / 2 + 0.01, H + L.height * 0.78)], false, false);
    k.w('stone', 'base', F).loft([ring(L.width / 2 + 0.05, H + L.height), ring(L.width / 2 + 0.25, H + L.height + 0.2), ring(L.width / 2 + 0.25, H + L.height + 0.35), ring(L.width / 2, H + L.height + 0.35)], false, false);
    const capProf = roofProfile({ shape: L.cap, height: L.capHeight, length: L.width, depth: L.width, overhang: 0.1 });
    const capW = k.w(mat, 'base', F);
    if (f.color !== undefined) capW.tint = f.color;
    capW.loft(capProf.map(([i, h]) => insetRing(L.width, L.width, L.width * 0.293, i, H + L.height + 0.35 + h).map(([x, y2, z]) => [x + tx, y2, z] as V3)), true);
    finial(gold, [tx, H + L.height + 0.35 + L.capHeight, 0], Math.max(1.2, L.width * 0.5));
  } else if (f.finial) finial(k.w('gilt', 'base', F), [tx, H, 0], f.finial);
  /* dormers: oval windows in small hoods on the lower slope of the long sides */
  if (f.dormers && f.dormers > 0 && f.length > f.depth) {
    let at = 0;
    for (let j = 0; j + 1 < prof.length; j++) if (prof[j + 1]![1] > 0.35 * H) { at = j; break; }
    const p0 = prof[Math.floor(at)]!, p1 = prof[Math.min(prof.length - 1, Math.floor(at) + 1)]!;
    const ins = (p0[0] + p1[0]) / 2, hy = (p0[1] + p1[1]) / 2, run = f.length - 2 * Math.max(ins, f.depth * 0.3) - 2;
    for (const side of [-1, 1]) for (let i = 0; i < f.dormers; i++) {
      const x = -run / 2 + (run * (i + 0.5)) / f.dormers, z = side * (f.depth / 2 - ins);
      const D = F.clone().multiply(new THREE.Matrix4().makeRotationY(side > 0 ? Math.PI : 0).setPosition(x, hy, z));
      const hood = k.w(mat, 'near', D);
      if (f.color !== undefined) hood.tint = f.color;
      const frameW = k.w('stone', 'near', D), pane = k.w('glass', 'near', D);
      const oval = arcPoints(0, 0.55, 0.42, 0, Math.PI * 2, 14).slice(0, -1).map(([u, v]) => [u * 0.8, 0.55 + (v - 0.55) * 1.15] as V2);
      hood.box(-0.6, 0.6, -0.3, 1.0, -0.25, 1.6, 'b');
      hood.loft([[[-0.7, 1.0, -0.35], [0.7, 1.0, -0.35], [0.7, 1.0, 1.6], [-0.7, 1.0, 1.6]], [[0, 1.45, -0.35], [0, 1.45, -0.35], [0, 1.45, 1.6], [0, 1.45, 1.6]]], false, false);
      hood.tri([-0.7, 1.0, -0.35], [0.7, 1.0, -0.35], [0, 1.45, -0.35], [0, 0, -1]);
      frameW.prism(oval.map(([u, v]) => [u * 1.25, 0.55 + (v - 0.55) * 1.2] as V2), -0.29, -0.24);
      pane.prism(oval, -0.33, -0.29);
    }
  }
  if (f.chimneys) {
    const ch = k.w('plaster', 'base', F), cap = k.w('stone', 'base', F), ht = f.chimneyHeight ?? 1.6;
    for (const [x, z] of f.chimneys) {
      ch.box(x - 0.45, x + 0.45, H * 0.25, H + ht, z - 0.35, z + 0.35, 'b');
      cap.box(x - 0.55, x + 0.55, H + ht, H + ht + 0.14, z - 0.45, z + 0.45, 'b');
    }
  }
  const box = new THREE.Box3();
  for (const r of [rings[0]!, topRing]) for (const p of r) box.expandByPoint(new THREE.Vector3(...apply(F, p)));
  k.cast(box);
}

/** A gilt finial: a ball and a spike over a little vase. */
function finial(w: Writer, at: V3, h: number) {
  w.lathe([[0.001, 0], [h * 0.09, 0], [h * 0.05, h * 0.12], [h * 0.12, h * 0.3], [h * 0.04, h * 0.42], [h * 0.14, h * 0.5], [h * 0.15, h * 0.58],
    [h * 0.1, h * 0.68], [h * 0.03, h * 0.72], [h * 0.025, h * 0.95], [0.001, h]], 8, at, true);
}

/* ———————————————————————————— the garden ———————————————————————————— */

function hedgeLine(k: Kit, pts: V3[], height: number, width: number, closed = false) {
  const n = pts.length, edges = closed ? n : n - 1;
  for (let i = 0; i < edges; i++) {
    const a = pts[i]!, b = pts[(i + 1) % n]!, len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (len < 0.02) continue;
    const angle = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    const t = hash3(a[0], a[2], 7);
    k.place('hedge', 'foliage', new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, Math.min(a[1], b[1]), (a[2] + b[2]) / 2),
      new THREE.Quaternion().setFromAxisAngle(UP, angle), new THREE.Vector3(len + width * 0.5, height, width)), 0.9 + 0.2 * t);
  }
}
function hedge(k: Kit, f: HedgeFeature) {
  hedgeLine(k, f.path, f.height, f.width);
  const box = new THREE.Box3();
  for (const p of f.path) box.expandByPoint(new THREE.Vector3(p[0], p[1] + f.height, p[2]));
  k.cast(box);
}

const bedPoly = (s: ParterreFeature['beds'][number]['shape']): V2[] =>
  typeof s[0] === 'number' ? (() => { const [x0, z0, x1, z1] = s as [number, number, number, number]; return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as V2[]; })() : (s as V2[]);

/** Box scrolls for a bed: one quadrant drawn from the seed — a C-scroll, its stem, a fleuron — and mirrored to four. */
export function broderie(x0: number, z0: number, x1: number, z1: number, seed: number, density = 1): V2[][] {
  const R = rng(seed), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = (x1 - x0) / 2 - 0.5, b = (z1 - z0) / 2 - 0.5;
  if (a < 1 || b < 1) return [];
  const quad: V2[][] = [];
  const spiral = (ox: number, oz: number, r0: number, turns: number, th0: number, dir: number): V2[] => {
    const out: V2[] = [], steps = Math.max(10, Math.round(turns * 28));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, r = r0 * (1 - 0.78 * t), th = th0 + dir * t * turns * Math.PI * 2;
      out.push([ox + r * Math.cos(th), oz + r * Math.sin(th)]);
    }
    return out;
  };
  const count = Math.max(1, Math.round(1 + density * 1.5));
  for (let s = 0; s < count; s++) {
    const ox = a * (0.35 + 0.4 * R()), oz = b * (0.3 + 0.45 * R()), r0 = Math.min(a, b) * (0.18 + 0.14 * R());
    const sc = spiral(ox, oz, r0, 1.1 + 0.4 * R(), R() * Math.PI * 2, R() < 0.5 ? 1 : -1);
    /* the stem: from the bed's axis to the scroll's outer end, an S of two arcs */
    const e = sc[0]!, sx = 0.15 * a + 0.2 * a * R(), sz = R() < 0.5 ? 0.1 * b : 0.85 * b;
    const stem: V2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, mx = (sx + e[0]) / 2 + (R() - 0.5) * 0.02, mz = (sz + e[1]) / 2;
      const bx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * (mx + 0.25 * b) + t * t * e[0];
      const bz = (1 - t) * (1 - t) * sz + 2 * (1 - t) * t * (mz - 0.2 * a) + t * t * e[1];
      stem.push([bx, bz]);
    }
    quad.push(sc, stem);
  }
  /* a fleuron on the axis: three small scrolls */
  const fx = 0.12 * a, fz = 0.5 * b, fr = Math.min(a, b) * 0.12;
  quad.push(spiral(fx + fr, fz, fr, 0.9, Math.PI, 1), [[0.02, fz - fr * 1.6], [0.02, fz + fr * 1.6]]);
  const clamp = (p: V2): V2 => [Math.min(a, Math.max(0, p[0])), Math.min(b, Math.max(0, p[1]))];
  const out: V2[][] = [];
  for (const [mx, mz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const)
    for (const c of quad) out.push(c.map((p) => { const q = clamp(p); return [cx + mx * q[0], cz + mz * q[1]] as V2; }));
  return out;
}

function parterre(k: Kit, f: ParterreFeature) {
  const F = frameOf(f.at, f.turn), [W, D] = f.size;
  const hd = f.hedge ?? { height: 0.32, width: 0.24 };
  const gravel = k.w('gravel', 'base', F);
  gravel.box(-W / 2, W / 2, -0.25, 0, -D / 2, D / 2, 'b');
  for (const bed of f.beds) {
    const poly = bedPoly(bed.shape);
    const fill = bed.fill === 'brick' ? 'brick' : bed.fill;
    const w = k.w(fill as Material, 'base', F);
    w.fill(poly, bed.fill === 'grass' ? 0.06 : 0.04, 1);
    if (bed.border) hedgeLine(k, insetPoly(poly, hd.width / 2 + 0.05).map(([x, z]) => apply(F, [x, 0, z])), hd.height, hd.width, true);
    if (bed.broderie) {
      const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
      const inner = 0.6;
      for (const c of broderie(Math.min(...xs) + inner, Math.min(...zs) + inner, Math.max(...xs) - inner, Math.max(...zs) - inner, bed.broderie.seed, bed.broderie.density)) {
        hedgeLine(k, c.map(([x, z]) => apply(F, [x, 0.04, z])), hd.height * 0.8, hd.width * 0.75);
      }
    }
  }
  for (const c of f.curves ?? []) hedgeLine(k, c.map(([x, z]) => apply(F, [x, 0, z])), hd.height, hd.width);
}

/** A polygon shrunk by d (convex or gently concave outlines). */
function insetPoly(poly: V2[], d: number): V2[] {
  const n = poly.length;
  let area = 0;
  for (let i = 0; i < n; i++) { const p = poly[i]!, q = poly[(i + 1) % n]!; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1;
  return poly.map((p, i) => {
    const a = poly[(i - 1 + n) % n]!, b = poly[(i + 1) % n]!;
    const n0 = norm2([s * (p[1] - a[1]), -s * (p[0] - a[0])]), n1 = norm2([s * (b[1] - p[1]), -s * (b[0] - p[0])]);
    const dd = 1 + n0[0] * n1[0] + n0[1] * n1[1];
    const m: V2 = dd < 0.2 ? n1 : [(n0[0] + n1[0]) / dd, (n0[1] + n1[1]) / dd];
    return [p[0] - m[0] * d, p[1] - m[1] * d];
  });
}
const norm2 = (v: V2): V2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/** A basin's outline: a circle, an oval, a rectangle or a quatrefoil. */
export function basinOutline(shape: BasinFeature['shape'], w: number, d: number): V2[] {
  if (shape === 'rect') return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  const n = shape === 'quatrefoil' ? 64 : 40;
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = shape === 'quatrefoil' ? 0.8 + 0.2 * Math.abs(Math.cos(2 * t)) ** 0.5 : 1;
    out.push([(w / 2) * r * Math.cos(t), (d / 2) * r * Math.sin(t)]);
  }
  return out;
}

function basin(k: Kit, f: BasinFeature) {
  const F = frameOf(f.at, f.turn), poly = basinOutline(f.shape, f.size[0], f.size[1]);
  const { width: rw, height: rh } = f.rim;
  const water = k.w('water', 'base', F);
  water.fill(poly, rh - 0.18, 1);
  k.w('stone', 'base', F).sweep(poly.map(([x, z]) => [x, 0, z] as V3), [[0, rh - 0.5], [0, rh - 0.04], [0.04, rh], [rw - 0.05, rh], [rw, rh - 0.06], [rw, 0], [rw + 0.12, 0]], true);
  if (f.jets) {
    k.animated = true;
    const { height, count, ring } = f.jets;
    const at: V2[] = count === 1 || !ring ? [[0, 0]] : Array.from({ length: count }, (_, i) => [ring * Math.cos((i / count) * Math.PI * 2), ring * Math.sin((i / count) * Math.PI * 2)] as V2);
    if (count > 1 && ring) at.unshift([0, 0]);
    at.forEach(([x, z], i) => {
      const h = i === 0 ? height : height * 0.45, base = rh - 0.18;
      /* a tazza under the middle jet */
      if (i === 0) k.w('stone', 'base', F).lathe([[0.001, base], [0.35, base], [0.22, base + 0.5], [0.16, base + 0.9], [0.9, base + 1.0], [1.0, base + 1.15], [0.85, base + 1.18], [0.001, base + 1.12]], 16, [x, 0, z]);
      const y0 = i === 0 ? base + 1.15 : base;
      jet(k.w('water', 'base', F), [x, y0, z], h);
    });
  }
}

/** The glow channel of a jet starts here (a falling sheet's below): the shader breaks a jet into pulses. */
export const JET = 1000;
/** A jet: a column rising, its crown falling back as an umbrella; the glow channel carries the distance along the water. */
function jet(w: Writer, at: V3, h: number) {
  const prof: V2[] = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; prof.push([0.07 * (1 - t) + 0.03, h * t]); }
  w.glowAt = (p) => JET + Math.max(0, p.y - at[1]);
  w.lathe(prof, 8, at, true);
  const crown: V2[] = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; crown.push([0.04 + h * 0.16 * t, h * (1 - t * t) * 0.98 + 0.02]); }
  w.glowAt = (p) => JET + h + Math.hypot(p.x - at[0], p.z - at[2]) * 3;
  w.lathe(crown.reverse(), 12, at, true);
  w.glowAt = null;
}

function cascade(k: Kit, f: CascadeFeature) {
  k.animated = true;
  const { m, run } = runFrame(f.from, f.to), drop = f.from[1] - f.to[1], n = Math.max(1, f.steps);
  const tread = run / n, rise = drop / n, hw = f.width / 2, foot = -drop - 0.4;
  const stone = k.w('stone', 'base', m), water = k.w('water', 'base', m), inv = m.clone().invert();
  const wall = f.wall ?? { height: 0.8, width: 0.6 };
  for (let i = 0; i < n; i++) {
    const z0 = i * tread, z1 = (i + 1) * tread, top = -i * rise;
    stone.box(-hw, hw, foot, top - 0.05, z0, z1, 'b');
    /* the water on the tread and its fall over the lip; s: metres along the flow from the top */
    const s0 = i * (tread + rise);
    water.glowAt = (p) => {
      const local = _h.copy(p).applyMatrix4(inv);
      return 0.01 + s0 + Math.max(0, local.z - z0) + Math.max(0, top - local.y);
    };
    water.quad([-hw + 0.02, top + 0.03, z0], [hw - 0.02, top + 0.03, z0], [hw - 0.02, top + 0.03, z1 - 0.06], [-hw + 0.02, top + 0.03, z1 - 0.06], [0, 1, 0]);
    const lip: V3[] = [[0, top + 0.03, z1 - 0.06], [0, top - 0.02, z1 + 0.08], [0, top - rise * 0.5, z1 + 0.16], [0, top - rise + 0.04, z1 + 0.18]];
    for (let j = 0; j + 1 < lip.length; j++) {
      const a = lip[j]!, b = lip[j + 1]!;
      water.quad([-hw + 0.02, a[1], a[2]], [hw - 0.02, a[1], a[2]], [hw - 0.02, b[1], b[2]], [-hw + 0.02, b[1], b[2]], [0, b[2] - a[2], -(b[1] - a[1])]);
    }
    water.glowAt = null;
    /* the side walls, stepping down with the treads */
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -hw - wall.width : hw, x1 = side < 0 ? -hw : hw + wall.width;
      stone.box(x0, x1, foot, top + wall.height, z0, z1, 'b');
      k.w('stone', 'near', m).box(x0 - 0.05, x1 + 0.05, top + wall.height, top + wall.height + 0.1, z0, z1, 'b');
    }
  }
  const box = new THREE.Box3().setFromPoints([new THREE.Vector3(...f.from), new THREE.Vector3(...f.to)]).expandByScalar(hw + wall.width);
  k.cast(box);
}

function stair(k: Kit, f: StairFeature) {
  const { m, run } = runFrame(f.from, f.to), drop = f.from[1] - f.to[1];
  const n = Math.max(1, Math.round(Math.abs(drop) / (f.riser ?? 0.16)) - 1), tread = run / n, hw = f.width / 2;
  const stone = k.w('stone', 'base', m);
  /* n treads between the landing (y = 0, z < 0) and the foot (−drop, z > run): n + 1 risers */
  for (let i = 0; i < n; i++) stone.box(-hw, hw, -drop - 0.3, -((i + 1) * drop) / (n + 1), i * tread - 0.03, (i + 1) * tread, 'b');
  if (f.cheeks !== false) {
    const cw = 0.5, ch = 0.25;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -hw - cw : hw, x1 = side < 0 ? -hw : hw + cw;
      /* a sloped cheek: a prism in the y–z plane, swept across */
      const shape: V2[] = [[-0.3, -drop - 0.3], [run + 0.3, -drop - 0.3], [run + 0.3, -drop + ch], [-0.3, ch]];
      const S = m.clone().multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), UP, new THREE.Vector3(-1, 0, 0)));
      k.w('stone', 'base', S).prism(shape.map(([z, y]) => [z, y] as V2), -x1, -x0);
      if (f.balustrade) {
        const xm = (x0 + x1) / 2;
        balustradeAlong(k, [apply(m, [xm, ch, -0.3]), apply(m, [xm, -drop + ch, run + 0.3])], false, 1.0, [], 'none');
      }
    }
  }
  k.cast(new THREE.Box3().setFromPoints([new THREE.Vector3(...f.from), new THREE.Vector3(...f.to)]).expandByScalar(hw + 1));
}

function terrace(k: Kit, f: TerraceFeature) {
  const poly = f.outline, n = poly.length, batter = f.batter ?? 0;
  const surface = k.w(f.surface, 'base');
  surface.fill(poly, f.top, 1);
  const wall = k.w(f.wall, 'base');
  /* the face: vertical, or a slope out to the batter's foot */
  let area = 0;
  for (let i = 0; i < n; i++) { const p = poly[i]!, q = poly[(i + 1) % n]!; area += p[0] * q[1] - q[0] * p[1]; }
  const outer = batter > 0 ? insetPoly(poly, -batter) : poly;
  for (let i = 0; i < n; i++) {
    const a = poly[i]!, b = poly[(i + 1) % n]!, A = outer[i]!, B = outer[(i + 1) % n]!;
    const s = area > 0 ? 1 : -1, nx = s * (b[1] - a[1]), nz = -s * (b[0] - a[0]);
    wall.quad([a[0], f.top, a[1]], [b[0], f.top, b[1]], [B[0], f.bottom, B[1]], [A[0], f.bottom, A[1]], [nx, batter > 0 ? 0.5 * Math.hypot(nx, nz) : 0, nz]);
  }
  if (batter === 0 && f.piers && f.top - f.bottom > 1.5) {
    /* the retaining wall's order: piers standing proud, a blind arched niche between each pair */
    const h = f.top - f.bottom;
    for (let i = 0; i < n; i++) {
      const a = poly[i]!, b = poly[(i + 1) % n]!, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const count = Math.floor(len / f.piers);
      if (count < 1) continue;
      const s = area > 0 ? 1 : -1;
      /* the edge's frame: outward is (dz, −dx)·s; edgeFrame wants the outline wound with outward (dz, −dx) */
      const E = s > 0 ? edgeFrame(new THREE.Matrix4(), a, b, f.bottom) : edgeFrame(new THREE.Matrix4(), b, a, f.bottom);
      const pier = k.w(f.wall, 'base', E), niche = k.w(f.wall, 'near', E);
      niche.shade = 0.62;
      const step = len / count;
      for (let j = 0; j <= count; j++) pier.box(j * step - 0.45, j * step + 0.45, 0, h - 0.2, -0.3, 0.01, 'b');
      for (let j = 0; j < count; j++) {
        const c = (j + 0.5) * step, w = Math.min(step * 0.42, 2.6), top = h * 0.78, spring = top - w / 2;
        if (spring < 0.8) continue;
        niche.prism([[c - w / 2, 0.6], [c + w / 2, 0.6], ...arcPoints(c, spring, w / 2, 0, Math.PI, 10)], -0.02, 0.01, true);
        pier.box(c - w / 2 - 0.2, c + w / 2 + 0.2, 0.45, 0.6, -0.16, 0.01, 'b');
      }
    }
  }
  if (batter === 0 && f.top - f.bottom > 0.3) k.w('stone', 'base').sweep(poly.map(([x, z]) => [x, f.top - 0.18, z] as V3), [[0, 0], [0.12, 0.04], [0.12, 0.22], [0, 0.22]], true);
  for (const i of f.balustrade ?? []) {
    const a = poly[i % n]!, b = poly[(i + 1) % n]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const s = area > 0 ? 1 : -1, nx = (s * (b[1] - a[1])) / l, nz = (-s * (b[0] - a[0])) / l;
    const off = batter > 0 ? 0.6 : 0.3;
    balustradeAlong(k, [[a[0] - nx * off, f.top, a[1] - nz * off], [b[0] - nx * off, f.top, b[1] - nz * off]], false, 1.0, [], 'vase');
  }
}

function obelisk(k: Kit, f: ObeliskFeature) {
  const w = k.w(f.material ?? 'stone', 'base', frameOf(f.at)), b = f.base, H = f.height;
  w.box(-b * 0.9, b * 0.9, 0, b * 0.35, -b * 0.9, b * 0.9, 'b');
  w.box(-b * 0.7, b * 0.7, b * 0.35, b * 1.25, -b * 0.7, b * 0.7, 'b');
  w.box(-b * 0.8, b * 0.8, b * 1.25, b * 1.4, -b * 0.8, b * 0.8, 'b');
  const sq = (s: number, y: number): V3[] => [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]];
  const shaftTop = H - b * 0.5;
  w.loft([sq(b * 0.5, b * 1.4), sq(b * 0.34, shaftTop), [[0, H, 0], [0, H, 0], [0, H, 0], [0, H, 0]]]);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) k.w('gilt', 'near', frameOf(f.at)).ball(b * 0.16, [x * b * 0.62, b * 1.4 + b * 0.16, z * b * 0.62], 1, 0);
  k.cast(new THREE.Box3(new THREE.Vector3(f.at[0] - b, f.at[1], f.at[2] - b), new THREE.Vector3(f.at[0] + b, f.at[1] + H, f.at[2] + b)));
}

function sculpture(k: Kit, f: SculptureFeature) {
  const s = f.scale ?? 1, pl = f.plinth;
  for (const { at, turn } of f.places) {
    let y = at[1];
    if (pl) {
      const w = k.w('stone', 'base', frameOf(at, turn));
      const [pw, ph, pd] = pl;
      w.box(-pw / 2 - 0.08, pw / 2 + 0.08, 0, 0.18, -pd / 2 - 0.08, pd / 2 + 0.08, 'b');
      w.box(-pw / 2, pw / 2, 0.18, ph - 0.16, -pd / 2, pd / 2, 'b');
      w.box(-pw / 2 - 0.08, pw / 2 + 0.08, ph - 0.16, ph, -pd / 2 - 0.08, pd / 2 + 0.08, 'b');
      y += ph;
    }
    /* old bronze out of doors is dark, not a new coin: the metal's tone down to the chariot's (A-24) */
    const tone = f.material === 'bronze' || f.material === 'copper' ? 0.3 : 1;
    k.place(f.figure, f.material ?? 'stone', new THREE.Matrix4().compose(new THREE.Vector3(at[0], y, at[2]), new THREE.Quaternion().setFromAxisAngle(UP, (turn ?? 0) * D2R), new THREE.Vector3(s, s, s)), tone);
    k.cast(new THREE.Box3(new THREE.Vector3(at[0] - 1.5 * s, at[1], at[2] - 1.5 * s), new THREE.Vector3(at[0] + 1.5 * s, y + 2.2 * s, at[2] + 1.5 * s)));
  }
}

function tree(k: Kit, f: TreeFeature) {
  const places: V3[] = [...(f.places ?? [])];
  for (const r of f.rows ?? []) for (let i = 0; i < r.count; i++) {
    const t = r.count === 1 ? 0.5 : i / (r.count - 1);
    places.push([r.from[0] + (r.to[0] - r.from[0]) * t, r.from[1] + (r.to[1] - r.from[1]) * t, r.from[2] + (r.to[2] - r.from[2]) * t]);
  }
  for (const p of places) {
    const t = hash3(p[0], p[1], p[2]);
    k.place('tree-' + f.form, 'foliage', new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromAxisAngle(UP, t * 6.28), new THREE.Vector3(f.width, f.height, f.width)), 0.85 + 0.3 * t);
    k.cast(new THREE.Box3(new THREE.Vector3(p[0] - f.width / 2, p[1], p[2] - f.width / 2), new THREE.Vector3(p[0] + f.width / 2, p[1] + f.height, p[2] + f.width / 2)));
  }
}

/* ———————————————————————————— the prototypes of instanced things (unit sizes; the placement scales them) ———————————————————————————— */

const TRUNK = 0x4a3a2c;
export const PROTOS: Record<string, (w: Writer) => void> = {
  /** a baluster of the Viennese kind, 1 m high before its scale: a double-bellied vase on a square foot */
  baluster: (w) => {
    w.box(-0.085, 0.085, 0, 0.1, -0.085, 0.085, 'b');
    w.lathe([[0.07, 0.1], [0.06, 0.16], [0.095, 0.36], [0.05, 0.56], [0.075, 0.76], [0.05, 0.86], [0.07, 0.9]], 6, [0, 0, 0], true);
    w.box(-0.085, 0.085, 0.9, 1, -0.085, 0.085, 't');
  },
  /** a box hedge's segment: 1 × 1 × 1 with its top clipped at the edges */
  hedge: (w) => {
    w.within(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), UP, new THREE.Vector3(-1, 0, 0)),
      () => w.prism([[-0.5, 0], [0.5, 0], [0.5, 0.82], [0.36, 1], [-0.36, 1], [-0.5, 0.82]], -0.5, 0.5));
  },
  /** a clipped yew: a cone on a short stem */
  'tree-cone': (w) => {
    w.tint = TRUNK; w.lathe([[0.06, 0], [0.05, 0.1]], 6);
    w.tint = null;
    const R = rng(11), rings: V3[][] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, r = 0.5 * (1 - t) ** 0.92 + 0.002, y = 0.08 + 0.92 * t;
      rings.push(Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2, j = 1 + (R() - 0.5) * 0.08; return [Math.cos(a) * r * j, y, Math.sin(a) * r * j] as V3; }));
    }
    w.loft(rings, false, true);
  },
  /** a ball of box on a stem */
  'tree-ball': (w) => {
    w.tint = TRUNK; w.lathe([[0.05, 0], [0.04, 0.5]], 6);
    w.tint = null; w.ball(0.5, [0, 0.72, 0], 0.56, 1, 0.06, 3);
  },
  /** a clipped column of hornbeam */
  'tree-column': (w) => {
    w.lathe([[0.001, 0], [0.42, 0], [0.47, 0.3], [0.47, 0.82], [0.36, 0.95], [0.001, 1]], 9, [0, 0, 0], false);
  },
  /** an avenue tree: a trunk and a crown of lumps */
  'tree-avenue': (w) => {
    w.tint = TRUNK; w.lathe([[0.05, 0], [0.035, 0.45], [0.02, 0.62]], 6);
    w.tint = null;
    const R = rng(5);
    w.ball(0.34, [0, 0.66, 0], 0.9, 1, 0.12, 5);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + R(), r = 0.18 + 0.06 * R();
      w.ball(0.2 + 0.05 * R(), [Math.cos(a) * r, 0.55 + 0.25 * R(), Math.sin(a) * r], 0.9, 1, 0.15, 7 + i);
    }
  },
  /** a standing figure in a robe, one arm raised (a stylised garden statue), 2 m high */
  statue: (w) => {
    w.lathe([[0.001, 0], [0.32, 0], [0.32, 0.12], [0.24, 0.14], [0.26, 0.5], [0.2, 0.95], [0.17, 1.12], [0.21, 1.3], [0.23, 1.45], [0.13, 1.58], [0.06, 1.63], [0.001, 1.64]], 10);
    w.ball(0.12, [0, 1.76, 0.01], 1.15, 1);
    w.within(new THREE.Matrix4().makeRotationZ(-0.5).setPosition(0.22, 1.42, 0), () => w.lathe([[0.06, 0], [0.05, 0.4], [0.04, 0.55]], 6));
    w.within(new THREE.Matrix4().makeRotationZ(Math.PI - 0.3).setPosition(-0.2, 1.42, 0.04), () => w.lathe([[0.06, 0], [0.05, 0.4], [0.045, 0.55]], 6));
  },
  /** a sphinx couchant: the lion's body, the forepaws, a woman's head and breast under a headdress, 2.1 m long */
  sphinx: (w) => {
    w.within(new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0.95, 0.32, 0),
      () => w.lathe([[0.001, 0], [0.2, 0.05], [0.3, 0.3], [0.33, 0.8], [0.3, 1.3], [0.22, 1.6], [0.001, 1.75]], 10));
    w.ball(0.3, [-0.62, 0.34, 0], 1.1, 1);
    for (const z of [-0.17, 0.17]) w.box(0.7, 1.25, 0, 0.13, z - 0.08, z + 0.08);
    for (const z of [-0.24, 0.24]) w.box(-0.85, -0.35, 0, 0.16, z - 0.09, z + 0.09);
    w.lathe([[0.2, 0], [0.22, 0.16], [0.17, 0.4], [0.07, 0.5]], 10, [0.72, 0.45, 0]);
    w.ball(0.13, [0.78, 1.04, 0], 1.15, 1);
    w.within(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(0.7, 0.98, 0),
      () => w.prism([[-0.17, 0.2], [0.17, 0.2], [0.24, -0.3], [-0.24, -0.3]], -0.08, 0.06));
    w.lathe([[0.04, 0], [0.03, 0.3], [0.06, 0.38]], 6, [-1.0, 0.2, 0]);
  },
  /** a garden vase with its flame, 1.1 m */
  vase: (w) => {
    w.lathe([[0.001, 0], [0.18, 0], [0.18, 0.08], [0.1, 0.12], [0.08, 0.24], [0.2, 0.32], [0.27, 0.48], [0.25, 0.62], [0.17, 0.72], [0.2, 0.76], [0.2, 0.8],
      [0.08, 0.84], [0.1, 0.92], [0.05, 1.04], [0.001, 1.1]], 10);
    for (const s of [-1, 1]) w.box(s * 0.25, s * 0.25 + s * 0.06, 0.5, 0.7, -0.025, 0.025);
  },
  /** a Victory, a winged woman in a long chiton girded under the breast, 2.2 m high with her wreath, facing +z: the right hand raises a
   *  laurel wreath, the left holds a palm branch across the body, the wings rise from the shoulders back and out (A-25: Narva Gate's
   *  Glory, «Ника с пальмовой ветвью и лавровым венком», and its genii «with wreaths of laurel», Baedeker 1914, p. 129) */
  victory: (w) => {
    /* A-26: the body is a figure's own (figure.ts), a woman 1.7 m high, turned to face +z: the trunk with its shoulders and breast, the
       chiton girded under the breast and falling to the feet in deep folds, with its overfold to the hips; bare arms, the right raised with
       the wreath, the left bent with the palm; the head with its hair in a knot */
    const seed = 4.2, SH = 0.168;
    w.within(new THREE.Matrix4().makeRotationY(Math.PI), () => {
      w.geom(trunk(1.0, 1.465, seed, true));
      w.geom(skirt(1.2, 0.012, 0.15, 0.31, 0.78, 1, seed, 13));
      w.geom(skirt(1.3, 0.9, 0.165, 0.235, 0.8, 1, seed + 1, 9));
      w.geom(band(1.205, 0.035, 0.009, seed, true));
      w.geom(new THREE.CylinderGeometry(0.047, 0.055, 0.13, 12).translate(0, 1.515, -0.003));
      const face = faceOf(7.3), at = (g: THREE.BufferGeometry) => g.scale(0.95, 0.95, 0.95).translate(0, 1.585, -0.005);
      w.geom(at(head(face, new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1))));
      for (const g of hairOf('bun', face, seed)) w.geom(at(g));
      /* an arm turned at its shoulder: raised (r about z) and brought forward (f about x), with its hand */
      const arm = (side: number, r: number, f: number, curl: number): THREE.Matrix4 => {
        const pv = new THREE.Vector3(side * (SH + 0.0025), 1.34, 0);
        const m = new THREE.Matrix4().makeTranslation(pv.x, pv.y, pv.z).multiply(new THREE.Matrix4().makeRotationX(f)).multiply(new THREE.Matrix4().makeRotationZ(side * r)).multiply(new THREE.Matrix4().makeTranslation(-pv.x, -pv.y, -pv.z));
        w.within(m, () => { w.geom(armOf(side, SH, { bare: true, seed })); for (const g of hand([side * (SH + 0.045), 0.83, -0.005], side, curl)) w.geom(g); });
        return m;
      };
      /* the right raised high and a little forward, the wreath held up in its hand */
      const right = arm(-1, 2.55, -0.25, 0.55), top = new THREE.Vector3(-(SH + 0.045), 0.73, -0.01).applyMatrix4(right);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; w.ball(0.03, [top.x + 0.13 * Math.cos(a), top.y + 0.13 + 0.13 * Math.sin(a), top.z], 1, 0, 0.2, 30 + i); }
      /* the left forward from the shoulder, the palm branch rising from its hand beside the head */
      const left = arm(1, 0.15, 0.85, 0.85), grip = new THREE.Vector3(SH + 0.045, 0.75, -0.01).applyMatrix4(left);
      w.within(new THREE.Matrix4().makeRotationZ(-0.3).setPosition(grip.x, grip.y - 0.25, grip.z), () => {
        w.lathe([[0.012, 0], [0.008, 1.05]], 4);
        for (let i = 0; i < 9; i++) {
          const y = 0.4 + i * 0.07, L = 0.17 * Math.sin(Math.PI * (i + 1) / 10) + 0.05;
          for (const sd of [-1, 1]) w.within(new THREE.Matrix4().makeRotationZ(sd * 0.9).setPosition(0, y, 0), () => w.box(-0.012, 0.012, 0, L, -0.004, 0.004));
        }
      });
    });
    /* the wings: from each shoulder blade, raised back and out, of long feathers fanned from the root */
    for (const sd of [-1, 1]) {
      /* A-26: open behind her in a V, so the head stands clear between them seen from behind */
      w.within(new THREE.Matrix4().makeRotationY(sd * 0.95).setPosition(sd * 0.08, 1.3, -0.14), () => {
        /* a closed wing, not a fan: the feathers' tips lie on one arc and a web fills the wing between them, so it reads as one form
           with a feathered edge; the coverts round over the shoulder of the wing */
        const tips: V2[] = [], N = 13;
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1), a = 1.22 - t * 0.78, L = 1.2 - 0.62 * t ** 0.8;   // the long primaries on top: the wing ends in a point, high
          tips.push([sd * Math.cos(a) * L, 0.06 + Math.sin(a) * L]);
          w.within(new THREE.Matrix4().makeRotationZ(sd > 0 ? a - Math.PI / 2 : Math.PI / 2 - a).setPosition(0, 0.06, -0.004 * i), () =>
            w.prism([[-0.055, 0.25], [0.055, 0.25], [0.05, L - 0.06], [0.02, L + 0.03], [-0.03, L]], -0.011, 0.011));
        }
        const web: V2[] = [[0, -0.02], ...tips.map(([x, y]): V2 => [x * 0.93, y * 0.93])];
        if (sd < 0) web.reverse();
        w.prism(web, -0.008, 0.008);
        w.within(new THREE.Matrix4().makeScale(1, 1, 0.3), () => w.ball(0.2, [sd * 0.13, 0.34, 0], 1.6, 1));
      });
    }
  },
  /** a triumphal chariot of beaten copper, facing +z, its car on the axle at 0: the breastwork curved round the front and falling to the
   *  open back, the floor, two spoked wheels 1.7 m high, the pole rising forward to the yoke over the two middle horses of six, and traces
   *  out to the others (A-25: «колесница из кованой меди», Kommersant on Klodt's horses; the shape of the car is a reconstruction) */
  chariot: (w) => {
    const R = 0.85;
    w.box(-0.95, 0.95, 0.52, 0.62, -0.85, 0.75);                               // the floor
    /* the breastwork: a U in plan, 1.25 m over the floor in front, 0.55 m at the open back, with a rolled rim */
    const path: [number, number, number][] = [];
    for (let i = 0; i <= 4; i++) path.push([-0.95, -0.85 + (i / 4) * 1.0, 0.55 + 0.25 * (i / 4)]);
    for (let i = 1; i < 12; i++) { const a = Math.PI - (i / 12) * Math.PI; path.push([0.95 * Math.cos(a), 0.15 + 0.7 * Math.sin(a), 0.8 + 0.45 * Math.sin(a)]); }
    for (let i = 4; i >= 0; i--) path.push([0.95, -0.85 + (i / 4) * 1.0, 0.55 + 0.25 * (i / 4)]);
    const T = 0.05, fl = 0.62;
    for (let i = 0; i + 1 < path.length; i++) {
      const [x0, z0, h0] = path[i]!, [x1, z1, h1] = path[i + 1]!;
      const nx = z1 - z0, nz = -(x1 - x0), l = Math.hypot(nx, nz) || 1, ox = (nx / l) * T, oz = (nz / l) * T;
      w.quad([x0, fl, z0], [x1, fl, z1], [x1, fl + h1, z1], [x0, fl + h0, z0], [-ox, 0, -oz]);
      w.quad([x1 + ox, fl, z1 + oz], [x0 + ox, fl, z0 + oz], [x0 + ox, fl + h0, z0 + oz], [x1 + ox, fl + h1, z1 + oz], [ox, 0, oz]);
      w.quad([x0, fl + h0, z0], [x1, fl + h1, z1], [x1 + ox, fl + h1, z1 + oz], [x0 + ox, fl + h0, z0 + oz], [0, 1, 0]);
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, mh = (h0 + h1) / 2;
      w.ball(0.045, [mx + ox / 2, fl + mh, mz + oz / 2], 1, 0);              // the rolled rim
      if (i % 3 === 1) w.ball(0.07, [mx + ox * 1.4, fl + mh * 0.55, mz + oz * 1.4], 0.7, 1, 0.15, 60 + i); // a boss of the frieze
    }
    /* the axle and the two wheels: rim, eight spokes, the hub */
    w.within(new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(1.32, R, 0), () => w.lathe([[0.05, 0], [0.05, 2.64]], 6));
    for (const sd of [-1, 1]) {
      const x = sd * 1.18;
      for (let k = 0; k < 28; k++) w.within(new THREE.Matrix4().makeRotationX((k / 28) * Math.PI * 2).setPosition(x, R, 0), () => w.box(-0.05, 0.05, R - 0.08, R, -0.1, 0.1));
      for (let k = 0; k < 8; k++) w.within(new THREE.Matrix4().makeRotationX((k / 8) * Math.PI * 2 + 0.2).setPosition(x, R, 0), () => w.box(-0.022, 0.022, 0.12, R - 0.06, -0.025, 0.025));
      w.within(new THREE.Matrix4().makeRotationZ(-sd * Math.PI / 2).setPosition(x - sd * 0.12, R, 0), () => w.lathe([[0.1, 0], [0.13, 0.08], [0.13, 0.16], [0.07, 0.26]], 10));
    }
    /* the pole, from under the front of the car up to the yoke; the yoke over the two middle horses; the traces to the others */
    const rod = (a: V3, b: V3, r: number) => {
      const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
      w.within(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).setPosition(a[0], a[1], a[2]), () => w.lathe([[r, 0], [r * 0.85, L]], 6));
    };
    rod([0, 0.6, 0.85], [0, 1.95, 3.05], 0.07);
    w.box(-1.05, 1.05, 1.9, 2.02, 3.0, 3.12);
    for (const sd of [-1, 1]) for (const x of [1.53, 2.55]) rod([sd * 0.85, 0.9, 0.7], [sd * x, 1.6, 2.75], 0.02);
  },
  /** a warrior in old Russian dress, 2.05 m high, facing +z: the pointed helmet with its mail falling to the shoulders, a mail shirt to the
   *  knees over the tunic, the cloak clasped on the right shoulder and falling behind, boots; the right hand holds up a laurel garland, the
   *  left rests on the sword at the hip (A-26: Narva Gate's «two warriors in old Russian dress, holding garlands», Baedeker 1914, p. 129;
   *  helmet, mail and sword are the dress of the figure as we reconstruct it) */
  warrior: (w) => {
    /* A-26: a man's own body (figure.ts) turned to face +z: the trunk, legs in boots below a mail shirt to the knees, arms in sleeves */
    const seed = 2.6, SH = 0.185;
    w.within(new THREE.Matrix4().makeRotationY(Math.PI), () => {
      w.geom(trunk(0.98, 1.465, seed, false, 0.012));
      w.geom(skirt(1.04, 0.5, 0.17, 0.25, 0.8, 1, seed, 15));                              // the mail shirt's skirt
      w.geom(band(1.02, 0.05, 0.012, seed));                                                // the belt
      for (const sd of [-1, 1]) { w.geom(legOf(sd, 'boots', 0.56, 0.07, { seed })); w.geom(shoe(sd * 0.0782, sd)); }
      w.geom(new THREE.CylinderGeometry(0.058, 0.064, 0.13, 12).translate(0, 1.515, -0.003));
      const face = faceOf(5.1), at = (g: THREE.BufferGeometry) => g.translate(0, 1.585, -0.005);
      w.geom(at(head(face, new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1))));
      const arm = (side: number, r: number, f: number, curl: number): THREE.Matrix4 => {
        const pv = new THREE.Vector3(side * (SH + 0.0025), 1.34, 0);
        const m = new THREE.Matrix4().makeTranslation(pv.x, pv.y, pv.z).multiply(new THREE.Matrix4().makeRotationX(f)).multiply(new THREE.Matrix4().makeRotationZ(side * r)).multiply(new THREE.Matrix4().makeTranslation(-pv.x, -pv.y, -pv.z));
        w.within(m, () => { w.geom(armOf(side, SH, { seed, k: 1.08 })); for (const g of hand([side * (SH + 0.045), 0.83, -0.005], side, curl)) w.geom(g); });
        return m;
      };
      /* the right forward and up with the garland hanging from the hand; the left down by the side on the sword's hilt */
      const right = arm(-1, 0.35, 1.05, 0.7), grip = new THREE.Vector3(-(SH + 0.045), 0.75, -0.01).applyMatrix4(right);
      for (let i = 0; i < 18; i++) { const a = (i / 17) * Math.PI; w.ball(0.028, [grip.x + 0.2 - 0.2 * Math.cos(a), grip.y - 0.24 * Math.sin(a), grip.z - 0.02], 1, 0, 0.25, 70 + i); }
      const left = arm(1, 0.12, 0.15, 0.8), hilt = new THREE.Vector3(SH + 0.045, 0.75, -0.01).applyMatrix4(left);
      w.within(new THREE.Matrix4().makeRotationZ(0.16).setPosition(hilt.x + 0.02, hilt.y, hilt.z), () => { w.lathe([[0.02, 0], [0.02, 0.1], [0.032, 0.12]], 6); w.box(-0.1, 0.1, -0.03, 0.0, -0.025, 0.025); w.box(-0.028, 0.028, -0.68, -0.03, -0.04, 0.04); });
    });
    /* the pointed helmet; its mail falls from the rim over the nape and the sides to the shoulders, open at the face (a skirt of the
       figure's own, open in front, in the figure's frame) */
    w.lathe([[0.112, 1.64], [0.118, 1.67], [0.115, 1.73], [0.085, 1.82], [0.03, 1.92], [0.008, 2.0]], 14);
    w.within(new THREE.Matrix4().makeRotationY(Math.PI), () => w.geom(skirt(1.66, 1.46, 0.116, 0.16, 0.95, 0.62, 2.6, 10)));
    /* the cloak: from the shoulders down the back nearly to the heels, open in front, in broad folds (the figure's own skirt, A-26) */
    w.within(new THREE.Matrix4().makeRotationY(Math.PI), () => w.geom(skirt(1.42, 0.22, 0.215, 0.33, 0.85, 0.56, 3.1, 9)));
  },
  /** a putto: a small round child on a cloud */
  putto: (w) => {
    w.ball(0.28, [0, 0.22, 0], 0.6, 1, 0.1, 4);
    w.lathe([[0.001, 0.3], [0.16, 0.34], [0.18, 0.55], [0.13, 0.75], [0.001, 0.8]], 8);
    w.ball(0.12, [0, 0.9, 0], 1.05, 1);
  },
};

/* ———————————————————————————— the skyline ———————————————————————————— */

const sq = (s: number, y: number, cx = 0, cz = 0): V3[] => [[cx - s, y, cz - s], [cx + s, y, cz - s], [cx + s, y, cz + s], [cx - s, y, cz + s]];
const oct = (r: number, y: number, cx = 0, cz = 0): V3[] => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)] as V3; });
const circle = (r: number, y: number, n: number, cx = 0, cz = 0, sz = 1): V3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + r * Math.cos(a), y, cz + r * sz * Math.sin(a)] as V3; });

/** A gabled roof along x over a rectangle (local), for the skyline's masses. */
function gableRoof(w: Writer, x0: number, x1: number, z0: number, z1: number, y: number, h: number, hip = false) {
  const zm = (z0 + z1) / 2, inset = hip ? Math.min((z1 - z0) / 2, (x1 - x0) / 2) : 0;
  w.quad([x0, y, z0], [x1, y, z0], [x1 - inset, y + h, zm], [x0 + inset, y + h, zm], [0, 0.5, -1]);
  w.quad([x1, y, z1], [x0, y, z1], [x0 + inset, y + h, zm], [x1 - inset, y + h, zm], [0, 0.5, 1]);
  w.tri([x0, y, z0], [x0 + inset, y + h, zm], [x0, y, z1], [-1, 0.5, 0]);
  w.tri([x1, y, z0], [x1, y, z1], [x1 - inset, y + h, zm], [1, 0.5, 0]);
}

/** St Stephen's kind: a hall church under one steep roof, a south tower of stages tapering into an openwork spire, the west front's
 *  pair of small towers, and an unfinished north tower under a cap. Local: nave along x, west at −x. */
export function gothicChurch(w: Writer, tower: number, nave: V3, northTower = 0) {
  const [L, eaves, W] = nave;
  const STONE = 0x9a948a, ROOF = 0x5d5146, DARK = 0x6f6a62;
  w.tint = STONE;
  w.box(-L / 2, L / 2, 0, eaves, -W / 2, W / 2, 'b');
  /* the choir's polygonal end */
  w.loft([oct(W * 0.45, 0, L / 2, 0), oct(W * 0.45, eaves * 0.95, L / 2, 0)], false, false);
  w.tint = ROOF;
  gableRoof(w, -L / 2, L / 2, -W / 2, W / 2, eaves, W * 0.95);
  w.loft([oct(W * 0.47, eaves * 0.95, L / 2, 0), [[L / 2, eaves + W * 0.9, 0], [L / 2, eaves + W * 0.9, 0], [L / 2, eaves + W * 0.9, 0], [L / 2, eaves + W * 0.9, 0], [L / 2, eaves + W * 0.9, 0], [L / 2, eaves + W * 0.9, 0], [L / 2, eaves + W * 0.9, 0], [L / 2, eaves + W * 0.9, 0]]]);
  /* the west front's two small towers */
  w.tint = DARK;
  for (const z of [-W * 0.3, W * 0.3]) {
    w.loft([oct(3.2, 0, -L / 2 - 2, z), oct(3.2, eaves + 18, -L / 2 - 2, z), oct(2.6, eaves + 22, -L / 2 - 2, z), oct(0.2, eaves + 38, -L / 2 - 2, z)]);
  }
  /* the south tower: square stages, then an octagon tapering into the spire; pinnacles at the steps */
  const tx = -L * 0.12, tz = W / 2 + 7;
  const s0 = 7.4;
  w.tint = STONE;
  w.loft([sq(s0, 0, tx, tz), sq(s0, tower * 0.3, tx, tz), sq(s0 * 0.86, tower * 0.32, tx, tz), sq(s0 * 0.86, tower * 0.42, tx, tz),
    sq(s0 * 0.7, tower * 0.45, tx, tz)]);
  w.loft([oct(s0 * 0.78, tower * 0.45, tx, tz), oct(s0 * 0.62, tower * 0.62, tx, tz), oct(s0 * 0.42, tower * 0.75, tx, tz), oct(s0 * 0.16, tower * 0.93, tx, tz), oct(0.05, tower, tx, tz)]);
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    w.loft([oct(1.1, tower * 0.42, tx + dx * s0 * 0.78, tz + dz * s0 * 0.78), oct(0.05, tower * 0.52, tx + dx * s0 * 0.78, tz + dz * s0 * 0.78)]);
    w.loft([oct(0.9, tower * 0.58, tx + dx * s0 * 0.5, tz + dz * s0 * 0.5), oct(0.05, tower * 0.68, tx + dx * s0 * 0.5, tz + dz * s0 * 0.5)]);
  }
  /* gables (wimpergs) on the tower's square stage */
  for (const [dx, dz] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) {
    const cx = tx + dx * s0 * 0.9, cz = tz + dz * s0 * 0.9, y0 = tower * 0.3, h = tower * 0.1, half = s0 * 0.55;
    const ax = dz !== 0 ? half : 0, az = dx !== 0 ? half : 0;
    w.tri([cx - ax, y0, cz - az], [cx + ax, y0, cz + az], [cx, y0 + h, cz], [dx, 0, dz]);
  }
  if (northTower > 0) {
    const nx = -L * 0.12, nz = -W / 2 - 6;
    w.loft([sq(6.5, 0, nx, nz), sq(6.5, northTower, nx, nz)]);
    w.tint = 0x5f6a5c;
    w.lathe([[6.2, 0], [6.6, 2.5], [4.2, 5.5], [1.6, 7.5], [0.6, 9], [0.3, 12]], 8, [nx, northTower, nz], false, Math.PI / 8);
  }
  w.tint = null;
}

/** The Karlskirche kind: a domed church behind a temple portico, two triumphal columns, side pavilions with low towers. */
export function baroqueChurch(w: Writer, dome: number, drum: number, front: number, columns = 0) {
  const BODY = 0xcfc4ad, ROOF = 0x5c6b60, GOLD = 0xb89a52;
  const r = drum;
  w.tint = BODY;
  w.box(-r * 1.1, r * 1.1, 0, dome * 0.36, -r * 1.25, r * 1.25, 'b');
  /* the drum and the oval dome */
  w.loft([circle(r, dome * 0.36, 20, 0, 0, 1.2), circle(r, dome * 0.55, 20, 0, 0, 1.2)], false, false);
  w.tint = ROOF;
  const prof: V2[] = Array.from({ length: 7 }, (_, i) => { const t = (i / 6) * Math.PI / 2; return [Math.cos(t) * r * 1.02, Math.sin(t) * dome * 0.3] as V2; });
  w.loft(prof.map(([rr, y]) => circle(Math.max(0.3, rr), dome * 0.55 + y, 20, 0, 0, 1.2)));
  w.tint = BODY;
  w.loft([circle(r * 0.18, dome * 0.85, 8), circle(r * 0.18, dome * 0.93, 8)]);
  w.tint = ROOF;
  w.loft([circle(r * 0.2, dome * 0.93, 8), circle(0.2, dome, 8)]);
  /* the front: a wide low body, the portico's pediment */
  const fz = -r * 1.25 - 6;
  w.tint = BODY;
  w.box(-front / 2, front / 2, 0, dome * 0.28, fz, fz + 10, 'b');
  w.box(-r * 0.75, r * 0.75, 0, dome * 0.3, fz - 8, fz, 'b');
  w.within(new THREE.Matrix4().makeTranslation(0, dome * 0.3, 0), () => w.prism([[-r * 0.8, 0], [r * 0.8, 0], [0, r * 0.42]], fz - 8.5, fz));
  /* the side towers */
  w.tint = BODY;
  for (const s of [-1, 1]) {
    w.box(s * front / 2 - 6, s * front / 2 + 6, 0, dome * 0.42, fz - 1, fz + 11, 'b');
    w.tint = ROOF;
    w.loft([sq(6.2, dome * 0.42, s * front / 2, fz + 5), sq(3, dome * 0.5, s * front / 2, fz + 5), sq(0.3, dome * 0.56, s * front / 2, fz + 5)]);
    w.tint = BODY;
  }
  if (columns > 0) {
    for (const s of [-1, 1]) {
      const cx = s * (r * 0.75 + 8);
      w.lathe([[3.2, 0], [3.2, 4], [2.1, 4.5], [2.1, columns * 0.9], [2.8, columns * 0.92], [2.8, columns * 0.95], [1.5, columns * 0.96], [0.3, columns]], 10, [cx, 0, fz - 6]);
      w.tint = GOLD;
      w.lathe([[1.2, columns], [1.4, columns + 2], [0.3, columns + 4.5]], 8, [cx, 0, fz - 6]);
      w.tint = BODY;
    }
  }
  w.tint = null;
}

/** A plain domed church: a body, a drum, a dome and its lantern. */
export function domeChurch(w: Writer, dome: number, width: number) {
  w.tint = 0xc8bda6;
  w.box(-width / 2, width / 2, 0, dome * 0.45, -width * 0.7, width * 0.7, 'b');
  w.loft([oct(width * 0.32, dome * 0.45, 0, 0), oct(width * 0.32, dome * 0.62, 0, 0)]);
  w.tint = 0x5c6b60;
  const prof: V2[] = Array.from({ length: 6 }, (_, i) => { const t = (i / 5) * Math.PI / 2; return [Math.cos(t) * width * 0.34, Math.sin(t) * dome * 0.26] as V2; });
  w.loft(prof.map(([rr, y]) => oct(Math.max(0.2, rr), dome * 0.62 + y)));
  w.loft([oct(width * 0.06, dome * 0.88), oct(0.1, dome)]);
  w.tint = null;
}

function skyline(k: Kit, f: SkylineFeature) {
  const proxy = f.proxy ?? 700, vis = f.visibility ?? 4500;
  const w = (k.sky ??= new Writer('stone'));
  const place = (bearing: number, distance: number, base: number, turn: number, build: (w: Writer) => void) => {
    const b = bearing * D2R, s = distance > proxy ? proxy / distance : 1;
    const m = new THREE.Matrix4().makeTranslation(Math.sin(b) * distance * s, base * s, -Math.cos(b) * distance * s)
      .multiply(new THREE.Matrix4().makeScale(s, s, s)).multiply(new THREE.Matrix4().makeRotationY(turn * D2R));
    w.frame(m);
    w.glow = 1 - Math.exp(-distance / vis);
    build(w);
    w.frame(null);
  };
  for (const it of f.items) {
    /* 2.9: a Russian city's churches, walls and fields keep their order in depth (field3d/room/russian.ts) */
    if (isRussian(it)) russianItem(w, it, Math.min(300, proxy), (proxy * 1.2 - Math.min(300, proxy)) / 30000, vis);
    else skylineItem(it, place);
  }
}

/** A bearing range clockwise from its first to its second bearing (through north when the second is smaller). */
const arc = ([a, b]: V2): V2 => [a, b < a ? b + 360 : b];

/** The fronts of a far block (A-23): on both long sides a row of windows a storey (3.4 m), a plinth and a cornice, laid a hand off the wall. */
function blockFronts(w: Writer, len: number, dep: number, h: number, wall: number): void {
  const floors = Math.max(1, Math.floor((h - 1.2) / 3.4)), bays = Math.max(2, Math.floor(len / 3.2)), step = len / bays;
  const shade = (c: number, k: number) => { const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; return (Math.round(r * k) << 16) | (Math.round(g * k) << 8) | Math.round(b * k); };
  for (const side of [1, -1] as const) {
    const z = side * (dep / 2 + 0.06), n: V3 = [0, 0, side];
    const quad = (x0: number, x1: number, y0: number, y1: number) => side > 0
      ? w.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], n)
      : w.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], n);
    w.tint = shade(wall, 0.72); quad(-len / 2, len / 2, 0, 1.1);
    w.tint = shade(wall, 0.86); quad(-len / 2, len / 2, h - 0.55, h - 0.1);
    w.tint = 0x2f3640;
    for (let f = 0; f < floors; f++) {
      const y0 = 1.9 + f * 3.4;
      if (y0 + 1.7 > h - 0.6) break;
      for (let b = 0; b < bays; b++) { const cx = -len / 2 + (b + 0.5) * step; quad(cx - 0.55, cx + 0.55, y0, y0 + 1.7); }
    }
  }
}

function skylineItem(it: SkylineItem, place: (bearing: number, distance: number, base: number, turn: number, build: (w: Writer) => void) => void) {
  switch (it.type) {
    case 'gothic': place(it.bearing, it.distance, it.base ?? 0, it.turn ?? 0, (w) => gothicChurch(w, it.tower, it.nave, it.northTower)); break;
    case 'baroque-church': place(it.bearing, it.distance, it.base ?? 0, it.turn ?? 0, (w) => baroqueChurch(w, it.dome, it.drum, it.front, it.columns)); break;
    case 'dome-church': place(it.bearing, it.distance, it.base ?? 0, it.turn ?? 0, (w) => domeChurch(w, it.dome, it.width)); break;
    case 'blocks': {
      const [b0, b1] = arc(it.bearing);
      const R = rng(it.seed), WALLS = [0xd6ccb8, 0xcbbf9f, 0xe0d6c2, 0xbfb49c, 0xd8c9a8], ROOFS = [0x7a4a36, 0x6b5546, 0x5a5a56, 0x86553c, 0x4f5652];
      for (let i = 0; i < it.count; i++) {
        const br = b0 + (b1 - b0) * R(), d = it.distance[0] + (it.distance[1] - it.distance[0]) * R();
        const len = 14 + 26 * R(), dep = 10 + 10 * R(), h = it.height[0] + (it.height[1] - it.height[0]) * R(), roofH = dep * (0.35 + 0.25 * R());
        const wallC = WALLS[Math.floor(R() * WALLS.length)]!, roofC = ROOFS[Math.floor(R() * ROOFS.length)]!, chim = Math.floor(R() * 3), turn = br + (R() < 0.5 ? 0 : 90);
        const hip = R() < 0.6, cs = [R(), R(), R()];
        place(br, d, it.base ?? 0, turn, (w) => {
          /* the block's yard and street under it: no plain shows between the houses */
          w.tint = 0x6a6358; w.quad([-len * 0.95, 0.2, -dep * 1.1], [len * 0.95, 0.2, -dep * 1.1], [len * 0.95, 0.2, dep * 1.1], [-len * 0.95, 0.2, dep * 1.1], [0, 1, 0]);
          w.tint = wallC; w.box(-len / 2, len / 2, -4, h, -dep / 2, dep / 2, 'b');
          /* A-23: a city block is not a blind box — its long fronts carry storeys of windows, a darker plinth and a cornice band */
          blockFronts(w, len, dep, h, wallC);
          w.tint = roofC; gableRoof(w, -len / 2 - 0.4, len / 2 + 0.4, -dep / 2 - 0.4, dep / 2 + 0.4, h, roofH, hip);
          w.tint = 0x8a8178;
          for (let c = 0; c < chim; c++) { const x = (cs[c]! - 0.5) * len * 0.7; w.box(x - 0.5, x + 0.5, h + roofH * 0.4, h + roofH + 1.4, -0.6, 0.6, 'b'); }
          w.tint = null;
        });
      }
      break;
    }
    case 'hills': {
      const R = rng(it.seed), n = 48, [b0, b1] = arc(it.bearing), d = it.distance;
      const hs: number[] = [];
      let v = R();
      const ph = [R() * 6.28, R() * 6.28, R() * 6.28];
      for (let i = 0; i <= n; i++) {
        v = 0.8 * v + 0.2 * R();
        const u = i / n, roll = 0.5 * Math.sin(u * 5.1 + ph[0]!) + 0.3 * Math.sin(u * 11.3 + ph[1]!) + 0.12 * Math.sin(u * 23 + ph[2]!) + 0.25 * (v - 0.5);
        hs.push(it.height[0] + (it.height[1] - it.height[0]) * THREE.MathUtils.clamp(0.5 + roll * 0.62, 0, 1));
      }
      for (let i = 0; i < n; i++) {
        const ba = b0 + ((b1 - b0) * i) / n, bb = b0 + ((b1 - b0) * (i + 1)) / n;
          place(ba, d, it.base ?? 0, -ba, (w) => {
          const db = (bb - ba) * D2R, x = Math.sin(db) * d, z = d - Math.cos(db) * d;
          w.tint = 0x56614f;
          w.quad([0, -40, 0], [x, -40, z], [x, hs[i + 1]!, z], [0, hs[i]!, 0], [0, 0, 1]);
          w.tint = null;
        });
      }
      break;
    }
  }
}

/* ———————————————————————————— the whole ———————————————————————————— */

export function buildFeatures(features: Feature[]): BuiltFeatures {
  const k = new Kit();
  features.forEach((f, i) => {
    k.lod = 'lod' in f ? f.lod : undefined;
    k.id = f.id ?? `${f.kind}-${i}`;
    switch (f.kind) {
      case 'facade': facade(k, f); break;
      case 'roof': roof(k, f); break;
      case 'parterre': parterre(k, f); break;
      case 'hedge': hedge(k, f); break;
      case 'basin': basin(k, f); break;
      case 'cascade': cascade(k, f); break;
      case 'stair': stair(k, f); break;
      case 'terrace': terrace(k, f); break;
      case 'balustrade': balustrade(k, f); break;
      case 'obelisk': obelisk(k, f); break;
      case 'sculpture': sculpture(k, f); break;
      case 'tree': tree(k, f); break;
      case 'skyline': skyline(k, f); break;
    }
  });
  const done = (m: Map<Material, Writer>) => {
    const out = new Map<Material, THREE.BufferGeometry>();
    for (const [name, w] of m) if (w.count) out.set(name, w.geometry());
    return out;
  };
  const groups = [...k.groups].map(([name, g]) => {
    const near = done(g.near), farParts = done(g.farW), box = new THREE.Box3();
    for (const geo of [...near.values(), ...farParts.values()]) box.union(geo.boundingBox!);
    return { name, far: g.far, box, near, farParts };
  });
  const instanced = [...k.inst.values()].map((e) => {
    const w = new Writer(e.material);
    PROTOS[e.proto]!(w);
    const geometry = w.geometry(), box = new THREE.Box3(), b = new THREE.Box3();
    for (const m of e.mats) box.union(b.copy(geometry.boundingBox!).applyMatrix4(m));
    const far = e.group ? k.groups.get(e.group)?.far ?? e.far : e.far;
    return { key: e.key, material: e.material, geometry, matrices: e.mats, tones: e.tones, far, box };
  });
  return { base: done(k.base), groups, instanced, skyline: k.sky && k.sky.count ? k.sky.geometry() : null, animated: k.animated, shadowBox: k.shadow.isEmpty() ? null : k.shadow };
}
