import { describe, expect, it } from 'vitest';
import { atoms, balanced, FULL, Glass, molar, NAIL, OF, pair, PAIRS, problem, STOCK, type Stuff, type What } from '../src/lomonosov/pairs';

const ALL = Object.keys(STOCK) as Stuff[];
const mixed = (a: Stuff, x: number, b: Stuff, y: number): Glass => { const g = new Glass(); g.add(a, x); g.add(b, y); return g; };
const weight = (g: Glass): number => (Object.entries(g.lot()) as [What, number][]).reduce((s, [w, n]) => s + n * molar(w), 0);

describe('the free table answers only out of the checked table', () => {
  it('has an answer for each of the ten pairs, six with an equation', () => {
    const two = ALL.flatMap((a, i) => ALL.slice(i + 1).map((b) => pair(a, b)));
    expect(two).toHaveLength(10); /* ammonia with iron: one indirect source, so it says «не посчитали» */ expect(two.filter((p) => p.answer === 'unknown')).toHaveLength(1); expect(pair('ammonia', 'iron').answer).toBe('unknown');
    expect(two.filter((p) => p.equation)).toHaveLength(6); expect(two.filter((p) => p.answer === 'silent')).toHaveLength(3); expect(two.filter((p) => p.answer === 'hidden')).toHaveLength(2);
  });
  it('writes only equations whose atoms agree', () => {
    for (const p of Object.values(PAIRS)) if (p.equation) { const q = p.equation; expect(balanced(q, q.left.map((x) => x[1]), q.right.map((x) => x[1]))).toBe(true); expect(balanced(q, q.left.map((x) => x[1] + (x === q.left[0] ? 1 : 0)), q.right.map((x) => x[1]))).toBe(false); }
    expect(atoms([['basic', 1]], [1])).toEqual({ Cu: 2, O: 6, H: 2, S: 1 });
  });
  it('knows the molar masses of the school table', () => {
    const m: Partial<Record<What, number>> = { vitriol: 160, potash: 56, ammonia: 17, acid: 36.5, iron: 56, hydroxide: 98, potassium: 174, green: 152, copper: 64, chloride: 127, salt: 74.5, sal: 53.5, basic: 258, water: 18 };
    for (const [w, x] of Object.entries(m)) expect(molar(w as What), OF[w as What].says).toBe(x);
  });
});
describe('the glass', () => {
  it('counts the worked case of the script: 50 g of 16 % and 100 g of 8,4 % give 4,9 g', () => {
    const g = mixed('vitriol', 50, 'potash', 100), o = g.lot(), p = problem(g)!;
    expect(o.hydroxide! * 98).toBeCloseTo(4.9, 6); expect(o.potassium! * 174).toBeCloseTo(8.7, 6); expect(o.vitriol).toBe(0); expect(o.potash! * 56).toBeCloseTo(2.8, 6);
    expect(p.ends).toBe('vitriol'); expect(p.mass).toBeCloseTo(4.9, 6); expect(p.told).toContain('4,9 г'); expect(g.mass).toBe(150);
  });
  it('loses nothing but the gas, whatever is poured', () => {
    for (const a of ALL) for (const b of ALL) if (a !== b) for (const [x, y] of [[20, 90], [70, 15], [50, 50], [3, 120]] as const) {
      const g = mixed(a, x, b, y), was = weight(g); for (let i = 0; i < 40; i++) g.step(1);
      const dry = (g.in[a]! * STOCK[a].share) + (g.in[b]! * STOCK[b].share); expect(weight(g), `${a} ${b}`).toBeCloseTo(dry, 6); void was;
      expect(g.mass).toBeCloseTo(g.put - g.gone, 9);
    }
  });
  it('gets lighter where hydrogen leaves', () => { const g = mixed('iron', NAIL, 'acid', 100); for (let i = 0; i < 120; i++) g.step(1); expect(g.gone).toBeCloseTo(.2, 3); expect(g.mass).toBeCloseTo(105.4, 3); });
  it('throws the sediment down with a little ammonia and takes it back with much', () => {
    const at = (r: number): number => mixed('vitriol', 50, 'ammonia', .05 * r * 17 / STOCK.ammonia.share).look().down;
    expect(at(.5)).toBeGreaterThan(2); expect(at(1)).toBeGreaterThan(at(.5)); expect(at(2.5)).toBeLessThan(at(1)); expect(at(4.2)).toBe(0); expect(mixed('vitriol', 50, 'ammonia', 105).look().deep).toBeGreaterThan(.2);
  });
  it('shows the unseen reaction by the indicator alone', () => {
    const g = mixed('potash', 50, 'acid', 10); g.drops = 2; expect(g.look().crimson).toBe(1); g.add('acid', 60); expect(g.look().crimson).toBe(0);
    const c = mixed('vitriol', 40, 'potash', 40); expect(c.tint).toBe('unknown');
  });
  it('does not guess at a third thing, and runs over with nothing', () => {
    const g = mixed('vitriol', 50, 'potash', 50); expect(g.takes('acid')).toBe('unknown'); g.add('acid', 20); expect(g.mass).toBe(100);
    g.add('potash', 500); expect(g.wet).toBe(FULL); expect(g.takes('potash')).toBe('full'); g.empty(); expect(g.mass).toBe(0); expect(g.takes('acid')).toBe('yes');
  });
});
