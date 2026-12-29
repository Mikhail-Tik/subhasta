import { expect, it } from 'vitest';
import { fili1812 } from '../src/data/eras/timemachine/fili-1812';
import { tarutino1812 } from '../src/data/eras/timemachine/tarutino-1812';
import { maloyaroslavets1812 } from '../src/data/eras/timemachine/maloyaroslavets-1812';
import { inScene, looksOf } from '../src/field3d/room/people';

for (const [scene, first, second] of [
  [fili1812, 'pair-1', 'pair-2'],
  [tarutino1812, 'sentry-1', 'sentry-2'],
  [maloyaroslavets1812, 'bivouac-4', 'bivouac-1'],
] as const) {
  it(`${scene.id} · neighbours among the grenadiers are at least ten years apart`, () => {
    const people = inScene(scene.id, scene.people!);
    const age = (name: string) => {
      const f = people.find(a => a.id === `${scene.id}/${name}`)!;
      expect(f.dress).toBe('grenadier-1812');
      return 20 + 50 * looksOf(f)!.old;
    };
    expect(age(first) - age(second)).toBeGreaterThanOrEqual(10);
    expect(age(first)).toBeLessThanOrEqual(45);
  });
}
