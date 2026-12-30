import * as T from 'three';
import { describe, expect, it } from 'vitest';
import raw from '../src/lomonosov/bench.json';
import { ROOM_LINES } from '../src/lomonosov/card';
import { BOOKS, study } from '../src/lomonosov/study';
import { DESK, HEARTH, Walk } from '../src/lomonosov/walk';

/* The laboratory as a place: one can go into the study and find the way back, and nothing in it passes for more than is known. */
const bench = raw as unknown as { places: { books: Record<string, number[]> }; parts: { set: string; kind: string }[] };
const go = (w: Walk, x: number, z: number, face: 'desk' | null = null): number => { w.walkTo(x, z, face); let t = 0; for (; t < 60 && w.going; t += 1 / 60) w.step(1 / 60, t, true); return t; };

describe('the room round the table', () => {
  for (const [name, seat] of [['the table of 1756', DESK], ['the hearth', HEARTH]] as const) {
    it(`from ${name} into the study and back`, () => {
      const w = new Walk(seat);
      expect(go(w, 3.6, -9.7)).toBeLessThan(40);
      expect(w.reached).toBe(true); expect(w.body.y).toBeLessThan(-9.2);
      expect(go(w, seat.x, seat.z, 'desk')).toBeLessThan(40);
      expect(w.reached).toBe(true); expect(w.body.distanceTo(new T.Vector2(seat.x, seat.z))).toBeLessThan(.1);
    });
    it(`from the door to the yard to ${name}`, () => {
      const w = new Walk(seat); w.body.set(8.4, -1.9);
      expect(go(w, seat.x, seat.z, 'desk')).toBeLessThan(40);
      expect(w.reached).toBe(true);
    });
  }
  it('walls are not walked through', () => {
    const w = new Walk(HEARTH); w.body.set(5.5, -7.3);
    w.walkTo(5.5, -7.3); w.yaw = 0; w.keys.add('KeyW');
    for (let i = 0; i < 300; i++) w.step(1 / 60, i / 60, true);
    expect(w.body.y).toBeGreaterThan(-7.6);
  });
  it('every book told of stands on the shelf, and the other way round', () => { expect(Object.keys(bench.places.books).sort()).toEqual(Object.keys(BOOKS).sort()); });
  it('every thing of the room says where it is known from, or that it is ours', () => {
    const said: Record<string, string> = {}, w = new Walk(HEARTH);
    study((id, _at, _r, _what, line) => { said[id] = line; }, w, bench.places.books);
    for (const id of ['micro', 'chest', 'jars', 'garden', 'garden2', 'garden3', 'yard', 'yard2', 'steps', 'board', 'tub', 'desk2', 'bookshelf']) expect(said[id], id).toMatch(/реконструкция|придумали|наши|макет|в описях не нашлось/);
    expect(ROOM_LINES.filter((l) => l.includes('реконструкция')).length).toBeGreaterThanOrEqual(4);
    expect(ROOM_LINES.join(' ')).toMatch(/[Зз]еркала/); expect(ROOM_LINES.join(' ')).not.toContain('—');
  });
  it('the study has light and maps of its own', () => { expect(bench.parts.some((p) => p.set === 'c' && p.kind === 'solid')).toBe(true); });
});
