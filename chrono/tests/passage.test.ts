/* The passage of lines on the 1:1 fields (BOARD L-87): who stands opens for his own side coming through and closes up behind them. The way through is
   reckoned in shared/passage.ts, the men's steps in drill.ts gateOf() (and the same in the figures' shader). */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { Crowd, type Formation } from '../src/field3d/crowd';
import { aside, extentOf, GATE, gateOf, packGate, slotOf, unpackGate, type Gate, type Lines } from '../src/field3d/drill';
import { Ground } from '../src/field3d/ground';
import { menNear } from '../src/field3d/hit';
import type { GroundManifest } from '../src/field3d/manifest';
import { both, cutOf, openFor, type Goer, type Standing } from '../src/field3d/shared/passage';
import { groundOf } from './relief';

const foot: Lines = { ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 36, files: 150, crewPerGun: 8, men: 450 }, horse: Lines = { ranks: 2, fileSpacing: 1, rankSpacing: 3.2, columnFiles: 12, files: 60, crewPerGun: 8, men: 120 };
const body = (form: Formation, men: number, l: Lines, o: Partial<Standing> = {}): Standing => ({ x: 0, z: 0, yaw: 0, box: extentOf(form, men, l), behind: 4, horse: l === horse, dense: form === 'column', from: 0, to: 1000, ...o });
/* a column of route, 7 m wide, that comes from the front and goes straight through at a metre a second, `x` m to the right of the middle */
const comer = (x: number, half = 3.6): Goer => ({ path: Array.from({ length: 21 }, (_, i) => ({ x, z: -100 + i * 10, t: 100 + i * 10 })), half, lag: 40, long: 40, stays: 0 });

describe('a way through', () => {
  it('is where the way goes, from when the head comes to when the tail has gone', () => {
    const cut = cutOf(comer(20), body('line', 450, foot))!;
    expect(cut.off).toBeCloseTo(20, 1); expect(cut.lean).toBeCloseTo(0, 5);
    expect(cut.from).toBeGreaterThan(190); expect(cut.from).toBeLessThan(201); expect(cut.to).toBeGreaterThan(238); expect(cut.to).toBeLessThan(250);
    expect(cutOf(comer(90), body('line', 450, foot))).toBeNull();
  });
  it('two side by side are one wide way, two far apart a pair of them, two that cross none', () => {
    const b = body('line', 450, foot), q = (x: number) => cutOf(comer(x), b)!;
    const near = both(q(0), q(6))!, wide = both(q(-25), q(25))!;
    expect(near.every).toBe(0); expect(near.half).toBeCloseTo(3 + q(0).half, 1); expect(near.off).toBeCloseTo(3, 1);
    expect(wide.every).toBe(50); expect(wide.half).toBeCloseTo(q(0).half, 1);
    expect(both(q(0), { ...q(0), lean: 1 })).toBeNull();
  });
  it('no one opens on to ground where another stands', () => {
    const b = body('line', 450, foot), cut = cutOf(comer(0), b)!;
    expect(openFor(cut, b, () => true)!.gate.mode).toBe('fold');
    expect(openFor(cut, b, () => false)).toBeNull();
  });
});

describe('the men of a body that opens', () => {
  const cases: [string, Formation, number, Lines, number, number][] = [['a line', 'line', 450, foot, 15, 3.6], ['a line, at its flank', 'line', 450, foot, 44, 3.6], ['a column', 'column', 400, foot, 3, 3.6], ['a squadron', 'line', 120, horse, 0, 3.6]];
  for (const [name, form, men, l, x, half] of cases) it(`${name}: nobody is left in the way, nobody runs, all come back`, () => {
    const h = l === horse, b = body(form, men, l), cut = cutOf(comer(x, half), b)!, way = openFor(cut, b, () => true)!, pace = h ? GATE.horse : GATE.foot, need = GATE.late + way.far / pace + 1;
    const at = (m: number, t: number, closing = false): { x: number; z: number } => { const p = slotOf(form, m, (m * 0.377) % 1, men, l), q: Gate = { ...way.gate, t, closing }, w = aside(q, form, men, l, p.x, p.z, (m * 0.377) % 1, h); return { x: p.x + w.x, z: p.z + w.z }; };
    let went = 0;
    for (let m = 0; m < men; m++) {
      const home = slotOf(form, m, (m * 0.377) % 1, men, l), open = at(m, need), c = Math.cos(cut.lean), s = Math.sin(cut.lean);
      if (Math.hypot(open.x - home.x, open.z - home.z) > 0.01) went++;
      if (way.gate.mode !== 'fold' || Math.abs(open.x - home.x) < 0.01) expect(Math.abs(open.x * c - open.z * s - cut.off), `${name} ${m}`).toBeGreaterThan(half);
      expect(at(m, 0)).toEqual({ x: home.x, z: home.z });
      for (let t = 0; t < need; t += 1.5) { const p = at(m, t), q = at(m, t + 1); expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(pace + 1e-6); }
      expect(at(m, 3)).toEqual(at(m, 3, true));
    }
    /* only as many as stand in the way, and those beside them who make room */
    expect(went).toBeGreaterThan(8); if (way.gate.mode === 'fold') expect(went).toBeLessThan(men * 0.3);
  });
  it('the shader reads the same way as the reckoning', () => {
    for (const mode of ['fold', 'part', 'wheel'] as const) for (const split of [-1, -0.5, 0, 0.25, 1]) for (const every of [0, 18, 50.25]) expect(unpackGate(Math.fround(packGate({ mode, split, every })))).toEqual({ mode, split, every });
    expect(gateOf({ off: 0, half: 3, lean: 0, split: 0, mode: 'fold', every: 18, t: 99, closing: false }, 'line', 450, foot, 18.5, 0, 0.5, false)).not.toBeNull();
    expect(gateOf({ off: 0, half: 3, lean: 0, split: 0, mode: 'fold', every: 18, t: 99, closing: false }, 'line', 450, foot, 9, 0, 0.5, false)).toBeNull();
  });
});

