/* «Тактика сверху» (core/tactics.ts): every arrow is two records of one unit, every name of a formation has a source's words
   behind it, and the reading is a function of the battle alone. */
import { describe, expect, it } from 'vitest';
import { battleClock } from '../src/core/battle';
import { loadEra } from '../src/core/load';
import { isOutcomePhase, isPlanPhase, nameRe, phaseAt, quoted, readTactics } from '../src/core/tactics';
import { era1812 } from '../src/data/eras/1812';

const ix = loadEra(era1812);

describe('tactics from the records', () => {
  it('draws no arrow without a record: each move ends at an attacking or withdrawing record of its unit, and starts at the one before', () => {
    for (const b of ix.battles.values()) {
      const t = readTactics(b, ix), at = battleClock(b);
      for (const m of t.moves) {
        expect(m.unit.positions).toContain(m.record);
        expect(m.record.state).toBe(m.kind === 'attack' ? 'attacking' : 'withdrawing');
        expect(m.to).toEqual(m.record.coord);
        expect(m.end).toBe(at(m.record.time, m.record.date));
        if (m.from) {
          const earlier = m.unit.positions.filter((q) => at(q.time, q.date) < m.end);
          expect(earlier.some((q) => q.coord.lat === m.from!.lat && q.coord.lng === m.from!.lng)).toBe(true);
          expect(m.start).toBeLessThan(m.end);
        }
      }
      /* every attacking record of the package is on the plan */
      expect(t.moves.filter((m) => m.kind === 'attack').length).toBe(b.units.reduce((n, u) => n + u.positions.filter((q) => q.state === 'attacking').length, 0));
    }
  });
  it('numbers the moves in the order of their hours and gives each a phase begun by then (or one that names its commander)', () => {
    for (const b of ix.battles.values()) {
      const t = readTactics(b, ix);
      t.moves.forEach((m, i) => { expect(m.order).toBe(i + 1); if (i) expect(m.end).toBeGreaterThanOrEqual(t.moves[i - 1]!.end); });
      for (const m of t.moves) if (t.phases.length) { expect(m.phase).toBeGreaterThanOrEqual(0); expect(t.phases[m.phase]!.moves).toContain(m); }
      for (const p of t.phases) expect(isPlanPhase(p.phase) || isOutcomePhase(p.phase)).toBe(false);
    }
  });
  it('names a formation only in the words of a source: the term is found in the quotation or the phase it cites', () => {
    let seen = 0;
    for (const b of ix.battles.values()) {
      const t = readTactics(b, ix);
      for (const term of [...t.moves.flatMap((m) => m.terms), ...t.stands.flatMap((s) => s.terms)]) {
        seen++;
        expect(ix.source(term.source.sourceId)).toBeDefined();
        const words = term.words.replace(/^…|…$/g, '');
        const where = term.via === 'record' ? quoted(term.source.citationDetail).join(' ') : b.phases.filter((p) => p.provenance === term.source).map((p) => `${p.title}. ${p.text}`).join(' ');
        expect(where).toContain(words);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('joins a line of deployment through records only, and reads the same battle the same way twice', () => {
    const b = ix.battles.get('borodino')!, t = readTactics(b, ix);
    expect(t.lines.some((l) => l.when === 'start')).toBe(true);
    for (const l of t.lines) for (const run of l.runs) for (const p of run) {
      expect(p.unit.side).toBe(l.side);
      expect(p.unit.positions.some((q) => q.coord.lat === p.lat && q.coord.lng === p.lng)).toBe(true);
    }
    const again = readTactics(b, ix);
    expect(again.moves.map((m) => `${m.id}:${m.order}:${m.phase}`)).toEqual(t.moves.map((m) => `${m.id}:${m.order}:${m.phase}`));
    expect(phaseAt(t, t.phases[0]!.minute - 1)).toBe(-1);
    expect(phaseAt(t, t.phases[2]!.minute)).toBeGreaterThanOrEqual(2);
  });
  it('finds a surname in its cases and not inside another word', () => {
    expect(nameRe('Кутузов')!.test('Замысел Кутузова')).toBe(true);
    expect(nameRe('Ней')!.test('корпус Нея идёт')).toBe(true);
    expect(nameRe('Ней')!.test('Неймана')).toBe(false);
    expect(nameRe('Барклай-де-Толли')!.test('Замысел Барклая-де-Толли')).toBe(true);
    expect(nameRe('Раевский')!.test('у Раевского')).toBe(true);
  });
});

/* the drawing's texts give way to one another and to what the caller keeps, by a fixed order: one moment, one picture */
import { tacticsSvg } from '../src/globe/tactics';
describe('tactics drawn over the names', () => {
  it('sets no text of the layer over another or over a kept box, and draws the same picture every time', () => {
    for (const b of ix.battles.values()) {
      const t = readTactics(b, ix);
      const lat0 = b.units[0]?.positions[0]?.coord.lat ?? 0, lng0 = b.units[0]?.positions[0]?.coord.lng ?? 0;
      /* a sheet of 390 × 700 px over the battle's few kilometres, north up */
      const project = (lat: number, lng: number): [number, number] => [195 + (lng - lng0) * 4000, 350 - (lat - lat0) * 6500];
      const keep = [{ x: 0, y: 0, w: 390, h: 40 }];
      const o = { project, colour: () => '#000', minutes: 12 * 60, focus: -1 };
      const a = tacticsSvg(t, o, keep), again = tacticsSvg(t, o, keep);
      expect(again.svg).toBe(a.svg);
      const texts = a.boxes.filter((q) => q.w !== 19 || q.h !== 19);
      for (const [i, p] of texts.entries()) {
        for (const q of texts.slice(i + 1)) expect(p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h).toBe(false);
        expect(p.y >= 40 || p.y + p.h <= 0 || p.x >= 390 || p.x + p.w <= 0).toBe(true);
      }
    }
  });
});
