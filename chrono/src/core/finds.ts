/* core/finds.ts — «Находки»: small true details of the epoch that a viewer finds by himself.

   A find is not a fact of its own: it is a pointer to a record the cartridge already holds (a verbatim excerpt, a fog by the hour,
   a post on a battle's clock, a fire seen from a named place), cut to one phrase, with that record's provenance and an evidence
   label. The list is written by a generator (tools/gen_finds_<era>.py) into a file beside the page; the cartridge's schema does
   not know it. What is shown is a function of the film's moment — the chapter on the globe, the battle and its minute on a plan
   or on the ground — and of nothing else; which finds a viewer has opened is his own (ui/finds.ts keeps it), like a bookmark. */
import type { Evidence, Provenance } from '../types/chronoglobe';
import { isoToJdn } from './calendar';
import type { EraIndex } from './era';
import { type EntityRef, type Link, entityOf, linksOf, shortList } from './links';

/** 'thing': a thing lying on a ground (the cartridge's `fieldThings`), found on the globe and the plan as well as at 1:1 */
export type FindKind = 'words' | 'air' | 'place' | 'post' | 'fire' | 'weather' | 'sheet' | 'thing';
export interface Find {
  id: string;
  kind: FindKind;
  /** the kicker of the card: what kind of detail, and its hour where it has one */
  label: string;
  /** one phrase, read in 5–8 seconds */
  text: string;
  at: { lat: number; lng: number };
  chapterId: string;
  /** a battle whose field holds it: it is then also on that battle's plan and ground */
  battleId?: string;
  day: string; dayEnd?: string;
  /** minutes on the battle's clock (from the first midnight of its date) when it stands in full */
  fromMin?: number; toMin?: number;
  evidence: Evidence;
  provenance: Provenance;
  /** the thing of the cartridge «Связи» leads on from */
  about: EntityRef;
  /** the record it was read from: a path into the cartridge */
  record: string;
}
export const EVIDENCE_NAME: Record<Evidence, string> = { documented: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };

/** Reads the generator's file; anything that is not a find is left out. */
export function readFinds(raw: unknown): Find[] {
  const list = (raw as { finds?: unknown } | null)?.finds;
  if (!Array.isArray(list)) return [];
  return list.filter((f): f is Find => !!f && typeof f === 'object' && typeof (f as Find).id === 'string' && typeof (f as Find).text === 'string'
    && typeof (f as Find).at?.lat === 'number' && typeof (f as Find).provenance?.sourceId === 'string' && typeof (f as Find).about?.id === 'string');
}

/** What is wrong with a list against its cartridge: an empty answer means every find stands on a record with a known source. */
export function checkFinds(ix: EraIndex, finds: Find[]): string[] {
  const errors: string[] = [], ids = new Set<string>();
  for (const f of finds) {
    const at = `находка «${f.id}»`;
    if (ids.has(f.id)) errors.push(`${at}: повторяется`);
    ids.add(f.id);
    if (!ix.source(f.provenance.sourceId)) errors.push(`${at}: нет записи источника «${f.provenance.sourceId}»`);
    if (f.provenance.certainty === 'U') errors.push(`${at}: не сверено (отметка U)`);
    if (!entityOf(ix, f.about)) errors.push(`${at}: в пакете нет «${f.about.kind}:${f.about.id}»`);
    if (!ix.chapters.some((c) => c.id === f.chapterId)) errors.push(`${at}: нет главы «${f.chapterId}»`);
    if (f.battleId && !ix.battles.has(f.battleId)) errors.push(`${at}: нет сражения «${f.battleId}»`);
    if (!EVIDENCE_NAME[f.evidence]) errors.push(`${at}: нет метки достоверности`);
    if (f.text.length > 260) errors.push(`${at}: фраза длиннее 260 знаков`);
    if (!recordOf(ix, f)) errors.push(`${at}: в пакете нет записи «${f.record}»`);
  }
  return errors;
}

/** The record a find names, looked up in the cartridge. */
export function recordOf(ix: EraIndex, f: Find): unknown {
  const [head, id, ...rest] = f.record.split('/'), pkg = ix.pkg as unknown as Record<string, unknown>;
  const list = pkg[head!];
  let cur: unknown = Array.isArray(list) ? list.find((x) => (x as { id: string }).id === id) : undefined;
  for (const k of rest) {
    if (cur === undefined || cur === null) return undefined;
    const v: unknown = (cur as Record<string, unknown>)[k];
    cur = v !== undefined ? v : Array.isArray(cur) ? cur.find((x) => (x as { id?: string }).id === k) ?? cur[Number(k)] : undefined;
  }
  return cur;
}

export interface Moment {
  /** the film's chapter */
  chapterId: string;
  /** a battle whose plan or ground is open, and the minute its clock stands on */
  battleId?: string | null;
  minute?: number;
}
/** How long before and after its own minutes a find of a battle's clock can be met. */
export const NEAR_MIN = 45;

/** The finds that can be met at a moment: on the globe — those of the film's chapter; on a battle — those of its field, and of
    them the ones with their own minutes only near those minutes, the dated ones on their day of the battle's clock. */
export function findsAt(ix: EraIndex, finds: Find[], m: Moment): Find[] {
  if (!m.battleId) return finds.filter((f) => f.chapterId === m.chapterId);
  const b = ix.battles.get(m.battleId), minute = m.minute ?? 0;
  if (!b) return [];
  const day0 = isoToJdn(b.date.start), day = day0 + Math.floor(minute / 1440);
  return finds.filter((f) => {
    if (f.battleId !== m.battleId) return false;
    if (f.fromMin !== undefined && f.toMin !== undefined) return minute >= f.fromMin - NEAR_MIN && minute <= f.toMin + NEAR_MIN;
    /* words written on the eve or the morrow stay on the field through its days */
    return day >= Math.min(isoToJdn(f.day), day0) - 0 && day <= Math.max(isoToJdn(f.dayEnd ?? f.day), day0) + 1;
  });
}

/** «Куда дальше»: the one tie the card offers — the most telling link of what the find is about, on the find's day. */
export function nextOf(ix: EraIndex, f: Find): Link | null {
  const day = isoToJdn(f.day);
  const own = (l: Link): boolean => !(l.to.kind === 'chapter' && l.to.id === f.chapterId) && !(f.battleId !== undefined && l.to.kind === 'battle' && l.to.id === f.battleId && f.about.kind !== 'battle');
  return shortList(linksOf(ix, f.about, { day }).filter(own), 1)[0] ?? null;
}