describe('Borodino', () => {
  it('those who stand let their own side through', { timeout: 120000 }, async () => {
    const ix = loadEra(era1812), b = ix.battles.get('borodino')!, m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === 'borodino')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, g, crowd, ix, 1);
    type Part = ArmyUnit['parts'][number];
    const gates = (army as unknown as { gates: Map<number, { open: number; shut: number; gate: Gate }[]> }).gates, men = crowd as unknown as { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean }, eye = new THREE.Vector3(1e6, 0, 0), out = new Float64Array(2);
    const parts = army.units.flatMap((a) => a.parts.map((part: Part) => ({ a, part }))), moving = new Set(['march', 'quick', 'charge']);
    const go = (t: number): void => { army.update(t, eye); for (const { part } of parts) men.alive[part.row] = Math.round(crowd.pose(part.row).alive * part.men); };
    const stand = (row: number): Float64Array => { const P = new Float64Array(men.alive[row]! * 2); for (let n = 0; n < men.alive[row]!; n++) { men.manAt(row, n, out); P.set(out, n * 2); } return P; };
    let shut = 0, open = 0, seen = 0, far = 0;
    for (const { a, part } of parts) for (const [i, q] of (gates.get(part.row) ?? []).entries()) {
      const next = gates.get(part.row)![i + 1];
      expect(q.shut).toBeGreaterThan(q.open); if (next) expect(next.open).toBeGreaterThanOrEqual(q.shut);
      if (seen++ % 4) continue;
      const list = gates.get(part.row)!;
      for (const f of [0.35, 0.5, 0.65]) {
        const t = q.open + (q.shut - q.open) * f;
        go(t);
        /* a company out in skirmish order needs no way: one goes through between its men */
        if (crowd.pose(part.row).gait === 'skirmish') continue;
        expect(crowd.pose(part.row).gate, `${a.u.id} ${part.row}`).toBeTruthy();
        const S = stand(part.row), at = { ...crowd.pose(part.row) }, comers: number[] = [];
        for (const o of parts) { const p = crowd.pose(o.part.row); if (o.a.u.side !== a.u.side || o.part.row === part.row || o.part.bat === part || !moving.has(p.gait) || p.formTo || Math.hypot(p.x - at.x, p.z - at.z) > 220) continue; for (let n = 0; n < men.alive[o.part.row]!; n++) if (men.manAt(o.part.row, n, out)) comers.push(out[0]!, out[1]!); }
        gates.delete(part.row); go(t); expect(crowd.pose(part.row).gate).toBeUndefined(); const C = stand(part.row); gates.set(part.row, list);
        /* the body itself stands where it stood */
        expect(crowd.pose(part.row).x).toBe(at.x); expect(crowd.pose(part.row).z).toBe(at.z);
        const within = (P: Float64Array): number => { let n = 0; for (let k = 0; k < comers.length; k += 2) for (let j = 0; j < P.length; j += 2) if (Math.abs(P[j]! - comers[k]!) < 0.4 && Math.hypot(P[j]! - comers[k]!, P[j + 1]! - comers[k + 1]!) < 0.4) { n++; break; } return n; };
        shut += within(C); open += within(S);
        /* the ball and the touch find the man where he is drawn */
        if (f === 0.5 && far < 12 && !at.leave) { go(t); far++; for (const w of menNear(army, crowd, () => 0, at, 5).filter((w) => w.row === part.row)) { men.manAt(part.row, w.man, out); expect(Math.hypot(w.x - out[0]!, w.z - out[1]!)).toBeLessThan(1.6); } }
      }
    }
    expect(seen).toBeGreaterThan(200);
    expect(shut).toBeGreaterThan(400);
    /* over the whole day, second by second, one is left of ten (audit/2026-12-28/l87-passage.md); at the middle of the ways one of five */
    expect(open).toBeLessThan(shut * 0.22);
    /* the same second is the same frame, whatever was looked at before */
    const [row, l] = [...gates][0]!, t = l[0]!.open + 6; go(t); const A = stand(row); go(t + 5000); go(t); expect(stand(row)).toEqual(A);
  });
});
