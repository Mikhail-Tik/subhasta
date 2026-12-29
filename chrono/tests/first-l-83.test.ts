import { expect, it } from 'vitest';
import { B, P, infantryman } from '../src/field3d/geometry';

it.each(['hero', 'near', 'far'] as const)('L-83 · equipment only for gunners, also at the %s handover', detail => {
  const crew = infantryman(detail, 'kiver', { crew: true }), line = infantryman(detail, 'kiver');
  const bones = crew.getAttribute('bone'), parts = crew.getAttribute('part'), pos = crew.getAttribute('position');
  for (const [tool, material] of [[B.rammer, P.wood], [B.linstock, P.belts], [B.pouch, P.pack], [B.charge, P.belts]] as const) {
    expect(Array.from(line.getAttribute('bone').array)).not.toContain(tool);
    const ys = Array.from(bones.array).flatMap((b, i) => b === tool ? [pos.getY(i)] : []);
    expect(ys.length).toBeGreaterThan(5);
    expect(Math.min(...ys)).toBeLessThan(tool === B.rammer ? .8 : 0);
    expect(Math.max(...ys)).toBeGreaterThan(tool === B.rammer ? 3 : tool === B.linstock ? 1 : 0);
    expect(Array.from(parts.array).some((m, i) => bones.getX(i) === tool && m === material)).toBe(true);
  }
  if (detail === 'far') expect(crew.index!.count - line.index!.count).toBeLessThanOrEqual(60 * 3);
  crew.dispose(); line.dispose();
});
