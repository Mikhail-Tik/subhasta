/* story/courier/memory.ts — what the world of the courier's ride remembers: what he has seen, and what he has told to whom
   (board F-45). The one seam between the ride (lane G, field3d/courier — Astra's) and the lived story (this folder): the ride
   calls `saw` where the rider comes upon a thing; the stations read the memory and write what was said.

   The memory is a short code (`encode`/`decode`), so it travels in the page's address or its session store and a link gives the
   same state — there is no state a link cannot reach. History does not hang on it: whatever was seen or said, the packet rides
   on and the report is what it was. */
import { FACTS, type SeenAt } from './facts';

export interface Told { to: string; question: string; fact: string | null }
export interface Memory {
  /** the facts he has seen, by id */
  seen: string[];
  /** what he answered, in order (`fact` null: he kept silent) */
  told: Told[];
}

export const fresh = (): Memory => ({ seen: [], told: [] });
/** The memory of a rider who has done no more than his errand asks and has passed through the camp at dawn: what every pass
 *  has. The field and the road are for him to turn to. */
export const errand = (): Memory => ({ seen: FACTS.filter((f) => f.seenAt === 'errand' || f.seenAt === 'camp').map((f) => f.id), told: [] });

/** he has come upon it (the ride's call); twice is once */
export function saw(m: Memory, fact: string): Memory {
  return m.seen.includes(fact) || !FACTS.some((f) => f.id === fact) ? m : { ...m, seen: [...m.seen, fact] };
}
/** everything that is to be seen at a place of the way */
export function sawAt(m: Memory, at: SeenAt): Memory {
  return FACTS.filter((f) => f.seenAt === at).reduce((acc, f) => saw(acc, f.id), m);
}
export const has = (m: Memory, fact: string): boolean => m.seen.includes(fact);
export function tell(m: Memory, to: string, question: string, fact: string | null): Memory {
  return { ...m, told: [...m.told.filter((t) => !(t.to === to && t.question === question)), { to, question, fact }] };
}
export const answerTo = (m: Memory, to: string, question: string): Told | undefined => m.told.find((t) => t.to === to && t.question === question);

/** What this pass has left unseen: the places of the way that still hold something, and how many things each. It is what a
 *  rider comes back for. */
export function unseen(m: Memory): { at: SeenAt; count: number }[] {
  const out: { at: SeenAt; count: number }[] = [];
  for (const at of ['camp', 'field', 'road'] as const) {
    const count = FACTS.filter((f) => f.seenAt === at && !m.seen.includes(f.id)).length;
    if (count) out.push({ at, count });
  }
  return out;
}

/* the code: the seen facts as their numbers in FACTS, then the answers as «who.question.fact» */
export function encode(m: Memory): string {
  const seen = m.seen.map((id) => FACTS.findIndex((f) => f.id === id)).filter((i) => i >= 0).sort((a, b) => a - b).map((i) => i.toString(36)).join('');
  const told = m.told.map((t) => `${t.to}.${t.question}.${t.fact ?? '-'}`).join('~');
  return told ? `${seen}_${told}` : seen;
}
export function decode(code: string): Memory {
  const [s = '', t = ''] = code.split('_');
  const seen = [...new Set([...s].map((c) => FACTS[parseInt(c, 36)]?.id).filter((x): x is string => !!x))];
  const told = t ? t.split('~').map((x) => x.split('.')).filter((p) => p.length === 3 && p[0] && p[1])
    .map(([to, question, fact]) => ({ to: to!, question: question!, fact: fact === '-' ? null : fact! })).filter((x) => x.fact === null || FACTS.some((f) => f.id === x.fact)) : [];
  return { seen, told };
}
