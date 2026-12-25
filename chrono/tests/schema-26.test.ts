/* Схема 2.6 (C-18, 23 декабря 2026, по решению автора проекта): тесак как свой вид оружия, стиль даты в шапке главы
   и два новых рода источника — энциклопедия и страница учреждения или портала. */
import { describe, expect, it } from 'vitest';
import { formatSpan } from '../src/core/calendar';
import { era1812 as era } from '../src/data/eras/1812';
import type { SynchronyCartridge } from '../src/types/chronoglobe';
import depth from '../src/data/eras/1812/depth.sources.generated.json';
import frame from '../src/data/eras/1812/sources.frame.generated.json';
import authorities from '../src/data/eras/1812/sources.authorities.generated.json';
const era1812 = era as unknown as SynchronyCartridge;

describe('схема 2.6', () => {
  it('картридж 1812 года — схема не ниже 2.6', () => {
    /* 2.7 (F-4, 23 декабря 2026) только добавила вещи поля: всё, что ввела 2.6, читается как было */
    expect(['2.6', '2.7', '2.8', '2.9']).toContain(era1812.schemaVersion);
  });
  it('тесак пехотный образца 1807 г. стоит на полке оружия, с музейным предметом и размерами', () => {
    const t = (era1812.equipment ?? []).find((e) => e.id === 'ru-tesak-1807');
    expect(t?.kind).toBe('sidearm');
    expect(t?.museumObject?.inventory).toContain('В-6300/2091');
    expect(t?.specs.map((s) => s.value)).toEqual(expect.arrayContaining(['913', '767', '32']));
  });
  it('в шапке главы две даты только у концов, где участвует Россия', () => {
    const by = new Map(era1812.chapters.map((c) => [c.id, c]));
    expect(by.get('roots')?.dateDisplay).toBe('4 августа 1789 г. — 2 декабря 1804 г.');
    expect(by.get('austerlitz')?.dateDisplay).toBe('19 октября 1805 г. — 14 (26) декабря 1805 г.');
    expect(by.get('tilsit')?.dateDisplay).toBe('14 октября 1806 г. — 17 (29) ноября 1807 г.');
    expect(by.get('finland')?.dateDisplay).toBe('2 мая 1808 г. — 14 октября 1809 г.');
    expect(by.get('borodino')?.dateDisplay).toBe('26 августа (7 сентября) 1812 г.');
    expect(by.get('eve')?.dateStyle).toBeUndefined();
  });
  it('formatSpan: без стиля — как прежде, со стилем — каждый конец по-своему', () => {
    expect(formatSpan('1812-08-16', '1812-08-18')).toBe('4–6 (16–18) августа 1812 г.');
    expect(formatSpan('1805-10-19', '1805-12-26', ' г.', true, { start: 'gregorian', end: 'gregorian' })).toBe('19 октября — 26 декабря 1805 г.');
    expect(formatSpan('1806-10-14', '1807-07-07', ' г.', true, { start: 'gregorian', end: 'dual' })).toBe('14 октября 1806 г. — 25 июня (7 июля) 1807 г.');
  });
  it('энциклопедия и страница портала не называются исследованием', () => {
    // the libraries the generators of lane C write (the hand-made scenes keep their own records)
    const lib: { id: string; url?: string; sourceType: string }[] = [...depth, ...frame, ...authorities];
    const kind = (re: RegExp): Set<string> => new Set(lib.filter((s) => re.test(s.url ?? '')).map((s) => s.sourceType));
    expect([...kind(/bigenc\.ru/)]).toEqual(['encyclopedia']);
    expect([...kind(/napoleon\.org\/.*(timelines|chronologies)/)]).toEqual(['web_page']);
    expect([...kind(/napoleon\.org\/.*biographies/)]).toEqual(['encyclopedia']);
    expect(era1812.sources.find((s) => s.id === 'prlib-day')?.sourceType).toBe('web_page');
  });
});
