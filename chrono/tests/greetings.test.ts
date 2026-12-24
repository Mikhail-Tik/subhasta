/* tests/greetings.test.ts — F-35: the hand that answers the viewer: only where the record gives a gesture, once each time one comes up. */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { answer, course, createGreetings, greetingOf, TO_CAP, type Kind } from '../src/field3d/room/greetings';
import { createHeed, heeded, heedIn } from '../src/field3d/room/heed';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { DRESSES } from '../src/field3d/room/people';
import { bonesOf, gripOf, hatOf, led, SHOULDER, upright } from '../src/field3d/room/skeleton';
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
      for (let t = from; t < to; t += 1 / 30) { h.see(near ? { x: 0, z: 1.6, space: 'street', open: new Set(), afoot: true } : null); heeded(officer, own, t); seen.push(greet(officer, t)?.over[0]?.k ?? 0); }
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
  it('takes the hat off and puts it back: no part jumps, and the hat is in the hand only while the hand is at it or carries it', () => {
    for (const kind of ['cap-off', 'hat-raised', 'hat-bow', 'cap-down', 'bow', 'peak'] as Kind[]) {
      let before = [0, 0], off = 0, turns = 0;
      for (let a = 0; a < 9; a += 1 / 60) {
        const g = answer(kind, a), k = [g?.over[0]?.k ?? 0, g?.over[1]?.k ?? 0];
        k.forEach((x, i) => expect(Math.abs(x - before[i]!)).toBeLessThan(0.1));
        if ((g?.off ?? 0) !== off) { turns++; off = g?.off ?? 0; expect(k[0]).toBeGreaterThan(0.97); expect(k[1]).toBeLessThan(0.02); }
        if (k[1]! > 0) expect(off).toBe(1);
        before = k;
      }
      expect(turns).toBe(kind === 'bow' || kind === 'peak' ? 0 : 2);
      expect(answer(kind, 9)).toBeNull();
    }
  });
  it('keeps the hat where it was as the hand takes hold of it, whatever way the head is turned', () => {
    const grip = gripOf(TO_CAP.right!, 1.02, SHOULDER.man), st = upright({ yaw: 0.5, nod: -0.15, lean: 0.06 }), b = bonesOf(st, { ankles: [[-0.09, 0.08, 0, 0], [0.09, 0.08, 0, 0]], yaws: [0, 0] }, 1.02, SHOULDER.man);
    led(b, 1, TO_CAP.right!, 1, 1.02, SHOULDER.man);
    const on = hatOf(b, grip, 1.02, 0), held = hatOf(b, grip, 1.02, 1);
    held.t.forEach((x, i) => expect(x).toBeCloseTo(on.t[i]!, 2)); expect(Math.abs(held.q.reduce((n, x, i) => n + x * on.q[i]!, 0))).toBeGreaterThan(0.999);
  });
  it('is given only by the record: in its scenes, to no one under arms, to nobody where people mourn or are shot at', async () => {
    const record = JSON.parse(readFileSync('../data/research/v95/greetings.json', 'utf8')) as { gestures: { id: string; kind: string; scenes?: string[] }[]; reconstructed: { scenes: string[] }[] };
    const told = new Set([...record.gestures.filter((g) => g.kind === 'greeting'), ...record.reconstructed].flatMap((g) => g.scenes ?? [])), seen = new Map<Kind, number>();
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load();
      for (const f of s.people ?? []) { const g = greetingOf(f, s.year, id); if (!g) continue; seen.set(g, (seen.get(g) ?? 0) + 1); expect(s.year === 1812 || told.has(id), id).toBe(true); expect(DRESSES[f.dress].extras.includes('musket')).toBe(false); }
      if (/khodynka|bloody-sunday|ipatiev|01-11|1917|1918/.test(id)) for (const f of s.people ?? []) expect(greetingOf(f, s.year, id)).toBeNull();
    }
    for (const k of ['hat-raised', 'hat-bow', 'cap-down'] as Kind[]) expect(seen.get(k), k).toBeGreaterThan(1);
    expect(seen.get('cap-off')).toBeGreaterThan(15); expect(seen.get('bow')).toBeGreaterThan(4); expect(seen.get('peak')).toBeGreaterThan(0);
  });
  it('tells the estates of 1812 apart: a peasant, a warrior of the militia, a gentleman, an officer (H-22)', () => {
    const one = (o: Partial<Figure>): Kind | null => greetingOf({ ...officer, ...o } as Figure, 1812, 'tarutino-1812');
    expect(one({ id: 'coachman', dress: 'peasant-19c' })).toBe('cap-off');
    expect(one({ dress: 'militia-1812', wears: { kit: 'off' } })).toBe('cap-down'); expect(one({ dress: 'militia-1812' })).toBeNull();
    expect(one({ dress: 'frockcoat-19c', wears: { hat: 'tophat' } })).toBe('hat-bow'); expect(one({ dress: 'militia-1812', wears: { kit: 'off', sabre: true } })).toBe('hat-bow');
    expect(one({})).toBe('peak');
  });
});
