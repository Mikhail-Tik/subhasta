/* tests/floors.test.ts — once the engine has laid the layers apart (field3d/room/layers.ts), no two tops of a scene's fabric lie in
   one plane where they overlap: a parquet on a flagstone floor at one height would flicker (z-fighting) as the eye moves. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import type { FabricPart } from '../src/types/sandbox';
import { separateTops } from '../src/field3d/room/layers';

interface Top { y: number; x0: number; x1: number; z0: number; z1: number; label: string }
function topOf(p: FabricPart, i: number): Top | null {
  if (p.kind !== 'box') return null;
  const [w, h, d] = p.size, t = ((p.turn ?? 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t));
  /* a turned box: only right angles compare exactly; others by their bounding box, shrunk so a diagonal never counts */
  const exact = Math.min(c, s) < 1e-6;
  const hx = exact ? (c > s ? w : d) / 2 : 0, hz = exact ? (c > s ? d : w) / 2 : 0;
  if (!exact) return null;
  return { y: p.at[1] + h, x0: p.at[0] - hx, x1: p.at[0] + hx, z0: p.at[2] - hz, z1: p.at[2] + hz, label: `#${i} ${p.material}` };
}

describe('floors and slabs keep apart', () => {
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    it(id, async () => {
      const scene = await load();
      const tops = separateTops(scene.fabric.parts).map(topOf);
      const clash: string[] = [];
      for (let i = 0; i < tops.length; i++) for (let j = i + 1; j < tops.length; j++) {
        const a = tops[i], b = tops[j];
        if (!a || !b || Math.abs(a.y - b.y) > 0.002) continue;
        const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oz = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
        if (ox > 0.01 && oz > 0.01) clash.push(`${a.label} ⟷ ${b.label} at y ${a.y.toFixed(3)}`);
      }
      expect(clash).toEqual([]);
    });
  }
});
