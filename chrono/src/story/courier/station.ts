/* story/courier/station.ts — the courier's story at a station of the 1:1 scenes (board F-45): what a person of the scene asks him
   now, what he may answer, what was made of his last answer, what is said about the station since, what this pass has left unseen —
   and, when the stationmaster has no more questions, the rider's own report beside the real one. The scene's engine
   (field3d/room) only shows what this gives it and tells it which answer was touched.

   The memory is its short code (memory.ts) in the page's address — `?courier=…`, beside the scene's own route — so a link gives
   the same rider with the same things seen and said; the page's session keeps a copy under one key, which the ride (lane G)
   writes too. Nothing here changes the scene or its history. */
import type { Sourced } from '../../types/sandbox';
import { type Asker, ASKING_BASIS, answer, type Option, rumours, TORZHOK, turn } from './asking';
import { EXAM, FACTS } from './facts';
import { decode, encode, errand, type Memory, unseen } from './memory';
import { compare, type Compared, REAL } from './report';

const KEY = 'cg-courier';
const STATIONS: Readonly<Record<string, readonly Asker[]>> = { 'torzhok-1812': TORZHOK };
/** the person the rider's own report is put together with, by scene, and the thing on whose table the sheet is laid */
const CLERK: Readonly<Record<string, string>> = { 'torzhok-1812': 'torzhok-master' };
const DESK: Readonly<Record<string, string>> = { 'torzhok-1812': 'book' };
/** the thing of the scene the report is written beside (the stationmaster's book on his table); '' — the scene has no such table */
export const deskOf = (scene: string): string => DESK[scene] ?? '';

let memory: Memory | null = null;
const replies = new Map<string, string>();
let picked: string[] = [], compared: Compared | null = null;

const PARAM = 'courier';
function store(): Storage | null { try { return typeof sessionStorage === 'undefined' ? null : sessionStorage; } catch { return null; } }
/** the code the page's address carries (a link to this very rider), or '' */
export function fromAddress(search: string): string { return new URLSearchParams(search).get(PARAM) ?? ''; }
/** the address with the rider's memory in it: the path, the scene's route and every other part are left as they are */
export function withMemory(href: string, code: string): string {
  const u = new URL(href);
  u.searchParams.set(PARAM, code);
  return u.toString();
}
export function recall(): Memory {
  if (memory) return memory;
  const code = (typeof location === 'undefined' ? '' : fromAddress(location.search)) || store()?.getItem(KEY);
  memory = code ? decode(code) : errand();
  if (!memory.seen.length) memory = errand();
  return memory;
}
function keep(m: Memory): void {
  memory = m;
  const code = encode(m);
  try { store()?.setItem(KEY, code); } catch { /* a full or closed store: the memory lives as long as the page */ }
  /* into the address, without a step of history: the link now gives this rider */
  try { if (typeof history !== 'undefined' && typeof location !== 'undefined') history.replaceState(history.state, '', withMemory(location.href, code)); } catch { /* an address that cannot be written (a file opened from disk): the session copy stays */ }
}
/** begin the errand anew (a test, a new rider) */
export function forget(m: Memory = errand()): void { replies.clear(); picked = []; compared = null; keep(m); }

const PLACE: Record<string, string> = { camp: 'лагерь на рассвете', field: 'поле сражения', road: 'дорогу за Можайском' };
export interface Report {
  facts: { id: string; label: string; on: boolean }[];
  toggle(id: string): void;
  lay(): void;
  compared: Compared | null;
  real: { text: string; by: string; after: string; source: Sourced };
}
export interface Asked {
  who: string;
  /** what he made of the rider's last answer ('' before the first) */
  reply: string;
  /** his open question; null when he has none left */
  question: { line: string; options: Option[] } | null;
  pick(fact: string | null): void;
  /** what is said about the station that the rider never said */
  rumours: string[];
  /** what this pass has left unseen ('' when nothing) */
  left: string;
  basis: string;
  /** the editions the rider's possible answers stand on, for «Источник» */
  sources: Sourced[];
  report: Report | null;
}

/** What the person `figure` of the scene asks the rider now; null for one who asks nothing. `changed` is called when an answer was
 *  given or the report was touched: the caller shows the card anew. */
export function asking(scene: string, figure: string, changed: () => void): Asked | null {
  const askers = STATIONS[scene], a = askers?.find((x) => x.id === figure);
  if (!askers || !a) return null;
  const m = recall(), t = turn(a, m), gone = unseen(m);
  const sources: Sourced[] = FACTS.filter((f) => m.seen.includes(f.id)).map((f) => ({ text: f.said, provenance: [...f.provenance], evidence: f.provenance.length ? 'confirmed' : 'reconstruction', ...(f.basis ? { basis: f.basis } : {}) }));
  const done = t.kind === 'done', clerk = CLERK[scene] === figure;
  return {
    who: a.who,
    reply: replies.get(a.id) ?? '',
    question: t.kind === 'ask' ? { line: t.line, options: t.options } : null,
    pick(fact) {
      const r = answer(a, recall(), fact);
      if (!r) return;
      /* an answer beside the point is met by the question asked once more: that is his whole reply */
      keep(r.memory); replies.set(a.id, r.exact || r.mis || fact === null ? r.line : ''); changed();
    },
    rumours: rumours(askers, m).filter((r) => r.from !== a.id).map((r) => r.text),
    left: gone.length ? `Вы не видели: ${gone.map((g) => PLACE[g.at]).join(', ')}. О чём не видел — не скажешь; это для другого проезда.` : '',
    basis: `${ASKING_BASIS} Тема экзамена: ${EXAM.exam}, ${EXAM.subject}, ${EXAM.code} — «${EXAM.wording}».`,
    sources: done && clerk ? [...sources, { text: `${REAL.by}. ${REAL.after}`, provenance: [REAL.provenance], evidence: 'confirmed' }] : sources,
    report: done && clerk ? {
      facts: FACTS.filter((f) => m.seen.includes(f.id)).map((f) => ({ id: f.id, label: f.said, on: picked.includes(f.id) })),
      toggle(id) { picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]; compared = null; changed(); },
      lay() { compared = compare(picked); changed(); },
      compared,
      real: { text: REAL.text, by: REAL.by, after: REAL.after, source: { text: `${REAL.by}. ${REAL.after}`, provenance: [REAL.provenance], evidence: 'confirmed' } },
    } : null,
  };
}
