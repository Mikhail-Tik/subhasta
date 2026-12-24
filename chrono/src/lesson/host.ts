/* lesson/host.ts — what the lesson asks of the page, and the few readings of the cartridge it makes itself.

   The page (main.ts) makes the host out of its own functions: the same transitions a click makes (the dive under the haze, the
   field's descent, the scene's arrival), the same clocks, the same sheets. The lesson never draws a place and never moves a camera
   itself (CLAUDE.md §3: no jumps of the camera). The readings below are pure and tested (tests/lesson-player.test.ts). */
import type { BeatKey, EraIndex } from '../core/era';
import { formatDualDay, isoToJdn, jdnToIso } from '../core/calendar';
import type { GroundRoute } from '../data/eras';
import type { LessonStop, PageRef, SheetName, StopLook, StopPlace } from './route';
import type { HandState, StopView } from './view';

/** Where the page stands now, for «+ Этот кадр»: its address as the page writes it, the film's scene when the globe plays the
 *  film, and a title the teacher may keep or change. */
export interface Here { hash: string; beat: BeatKey | null; title: string }

/** What the lesson asks of the page: each one the page's own act, as a click or a link makes it. */
/** A door by the eye in a scene (U-18). */
export interface StopDoor { label: string; far: number; into: string; inside: boolean }

export interface LessonHost {
  /** the cartridge the page plays (a route of another one is not opened) */
  readonly era: string;
  readonly ix: EraIndex;
  /** the places of the switcher (data/eras/index.ts GROUND_ROUTES): titles and years for the stops that are addresses */
  readonly routes: readonly GroundRoute[];
  /** the film on the globe at a moment of its line (0–1): a place at 1:1 is left under the haze, the film's camera flies there */
  film(t: number): void;
  /** the free camera over a point, at a height (km) and a tilt; the film at a moment, if one is given */
  overGlobe(lat: number, lng: number, km: number, tilt?: number, t?: number): void;
  /** a place by its address, as a link opens it */
  open(hash: string): void;
  /** the address the page shows now */
  address(): string;
  /** the ground of this battle, if it is the one open: its clock to a minute and (if named) its lesson's eyes, in place — no new
   *  ground is built; false when another place is on the screen */
  eyes(battle: string, minute: number, id: string): boolean;
  /** a page of the reading room */
  page(ref: PageRef): void;
  /** the globe's camera turns to a point, marked */
  glance(lat: number, lng: number): void;
  /** the globe's camera follows a person along his road */
  follow(person: string): void;
  /** a thing of the 1:1 scene on the screen taken up and brought before the eye; false when there is no such scene */
  take(thing: string): boolean;
  /** the battle's clock to a minute of its first day, on its plan or its ground; false when no battle is open */
  minutes(m: number): boolean;
  sheet(name: SheetName): void;
  /** holds the world of the place on screen (the film, the battle's clock, a scene's people), or lets it run */
  hold(on: boolean): void;
  /** whether it is held now; null — this place has no clock to hold (the Paris pilot, a battle's plan), or it is on its way */
  held(): boolean | null;
  /** which place is on the screen ('' while one is on its way): a new one is held as the stop asks once it has come */
  placeKey(): string;
  here(): Here;
  /** the projector (H): set it, or only ask */
  projector(on?: boolean): boolean;
  /** the sheet «Урок» put away (a route starts), or opened (from the bar of a route being made) */
  closeSheet(): void;
  openSheet(): void;
  /** the reading room's shelf of the cartridge's short lessons («Урок за три минуты») */
  shortLessons(): void;
  /** the camera's view on the screen as a stop records it (lesson/view.ts), null where the place has no view of its own to give
   *  (the film's camera, a battle's plan, the reading room) */
  view(): StopView | null;
  /** the camera to a recorded view, on its curve; false while the place is not ready for it or is of another kind */
  see(v: StopView): boolean;
  /** the thing of the field or town on the screen whose card is open, null when none (F-25 `ground.thing`) */
  hand(): HandState | null;
  /** a thing's recorded state on the field or town on the screen; false when that ground has no such thing or none is open */
  showHand(s: HandState): boolean;
  /** U-18: in a 1:1 scene, the door nearest the eye in the space it stands in — its words, how far (m), the space beyond and
   *  whether that space is a house's inside seen from out of doors; null on any other place, or a space with no door */
  door(): StopDoor | null;
  /** the place's camera still on its way in (a scene's flight from the sky to its door and on in): not yet the stop's view */
  arriving(): boolean;
  /** U-16: the parts a place at this address will need (a 1:1 scene's engine and its data, a ground's engine and shelves) read
   *  ahead in the browser's rest, while the class is still on the stop before it: «Дальше» then waits for less */
  prepare(place: Pick<AddressPlace, 'what' | 'id'>): void;
  /** U-18: the eye walks to that door and on through it, as a tap on the floor by it does (F-32); false where there is none */
  enter(): boolean;
}

