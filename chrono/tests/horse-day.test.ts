/* The day of the horse at Borodino (BOARD L-132), on the field as the page builds it: the corps ride at the hours of the eyewitness; a battalion they come at forms square before they are there, stands in it
   while they part to its right and left and go home, and goes back into line; its company of skirmishers waits inside. A function of the second: nobody jumps, and nobody rides over a man of the square. */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import type { Army, ArmyUnit } from '../src/field3d/army';
import type { Crowd } from '../src/field3d/crowd';
import type { Bout } from '../src/field3d/drill';
import { type Stand, SQUARE } from '../src/field3d/shared/square';
import { fielded } from './fielded';

type Part = ArmyUnit['parts'][number];
interface Ride { at: number; halt: number; to: number; bout: Bout; round?: { d: number; r: number } }
interface Men { alive: number[]; uniforms: { uTime: { value: number } }; manAt(row: number, n: number, out: Float64Array): boolean }
const far = new THREE.Vector3(1e6, 0, 0), out = new Float64Array(2), hour = 3600;
let army: Army, crowd: Crowd, men: Men, rides: { a: ArmyUnit; part: Part; q: Ride }[], squares: { a: ArmyUnit; part: Part; q: Stand }[];
const see = (t: number): void => { army.update(t, far); men.uniforms.uTime.value = t; };
const stand = (p: Part, every = 1): [number, number][] => { const n = (men.alive[p.row] = Math.round(crowd.pose(p.row).alive * p.men)), l: [number, number][] = []; for (let i = 0; i < n; i += every) if (men.manAt(p.row, i, out)) l.push([out[0]!, out[1]!]); return l; };

