/* BOARD H-3: words written by hand (field3d/room/brush.ts) — every letter the scenes need, inside its box, read from −z, the same each time. */
import { describe, expect, it } from 'vitest';
import { brushed, lineWide, WRITES } from '../src/field3d/room/brush';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

describe('the brush', () => {
  it('writes the Russian capitals of both orthographies, figures and points', () => {
    for (const c of 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯІѢѲѴ0123456789!?.,:-—«»№ ') expect(WRITES.has(c), c).toBe(true);
    expect(() => brushed('Q', 1, 1)).toThrow();
  });
  it('fits the line into its box, looks to the reader and is the same every time', () => {
    const a = brushed('НЕ СТРѢЛЯЙТЕ', 3.3, 0.32), b = brushed('НЕ СТРѢЛЯЙТЕ', 3.3, 0.32);
    expect(a.pos).toEqual(b.pos); expect(a.pos.length / 9).toBeLessThan(2500);
    let left = 9, right = -9, top = -9, foot = 9;
    for (let i = 0; i < a.pos.length; i += 3) { left = Math.min(left, a.pos[i]!); right = Math.max(right, a.pos[i]!); foot = Math.min(foot, a.pos[i + 1]!); top = Math.max(top, a.pos[i + 1]!); expect(Number.isFinite(a.pos[i]!)).toBe(true); }
    expect(right - left).toBeLessThan(3.4); expect(right - left).toBeCloseTo(lineWide('НЕ СТРѢЛЯЙТЕ') * a.tall, 1);
    expect(top).toBeLessThan(0.32 * 1.25); expect(foot).toBeGreaterThan(-0.12);
    for (let i = 0; i < a.pos.length; i += 9) { const [x0, y0, , x1, y1, , x2, y2] = a.pos.slice(i, i + 9) as unknown as number[]; expect((x1! - x0!) * (y2! - y0!) - (y1! - y0!) * (x2! - x0!)).toBeLessThanOrEqual(1e-9); }
    /* read from −z the first letter stands at +x */
    const one = brushed('Г.', 1, 1); expect(one.pos.filter((_, i) => i % 3 === 0).slice(0, 9).every((x) => x > 0)).toBe(true);
  });
  it('knows every word the scenes write', async () => {
    let n = 0;
    for (const load of Object.values(ROOM_SCENES)) for (const p of (await load()).fabric.parts) if (p.kind === 'lettering') { n++; expect(p.words!.length).toBeGreaterThan(0); expect(() => brushed(p.words!, p.size[0], p.size[1], p.bold)).not.toThrow(); }
    expect(n).toBeGreaterThan(4);
  });
});
