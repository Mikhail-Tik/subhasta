import { expect, it } from 'vitest';
import { INNER } from '../src/field3d/shared/banquette'; // the foot of the step behind the parapet (L-124; it was 3.4 m)
import { buildRoads, buildWorks, workGround, type Work } from '../src/field3d/works';

const work: Work = { kind: 'lunette', x: 0, z: 0, yaw: 0, trace: [{ x: -12, z: 0 }, { x: 12, z: 0 }] };
const mesh = () => buildWorks({ heightAt: () => 0 }, [work], []).getAttribute('position');

it('a mound keeps its profile, with a broken but repeatable crest on level ground', () => {
  const p = mesh();
  expect(p.count / 3).toBeLessThan(600);
  const crest = new Set<number>();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(2.42);
    if (y > 2.08) crest.add(Math.round(y * 100));
  }
  expect(crest.size).toBeGreaterThan(10);
  expect(mesh().array).toEqual(p.array);
});

it('only the reconstructed tracks fade at the ends, leaving the surveyed road intact', () => {
  const trace = [{ x: 12, z: -18 }, { x: -9, z: 0 }, { x: 12, z: 18 }];
  const { trodden } = workGround({ ...work, trace }, 1)!;
  const entry = trodden[1]!;
  expect(entry.pts.at(-1)!.x).toBeLessThan(trace[0]!.x); // well inside the gorge, not on its threshold
  const g = { heightAt: () => 0 };
  const road = buildRoads(g, [entry]);
  const pair = buildRoads(g, [entry, entry], 1);
  const wear = pair.getAttribute('aWear'), count = road.getAttribute('position').count;
  expect(wear.count).toBe(count * 2);
  expect(Array.from(wear.array.slice(0, count))).toEqual(Array(count).fill(-1));
  expect(wear.getX(count)).toBe(0);
  expect(wear.getX(2 * count - 1)).toBe(1);
  expect(wear.getX(count + count / 2)).toBeCloseTo(0.5);
  expect(pair.getAttribute('position').array.slice(0, count * 3)).toEqual(road.getAttribute('position').array);
});

it('a shell pit and a long furrow have separate rims, with no restart at a mesh seam', () => {
  const g = { heightAt: () => 0 };
  const traces = [ { pts: [{x:0, z:0}, {x:2, z:0}], width: 1.8 },
    { pts: [{x:2, z:0}, {x:14, z:0}], width: 0.6 } ];
  const road = buildRoads(g, traces), shot = buildRoads(g, traces, 'shot');
  expect(shot.getAttribute('position').array).toEqual(road.getAttribute('position').array);
  const u = shot.getAttribute('aWear');
  expect([0, 5, 6, 11, 12, 17].map(i => u.getX(i))).toEqual([2, 3, 4, 4.5, 4.5, 5]);
  expect([...road.getAttribute('aWear').array].every(x => x === -1)).toBe(true);
});

it('the pressed fringe meets the inner foot on a sloping survey', () => {
  const g = {heightAt: (x: number, z: number) => .11 * x + .06 * z};
  const geo = buildWorks(g, [work], []), p = geo.getAttribute('position'), kind = geo.getAttribute('aKind');
  const toe = new Set<string>(), grass = new Set<string>();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), up = p.getY(i) - g.heightAt(x, z);
    if (kind.getX(i) < 0) {
      expect(up).toBeGreaterThan(.029);
      expect(up).toBeLessThan(.036);
      grass.add([x,z].join(','));
    } else if (Math.abs(z - INNER) < 1e-4) toe.add([x,z].join(','));
  }
  expect(toe.size).toBeGreaterThan(10);
  for (const point of toe) expect(grass.has(point)).toBe(true);
});
