/* Hand to hand on the 1:1 fields (BOARD L-78): a battalion of an attack's first line runs at the line before it, the two stand point to point
   for a minute, and it goes back to its place in a crowd. It is a function of the second like the rest; nobody is carried over the ground. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { BACK_FOR, CLASH, Crowd } from '../src/field3d/crowd';
import type { Ground } from '../src/field3d/ground';

const ix = loadEra(era1812);
type Part = ArmyUnit['parts'][number];
interface Strike { at: number; out: number; gone: number; x: number; z: number; yaw: number; foe: Part; mine: boolean }
interface Men { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean }
const far = new THREE.Vector3(1e6, 0, 0);

describe('hand to hand', () => {
  for (const [id, least] of [['smolensk', 5], ['borodino', 3]] as const) it(id, { timeout: 60000 }, () => {
    const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
    const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const army = new Army(b, ground, crowd, ix, 1), men = crowd as unknown as Men, strikes = (army as unknown as { strikes: Map<Part, Strike[]> }).strikes, out = new Float64Array(2);
    const all = [...strikes].flatMap(([part, l]) => l.filter((q) => q.mine).map((q) => ({ part, q })));
    expect(all.length).toBeGreaterThanOrEqual(least);
    for (const { part, q } of all.slice(0, 6)) {
      const met = q.at + q.out, end = met + CLASH + BACK_FOR;
      const at = (t: number): { me: ReturnType<Crowd['pose']>; foe: ReturnType<Crowd['pose']> } => { army.update(t, far); return { me: { ...crowd.pose(part.row) }, foe: { ...crowd.pose(q.foe.row) } }; };
      const home = at(q.at - 5).me, run = at(q.at + q.out / 2).me, there = at(met + 20), back = at(met + CLASH + BACK_FOR / 2).me, after = at(end + 8).me;
      expect([run.gait, there.me.gait, there.foe.gait, back.gait]).toEqual(['charge', 'melee', 'melee', 'back']);
      expect(run.scatter).toBeGreaterThan(0.2); expect(back.scatter).toBeGreaterThan(0.4);
      /* point to point: two metres and a little between the front ranks, face to face */
      expect(Math.hypot(there.me.x - there.foe.x, there.me.z - there.foe.z)).toBeCloseTo(2.3, 1);
      expect(Math.cos(there.me.yaw - there.foe.yaw)).toBeLessThan(-0.999);
      expect(Math.hypot(after.x - home.x, after.z - home.z)).toBeLessThan(0.01);
      expect(after.alive).toBeLessThanOrEqual(home.alive);
      /* one second in three of the whole of it, a man in eleven */
      for (let t = Math.floor(q.at) - 2; t < end + 8; t += 3) {
        const step: ([number, number] | null)[][] = [], gait: string[] = []; let n = 0, same = true;
        for (const d of [0, 1]) { army.update(t + d, far); if (d && men.alive[part.row] !== n) same = false; n = men.alive[part.row]!; gait.push(crowd.pose(part.row).gait); step.push(Array.from({ length: Math.floor(n / 11) }, (_, i) => (men.manAt(part.row, i * 11, out) ? [out[0]!, out[1]!] : null))); }
        if (same) step[0]!.forEach((p, i) => { const r = step[1]![i]; if (p && r) expect(Math.hypot(p[0] - r[0], p[1] - r[1]), `${id} ${part.row} ${t} ${gait}`).toBeLessThan(4.6); });
      }
    }
  });
});
