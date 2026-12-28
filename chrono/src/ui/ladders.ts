/* ui/ladders.ts — the descent «от большого к малому» (board A-37) for any 1:1 scene of the time machine, not Borodino's alone.

   A ladder is a few heights over one place: the Earth of the year, the country, the town, the quarter (where the scene names one),
   and last the scene itself, the eyes of one who stands in it. The globe's own free camera flies the heights above; the last rung
   opens the scene the way the page opens it from the globe (the dive and the haze), and the way back up is the scene's own way out
   (the globe comes out low over the same point and rises). What a rung says is taken from the scene's own sourced records, nothing
   is written here: its date line, its «В это же время» lines (each by its place: the town's own go to the town, those inside the
   place go to the last rung, the rest to the country), its lede and its measure. A scene joins with one entry in LADDERS: the
   names of its heights and where the globe looks from at each. Recipe for a new scene: BOARD.md, A-37. */
import type { RoomScene, Sourced } from '../types/sandbox';
import type { StopMark, StopText } from './descent';

/** where the globe's free camera looks from: latitude, longitude, distance (km), pitch and bearing (degrees) */
export type Pose = readonly [number, number, number, number, number];
/** a view inside the scene itself (field3d/shared/sight.ts RoomSight): a space, the eye's point, where it looks, its field (degrees) */
export interface InSight { space: string; x: number; y: number; z: number; bearing: number; tilt: number; lens: number }
/** a rung: the globe flies to `fly`; or the scene, opened in `space`, flies its eye to `sight`; the last rung is the scene's opening */
export interface Rung extends StopMark { fly?: Pose; sight?: InSight }
export interface LadderSpec {
  /** the scene's route id (data/eras GroundRoute, engine 'room') */
  route: string;
  country: { name: string; fly: Pose };
  town: { name: string; fly: Pose };
  /** the quarter: from the globe (`fly`) where the globe is sharp enough, or from the scene's own air over its yard (`sight`) */
  quarter?: { name: string; fly?: Pose; sight?: InSight };
  /** the last rung's name: what the eyes find there (a table, a bench) */
  last: string;
  /** words that mark a «В это же время» place as the scene's own (its lines go to the last rung) */
  here: string[];
  /** where the Earth is seen from: the part of the world the place is in */
  earth: Pose;
}

export const LADDERS: Record<string, LadderSpec> = {
  'lomonosov-lab-1752': {
    route: 'lomonosov-lab-1752',
    earth: [54, 26, 9800, 0, 0],
    country: { name: 'Россия', fly: [59.2, 33.5, 2300, 22, 0] },
    town: { name: 'Петербург', fly: [59.94, 30.3, 70, 38, 0] },
    /* at a few kilometres the globe's ground is a blur: the island is seen from the scene's own air, over the yard on the 2-я линия */
    quarter: { name: 'Васильевский остров', sight: { space: 'yard', x: -30, y: 12, z: 10, bearing: 65, tilt: -17, lens: 55 } },
    last: 'Стол',
    here: ['лаборатория'],
  },
};

export const ladderRungs = (l: LadderSpec): Rung[] => [
  { id: 'earth', name: 'Земля', fly: l.earth },
  { id: 'country', name: l.country.name, fly: l.country.fly },
  { id: 'town', name: l.town.name, fly: l.town.fly },
  ...(l.quarter ? [{ id: 'quarter', name: l.quarter.name, fly: l.quarter.fly, sight: l.quarter.sight }] : []),
  { id: 'scene', name: l.last },
];

/** The source of a sourced line, short: its author and the head of its title, with the page. */
export function sourceOf(s: Sourced, scene: Pick<RoomScene, 'sources'>): string | undefined {
  const p = s.provenance?.[0];
  if (!p) return undefined;
  const src = (scene.sources ?? []).find((q) => q.id === p.sourceId);
  if (!src) return p.citationDetail || undefined;
  const who = String(src.authorOrInstitution ?? '').split(';')[0]!.trim();
  const title = String(src.title ?? '').split(/[.:]/)[0]!.trim();
  return [who, title, p.citationDetail].filter(Boolean).join(', ');
}

const up = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const MONTHS_ONE = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
/** an ISO date as the screen says it, as precise as it is: «6 сентября 1751», «сентябрь 1751», a year stays a year */
export function dayWords(iso: string): string {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso);
  if (!m) return iso;
  const month = MONTHS[Number(m[2]) - 1] ?? '';
  return m[3] ? `${Number(m[3])} ${month} ${m[1]}` : `${MONTHS_ONE[Number(m[2]) - 1] ?? ''} ${m[1]}`;
}

/** What each rung says, from the scene's own records. */
export function ladderWords(l: LadderSpec, rung: string, scene: RoomScene): StopText {
  const line = (s: Sourced): { text: string; source?: string } => ({ text: s.text, source: sourceOf(s, scene) });
  const town = l.town.name;
  /* only what had already happened by the scene's day: a line of the year after would read as a mistake on the way down into this one */
  const same = (scene.sametime ?? []).filter((q) => !scene.date || q.date.slice(0, scene.date.length) <= scene.date);
  const own = (q: (typeof same)[number]): boolean => l.here.some((w) => q.place?.includes(w));
  const inTown = (q: (typeof same)[number]): boolean => q.place === town || !!q.place?.startsWith(town + ',');
  const inside = same.filter(own), ofTown = same.filter((q) => !own(q) && inTown(q)), beyond = same.filter((q) => !own(q) && !inTown(q));
  const dated = (q: (typeof same)[number]): { text: string; source?: string } => ({ ...line(q.line), text: `${q.place}, ${dayWords(q.date)}: ${q.line.text}` });
  switch (rung) {
    case 'earth':
      return { big: String(scene.year), small: [{ text: `${up(scene.dateLine ?? String(scene.year))}. ${scene.place}.` }] };
    case 'country':
      return { big: l.country.name, small: beyond.length ? beyond.slice(0, 2).map(dated) : [{ text: `${up(scene.dateLine ?? String(scene.year))}.` }] };
    case 'town':
      return { big: town, small: ofTown.slice(0, 2).map(dated) };
    case 'quarter':
      return { big: l.quarter?.name ?? town, small: scene.fabric?.measure ? [line(scene.fabric.measure)] : [] };
    default:
      return { big: l.last, small: [{ text: `${scene.person?.name ?? scene.title}${scene.person?.life ? `, ${scene.person.life}` : ''}.` }, line(scene.lede), ...inside.slice(0, 1).map(dated)] };
  }
}
