/* field3d/shared/lying.ts (BOARD L-109): every man who falls has a place of his own, clear of the others and of who stands there later. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { Crowd, type Fallen } from '../src/field3d/crowd';
import { Ground } from '../src/field3d/ground';
import type { GroundManifest } from '../src/field3d/manifest';
import { block } from '../src/field3d/shared/elbowroom';
import { apart2, BODY, type Falls, Lying, ROOM } from '../src/field3d/shared/lying';
import { groundOf } from './relief';

const lots = (n: number) => (k: number): number => { const s = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
interface Down { x: number; z: number; ux: number; uz: number; half: number; wide: number }
const downOf = (x: number, z: number, yaw: number, dir: number): Down => { const ux = Math.sin(yaw), uz = -Math.cos(yaw), [half, wide] = dir ? BODY.man : BODY.horse; return { x: x + ux * dir * BODY.middle, z: z + uz * dir * BODY.middle, ux, uz, half, wide }; };
/** how many lie in another by more than a hand */
const inOthers = (list: readonly Down[]): number => {
  const cells = new Map<string, Down[]>(); for (const q of list) { const k = `${Math.floor(q.x / 4)},${Math.floor(q.z / 4)}`; let c = cells.get(k); if (!c) cells.set(k, (c = [])); c.push(q); }
  let n = 0;
  for (const p of list) { let hit = false; const i0 = Math.floor(p.x / 4), j0 = Math.floor(p.z / 4);
    for (let i = i0 - 1; i <= i0 + 1 && !hit; i++) for (let j = j0 - 1; j <= j0 + 1 && !hit; j++) for (const q of cells.get(`${i},${j}`) ?? []) if (q !== p && Math.sqrt(apart2(p.x, p.z, p.ux, p.uz, p.half, q.x, q.z, q.ux, q.uz, q.half)) < p.wide + q.wide - 0.1) { hit = true; break; }
    if (hit) n++; }
  return n;
};

describe('where the fallen lie', () => {
  it('the distance between two bodies is the least one', () => {
    for (let n = 0; n < 300; n++) {
      const l = lots(n), a = downOf(0, 0, l(1) * 6.3, 1), b = downOf(l(2) * 4 - 2, l(3) * 4 - 2, l(4) * 6.3, l(5) < 0.5 ? -1 : 0); let least = 9;
      for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) least = Math.min(least, Math.hypot(b.x + b.ux * b.half * j / 20 - a.x - a.ux * a.half * i / 20, b.z + b.uz * b.half * j / 20 - a.z - a.uz * a.half * i / 20));
      const d = Math.sqrt(apart2(a.x, a.z, a.ux, a.uz, a.half, b.x, b.z, b.ux, b.uz, b.half));
      expect(d).toBeLessThanOrEqual(least + 1e-9); expect(d).toBeGreaterThan(least - 0.06);
    }
  });
  it('eighty who fall at the edge of a column lie apart, near it, none under those who come later', () => {
    const L = new Lying(), out: Down[] = [], later = block(3, 6, 0.3, 2, 2);
    L.stands(block(-8, 10, 0, 8, 10), 0, 90000); L.stands(later, 5000, 9000);
    let far = 0;
    for (let n = 0; n < 80; n++) {
      const l = lots(n), f: Falls = { x: 0.8 + l(90) * 1.2, z: l(91) * 20, yaw: l(92) - 0.5, t: n * 25, dir: l(93) < 0.5 ? 1 : -1, outX: 1, outZ: 0, lot: l }, p = L.lay(f), q = downOf(p.x, p.z, p.yaw, f.dir);
      out.push(q); far = Math.max(far, Math.hypot(p.x - f.x, p.z - f.z)); expect(q.x).toBeGreaterThan(0);
      const dx = q.x - later.x, dz = q.z - later.z; expect(Math.abs(dx * later.c + dz * later.s) < later.hx && Math.abs(dz * later.c - dx * later.s) < later.hz).toBe(false);
    }
    expect(inOthers(out)).toBeLessThan(3); expect(far).toBeLessThan(ROOM.first + ROOM.step * ROOM.tries);
  });
  it('who falls first keeps his place, whoever falls after him', () => {
    const go = (many: number) => { const L = new Lying(); return Array.from({ length: many }, (_, n) => { const l = lots(n); return L.lay({ x: l(90), z: l(91) * 6, yaw: l(92), t: n, dir: 1, outX: 1, outZ: 0, lot: l }); }); };
    expect(go(60).slice(0, 30)).toEqual(go(30));
  });
  it('the shader has him walk out before he falls, and nobody else', () => {
    const vs = readFileSync(join(__dirname, '..', 'src', 'field3d', 'crowd.ts'), 'utf8').split('const FALLEN_VS')[1]!.split('/* ───────── one surface')[0]!;
    expect(vs).toContain('if (age < -outOf / ${ROOM.pace})'); expect(vs).toContain('outOfRanks(p, n, b, seed,'); expect(vs).toMatch(/if \(age < 0\.0\) stood \+=/);
    expect(String(ROOM.pace)).toContain('.');   // a number of the shader's own kind
  });
});

