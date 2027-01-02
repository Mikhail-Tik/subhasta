/* znat/thing.ts — что знать о вещи: данные карточки, без страницы и без сцены. Одна вещь — один файл рядом (natriy.ts).
   Два слоя: `must` помещается на экран телефона без прокрутки, `more` открывается отдельным нажатием.
   У каждого числа и утверждения есть `src`, ключ из `sources`. Нет источника — нет и строки (tests/znat.test.ts). */
export interface Source { name: string; url: string }
interface From { src: string }
/** крупное число: само число, единица и что оно значит для того, что ученик только что видел */
export interface Figure extends From { value: string; unit: string; means: string }
export interface Line extends From { what: string; is: string }
export interface Table extends From { head: readonly string[]; rows: readonly (readonly string[])[]; /** строка самой вещи */ own?: number }
export interface Chapter { title: string; text: string; table?: Table; src: readonly string[]; /** сосед по сетке уроков */ to?: Near }
/** Связь с другим уроком. Нет урока — нет hash. Для прежних карточек src необязателен. */
export interface Near { id: string; hash?: string; name: string; why: string; src?: string }
export interface Thing {
  id: string; name: string; kind: string;
  /** клетка таблицы, если вещь — элемент */
  cell?: { sign: string; number: number; mass: string; shells: readonly number[] };
  must: { figures: readonly Figure[]; formula?: From & { text: string; means: string }; lines: readonly Line[] };
  more: readonly Chapter[];
  near: readonly Near[];
  sources: Readonly<Record<string, Source>>;
}
/** все ссылки на источники, какие есть в карточке */
export const cited = (t: Thing): string[] => [
  ...t.must.figures.map((f) => f.src), ...t.must.lines.map((line) => line.src),
  ...(t.must.formula ? [t.must.formula.src] : []),
  ...t.more.flatMap((c) => [...c.src, ...(c.table ? [c.table.src] : []), ...(c.to?.src ? [c.to.src] : [])]),
  ...t.near.flatMap((n) => n.src ? [n.src] : []),
];
