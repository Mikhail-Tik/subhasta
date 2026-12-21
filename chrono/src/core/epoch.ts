/* core/epoch.ts — the epoch as one whole: its threads and its passages «привело к».

   An epoch lies beside its cartridge, as its grounds do (data/eras/<era>/epoch.generated.json, written by tools/gen_frame_1812.py
   from data/research/v70): the schema of the cartridge is not touched. A thread is a line through the epoch — «Польский вопрос»,
   «Блокада Англии» — that names, in the order of their dates, the chapters and the events of the chronicle it runs through. A
   passage leads from one chapter or event to another it led to, in the words of the authority it rests on, with that authority's
   provenance: a passage without a provenance the library knows is not drawn (core/links.ts). Nothing here knows of 1812. */
import type { Provenance } from '../types/chronoglobe';

/** A chapter, an event of the chronicle, or a document of «В это же время» (a node of the synchrony): a line of the epoch may
    run through the words of its time — Karamzin in Paris, Derzhavin on Suvorov — as well as through its events. */
export interface EpochRef { kind: 'chapter' | 'event' | 'node'; id: string }
export interface EpochThread { id: string; title: string; items: EpochRef[] }
export interface EpochPassage { id: string; from: EpochRef; to: EpochRef; text: string; provenance: Provenance[] }
export interface Epoch { threads: EpochThread[]; causes: EpochPassage[] }

const isRef = (x: unknown): x is EpochRef => !!x && typeof x === 'object' && ((x as EpochRef).kind === 'chapter' || (x as EpochRef).kind === 'event' || (x as EpochRef).kind === 'node') && typeof (x as EpochRef).id === 'string';
const isProv = (x: unknown): x is Provenance => !!x && typeof x === 'object' && typeof (x as Provenance).sourceId === 'string' && typeof (x as Provenance).citationDetail === 'string';

/** The epoch as the page was handed it; anything not of its shape is left out, never guessed. */
export function readEpoch(raw: unknown): Epoch | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as { threads?: unknown; causes?: unknown };
  const threads = (Array.isArray(r.threads) ? r.threads : []).flatMap((t): EpochThread[] => {
    const x = t as EpochThread;
    return x && typeof x.id === 'string' && typeof x.title === 'string' && Array.isArray(x.items) ? [{ id: x.id, title: x.title, items: x.items.filter(isRef) }] : [];
  });
  const causes = (Array.isArray(r.causes) ? r.causes : []).flatMap((c): EpochPassage[] => {
    const x = c as EpochPassage;
    return x && typeof x.id === 'string' && isRef(x.from) && isRef(x.to) && typeof x.text === 'string' && Array.isArray(x.provenance) && x.provenance.length && x.provenance.every(isProv) ? [x] : [];
  });
  return threads.length || causes.length ? { threads, causes } : null;
}

/** What a thing led to and what it grew from, in the epoch's order. */
export function passagesOf(epoch: Epoch | null, ref: EpochRef): { out: EpochPassage[]; in: EpochPassage[] } {
  const same = (a: EpochRef): boolean => a.kind === ref.kind && a.id === ref.id;
  const list = epoch?.causes ?? [];
  return { out: list.filter((p) => same(p.from)), in: list.filter((p) => same(p.to)) };
}

/** The threads a thing runs on. */
export const threadsOf = (epoch: Epoch | null, ref: EpochRef): EpochThread[] =>
  (epoch?.threads ?? []).filter((t) => t.items.some((i) => i.kind === ref.kind && i.id === ref.id));