describe('the day of the horse at Borodino', () => {
  beforeAll(async () => {
    ({ army, crowd } = await fielded(loadEra(era1812), 'borodino')); men = crowd as unknown as Men;
    const own = army as unknown as { fights: Map<Part, Ride[]>; squares: Map<Part, Stand[]> }, of = (p: Part): ArmyUnit => army.units.find((a) => a.parts.includes(p))!;
    rides = [...own.fights].flatMap(([part, l]) => l.map((q) => ({ a: of(part), part, q }))); squares = [...own.squares].flatMap(([part, l]) => l.map((q) => ({ a: of(part), part, q })));
  }, 120000);
  it('rides at squares in the hours of the source, and stands under the balls from one to three', () => {
    const at = rides.filter((r) => r.q.round);
    expect(at.length).toBeGreaterThanOrEqual(8); expect(squares.length).toBeGreaterThanOrEqual(at.length);
    expect(new Set(at.map((r) => r.a.u.id)).size).toBeGreaterThanOrEqual(3);
    /* Roth, p. 31 n. 24: the squares of the Guard's Izmailovsky and Lithuanian regiments */
    expect(squares.some((s) => s.a.u.id === 'ru-guard-inf')).toBe(true); expect(at.some((r) => r.a.u.id === 'fr-murat-cav')).toBe(true);
    for (const r of at) { const h = r.q.halt / hour; expect((h > 10.5 && h < 12.5) || (h > 15 && h < 17.5), `${r.a.u.id} ${h.toFixed(2)}`).toBe(true); }
    /* p. 74: from one to three «nichts Erhebliches unternommen» on the plateau */
    expect(rides.filter((r) => r.a.u.side !== 'russia' && r.q.halt > 13 * hour && r.q.halt < 15 * hour).map((r) => `${r.a.u.id} ${(r.q.halt / hour).toFixed(2)}`)).toEqual([]);
    /* and there are fights sabre to sabre on both sides of that */
    const clash = rides.filter((r) => r.q.bout.clash > 0).map((r) => r.q.halt / hour); expect(clash.some((h) => h < 13)).toBe(true); expect(clash.some((h) => h > 15)).toBe(true);
  });
  it('the square is there before the riders are, the company inside it; they part round it and nobody is ridden over', { timeout: 120000 }, () => {
    const wrong: string[] = [];
    for (const { a, part, q } of rides.filter((r) => r.q.round)) {
      const mine = squares.filter((s) => s.a.u.side !== a.u.side && s.q.at < q.to && s.q.to > q.at), name = `${a.u.id} ${(q.halt / hour).toFixed(2)}`;
      expect(mine.length, name).toBeGreaterThan(0);
      let least = Infinity;
      for (let t = q.at; t < q.to; t += 3) {
        see(t); const horse = stand(part), P = crowd.pose(part.row);
        for (const s of mine) {
          if (Math.hypot(s.q.x - P.x, s.q.z - P.z) > 140) continue;
          expect(crowd.pose(s.part.row).form, `${name} ${t}`).toBe('square'); expect(crowd.pose(s.part.row).formTo, `${name} ${t}`).toBeUndefined();
          const foot = stand(s.part), c = Math.cos(s.q.yaw), k = Math.sin(s.q.yaw);
          for (const [x, z] of horse) {
            const u = (x - s.q.x) * c + (z - s.q.z) * k, v = -(x - s.q.x) * k + (z - s.q.z) * c;
            if (Math.abs(u) < s.q.half && v > 0 && v < 2 * s.q.half) wrong.push(`${name} ${t}: a rider inside`);
            if (Math.abs(u) < s.q.half + 4 && v > -4 && v < 2 * s.q.half + 4) for (const [fx, fz] of foot) least = Math.min(least, Math.hypot(x - fx, z - fz));
          }
          const company = s.a.parts.find((p) => p.bat === s.part);
          if (company) for (const [x, z] of stand(company, 5)) { const u = (x - s.q.x) * c + (z - s.q.z) * k, v = -(x - s.q.x) * k + (z - s.q.z) * c; if (Math.abs(u) > s.q.half - 1 || v < 1 || v > 2 * s.q.half - 1) wrong.push(`${name} ${t}: the company is not inside`); }
        }
      }
      if (least < 1.2) wrong.push(`${name}: a rider ${least.toFixed(2)} m from a man`);
    }
    expect(wrong.slice(0, 8)).toEqual([]);
  });
  it('forms and goes back into line man by man, and nobody jumps', { timeout: 120000 }, () => {
    const wrong: string[] = [];
    for (const { a, part, q } of squares.filter((_, i) => i % 9 === 0)) {
      const all = [part, ...a.parts.filter((p) => p.bat === part)], was = new Map<Part, [number, number][]>();
      for (let t = Math.floor(q.at) - 80; t < q.to + 90; t++) {
        see(t);
        for (const p of all) { const now = stand(p, 3), o = was.get(p); if (o && o.length === now.length) { let v = 0; now.forEach((m, i) => { v = Math.max(v, Math.hypot(m[0] - o[i]![0], m[1] - o[i]![1])); }); if (v > 4) wrong.push(`${a.u.id} ${p.kind} ${t - Math.round(q.at)}: ${v.toFixed(1)} m in a second`); } was.set(p, now); }
      }
      see(q.at + SQUARE.form + 5); expect(crowd.pose(part.row).form, a.u.id).toBe('square');
      see(q.to + 2); expect(crowd.pose(part.row).form, a.u.id).toBe('line');
    }
    expect(wrong.slice(0, 8)).toEqual([]);
  });
  it('fires by its faces at the riders, and never faster than a man loads', () => {
    expect(squares.some((s) => s.q.shots[0].length)).toBe(true);
    for (const { q } of squares) for (const l of q.shots) for (let i = 1; i < l.length; i++) expect(l[i]! - l[i - 1]!).toBeGreaterThanOrEqual(57);
  });
  it('the card finds every man of the square where he is drawn, and says what it is', () => {
    const { part, q } = squares[0]!; see(q.at + SQUARE.form + 5);
    const st = (army as unknown as { menOf(p: Part): { at(m: number): { x: number; z: number }; alive: number } }).menOf(part), n = (men.alive[part.row] = Math.round(crowd.pose(part.row).alive * part.men)), missing = st.alive;
    expect(Math.abs(missing - n)).toBeLessThan(2);
    let off = 0; for (let m = 0; m < n; m += 5) { men.manAt(part.row, m, out); const p = st.at(m); off = Math.max(off, Math.hypot(p.x - out[0]!, p.z - out[1]!)); } expect(off).toBeLessThan(1);
    const m = st.at(7), y = (army as unknown as { height(x: number, z: number): number }).height(m.x, m.z);
    const told = army.inspect(new THREE.Vector3(m.x - 1, y + 1.2, m.z), new THREE.Vector3(1, 0, 0), q.at + SQUARE.form + 5)!;
    expect(told.lines.find((l) => l.label === 'Строй')?.text).toContain('каре'); expect(told.note).toContain('с. 94, 98');
  });
});
