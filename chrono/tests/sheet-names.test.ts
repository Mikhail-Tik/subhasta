/* A-34: one rule for the names on every battle's sheet (globe/field.ts): a place's name keeps off the other names, the
   headquarters' flags, the units' blocks and the marks of the other places, tries four sides of its place and stays on the paper;
   a unit's name keeps off the places' marks too. A name with no room is not written: a touch on its place still names it. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync('src/globe/field.ts', 'utf8');

describe('the names on a battle sheet (A-34)', () => {
  it('the places are named after the flags and the blocks are known, and keep off them and off the other places', () => {
    const names = src.indexOf('const marksOf = new Map'), flags = src.indexOf("const flags: string[] = [], busy: Rect[] = []"), blocks = src.indexOf('const blocks: Rect[] = units.map');
    expect(names).toBeGreaterThan(flags);
    expect(names).toBeGreaterThan(blocks);
    expect(src).toContain('const avoid = [...taken, ...keep, ...others(f.id)]');
  });
  it('a name tries four sides and stays on the paper; a unit name keeps off the places', () => {
    expect(src).toMatch(/\[p\[0\] \+ dx, p\[1\], 'start'\], \[p\[0\] - dx, p\[1\], 'end'\]/);
    expect(src).toContain('!paper(box) || against.some');
    expect(src).toContain('...marksOf.values()');
  });
  it('the battle\'s own places (named in its phases, with a story or held) are written always, the villages and works even with no room', () => {
    expect(src).toContain('const key = (f: FieldFeature): boolean =>');
    expect(src).toContain("const passes: Rect[][] = core(f) ? [avoid, [...taken, ...busy], []]");
  });
});
