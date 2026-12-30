/* The men on the wall of Smolensk (BOARD L-117): whom Chambray saw «behind the crenels of the wall's top» stand at the gaps between the teeth of the wall as
   works.ts draws it, on its walk, clear of the towers; those below do not fire into the brick; no enemy is within the walls while they are held; and a
   division has a division's men, not its corps'. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { GROUNDS } from '../src/data/eras';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES } from '../src/field3d/army';
import { City } from '../src/field3d/city';
import { RoadNet } from '../src/field3d/crossing';
import { Crowd } from '../src/field3d/crowd';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { crenelsOf, FIRST, GAP, lineOf, postsOf, within } from '../src/field3d/shared/rampart';
import { builtOn, settle, villagesOf } from '../src/field3d/village';
import { buildWorks } from '../src/field3d/works';
import { groundOf, planOf, relief } from './relief';

const ix = loadEra(era1812), H = 3600, D = 24 * H;
const field = (async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((q) => q.battleId === 'smolensk')!, b = ix.battles.get('smolensk')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks), plan = (g.fitRiver(), readPlan(relief(planOf(m.files.ground)), g, b.date.start)!);
  g.roads = RoadNet.of(g, plan.masonry, plan.city?.march);
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, g, crowd, ix, 1, [], [], undefined, plan.masonry);
  const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } }), izba = builtOn(villagesOf(plan).map((v) => settle(v, (x, z) => g.heightAt(x, z))));
  crowd.among((x, z) => city.solidAt(x, z) || izba(x, z));
  const wall = plan.masonry!.walls.find((w) => w.guard)!, eye = new THREE.Vector3(1e6, 0, 0), cam = new THREE.PerspectiveCamera(); cam.position.copy(eye);
  const at = (sec: number): void => { army.update(sec, eye); crowd.update(cam, sec); };
  return { b, g, plan, crowd, army, wall, at, up: army.units.flatMap((a) => a.parts.filter((p) => p.wall).map((p) => ({ a, p }))) };
})();

/** the stone as it is drawn: how far from a point it is that way, m, no farther looked at than 6 */
function stoneOf(geo: THREE.BufferGeometry): (o: THREE.Vector3, d: THREE.Vector3) => number {
  const p = geo.getAttribute('position'), ix_ = geo.index, n = (ix_ ? ix_.count : p.count) / 3, C = 6, cells = new Map<string, number[]>(), v = (i: number, out: THREE.Vector3): THREE.Vector3 => out.fromBufferAttribute(p as THREE.BufferAttribute, ix_ ? ix_.getX(i) : i);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), ray = new THREE.Ray(), at = new THREE.Vector3();
  for (let t = 0; t < n; t++) {
    v(t * 3, a); v(t * 3 + 1, b); v(t * 3 + 2, c);
    for (let i = Math.floor(Math.min(a.x, b.x, c.x) / C); i <= Math.floor(Math.max(a.x, b.x, c.x) / C); i++) for (let j = Math.floor(Math.min(a.z, b.z, c.z) / C); j <= Math.floor(Math.max(a.z, b.z, c.z) / C); j++) { const k = `${i},${j}`, q = cells.get(k); if (q) q.push(t); else cells.set(k, [t]); }
  }
  return (o, d) => {
    let least = Infinity; ray.set(o, d);
    const i0 = Math.floor(o.x / C), j0 = Math.floor(o.z / C);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const t of cells.get(`${i},${j}`) ?? []) if (ray.intersectTriangle(v(t * 3, a), v(t * 3 + 1, b), v(t * 3 + 2, c), false, at)) least = Math.min(least, at.distanceTo(o));
    return least <= 6 ? least : Infinity;
  };
}