/** A field's dated bookmark (core/groundAddress.ts): the battle, the minute from its first day's midnight, the eyes. */
export function groundBookmark(hash: string, ix: Pick<EraIndex, 'fields'>): { battle: string; minute: number; eyes: string } | null {
  const m = /^#ground-([a-z0-9-]+?)-d(\d{4}-\d{2}-\d{2})-([01]\d|2[0-3])([0-5]\d)(?:-([a-z0-9-]+))?$/.exec(hash);
  const b = m ? ix.fields.get(m[1]!) : undefined;
  if (!m || !b) return null;
  const day = isoToJdn(m[2]!) - isoToJdn(b.date.start);
  return { battle: m[1]!, minute: day * 1440 + Number(m[3]) * 60 + Number(m[4]), eyes: m[5] ?? '' };
}

/** A stop's place opened by the page's own acts. A field's bookmark on the ground already open changes its hour and its eyes in
 *  place; an address the page is opening already (a reload) is left to it. */
export function goStop(host: LessonHost, at: StopPlace): void {
  if (at.kind === 'film') { const b = filmBeat(host.ix, at); if (b) host.film(b.t); return; }
  if (at.kind === 'globe') {
    const c = at.chapter ? host.ix.chapters.find((x) => x.id === at.chapter) : undefined;
    const day = at.date ? isoToJdn(at.date) + 0.5 : Number.NaN;
    const t = Number.isFinite(day) && day >= host.ix.dayOfT(0) && day <= host.ix.dayOfT(1) ? host.ix.tOfDay(day) : c?.timelineStart;
    host.overGlobe(at.lat, at.lng, at.km, at.tilt, t);
    return;
  }
  goAddress(host, at.hash);
}
function goAddress(host: LessonHost, hash: string): void {
  const chapter = host.ix.chapters.find((c) => '#' + c.id === hash);
  if (chapter) { host.film(chapter.timelineStart); return; }
  const g = groundBookmark(hash, host.ix);
  if (g && host.eyes(g.battle, g.minute, g.eyes)) return;
  if (hash === host.address() && host.placeKey() === '') return;
  host.open(hash);
}

/** A detail of a stop shown by the page's own acts. */
export function showLook(host: LessonHost, l: StopLook): void {
  switch (l.kind) {
    case 'page': host.page(l.ref); return;
    case 'point': host.glance(l.lat, l.lng); return;
    case 'follow': host.follow(l.person); return;
    case 'thing': host.take(l.id); return;
    case 'hour': host.minutes(Number(l.time.slice(0, 2)) * 60 + Number(l.time.slice(3, 5))); return;
    case 'sheet': host.sheet(l.sheet); return;
    case 'view': goAddress(host, l.hash); return;
  }
}

/** The scene of the film a stop names: its number in the chapter if that scene is still on the stop's day, else the first scene
 *  of the chapter not before that day, else the chapter's first. Null when the cartridge has no such chapter. */
export function filmBeat(ix: Pick<EraIndex, 'chapters' | 'beats'>, at: { chapter: string; beat?: number; date?: string }): BeatKey | null {
  const ci = ix.chapters.findIndex((c) => c.id === at.chapter);
  if (ci < 0) return null;
  const beats = ix.beats.filter((b) => b.chapterIndex === ci);
  if (!beats.length) return null;
  const dayOf = (b: BeatKey): string => jdnToIso(Math.floor(b.day));
  if (at.beat !== undefined) {
    const b = beats[at.beat];
    if (b && (!at.date || dayOf(b) === at.date)) return b;
  }
  if (at.date) {
    const jd = isoToJdn(at.date);
    const b = beats.find((x) => Math.floor(x.day) >= jd);
    if (b) return b;
  }
  return beats[0]!;
}
/** The film's scene the page shows now, as a stop's place. */
export function filmPlace(key: BeatKey): Extract<StopPlace, { kind: 'film' }> {
  return { kind: 'film', chapter: key.chapter.id, beat: key.beatInChapter, date: jdnToIso(Math.floor(key.day)) };
}

