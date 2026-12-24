/* The street life of Moscow (field3d/life.ts): the phase of the street is the record's by the date; everyone is a function of the
   minute and the seconds — the same frame whatever was shown before; nobody jumps between two frames (one appears or leaves
   only at a lane's end); nobody stands in a house; the night empties the streets; the columns come in only on the day of the
   entry, the exodus's trains only before it. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { City } from '../src/field3d/city';
import { Ground, readGrounds } from '../src/field3d/ground';
import { Life, type LifeFile } from '../src/field3d/life';
import { readPlan } from '../src/field3d/plan1812';
import { GLASS, lampPosts, postsOf, roundPosts, toSegment } from '../src/field3d/shared/lampposts';
import { groundOf, planOf, relief } from './relief';

const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'moscow')!;
const { heights, marks } = await groundOf(m);
const g = new Ground(m, heights, marks);
const plan = readPlan(relief(planOf(m.files.ground)), g)!;
const shared = { uTime: { value: 0 } } as Record<string, THREE.IUniform>;
const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), shared);
const data = relief('field/moscow-life.json') as LifeFile;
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
  it('leads everyone round the lantern posts, and lights the posts themselves (L-57)', () => {
    const posts = postsOf(plan.city!), lanes = (life as unknown as { lanes: { pts: { x: number; z: number }[] }[] }).lanes;
    expect(posts.length).toBe(city.stats.lanterns); expect(posts.length).toBeGreaterThanOrEqual(103);   // as many as the town had before, or more
    let near = Infinity;
    for (const p of posts) for (const L of lanes) for (let k = 1; k < L.pts.length; k++) near = Math.min(near, toSegment(p, L.pts[k - 1]!, L.pts[k]!).d);
    expect(near).toBeGreaterThan(0.85);
    for (const [mm, anim] of [[DAY, 400], [-30 * 1440 + 720, 50], [16 * 60, 900], [NIGHT, 77]] as const) for (const q of at(mm, anim)) for (const p of posts) if (Math.hypot(p.x - q.x, p.z - q.z) < 0.4) throw new Error(`${q.type} in a post at ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`);
    const glow = (life as unknown as { lamps: THREE.Points }).lamps.geometry.getAttribute('position');
    expect(glow.count).toBe(posts.length);
    posts.forEach((p, i) => { expect(Math.hypot(glow.getX(i) - p.x, glow.getZ(i) - p.z)).toBeLessThan(0.01); expect(glow.getY(i) - g.heightAt(p.x, p.z)).toBeCloseTo(GLASS, 2); expect(city.solidAt(p.x, p.z)).toBe(false); });
  });
  it('a post keeps off the roadway of a crossing street; a way with a post on it bends round it and comes back', () => {
    const streets = [{ id: 'a', width: 12, line: [{ x: 0, z: 0 }, { x: 200, z: 0 }] }, { id: 'b', width: 12, line: [{ x: 52, z: -80 }, { x: 52, z: 80 }] }], all = lampPosts(streets, () => false);
    expect(all.length).toBe(9);
    for (const p of all) for (const s of streets) expect(toSegment(p, s.line[0]!, s.line[1]!).d).toBeGreaterThan(4.6);
    const way = roundPosts([{ x: 0, z: 0 }, { x: 8, z: 0 }, { x: 16, z: 0 }], [{ x: 8, z: 0.3, ux: 1, uz: 0 }], () => false), low = Math.min(...way.map((q) => q.z));
    expect(low).toBeCloseTo(-0.7, 2); expect(way[0]).toEqual({ x: 0, z: 0 }); expect(way[way.length - 1]!.z).toBe(0);
    for (let k = 1; k < way.length; k++) expect(Math.abs((way[k]!.z - way[k - 1]!.z) / (way[k]!.x - way[k - 1]!.x))).toBeLessThan(0.45);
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

/* Petersburg: the same sheets, its own days (BOARD L-45) */
describe('the street life of Petersburg', async () => {
  const pm = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'petersburg')!, r = await groundOf(pm), pg = new Ground(pm, r.heights, r.marks);
  const pp = readPlan(relief(planOf(pm.files.ground)), pg)!, pc = new City(pg, pp.city!, pp.masonry, new THREE.MeshBasicMaterial(), shared);
  const neva = new Life(pg, pp.city!, relief(pm.files.life!) as LifeFile, shared, '1810-12-31', pc.chimneys, (x, z) => pc.solidAt(x, z), pc.manors);
  const day = (iso: string, h: number): number => (Date.parse(`${iso}T00:00:00Z`) - Date.parse('1810-12-31T00:00:00Z')) / 60000 + h * 60;
  const all = (mm: number, anim = 400): A[] => {
    const seen: A[] = [];
    for (const [x, z] of [[60, 200], [500, 300], [300, 700], [-500, 300]] as const) {
      neva.update(mm, anim, (t) => mm + (t - anim) / 60, new THREE.Vector3(x, 0, z), 0, 800, [0, 0]);
      seen.push(...(neva as unknown as { agents: A[] }).agents.map((a) => ({ model: a.model, type: a.type, x: a.x, z: a.z })));
    }
    return seen;
  };
  it('has a day of its own for every date of its film', () => {
    for (let d = Date.parse('1810-12-31T12:00:00Z'); d <= Date.parse('1812-08-01T12:00:00Z'); d += 86400000)
      expect(neva.phaseAt((d - Date.parse('1810-12-31T00:00:00Z')) / 60000)).toBeTruthy();
    expect(neva.phaseAt(day('1812-07-26', 10))!.source).toContain('Adams');
    expect(neva.phaseAt(day('1812-08-01', 11))!.phase).toBe('city');
  });
  it('walks its streets in summer with those the sheets draw, and none a source tells of Moscow alone', () => {
    const who = all(day('1812-08-01', 11));
    expect(who.length).toBeGreaterThan(80);
    expect(who.some((a) => a.model === 'droshky')).toBe(true);
    for (const a of who) expect(['carriage', 'dog', 'french-soldier']).not.toContain(a.type);
    expect(who.filter((a) => pc.solidAt(a.x, a.z)).length).toBeLessThanOrEqual(2);
  });
  it('walks and lights the quarters\' fronts where the plan names no street, the carts out on the roadway', () => {
    type L = { named: boolean; road: number; len: number };
    const lanes = (neva as unknown as { lanes: L[] }).lanes, posts = (neva as unknown as { posts: THREE.Mesh | null }).posts!;
    expect(pp.city!.streets.length).toBe(0);
    expect(lanes.filter((l) => l.named).length).toBeGreaterThan(500);
    expect(lanes.filter((l) => l.road > 1).length).toBeGreaterThan(300);
    expect(lanes.every((l) => l.road >= 0 && l.road <= 6)).toBe(true);
    const at = posts.geometry.getAttribute('aAt'), n = (posts.geometry as THREE.InstancedBufferGeometry).instanceCount;
    let inside = 0;
    for (let i = 0; i < n; i++) if (pc.solidAt(at.getX(i), at.getZ(i))) inside++;
    expect(n).toBeGreaterThan(200);
    expect(inside / n).toBeLessThan(0.03);
    /* Moscow's named streets keep the lanterns the town itself builds */
    expect((life as unknown as { posts: THREE.Mesh | null }).posts).toBeNull();
    expect((life as unknown as { lanes: L[] }).lanes.every((l) => l.road === 0)).toBe(true);
  });
  it('has no summer cart in winter, and the seller of sbiten then only', () => {
    const cold = all(day('1810-12-31', 12)), warm = all(day('1812-08-01', 11));
    expect(cold.some((a) => a.type === 'sbitenshchik')).toBe(true);
    expect(cold.filter((a) => ['telega', 'droshky', 'kibitka', 'horse'].includes(a.model))).toEqual([]);
    expect(warm.some((a) => a.type === 'sbitenshchik')).toBe(false);
  });
});
