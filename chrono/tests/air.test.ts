import { describe, expect, it } from 'vitest';
import { airAt, poolFloor } from '../src/core/air';
import battles from '../src/data/eras/1812/battles.generated.json';
import type { TacticalBattle } from '../src/types/chronoglobe';

const borodino = (): TacticalBattle => (battles as unknown as TacticalBattle[]).find((b) => b.id === 'borodino')!;

describe('the air of Borodino (schema 2.2)', () => {
  it('has the morning fog as documented, with the report of 27 August among its sources', () => {
    const fog = borodino().atmosphere!.find((a) => a.id === 'fog-morning-26')!;
    expect(fog.kind).toBe('fog');
    expect(fog.evidence).toBe('documented');
    expect(fog.provenance.length).toBeGreaterThanOrEqual(3);
    expect(fog.provenance.some((p) => p.citationDetail.includes('№ 89') && p.citationDetail.includes('с. 101'))).toBe(true);
  });
  it('labels what only the novel says as mentioned', () => {
    const rain = borodino().atmosphere!.find((a) => a.id === 'rain-evening-26')!;
    expect(rain.evidence).toBe('mentioned');
    expect(rain.provenance).toHaveLength(1);
  });
  it('is a function of the minute: full between from and to, nothing long before or after, the same on every call', () => {
    const b = borodino();
    expect(airAt(b, 5 * 60).fog).toBeCloseTo(1, 6);           // 05:00 on the battle's day
    expect(airAt(b, 2 * 60).fog).toBe(0);                      // 02:00: not yet
    expect(airAt(b, 7 * 60 + 30).fog).toBe(0);                 // 07:30: gone
    const a = airAt(b, 6 * 60 + 30), c = airAt(b, 6 * 60 + 30);
    expect(a.fog).toBeGreaterThan(0); expect(a.fog).toBeLessThan(1); expect(a.fog).toBe(c.fog);
    expect(airAt(b, 12 * 60).smoke).toBeGreaterThan(0);
    expect(airAt(b, 19 * 60 + 30).haze).toBeGreaterThan(0.5);
    expect(airAt(b, -24 * 60 + 30).rain).toBeGreaterThan(0);  // the night after Shevardino: the day before's midnight
  });
  it('lists the spans in the air at a minute, thickest first', () => {
    const now = airAt(borodino(), 20 * 60);
    expect(now.spans.map((s) => s.span.id)).toContain('haze-evening-26');
    for (let i = 1; i < now.spans.length; i++) expect(now.spans[i - 1]!.k).toBeGreaterThanOrEqual(now.spans[i]!.k);
  });
});

describe('the floor the fog lies on', () => {
  it('fills a valley and leaves the heights above it', () => {
    const cols = 41, rows = 3, h = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) h[j * cols + i] = Math.abs(i - 20) * 2;   // a V-shaped valley, floor at 0
    const f = poolFloor(h, cols, rows, 30, 30, 300, 60);
    expect(f[1 * cols + 20]!).toBeLessThan(4);                  // at the stream: about the stream's height
    expect(h[1 * cols + 0]! - f[1 * cols + 0]!).toBeGreaterThan(15);   // the far rim stands well above the floor
    const g = poolFloor(h, cols, rows, 30, 30, 300, 60);
    expect(Array.from(g)).toEqual(Array.from(f));               // deterministic
  });
});