describe('Borodino', () => {
  it('of forty thousand hardly anyone lies in another, nobody under a gun or a team; as many fall as before, at the same seconds', { timeout: 120000 }, async () => {
    const ix = loadEra(era1812), b = ix.battles.get('borodino')!, m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === 'borodino')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, g, crowd, ix, 1);
    const men = crowd as unknown as { alive: number[]; fallen: Fallen[]; units: { kind: string }[]; manAt(row: number, n: number, out: Float64Array): boolean }, F = men.fallen, parts = army.units.flatMap((a) => a.parts) as ArmyUnit['parts'];
    expect(F.length).toBe(parts.reduce((n, p) => n + p.falls.length, 0)); expect(F.length).toBeGreaterThan(30000);
    const byRow = new Map<number, number[]>(); for (const f of F) (byRow.get(f.row) ?? byRow.set(f.row, []).get(f.row)!).push(f.t);
    for (const p of parts) expect((byRow.get(p.row) ?? []).sort((x, y) => x - y)).toEqual([...p.falls].sort((x, y) => x - y));
    const dirOf = (f: Fallen): number => (men.units[f.row]!.kind === 'horse' && !f.alone ? 0 : f.variant & 1 ? 1 : -1), D = F.map((f) => downOf(f.x, f.z, f.yaw, dirOf(f)));
    expect(inOthers(D) / F.length).toBeLessThan(0.02);
    /* those at foot who have walked, and how far: out of the ranks, not across the field */
    const walked = F.filter((f) => f.from && men.units[f.row]!.kind === 'foot'); expect(walked.length).toBeGreaterThan(F.length * 0.2); expect(walked.length).toBeLessThan(F.length * 0.8);
    /* the teams and the men by the guns at two hours of the day */
    const eye = new THREE.Vector3(0, 9000, 0), at = new Float64Array(2), cells = new Map<string, number[]>(); D.forEach((q, i) => { const k = `${Math.floor(q.x / 6)},${Math.floor(q.z / 6)}`; (cells.get(k) ?? cells.set(k, []).get(k)!).push(i); });
    for (const t of [50400, 62640]) {
      army.update(t, eye); let on = 0, all = 0;
      for (const p of parts) { if (p.kind !== 'team' && p.kind !== 'gun' && p.kind !== 'crew') continue; men.alive[p.row] = Math.round(crowd.pose(p.row).alive * p.men);
        for (let n = 0; n < men.alive[p.row]!; n++) { if (!men.manAt(p.row, n, at)) continue; all++; const i0 = Math.floor(at[0]! / 6), j0 = Math.floor(at[1]! / 6);
          let hit = false; for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const k of cells.get(`${i},${j}`) ?? []) { const q = D[k]!; if (F[k]!.t < t && apart2(at[0]!, at[1]!, 1, 0, 0, q.x, q.z, q.ux, q.uz, q.half) < (q.wide + 0.1) ** 2) hit = true; }
          if (hit) on++; } }
      expect(all).toBeGreaterThan(3000); expect(on / all).toBeLessThan(0.004);
    }
  });
});
