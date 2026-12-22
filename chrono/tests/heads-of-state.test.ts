/* Главы государств по годам (C-15): на глобусе и в ленте «В это же время» государь стоит только в дни своего правления —
   его должность с названием державы (`posts[].from/to`, страница издания у каждой даты: data/research/v78/reigns_1789_1815.json). */
import { describe, expect, it } from 'vitest';
import { isoToJdn } from '../src/core/calendar';
import { loadEra } from '../src/core/load';
import { sameTimeOf } from '../src/core/sametime';
import { rulesOn } from '../src/core/shelves';
import { era1812 } from '../src/data/eras/1812';

const ix = loadEra(era1812);
const ruling = (iso: string): string[] => [...ix.roster.values()].filter((p) => rulesOn(p, isoToJdn(iso), isoToJdn)).map((p) => p.id).sort();

describe('главы государств по годам', () => {
  it('у каждого главы государства есть годы правления со страницей издания', () => {
    const heads = [...ix.roster.values()].filter((p) => p.realm);
    expect(heads.length).toBeGreaterThanOrEqual(21);
    for (const p of heads) expect(p.reign?.length ?? 0, p.id).toBeGreaterThan(0);
    for (const p of (ix.pkg.people ?? []).filter((q) => q.realm)) {
      for (const q of (p.posts ?? []).filter((x) => x.post === p.realm!.title)) expect(q.provenance.citationDetail, p.id).toMatch(/с\. \S/);
    }
  });
  it('Корни, 4 августа 1789 года: Екатерина II, Людовик XVI, Вашингтон — и никакого Александра I', () => {
    expect(ruling('1789-08-04')).toEqual(['catherine-ii', 'frederick-william-ii', 'george-iii', 'george-washington', 'gustav-iii', 'louis-xvi', 'selim-iii']);
  });
  it('Аустерлиц, 2 декабря 1805 года: Александр I, Наполеон, Франц, Джефферсон', () => {
    expect(ruling('1805-12-02')).toEqual(['alexander-i', 'francis-i', 'frederick-william-iii', 'george-iii', 'gustav-iv-adolf', 'napoleon', 'selim-iii', 'thomas-jefferson']);
  });
  it('Бородино, 7 сентября 1812 года: ростер 1812 года', () => {
    expect(ruling('1812-09-07')).toEqual(['alexander-i', 'charles-xiii', 'francis-i', 'frederick-william-iii', 'karl-johan', 'madison', 'mahmud-ii', 'napoleon', 'prince-regent']);
  });
  it('на Эльбе Наполеон не император французов, в Сто дней — снова', () => {
    expect(ruling('1814-10-01')).not.toContain('napoleon');
    expect(ruling('1815-04-01')).toContain('napoleon');
  });
  it('«В это же время» в каждой главе называет только правящих в этот день', () => {
    for (const b of ix.beats) {
      const d = Math.floor(b.day);
      for (const l of sameTimeOf(ix, d, b.where.coord, b.chapterIndex)) {
        if (l.open.kind !== 'person') continue;
        const p = ix.roster.get(l.open.id)!;
        if (p.realm && !ix.personAt(p.id, d)) expect(rulesOn(p, d, isoToJdn), `${p.id} ${d}`).toBe(true);
      }
    }
  });
});
