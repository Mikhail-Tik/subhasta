/* Места в издании и библиотека (C-8): у каждой ссылки есть место — страница, раздел, цитата или «статья целиком» у веб-страницы;
   нет заглушки «по странице источника» и отсылок к «знакам PDF»; одна запись — один адрес в библиотеке глубины; хвост «также»
   называет каждое издание один раз. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', '1812');
// Файлы генератора глубины (полоса C); главы ведёт полоса ядра 1812 года, их места — её работа.
const files = readdirSync(ERA).filter((f) => f.endsWith('.generated.json'));
// Две записи сайта Фонда Наполеона на один адрес: на обе ссылаются главы и эпоха, которые полоса C не правит.
const SHARED_URL = new Set(['https://www.napoleon.org/en/history-of-the-two-empires/timelines/napoleons-russian-campaign']);
const text = (f: string): string => readFileSync(join(ERA, f), 'utf8');

describe('места в издании', () => {
  it('нет заглушек вместо места', () => {
    const bad = files.filter((f) => /по странице источника|знаков PDF/.test(text(f)));
    expect(bad).toEqual([]);
  });
  it('в библиотеке глубины один адрес — одна запись', () => {
    const lib = JSON.parse(text('depth.sources.generated.json')) as { id: string; url?: string }[];
    const urls = lib.map((r) => r.url?.replace(/\/$/, '')).filter((u): u is string => !!u && !SHARED_URL.has(u));
    expect(urls.length - new Set(urls).size).toBe(0);
  });
  it('«также» называет каждое издание один раз', () => {
    const tails = [...text('people.generated.json').matchAll(/также: ([^"]+)"/g)].map((m) => m[1]!);
    const twice = tails.filter((t) => { const names = t.split('; ').map((x) => x.split(',')[0]); return new Set(names).size < names.length; });
    expect(twice).toEqual([]);
  });
});
