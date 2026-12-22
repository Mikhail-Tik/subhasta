/* core/sametime.ts — «В это же время» for one moment: a few short lines about other places on the same day.

   The film shows one place at a time; the strongest answer to «and meanwhile?» is a line or two from somewhere else on the very same
   day. The lines are read from what the cartridge already holds, in this order: the synchrony grid's documents of the day from the
   other regions of the chapter (their headlines; once the grid's shelf is read), the chronicle's events of the day elsewhere, the
   grid of these days (three weeks either side, nearest first, each line with its own date — from any chapter: a day near the
   seam of two chapters still hears both; a record known only to the month stands for every day of it, with its month), and
   the heads of state — where their road puts them that day, else their realm and its capital, never a stay no record gives (with
   the medallion where the cartridge draws one). A place within 60 km of the scene's own is not «elsewhere» (Moscow is, for the
   field of Borodino); one place gives one line. Nothing is invented: a line is a headline, a title or a name as the cartridge
   words it. Whatever a new cartridge or a fuller world brings (Cadiz, Washington, London, Vienna, Stockholm,
   Constantinople) comes into the lines by the same rule; a head of state's realm is not said where a voice of the grid from his
   capital stands within these days — the real voice is the line. A function of the day, the place and the chapter. */
import { formatDual, formatMonths, isoToJdn, jdnToIso } from './calendar';
import type { EraIndex } from './era';
import type { LatLng } from './math';
import { type PersonEntry, rulesOn } from './shelves';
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
  /** the line's own day, when it is not the scene's («6 (18) июня»): the grid's documents of these days */
  when?: string;
  /** the moment a touch sends the film to (a day number): the scene's own day, or the nearest day of the line's own span */
  day: number;
  /** the room's page of the line */
  open: { kind: 'doc' | 'event' | 'person'; id: string };
  /** a head of state: his medallion */
  person?: PersonEntry;
}

