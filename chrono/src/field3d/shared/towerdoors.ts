/* field3d/shared/towerdoors.ts — BOARD L-119: the openings of a fortress wall's towers: from the walk behind the teeth into the tower on either side of it, and below from
   the tower into the town. The men of the garrison go by them from the wall in the night the town is left (shared/rampart.ts downFrom()). That a tower had a way through
   and a way down is plain from the building's use; where on our simple towers the openings are and how they look is ours (a reconstruction). A gate tower has its own
   passage below (field3d/works.ts). */
import * as THREE from 'three';
import type { Masonry } from '../plan1812';
import { type Crenel, TOWER, within } from './rampart';

/** An opening: the middle of its sill, the way it looks. */
export interface Doorway { x: number; z: number; y: number; yaw: number }
type Tower = Masonry['towers'][number];

/** the point of a tower's side that is met from its middle along (dx, dz), and that side's own direction */
function sideOf(t: Tower, dx: number, dz: number): { x: number; z: number; yaw: number } {
  const L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, r = TOWER[t.shape];
  if (t.shape === 'round') return { x: t.x + ux * r, z: t.z + uz * r, yaw: Math.atan2(ux, -uz) };
  const k = r / Math.max(Math.abs(ux), Math.abs(uz)), nx = Math.abs(ux) >= Math.abs(uz) ? Math.sign(ux) : 0, nz = nx ? 0 : Math.sign(uz);
  return { x: t.x + ux * k, z: t.z + uz * k, yaw: Math.atan2(nx, -nz) };
}

/** The openings of the towers a wall goes through: at the walk's height on both sides, at the ground's on the side of the town. */
export function doorwaysOf(gaps: readonly Crenel[], towers: readonly Tower[], ring: readonly { x: number; z: number }[], heightAt: (x: number, z: number) => number): Doorway[] {
  const out: Doorway[] = [];
  for (const t of towers) {
    let left: Crenel | null = null, right: Crenel | null = null;
    for (const g of gaps) {
      const dx = g.x - t.x, dz = g.z - t.z, d = Math.hypot(dx, dz), on = dx * g.ux + dz * g.uz;
      if (d > 13 || Math.abs(on) < d * 0.6) continue;
      if (on < 0 ? !left || d < Math.hypot(left.x - t.x, left.z - t.z) : !right || d < Math.hypot(right.x - t.x, right.z - t.z)) { if (on < 0) left = g; else right = g; }
    }
    for (const g of [left, right]) if (g) out.push({ ...sideOf(t, g.x - t.x, g.z - t.z), y: g.y });
    const g = left ?? right;
    if (!g || t.gate) continue;
    const ix = -Math.sin(g.yaw), iz = Math.cos(g.yaw), s = within(ring, t.x + ix * 20, t.z + iz * 20) ? 1 : -1, d = sideOf(t, ix * s, iz * s);
    out.push({ ...d, y: heightAt(d.x, d.z) });
  }
  return out;
}

const BRICK = [0.56, 0.32, 0.245] as const, SOOT = [0.045, 0.038, 0.032] as const;
/** the opening's half width and the height its arch springs at, m; how wide and how thick the brick frame about it is */
const HALF = 1.05, SPRING = 1.55, FRAME = 0.34, OUT = 0.3, ARCH = 8;
/** All of them as one mesh in the works' own material (field3d/works.ts). */
export function buildDoorways(all: readonly Doorway[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], kind: number[] = [];
  for (const d of all) {
    const c = Math.cos(d.yaw), s = Math.sin(d.yaw), V = (r: number, y: number, f: number): THREE.Vector3 => new THREE.Vector3(d.x + c * r + s * f, d.y + y, d.z + s * r - c * f);
    const face = (p: THREE.Vector3[], n: THREE.Vector3, rgb: readonly [number, number, number], k: number): void => {
      const q = new THREE.Vector3().subVectors(p[1]!, p[0]!).cross(new THREE.Vector3().subVectors(p[2]!, p[0]!)), l = q.dot(n) < 0 ? [...p].reverse() : p;
      for (let i = 1; i < l.length - 1; i++) for (const v of [l[0]!, l[i]!, l[i + 1]!]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(...rgb); kind.push(k); }
    };
    const dir = (r: number, y: number, f: number): THREE.Vector3 => new THREE.Vector3(c * r + s * f, y, s * r - c * f).normalize(), front = dir(0, 0, 1);
    /* the outline of the opening from its left foot over the arch to its right one, and of the frame about it */
    const line = (w: number): [number, number][] => [[-w, -0.3], ...Array.from({ length: ARCH + 1 }, (_, i): [number, number] => { const a = Math.PI - (Math.PI * i) / ARCH; return [Math.cos(a) * w, SPRING + Math.sin(a) * w]; }), [w, -0.3]];
    const inner = line(HALF), outer = line(HALF + FRAME);
    face(inner.map(([r, y]) => V(r, y, 0.12)), front, SOOT, 3);
    for (let i = 0; i < inner.length - 1; i++) {
      const [a, b, p, q] = [inner[i]!, inner[i + 1]!, outer[i]!, outer[i + 1]!], mr = (a[0] + b[0]) / 2, my = Math.max(0, (a[1] + b[1]) / 2 - SPRING), way = i === 0 ? dir(-1, 0, 0) : i === inner.length - 2 ? dir(1, 0, 0) : dir(mr, my, 0);
      face([V(a[0], a[1], OUT), V(b[0], b[1], OUT), V(q[0], q[1], OUT), V(p[0], p[1], OUT)], front, BRICK, 5);
      face([V(a[0], a[1], -0.2), V(b[0], b[1], -0.2), V(b[0], b[1], OUT), V(a[0], a[1], OUT)], way.clone().negate(), BRICK, 5);
      face([V(p[0], p[1], -0.2), V(q[0], q[1], -0.2), V(q[0], q[1], OUT), V(p[0], p[1], OUT)], way, BRICK, 5);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  geo.computeBoundingSphere();
  return geo;
}
