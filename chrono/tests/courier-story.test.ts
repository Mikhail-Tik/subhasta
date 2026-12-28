/* F-45: the courier's lived story — what he can have seen (story/courier/facts.ts), what the world remembers (memory.ts), how he
   is asked (asking.ts), and his own report beside the real one (report.ts). */
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { ASKING_BASIS, answer, rumours, TORZHOK, turn } from '../src/story/courier/asking';
import { EXAM, factOf, FACTS } from '../src/story/courier/facts';
import { decode, encode, errand, fresh, has, saw, sawAt, tell, unseen } from '../src/story/courier/memory';
import { compare, REAL, STANDING } from '../src/story/courier/report';
import type { SynchronyCartridge } from '../src/types/chronoglobe';

const pkg = era1812 as unknown as SynchronyCartridge, whole = JSON.stringify(pkg);
const master = TORZHOK.find((a) => a.id === 'torzhok-master')!, driver = TORZHOK.find((a) => a.id === 'torzhok-driver')!, traveller = TORZHOK.find((a) => a.id === 'torzhok-traveller')!;

describe('what the courier can have seen', () => {
  it('every fact stands on a citation the cartridge itself carries: the same source, the same place, the same mark', () => {
    const library = new Set(pkg.sources.map((s) => s.id));
    expect(FACTS.length).toBeGreaterThanOrEqual(9);
    expect(new Set(FACTS.map((f) => f.id)).size).toBe(FACTS.length);
    for (const f of FACTS) {
      expect(f.said.length, f.id).toBeLessThanOrEqual(70);
      if (!f.provenance.length) { expect(f.basis, f.id).toMatch(/допущение редакции/); continue; }
      for (const p of f.provenance) {
        expect(library.has(p.sourceId), `${f.id}: ${p.sourceId}`).toBe(true);
        expect(p.certainty, f.id).not.toBe('U');
        expect(whole.includes(JSON.stringify(p.citationDetail).slice(1, -1)), `${f.id}: ${p.citationDetail}`).toBe(true);
      }
    }
    /* the words taken from the report are the report's own, as the cartridge has them */
    const node = pkg.synchrony.find((n) => n.id === REAL.node)!;
    expect(node.excerpt!.text).toBe(REAL.text);
    expect(node.provenance).toMatchObject(REAL.provenance);
    for (const id of ['all-day', 'losses', 'batteries']) expect(REAL.text.toLowerCase()).toContain(factOf(id)!.said.replace(/\.$/, '').split(' ').slice(-2).join(' ').toLowerCase());
    expect(node.context).toContain('без строк об отступлении за Можайск');
  });

  it('the exam\'s item is the codifier\'s own, as the chapters cite it', () => {
    expect(whole).toContain(EXAM.wording); expect(EXAM.provenance).toMatchObject({ sourceId: 'fipi-oge-2026-history', certainty: 'V' });
    expect(pkg.sources.some((s) => s.id === EXAM.provenance.sourceId)).toBe(true);
  });
});

describe('what the world remembers', () => {
  it('a thing seen twice is seen once; a thing unknown is not seen; the code gives the memory back', () => {
    let m = fresh();
    m = saw(saw(m, 'retreat'), 'retreat'); expect(m.seen).toEqual(['retreat']);
    expect(saw(m, 'no-such')).toBe(m);
    m = tell(tell(m, 'torzhok-master', 'who', null), 'torzhok-driver', 'bagration', 'retreat');
    const back = decode(encode(m));
    expect(back).toEqual(m);
    expect(decode('')).toEqual(fresh()); expect(decode('zz_x.y')).toEqual(fresh());
    /* an answer given again replaces the first */
    expect(tell(m, 'torzhok-master', 'who', 'retreat').told.filter((t) => t.to === 'torzhok-master')).toHaveLength(1);
  });

  it('a first pass has what the errand and the camp give; the field and the road are left to come back for', () => {
    const m = errand();
    expect(has(m, 'commander')).toBe(true); expect(has(m, 'sealed')).toBe(true); expect(has(m, 'all-day')).toBe(true);
    expect(has(m, 'left-wing')).toBe(false); expect(has(m, 'retreat')).toBe(false);
    expect(unseen(m)).toEqual([{ at: 'field', count: 4 }, { at: 'road', count: 1 }]);
    expect(unseen(sawAt(sawAt(m, 'field'), 'road'))).toEqual([]);
  });
});