/** Further than this from the scene's place a line is «elsewhere» (km). */
export const ELSEWHERE_KM = 60;
/** A document of the chapter's grid at most this many days from the scene's day still stands for «these days», with its date. */
export const NEAR_DAYS = 21;
/** Farther than this from the scene, a voice is of the wide world (a ribbon keeps a place for one). */
export const FAR_KM = 1500;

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
/** A record's span in days: a month is the whole month of its start (the cartridge puts a month's date in its middle). */
function span(d: HistoricalDate): [number, number] {
  if (d.precision !== 'month') { const a = isoToJdn(d.start); return [a, d.end ? isoToJdn(d.end) : a]; }
  const a = isoToJdn(d.start.slice(0, 8) + '01'), last = d.end ?? d.start;
  const next = Number(last.slice(5, 7)) === 12 ? `${Number(last.slice(0, 4)) + 1}-01-01` : `${last.slice(0, 5)}${String(Number(last.slice(5, 7)) + 1).padStart(2, '0')}-01`;
  return [a, isoToJdn(next) - 1];
}
/** How many days a record stands from the day: 0 when it covers it; a month counts from its whole span; a year is too far. */
function apart(d: HistoricalDate, day: number): number {
  if (d.precision === 'year' || d.precision === 'season') return Infinity;
  const [a, z] = span(d);
  return day < a ? a - day : day > z ? day - z : 0;
}
/** A record's day as the ribbon says it beside its words: the day in both styles without the year (the scene's own year), a month by name. */
function dayLabel(d: HistoricalDate, dual: boolean, year: string): string {
  const t = d.precision === 'month' ? formatMonths(d.start, d.end, ' г.', dual) : formatDual(d.start, d.end, ' г.', dual);
  return t.replace(new RegExp(`\\s*${year}\\s*г\\.$`), '');
}
/** A place's name as a line can carry it: before its first comma or bracket. */
const short = (name: string): string => name.split(/[,(]/)[0]!.trim();
/** A headline that opens with its own place («Лондон: принц-регент…», «Париж, 23 октября: …») loses that opening beside the place. */
function unplaced(headline: string, place: string): string {
  if (!place || !headline.startsWith(place)) return headline;
  const m = /^[^:«]{0,40}:\s*/.exec(headline);
  const rest = m ? headline.slice(m[0].length) : '';
  return rest ? rest[0]!.toUpperCase() + rest.slice(1) : headline;
}

export function sameTimeOf(ix: EraIndex, day: number, here: LatLng | null, chapterIndex: number, max = 3): SameLine[] {
  const d = Math.floor(day), out: SameLine[] = [], places = new Set<string>(), year = jdnToIso(d).slice(0, 4);
  const elsewhere = (p: LatLng | null | undefined): boolean => !!p && (!here || km(p, here) > ELSEWHERE_KM);
  const push = (l: SameLine): void => {
    if (out.length >= max || places.has(l.place) || !elsewhere(l.at)) return;
    places.add(l.place); out.push(l);
  };
  /* the grid's documents (their headlines: the grid's shelf holds them) and the chronicle's events of the very day, elsewhere; the
     scene's own chapter first, then the rest of the grid, so that a seam between chapters does not cut the same days apart */
  const order = ix.chapters.map((_, i) => i).sort((a, b) => (a === chapterIndex ? -1 : b === chapterIndex ? 1 : a - b));
  const grid = ix.has('synchrony') ? order.flatMap((i) => ix.gridOf(i)).map((e) => ix.nodes.get(e.id)).filter((n) => !!n) : [];
  /* the nearest day of a record's span to the scene's day: where a touch sends the film */
  const dayOf = (h: HistoricalDate): number => {
    const [a, z] = span(h);
    return d < a ? a : d > z ? z : d;
  };
  const node = (n: (typeof grid)[number], when?: string): SameLine => {
    const region = ix.regions.find((r) => r.id === n.regionId);
    const at = n.place?.coord ?? ix.regionPlace(n.regionId, chapterIndex)?.coord ?? null;
    const place = short(n.place?.name ?? region?.name ?? '');
    return { key: `n:${n.id}`, place, text: unplaced(n.headline, place), at, day: dayOf(n.date), open: { kind: 'doc', id: n.id }, ...(when ? { when } : {}) };
  };
  for (const n of grid) if (covers(n.date, d)) push(node(n));
  for (const e of ix.events) {
    if (!e.place || !covers(e.date, d)) continue;
    push({ key: `e:${e.id}`, place: short(e.place.name), text: e.title, at: e.place.coord, day: d, open: { kind: 'event', id: e.id } });
  }
  /* then the chapter's grid of these days, nearest first, each with its own date: what the other places wrote and said then */
  const near = grid.map((n, i) => ({ n, i, k: apart(n.date, d) })).filter((x) => x.k <= NEAR_DAYS && !covers(x.n.date, d))
    .sort((a, b) => a.k - b.k || a.i - b.i);
  /* a ribbon holds at most one record known only to its month: the other lines speak of a day of their own */
  /* …and of three lines, one comes from far away when these days have a voice there: the same time in the wide world, not only nearby */
  let months = 0;
  const far = (n: (typeof grid)[number]): boolean => {
    const at = n.place?.coord ?? ix.regionPlace(n.regionId, chapterIndex)?.coord;
    return !!here && !!at && km(at, here) > FAR_KM;
  };
  const waiting = near.filter(({ n }) => far(n) && !places.has(short(n.place?.name ?? '')));
  for (const { n } of near) {
    const loose = n.date.precision !== 'day' && n.date.precision !== 'hour';
    if (loose && months >= 1) continue;
    if (here && !far(n) && out.length === max - 1 && waiting.length && !out.some((l) => !!l.at && km(l.at, here) > FAR_KM)) continue;
    const before = out.length;
    push(node(n, dayLabel(n.date, ix.dual, year)));
    if (loose && out.length > before) months++;
  }
  /* where the grid has a voice of these days, its place is spoken for: a head of state is not put in by his capital beside it */
  const voiced = grid.filter((n) => apart(n.date, d) <= NEAR_DAYS)
    .map((n) => n.place?.coord ?? ix.regionPlace(n.regionId, chapterIndex)?.coord).filter((p): p is LatLng => !!p);
  const spoken = (p: LatLng): boolean => voiced.some((v) => km(v, p) <= ELSEWHERE_KM);
  /* the heads of state: where his road puts him that day; where no record does, his realm and its capital — never a stay the
     records do not give (a different head leads each day) */
  const heads = [...ix.roster.values()].filter((p) => rulesOn(p, d, isoToJdn));
  for (let i = 0; i < heads.length && out.length < max; i++) {
    const p = heads[(d + i) % heads.length]!, realm = p.realm!, fix = ix.personAt(p.id, d);
    const open = { kind: 'person', id: p.id } as const;
    if (fix && !fix.moving) push({ key: `p:${p.id}`, place: short(fix.stop.place.name), text: fix.stop.what ? `${p.short}: ${fix.stop.what}` : `${p.short}, ${realm.title}`, at: fix.at, day: d, open, person: p });
    else if (!spoken(realm.seat.coord)) push({ key: `p:${p.id}`, place: short(realm.seat.name), text: `${realm.realm}: ${p.short}`, at: realm.seat.coord, day: d, open, person: p });
  }
  return out;
}
