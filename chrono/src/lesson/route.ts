/* lesson/route.ts — a lesson's route: the stops a teacher takes a class through, read and checked without the page (LESSONS.md).

   A stop names a place the way the page already names it: by its address (the fragment every view writes for itself — a 1:1
   scene with its state after «~», a field at its hour and through someone's eyes, a battle's plan, a scene after a painting, a
   page of the reading room) or, on the globe, by a scene of the film (its chapter, its place in the chapter and its day). So a
   new scene, a new field or a new cartridge can stand in a route the day it has an address: nothing here knows a place by name.

   The route adds no facts. Its words are the teacher's: a question to the class, a task, a note for himself. The facts, their
   sources and their marks stay with the places the route opens (CLAUDE.md §8).

   Everything read from outside (a link, a file, this browser's storage) goes through `readRoute`: what is unknown or too long is
   cut or dropped and said so, never thrown, so an old file or someone else's opens as far as it can. No DOM, no Three. */

import { readHand, readView } from './view';

export const ROUTE_FORMAT = 1 as const;

/** The lengths the screen has room for (a line read in the seconds it is shown: CLAUDE.md §3), and how many of a kind. */
export const LIMITS = {
  title: 80, about: 240, author: 60, grade: 40,
  stops: 40, stopTitle: 70, say: 320, note: 1500, looks: 6, label: 48,
  address: 400, id: 60,
} as const;

/** A page of the reading room a detail opens (ui/roomdoor.ts `Route`, the kinds a lesson needs). */
export const PAGE_KINDS = ['person', 'unit', 'battle', 'event', 'doc'] as const;
export type PageKind = typeof PAGE_KINDS[number];
export interface PageRef { kind: PageKind; id: string }

/** A sheet of the page a detail opens: «В это же время», «Связи», «Картины» of the chapter, «Часы боя». */
export const SHEETS = ['sync', 'links', 'pictures', 'hours'] as const;
export type SheetName = typeof SHEETS[number];

/** Where a stop takes the world. */
export type StopPlace =
  /** a scene of the film on the globe: the chapter, the scene's number in it (0 — its first) and its day, to find it again if the
   *  chapter's scenes change; the film's own camera */
  | { kind: 'film'; chapter: string; beat?: number; date?: string }
  /** any place the page writes an address for (core/address.ts, core/groundAddress.ts, core/sandbox.ts, ui/roomdoor.ts) */
  | { kind: 'address'; hash: string }
  /** the free camera over a point of the globe, at a height (km) and a tilt (degrees), on a day of the film */
  | { kind: 'globe'; lat: number; lng: number; km: number; tilt?: number; chapter?: string; date?: string };

/** A detail of a stop the teacher turns the class to: a button on the stop's card. */
export type StopLook =
  | { kind: 'page'; label: string; ref: PageRef }
  /** a point on the globe: the camera turns to it and a ring marks it */
  | { kind: 'point'; label: string; lat: number; lng: number }
  /** the camera follows a person along his road (the film's days) */
  | { kind: 'follow'; label: string; person: string }
  /** a thing of a 1:1 scene: taken up and brought before the eye */
  | { kind: 'thing'; label: string; id: string }
  /** the battle's clock to an hour, on its plan or its ground ('HH:MM') */
  | { kind: 'hour'; label: string; time: string }
  | { kind: 'sheet'; label: string; sheet: SheetName }
  /** another view of the same moment by its address: other eyes at the same hour, another room of the scene */
  | { kind: 'view'; label: string; hash: string };

export interface LessonStop {
  id: string;
  /** what the class reads on the strip and the card */
  title: string;
  at: StopPlace;
  /** what the class reads on the card: a question, a task, one line to look for */
  say?: string;
  /** the teacher's own words: on the teacher's side only (folded on the card, in the teacher's window) */
  note?: string;
  look?: StopLook[];
  /** the world plays on arrival (the film, the battle's clock, a scene's people); by default it holds */
  run?: boolean;
  /** the camera's view the teacher recorded at the stop (lesson/view.ts): the place opens, then the camera goes there on its
   *  curve; without it, the place's own first view */
  view?: string;
  /** a field's or a town's thing open at the stop (lesson/view.ts `handCode`): its card, in the hand, its action done or not */
  hand?: string;
  /** planned minutes at the stop */
  minutes?: number;
}

export interface LessonRoute {
  format: typeof ROUTE_FORMAT;
  id: string;
  title: string;
  /** one line on the route's card: what the class will see and do */
  about?: string;
  /** the cartridge the route is for (`CARTRIDGES` in data/eras/index.ts) */
  era: string;
  /** the product's name (brand.ts) for the routes that come with the page; a teacher's name if he gives one */
  author?: string;
  grade?: string;
  minutes?: number;
  stops: LessonStop[];
}

