import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { atoms, balanced, CAUGHT, DRY, FULL, gasProblem, Glass, lying, molar, NAIL, OF, pair, PAIRS, problem, STOCK, Trap, type Stuff, type What } from '../src/lomonosov/pairs';

const ALL = Object.keys(STOCK) as Stuff[];
const mixed = (a: Stuff, x: number, b: Stuff, y: number): Glass => { const g = new Glass(); g.add(a, x); g.add(b, y); return g; };
const weight = (g: Glass): number => (Object.entries(g.lot()) as [What, number][]).reduce((s, [w, n]) => s + n * molar(w), 0);

describe('the free table answers only out of the checked table', () => {
  it('has an answer for each of the twenty-eight pairs, ten with an equation', () => {
    const two = ALL.flatMap((a, i) => ALL.slice(i + 1).map((b) => pair(a, b)));
    expect(two).toHaveLength(28); /* no two sources for these: so the table says «не посчитали» */ const open = (['ammonia iron', 'vitriol carbonate', 'vitriol chalk', 'vitriol lime', 'potash lime'] as const).map((x) => x.split(' ') as [Stuff, Stuff]);
    for (const [a, b] of open) expect(pair(a, b).answer, `${a} ${b}`).toBe('unknown'); expect(two.filter((p) => p.answer === 'unknown')).toHaveLength(open.length);
    expect(two.filter((p) => p.equation)).toHaveLength(10); expect(two.filter((p) => p.answer === 'hidden')).toHaveLength(3); expect(two.filter((p) => p.answer === 'seen')).toHaveLength(7);
  });
  it('says what the checked list of reactions says', () => {
    const book = JSON.parse(readFileSync(new URL('../../data/research/chemistry/reactions.json', import.meta.url), 'utf8')) as { pairs: { a: string; b: string; verdict: string }[] };
    const f: Record<Stuff, string> = { vitriol: 'CuSO4', potash: 'KOH', ammonia: 'NH3', acid: 'HCl', iron: 'Fe', carbonate: 'K2CO3', chalk: 'CaCO3', lime: 'Ca(OH)2' }, as = { seen: 'visible', hidden: 'hidden', silent: 'none' } as const; let n = 0;
    for (const [i, a] of ALL.entries()) for (const b of ALL.slice(i + 1)) { const p = pair(a, b); if (p.answer === 'unknown') continue; const q = book.pairs.find((x) => x.a === f[a] && x.b === f[b] || x.a === f[b] && x.b === f[a])!; expect(q.verdict, `${a} ${b}`).toBe(as[p.answer]); n++; }
    expect(n).toBe(23);
  });
  it('writes only equations whose atoms agree', () => {
    for (const p of Object.values(PAIRS)) if (p.equation) { const q = p.equation; expect(balanced(q, q.left.map((x) => x[1]), q.right.map((x) => x[1]))).toBe(true); expect(balanced(q, q.left.map((x) => x[1] + (x === q.left[0] ? 1 : 0)), q.right.map((x) => x[1]))).toBe(false); }
    expect(atoms([['basic', 1]], [1])).toEqual({ Cu: 2, O: 6, H: 2, S: 1 });
  });
  it('knows the molar masses of the school table', () => {
    const m: Partial<Record<What, number>> = { vitriol: 160, potash: 56, ammonia: 17, acid: 36.5, iron: 56, hydroxide: 98, potassium: 174, green: 152, copper: 64, chloride: 127, salt: 74.5, sal: 53.5, basic: 258, water: 18, carbonate: 138, chalk: 100, lime: 74, gas: 44, calcium: 111 };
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
describe('the grams that leave', () => {
  const run = (g: Glass, s: number): Glass => { for (let i = 0; i < s * 10; i++) g.step(.1); return g; };
  it('lets 4,4 g go out of a tenth of a mole, of potash and of chalk alike', () => {
    for (const k of ['carbonate', 'chalk'] as const) { const g = mixed('acid', 101, k, DRY[k]); expect(g.mass).toBeCloseTo(101 + DRY[k], 6); run(g, 60); expect(g.done).toBe(1); expect(g.gone).toBeCloseTo(4.4, 6); expect(g.look().left).toBeCloseTo(0, 6); expect(g.breath).toBe(0); expect(gasProblem(g)!.told).toContain('2,24 л'); }
  });
  it('is quicker with the powder than with the lump, and never gives back', () => {
    const a = mixed('acid', 101, 'carbonate', DRY.carbonate), b = mixed('acid', 101, 'chalk', DRY.chalk); let was = 999; for (let i = 0; i < 40; i++) { a.step(.1); b.step(.1); expect(a.mass).toBeLessThan(was); was = a.mass; } expect(a.gone).toBeGreaterThan(b.gone * 1.4);
  });
  it('gives less where the acid ends first, and then asks no problem on it', () => { const g = run(mixed('acid', 50, 'chalk', DRY.chalk), 60); expect(g.gone).toBeCloseTo(2.2, 6); expect(g.look().left).toBeCloseTo(.5, 6); expect(gasProblem(g)).toBeNull(); });
  it('turns lime water white with one glass of gas, and clear again with much more', () => {
    const g = run(mixed('acid', 101, 'carbonate', DRY.carbonate), 60), t = new Trap(), cup = lying(g, 258 - g.wet); t.lead(cup); expect(t.white).toBeGreaterThan(.8); expect(cup).toBeLessThan(.1); t.lead(cup); expect(t.cleared).toBe(true); expect(t.white).toBeLessThan(.1); t.fresh(); expect(t.white).toBe(0);
    expect(balanced(CAUGHT, [1, 1], [1, 1])).toBe(true);
  });
  it('clouds lime water with potash', () => { const g = mixed('lime', 100, 'carbonate', DRY.carbonate); expect(g.look().milk).toBeGreaterThan(.9); expect(g.gone).toBe(0); });
});
