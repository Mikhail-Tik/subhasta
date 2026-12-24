import { describe, expect, it } from 'vitest';
import { seenAcross } from '../src/field3d/room/sightline';
import type { RoomSpace } from '../src/types/sandbox';

const space = (id: string, kind: RoomSpace['kind'], doors: RoomSpace['doors']): RoomSpace =>
  ({ id, name: id, kind, bounds: [0, 1, 0, 1], ceiling: 3, eye: [0, 1.7, 0], aim: [0, 1.7, -1], fov: 60, doors });

describe('a gold point across a wall (U-16)', () => {
  const izba = space('izba', 'interior', [{ to: 'seni', at: [0, -3], label: 'В сени' }]);
  const seni = space('seni', 'interior', [{ to: 'izba', at: [0, -3.6], label: 'В избу' }]);
  const street = space('street', 'street', [{ to: 'yard', at: [5, 0], label: 'Во двор' }]);
  const yard = space('yard', 'yard', [{ to: 'street', at: [5, 0], label: 'На улицу' }]);
  it('is seen in its own space and between two open spaces', () => {
    expect(seenAcross([0, 0], [3, 3], izba, izba)).toBe(true);
    expect(seenAcross([0, 0], [9, 9], street, yard)).toBe(true);
  });
  it('from a room is seen only through its door', () => {
    expect(seenAcross([0, 0], [0, -5], izba, seni)).toBe(true);
    expect(seenAcross([0, 0], [3, -5], izba, seni)).toBe(false);
    expect(seenAcross([2, 0], [2, -5], izba, seni)).toBe(false);
  });
  it('from the doorstep of a room is seen out through the doorway only, not behind the wall on either hand (F-41)', () => {
    /* the eye on the room's own door mark (as Tarutino's izba opens), the door's other mark 0.6 m beyond it */
    expect(seenAcross([0, -3], [0, -6], izba, seni)).toBe(true);
    expect(seenAcross([0, -3], [0.6, -5.5], izba, seni)).toBe(true);
    expect(seenAcross([0, -3], [4, -3.5], izba, seni)).toBe(false);
    expect(seenAcross([0, -3], [-4, -2], izba, seni)).toBe(false);
  });
  it('is not seen from a room with no door to that space', () => {
    expect(seenAcross([0, 0], [0, -5], izba, space('loft', 'interior', []))).toBe(false);
  });
});
