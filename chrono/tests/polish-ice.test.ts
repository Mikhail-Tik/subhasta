import { expect, it } from 'vitest';
import { berezina1812 } from '../src/data/eras/timemachine/berezina-1812';
import { partGeometry } from '../src/field3d/room/fabric';

it('the Berezina floes have individual broken edges within their data bounds', () => {
  const ice = berezina1812.fabric.parts.filter(p => p.material === 'ice');
  expect(ice.length).toBe(150);
  for (const f of ice) {
    const [w, h, d] = f.size;
    const p = partGeometry({ ...f, turn: 0, at: [0, 0, 0] }).getAttribute('position');
    const corners = new Set<number>();
    for (let i = 0; i < p.count; i++) {
      corners.add(p.getX(i));
      if (Math.abs(p.getX(i)) > w / 2 + 1e-6 || Math.abs(p.getZ(i)) > d / 2 + 1e-6 || p.getY(i) < -1e-6 || p.getY(i) > h + 1e-6) throw Error('ice outside its bounds');
    }
    expect(corners.size).toBeGreaterThan(8);
    expect(p.count / 3).toBeLessThan(70);
  }
  // Even with identical dimensions a sheet uses the plain box, in either cache order.
  const sheet = { ...ice[0]!, turn: undefined };
  expect(partGeometry(sheet).getAttribute('position').count).toBe(36);
  expect(partGeometry(ice[0]!).getAttribute('position').count).toBeGreaterThan(36);
});
