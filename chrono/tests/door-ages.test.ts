import { expect, it } from 'vitest';
import { fili1812 } from '../src/data/eras/timemachine/fili-1812';
import { tarutino1812 } from '../src/data/eras/timemachine/tarutino-1812';
import { maloyaroslavets1812 } from '../src/data/eras/timemachine/maloyaroslavets-1812';
import { pick, soldierOf } from '../src/field3d/room/peoples';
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

it('uses the six ages in the scenes without rerolling the soldiers or the tilt of their shakos', () => {
  for (const [scene, name, years] of [
    [fili1812, 'pair-1', 41], [fili1812, 'pair-2', 22],
    [tarutino1812, 'sentry-1', 37], [tarutino1812, 'sentry-2', 24],
    [maloyaroslavets1812, 'bivouac-4', 42], [maloyaroslavets1812, 'bivouac-1', 25],
  ] as const) {
    const person = inScene(scene.id, scene.people!).find(f => f.id === `${scene.id}/${name}`)!;
    const drawn = soldierOf({ id: person.id, dress: person.dress })!;
    const fixed = soldierOf(person)!;
    expect(person.years).toBe(years);
    expect(fixed.years).toBe(years);
    expect(20 + 50 * looksOf(person)!.old).toBeCloseTo(years);
    for (const key of ['height', 'complexion', 'eyes', 'hair', 'nose', 'moustache', 'stubble', 'tilt'] as const) {
      expect(fixed[key], person.id + ' ' + key).toEqual(drawn[key]);
    }
    expect(soldierOf({ ...person, years: undefined })).toEqual(drawn);
  }
});

it('keeps the age-band draw identical for numbered weights, including empty bands and boundaries', () => {
  for (const weights of [[30, 35, 25, 10], [0, 1, 0, 2, 1, 0], [1, 1, 1]]) {
    const indexed = Object.fromEntries(weights.map((x, i) => [String(i), x]));
    for (let i = 0; i <= 1200; i++) {
      expect(pick(weights, i / 1200)).toBe(pick(indexed, i / 1200));
    }
  }
});
