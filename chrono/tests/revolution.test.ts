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

  /* C-22: the release check holds every rule but the rule of three, and the cells still open are named here, so a new gap fails
     the test and a closed one shortens the list (Moscow 1905; Zurich and Bern in 1917; Tobolsk and Yekaterinburg 1918; Omsk 1910;
     Vladivostok 1891). */
  it('the release check: only the named open cells of the rule of three', () => {
    const rel = checkEra(eraRevolution1917, { release: true });
    const regions = new Map((rel.pkg?.regions ?? verdict.pkg!.regions).map((r) => [r.id, r.name]));
    const open = rel.errors.map((e) => {
      const m = /правило трёх свидетельств: у региона «([^»]+)» в главе «([^»]+)»/.exec(e);
      return m ? `${regions.get(m[1]) ?? m[1]} · ${m[2]}` : e;
    }).sort();
    // Берн и Цюрих (Крупская, 1989, с. 226–227), Омск (Л. Бейтс, 1910, с. 49–50) и Владивосток (А. Микин, 1901, с. 283) закрыты
    // голосами data/research/v90/raw/lane-c.json (C-23, 23 дек 2026); открыты три ячейки без документа власти
    expect(open).toEqual(['Екатеринбург · 9-yekaterinburg', 'Москва · 2-1905', 'Тобольск · 9-yekaterinburg']);
  });
});
