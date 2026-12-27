import { expect, it } from 'vitest';
import { buildWorks, type Work } from '../src/field3d/works';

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
