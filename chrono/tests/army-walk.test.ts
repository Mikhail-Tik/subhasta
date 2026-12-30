/* The troops on the ground of every battle (field3d/army.ts): nobody is carried over the ground. A battalion's step is counted
   along its own way, a change of front or of formation is walked, a battery turns about gun by gun. The men are followed second
   by second round every moment a unit starts, stops, forms up or turns, and now and then between. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { Crowd, type UnitPose } from '../src/field3d/crowd';
import type { Ground } from '../src/field3d/ground';

const ix = loadEra(era1812);
/* metres a second: a man runs, a horse charges at 8, a gun is brought round by its team */
const FASTEST = { foot: 4, skirm: 6, crew: 4, horse: 12, gun: 5, team: 6 } as const;
/* the men who are followed, by their place in the unit */
const SHARE = [0, 0.2, 0.4];
interface Inside {
  plans: Map<string, { recs: { m: number }[]; legs: { times: number[]; move0: number; go1: number }[] }>;
  track(a: ArmyUnit): { ways: { depart: number; arrive: number }[][] };
}
interface Seen extends Pick<UnitPose, 'x' | 'z' | 'yaw' | 'odometer' | 'form' | 'formTo' | 'over'> { at: number; men: number; xz: Float64Array[] }
interface Men { alive: number[]; uniforms: { uTime: { value: number } }; manAt(row: number, n: number, out: Float64Array): boolean }

describe('the troops on the march', () => {
  for (const [id, b] of ix.battles) {
    if (!b.units.length) continue;
    it(id, { timeout: 60000 }, () => {
      const k = 6371008.8 * Math.PI / 180;
      const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
      const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
      crowd.add({ id: 'scale', name: 'scale', kind: 'foot', men: 500, files: 167, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 36, headgear: 'kiver', palette: 0, stride: 0.7 });
      const army = new Army(b, ground, crowd, ix, 1), inside = army as unknown as Inside, men = crowd as unknown as Men;
      /* the moments to look at: a second before and after each change, and one second in 97 of the rest of the day */
      const seconds = new Set<number>();
      const near = (t: number): void => { if (Number.isFinite(t)) for (let d = -1; d <= 1; d++) seconds.add(Math.floor(t) + d); };
      let first = Infinity, last = -Infinity;
      for (const a of army.units) {
        const plan = inside.plans.get(a.u.id)!, { ways } = inside.track(a);
        for (const r of plan.recs) { first = Math.min(first, r.m * 60); last = Math.max(last, r.m * 60); near(r.m * 60); near(r.m * 60 + 150); }
        plan.legs.forEach((l, i) => {
          let t = plan.recs[i]!.m * 60;
          for (const len of l.times) { near(t); near(t + len / 2); t += len; }
          for (const w of ways[i]!) { near(l.move0 + w.depart); near(l.go1 + w.arrive); }
        });
      }
      for (let t = Math.ceil(first); t < last + 400; t += 97) { seconds.add(t); seconds.add(t + 1); }
      const eye = new THREE.Vector3(1e6, 0, 0), wrong: string[] = [];
      /* what the second before was like, by the unit's row: two sheets, turned over from second to second, so that nothing is thrown away on the way */
      const sheet = (): Seen[] => army.units.flatMap((a) => a.parts).reduce<Seen[]>((out, p) => { out[p.row] = { at: -Infinity, men: 0, x: 0, z: 0, yaw: 0, odometer: 0, form: 'line', formTo: undefined, over: undefined, xz: [0, 1, 2].map(() => new Float64Array(2)) }; return out; }, []);
      let now = sheet(), was = sheet();
      for (const t of [...seconds].filter((q) => q >= first).sort((x, y) => x - y)) {
        army.update(t, eye); men.uniforms.uTime.value = t;
        for (const a of army.units) for (const p of a.parts) {
          const pose = crowd.pose(p.row), count = Math.round(pose.alive * p.men);
          if (!count) continue;
          men.alive[p.row] = count;
          const seen = now[p.row]!, at = seen.xz, o = was[p.row]!;
          for (let j = 0; j < 3; j++) men.manAt(p.row, Math.floor(p.men * SHARE[j]!), at[j]!);
          seen.at = t; seen.men = count; seen.x = pose.x; seen.z = pose.z; seen.yaw = pose.yaw; seen.odometer = pose.odometer; seen.form = pose.form; seen.formTo = pose.formTo; seen.over = pose.over;
          if (t - o.at > 1.5 || o.men !== count) continue;
          const say = (what: string): void => { wrong.push(`${a.u.id} ${p.kind} at ${new Date(t * 1000).toISOString().slice(11, 19)}, ${o.form} → ${pose.form}: ${what}`); };
          let v = 0; for (let j = 0; j < 3; j++) v = Math.max(v, Math.hypot(at[j]![0]! - o.xz[j]![0]!, at[j]![1]! - o.xz[j]![1]!));
          if (v > FASTEST[p.kind]) say(`a man goes ${v.toFixed(1)} m in a second`);
          /* a chain of skirmishers goes over to another distance man by man, each by his own steps (L-128): they are followed above */
          if (o.formTo || pose.formTo || o.form !== pose.form || o.over || pose.over) continue;
          /* back from the bayonet the way is counted down again, and the shader steps each man, turned about, by it (L-78) */
          /* … and who gives ground with his face to the enemy steps backwards (L-88): that way his place goes too */
          const gives = pose.gait !== 'back' && pose.odometer < o.odometer;
          if (gives && (pose.x - o.x) * Math.sin(pose.yaw) - (pose.z - o.z) * Math.cos(pose.yaw) > 0) say('steps backwards and goes on');
          const down = pose.gait === 'back' || gives ? -1 : 1, slip = Math.abs(Math.hypot(pose.x - o.x, pose.z - o.z) - down * (pose.odometer - o.odometer));
          if (slip > 0.02) say(`the ground slips ${slip.toFixed(2)} m under the step`);
          const turn = Math.abs(Math.atan2(Math.sin(pose.yaw - o.yaw), Math.cos(pose.yaw - o.yaw)));
          if (turn > 0.1) say(`turned ${(turn * 57.3).toFixed(0)}° at once`);
        }
        [was, now] = [now, was];
      }
      expect(wrong.slice(0, 12)).toEqual([]);
    });
  }
});
