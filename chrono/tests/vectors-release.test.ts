/* Золотые линии русских армий (C-4): у каждой линии — издание и страницы, ни одной отметки U; выпускная проверка не даёт
   ошибок по линиям. Дни точек двигают линию по календарю, поэтому день стоит только там, где его даёт страница. */
import { describe, expect, it } from 'vitest';
import { checkEra } from '../src/core/validate';
import { era1812 } from '../src/data/eras/1812';
import authored from '../src/data/eras/1812/vectors.json';

interface Line { id: string; path: { place?: string; date?: string }[]; provenance: { certainty: string; citationDetail: string } }

describe('линии русских армий 1812 года', () => {
  const lines = authored as Line[];
  it('каждая линия опирается на страницы издания (V или S)', () => {
    expect(lines.length).toBeGreaterThanOrEqual(8);
    for (const v of lines) {
      expect(['V', 'S'], v.id).toContain(v.provenance.certainty);
      expect(v.provenance.citationDetail, v.id).toMatch(/с\. \d/);
    }
  });
  it('выпускная проверка не даёт ошибок по линиям', () => {
    const errors = checkEra(era1812, { release: true }).errors.filter((e) => /лини[яи] «/.test(e));
    expect(errors).toEqual([]);
  });
  it('дни, поправленные по Богдановичу, стоят на месте', () => {
    const day = (id: string, place: string): string | undefined => lines.find((v) => v.id === id)?.path.find((p) => p.place === place)?.date;
    expect(day('ru-chichagov', 'Минск')).toBe('1812-11-16');
    expect(day('ru-1st-army', 'Смоленск')).toBe('1812-08-01');
    expect(day('ru-2nd-army', 'Смоленск')).toBe('1812-08-03');
    expect(day('ru-flank-march', 'Тарутино')).toBe('1812-10-02');
  });
});
