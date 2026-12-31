/* klass/codes.ts — код урока и код результата. Имени, класса и адреса в них нет, сервер им не нужен.
   Урок: 4812. Подготовка к контрольной: 5000 + сумма 2^(n−1) отмеченных уроков.
   Результат: «код – сумма верных заданий (1, 2, 4, 8, 16…) – проверочная цифра». Цифра ловит опечатки, от списывания не защищает. */
import { type Lesson, LESSONS, type Task } from './lessons';

export interface Work { code: string; title: string; lesson?: Lesson; tasks: readonly { task: Task; from: Lesson }[] }

const tasksOf = (list: readonly Lesson[]): Work['tasks'] => list.flatMap((from) => from.tasks.map((task) => ({ task, from })));
export const prepCode = (list: readonly Lesson[]): string => String(5000 + list.reduce((a, x) => a + 2 ** (x.n - 1), 0));

export function workAt(code: string, lessons: readonly Lesson[] = LESSONS): Work | undefined {
  const lesson = lessons.find((x) => x.code === code);
  if (lesson) return { code, title: lesson.title, lesson, tasks: tasksOf([lesson]) };
  if (!/^[5-9]\d{3}$/.test(code)) return undefined;
  const mask = +code - 5000, list = lessons.filter((x) => mask & 2 ** (x.n - 1));
  return list.length && prepCode(list) === code ? { code, title: 'Подготовка к контрольной', tasks: tasksOf(list) } : undefined;
}

const check = (s: string): number => [...s.replace(/\D/g, '')].reduce((a, c) => a + +c, 0) % 10;
export const resultCode = (code: string, bits: number): string => `${code}-${bits}-${check(`${code}${bits}`)}`;

/** Код ученика → работа и биты верных заданий. */
export function readResult(s: string, lessons: readonly Lesson[] = LESSONS): { work: Work; bits: number } | undefined {
  const m = /^(\d{4})[-–—‑](\d{1,9})[-–—‑](\d)$/.exec(s.trim()), work = m ? workAt(m[1]!, lessons) : undefined;
  if (!m || !work || +m[2]! >= 2 ** work.tasks.length || check(m[1]! + m[2]!) !== +m[3]!) return undefined;
  return { work, bits: +m[2]! };
}

/** Ответ-число: запятая или точка, пробелы не мешают. */
export const readNumber = (s: string): number | undefined => (/^[+-]?\d+([.,]\d+)?$/.test(s.replace(/\s/g, '')) ? parseFloat(s.replace(/\s/g, '').replace(',', '.')) : undefined);
export const inside = (v: number, [a, b]: readonly [number, number]): boolean => v >= a - 1e-9 && v <= b + 1e-9;

/* ── запись, которую сцена отдаёт в конце ── */
export interface SceneEnd { done: boolean; sec: number; data: Record<string, unknown> }
export function readEnd(x: unknown, id: string): SceneEnd | undefined {
  const r = x as { v?: unknown; id?: unknown; done?: unknown; sec?: unknown; data?: unknown } | null;
  if (r?.v !== 1 || r.id !== id) return undefined;
  return { done: r.done === true, sec: typeof r.sec === 'number' ? r.sec : 0, data: r.data && typeof r.data === 'object' ? (r.data as Record<string, unknown>) : {} };
}
/** Та же запись через postMessage: сама или в конверте `{ type: 'urok-konec', detail }`. */
export function readMessage(x: unknown, id: string): SceneEnd | undefined {
  const m = x as { type?: unknown; detail?: unknown } | null;
  return m && typeof m === 'object' && m.type === 'urok-konec' ? readEnd(m.detail, id) : readEnd(x, id);
}