describe('the men on the wall', () => {
  it('stand at the gaps between the teeth as they are drawn, on the walk, clear of the towers', async () => {
    const { g, plan, army, at, up } = await field, stone = stoneOf(buildWorks(g, [], [], plan.masonry)), from = new THREE.Vector3(), to = new THREE.Vector3();
    at(D + 16 * H);
    expect(up.length).toBeGreaterThan(3);
    const hit = (): number => stone(from, to);
    let seen = 0, shut = 0, hangs = 0;
    for (const { p } of up) {
      const st = army.menOf(p)!;
      for (let k = 0; k < st.alive; k += 7) {
        const q = st.at(k);
        /* the walk under his feet */
        from.set(q.x, q.y + 1, q.z); to.set(0, -1, 0); const under = hit(); if (Math.abs(under - 1) > 0.12) hangs++;
        /* and before the first rank nothing but air, at the height of a musket at the shoulder */
        if (q.rank === 0) { from.set(q.x, q.y + 1.3, q.z); to.set(Math.sin(q.yaw), 0, -Math.cos(q.yaw)); seen++; if (hit() < 6) shut++; }
        for (const t of plan.masonry!.towers) expect(Math.hypot(t.x - q.x, t.z - q.z)).toBeGreaterThan(5.6);
      }
    }
    expect(seen).toBeGreaterThan(90);
    expect(hangs).toBe(0);
    expect(shut / seen).toBeLessThan(0.02);
  }, 60000);

  it('fire in the afternoon of the storm, not before it and not by night; and no two battalions hold one gap', async () => {
    const { crowd, at, up } = await field, fires = (): number => up.filter(({ p }) => crowd.pose(p.row).gait === 'fire').length;
    at(12 * H); expect(fires()).toBe(0);
    at(D + 17.5 * H); expect(fires()).toBeGreaterThan(1);
    at(D + 19 * H); expect(fires()).toBeGreaterThan(0);
    /* (which of them has the enemy before him at a given minute, and none of his own nearer, goes by where the divisions below the wall stand; over the storm it is most of those the enemy comes to) */
    const all = new Set<number>(); for (let h = 15; h < 20.5; h += 0.5) { at(D + h * H); up.forEach(({ p }) => { if (crowd.pose(p.row).gait === 'fire') all.add(p.row); }); } expect(all.size).toBeGreaterThan(2);
    at(D + 23.5 * H); expect(fires()).toBe(0);
    const held = up.flatMap(({ p }) => p.wall!.gaps);
    expect(new Set(held).size).toBe(held.length);
  }, 60000);

  it('no enemy is within the walls while they are held, and no battalion below fires into the brick', async () => {
    const { army, crowd, wall, at } = await field, bad: string[] = [];
    for (const h of [15, 16, 17, 18, 19, 20.5, 22]) {
      at(D + h * H);
      for (const a of army.units) for (const p of a.parts) {
        if (p.wall || (p.kind !== 'foot' && p.kind !== 'skirm' && p.kind !== 'horse')) continue;
        const st = army.menOf(p); if (!st) continue;
        const shoots = crowd.pose(p.row).gait === 'fire';
        let into = 0, all = 0;
        for (let k = 0; k < st.alive; k += 11) {
          const q = st.at(k); all++;
          if (a.u.side !== 'russia' && within(wall.pts, q.x, q.z)) { bad.push(`${h}: ${a.u.id} ${p.kind} within the walls`); break; }
          if (shoots && a.u.side === 'russia' && within(wall.pts, q.x, q.z) && !within(wall.pts, q.x + Math.sin(q.yaw) * 60, q.z - Math.cos(q.yaw) * 60)) into++;
        }
        if (into * 2 > all) bad.push(`${h}: ${a.u.id} fires into the wall`);
      }
    }
    expect(bad).toEqual([]);
  }, 60000);

  it("a division has a division's men; the corps' figure is told beside it", async () => {
    const { army } = await field;
    for (const id of ['smol-ru-24', 'smol-ru-7']) { const a = army.units.find((q) => q.u.id === id)!; expect(a.men).toBe(4000); expect(a.whole?.men).toBe(30000); expect(a.parts.filter((p) => p.kind === 'foot').reduce((n, p) => n + p.men, 0) + a.parts.filter((p) => p.kind === 'skirm').reduce((n, p) => n + p.men, 0)).toBe(4000); }
    expect(ARMY_NOTES.some((q) => q.includes('Шамбре'))).toBe(true);
    /* the men on the wall are of the unit's own number: nobody is added, nobody is lost */
    const { b, g } = await field, bare = new Army(b, g, new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), ix, 1), count = (q: Army): Record<string, number> => Object.fromEntries(q.units.map((u) => [u.u.id, u.parts.filter((p) => p.kind === 'foot' || p.kind === 'skirm').reduce((n, p) => n + p.men, 0)]));
    expect(count(army)).toEqual(count(bare));
  });
});

describe('the gaps', () => {
  const wall = { id: 'w', name: 'w', pts: [{ x: 0, z: 0 }, { x: 240, z: 0 }, { x: 240, z: 240 }, { x: 0, z: 240 }, { x: 0, z: 0 }], height: 10, thickness: 5 };
  it('go round to the right of those who look out, a step of a tooth apart on one piece, and the line passes each of them', () => {
    const gaps = crenelsOf(wall, [], () => 0), north = gaps.filter((c) => Math.abs(c.yaw) < 0.01);
    expect(north.length).toBeGreaterThan(90);
    for (let i = 1; i < 20; i++) expect(north[i]!.x).toBeGreaterThan(north[i - 1]!.x);
    const [p] = postsOf(gaps, [{ id: 'a', x: 120, z: 60, yaw: 0, battalions: 1, files: 60 }]).get('a')!, line = lineOf(gaps, p!.from, p!.many);
    for (let i = 0; i < p!.many; i++) { const c = gaps[p!.from + i]!, w = line.at(FIRST + i * GAP); expect(Math.hypot(w.x - c.x, w.z - c.z)).toBeLessThan(1e-6); expect(w.y).toBe(10); }
  });
});
