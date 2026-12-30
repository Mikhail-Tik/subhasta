/* The chemistry of the project (data/research/chemistry): a formula reaches the screen only from this record, and the record answers for
   itself. Atoms and charge balance on both sides; every verdict of the table of twelve substances has two sources by different hands and
   the agreement of two readers, or the table says «не посчитали»; what the solubility of the salts and the row of the metals foretell is
   what the record says; the answers of the exam's tasks are reckoned anew, and no mass is lost on the way. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

interface Reaction { id: string; a: string; b: string; mol?: string[]; ion?: string[]; see: string; note?: string; sources: { id: string; place: string }[] }
interface Pair extends Reaction { verdict: 'visible' | 'hidden' | 'none' | 'uncounted'; first: string; second: string; exam?: boolean }
interface Sheet { id: string; grade: number; equation: string; ion?: string; exam: string[]; given: { of: string; grams?: number; solution?: number; share?: number; litres?: number }; ask: string; answer: number; unit: string }
const read = <T>(f: string): T => JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'research', 'chemistry', f), 'utf8')) as T;
const book = read<{ pairs: Pair[]; reactions: Reaction[]; sources: Record<string, { title: string; url: string }> }>('reactions.json');
const sheets = read<{ sheets: Sheet[] }>('sheets.json').sheets;

type Count = Record<string, number>;
/** «2Cu^2+», «K[Al(OH)4]», «CuSO4»: the atoms of one formula, and its charge under «±» */
function atoms(formula: string): Count {
  const [body, charge] = formula.split('^') as [string, string?];
  let i = 0;
  const group = (): Count => {
    const out: Count = {};
    const add = (c: Count, n: number): void => { for (const k in c) out[k] = (out[k] ?? 0) + c[k]! * n; };
    const digits = (): number => { let s = ''; while (/\d/.test(body[i] ?? '')) s += body[i++]; return s ? Number(s) : 1; };
    while (i < body.length && !')]'.includes(body[i]!)) {
      if ('(['.includes(body[i]!)) { i++; const c = group(); if (!')]'.includes(body[i] ?? ' ')) throw new Error(`an open bracket in ${formula}`); i++; add(c, digits()); }
      else {
        const m = /^[A-Z][a-z]?/.exec(body.slice(i));
        if (!m) throw new Error(`cannot read ${formula} at ${i}`);
        i += m[0].length; add({ [m[0]]: 1 }, digits());
      }
    }
    return out;
  };
  const out = group();
  if (i !== body.length) throw new Error(`cannot read ${formula}`);
  if (charge) { const m = /^(\d*)([+-])$/.exec(charge); if (!m) throw new Error(`the charge of ${formula}`); out['±'] = Number(m[1] || 1) * (m[2] === '+' ? 1 : -1); }
  return out;
}
type Term = { n: number; f: string };
const side = (s: string): Term[] => s.split(' + ').map((t) => { const m = /^(\d*)(.+)$/.exec(t.trim())!; return { n: Number(m[1] || 1), f: m[2]! }; });
const halves = (eq: string): [Term[], Term[]] => { const p = eq.split(' = '); if (p.length !== 2) throw new Error(eq); return [side(p[0]!), side(p[1]!)]; };
const total = (ts: Term[]): Count => { const c: Count = {}; for (const { n, f } of ts) { const a = atoms(f); for (const k in a) c[k] = (c[k] ?? 0) + a[k]! * n; } for (const k in c) if (!c[k]) delete c[k]; return c; };

/** the atomic masses as the school rounds them */
const M: Count = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 64, Zn: 65, Br: 80, Ag: 108, Ba: 137 };
const molar = (f: string): number => Object.entries(atoms(f)).reduce((s, [k, n]) => { if (k === '±') return s; if (!M[k]) throw new Error(`no mass of ${k}`); return s + M[k]! * n; }, 0);

const all = [...book.pairs, ...book.reactions];
const TWELVE = ['CuSO4', 'FeSO4', 'KAl(SO4)2', 'KOH', 'K2CO3', 'NH3', 'HCl', 'CaCO3', 'Fe', 'Cu', 'Ca(OH)2', 'BaCl2'];
/** the ions the dissolved ones bring; and which pairs of ions fall out of a dilute solution (the solubility tables kuzm, pyrko; OpenStax, table 4.1) */
const IONS: Record<string, [string[], string[]]> = {
  CuSO4: [['Cu'], ['SO4']], FeSO4: [['Fe'], ['SO4']], 'KAl(SO4)2': [['K', 'Al'], ['SO4']], KOH: [['K'], ['OH']], K2CO3: [['K'], ['CO3']],
  NH3: [['NH4'], ['OH']], HCl: [['H'], ['Cl']], 'Ca(OH)2': [['Ca'], ['OH']], BaCl2: [['Ba'], ['Cl']],
};
const FALLS = new Set(['Cu OH', 'Fe OH', 'Al OH', 'Cu CO3', 'Fe CO3', 'Al CO3', 'Ca CO3', 'Ba CO3', 'Ba SO4']);
const ROW = ['K', 'Ba', 'Ca', 'Al', 'Fe', 'H', 'Cu'];   // the row of the metals, the active first (gab9, p. 38; CK-12, 11.8)

