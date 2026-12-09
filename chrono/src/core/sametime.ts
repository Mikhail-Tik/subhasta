/* core/sametime.ts — «В это же время» for one moment: a few short lines about other places on the same day.

   The film shows one place at a time; the strongest answer to «and meanwhile?» is a line or two from somewhere else on the very same
   day. The lines are read from what the cartridge already holds, in this order: the synchrony grid's documents of the day from the
   other regions of the chapter (their headlines; once the grid's shelf is read), the chronicle's events of the day elsewhere, and
   the heads of state — where their road puts them that day, else their realm and its capital, never a stay no record gives (with
   the medallion where the cartridge draws one). A place within 60 km of the scene's own is not «elsewhere» (Moscow is, for the
   field of Borodino); one place gives one line. Nothing is invented: a line is a headline, a title or a name as the cartridge
   words it. Whatever a new cartridge or a fuller world brings (Cadiz, Washington, London, Vienna, Stockholm,
   Constantinople) comes into the lines by the same rule. A function of the day, the place and the chapter. */
import { isoToJdn } from './calendar';
import type { EraIndex } from './era';
import type { LatLng } from './math';
import type { PersonEntry } from './shelves';
import type { HistoricalDate } from '../types/chronoglobe';

export interface SameLine {
  /** 'n:<node>' | 'e:<event>' | 'p:<person>' */
  key: string;
  /** where: «Петербург», «Вашингтон» */
  place: string;
  /** what: a document's headline, an event's title, a head of state and his title */
  text: string;
  /** where the globe looks when the line is touched */
  at: LatLng | null;
  /** the room's page of the line */
  open: { kind: 'doc' | 'event' | 'person'; id: string };
  /** a head of state: his medallion */
  person?: PersonEntry;
}

/** Further than this from the scene's place a line is «elsewhere» (km). */
export const ELSEWHERE_KM = 60;

const R = 6371;
function km(a: LatLng, b: LatLng): number {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** Whether a dated record covers the day (a record dated to a month or a year does not name the day: it is left out). */
function covers(d: HistoricalDate, day: number): boolean {
  if (d.precision !== 'day' && d.precision !== 'hour') return false;
  const a = isoToJdn(d.start), z = d.end ? isoToJdn(d.end) : a;
  return day >= a && day <= z;
}
/** A place's name as a line can carry it: before its first comma or bracket. */
const short = (name: string): string => name.split(/[,(]/)[0]!.trim();

export function sameTimeOf(ix: EraIndex, day: number, here: LatLng | null, chapterIndex: number, max = 3): SameLine[] {
  const d = Math.floor(day), out: SameLine[] = [], places = new Set<string>();
  const elsewhere = (p: LatLng | null | undefined): boolean => !!p && (!here || km(p, here) > ELSEWHERE_KM);
  const push = (l: SameLine): void => {
    if (out.length >= max || places.has(l.place) || !elsewhere(l.at)) return;
    places.add(l.place); out.push(l);
  };
  /* the grid's documents of the day from the other regions: their headlines (the grid's shelf holds them) */
  if (ix.has('synchrony')) {
    for (const e of ix.gridOf(chapterIndex)) {
      if (!covers(e.date, d)) continue;
      const n = ix.nodes.get(e.id);
      if (!n) continue;
      const region = ix.regions.find((r) => r.id === n.regionId);
      const at = n.place?.coord ?? ix.regionPlace(n.regionId, chapterIndex)?.coord ?? null;
      push({ key: `n:${n.id}`, place: short(n.place?.name ?? region?.name ?? ''), text: n.headline, at, open: { kind: 'doc', id: n.id } });
    }
  }
  /* the chronicle's events of the day elsewhere */
  for (const e of ix.events) {
    if (!e.place || !covers(e.date, d)) continue;
    push({ key: `e:${e.id}`, place: short(e.place.name), text: e.title, at: e.place.coord, open: { kind: 'event', id: e.id } });
  }
  /* the heads of state: where his road puts him that day; where no record does, his realm and its capital — never a stay the
     records do not give (a different head leads each day) */
  const heads = [...ix.roster.values()].filter((p) => p.realm);
  for (let i = 0; i < heads.length && out.length < max; i++) {
    const p = heads[(d + i) % heads.length]!, realm = p.realm!, fix = ix.personAt(p.id, d);
    const open = { kind: 'person', id: p.id } as const;
    if (fix && !fix.moving) push({ key: `p:${p.id}`, place: short(fix.stop.place.name), text: fix.stop.what ? `${p.short}: ${fix.stop.what}` : `${p.short}, ${realm.title}`, at: fix.at, open, person: p });
    else push({ key: `p:${p.id}`, place: short(realm.seat.name), text: `${realm.realm}: ${p.short}`, at: realm.seat.coord, open, person: p });
  }
  return out;
}
