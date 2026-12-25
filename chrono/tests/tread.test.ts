/* BOARD L-72: earth trodden bare lies on the turf as a worn place, not as a slab level with it; and who sits by a fire looks into it. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { poklonnaya1812 } from '../src/data/eras/timemachine/poklonnaya-1812';
import { treadsOf, type Tread } from '../src/field3d/room/land';
import { buildRoads } from '../src/field3d/room/streets';

const inside = (t: Tread, x: number, z: number): boolean => {
  for (let i = 0; i < t.pos.length; i += 9) {
    const [ax, , az, bx, , bz, cx, , cz] = t.pos.slice(i, i + 9) as [number, number, number, number, number, number, number, number, number];
    const d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az), u = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / d, v = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / d;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) return true;
  }
  return false;
};
const local = (t: Tread, x: number, z: number): [number, number] => { const a = ((t.part.turn ?? 0) * Math.PI) / 180, dx = x - t.part.at[0], dz = z - t.part.at[2]; return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)]; };

describe('trodden earth', () => {
  const treads = treadsOf(poklonnaya1812.fabric);
  it('covers the place the scene gives it, without a hole, and keeps near its outline', () => {
    expect(treads.length).toBe(6);
    for (const t of treads) {
      const [w, , d] = t.part.size, a = ((t.part.turn ?? 0) * Math.PI) / 180;
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const u = (i / 4) * 0.42 * w * 0.8, v = (j / 4) * 0.42 * d * 0.8; expect(inside(t, t.part.at[0] + u * Math.cos(a) + v * Math.sin(a), t.part.at[2] - u * Math.sin(a) + v * Math.cos(a)), `${t.part.at} ${i} ${j}`).toBe(true); }
      for (let i = 0; i < t.pos.length; i += 3) { const [u, v] = local(t, t.pos[i]!, t.pos[i + 2]!); expect(Math.abs(u)).toBeLessThan(w / 2 + 2.2); expect(Math.abs(v)).toBeLessThan(d / 2 + 2.2); }
    }
  });
  it('lies on the turf, looks up, and is worn at the edge only', () => {
    for (const t of treads) {
      expect(t.rim.length).toBe(t.pos.length / 3); expect(Math.min(...t.rim)).toBe(0); expect(Math.max(...t.rim)).toBeGreaterThan(1);
      for (let i = 1; i < t.pos.length; i += 3) { expect(t.pos[i]!).toBeGreaterThan(0.002); expect(t.pos[i]!).toBeLessThan(0.03); }
      for (let i = 0; i < t.pos.length; i += 9) { const p = t.pos, up = (p[i + 5]! - p[i + 2]!) * (p[i + 6]! - p[i]!) - (p[i + 3]! - p[i]!) * (p[i + 8]! - p[i + 2]!); expect(up).toBeGreaterThan(0); }
    }
  });
  it('is drawn with the roads, in their one draw, and alone where a scene has none', () => {
    const roads = buildRoads([], 0, treads, true)!; expect(roads.mesh).toBeInstanceOf(THREE.Mesh);
    expect(roads.mesh.geometry.getAttribute('position').count).toBe(treads.reduce((n, t) => n + t.rim.length, 0)); roads.dispose();
    expect(buildRoads([], 0, [], true)).toBeNull();
  });
  it('leaves no slab of earth level with the grass in any scene', async () => {
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load(); if (!s.fabric) continue;
      const laid = new Set(treadsOf(s.fabric).map((t) => t.part)), turf = s.fabric.parts.filter((p) => p.kind === 'box' && p.material === 'grass' && !p.turn && Math.min(p.size[0], p.size[2]) >= 8);
      for (const p of s.fabric.parts) if (p.kind === 'box' && p.material === 'earth' && p.size[1] <= 0.08 && Math.min(p.size[0], p.size[2]) >= 1.2 && !laid.has(p))
        expect(turf.some((t) => Math.abs(p.at[1] + p.size[1] - t.at[1] - t.size[1]) < 0.004 && Math.abs(p.at[0] - t.at[0]) < t.size[0] / 2 && Math.abs(p.at[2] - t.at[2]) < t.size[2] / 2), `${id} ${p.at}`).toBe(false);
    }
  }, 60000);
});

it('whoever sits by an open fire faces it', async () => {
  const back: string[] = [];
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    const s = await load(), fires = [...(s.clutter ?? []).filter((c) => c.kind === 'campfire').flatMap((c) => c.at.map((p) => [p[0], p[1]] as const)), ...(s.items ?? []).filter((t) => t.shape === 'tar-campfire').map((t) => [t.at[0], t.at[2]] as const)];
    for (const f of s.people ?? []) if (f.pose === 'sit' && !f.does?.some((d) => d.with)) for (const [x, z] of fires) {
      if (Math.hypot(x - f.at[0], z - f.at[1]) > 3) continue;
      const want = (Math.atan2(f.at[0] - x, f.at[1] - z) * 180) / Math.PI, off = Math.abs(((((f.turn ?? 0) - want) % 360) + 540) % 360 - 180);
      if (off > 95) back.push(`${id} ${f.id} ${off.toFixed(0)}`);
    }
  }
  expect(back).toEqual([]);
}, 60000);
