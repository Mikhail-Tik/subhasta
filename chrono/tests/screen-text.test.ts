/* Сторож экранного текста (C-2): в полях, которые человек читает на экране, нет служебных заметок исследователя
   и латиницы. Подлинные слова на чужом языке живут только в `nameOriginal`, в выдержках и в `provenance`. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', '1812');
const FILES = ['chronicle', 'people', 'equipment', 'uniforms', 'arms', 'battles', 'lessons', 'forces'] as const;

/** Поля, которые выводятся на экран как текст. */
const SCREEN = new Set(['text', 'role', 'rank', 'post', 'born', 'died', 'timeLabel', 'description', 'usedBy', 'status']);
/** Ветки, где чужой язык и заметки о чтении законны: подлинное имя, выдержка, ссылка на источник. */
const SKIP = new Set(['provenance', 'roleProvenance', 'excerpt', 'nameOriginal']);

/** Служебные слова: следы того, как источник читали, а не то, что в нём сказано. */
const SERVICE = [
  'пересказ', 'прочитан', 'прочтени', 'в тексте не', 'в статье не', 'в записи не', 'на странице', 'по странице', 'по листу',
  'по заголовку страницы', 'в двух чтениях', 'по БРЭ', 'P.S.', 'решение автора', 'из этой среды', 'Not in', 'Перевод редакции',
];
const FN = /\bFN\b/;
const ROMAN = /^[IVXLCDM]+$/;
const service = (s: string): boolean => SERVICE.some((w) => s.toLowerCase().includes(w.toLowerCase())) || FN.test(s);

function latin(s: string): string[] {
  return (s.match(/[A-Za-zÀ-ÿ]{3,}/g) ?? []).filter((w) => !ROMAN.test(w));
}

function load(name: string): Array<Record<string, unknown>> {
  const d: unknown = JSON.parse(readFileSync(join(ERA, `${name}.generated.json`), 'utf8'));
  if (Array.isArray(d)) return d as Array<Record<string, unknown>>;
  return ((d as { lessons: unknown[] }).lessons ?? []) as Array<Record<string, unknown>>;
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
  it('сторож видит поля всех восьми полок', () => {
    expect(new Set(strings.map((h) => h.file)).size).toBeGreaterThanOrEqual(7);
    expect(strings.length).toBeGreaterThan(300);
  });

  it('нет служебных заметок о чтении источника', () => {
    const bad = strings.filter((h) => service(h.text));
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

  it('сторож действительно ловит нарушение', () => {
    const probe: Hit[] = [];
    scan('probe', 'x', { text: 'Пересказ по БРЭ', role: 'général', provenance: { citationDetail: 'Not in text' } }, '', probe);
    expect(probe.filter((h) => service(h.text)).length).toBe(1);
    expect(probe.filter((h) => latin(h.text).length > 0).length).toBe(1);
  });
});