describe('the courier is asked', () => {
  it('he can answer only with what he has seen, or keep silent', () => {
    const m = errand(), t = turn(master, m);
    expect(t.kind).toBe('ask');
    if (t.kind !== 'ask') return;
    expect(t.line).toBe(master.questions[0]!.ask);
    expect(t.options.map((o) => o.fact)).toEqual([...FACTS.filter((f) => m.seen.includes(f.id)).map((f) => f.id), null]);
    expect(t.options.some((o) => o.fact === 'left-wing')).toBe(false);
    expect(answer(master, m, 'left-wing')).toBeNull();
  });

  it('an answer to the point is taken as said; one beside it is asked about once more; a second such is taken his own way — and heard again as a rumour', () => {
    let m = errand();
    const exact = answer(master, m, 'commander')!;
    expect(exact).toMatchObject({ exact: true, mis: false }); expect(exact.line).toMatch(/князя Кутузова/);
    m = exact.memory;
    /* the next question; an answer beside the point */
    const beside = answer(master, m, 'sealed')!;
    expect(beside).toMatchObject({ exact: false, mis: false }); expect(beside.line).toBe(master.questions[1]!.again);
    const again = turn(master, beside.memory);
    expect(again.kind === 'ask' && again.again).toBe(true);
    const mis = answer(master, beside.memory, 'commander')!;
    expect(mis).toMatchObject({ exact: false, mis: true }); expect(mis.line).toMatch(/наша взяла/);
    expect(turn(master, mis.memory)).toEqual({ kind: 'done' });
    expect(rumours(TORZHOK, mis.memory)).toEqual([{ from: 'torzhok-master', text: 'Смотритель сказывал: под Можайском наша взяла.' }]);
    /* asked once more and answered to the point: no rumour */
    const mended = answer(master, beside.memory, 'all-day')!;
    expect(mended.exact).toBe(true); expect(rumours(TORZHOK, mended.memory)).toEqual([]);
    /* silence closes a question without a rumour */
    const hush = answer(traveller, errand(), null)!;
    expect(hush.line).toBe('Не смею настаивать.'); expect(turn(traveller, hush.memory)).toEqual({ kind: 'done' }); expect(rumours(TORZHOK, hush.memory)).toEqual([]);
  });

  it('what he has not seen he cannot tell: the driver\'s question is answered only by one who has been on the field', () => {
    const first = errand();
    expect(driver.questions[0]!.wants).toEqual(['left-wing']);
    expect(turn(driver, first).kind === 'ask' && turn(driver, first)).toMatchObject({ options: expect.not.arrayContaining([expect.objectContaining({ fact: 'left-wing' })]) });
    const beenThere = sawAt(first, 'field');
    expect(answer(driver, beenThere, 'left-wing')).toMatchObject({ exact: true });
    expect(answer(driver, beenThere, 'left-wing')!.line).toMatch(/Ранен, тяжело/);
  });

  it('the askers\' words are ours and state no fact of their own: every fact they want is a fact of the list, and the basis says whose words they are', () => {
    expect(ASKING_BASIS).toMatch(/реконструкция/); expect(ASKING_BASIS).toMatch(/не цитаты/);
    const ids = new Set(FACTS.map((f) => f.id));
    for (const a of TORZHOK) for (const q of a.questions) {
      for (const w of q.wants) { expect(ids.has(w), `${a.id}/${q.id}`).toBe(true); expect(q.takes[w], `${a.id}/${q.id}/${w}`).toBeTruthy(); }
      for (const line of [q.ask, q.again, q.silent, q.mis.heard, q.mis.rumour, ...Object.values(q.takes)]) { expect(line.length, line).toBeLessThanOrEqual(110); expect(line, line).not.toMatch(/\d{2,}/); }
    }
    expect(new Set(TORZHOK.map((a) => a.id)).size).toBe(3);
  });
});

describe('his own report beside the real one', () => {
  it('each thing he chose is laid beside the report: in it, cut when it was printed, or not in the part the cartridge carries', () => {
    for (const f of FACTS) expect(STANDING[f.id], f.id).toBeTruthy();
    const c = compare(['retreat', 'all-day', 'left-wing', 'retreat']);
    expect(c.rows.map((r) => [r.fact, r.standing])).toEqual([['retreat', 'cut-in-print'], ['all-day', 'in-report'], ['left-wing', 'not-in-excerpt']]);
    expect(c.rows[0]!.word).toMatch(/выпущено при печати в «Северной почте»/);
    expect(c.rows[2]!.word).toMatch(/в выдержке рапорта, которая есть в пакете, этого нет/);
    /* what the report says and his does not */
    expect(c.missing.map((r) => r.fact)).toEqual(['losses', 'batteries']);
    expect(compare([]).missing.map((r) => r.fact)).toEqual(['all-day', 'losses', 'batteries', 'retreat']);
    expect(REAL.after).toMatch(/30 августа \(11 сентября\)/); expect(REAL.provenance.certainty).toBe('S');
  });
});
