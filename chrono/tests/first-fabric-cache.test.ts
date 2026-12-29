import { CylinderGeometry, Mesh } from 'three';
import { expect, it, vi } from 'vitest';
import { buildFabric } from '../src/field3d/room/fabric';
import type { Fabric, FabricPart } from '../src/types/sandbox';

it('reuses a column within a visit, releases the template on exit and rebuilds exactly the same surfaces', () => {
  const column = (x: number): FabricPart => ({ kind: 'cylinder', size: [0.73, 3, 0.73], at: [x, 0, 0], material: 'plaster' });
  const wall: Fabric = { parts: [column(-2), column(2)], measure: { text: 'Test', provenance: [], evidence: 'reconstruction' }, reconstructed: [] };
  const flatten = vi.spyOn(CylinderGeometry.prototype, 'toNonIndexed');
  function visit() {
    const built = buildFabric(wall, false);
    try {
      const mesh = built.group.children.find((child): child is Mesh => child instanceof Mesh && child.name === 'plaster');
      expect(mesh).toBeDefined();
      return ['position', 'normal', 'uv', 'color'].map(name => mesh!.geometry.getAttribute(name).array.slice());
    } finally {
      built.dispose();
    }
  }
  try {
    const first = visit();
    expect(flatten).toHaveBeenCalledTimes(1);
    expect(visit()).toEqual(first);
    expect(flatten).toHaveBeenCalledTimes(2);
  } finally {
    flatten.mockRestore();
  }
});
