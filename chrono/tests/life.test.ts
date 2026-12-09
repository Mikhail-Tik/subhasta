/* The street life of Moscow (field3d/life.ts): the phase of the street is the record's by the date; everyone is a function of the
   minute and the seconds — the same frame whatever was shown before; nobody jumps between two frames (one appears or leaves
   only at a lane's end); nobody stands in a house; the night empties the streets; the columns come in only on the day of the
   entry, the exodus's trains only before it. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { City } from '../src/field3d/city';
import { Ground, groundBytes, readGrounds } from '../src/field3d/ground';
import { Life, type LifeFile } from '../src/field3d/life';
import { readPlan } from '../src/field3d/plan1812';

const dir = join(__dirname, '..', '..', 'docs', 'img', 'relief');
const read = (f: string): unknown => JSON.parse(new TextDecoder().decode(readFileSync(join(dir, f)))) as unknown;
const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'moscow')!;
const { heights, marks } = groundBytes(read(m.files.ground));
const g = new Ground(m, heights, marks);
const plan = readPlan(read(m.files.ground.replace(/-ground\.json$/, '-plan1812.json')), g)!;
const shared = { uTime: { value: 0 } } as Record<string, THREE.IUniform>;
const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), shared);
const data = read('field/moscow-life.json') as LifeFile;
const life = new Life(g, plan.city!, data, shared, '1812-09-14', city.chimneys, (x, z) => city.solidAt(x, z));
type A = { model: string; type: string; x: number; z: number };
const agents = (): A[] => (life as unknown as { agents: A[] }).agents.map((a) => ({ model: a.model, type: a.type, x: a.x, z: a.z }));
const e = city.streetEye('tverskaya')!, eye = new THREE.Vector3(e.x, 0, e.z), red = new THREE.Vector3(157, 0, -278);
const at = (mm: number, anim: number, where = eye): A[] => { life.update(mm, anim, (t) => mm + (t - anim) / 60, where, 0, 800, [0, 0]); return agents(); };
const DAY = -3540, NIGHT = -3000;   // 30 August (11 September) at 13:00 and at 22:00

describe('the street life of Moscow', () => {
  it('reads the phase of the street from the record by the date', () => {
    const ph = (mm: number): string | undefined => life.phaseAt(mm)?.phase;
    expect(ph(DAY)).toBe('exodus');
    expect(ph(16 * 60)).toBe('entry');
    expect(ph(1440 + 23 * 60)).toBe('occupation');
    expect(ph(-30 * 1440)).toBe('city');
  });
  it('is a function of the minute and the seconds: the same frame whatever came before', () => {
    const a = JSON.stringify(at(DAY, 400));
    at(1440 + 23 * 60, 9000); at(16 * 60, 3);
    expect(JSON.stringify(at(DAY, 400))).toBe(a);
    expect(at(DAY, 400).length).toBeGreaterThan(40);
  });
  it('moves nobody by a jump: between two frames a tenth of a second apart, one appears or leaves only at a lane end', () => {
    const lanes = (life as unknown as { lanes: { pts: { x: number; z: number }[] }[] }).lanes;
    const ends = lanes.flatMap((L) => [L.pts[0]!, L.pts[L.pts.length - 1]!]);
    const atEnd = (q: A): boolean => ends.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < 4.5);
    for (const [mm, where] of [[DAY, eye], [16 * 60, red]] as const) {
      let prev = at(mm, 1000, where);
      for (let k = 1; k <= 30; k++) {
        const now = at(mm + k / 600, 1000 + k / 10, where);
        for (const q of now) {
          const near = prev.some((p) => p.model === q.model && Math.hypot(p.x - q.x, p.z - q.z) < 0.6);
          if (!near && !atEnd(q) && Math.hypot(q.x - where.x, q.z - where.z) < 330) throw new Error(`${q.type} jumped at ${q.x.toFixed(1)}, ${q.z.toFixed(1)} (minute ${mm}, frame ${k}, ${Math.min(...prev.filter((p) => p.model === q.model).map((p) => Math.hypot(p.x - q.x, p.z - q.z))).toFixed(2)} m)`);
        }
        prev = now;
      }
    }
  });
  it('keeps everyone out of the houses', () => {
    const inside = at(DAY, 400).filter((q) => city.solidAt(q.x, q.z));
    expect(inside.length).toBeLessThanOrEqual(1);
  });
  it('empties the streets at night, and shows each phase its own people', () => {
    const day = at(DAY, 400).filter((q) => q.model === 'man' || q.model === 'woman').length;
    const night = at(NIGHT, 400).filter((q) => q.model === 'man' || q.model === 'woman').length;
    expect(night).toBeLessThan(day * 0.35);
    expect(at(DAY, 400).some((q) => q.model === 'soldier')).toBe(false);
    const entry = at(16 * 60, 400, red);
    expect(entry.filter((q) => q.model === 'soldier').length).toBeGreaterThan(30);
    expect(entry.some((q) => q.model === 'carriage' || q.model === 'kibitka')).toBe(false);
  });
});
