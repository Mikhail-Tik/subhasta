/* Сторож записей «Быт» фильма революции (C-30): запись называет ту книгу, которую цитирует её текст.
   Прежде генератор (tools/gen_chapters_revolution.py, life_source) узнавал источник только по «(Фамилия, с.» кириллицей и иначе
   брал первый источник сцены: шесть записей цитировали одну книгу, а называли другую. Теперь книга находится по первой ссылке
   «(Кто, с. N)» — по имени автора по-русски или в подлиннике, по слову заглавия или по странице, — затем по автору в начале текста
   («Гиппиус, 24 октября: …»), затем по автору, названному в именительном падеже. Ни одна прежняя запись не пропала. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', 'revolution-1917');
interface Node { id: string; kind: string; lens: string; headline: string; context: string; provenance: { sourceId: string } }
interface Source { id: string; sourceType: string; authorOrInstitution: string; title: string }
const nodes: Node[] = JSON.parse(readFileSync(join(ERA, 'synchrony.generated.json'), 'utf8'));
const sources = new Map((JSON.parse(readFileSync(join(ERA, 'sources.generated.json'), 'utf8')) as Source[]).map((s) => [s.id, s]));
const life = nodes.filter((n) => n.id.endsWith('-life'));
const byId = new Map(life.map((n) => [n.id, n]));

describe('записи «Быт» эпохи революции', () => {
  it('шесть записей из вычитки C-30 и две похожие называют цитируемую книгу', () => {
    const want: Record<string, string> = {
      'rev-3-duma-3-life': 'pereselenie-1913',        // справочная книжка 1913 года, с. 17
      'rev-6-train-3-life': 'buchanan-mission-2-1923', // Бьюкенен, p. 116
      'rev-8-brest-1-life': 'tyrkova-1919',            // «Тыркова-Вильямс: …»
      'rev-8-brest-6-life': 'trotsky-mylife-2',        // «Троцкий уезжал позже …»
      'rev-e1-after-2-life': 'abc-communism-1920',     // «Азбука коммунизма», с. 266
      'rev-e1-after-4-life': 'new-policies-1921',      // Ленин, англ. изд., p. 20
      'rev-7-october-2-life': 'trotsky-history-2-2',   // «Троцкий: …»
      'rev-8-brest-5-life': 'sokolnikov-1920',         // «Сокольников: …»
    };
    for (const [id, src] of Object.entries(want)) expect(byId.get(id)?.provenance.sourceId, id).toBe(src);
  });

  it('ссылка «(Фамилия, с. N)» кириллицей указывает на книгу этого автора', () => {
    const wrong: string[] = [];
    for (const n of life) {
      const m = /\(([А-ЯЁ][а-яё]{3,}[^()]{0,40}?),\s*(?:т\.\s*\d+,\s*)?(?:с\.|p\.)\s*\d/.exec(n.context);
      if (!m) continue;
      const s = sources.get(n.provenance.sourceId)!;
      const own = (s.authorOrInstitution + ' ' + s.title).toLowerCase();
      const names = m[1]!.match(/[А-ЯЁ][а-яё]{3,}/g)!.map((w) => w.slice(0, 5).toLowerCase());   // «Суханов в передаче Троцкого»: either
      if (!names.some((st) => own.includes(st)) && !/[a-z]/i.test(s.authorOrInstitution)) wrong.push(`${n.id}: «${m[1]}» → ${s.id}`);
    }
    expect(wrong).toEqual([]);
  });

  it('заголовок не обрывается на середине слова', () => {
    for (const n of life) {
      expect(n.headline.length, n.id).toBeLessThanOrEqual(70);
      if (n.headline.length >= 66) expect(n.headline, n.id).toMatch(/(…|[»).!?а-яёa-z0-9])$/i);
    }
    expect(life.filter((n) => n.headline.endsWith('…')).every((n) => !/\s…$/.test(n.headline))).toBe(true);
  });

  it('запись «Быт» по воспоминаниям остаётся фоном: род context, линза быта, источник назван воспоминаниями', () => {
    const memoir = life.filter((n) => sources.get(n.provenance.sourceId)?.sourceType === 'memoir');
    expect(memoir.length).toBeGreaterThan(20);
    for (const n of memoir) { expect(n.kind, n.id).toBe('context'); expect(n.lens, n.id).toBe('everyday'); }
  });
});
