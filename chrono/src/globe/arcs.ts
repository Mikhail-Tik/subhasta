/* globe/arcs.ts — the hair lines of «Связи»: from the chosen thing to the places its links stand on.

   A great-circle arc lifted a little in the middle, one CSS pixel wide, in the project's palette; a small mark where it lands.
   Never a web: the list it is given holds eight at most (core/links.ts decides which). One draw call for the lines, one for the
   marks. The layer is a function of its list alone — it has no clock of its own. */
import * as THREE from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { angleBetween, llToVec, slerp, vecToLl } from '../core/math';
import type { PaletteToken } from '../types/chronoglobe';
import { PALETTE } from './tokens';

export interface ArcSpec { lat: number; lng: number; color?: PaletteToken }
export const MAX_ARCS = 8;
const R = 1.0022;

export class Arcs {
  readonly group = new THREE.Group();
  private lines: LineSegments2 | null = null;
  private ends: THREE.Points | null = null;

  constructor() { this.group.renderOrder = 9; }

  /** The lines from one place to others; an empty list or no place takes them away. */
  set(from: { lat: number; lng: number } | null, to: ArcSpec[]): void {
    this.clear();
    const list = from ? to.slice(0, MAX_ARCS) : [];
    if (!from || !list.length) return;
    const a = llToVec(from.lat, from.lng), pos: number[] = [], col: number[] = [], dots: number[] = [], dotCol: number[] = [];
    const c = new THREE.Color();
    for (const t of list) {
      const b = llToVec(t.lat, t.lng), w = angleBetween(a, b);
      if (w < 1e-6) continue;
      c.setHex(PALETTE[t.color ?? 'parchment']);
      const n = Math.max(12, Math.min(96, Math.ceil(w / 0.0015))), lift = Math.min(0.14, Math.max(0.0006, w * 0.16));
      let prev: [number, number, number] | null = null;
      for (let k = 0; k <= n; k++) {
        const u = k / n, v = slerp(a, b, u), r = R + lift * Math.sin(Math.PI * u);
        const p: [number, number, number] = [v[0] * r, v[1] * r, v[2] * r];
        /* the line comes out of its own place quietly and is brightest where it lands */
        const g = 0.35 + 0.65 * u;
        if (prev) { pos.push(...prev, ...p); const g0 = 0.35 + 0.65 * ((k - 1) / n); col.push(c.r * g0, c.g * g0, c.b * g0, c.r * g, c.g * g, c.b * g); }
        prev = p;
      }
      dots.push(b[0] * R, b[1] * R, b[2] * R); dotCol.push(c.r, c.g, c.b);
    }
    if (!pos.length) return;
    const g = new LineSegmentsGeometry();
    g.setPositions(pos); g.setColors(col);
    this.lines = new LineSegments2(g, new LineMaterial({ linewidth: 1, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
    this.lines.frustumCulled = false; this.lines.renderOrder = 9;
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(dotCol, 3));
    this.ends = new THREE.Points(pg, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false }));
    this.ends.frustumCulled = false; this.ends.renderOrder = 9;
    this.group.add(this.lines, this.ends);
  }

  get count(): number { return this.ends ? this.ends.geometry.getAttribute('position').count : 0; }

  private clear(): void {
    if (this.lines) { this.group.remove(this.lines); this.lines.geometry.dispose(); (this.lines.material as LineMaterial).dispose(); this.lines = null; }
    if (this.ends) { this.group.remove(this.ends); this.ends.geometry.dispose(); (this.ends.material as THREE.Material).dispose(); this.ends = null; }
  }
  dispose(): void { this.clear(); }
}

/** The place on the globe under a point of the screen (a touch as an answer): the ray from the camera through it, met with the
    unit sphere; `null` where the ray passes the globe by. */
export function pointUnder(camera: THREE.Camera, canvas: HTMLElement, clientX: number, clientY: number): { lat: number; lng: number } | null {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const o = camera.getWorldPosition(new THREE.Vector3());
  const d = new THREE.Vector3(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1), 0.5).unproject(camera).sub(o).normalize();
  const b = o.dot(d), c = o.lengthSq() - 1, disc = b * b - c;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  if (t <= 0) return null;
  return vecToLl([o.x + d.x * t, o.y + d.y * t, o.z + d.z * t]);
}
