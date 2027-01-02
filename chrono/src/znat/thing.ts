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
/** связь с соседом: id, адрес и чем именно они связаны. Адрес `setka/узел` ведёт в «Сетку»: внутри неё переход идёт на месте, снаружи открывает её рядом */
export interface Near { id: string; hash?: string; name: string; why: string }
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
export const cited = (t: Thing): string[] => [...t.must.figures, ...t.must.lines, ...(t.must.formula ? [t.must.formula] : []), ...t.more.flatMap((c) => (c.table ? [c.table] : []))].map((x) => x.src).concat(t.more.flatMap((c) => c.src));
