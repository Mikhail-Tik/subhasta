import * as T from 'three';
import type { V3 } from '../shared/form';

// All points stay in the horse's own axes for coat direction and the rig.
export const HIDE = 0, MANE = 1, LEATHER = 2, METAL = 3, EYE = 4, EAR = 5, LINEN = 6, GLEAM = 7;
export class Carving {
  private p: number[] = [];
  private rgb: number[] = [];
  private normal: number[] = [];
  private kind: number[] = [];
  private index: number[] = [];
  private tint = new T.Color();
  vertex(p: V3, n: V3, color: number, kind: number, value = 1) {
    this.p.push(...p); this.normal.push(...n);
    const c = this.tint.setHex(color);
    this.rgb.push(c.r * value, c.g * value, c.b * value);
    this.kind.push(kind);
  }
  rows(rows: number, cols: number, wrap: boolean, emit: (row: number, col: number) => void) {
    const start = this.kind.length;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      emit(j, i);
      if (j === rows - 1 || (!wrap && i === cols - 1)) continue;
      const a = start + j * cols + i, b = start + j * cols + (i + 1) % cols;
      this.index.push(a, b, a + cols, b, b + cols, a + cols);
    }
  }
  add(g: T.BufferGeometry, color: number, kind: number) {
    const a = g.getAttribute('position'), n = g.getAttribute('normal'), start = this.kind.length;
    for (let i = 0; i < a.count; i++) this.vertex([a.getX(i), a.getY(i), a.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], color, kind);
    const ix = g.getIndex();
    for (let i = 0; i < (ix ? ix.count : a.count); i++) this.index.push(start + (ix ? ix.getX(i) : i));
    g.dispose();
  }
  oval(at: V3, size: V3, color: number, kind: number, ry = 0, rx = 0) {
    this.add(new T.SphereGeometry(1, 24, 16).scale(...size).rotateX(rx).rotateY(ry).translate(...at), color, kind);
  }
  // An oval cross-section when the line is a band. The outward direction
  // follows its curve, including where the leather crosses the nose.
  line(points: V3[], radius: number, color: number, kind: number, end = 1, segments = 12, width?: V3) {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    const sides = kind === MANE ? 4 : 8;
    const axes = curve.computeFrenetFrames(segments, false);
    const p = new T.Vector3(), d = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), normal = new T.Vector3();
    this.rows(segments + 1, sides, true, (j, i) => {
      const u = j / segments, angle = i * 2 * Math.PI / sides, r = radius * (1 + (end - 1) * u);
      if (i === 0) {
        curve.getPoint(u, p);
        if (width) { a.set(...width); b.crossVectors(axes.tangents[j], a).normalize(); a.crossVectors(b, axes.tangents[j]).normalize() }
        else { a.copy(axes.normals[j]); b.copy(axes.binormals[j]) }
      }
      const w = width ? .24 : 1;
      d.copy(p).addScaledVector(a, r * Math.cos(angle)).addScaledVector(b, r * Math.sin(angle) * w);
      normal.copy(a).multiplyScalar(Math.cos(angle) * w).addScaledVector(b, Math.sin(angle)).normalize();
      this.vertex(d.toArray(), normal.toArray(), color, kind);
    });
  }
  finish() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normal, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3));
    g.setAttribute('kind', new T.Float32BufferAttribute(this.kind, 1));
    g.setIndex(this.index);
    return g;
  }
}
