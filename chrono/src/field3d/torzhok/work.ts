import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Point = [number, number, number];
const up = new T.Vector3(0, 1, 0);

// Keep the seams of each board in the UVs, not in the draw list.
export class Batch {
  private parts: T.BufferGeometry[] = [];
  constructor(private grain = false) {}
  add(g: T.BufferGeometry, tone: number, at: Point = [0, 0, 0], rot: Point = [0, 0, 0]) {
    const c = new T.Color(tone), p = g.getAttribute('position');
    const col = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      col.setXYZ(i, c.r, c.g, c.b);
      if (this.grain) uv.setXY(i, uv.getX(i) * .42 + this.parts.length * .33, uv.getY(i) * 1.65 + this.parts.length * .17);
    }
    g.setAttribute('color', col);
    g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot, 'YXZ')));
    this.parts.push(g.translate(...at));
  }
  box(p: Point, size: Point, c: number, rot?: Point) {
    this.add(new T.BoxGeometry(...size), c, p, rot);
  }
  stick(a: Point, b: Point, r: number, c: number, top = r, sides = 9) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const g = new T.CylinderGeometry(top, r, v.length(), sides);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, v.normalize()));
    this.add(g, c, [(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2]);
  }
  line(points: Point[], r: number, c: number, steps = 20, loop = false) {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), loop);
    this.add(new T.TubeGeometry(curve, steps, r, 7, loop), c);
  }
  oval(p: Point, size: Point, c: number, rot?: Point) {
    this.add(new T.SphereGeometry(1, 12, 9).scale(...size), c, p, rot);
  }
  get indexCount() {
    return this.parts.reduce((n,g)=>n+g.index!.count,0);
  }
  geometry() {
    const g = mergeGeometries(this.parts);
    this.parts = [];
    return g;
  }
  finish(parent: T.Object3D, material: T.Material = new T.MeshStandardMaterial({vertexColors:true, roughness:.85}), shadow = true) {
    const o = new T.Mesh(this.geometry(), material);
    parent.add(o);
    o.castShadow = shadow;
    o.receiveShadow = true;
    return o;
  }
}
