/* klass/store.ts — что помнит браузер учителя: какие уроки заданы, коды результатов, порядок. Без имён; на сайт ничего не уходит. */
import { workAt } from './codes';
import { type Move, readMoves } from './order';

const KEY = 'cg-8-klass-v1';
export interface Saved { given: string[]; res: Record<string, number[]>; moves: Move[] }

export function readSaved(text: string | null): Saved {
  const out: Saved = { given: [], res: {}, moves: [] };
  try {
    const x = JSON.parse(text ?? '') as { given?: unknown; res?: unknown; moves?: unknown };
    if (Array.isArray(x.given)) out.given = [...new Set(x.given.filter((c): c is string => typeof c === 'string' && !!workAt(c)))];
    if (x.res && typeof x.res === 'object') for (const [c, l] of Object.entries(x.res)) if (workAt(c) && Array.isArray(l)) out.res[c] = l.filter((b): b is number => Number.isInteger(b) && b >= 0);
    out.moves = readMoves({ v: 1, moves: x.moves });
  } catch { /* пусто или испорчено: начинаем с чистого листа */ }
  return out;
}
export function load(): Saved { try { return readSaved(localStorage.getItem(KEY)); } catch { return readSaved(null); } }
/** false — браузер не даёт хранить (частное окно): страница работает, но после закрытия забудет. */
export function save(s: Saved): boolean { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ...s })); return true; } catch { return false; } }
