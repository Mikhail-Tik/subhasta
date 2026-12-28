/* The horse in the fight on the 1:1 fields (BOARD L-95): a squadron of the first line that stands before the enemy rides at him; two squadrons mix rider by rider, one gives way
   and the other goes after it, both fall in again; before foot a squadron wheels off short of the bayonets; never through a wood or a chain of skirmishers. A function of the second like the rest: nobody jumps, and
   nobody rides through his neighbour. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { type Bout, bouted, cellOf, MIX, rideOf } from '../src/field3d/drill';
import type { Ground } from '../src/field3d/ground';

const ix = loadEra(era1812);
type Part = ArmyUnit['parts'][number];
interface Ride { at: number; halt: number; to: number; yaw: number; bout: Bout }
interface Men { alive: number[]; uniforms: { uTime: { value: number } }; manAt(row: number, n: number, out: Float64Array): boolean }
const far = new THREE.Vector3(1e6, 0, 0), out = new Float64Array(2);
const field = (id: string): { army: Army; crowd: Crowd; men: Men; fights: Map<Part, Ride[]> } => {
  const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const army = new Army(b, ground, crowd, ix, 1);
  return { army, crowd, men: crowd as unknown as Men, fights: (army as unknown as { fights: Map<Part, Ride[]> }).fights };
};

describe('the horse in the fight', () => {
  it('the two sides of a mêlée share its pairs', () => {
    const one = new Map<string, number>();
    for (let n = 0; n < 125; n++) { const c = cellOf(n, 125, false, 41.3); one.set(`${c.x.toFixed(3)},${(c.z + MIX.gap).toFixed(3)}`, n); }
    let met = 0;
    for (let n = 0; n < 119; n++) { const c = cellOf(n, 119, true, 41.3); if (one.has(`${(-c.x).toFixed(3)},${(-(c.z + MIX.gap)).toFixed(3)}`.replace(/-0\.000/g, '0.000'))) met++; }
    expect(one.size).toBe(125); expect(met).toBeGreaterThan(110);
  });
  it('a ride starts and ends at a stand', () => {
    for (const gone of [12, 33, 110, 420]) { const r = rideOf(gone, 8, 130); let was = 0; expect(r.at(0).s).toBe(0); expect(r.at(r.t).s).toBeCloseTo(gone, 6);
      for (let t = 0; t <= r.t; t += 0.5) { const q = r.at(t); expect(q.s).toBeGreaterThanOrEqual(was); expect(q.s - was).toBeLessThan(4.01); was = q.s; } }
  });
  for (const [id, least] of [['borodino', 30], ['ostrovno', 15]] as const) it(id, { timeout: 120000 }, () => {
    const { army, crowd, men, fights } = field(id), all = [...fights].flatMap(([part, l]) => l.map((q) => ({ part, q })));
    const pairs = all.filter((e) => e.q.bout.clash > 0 && e.q.bout.turn > e.q.bout.clash).map((e) => ({ ...e, foe: all.find((o) => o !== e && o.q.bout.clash === e.q.bout.clash && Math.abs(o.q.halt - e.q.halt) < 1e-6)! }));
    expect(pairs.length).toBeGreaterThanOrEqual(least);
    /* the fights of one squadron follow one another */
    for (const l of fights.values()) for (let i = 1; i < l.length; i++) expect(l[i]!.at).toBeGreaterThan(l[i - 1]!.to);
    const see = (t: number): void => { army.update(t, far); men.uniforms.uTime.value = t; for (const p of fights.keys()) men.alive[p.row] = Math.round(crowd.pose(p.row).alive * p.men); };
    const riders = (part: Part): [number, number][] => { const n = men.alive[part.row]!; return Array.from({ length: n }, (_, i) => { men.manAt(part.row, i, out); return [out[0]!, out[1]!]; }); };
    const wrong: string[] = [];
    const watch = (part: Part, q: Ride): void => {
      let was: [number, number][] | null = null, count = -1, o: ReturnType<Crowd['pose']> | null = null;
      for (let t = Math.floor(q.at) - 1; t < q.to + 2; t++) {
        see(t); const n = men.alive[part.row]!, now = riders(part), pose = { ...crowd.pose(part.row) };
        if (was && n === count) { let v = 0; now.forEach((p, i) => { v = Math.max(v, Math.hypot(p[0] - was![i]![0], p[1] - was![i]![1])); }); if (v > 12) wrong.push(`${id} ${part.row} ${t - Math.round(q.halt)}: ${v.toFixed(1)} m in a second`); }
        if (o) { const turn = Math.abs(Math.atan2(Math.sin(pose.yaw - o.yaw), Math.cos(pose.yaw - o.yaw))); if (turn > 0.1) wrong.push(`${id} ${part.row} ${t - Math.round(q.halt)}: the front turned ${(turn * 57.3).toFixed(0)}°`); }
        was = now; count = n; o = pose;
      }
    };
    for (const { part, q, foe } of pairs.filter((_, i) => i % Math.ceil(pairs.length / 5) === 0)) {
      see(q.at - 3); const home = { ...crowd.pose(part.row) };
      watch(part, q); watch(foe.part, foe.q);
      /* in the thick of it nearly every rider has an adversary within a sabre's reach, and nobody stands on anybody */
      see(q.halt + 20); const a = riders(part), b = riders(foe.part), few = Math.min(a.length, b.length);
      expect(a.filter((p) => b.some((r) => Math.hypot(p[0] - r[0], p[1] - r[1]) < 2.1)).length).toBeGreaterThan(few * 0.85);
      const both = [...a, ...b]; let close = 0; both.forEach((p, i) => both.forEach((r, j) => { if (j > i && Math.hypot(p[0] - r[0], p[1] - r[1]) < 1.1) close++; }));
      expect(close).toBeLessThan(4);
      expect(crowd.pose(part.row).gait).toBe('melee'); expect(crowd.pose(foe.part.row).gait).toBe('melee');
      see(q.to + 1); const after = crowd.pose(part.row); expect(Math.hypot(after.x - home.x, after.z - home.z)).toBeLessThan(0.02); expect(after.bout).toBeUndefined();
    }
    for (const { part, q } of all.filter((e) => !(e.q.bout.clash > 0)).slice(0, 4)) { watch(part, q); }
    expect(wrong.slice(0, 12)).toEqual([]);
    /* the same second, the same field */
    const { part, q } = pairs[0]!; see(q.halt + 17); const once = riders(part); see(q.halt - 400); see(q.halt + 17); expect(riders(part)).toEqual(once);
  });
  it('one who has turned about rides home with his back to the enemy, and faces him again', () => {
    const q: Bout = { count: 120, clash: 40, turn: 40, face: 70 };
    for (let n = 0; n < 120; n += 7) for (const [t, back] of [[58, true], [90, false]] as const) expect(Math.cos(bouted(q, 3, n, false, (n * 0.618) % 1, 0, 0, t).turn), `${n} ${t}`).toBeCloseTo(back ? -1 : 1, 3);
  });
  it('rides neither through a wood nor through a chain of skirmishers, and wins by turns', { timeout: 120000 }, () => {
    const { army, crowd, men, fights } = field('borodino'), wide = 260, wooded = (x: number, z: number): number => (Math.abs(((x + z) % wide + wide) % wide - wide / 2) < 30 ? 1 : 0);
    const met = [...fights.values()].flat().filter((q) => q.bout.clash > 0), won = [...fights].filter(([p]) => army.units.some((a) => a.u.side === 'russia' && a.parts.includes(p))).flatMap(([, l]) => l).filter((q) => q.bout.clash > 0 && q.bout.turn > q.bout.clash).length;
    expect((2 * won) / met.length).toBeGreaterThan(0.3); expect((2 * won) / met.length).toBeLessThan(0.7);
    const chains = army.units.flatMap((a) => a.parts.filter((p) => p.kind === 'skirm')), hit: string[] = [];
    const all = [...fights].flatMap(([part, l]) => l.map((q) => ({ part, q })));
    for (const { part, q } of all.filter((_, i) => i % 9 === 0)) for (let t = q.at; t < q.to; t += 7) {
      army.update(t, far); men.uniforms.uTime.value = t; const P = { ...crowd.pose(part.row) };
      const near: [number, number][] = [];
      for (const c of chains) { const C = crowd.pose(c.row); if (Math.hypot(C.x - P.x, C.z - P.z) > 260 || !(C.alive > 0)) continue; const n = (men.alive[c.row] = Math.round(C.alive * c.men)); for (let i = 0; i < n; i++) { men.manAt(c.row, i, out); near.push([out[0]!, out[1]!]); } }
      if (!near.length) continue;
      const n = (men.alive[part.row] = Math.round(P.alive * part.men));
      for (let i = 0; i < n; i++) { men.manAt(part.row, i, out); if (near.some((p) => Math.hypot(p[0] - out[0]!, p[1] - out[1]!) < 0.8)) hit.push(`${part.row} ${Math.round(t - q.halt)}`); }
    }
    expect(hit).toEqual([]);
    const some = new Float32Array(1); army.woods({ wood: some, yard: some, at: (_, x, z) => wooded(x, z) });
    let through = 0, rides = 0;
    for (const [part, l] of fights) for (const q of l) { rides++; army.update(q.at - 1, far); const P = { ...crowd.pose(part.row) }; for (let t = q.at; t <= q.halt; t += 2) { army.update(t, far); const R = crowd.pose(part.row); if (wooded(R.x, R.z)) through++; } if (wooded(P.x, P.z)) through++; }
    expect(rides).toBeGreaterThan(0); expect(through).toBe(0);
  });
});
