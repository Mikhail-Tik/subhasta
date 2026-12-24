/* What an eye standing in the room found and a test can hold: a leaf with no thickness flickers against its wall, a pale wash over red
   brick turns the mortar turquoise, a frame wound the wrong way is not drawn at all. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { pictureGeometry } from '../src/field3d/room/pictures';

describe('things as they are seen', () => {
  it('no part of a building is without thickness; no brick is washed with a tint paler than its mortar', async () => {
    const flat: string[] = [], pale: string[] = [];
    for (const [id, load] of Object.entries(ROOM_SCENES)) for (const p of (await load()).fabric.parts) {
      if (p.kind === 'box' && p.size.some((v) => !(v > 0))) flat.push(`${id}: ${p.material} at ${p.at.join(', ')}`);
      if (p.material === 'brick' && p.tint !== undefined && new THREE.Color(p.tint).b > 0.3) pale.push(`${id}: ${p.tint.toString(16)} at ${p.at.join(', ')}`);
    }
    expect({ flat: flat.length, first: flat.slice(0, 4) }).toEqual({ flat: 0, first: [] });
    expect(pale).toEqual([]);
  }, 120000);
  it('a frame looks into the room', () => {
    for (const frame of ['gilt', 'panel'] as const) {
      const g = pictureGeometry({ src: 'x', size: [0.7, 0.9], frame, tone: 0x777777 } as never), p = g.getAttribute('position'), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      let room = 0, wall = 0;
      const at = (v: THREE.Vector3, i: number) => v.fromBufferAttribute(p, g.index ? g.index.getX(i) : i);
      for (let i = 0; i < (g.index ? g.index.count : p.count); i += 3) { at(a, i); at(b, i + 1); at(c, i + 2); const n = b.sub(a).cross(c.sub(a)); if (n.z < 0) room -= n.z; else wall += n.z; }
      expect(room, frame).toBeGreaterThan(wall);
    }
  });
});
