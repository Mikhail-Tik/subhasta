/* Walkable faces above the survey. Built with the visible mesh, queried by the
   visitor's eye; the banks of the earthworks also by the men of the field. Keep the same diagonal as Mesh.quad on uneven banks. */
import type { Vector3 } from 'three';

interface Face { a: Vector3; b: Vector3; c: Vector3; inv: number; until: number; from: number }

/* Bucket by plan squares so a step near the bridge never scans the whole fort. */
const cell = (x: number) => Math.floor(x / 16);
const key = (i: number, j: number) => i * 65536 + j;

export class Footing {
  private readonly faces = new Map<number, Face[]>();
  /** L-124: the faces of the earthworks' banks: the men of the field stand on them too (shared/banquette.ts) */
  readonly banks: [Vector3, Vector3, Vector3, Vector3][] = [];

  bank(a: Vector3, b: Vector3, c: Vector3, d: Vector3): void { this.quad(a, b, c, d); this.banks.push([a, b, c, d]); }

  quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, until = Infinity, from = -Infinity): void {
    this.add(a, b, c, until, from);
    this.add(a, c, d, until, from);
  }

  private add(a: Vector3, b: Vector3, c: Vector3, until: number, from: number): void {
    const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z);
    if (Math.abs(area) <= 1e-8) return;
    const face = { a, b, c, inv: 1 / area, until, from };
    const right = cell(Math.max(a.x, b.x, c.x)), back = cell(Math.max(a.z, b.z, c.z));
    for (let i = cell(Math.min(a.x, b.x, c.x)); i <= right; i++) {
      for (let j = cell(Math.min(a.z, b.z, c.z)); j <= back; j++) {
        const k = key(i, j), list = this.faces.get(k);
        if (list) list.push(face);
        else this.faces.set(k, [face]);
      }
    }
  }

  height(x: number, z: number, ground: number, minute: number): number {
    const here = this.faces.get(key(cell(x), cell(z)));
    if (!here) return ground;
    let y = ground;
    for (const { a, b, c, inv, until, from } of here) {
      if (minute >= until || minute < from) continue;
      const dx = x - a.x, dz = z - a.z;
      const u = (dx * (c.z - a.z) - dz * (c.x - a.x)) * inv;
      const v = (dz * (b.x - a.x) - dx * (b.z - a.z)) * inv;
      if (u >= -1e-8 && v >= -1e-8 && u + v <= 1 + 1e-8) y = Math.max(y, a.y + u * (b.y - a.y) + v * (c.y - a.y));
    }
    return y;
  }
}
