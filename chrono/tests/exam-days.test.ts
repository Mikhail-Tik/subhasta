/* Дни, которых ждёт экзамен (C-14, находка F-20): соединение армий у Смоленска 22 июля (3 августа) и смерть Багратиона
   12 (24) сентября 1812 г. — события хроники, с местом, лицами и источником (data/research/v79/chronicle_more_1812.json). */
import { describe, expect, it } from 'vitest';
import chronicle from '../src/data/eras/1812/chronicle.generated.json';

const byId = new Map(chronicle.map((e) => [e.id, e]));

describe('дни экзамена в хронике', () => {
  it('соединение армий у Смоленска — 3 августа (22 июля) 1812 г.', () => {
    const e = byId.get('armies-join-smolensk-1812');
    expect(e?.date.start).toBe('1812-08-03');
    expect(e?.place?.name).toBe('Смоленск');
    expect((e as { personIds?: string[] } | undefined)?.personIds).toEqual(['bagration', 'barclay']);
  });
  it('смерть Багратиона — 24 (12) сентября 1812 г., с источником', () => {
    const e = byId.get('bagration-death-1812');
    expect(e?.date.start).toBe('1812-09-24');
    expect(e?.kind).toBe('people');
    expect(e?.provenance.citationDetail).toContain('12(24).9.1812');
  });
});
