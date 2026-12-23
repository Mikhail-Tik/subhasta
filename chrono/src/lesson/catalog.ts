/* lesson/catalog.ts — everything a route can stop at, read from the registries (the cartridge's chapters and scenes, the places of
   the switcher, the scenes after paintings), so a place added to the page is in the catalog the same day, with no line here; and
   a stop described in words for the teacher's list. Pure: tests/lesson-builder.test.ts. */
import type { EraIndex } from '../core/era';
import { formatDualDay, jdnToIso } from '../core/calendar';
import type { GroundRoute } from '../data/eras';
import { filmBeat, groundBookmark, placeOfAddress } from './host';
import type { StopLook, StopPlace } from './route';

export interface CatalogItem { title: string; note: string; at: StopPlace }
export interface CatalogGroup { id: string; title: string; items: CatalogItem[] }

const yearOf = (y: number): string => (y < 0 ? `${-y} до н.\u00a0э.` : `${y}`);
const ENGINE: Record<GroundRoute['engine'], string> = { room: 'сцена 1:1', field: 'на земле 1:1', paris: 'на земле 1:1' };

/** The film's chapters, each with its scenes: a stop at any scene of the film. */
export function filmGroups(ix: Pick<EraIndex, 'chapters' | 'beats' | 'dual'>): CatalogGroup[] {
  return ix.chapters.map((c, ci) => ({
    id: `film-${c.id}`, title: c.title,
    items: ix.beats.filter((b) => b.chapterIndex === ci).map((b) => {
      const date = jdnToIso(Math.floor(b.day));
      return { title: b.what || c.title, note: formatDualDay(date, ' г.', ix.dual), at: { kind: 'film', chapter: c.id, beat: b.beatInChapter, date } satisfies StopPlace };
    }),
  }));
}

/** The places at 1:1 — the scenes of the time machine, the fields and towns, the Paris pilot — in the order of the years. */
export function placeGroup(routes: readonly GroundRoute[], ix: Pick<EraIndex, 'fields'>): CatalogGroup {
  const items = [...routes].filter((r) => !r.secondary).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'ru')).map((r) => ({
    title: r.engine === 'field' ? ix.fields.get(r.id)?.name ?? r.title : r.title,
    note: `${yearOf(r.year)} · ${ENGINE[r.engine]}${r.place && r.place !== r.title ? ` · ${r.place}` : ''}`,
    at: { kind: 'address', hash: `#ground-${r.id}` } satisfies StopPlace,
  }));
  return { id: 'places', title: 'Места 1:1: сцены, поля, города', items };
}

/** The scenes after paintings (core/scenes.ts): the painting set up on its ground, or over the globe. */
export function paintingGroup(scenes: readonly { id: string; title: string; date: string; painting: { creator: string } }[]): CatalogGroup {
  return { id: 'paintings', title: 'Сцены по картинам', items: scenes.map((s) => ({ title: s.title, note: `${s.painting.creator} · ${s.date.slice(0, 4)}`, at: { kind: 'address', hash: `#scene-${s.id}` } satisfies StopPlace })) };
}

/** A stop's place in words for the teacher's list: what kind of place, which, and when. */
export function describePlace(at: StopPlace, ix: Pick<EraIndex, 'chapters' | 'beats' | 'fields' | 'dual' | 'pkg'>, routes: readonly GroundRoute[]): string {
  if (at.kind === 'film') {
    const c = ix.chapters.find((x) => x.id === at.chapter), b = filmBeat(ix, at);
    if (!c || !b) return 'Сцена фильма — этой главы в картридже нет';
    return `Фильм · глава «${c.title}», сцена ${b.beatInChapter + 1} «${b.what}»`;
  }
  if (at.kind === 'globe') return `Облёт · ${at.lat.toFixed(2)}°, ${at.lng.toFixed(2)}°, ${Math.round(at.km)} км`;
  const p = placeOfAddress(at.hash, ix, routes);
  switch (p.what) {
    case 'chapter': return `Фильм · глава «${p.title}»`;
    case 'scene': return `Сцена 1:1 · ${p.title}${at.hash.includes('~') ? ' (с тем, что в ней сделано)' : ''}`;
    case 'field': {
      const g = groundBookmark(at.hash.split('~')[0]!, ix);
      if (!g) return `На земле 1:1 · ${p.title}`;
      const hh = String(Math.floor(g.minute / 60) % 24).padStart(2, '0'), mm = String(g.minute % 60).padStart(2, '0');
      const eyes = g.eyes ? ix.pkg.lessons?.flatMap((l) => l.perspectives ?? []).find((q) => q.id === g.eyes)?.label ?? g.eyes : '';
      return `На земле 1:1 · ${p.title}, ${hh}:${mm}${eyes ? ` · глазами: ${eyes}` : ''}`;
    }
    case 'plan': return `План сражения · ${p.title}`;
    case 'film': return `Фильм сражения · ${p.title}`;
    case 'picture': return `Сцена по картине · ${p.id}`;
    case 'page': return 'Страница читального зала';
    case 'links': return '«Связи»';
    default: return at.hash;
  }
}

/** A detail in words, for the list of a stop's details. */
export function describeLook(l: StopLook): string {
  switch (l.kind) {
    case 'page': return 'страница';
    case 'point': return 'точка на глобусе';
    case 'follow': return 'камера за человеком';
    case 'thing': return 'вещь в руки';
    case 'hour': return `час ${l.time}`;
    case 'sheet': return ({ sync: '«В это же время»', links: '«Связи»', pictures: '«Картины»', hours: '«Часы боя»' } as const)[l.sheet];
    case 'view': return 'другой вид';
  }
}
