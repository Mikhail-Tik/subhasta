/* A-37: a thing held in a small story is in the hand from the first moment and does not shrink between two beats that hold the same thing
   (Кульков «опёрся на банник» while the line says so: the sponge is in his hands from the first frame). */
import { describe, expect, it } from 'vitest';
import { VIGNETTES } from '../src/data/stories/borodino-1812';
import { withStories } from '../src/core/stories';
import { beatAt } from '../src/field3d/room/gait';
import { busy } from '../src/field3d/room/acts';

describe('a thing held in a story', () => {
  const v = VIGNETTES.find((q) => q.id === 'borodino-battery')!;
  const people = withStories({ id: v.id, people: v.people } as Parameters<typeof withStories>[0], v.tales).people ?? [];
  const kulkov = people.find((f) => f.id === 'kulkov')!;
  it('Kulkov holds the sponge from the first moment of the round', () => {
    const b = beatAt(kulkov, 0.05)!;
    expect(kulkov.does![b.does]!.holds).toBe('sponge');
    expect(b.held?.before).toBe(true);
    const now = busy(people, people.map(() => ({}) as never), () => 1.6)(people.indexOf(kulkov), 0.05)!;
    expect(now.k).toBeGreaterThan(0.99);
  });
});
