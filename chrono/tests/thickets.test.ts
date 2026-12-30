/* BOARD L-135: a regiment stood for hours in the midst of a thicket, only its helmets over the leaves. The thicket begins beside it now; not a bush is taken away. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import type { Block } from '../src/field3d/shared/elbowroom';
import { type Bush, clearOf } from '../src/field3d/shared/stand';
import { Trees } from '../src/field3d/trees';
import { fielded } from './fielded';

describe('thickets and the troops that stand by them', () => {
  it('finds a bush the nearest free ground, by its own number, and none where there is none', () => {
    const b = { x: 100, z: 50, out: 0.4 }, east = (q: Bush): boolean => q.x > 104;
    const at = clearOf(7, 3, b, east)!;
    expect(at.x).toBeGreaterThan(104); expect(Math.hypot(at.x - b.x, at.z - b.z)).toBeLessThan(12); expect(clearOf(7, 3, b, east)).toEqual(at); expect(clearOf(8, 3, b, east)).not.toEqual(at);
    expect(clearOf(7, 3, b, () => false)).toBeUndefined();
  });

  it('at Borodino no bush of a slope stands among the ranks of a body that halts there, and there are as many of them as there were', { timeout: 60000 }, async () => {
    const { g, crowd, cover } = await fielded(loadEra(era1812), 'borodino'), eye = new THREE.Vector3(400, 40, -800);
    const listed = (taken: ((b: Block) => boolean) | null): Float32Array => { const t = new Trees(g, cover, {}); t.taken = taken; t.update(eye); const list = t.list.slice(0, t.count * 4); t.dispose(); return list; };
    const was = listed(null), is = listed(crowd.taken);
    expect(crowd.taken).not.toBeNull(); expect(is.length).toBeGreaterThanOrEqual(was.length); expect(listed(crowd.taken)).toEqual(is);
    /* on open ground: a bush under the canopy of a wood is passed as one passes through a wood */
    const among = (list: Float32Array): number => {
      let n = 0;
      for (let i = 0; i < list.length; i += 4) {
        const x = list[i]!, z = list[i + 1]!, h = Math.abs(list[i + 2]!); if (Math.floor(list[i + 3]!) !== 5 || h < 0.6 || h > 5 || cover.at(cover.wood, x, z) > 0.02) continue;
        if (crowd.taken!({ x, z, yaw: 0, hx: 0.3, hz: 0.3, r: 0.43, c: 1, s: 0 })) n++;
      }
      return n;
    };
    expect(among(was)).toBeGreaterThan(100); expect(among(is)).toBe(0);
  });
});
