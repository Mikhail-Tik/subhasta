/* Дни, которых ждёт экзамен (C-14, находка F-20): соединение армий у Смоленска 22 июля (3 августа) и смерть Багратиона
   12 (24) сентября 1812 г. — события хроники, с местом, лицами и источником (data/research/v79/chronicle_more_1812.json). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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

/* Строки «причина — следствие» на странице экзамена (аудит содержания, P2): следствие не повторяет слов причины,
   год в скобках не повторяет года в названии. */

describe('причина и следствие', () => {
  const dir = join(__dirname, '..', 'src', 'data', 'eras', '1812', 'chapters');
  const pairs = readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => {
    const c = JSON.parse(readFileSync(join(dir, f), 'utf8')) as { fgosMarker?: { causeEffect?: { cause: string; effect: string }[] } };
    return (c.fgosMarker?.causeEffect ?? []).map((x) => ({ f, ...x }));
  });
  const words = (s: string): string => s.replace(/\s*\(\d{4}\)/, '').split(/\s+/).slice(0, 2).join(' ').toLowerCase().replace(/[.,—]/g, '');
  it('следствие не начинается словами причины', () => {
    expect(pairs.filter((p) => words(p.cause) === words(p.effect)).map((p) => `${p.f}: ${p.cause}`)).toEqual([]);
  });
  it('год в скобках не повторяет год в названии', () => {
    expect(pairs.filter((p) => /(\d{4}).*\(\1\)/.test(p.cause)).map((p) => p.cause)).toEqual([]);
  });
});
