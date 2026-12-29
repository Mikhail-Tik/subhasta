/* Who waits sits (BOARD L-116, shared/sitting.ts): in a battalion that has waited long in a wood men sit down one after another and all are up before it goes; nobody
   sits in the open, before the enemy, on the way or at the drill; the page and the figures' shader reckon the same. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { GROUNDS } from '../src/data/eras';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES } from '../src/field3d/army';
import { Cover } from '../src/field3d/cover';
import { Crowd, seedOf } from '../src/field3d/crowd';
import { hash11 } from '../src/field3d/drill';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { SIT, SIT_GLSL, sitsAt } from '../src/field3d/shared/sitting';
import { groundOf, planOf, relief } from './relief';

const seeds = Array.from({ length: 500 }, (_, n) => seedOf(77, n));
const share = (time: number, since: number, till: number): number => seeds.filter((s) => sitsAt(time, since, till, s) > 0.5).length / seeds.length;

describe('a battalion that waits', () => {
  it('sits down man by man, some stay on their feet, and all are up before it goes', () => {
    const T = 36000;
    expect(share(T, 30, 3000)).toBe(0);
    let last = -1; for (const since of [120, 240, 360, 480]) { const q = share(T + since, since, 3000); expect(q).toBeGreaterThan(last); last = q; }
    const all = share(T + 900, 900, 3000); expect(all).toBeGreaterThan(0.4); expect(all).toBeLessThan(0.65);
    expect(share(T, 3000, 0)).toBe(0); expect(share(T, 3000, SIT.late + SIT.up + 0.1)).toBeCloseTo(share(T, 3000, 3000), 6);
    /* each keeps his own minutes: an hour on, others sit */
    const a = seeds.map((s) => sitsAt(T, 3000, 3000, s) > 0.5), b = seeds.map((s) => sitsAt(T + 1900, 3000, 3000, s) > 0.5); expect(a.filter((v, i) => v !== b[i]).length).toBeGreaterThan(60);
  });
  it('nobody drops or leaps up: it takes a second or two', () => {
    for (const s of seeds.slice(0, 80)) { let was = sitsAt(36000, 0, 1500, s); for (let t = 0.1; t < 1500; t += 0.1) { const q = sitsAt(36000 + t, t, 1500 - t, s); if (Math.abs(q - was) > 0.13) throw new Error(`${s} at ${t}: ${was} → ${q}`); was = q; } expect(was).toBeLessThan(0.05); }
  });
  it('is the same in the shader', () => {
    const js = SIT_GLSL.replace(/float sitsAt\([^)]*\)/, 'function sitsAt(time, since, till, seed)').replace(/float P = /, 'let P = ');
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const f = new Function('hash11', 'fract', 'smoothstep', `${js}; return sitsAt;`)(hash11, (v: number) => v - Math.floor(v), (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); }) as typeof sitsAt;
    for (let i = 0; i < 300; i++) { const s = seeds[i]!; expect(f(40000 + i * 7, i * 5, 900 - i * 3, s)).toBeCloseTo(sitsAt(40000 + i * 7, i * 5, 900 - i * 3, s), 6); }
  });
  it('says on the page whose word it is', () => { expect(ARMY_NOTES.some((q) => q.includes('сидели') && q.includes('Лоссберг') && q.includes('реконструкция'))).toBe(true); });
});

describe('Borodino', () => {
  it('those who wait in the wood sit; before the enemy, in the open and on the way nobody does', { timeout: 60000 }, async () => {
    const ix = loadEra(era1812), m = readGrounds(GROUNDS['war-1812']).find((q) => q.battleId === 'borodino')!, b = ix.battles.get('borodino')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks), plan = readPlan(relief(planOf(m.files.ground)), g, b.date.start)!;
    const cover = new Cover(g, { villages: plan.villages.map((v) => ({ x: v.x, z: v.z, r: 200 })), works: [] }, plan), crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, g, crowd, ix, 1, [], [], cover), eye = new THREE.Vector3(1e6, 0, 0);
    army.woods(cover);
    let sits = 0; const till = new Map<number, number>();
    /* minute by minute round the hours when the enemy comes up to those who sit */
    for (const from of [8.5, 10.5, 16]) for (let sec = from * 3600; sec < (from + 0.6) * 3600; sec += 60) {
      if (sec === from * 3600) till.clear();
      army.update(sec, eye);
      for (const a of army.units) for (const p of a.parts) {
        const q = crowd.pose(p.row);
        if (!q.sits || !(q.alive > 0)) { const t = till.get(p.row); if (t !== undefined) { expect(t, `${a.u.id} ${p.row} ${sec}`).toBeLessThan(75); till.delete(p.row); } continue; }
        sits++; till.set(p.row, q.sits.till);
        expect(q.gait).toBe('order'); expect(q.formTo).toBeUndefined(); expect(q.gate).toBeUndefined(); expect(Math.min(...q.wood!)).toBeGreaterThan(0.5); expect(q.sits.since).toBeGreaterThan(0); expect(q.sits.till).toBeGreaterThan(0);
      }
    }
    expect(sits).toBeGreaterThan(500);
  });
});