/** The place a stop's address opens, read from the address alone: a 1:1 scene or a field of the switcher, a battle's plan or film,
 *  a reading-room page. Its name and its day as the cartridge holds them. */
export interface AddressPlace { what: 'scene' | 'field' | 'plan' | 'film' | 'picture' | 'page' | 'links' | 'chapter' | 'other'; id: string; title: string; date?: string; year?: number }
export function placeOfAddress(hash: string, ix: Pick<EraIndex, 'chapters' | 'fields'>, routes: readonly GroundRoute[]): AddressPlace {
  const h = hash.split('~')[0]!;
  const chapter = ix.chapters.find((c) => '#' + c.id === h);
  if (chapter) return { what: 'chapter', id: chapter.id, title: chapter.title };
  /* a place of the switcher by its own address first (a scene's id may end in its year: «fili-1812»), then a field's dated
     bookmark, then the old form with a clock alone (core/address.ts) */
  const exact = routes.find((r) => [r.id, ...(r.aliases ?? [])].some((id) => h === '#ground-' + id));
  const dated = /^#ground-([a-z0-9-]+?)-d(\d{4}-\d{2}-\d{2})-\d{4}(?:-[a-z0-9-]+)?$/.exec(h);
  const legacy = /^#ground-([a-z][a-z0-9]*(?:-18(?:12|25))?)(?:-\d{4})?(?:-[a-z]+)?$/.exec(h);
  const ground = exact?.id ?? dated?.[1] ?? (legacy && ix.fields.has(legacy[1]!) ? legacy[1] : undefined);
  if (ground) {
    const r = routes.find((x) => x.id === ground || x.aliases?.includes(ground));
    const field = ix.fields.get(r?.id ?? ground);
    const date = dated?.[2] ?? (r?.engine === 'field' ? r.arrival?.date : undefined) ?? field?.date.start;
    const out: AddressPlace = { what: r?.engine === 'room' || r?.engine === 'paris' ? 'scene' : 'field', id: r?.id ?? ground, title: r ? (r.engine === 'field' ? field?.name ?? r.title : r.title) : field?.name ?? ground };
    if (date) out.date = date;
    if (r) out.year = r.year;
    return out;
  }
  const battle = /^#(plan|film|day)-([a-z0-9-]+?)(?:-\d{4})?$/.exec(h);
  if (battle) {
    const f = ix.fields.get(battle[2]!);
    const out: AddressPlace = { what: battle[1] === 'plan' ? 'plan' : 'film', id: battle[2]!, title: f?.name ?? battle[2]! };
    if (f) out.date = f.date.start;
    return out;
  }
  const picture = /^#scene-([a-z0-9-]+)$/.exec(h);
  if (picture) return { what: 'picture', id: picture[1]!, title: 'Сцена по картине' };
  if (/^#links-/.test(h)) return { what: 'links', id: h.slice(7), title: 'Связи' };
  if (/^#([nupwfbei])-/.test(h) || h === '#v' || h === '#x') return { what: 'page', id: h.slice(1), title: 'Читальный зал' };
  return { what: 'other', id: h.slice(1), title: h.slice(1) };
}

/** The day of a stop's place as the strip and the card say it: «26 августа (7 сентября) 1812 г.», a year alone for a scene of the
 *  time machine, '' when the place has no day of its own (a page of the reading room). */
export function stopWhen(stop: LessonStop, ix: Pick<EraIndex, 'chapters' | 'beats' | 'fields' | 'dual'>, routes: readonly GroundRoute[]): string {
  const at = stop.at;
  if (at.kind === 'film') {
    const b = filmBeat(ix, at);
    return b ? formatDualDay(jdnToIso(Math.floor(b.day)), ' г.', ix.dual) : '';
  }
  if (at.kind === 'globe') {
    if (at.date) return formatDualDay(at.date, ' г.', ix.dual);
    return ix.chapters.find((c) => c.id === at.chapter)?.dateDisplay ?? '';
  }
  const p = placeOfAddress(at.hash, ix, routes);
  if (p.what === 'chapter') return ix.chapters.find((c) => c.id === p.id)?.dateDisplay ?? '';
  if (p.what === 'scene' && p.year !== undefined) return p.year < 0 ? `${-p.year} до н.\u00a0э.` : `${p.year}\u00a0г.`;
  if (p.date) {
    /* the old style is Russia's before 1918; a scene abroad in its own year is written in the new style only */
    const dual = ix.dual && Number(p.date.slice(0, 4)) < 1918;
    return formatDualDay(p.date, ' г.', dual);
  }
  return '';
}
