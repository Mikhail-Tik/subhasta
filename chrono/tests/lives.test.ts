/* Биографии (C-5): каждое лицо, которое главы называют среди ключевых фигур, открывает карточку; у русского генерала —
   годы жизни, чин и не меньше двух фраз роли; двойные даты пишутся с пробелом: «8 (20) октября». */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', '1812');
interface Person { id: string; name: string; short?: string; side: string; rank?: string; role?: string; born?: string; died?: string }
const people = JSON.parse(readFileSync(join(ERA, 'people.generated.json'), 'utf8')) as Person[];
const chapters = readdirSync(join(ERA, 'chapters')).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(ERA, 'chapters', f), 'utf8')) as { id: string; fgosMarker?: { keyFigures?: string[] } });

/** Пробелы, о которых известно: в изданиях, доступных отсюда, нужной даты нет (подробности — data/research/v73, `open`). */
const GAPS: Record<string, string> = {
  miloradovich: 'дата смерти (декабрь 1825) не найдена в разрешённых изданиях',
  'a-tuchkov': 'год рождения не найден в разрешённых изданиях',
};
const norm = (s: string): string => s.replace(/\s+/g, ' ').trim();
const named = new Set(people.flatMap((p) => [p.name, p.short ?? ''].map(norm)));

describe('люди эпохи 1812', () => {
  it('каждая ключевая фигура глав открывает карточку', () => {
    const missing = chapters.flatMap((c) => (c.fgosMarker?.keyFigures ?? []).filter((k) => !named.has(norm(k))).map((k) => `${c.id}: ${k}`));
    expect(missing).toEqual([]);
  });
  it('у русского генерала — годы жизни, чин и две фразы роли', () => {
    const generals = people.filter((p) => p.side === 'russia' && /генерал/.test(p.rank ?? '') && !(p.id in GAPS));
    expect(generals.length).toBeGreaterThan(15);
    const bad = generals.filter((p) => !/\b1[67]\d\d\b/.test(p.born ?? '') || !/\b18\d\d\b/.test(p.died ?? '')
      || ((p.role ?? '').match(/[.!?](\s|$)/g) ?? []).length < 2).map((p) => p.id);
    expect(bad).toEqual([]);
  });
  it('двойные даты — с пробелом перед скобкой', () => {
    const glued = people.flatMap((p) => [p.born, p.died, p.role, p.rank].filter((s): s is string => !!s && /\d\(\d/.test(s)).map((s) => `${p.id}: ${s}`));
    expect(glued).toEqual([]);
  });
});
