import { expect, it } from 'vitest';
import { Vector3 } from 'three';
import { berezina1812 as studyanka } from '../src/data/eras/timemachine/berezina-1812';
import { CLUTTER } from '../src/field3d/room/streets';
import { SHAPES } from '../src/field3d/room/props';

it('Studyanka · the three objects rest on the raised crate, side by side, also when used', () => {
  const room = studyanka.spaces.find(s => s.id === 'battery')!;
  const [x, z, turn = 0, y] = studyanka.clutter!.filter(c => c.kind === 'crate').flatMap(c => c.at).find(
    ([a, b]) => room.blocks!.some(([x0, x1, z0, z1]) => a > x0 && a < x1 && b > z0 && b < z1),
  )!;
  expect(y).toBe(room.floor);
  const lid = CLUTTER.crate();
  const pos = lid.getAttribute('position');
  // The four little corner battens project 5 mm above the flat lid.
  const indices = lid.getIndex();
  let top = 0;
  for (let i = 0; i < (indices?.count ?? pos.count); i += 3) {
    const [a, b, c] = [i, i + 1, i + 2].map(j => new Vector3().fromBufferAttribute(pos, indices?.getX(j) ?? j));
    const span = Math.max(a.x, b.x, c.x) - Math.min(a.x, b.x, c.x);
    if (span > 0.65 && a.y === b.y && b.y === c.y) top = Math.max(top, a.y);
  }
  lid.dispose();
  expect(top).toBeCloseTo(0.6, 3);
  const up = new Vector3(0, 1, 0), yaw = turn * Math.PI / 180;
  const items = studyanka.items.filter(item => item.space === room.id);
  expect(items.map(item => item.id)).toEqual(expect.arrayContaining(['spyglass', 'linstock', 'plan']));
  for (const state of [0, 1]) {
    const bounds = items.map(item => {
      const p = new Vector3(...item.at).sub(new Vector3(x, y!, z)).applyAxisAngle(up, -yaw);
      const g = SHAPES[item.shape]!(state);
      g.rotateY((item.turn ?? 0) * Math.PI / 180 - yaw).translate(p.x, p.y, p.z);
      g.computeBoundingBox();
      const box = g.boundingBox!;
      g.dispose();
      expect(box.min.y, item.id).toBeGreaterThanOrEqual(top - 0.00001);
      expect(box.min.y, item.id).toBeLessThan(top + 0.001);
      expect(Math.abs(p.z)).toBeLessThan(0.3);
      expect(Math.max(Math.abs(box.min.x), Math.abs(box.max.x))).toBeLessThan(0.33);
      return box;
    });
    for (const [index, box] of bounds.entries()) for (const other of bounds.slice(index + 1)) {
      expect(box.intersectsBox(other)).toBe(false);
    }
  }
});
