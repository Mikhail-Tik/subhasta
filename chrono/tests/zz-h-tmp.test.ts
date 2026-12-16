import { it } from 'vitest';
import * as THREE from 'three';
import { treeGeometry, TREE_HEIGHT } from '../src/field3d/room/nature';
it('h', () => {
  for (const t of Object.keys(TREE_HEIGHT) as (keyof typeof TREE_HEIGHT)[]) {
    const row = [t, TREE_HEIGHT[t]];
    for (const s of ['leaf', 'bare'] as const) { const g = treeGeometry(t, s, 9); g.computeBoundingBox(); const b = g.boundingBox!; row.push(s, b.max.y.toFixed(1), (b.max.x - b.min.x).toFixed(1), g.getAttribute('position').count / 3); }
    console.log(row.join(' '));
  }
});
