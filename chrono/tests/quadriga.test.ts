/* The chariot of Glory on the Narva Gate (board A-24): its wheels lay flat on the plinth like two plates, and the six horses must
   stand on the plinth with every hoof, not hang in the air before the attic. */
import { describe, expect, it } from 'vitest';
import { bloodySunday1905 as s } from '../src/data/eras/timemachine/bloody-sunday-1905';

const TOP = 23.2 + 1.4;
describe('the chariot of Glory', () => {
  it('is a chariot with its wheels, pole and yoke, and Glory a winged Victory on its floor', () => {
    const f = (id: string) => s.fabric.features?.find((x) => x.kind === 'sculpture' && x.id === id);
    const car = f('chariot'), glory = f('glory'), genii = f('genii');
    expect(car && 'figure' in car ? car.figure : undefined).toBe('chariot');
    expect(glory && 'figure' in glory ? glory.figure : undefined).toBe('victory');
    /* Baedeker: four genii with laurel wreaths on each side of the attic */
    expect(genii && 'figure' in genii ? [genii.figure, genii.places.length] : undefined).toEqual(['victory', 8]);
    /* the car's floor is 0.62 m over the plinth: Glory stands on it */
    expect(glory?.kind === 'sculpture' ? glory.places[0]!.at[1] : 0).toBeCloseTo(TOP + 0.62, 2);
  });
  it('casts the four warriors in old Russian dress as men in the metal of the chariot (A-26)', () => {
    const war = s.fabric.features?.find((x) => x.kind === 'sculpture' && x.id === 'warriors');
    expect(war?.kind === 'sculpture' ? [war.figure, war.material, war.places.length] : undefined).toEqual(['warrior', 'bronze', 4]);
  });
  it('keeps the six horses on the plinth, before the car', () => {
    const plinth = s.fabric.parts.find((p) => p.kind === 'box' && p.material === 'stone' && Math.abs(p.at[1] - 23.55) < 0.01)!;
    const z0 = plinth.at[2] - plinth.size[2] / 2, z1 = plinth.at[2] + plinth.size[2] / 2, x1 = plinth.size[0] / 2;
    const horses = (s.clutter ?? []).filter((c) => c.kind === 'horse').flatMap((c) => c.at.map((a) => ({ a, k: c.scale ?? 1 }))).filter(({ a }) => (a[3] ?? 0) > 6);
    expect(horses).toHaveLength(6);
    for (const { a, k } of horses) {
      expect(a[3]).toBeCloseTo(TOP, 3);
      expect(Math.abs(a[0])).toBeLessThan(x1 - 0.3);
      /* turned to face +z, a horse's fore hooves reach 0.64 m ahead of its place and its hind ones 0.72 m behind, at its scale:
         every hoof at least 0.2 m inside the plinth's edge */
      expect(a[1] + 0.64 * k).toBeLessThan(z1 - 0.2);
      expect(a[1] - 0.72 * k).toBeGreaterThan(z0 + 0.2);
    }
  });
  it('casts Glory in bronze, apart from the stone warriors and genii', () => {
    const glory = s.fabric.features?.find((f) => f.kind === 'sculpture' && f.id === 'glory');
    expect(glory && 'material' in glory ? glory.material : undefined).toBe('bronze');
  });
});
