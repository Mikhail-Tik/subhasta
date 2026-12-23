/* Сторож экранного текста фильма революции (C-22): те же правила, что у 1812 года (`screen-text.test.ts`) — на экране нет
   служебных заметок и латиницы; подлинные слова на чужом языке — в `nameOriginal`, выдержках и `provenance`.
   Находки 23 дек, переданные потоку R, названы поимённо в KNOWN: новая находка роняет тест, исправленная — тоже (вычеркните). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', 'revolution-1917');
const SCREEN = new Set(['text', 'role', 'name', 'caption', 'what', 'context', 'title', 'subtitle', 'label', 'description', 'dateDisplay']);
const SKIP = new Set(['provenance', 'roleProvenance', 'excerpt', 'nameOriginal', 'titleOriginal', 'museumObject', 'placed', 'sources', 'camera']);
const SERVICE = ['не сверен', 'в тексте не', 'на странице', 'решение автора', 'Перевод редакции', 'TODO'];
const ROMAN = /^[IVXLCDM]+$/;
const latin = (s: string): string[] => (s.match(/[A-Za-zÀ-ÿ]{3,}/g) ?? []).filter((w) => !ROMAN.test(w));

/** what lane R holds open (BOARD C-22), by file/id/field */
const KNOWN = new Set([
  'chronicle/1/text', 'chronicle/42/text', 'synchrony/31/context', 'synchrony/38/context', 'people/14/name', 'people/40/name',
  'people/63/name', 'people/94/name', 'people/84/name', 'people/126/name', 'chapter/p0-capital/narrativeBeats/1/caption',
]);

interface Hit { at: string; text: string }
function scan(at: string, x: unknown, out: Hit[]): void {
  if (Array.isArray(x)) { x.forEach((v, i) => scan(`${at}/${i}`, v, out)); return; }
  if (x === null || typeof x !== 'object') return;
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (SKIP.has(k)) continue;
    if (typeof v === 'string') { if (SCREEN.has(k)) out.push({ at: `${at}/${k}`, text: v }); }
    else scan(`${at}/${k}`, v, out);
  }
}
const strings: Hit[] = [];
for (const f of ['chronicle', 'people', 'synchrony']) scan(f, JSON.parse(readFileSync(join(ERA, `${f}.generated.json`), 'utf8')), strings);
for (const f of readdirSync(join(ERA, 'chapters')).filter((n) => n.endsWith('.json'))) {
  const c = JSON.parse(readFileSync(join(ERA, 'chapters', f), 'utf8')) as { id: string };
  scan(`chapter/${c.id}`, c, strings);
}
const bad = (test: (s: string) => boolean): string[] => strings.filter((h) => test(h.text)).map((h) => h.at);

describe('экранный текст фильма революции', () => {
  it('сторож видит главы, людей, хронику и голоса', () => {
    expect(strings.length).toBeGreaterThan(400);
  });
  it('нет латиницы и служебных заметок, кроме названных потоку R', () => {
    const found = new Set([...bad((s) => latin(s).length > 0), ...bad((s) => SERVICE.some((w) => s.includes(w)))]);
    expect([...found].filter((x) => !KNOWN.has(x)), 'новые находки').toEqual([]);
    expect([...KNOWN].filter((x) => !found.has(x)), 'исправлено — вычеркните из KNOWN').toEqual([]);
  });
});
