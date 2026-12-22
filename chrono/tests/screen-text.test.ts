/* Сторож экранного текста (C-2): в полях, которые человек читает на экране, нет служебных заметок исследователя
   и латиницы. Подлинные слова на чужом языке живут только в `nameOriginal`, в выдержках и в `provenance`. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', '1812');
const FILES = ['chronicle', 'people', 'people.stops', 'equipment', 'uniforms', 'arms', 'battles', 'lessons', 'forces', 'finds'] as const;

/** Поля, которые выводятся на экран как текст. */
const SCREEN = new Set([
  'text', 'role', 'rank', 'post', 'born', 'died', 'timeLabel', 'description', 'usedBy', 'status', 'what', 'name', 'composition', 'note',
  'timing', 'method', 'system', 'unit', 'year', 'numbers', 'observed', 'shot', 'title', 'label', 'middle', 'senior', 'junior',
]);
/** Ветки, где чужой язык и заметки о чтении законны: подлинное имя, выдержка, ссылка на источник, запись музея о предмете,
 *  строка о том, как точку привязали к плану (`placed`: заглавие плана на его языке — это ссылка, а не рассказ). */
const SKIP = new Set(['provenance', 'roleProvenance', 'excerpt', 'nameOriginal', 'titleOriginal', 'museumObject', 'placed']);

/** Служебные слова: следы того, как источник читали, а не то, что в нём сказано. */
const SERVICE = [
  'пересказ', 'прочитан', 'прочтени', 'в тексте не', 'в статье не', 'в записи не', 'на странице', 'по странице', 'по листу',
  'по заголовку страницы', 'в двух чтениях', 'по БРЭ', 'P.S.', 'решение автора', 'из этой среды', 'Not in', 'Перевод редакции',
];
const FN = /\bFN\b/;
const ROMAN = /^[IVXLCDM]+$/;
/** «Пересказ» — служебное слово всюду, кроме уроков и находок о пожаре Москвы: там отличать очевидца от пересказа — само задание. */
const service = (s: string, file = ''): boolean =>
  SERVICE.some((w) => (w !== 'пересказ' || !['lessons', 'finds'].includes(file)) && s.toLowerCase().includes(w.toLowerCase())) || FN.test(s);

function latin(s: string): string[] {
  return (s.match(/[A-Za-zÀ-ÿ]{3,}/g) ?? []).filter((w) => !ROMAN.test(w));
}

function load(name: string): Array<Record<string, unknown>> {
  const d: unknown = JSON.parse(readFileSync(join(ERA, `${name}.generated.json`), 'utf8'));
  if (Array.isArray(d)) return d as Array<Record<string, unknown>>;
  const o = d as Record<string, unknown>;
  if (Array.isArray(o.lessons)) return [...o.lessons, ...(o.fires as unknown[] ?? []), ...(o.archive as unknown[] ?? [])] as Array<Record<string, unknown>>;
  if (Array.isArray(o.finds)) return o.finds as Array<Record<string, unknown>>;
  return Object.entries(o).map(([id, stops]) => ({ id, stops }));   // people.stops: {person: [stop, …]}
}

interface Hit { file: string; id: string; path: string; text: string }

function scan(file: string, id: string, x: unknown, path: string, out: Hit[]): void {
  if (Array.isArray(x)) { x.forEach((v, i) => scan(file, id, v, `${path}/${i}`, out)); return; }
  if (x === null || typeof x !== 'object') return;
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (SKIP.has(k)) continue;
    if (typeof v === 'string') { if (SCREEN.has(k)) out.push({ file, id, path: `${path}/${k}`.replace(/^\//, ''), text: v }); }
    else scan(file, id, v, `${path}/${k}`, out);
  }
}

const strings: Hit[] = [];
for (const f of FILES) for (const r of load(f)) scan(f, String(r.id), r, '', strings);
const show = (h: Hit): string => `${h.file}/${h.id}/${h.path}: ${h.text}`;

describe('экранный текст эпохи 1812', () => {
  it('сторож видит поля всех полок', () => {
    expect(new Set(strings.map((h) => h.file)).size).toBeGreaterThanOrEqual(9);
    expect(strings.length).toBeGreaterThan(300);
  });

  it('нет служебных заметок о чтении источника', () => {
    const bad = strings.filter((h) => service(h.text, h.file));
    expect(bad.map(show)).toEqual([]);
  });

  it('нет латиницы на экране (кроме римских цифр)', () => {
    const bad = strings.filter((h) => latin(h.text).length > 0);
    expect(bad.map(show)).toEqual([]);
  });

  it('даты жизни в одном виде: год цифрами, без «г.»', () => {
    const lives = strings.filter((h) => h.file === 'people' && (h.path === 'born' || h.path === 'died'));
    expect(lives.length).toBeGreaterThan(40);
    const bad = lives.filter((h) => !/\b1[5-9]\d\d\b/.test(h.text) || /\d\s*г\./.test(h.text));
    expect(bad.map(show)).toEqual([]);
  });

  it('одно имя — одно написание (Барклай-де-Толли, Студянка, Фридрих Вильгельм, Тарутинский бой)', () => {
    const SECOND = [/Баркла[йяюе]м? де Толли/, /Студёнк/, /Фридрих-Вильгельм/, /Тарутинск\S+ сражени/];
    const bad = strings.filter((h) => SECOND.some((rx) => rx.test(h.text)));
    expect(bad.map(show)).toEqual([]);
  });

  it('подпись портрета в карточке — по-русски', () => {
    const bad = load('people').flatMap((p) => {
      const q = p.portrait as Record<string, string> | undefined;
      return q ? (['title', 'maker', 'collection', 'date'] as const).filter((k) => latin(q[k] ?? '').length > 0).map((k) => `${String(p.id)}/${k}: ${q[k]}`) : [];
    });
    expect(bad).toEqual([]);
  });

  it('сторож действительно ловит нарушение', () => {
    const probe: Hit[] = [];
    scan('probe', 'x', { text: 'Пересказ по БРЭ', role: 'général', provenance: { citationDetail: 'Not in text' } }, '', probe);
    expect(probe.filter((h) => service(h.text)).length).toBe(1);
    expect(probe.filter((h) => latin(h.text).length > 0).length).toBe(1);
  });
});
