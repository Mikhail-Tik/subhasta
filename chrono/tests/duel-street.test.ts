import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { held } from '../src/duel/street/ground';
import type { Place } from '../src/duel/street/load';

const place = JSON.parse(readFileSync(new URL('../src/duel/street/street.json', import.meta.url).pathname, 'utf8')) as Place;
describe('the street by the chain bridge', () => {
  it('has the low noon sun of 27 January 1837 to the south, over the right shoulder', () => {
    const [x, y, z] = place.sun as [number, number, number];
    expect(Math.asin(y) * 180 / Math.PI).toBeCloseTo(14.8, 1); expect(x).toBeGreaterThan(.9); expect(Math.abs(z)).toBeLessThan(.3); expect(Math.hypot(x, y, z)).toBeCloseTo(1, 3);
  });
  it('keeps all that was built: nothing is taken away', () => {
    const names = place.parts.map((p) => p.name);
    for (const n of ['bridge', 'town', 'land', 'ground', 'quay', 'trees', 'sleigh', 'horse', 'driver', 'pushkin', 'me', 'glass']) expect(names).toContain(n);
  });
  it('leads the eye down the street to the cathedral at its end, higher than the houses before it', () => {
    const town = place.parts.find((p) => p.name === 'town')!, land = place.parts.find((p) => p.name === 'land')!;
    expect(town.min[2]).toBeLessThan(-750); expect(town.min[1]! + town.size[1]!).toBeGreaterThan(41); expect(land.min[2]).toBeLessThan(-740);
  });
  it('lets him over the bridge and holds him off posts, horse, chains and the water', () => {
    expect(held(1.9, -20, 1.9, -20)).toEqual([1.9, -20]);                                     // on the roadway
    for (const [x, z] of [[0, 0], [1.6, 6], [3.96, 4.75], [1.75, 8.5]] as const) { const [a, b] = held(x + .05, z, x + 2, z); expect(Math.hypot(a - x, b - z)).toBeGreaterThan(.3); }
    expect(Math.abs(held(5.6, -20, 4.9, -20)[0])).toBeLessThan(5.35);                          // the rail
    expect(held(7.5, -.6, 7.5, .5)[1]).toBeGreaterThanOrEqual(.2);                              // the quay
  });
});
