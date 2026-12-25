/* BOARD L-71: Moscow of 1812 seen from Fili is the town of the Poklonnaya scene from another place, and the country stands round the village. */
import { describe, expect, it } from 'vitest';
import { fili1812 } from '../src/data/eras/timemachine/fili-1812';
import { HILL, MOSCOW_FROM_HILL, moscowFrom } from '../src/data/eras/timemachine/moscow-view-1812';
import type { SkylineItem } from '../src/types/sandbox';

const D2R = Math.PI / 180, FILI: [number, number] = [55.7395, 37.5137];
const bell = (items: SkylineItem[]) => items.find((it) => it.type === 'bell-tower' && it.height === 81)! as Extract<SkylineItem, { type: 'bell-tower' }>;
const xz = (b: number, d: number): [number, number] => [Math.sin(b * D2R) * d, -Math.cos(b * D2R) * d];

describe('Moscow from Fili', () => {
  const there = moscowFrom(FILI, -2);
  it('has every church, wall and quarter of the town, on the scene’s own ground', () => {
    const town = MOSCOW_FROM_HILL.filter((it) => it.type !== 'ground');
    expect(there.length).toBe(town.length - 1); /* Fili itself is under one's feet */
    expect(there.every((it) => it.base === -2)).toBe(true);
    for (const type of ['onion-church', 'walls', 'bell-tower', 'hills'] as const) expect(there.filter((it) => it.type === type).length).toBe(town.filter((it) => it.type === type).length);
  });
  it('puts each of them where it stands: the same point of the land from both places', () => {
    const e = (FILI[1] - HILL[1]) * 111320 * Math.cos(HILL[0] * D2R), n = (FILI[0] - HILL[0]) * 111320;
    const a = MOSCOW_FROM_HILL.filter((it) => it.type === 'onion-church' || it.type === 'bell-tower'), b = there.filter((it) => it.type === 'onion-church' || it.type === 'bell-tower');
    a.forEach((it, i) => { const p = xz(it.bearing as number, it.distance as number), q = xz(b[i]!.bearing as number, b[i]!.distance as number); expect(Math.hypot(q[0] + e - p[0], q[1] - n - p[1])).toBeLessThan(1); });
    expect(bell(there).distance).toBeGreaterThan(6400); expect(bell(there).distance).toBeLessThan(6800); expect(bell(there).bearing).toBeGreaterThan(75); expect(bell(there).bearing).toBeLessThan(83);
  });
  it('keeps the quarters whole: each sector as wide as it is seen, none through the north', () => {
    for (const it of there) if (Array.isArray(it.bearing)) { expect(it.bearing[1] - it.bearing[0]).toBeGreaterThan(5); expect(it.bearing[1] - it.bearing[0]).toBeLessThan(90); }
  });
  it('is on the scene’s horizon with the fields and the bivouac, and the scene says what of it is ours', () => {
    const items = fili1812.fabric.features!.flatMap((f) => (f.kind === 'skyline' ? f.items : []));
    expect(items.some((it) => it.type === 'ground')).toBe(true);
    const fires = items.filter((it) => it.type === 'blaze'); expect(fires.length).toBe(30);
    for (const f of fires) { expect(f.bearing).toBeGreaterThan(105); expect(f.bearing).toBeLessThan(210); expect(f.distance).toBeGreaterThan(500); }
    expect(fili1812.fabric.reconstructed!.some((t) => t.includes('дымы бивака дальше'))).toBe(true);
  });
});
