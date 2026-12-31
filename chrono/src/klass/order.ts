/* klass/order.ts — порядок учителя. Программа (lessons.ts) не меняется; поверх неё лежит список правок, по одной на перенос.
   Новый наш урок встаёт на своё место и чужих правок не сбивает. Правка с пропавшим соседом ставит урок в конец четверти. */
import type { Quarter } from './lessons';

export interface Move {
  id: string;
  q?: Quarter;
  /** после какого урока; пустая строка — первым */
  after?: string;
  hide?: true;
}
export interface Slot { id: string; q: Quarter }
export interface Order { slots: Slot[]; hidden: string[] }

export function arrange(base: readonly Slot[], moves: readonly Move[]): Order {
  const slots = base.map(({ id, q }) => ({ id, q })), hidden: string[] = [];
  for (const m of moves) {
    const home = base.find((s) => s.id === m.id);
    if (!home) continue;
    const at = slots.findIndex((s) => s.id === m.id);
    if (at >= 0) slots.splice(at, 1);
    const was = hidden.indexOf(m.id);
    if (was >= 0) hidden.splice(was, 1);
    if (m.hide) { hidden.push(m.id); continue; }
    const q = m.q ?? home.q, first = slots.findIndex((s) => s.q >= q), end = slots.findIndex((s) => s.q > q);
    const next = slots.findIndex((s) => s.id === m.after && s.q === q);
    const to = next >= 0 ? next + 1 : m.after === '' ? first : end;
    slots.splice(to < 0 ? slots.length : to, 0, { id: m.id, q });
  }
  return { slots, hidden };
}

const same = (a: Order, b: Order): boolean => JSON.stringify([a.slots, [...a.hidden].sort()]) === JSON.stringify([b.slots, [...b.hidden].sort()]);

/** Добавить перенос и выбросить правки, которые больше ничего не меняют. */
export function moved(base: readonly Slot[], moves: readonly Move[], m: Move): Move[] {
  let out = [...moves, m];
  const want = arrange(base, out);
  for (let i = 0; i < out.length;) {
    const less = out.filter((_, k) => k !== i);
    if (same(arrange(base, less), want)) out = less; else i++;
  }
  return out;
}

/** Правки из браузера или из ссылки: берём только то, что понимаем. */
export function readMoves(x: unknown): Move[] {
  const list = (x as { v?: unknown; moves?: unknown } | null)?.v === 1 ? (x as { moves?: unknown }).moves : undefined;
  if (!Array.isArray(list)) return [];
  return list.slice(0, 400).flatMap((m: Partial<Move> | null): Move[] => {
    if (typeof m?.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(m.id)) return [];
    if (m.hide === true) return [{ id: m.id, hide: true }];
    const q = m.q === 1 || m.q === 2 || m.q === 3 || m.q === 4 ? m.q : undefined;
    const after = typeof m.after === 'string' && /^[a-z0-9-]{0,40}$/.test(m.after) ? m.after : undefined;
    return [{ id: m.id, ...(q && { q }), ...(after !== undefined && { after }) }];
  });
}

/* В адресе порядок — base64 без знаков, которые мессенджер мог бы испортить. Внутри только латиница. */
export const packMoves = (moves: readonly Move[]): string =>
  btoa(JSON.stringify({ v: 1, klass: 8, moves })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unpackMoves(s: string): Move[] {
  try { return readMoves(JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')))); } catch { return []; }
}
