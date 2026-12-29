/* Who holds a village fights from its houses (BOARD L-118): Korff's jägers in the Petersburg suburb of Smolensk on 18 August 1812 kept «in Häusern und Gärten», stood «hinter
   Holzbeugen», and those who waited had the street (Martens, I, 1862, S. 98–99). Behind a corner, a fence or a stack of wood one fires; behind a wall the others wait. */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { RoadNet } from '../src/field3d/crossing';
import { hash11, slotOf } from '../src/field3d/drill';
import { Ground, readGrounds } from '../src/field3d/ground';
import { type Masonry, readPlan } from '../src/field3d/plan1812';
import { DUCK, HIDE, hidden, type House, nooksOf, POST_FROM, POST_KIND, postAt, type Posted, PostRows, POSTS, POSTS_GLSL, type Seeker } from '../src/field3d/shared/posts';
import { layOut, shelterOf, type Village, villagesOf } from '../src/field3d/village';
import { groundOf, planOf, relief } from './relief';

const K = POST_KIND, M = 3330;
let army: Army, crowd: Crowd, g: Ground, houses: House[], roads: { pts: { x: number; z: number }[] }[], rows: { row: number; kind: string; men: number; nook: Posted }[], laid: (Village & { laid: { lots: { x: number; z: number; garden?: boolean; stack?: boolean }[] } })[];
beforeAll(async () => {
  const ix = loadEra(era1812), m = readGrounds(GROUNDS['war-1812']).find((b) => b.battleId === 'smolensk')!, b = ix.battles.get('smolensk')!, { heights, marks } = await groundOf(m);
  g = new Ground(m, heights, marks); g.fitRiver();
  const plan = readPlan(relief(planOf(m.files.ground)), g, b.date.start)!, height = (x: number, z: number): number => g.heightAt(x, z);
  g.roads = RoadNet.of(g, plan.masonry!, plan.city?.march); roads = plan.roads;
  laid = layOut(villagesOf(plan), height, plan.roads, (x, z) => !!g.river && g.waterAt(x, z) > 0.05);
  houses = laid.flatMap((v) => v.laid.lots.map((q) => shelterOf(q, q.garden ?? v.houses <= 20)));
  crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  army = new Army(b, g, crowd, ix, 1, [], [], undefined, plan.masonry as Masonry, houses);
  army.update(M * 60, new THREE.Vector3(-150, 40, -1700));
  rows = army.units.find((a) => a.u.id === 'smol-ru-korf')!.parts.filter((p) => crowd.pose(p.row).post).map((p) => ({ row: p.row, kind: p.kind, men: p.men, nook: crowd.pose(p.row).post! }));
}, 60000);
/* every post of Korff's bodies, in the world */
const stood = (): { x: number; z: number; yaw: number; kind: number; row: number; n: number }[] => rows.flatMap(({ row, men, nook }) => Array.from({ length: men }, (_, n) => { const p = crowd.pose(row), q = postAt(nook, n), c = Math.cos(p.yaw), s = Math.sin(p.yaw); return { x: p.x + c * q.x - s * q.z, z: p.z + s * q.x + c * q.z, yaw: p.yaw + q.turn, kind: q.kind, row, n }; }));
/* whether a place is inside a wall of a house, `r` m about it */
const inWall = (x: number, z: number, r = 0): boolean => houses.some((h) => { const c = Math.cos(h.yaw), s = Math.sin(h.yaw), dx = x - h.x, dz = z - h.z, a = dx * c + dz * s, b = -dx * s + dz * c; return h.walls.some(([a0, a1, b0, b1]) => a > a0 - r && a < a1 + r && b > b0 - r && b < b1 + r); });
describe('Korff\'s rearguard in the suburb, 18 August, half past seven', () => {
  /* (L-123: Hügel's Württembergers now stand by the bridgehead, 250 m off, and the chain of one battalion is out against theirs, before the last houses) */
  it('two battalions and a company are at their posts, not in lines; the other company is out before the houses', () => {
    expect(rows.map((q) => q.kind).sort()).toEqual(['foot', 'foot', 'skirm']);
    const out = army.units.find((a) => a.u.id === 'smol-ru-korf')!.parts.filter((p) => p.kind === 'skirm' && !crowd.pose(p.row).post); expect(out.length).toBe(1); expect(crowd.pose(out[0]!.row).form).toBe('open');
    for (const { nook, kind, men } of rows) { expect(nook.fire + nook.wait + nook.open).toBe(men); if (kind === 'foot') { expect(nook.fire).toBeGreaterThan(men * 0.08); expect(nook.wait).toBeGreaterThan(men * 0.6); } else expect(nook.fire).toBeGreaterThan(10); }
  });
  it('nobody is inside a wall, and no two stand on one place', () => {
    const all = stood(); expect(all.length).toBeGreaterThan(900);
    expect(all.filter((q) => inWall(q.x, q.z)).length).toBe(0);
    let close = 0; for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) if (Math.abs(all[i]!.x - all[j]!.x) < 0.42 && Math.hypot(all[i]!.x - all[j]!.x, all[i]!.z - all[j]!.z) < 0.42) close++;
    expect(close).toBe(0);
  });
  it('nobody who fires has a wall or a comrade before his barrel, of his battalion or of another', () => {
    const all = stood(), fires = all.filter((q) => q.kind !== K.wait); expect(fires.length).toBeGreaterThan(200);
    for (const q of fires) {
      const s = Math.sin(q.yaw), c = Math.cos(q.yaw);
      for (let d = 1; d <= 24; d += 0.5) expect(inWall(q.x + s * d, q.z - c * d)).toBe(false);
      const by = all.filter((e) => e !== q && (() => { const dx = e.x - q.x, dz = e.z - q.z, on = dx * s - dz * c; return on > 0.3 && on < 20 && Math.abs(dx * c + dz * s) < 0.35; })());
      expect(by.length).toBe(0);
    }
  });
  /* (to within a cell of the grid the posts are looked for on, 0.4 m) */
  it('they fire from behind something: a wall at the shoulder or a fence before them', () => {
    const at = stood().filter((q) => q.kind === K.left || q.kind === K.right); expect(at.length).toBeGreaterThan(20);
    for (const q of at) { const e = q.kind === K.left ? -HIDE.side : HIDE.side, s = Math.sin(q.yaw), c = Math.cos(q.yaw), x = q.x + c * e - s * HIDE.back, z = q.z + s * e + c * HIDE.back; expect(inWall(x, z)).toBe(false); expect([1, 1.5, 2, 2.6, 3.2].some((d) => inWall(x + s * d, z - c * d, 0.4))).toBe(true); }
  });
  it('a company keeps its ranks in the street, the others stand as it happens', () => {
    const p = rows[0]!, q = Array.from({ length: p.men }, (_, n) => postAt(p.nook, n)).filter((e) => e.kind === K.wait), next = q.map((a) => Math.min(...q.filter((e) => e !== a).map((e) => Math.hypot(e.x - a.x, e.z - a.z))));
    const formed = next.filter((d) => d < 0.72).length; expect(formed).toBeGreaterThan(80); expect(formed).toBeLessThan(180);
    const loose = next.filter((d) => d >= 0.72), mean = loose.reduce((s, d) => s + d, 0) / loose.length; expect(Math.sqrt(loose.reduce((s, d) => s + (d - mean) ** 2, 0) / loose.length)).toBeGreaterThan(0.08);
  });
  it('the officers and the sergeants are among them, and the figures\' reckoning is the same as the shader\'s place', () => {
    const p = rows[0]!; for (let k = 0; k < 18; k++) { const e = crowd.atPost(p.row, false, -k - 1, 0.5)!; expect(e.kind).toBe(K.wait); expect(Math.abs(e.x)).toBeLessThan(90); }
  });
  it('one who fires at a corner goes back behind it to load, and out again', () => {
    const p = rows[0]!, n = Array.from({ length: p.men }, (_, k) => k).find((k) => { const q = postAt(p.nook, k); return q.kind === K.left; })!, own = postAt(p.nook, n), far: number[] = [];
    for (let t = 0; t < 120; t += 0.5) { const q = crowd.atPost(p.row, false, n, 0.37, 5000 + t)!; far.push(Math.hypot(q.x - own.x, q.z - own.z)); }
    expect(Math.min(...far)).toBeLessThan(0.01); expect(Math.max(...far)).toBeCloseTo(Math.hypot(HIDE.side, HIDE.back), 2);
    for (let i = 1; i < far.length; i++) expect(Math.abs(far[i]! - far[i - 1]!)).toBeLessThan(0.6);
  });
});

