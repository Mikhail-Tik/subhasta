/* field3d/room/looks.ts — which spaces' people are seen from a space (H-47): a ray from where one stands to the heads of those in the other spaces, past the fabric's solid parts. Used by
   tests/sees.test.ts, which checks (and with SEES=write writes) data/eras/timemachine/sees.generated.ts; the engine itself only reads that table. */
import { inside, volumesOf, type Volume } from './arrival';
import type { RoomScene, RoomSpace } from '../../types/sandbox';

type P = [number, number, number];
const free = (a: P, b: P, solid: Volume[]): boolean => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.ceil(d / 0.06));
  for (let i = 1; i < n; i++) { const k = i / n; if (d * (1 - k) < 0.35) break; const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k; for (const v of solid) if (inside(v, x, y, z, 0)) return false; }
  return true;
};
/** where one stands in a space: where the eye comes down, by the doors, and a few places of the open floor */
const stands = (s: RoomSpace): P[] => {
  const f = s.floor ?? 0, [x0, x1, z0, z1] = s.bounds, out: P[] = [[s.eye[0], s.eye[1] > f + 0.8 ? s.eye[1] : f + 1.65, s.eye[2]], ...s.doors.map((d): P => [d.at[0], f + 1.65, d.at[1]])];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = x0 + ((i + 0.5) / 4) * (x1 - x0), z = z0 + ((j + 0.5) / 4) * (z1 - z0); if (!(s.blocks ?? []).some(([a, b, c, d]) => x > a! && x < b! && z > c! && z < d!)) out.push([x, f + 1.65, z]); }
  return out;
};
/** the spaces whose people a room looks on, and how many of its places have a clear line to one of them within 40 m */
export function looksOn(scene: RoomScene, from: RoomSpace, reach = from.kind === 'interior' ? 40 : 25): Map<string, number> {
  const solid = volumesOf(scene), out = new Map<string, number>();
  for (const to of scene.spaces) {
    if (to.id === from.id || (from.kind !== 'interior' && to.kind !== 'interior')) continue;
    const those = (scene.people ?? []).filter((f) => f.space === to.id).map((f): P => [f.at[0], (f.depth !== undefined ? -f.depth : to.floor ?? 0) + (f.height ?? 1.68) * (f.pose === 'sit' ? 0.7 : 0.93), f.at[1]]);
    const n = stands(from).filter((a) => those.some((b) => Math.hypot(a[0] - b[0], a[2] - b[2]) < reach && free(a, b, solid))).length;
    if (n) out.set(to.id, n);
  }
  return out;
}

/** the table of a scene: every space with those it looks on from two of its places at the least */
export function seesOf(scene: RoomScene): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (scene.spaces.length > 1) for (const from of scene.spaces) { const l = [...looksOn(scene, from)].filter(([, n]) => n >= 2).map(([to]) => to).filter((to) => !from.sees?.includes(to)); if (l.length) out[from.id] = l; }
  return out;
}
