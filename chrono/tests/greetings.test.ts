/* tests/greetings.test.ts — F-35: the hand that answers the viewer: only where the record gives a gesture, once each time one comes up. */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { course, createGreetings, greetingOf } from '../src/field3d/room/greetings';
import { createHeed, heeded, heedIn } from '../src/field3d/room/heed';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import type { Figure } from '../src/types/sandbox';

const note = { text: '', provenance: [], evidence: 'reconstruction' as const };
const officer: Figure = { id: 'an-officer', space: 'street', dress: 'guard-horse-officer-1812', pose: 'stand', at: [0, 0], turn: 180, note };
const rules = { armed: () => false, named: () => false, seat: 0.4 };
afterEach(() => heedIn(null));

describe('the hand that answers', () => {
  it('goes to the peak once when the viewer comes up, and again only when they come up again', () => {
    const h = createHeed(rules), greet = createGreetings(1812), own = { yaw: 0, pitch: 0, chest: 0, hold: 1 };
    heedIn(h);
    const run = (from: number, to: number, near: boolean): number[] => {
      const seen: number[] = [];
      for (let t = from; t < to; t += 1 / 30) { h.see(near ? { x: 0, z: 1.6, space: 'street', open: new Set(), afoot: true } : null); heeded(officer, own, t); seen.push(greet(officer, t)?.k ?? 0); }
      return seen;
    };
    const first = run(0, 12, true);
    expect(Math.max(...first)).toBeCloseTo(1, 2);
    expect(Math.max(...first.slice(-120))).toBe(0);
    for (let i = 1; i < first.length; i++) expect(Math.abs(first[i]! - first[i - 1]!)).toBeLessThan(0.12);
    run(12, 20, false);
    expect(Math.max(...run(20, 30, true))).toBeCloseTo(1, 2);
  });
  it('is led in and let go smoothly', () => { expect(course(0)).toBe(0); expect(course(1.2)).toBe(1); expect(course(9)).toBe(0); });
  it('is given only by the record of 1812: to no soldier under arms, to no other year', async () => {
    const record = JSON.parse(readFileSync('../data/research/v95/greetings.json', 'utf8')) as { gestures: { id: string; kind: string; mark: string }[] };
    expect(record.gestures.filter((g) => g.kind === 'greeting' && g.mark === 'V').map((g) => g.id).sort()).toEqual(['cap-off-peasants-1812', 'hand-to-peak-officer-1812']);
    let hands = 0;
    for (const [, load] of Object.entries(ROOM_SCENES)) {
      const s = await load();
      for (const f of s.people ?? []) { const g = greetingOf(f, s.year); if (!g) continue; hands++; expect(s.year).toBe(1812); expect(f.dress).toMatch(/officer|^peasant/); }
    }
    expect(hands).toBeGreaterThan(2);
  });
});
