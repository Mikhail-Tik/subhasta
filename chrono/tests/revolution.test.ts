import { describe, expect, it } from 'vitest';
import { eraRevolution1917 } from '../src/data/eras/revolution-1917';
import { checkEra } from '../src/core/validate';
import { loadEra } from '../src/core/load';

/* lane R: the cartridge of the revolution, 1867–1922 (data/research/v90/plan.md). A draft until every chapter reaches the bar of
   1812: it must pass the draft check and say plainly what is still open. */
const verdict = checkEra(eraRevolution1917);

describe('the revolution cartridge', () => {
  it('passes the draft check', () => {
    if (verdict.errors.length) console.error(verdict.errors.join('\n'));
    expect(verdict.errors).toEqual([]);
    expect(verdict.pkg).not.toBeNull();
  });
  it('loads as a cartridge', () => {
    expect(() => loadEra(eraRevolution1917)).not.toThrow();
  });
  it('runs from «Капитал» to the USSR in twelve chapters, each scene with an edition and a place in it', () => {
    const pkg = verdict.pkg!;
    expect(pkg.chapters.map((c) => c.id)).toEqual(['p0-capital', 'p1-empire', '1-japan', '2-1905', '3-duma', '4-war', '5-february',
      '6-train', '7-october', '8-brest', '9-yekaterinburg', 'e1-after']);
    for (const c of pkg.chapters) {
      expect(c.narrativeBeats.length, c.id).toBeGreaterThanOrEqual(4);
      for (const b of c.narrativeBeats) {
        expect(b.caption.length, b.caption).toBeLessThanOrEqual(180);
        expect(b.provenance.length).toBeGreaterThan(0);
        expect(b.provenance.every((p) => p.certainty !== 'U' && p.citationDetail.length > 0)).toBe(true);
      }
    }
  });
  it('rests on no crowd-written source', () => {
    expect(JSON.stringify(verdict.pkg!.sources)).not.toMatch(/wikipedia|википеди|wikimedia|wikisource/i);
  });
  it('dates the revolutions in two styles: February in March, October in November', () => {
    const pkg = verdict.pkg!;
    expect(pkg.chapters.find((c) => c.id === '5-february')!.dateDisplay).toBe('23 февраля — 3 марта (8–16 марта) 1917 г.');
    expect(pkg.chapters.find((c) => c.id === '7-october')!.dateDisplay).toBe('24–26 октября (6–8 ноября) 1917 г.');
  });

  /* C-22, R-7: the release check holds every rule, the rule of three included: in each region of each chapter a document of power,
     a witness and a response (32 of 32 cells, 23 Dec 2026) */
  it('the release check passes: the rule of three holds in every cell', () => {
    expect(checkEra(eraRevolution1917, { release: true }).errors).toEqual([]);
  });
});
