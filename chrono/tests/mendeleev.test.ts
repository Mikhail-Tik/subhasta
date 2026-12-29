import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FIRST, LATER, PAIR } from '../src/mendeleev/elements';
import { lay } from '../src/mendeleev/order';

const rows = (l: ReturnType<typeof lay>): string[] => Array.from({ length: 7 }, (_, r) => l.places.filter((p) => p.row === r).sort((a, b) => a.column - b.column).map((p) => p.sign).join(' '));

describe('Mendeleev: the layout comes from the weights and the kin of 1869', () => {
  it('two rows of the dream: every one finds its kin, sodium goes back to lithium', () => {
    const l = lay(FIRST);
    expect(rows(l)).toEqual(['Li Na', 'Be Mg', 'B Al', 'C Si', 'N P', 'O S', 'F Cl']);
    expect(l.gaps).toEqual([]);
    expect(l.places.find((p) => p.sign === 'Na')).toMatchObject({ row: 0, column: 1 });
  });
  it('arsenic goes down to phosphorus and leaves two empty places, between 65.2 and 75', () => {
    const l = lay([...FIRST, ...LATER]);
    expect(rows(l)).toEqual(['Li Na', 'Be Mg Zn', 'B Al', 'C Si', 'N P As', 'O S Se', 'F Cl Br']);
    expect(l.gaps).toEqual([{ row: 2, column: 2, above: 65.2, below: 75 }, { row: 3, column: 2, above: 65.2, below: 75 }]);
  });
  it('gallium and germanium, once known, fill exactly those two', () => {
    const l = lay([...FIRST, ...LATER, { sign: 'Ga', weight: 69.9, atomicity: 3, hydride: false }, { sign: 'Ge', weight: 72.3, atomicity: 4, hydride: true }]);
    expect(l.gaps).toEqual([]);
    expect(rows(l).slice(2, 4)).toEqual(['B Al Ga', 'C Si Ge']);
  });
  it('tellurium and iodine: the weight argues with the kin, and the kin win', () => {
    const l = lay(PAIR), at = (s: string) => l.places.find((p) => p.sign === s)!;
    expect(at('Te').column).toBe(at('I').column);
    expect([at('Te').row, at('I').row]).toEqual([5, 6]);
    expect(at('Te').against).toBe(true);
  });
  it('a wrong card breaks it: arsenic told as three-atomic without hydrogen would fall to aluminium', () => {
    expect(lay([...FIRST, ...LATER.map((e) => (e.sign === 'As' ? { ...e, hydride: false } : e))]).places.find((p) => p.sign === 'As')!.row).toBe(2);
  });
  it('weights, volumes and kin are those of the checked record', () => {
    const all = JSON.parse(readFileSync(new URL('../../data/research/mendeleev/veshchestva.json', import.meta.url), 'utf8')) as { sign: string; mass1869: number; volume: number | null; atomicity1869: number; hydride1869: string | null }[];
    for (const e of FIRST) {
      const r = all.find((x) => x.sign === e.sign)!;
      expect(Number(String(r.mass1869).replace(',', '.')), e.sign).toBe(e.weight);
      expect(r.atomicity1869, e.sign).toBe(e.atomicity);
      expect(!!r.hydride1869, e.sign).toBe(e.hydride);
      if (e.volume !== null) expect(Math.abs(Number(r.volume) - e.volume) / e.volume, e.sign).toBeLessThan(.02);
    }
  });
});
