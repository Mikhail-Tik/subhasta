import { oldStyle, parseIso, type Ymd } from './calendar';
import type { EraIndex } from './era';
import type { Provenance, SynchronyNode } from '../types/chronoglobe';

export type Language = 'ru' | 'en';
export type Words = Record<Language, string>;
interface Stop {
  place: Words; voice: Words; text: Words; reading: Words;
  nodeId?: string;
  personStop?: { personId: string; date: string };
  record?: { sourceId: string; citation: string; date: string; lat: number; lng: number; coordinateSourceId: string };
  thenNow?: { sourceId: string; text: Words };
}
export interface ReadingLesson {
  id: string; title: Words; stops: Stop[]; question: Words;
  answers: { text: Words; feedback: Words; correct?: boolean }[];
}

export interface ReadingStop extends Stop {
  date: string; dual: boolean; lat: number; lng: number; citations: Provenance[]; node?: SynchronyNode;
}

/** Read coordinates, dates and edition references from the same records the atlas uses. */
export function locateStop(ix: EraIndex, stop: Stop): ReadingStop {
  const doc = stop.nodeId ? ix.nodes.get(stop.nodeId) : undefined;
  if (stop.personStop && doc) {
    const anchor = stop.personStop;
    const at = ix.people.get(anchor.personId)?.stops?.find((s) => s.from === anchor.date);
    if (at) return { ...stop, date: at.from, dual: ix.dual, ...at.place.coord, citations: [doc.provenance, at.provenance], node: doc };
  } else if (doc?.place) {
    return { ...stop, date: doc.date.start, dual: ix.dual, ...doc.place.coord, citations: [doc.provenance], node: doc };
  } else if (stop.record) {
    const r = stop.record;
    return { ...stop, date: r.date, dual: false, lat: r.lat, lng: r.lng, citations: [
      { sourceId: r.sourceId, citationDetail: r.citation, certainty: 'V' },
      { sourceId: r.coordinateSourceId, citationDetail: 'Historic settlement location', certainty: 'V' },
    ] };
  }
  throw new Error('Lesson stop has no dated location: ' + stop.place.en);
}

export function lessonDate(iso: string, lang: Language, dual: boolean): string {
  const formatter = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'ru-RU', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const day = (v: Ymd) => formatter.format(new Date(Date.UTC(v.y, v.m - 1, v.d)));
  const n = parseIso(iso);
  if (!dual) return day(n) + ' ' + n.y + (lang === 'en' ? ' · Gregorian' : ' · н. ст.');
  return lang === 'en' ? day(n) + ' ' + n.y + ' · ' + day(oldStyle(iso)) + ' Old Style'
    : day(oldStyle(iso)) + ' (' + day(n) + ') ' + n.y;
}