describe('the chemistry of the project', () => {
  it('reads formulas', () => {
    expect(atoms('K[Al(OH)4]')).toEqual({ K: 1, Al: 1, O: 4, H: 4 });
    expect(atoms('SO4^2-')).toEqual({ S: 1, O: 4, '±': -2 });
    expect(molar('CuSO4')).toBe(160);
    expect(() => atoms('Cu(OH')).toThrow();
    expect(total(side('2Cu + O2'))).not.toEqual(total(side('CuO')));
  });

  it('balances every equation, atom by atom and by charge', () => {
    let n = 0;
    for (const r of all) for (const eq of [...(r.mol ?? []), ...(r.ion ?? [])]) { const [l, p] = halves(eq); expect(total(l), `${r.id}: ${eq}`).toEqual(total(p)); n++; }
    for (const s of sheets) for (const eq of [s.equation, ...(s.ion ? [s.ion] : [])]) { const [l, p] = halves(eq); expect(total(l), `${s.id}: ${eq}`).toEqual(total(p)); n++; }
    expect(n).toBeGreaterThan(100);
  });

  it('has every pair of the twelve once, with an answer', () => {
    const want = TWELVE.flatMap((_, i) => TWELVE.slice(i + 1).map((_b, j) => `${i + 1}-${i + j + 2}`));
    expect(book.pairs.map((p) => p.id).sort()).toEqual(want.sort());
    for (const p of book.pairs) {
      const [i, j] = p.id.split('-').map(Number) as [number, number];
      expect([p.a, p.b], p.id).toEqual([TWELVE[i - 1], TWELVE[j - 1]]);
      expect(!!p.mol?.length, p.id).toBe(p.verdict === 'visible' || p.verdict === 'hidden');
      if (p.verdict === 'uncounted') expect(p.note, `${p.id}: why it is not counted`).toBeTruthy();
    }
  });

  it('answers only where two sources and two readers agree', () => {
    for (const r of all) {
      for (const s of r.sources) { expect(book.sources[s.id], `${r.id}: ${s.id}`).toBeDefined(); expect(s.place, r.id).toBeTruthy(); }
      if ((r as Pair).verdict === 'uncounted') continue;
      expect(new Set(r.sources.map((s) => s.id)).size, `${r.id}: two sources`).toBeGreaterThanOrEqual(2);
    }
    for (const p of book.pairs) {
      if (p.verdict === 'uncounted') continue;
      expect(p.first, p.id).toBe(p.verdict);
      /* the one pair the readers put differently: the precipitate is seen by both, what it is made of is disputed — so not for the exam */
      if (p.second !== p.verdict) { expect(p.exam, p.id).toBe(false); expect(p.note, p.id).toBeTruthy(); }
    }
    for (const s of Object.values(book.sources)) { expect(s.url).toMatch(/^https:\/\//); expect(s.url).not.toMatch(/wiki(pedia|source|media)/i); }
  });

  it('says what the solubility of the salts foretells', () => {
    for (const p of book.pairs) {
      const a = IONS[p.a], b = IONS[p.b];
      if (!a || !b || p.verdict === 'uncounted') continue;
      const falls = [...a[0].flatMap((c) => b[1].map((x) => `${c} ${x}`)), ...b[0].flatMap((c) => a[1].map((x) => `${c} ${x}`))].some((k) => FALLS.has(k));
      const acid = p.a === 'HCl' || p.b === 'HCl', other = acid ? (p.a === 'HCl' ? b : a) : null;
      const gas = !!other?.[1].includes('CO3'), water = !!other?.[1].includes('OH');
      expect(p.verdict, `${p.a} + ${p.b}`).toBe(falls || gas ? 'visible' : water ? 'hidden' : 'none');
    }
  });

  it('says what the row of the metals foretells', () => {
    for (const p of book.pairs) {
      const metal = p.b === 'Fe' || p.b === 'Cu' ? p.b : p.a === 'Fe' || p.a === 'Cu' ? p.a : null, salt = metal === p.b ? p.a : p.b;
      const ions = IONS[salt];
      if (!metal || !ions || p.verdict === 'uncounted' || ions[1].includes('OH')) continue;
      const goes = ions[0].some((c) => ROW.includes(c) && ROW.indexOf(metal) < ROW.indexOf(c));
      expect(p.verdict, `${metal} + ${salt}`).toBe(goes ? 'visible' : 'none');
    }
  });

  it('reckons the answers of the tasks anew, and loses no mass', () => {
    for (const s of sheets) {
      const [l, p] = halves(s.equation), g = s.given;
      const from = [...l, ...p].find((t) => t.f === g.of), to = [...l, ...p].find((t) => t.f === s.ask);
      expect(from, `${s.id}: ${g.of}`).toBeDefined(); expect(to, `${s.id}: ${s.ask}`).toBeDefined();
      const moles = g.litres !== undefined ? g.litres / 22.4 : ((g.grams ?? g.solution!) * (g.share ?? 1)) / molar(g.of);
      const out = (moles / from!.n) * to!.n * (s.unit === 'л' ? 22.4 : molar(s.ask));
      expect(out, s.id).toBeCloseTo(s.answer, 6);
      const mass = (ts: Term[]): number => ts.reduce((m, t) => m + t.n * molar(t.f), 0);
      expect(mass(l), s.id).toBeCloseTo(mass(p), 9);
      expect(s.exam.length, s.id).toBeGreaterThan(0);
      for (const e of s.exam) expect(e).toMatch(/^(ОГЭ ([1-9]|1\d|2[0-3])|ЕГЭ ([1-9]|[12]\d|3[0-4]))$/);
      expect([8, 9, 10, 11]).toContain(s.grade);
    }
  });

  it('gives a sheet no equation the record does not hold', () => {
    const known = new Set(all.flatMap((r) => (r as Pair).verdict === 'uncounted' || (r as Pair).exam === false ? [] : (r.mol ?? []).map((q) => q.replace(/Na/g, 'K'))));
    for (const s of sheets) expect(known.has(s.equation.replace(/Na/g, 'K')), `${s.id}: ${s.equation}`).toBe(true);
  });
});