/** What was cut or dropped while a route was read, in words a teacher can be shown. */
export interface ReadResult { route: LessonRoute | null; dropped: string[] }

const ID = /^[a-z0-9][a-z0-9-]*$/;
/* an address the page writes: letters, digits and the few marks of its forms (a scene's state «~s=lab&a=furnace.1», an encoded id) */
const ADDRESS = /^#[A-Za-z0-9][A-Za-z0-9~=&.,%_-]*$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^[+-]?\d{4,6}-\d{2}-\d{2}$/;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
/** Plain text, its runs of white space folded (a line break kept in the teacher's notes), cut to its room with «…». */
export function clip(v: unknown, max: number, lines = false): string {
  if (typeof v !== 'string') return '';
  let s = lines ? v.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : v.replace(/\s+/g, ' ').trim();
  /* no control characters: a pasted text may carry them */
  s = s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
}
/* Russian letters spelt in latin ones, so a teacher's «Бородино за урок» gives «borodino-za-urok» for its id and its file's name */
const LATIN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'iu', я: 'ia', і: 'i', ѣ: 'e', ѳ: 'f', ѵ: 'i',
};
/** An id from a name or an old id: lower-case latin letters, digits and hyphens; Russian letters are spelt in latin ones. */
export function slug(v: unknown, fallback: string): string {
  const s = typeof v === 'string' ? v.toLowerCase().replace(/[а-яёіѣѳѵ]/g, (c) => LATIN[c] ?? '').replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, LIMITS.id) : '';
  return ID.test(s) ? s : fallback;
}
const num = (v: unknown, lo: number, hi: number): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : undefined);

/** Whether an address is one a stop may carry: the page's own forms, never a lesson's (a route does not open a route). */
export function isStopAddress(hash: unknown): hash is string {
  return typeof hash === 'string' && hash.length <= LIMITS.address && ADDRESS.test(hash) && !hash.startsWith('#lesson');
}

function readPlace(v: unknown, where: string, dropped: string[]): StopPlace | null {
  if (!isObj(v)) { dropped.push(`${where}: нет места`); return null; }
  if (v.kind === 'film') {
    const chapter = typeof v.chapter === 'string' && ID.test(v.chapter) ? v.chapter : '';
    if (!chapter) { dropped.push(`${where}: глава без имени`); return null; }
    const out: StopPlace = { kind: 'film', chapter };
    const beat = num(v.beat, 0, 999);
    if (beat !== undefined && Number.isInteger(beat)) out.beat = beat;
    if (typeof v.date === 'string' && DATE.test(v.date)) out.date = v.date;
    return out;
  }
  if (v.kind === 'address') {
    if (!isStopAddress(v.hash)) { dropped.push(`${where}: адрес места не читается`); return null; }
    return { kind: 'address', hash: v.hash };
  }
  if (v.kind === 'globe') {
    const lat = num(v.lat, -90, 90), lng = num(v.lng, -180, 180), km = num(v.km, 0.05, 40000);
    if (lat === undefined || lng === undefined || km === undefined) { dropped.push(`${where}: точка на глобусе не читается`); return null; }
    const out: StopPlace = { kind: 'globe', lat, lng, km };
    const tilt = num(v.tilt, 0, 89);
    if (tilt !== undefined) out.tilt = tilt;
    if (typeof v.chapter === 'string' && ID.test(v.chapter)) out.chapter = v.chapter;
    if (typeof v.date === 'string' && DATE.test(v.date)) out.date = v.date;
    return out;
  }
  dropped.push(`${where}: неизвестный вид места`);
  return null;
}

function readLook(v: unknown, where: string, dropped: string[]): StopLook | null {
  if (!isObj(v)) return null;
  const label = clip(v.label, LIMITS.label);
  if (!label) { dropped.push(`${where}: деталь без подписи`); return null; }
  switch (v.kind) {
    case 'page': {
      const r = v.ref;
      if (isObj(r) && (PAGE_KINDS as readonly unknown[]).includes(r.kind) && typeof r.id === 'string' && ID.test(r.id)) return { kind: 'page', label, ref: { kind: r.kind as PageKind, id: r.id } };
      break;
    }
    case 'point': {
      const lat = num(v.lat, -90, 90), lng = num(v.lng, -180, 180);
      if (lat !== undefined && lng !== undefined) return { kind: 'point', label, lat, lng };
      break;
    }
    case 'follow': if (typeof v.person === 'string' && ID.test(v.person)) return { kind: 'follow', label, person: v.person }; break;
    case 'thing': if (typeof v.id === 'string' && ID.test(v.id)) return { kind: 'thing', label, id: v.id }; break;
    case 'hour': if (typeof v.time === 'string' && TIME.test(v.time)) return { kind: 'hour', label, time: v.time }; break;
    case 'sheet': if ((SHEETS as readonly unknown[]).includes(v.sheet)) return { kind: 'sheet', label, sheet: v.sheet as SheetName }; break;
    case 'view': if (isStopAddress(v.hash)) return { kind: 'view', label, hash: v.hash }; break;
  }
  dropped.push(`${where}: деталь «${label}» не читается`);
  return null;
}

