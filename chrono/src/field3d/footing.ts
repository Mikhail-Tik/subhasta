/* Walkable faces above the survey. Built with the visible mesh, queried by the
   visitor's eye only. Keep the same diagonal as Mesh.quad on uneven banks. */
import type { Vector3 } from 'three';

interface Face { a: Vector3; b: Vector3; c: Vector3; inv: number; until: number }

export class Footing {
  private readonly faces: Face[] = [];

  quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, until = Infinity): void {
    this.add(a, b, c, until);
    this.add(a, c, d, until);
  }

  private add(a: Vector3, b: Vector3, c: Vector3, until: number): void {
    const area = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z);
    if (Math.abs(area) > 1e-8) this.faces.push({ a, b, c, inv: 1 / area, until });
  }

  height(x: number, z: number, ground: number, minute: number): number {
    let y = ground;
    for (const { a, b, c, inv, until } of this.faces) {
      if (minute >= until) continue;
      const dx = x - a.x, dz = z - a.z;
      const u = (dx * (c.z - a.z) - dz * (c.x - a.x)) * inv;
      const v = (dz * (b.x - a.x) - dx * (b.z - a.z)) * inv;
      if (u >= -1e-8 && v >= -1e-8 && u + v <= 1 + 1e-8) y = Math.max(y, a.y + u * (b.y - a.y) + v * (c.y - a.y));
    }
    return y;
  }
}