describe('the posts themselves', () => {
  const line = (x: number, z: number, reach = Infinity): Seeker => ({ x, z, yaw: 2.65, men: 417, extras: 18, party: 0, seed: 0.37, reach, slot: (n) => slotOf('line', n, hash11(n * 0.77), 417, { files: 139, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 47, men: 417, crewPerGun: 8 }) });
  it('are the same however often one asks, and there are none in the open field', () => {
    const [a] = nooksOf([line(-110, -1693)], houses), [b] = nooksOf([line(-110, -1693)], houses);
    expect(a).not.toBeNull(); expect(a!.row).toEqual(b!.row); expect(nooksOf([line(6000, 6000)], houses)).toEqual([null]); expect(nooksOf([line(-110, -1693)], [])).toEqual([null]);
  });
  it('the shader hides him as the reckoning does', () => {
    const smoothstep = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const body = /float hiddenAt\(float c, float P\) \{ return (.*?); \}/.exec(POSTS_GLSL)![1]!, f = new Function('smoothstep', 'c', 'P', `return ${body};`) as (s: typeof smoothstep, c: number, P: number) => number;
    for (let P = 38; P <= 52; P += 7) for (let c = 0; c < P; c += 0.25) expect(f(smoothstep, c, P)).toBeCloseTo(hidden(c, P), 5);
    expect(DUCK.in).toBeGreaterThan(DUCK.from); expect(POSTS_GLSL).toContain(`${POST_FROM + 1}`);
  });
  it('a body keeps its row while it is asked for', () => {
    const r = new PostRows(), [a] = nooksOf([line(-110, -1693)], houses), b = { ...a! };
    r.frame(); const k = r.rowOf(a!); expect(r.rowOf(b)).toBe(k + 1); expect(r.rowOf(a!)).toBe(k);
    expect(r.data[(k - 1) * POSTS * 4]).toBe(a!.row[0]); r.dispose();
  });
});

describe('the yards of the suburbs', () => {
  it('have gardens and stacks of wood, and no fence stands on a road or in the river', () => {
    const lots = laid.flatMap((v) => v.laid.lots); expect(lots.filter((q) => q.garden).length).toBeGreaterThan(80); expect(lots.filter((q) => q.stack).length).toBeGreaterThan(60);
    let on = 0;
    for (const h of houses) for (const [a0, b0, a1, b1] of h.rails) for (let k = 0; k <= 4; k++) {
      const a = a0 + ((a1 - a0) * k) / 4, b = b0 + ((b1 - b0) * k) / 4, c = Math.cos(h.yaw), s = Math.sin(h.yaw), x = h.x + a * c - b * s, z = h.z + a * s + b * c;
      for (const r of roads) for (let i = 1; i < r.pts.length; i++) { const p = r.pts[i - 1]!, q = r.pts[i]!, dx = q.x - p.x, dz = q.z - p.z, t = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - p.x - dx * t, z - p.z - dz * t) < 1.5) on++; }
    }
    expect(on).toBe(0);
  });
});