/** A route from anything: a file, a link, this browser's storage. Null when there is nothing to play (no title or no stop). */
export function readRoute(raw: unknown): ReadResult {
  const dropped: string[] = [];
  if (!isObj(raw)) return { route: null, dropped: ['это не маршрут урока'] };
  if (typeof raw.format === 'number' && raw.format > ROUTE_FORMAT) dropped.push('маршрут записан более новой версией: открыто то, что эта версия понимает');
  const title = clip(raw.title, LIMITS.title);
  const era = typeof raw.era === 'string' && ID.test(raw.era) ? raw.era : '';
  if (!title) return { route: null, dropped: [...dropped, 'у маршрута нет названия'] };
  if (!era) return { route: null, dropped: [...dropped, 'не сказано, для какой эпохи маршрут'] };
  const list = Array.isArray(raw.stops) ? raw.stops : [];
  if (list.length > LIMITS.stops) dropped.push(`остановок больше ${LIMITS.stops}: лишние отброшены`);
  const stops: LessonStop[] = [];
  const ids = new Set<string>();
  list.slice(0, LIMITS.stops).forEach((s, i) => {
    const where = `остановка ${i + 1}`;
    if (!isObj(s)) { dropped.push(`${where}: не читается`); return; }
    const at = readPlace(s.at, where, dropped);
    if (!at) return;
    const stopTitle = clip(s.title, LIMITS.stopTitle) || `Остановка ${stops.length + 1}`;
    let id = slug(s.id, `s${i + 1}`);
    while (ids.has(id)) id = `${id}-${i + 1}`;
    ids.add(id);
    const stop: LessonStop = { id, title: stopTitle, at };
    const say = clip(s.say, LIMITS.say), note = clip(s.note, LIMITS.note, true);
    if (say) stop.say = say;
    if (note) stop.note = note;
    if (Array.isArray(s.look)) {
      if (s.look.length > LIMITS.looks) dropped.push(`${where}: деталей больше ${LIMITS.looks}`);
      const look = s.look.slice(0, LIMITS.looks).map((l) => readLook(l, where, dropped)).filter((l): l is StopLook => !!l);
      if (look.length) stop.look = look;
    }
    if (s.run === true) stop.run = true;
    if (s.hand !== undefined) { if (readHand(s.hand)) stop.hand = s.hand as string; else dropped.push(`${where}: вещь в руках не читается`); }
    if (s.view !== undefined) { if (readView(s.view)) stop.view = s.view as string; else dropped.push(`${where}: записанный вид не читается`); }
    const minutes = num(s.minutes, 0, 240);
    if (minutes !== undefined) stop.minutes = Math.round(minutes);
    stops.push(stop);
  });
  if (!stops.length) return { route: null, dropped: [...dropped, 'в маршруте нет ни одной остановки, которую можно открыть'] };
  const route: LessonRoute = { format: ROUTE_FORMAT, id: slug(raw.id, 'route'), title, era, stops };
  const about = clip(raw.about, LIMITS.about), author = clip(raw.author, LIMITS.author), grade = clip(raw.grade, LIMITS.grade);
  if (about) route.about = about;
  if (author) route.author = author;
  if (grade) route.grade = grade;
  const minutes = num(raw.minutes, 1, 480);
  if (minutes !== undefined) route.minutes = Math.round(minutes);
  return { route, dropped };
}

/** The route's planned length: its own figure, or the stops' minutes added up (0 when neither is given). */
export const plannedMinutes = (r: LessonRoute): number => r.minutes ?? r.stops.reduce((n, s) => n + (s.minutes ?? 0), 0);

/** «9 остановок», «1 остановка», «3 остановки». */
export function stopsWord(n: number): string {
  const d = n % 10, dd = n % 100;
  const w = d === 1 && dd !== 11 ? 'остановка' : d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? 'остановки' : 'остановок';
  return `${n}\u00a0${w}`;
}
