/* setka/net.ts — сетка «8 класса»: узлы и связи, без страницы. Данные в uzly.json готовит поток «Карта» (README.md), здесь только правила.
   Страница показывает от узла не больше пяти дорог, и каждая говорит одной строкой, чем связаны. */
import raw from './uzly.json';
import { cellBy, kin, outer } from './table';

export type Kind = 'тема' | 'вещь' | 'закон' | 'человек' | 'место';
export type Tie = 'семья' | 'то же понятие' | 'человек и время';
export interface Node {
  id: string; name: string; subject: string; quarter: number | null; kind: Kind; /** одна строка */ one: string;
  /** id урока со сценой; с `budet` сцены ещё нет */ scene: string | null; budet?: boolean; src: string; cell?: { sign: string; number: number }; group?: string;
}
export interface Link { from: string; to: string; kind: Tie; why: string; /** та же связь со стороны `to`, если слова другие */ back?: string; src: string }
export interface Net { nodes: readonly Node[]; links: readonly Link[]; sources: Readonly<Record<string, { name: string; url?: string }>> }
export const NET = raw as unknown as Net;
export const TABLE = 'tablica', MOST = 5;

/** что в данных не сходится: связь в никуда, связь без причины, строка без источника */
export function faults(net: Net): string[] {
  const ids = new Set(net.nodes.map((n) => n.id)), bad: string[] = [], seen = new Set<string>();
  const cited = (s: string, where: string): void => { const keys = (s ?? '').split(' ').filter(Boolean); if (!keys.length) bad.push(`${where}: нет источника`); for (const k of keys) if (!net.sources[k]) bad.push(`${where}: источник ${k} не назван`); };
  if (ids.size !== net.nodes.length) bad.push('два узла с одним id');
  for (const n of net.nodes) { if (!n.one?.trim()) bad.push(`${n.id}: нет строки`); cited(n.src, n.id); }
  for (const l of net.links) {
    const where = `${l.from} → ${l.to}`, pair = [l.from, l.to].sort().join(' ');
    for (const e of [l.from, l.to]) if (!ids.has(e)) bad.push(`${where}: нет узла ${e}`);
    if (!l.why?.trim()) bad.push(`${where}: не сказано, чем связаны`);
    if (seen.has(pair)) bad.push(`${where}: связь названа дважды`); seen.add(pair);
    cited(l.src, where);
  }
  return bad;
}

const at = new Map(NET.nodes.map((n) => [n.id, n])), bySign = new Map(NET.nodes.filter((n) => n.cell).map((n) => [n.cell!.sign, n]));
export const node = (id: string): Node | undefined => at.get(id);
export const nodeOf = (sign: string): Node | undefined => bySign.get(sign);
export const isGroup = (n: Node): boolean => /^gr(\d|b)$/.test(n.id);
/** группа узла-элемента: связь «семья» с узлом группы */
export const groupOf = (n: Node): Node | undefined => { const l = NET.links.find((x) => x.from === n.id && x.kind === 'семья' && isGroup(at.get(x.to) ?? n)); return l && at.get(l.to); };
/** члены группы сверху вниз */
export const members = (g: Node): Node[] => NET.links.filter((l) => l.to === g.id && l.kind === 'семья').map((l) => at.get(l.from)!).filter((n) => n?.cell).sort((a, b) => a.cell!.number - b.cell!.number);

export interface Road { to: Node; why: string; kind: Tie }
const many = (n: number): string => (n === 1 ? 'один внешний электрон' : `${['', '', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь'][n]} внешних электрон${n < 5 ? 'а' : 'ов'}`);
/** сосед снизу для одного — сосед сверху для другого */
function seen(l: Link, from: Node, to: Node): string {
  if (l.from === from.id) return l.why;
  if (l.back) return l.back;
  if (l.kind === 'семья' && from.cell && to.cell) return to.cell.number < from.cell.number ? 'сосед сверху' : 'сосед снизу';
  return l.why;
}
/** самые сильные связи вещи, которые правило само не вынесло бы вперёд (слово координатора, 2 января) */
const FIRST: Readonly<Record<string, readonly string[]>> = { natriy: ['sol', 'spektr', 'devi'], sol: ['i-revolyuciya'], gallij: ['spektr', 'mendeleev'] };
/** тема программы (`f-tok`, `i-petr`): оглавление, а не вещь */
const topic = (n: Node): boolean => /^[a-z]{1,2}-/.test(n.id);
/** Все дороги от узла по порядку: семья, готовые уроки, самые сильные, вещи и люди (чужой предмет раньше своего), темы других предметов,
    темы своего; соседи по столбцу в конце: они стоят в семье. */
export function allRoads(n: Node): Road[] {
  const first = FIRST[n.id] ?? [];
  const all = NET.links.filter((l) => l.from === n.id || l.to === n.id).map((l) => {
    const to = at.get(l.from === n.id ? l.to : l.from)!, g = isGroup(to), c = n.cell && cellBy(n.cell.sign), far = to.subject !== n.subject;
    const why = g && c ? (c.main ? `вся семья: ${many(outer(c))}` : 'вся семья') : seen(l, n, to), f = first.indexOf(to.id);
    const rank = g ? 0 : to.scene && !to.budet ? 1 : f >= 0 ? 2 + f / 10 : l.kind === 'семья' ? 7 : topic(to) ? (far ? 5 : 6) : far ? 3 : 4;
    return { to, why, kind: l.kind, rank };
  });
  return all.sort((a, b) => a.rank - b.rank).map(({ to, why, kind }) => ({ to, why, kind }));
}
/** Что видно сразу: не больше пяти. Если среди них нет другого предмета, а связь с ним есть, последней встаёт она. */
export function roads(n: Node, most = MOST): Road[] {
  const all = allRoads(n), out = all.slice(0, most), far = all.find((r) => r.to.subject !== n.subject);
  if (far && !out.includes(far)) out[most - 1] = far;
  return out;
}
/** знаки подгруппы, которую зажигает клетка */
export const lights = (sign: string): string[] => { const c = cellBy(sign); return c ? kin(c).map((x) => x.sign) : []; };
/** имена источников узла */
export const sourcesOf = (src: string): { name: string; url?: string }[] => src.split(' ').map((k) => NET.sources[k]).filter((s) => !!s);
