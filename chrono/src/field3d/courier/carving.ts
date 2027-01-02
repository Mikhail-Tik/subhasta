import { pocket } from './pocket';
import * as T from 'three';
import type { V3 } from '../shared/form';

// All points stay in the horse's own axes for coat direction and the rig.
export const HIDE = 0, MANE = 1, LEATHER = 2, METAL = 3, EYE = 4, EAR = 5, LINEN = 6, GLEAM = 7;

// Many thousands of strands are swept at entry. Reuse the arc-length
// table and the two samples per chord instead of allocating 201 vectors
// per strand. The spacing and frames still come from Three's curve.
class Strand extends T.CatmullRomCurve3 {
  private lengths: number[] = [];
  private prior = new T.Vector3();
  private sample = new T.Vector3();
  set(points: V3[]) {
    this.points.length = points.length;
    for (let i = 0; i < points.length; i++) (this.points[i] ??= new T.Vector3()).fromArray(points[i]);
    this.lengths.length = 0;
  }
  override getLengths(divisions = this.arcLengthDivisions) {
    const table = this.lengths;
    if (table.length === divisions + 1) return table;
    table.length = divisions + 1;
    table[0] = 0;
    this.getPoint(0, this.prior);
    for (let i = 1; i <= divisions; i++) {
      this.getPoint(i / divisions, this.sample);
      table[i] = table[i - 1] + this.sample.distanceTo(this.prior);
      this.prior.copy(this.sample);
    }
    return table;
  }
  override getTangent(t: number, target = new T.Vector3()) {
    this.getPoint(Math.max(0, t - .0001), this.prior);
    return this.getPoint(Math.min(1, t + .0001), target).sub(this.prior).normalize();
  }
}

// Grow per patch, not per vertex. Only the populated ranges reach WebGL.
function reserve<A extends Float32Array | Uint32Array>(a: A, size: number): A {
  if (size <= a.length) return a;
  const next = new (a.constructor as new(length: number) => A)(Math.max(size, 2 * a.length));
  next.set(a);
  return next;
}
export class Carving {
  private p = new Float32Array(0);
  private rgb = new Float32Array(0);
  private normal = new Float32Array(0);
  private kind = new Float32Array(0);
  private index = new Uint32Array(0);
  private vertices = 0;
  private used = 0;
  private curve = new Strand();
  private tint = new T.Color();
  private space(vertices: number, indices: number) {
    const total = this.vertices + vertices;
    this.p = reserve(this.p, 3 * total);
    this.normal = reserve(this.normal, 3 * total);
    this.rgb = reserve(this.rgb, 3 * total);
    this.kind = reserve(this.kind, total);
    this.index = reserve(this.index, this.used + indices);
  }
  vertex(p: V3, n: V3, color: number, kind: number, value = 1) {
    if (this.vertices === this.kind.length) this.space(1, 0);
    const offset = this.vertices * 3;
    this.p.set(p, offset); this.normal.set(n, offset);
    const c = this.tint.setHex(color);
    this.rgb[offset] = c.r * value;
    this.rgb[offset + 1] = c.g * value;
    this.rgb[offset + 2] = c.b * value;
    this.kind[this.vertices++] = kind;
  }
  rows(rows: number, cols: number, wrap: boolean, emit: (row: number, col: number) => void) {
    const start = this.vertices;
    this.space(rows * cols, (rows - 1) * (wrap ? cols : cols - 1) * 6);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      emit(j, i);
      if (j === rows - 1 || (!wrap && i === cols - 1)) continue;
      const a = start + j * cols + i, b = start + j * cols + (i + 1) % cols;
      this.index[this.used++] = a; this.index[this.used++] = b; this.index[this.used++] = a + cols;
      this.index[this.used++] = b; this.index[this.used++] = b + cols; this.index[this.used++] = a + cols;
    }
  }
  add(g: T.BufferGeometry, color: number, kind: number) {
    const a = g.getAttribute('position'), n = g.getAttribute('normal'), start = this.vertices;
    const ix = g.getIndex(), count = ix?.count ?? a.count;
    this.space(a.count, count);
    for (let i = 0; i < a.count; i++) this.vertex([a.getX(i), a.getY(i), a.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], color, kind);
    for (let i = 0; i < count; i++) this.index[this.used++] = start + (ix ? ix.getX(i) : i);
    g.dispose();
  }
  oval(at: V3, size: V3, color: number, kind: number, ry = 0, rx = 0) {
    this.add(new T.SphereGeometry(1, pocket ? 14 : 24, pocket ? 9 : 16).scale(...size).rotateX(rx).rotateY(ry).translate(...at), color, kind);
  }
  // An oval cross-section when the line is a band. The outward direction
  // follows its curve, including where the leather crosses the nose.
  line(points: V3[], radius: number, color: number, kind: number, end = 1, segments = 12, width?: V3) {
    const curve = this.curve;
    curve.set(points);
    const point: V3 = [0, 0, 0], direction: V3 = [0, 0, 0];
    const sides = pocket ? kind === MANE ? 3 : 5 : kind === MANE ? 4 : 8;
    // A hair five hundredths of a point wide has no use for every joint.
    if (pocket) segments = Math.max(Math.min(3, segments), Math.round(segments * .58));
    const axes = width ? undefined : curve.computeFrenetFrames(segments, false);
    const p = new T.Vector3(), d = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), normal = new T.Vector3();
    this.rows(segments + 1, sides, true, (j, i) => {
      const u = j / segments, angle = i * 2 * Math.PI / sides, r = radius * (1 + (end - 1) * u);
      if (i === 0) {
        curve.getPoint(u, p);
        if (axes) { a.copy(axes.normals[j]); b.copy(axes.binormals[j]) }
        else if (width) {
          curve.getTangentAt(u, d);
          a.fromArray(width);
          b.crossVectors(d, a).normalize();
          a.crossVectors(b, d).normalize();
        }
      }
      const w = width ? .24 : 1;
      d.copy(p).addScaledVector(a, r * Math.cos(angle)).addScaledVector(b, r * Math.sin(angle) * w);
      normal.copy(a).multiplyScalar(Math.cos(angle) * w).addScaledVector(b, Math.sin(angle)).normalize();
      d.toArray(point); normal.toArray(direction);
      this.vertex(point, direction, color, kind);
    });
  }
  finish() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.p.slice(0, this.vertices * 3), 3));
    g.setAttribute('normal', new T.BufferAttribute(this.normal.slice(0, this.vertices * 3), 3));
    g.setAttribute('color', new T.BufferAttribute(this.rgb.slice(0, this.vertices * 3), 3));
    g.setAttribute('kind', new T.BufferAttribute(this.kind.slice(0, this.vertices), 1));
    const indices = this.index.subarray(0, this.used);
    g.setIndex(new T.BufferAttribute(this.vertices > 65535 ? indices.slice() : new Uint16Array(indices), 1));
    return g;
  }
}
