import { expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { buildFigure, inScene } from '../src/field3d/room/people';

it('L-86 — both open buckets have water below the rim and a rope ending on the bail', async () => {
  const checked = new Set<string>();
  for (const load of Object.values(ROOM_SCENES)) {
    const scene = await load();
    for (const f of inScene(scene.id, scene.people ?? [])) {
      if (f.holds !== 'buckets') continue;
      const g = buildFigure(f, 0, 0, null), at = g.getAttribute('position'), s = (f.height ?? 1.68) / 1.7;
      for (const side of [-1, 1]) {
        let water = -Infinity, suspension = Infinity, lip = 0;
        for (let i = 0; i < at.count; i++) {
          const r = Math.hypot(at.getX(i) / s - side * 0.66, at.getZ(i) / s - 0.06), y = at.getY(i) / s;
          if (r < 0.09 && y < 0.8) water = Math.max(water, y);
          if (r < 0.02 && y >= 0.8) suspension = Math.min(suspension, y);
          if (r > 0.115 && Math.abs(y - 0.785) < 0.001) lip++;
        }
        expect(lip, f.id).toBeGreaterThan(24);
        expect(water, f.id).toBeCloseTo(0.76, 3);
        expect(suspension, f.id).toBeGreaterThan(0.88);
        expect(suspension, f.id).toBeLessThan(0.91);
      }
      g.dispose();
      checked.add(f.id);
    }
  }
  expect(checked.size).toBeGreaterThanOrEqual(7);
});
