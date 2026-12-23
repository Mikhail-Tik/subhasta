/* Сторож экранного текста фильма революции (C-22): те же правила, что у 1812 года (`screen-text.test.ts`).
   Латиница и заметки о чтении источника живут только в выдержке, подлинном имени и `provenance`. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', 'revolution-1917');
const SCREEN = new Set(['text', 'role', 'rank', 'post', 'born', 'died', 'timeLabel', 'description', 'name', 'title', 'subtitle', 'caption',
  'label', 'summary', 'question', 'context', 'dateDisplay', 'place', 'note', 'methodNotes']);
const SKIP = new Set(['provenance', 'roleProvenance', 'excerpt', 'nameOriginal', 'titleOriginal', 'translation', 'sources', 'source', 'citation']);
const SERVICE = ['не сверен', 'в прочитанн', 'на прочитанн', 'в тексте не', 'на странице', 'по листу', 'Перевод редакции', 'Not in'];
const ROMAN = /^[IVXLCDM]+$/;
const latin = (s: string): string[] => (s.match(/[A-Za-zÀ-ÿ]{3,}/g) ?? []).filter((w) => !ROMAN.test(w));

interface Hit { where: string; text: string }
function scan(where: string, x: unknown, out: Hit[]): void {
  if (Array.isArray(x)) { x.forEach((v, i) => scan(`${where}/${i}`, v, out)); return; }
  if (x === null || typeof x !== 'object') return;
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (SKIP.has(k) || (where.startsWith('era.json/factions') && k === 'role')) continue;   // a faction's role is a code, not text
    if (typeof v === 'string') { if (SCREEN.has(k)) out.push({ where: `${where}/${k}`, text: v }); }
    else scan(`${where}/${k}`, v, out);
  }
}

const files = [
  'era.json',
  ...readdirSync(ERA).filter((f) => f.endsWith('.generated.json') && f !== 'sources.generated.json'),
  ...readdirSync(join(ERA, 'chapters')).map((f) => join('chapters', f)),
];
const strings: Hit[] = [];
for (const f of files) scan(f, JSON.parse(readFileSync(join(ERA, f), 'utf8')), strings);
const show = (h: Hit): string => `${h.where}: ${h.text.slice(0, 120)}`;

describe('экранный текст фильма революции', () => {
  it('сторож видит главы, людей и хронику', () => {
    expect(strings.length).toBeGreaterThan(300);
  });
  it('нет служебных заметок о чтении источника', () => {
    expect(strings.filter((h) => SERVICE.some((w) => h.text.toLowerCase().includes(w.toLowerCase()))).map(show)).toEqual([]);
  });
  it('нет латиницы на экране (кроме римских цифр)', () => {
    expect(strings.filter((h) => latin(h.text).length > 0).map(show)).toEqual([]);
  });
});
