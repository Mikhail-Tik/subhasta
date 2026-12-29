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
  town: { name: string; fly: Pose;
    /** what stood there in the ladder's year and is known where it stood: small names on the town, shown on this rung only */
    marks?: { name: string; lat: number; lng: number; side: 'left' | 'right'; dy: number }[] };
  /** the quarter: from the globe (`fly`) where the globe is sharp enough, or from the scene's own air over its yard (`sight`) */
  quarter?: { name: string; fly?: Pose; sight?: InSight };
  /** the last rung's name: what the eyes find there (a table, a bench) */
  last: string;
  /** words that mark a «В это же время» place as the scene's own (its lines go to the last rung) */
  here: string[];
  /** the ladder's own year, where the last rung is not the room scene's own (the experiment of 1756 under a room of 1752): the Earth says
   *  it, and no line after it is taken; only the year, as the source names it, no season */
  year?: number;
  /** the last rung opens a place of its own and not the room (src/lomonosov: `laboratory(host, arrival)`), where the eyes come in */
  lab?: { from: { x: number; y: number; z: number; yaw: number; pitch: number }; seconds: number;
    /** what the last rung says of it, with its source (the place's own card, src/lomonosov/card.ts) */
    words: { text: string; source: string }[] };
  /** where the Earth is seen from: the part of the world the place is in */
  earth: Pose;
}

export const LADDERS: Record<string, LadderSpec> = {
  'lomonosov-lab-1752': {
    route: 'lomonosov-lab-1752',
    earth: [54, 26, 9800, 0, 0],
    country: { name: 'Россия', fly: [59.2, 33.5, 2300, 22, 0] },
    /* the town to the right of the words, the gulf under them; low enough that the delta's islands read (fine tiles of level 6) */
    town: { name: 'Петербург', fly: [59.95, 30.18, 48, 36, 0],
      /* both stand where they stood in 1756 (the fortress from 1703, the Admiralty from 1704): their places are today's */
      marks: [
        { name: 'Петропавловская крепость', lat: 59.9500, lng: 30.3167, side: 'right', dy: -26 },
        { name: 'Адмиралтейство', lat: 59.9375, lng: 30.3086, side: 'right', dy: 22 },
      ] },
    /* at a few kilometres the globe's ground is a blur: the island is seen from the scene's own air, over the yard on the 2-я линия, from
       26 m over the neighbours' roofs, so the spires and the Kunstkamera stand over them (board LAB-4: the quarter is built round it) */
    quarter: { name: 'Васильевский остров', sight: { space: 'yard', x: -48, y: 26, z: 17, bearing: 65, tilt: -12, lens: 55 } },
    /* the last rung is the experiment with copper and fire (src/lomonosov, board LAB-2): the eyes come in under the ceiling at the hall's
       door and sit down at the table by themselves in 2.6 s (the point the LAB lane gave on the board, 28 Dec); the report that records
       such experiments is of 1756, so the whole ladder is of 1756 (the coordinator, 28 Dec) */
    last: 'Лаборатория',
    here: ['лаборатория'],
    year: 1756,
    lab: {
      from: { x: 2.6, y: 3.6, z: 1.2, yaw: 0.94, pitch: -0.7 }, seconds: 2.6,
      /* the year alone: the report is of October and November 1756 and names no month of the experiment (board LAB-5) */
      words: [{ text: 'Лаборатория Академии на Васильевском острове, 1756 год. В отчёте за этот год Ломоносов пишет, что нагревал металлы в запаянных сосудах: прибавляется ли вес от одного жара.', source: 'М. В. Ломоносов, Полное собрание сочинений, т. 10, с. 388, 392–393' }],
    },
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
  const until = l.year ? String(l.year) : scene.date;
  const same = (scene.sametime ?? []).filter((q) => !until || q.date.slice(0, until.length) <= until);
  const own = (q: (typeof same)[number]): boolean => l.here.some((w) => q.place?.includes(w));
  const inTown = (q: (typeof same)[number]): boolean => q.place === town || !!q.place?.startsWith(town + ',');
  const inside = same.filter(own), ofTown = same.filter((q) => !own(q) && inTown(q)), beyond = same.filter((q) => !own(q) && !inTown(q));
  const dated = (q: (typeof same)[number]): { text: string; source?: string } => ({ ...line(q.line), text: `${q.place}, ${dayWords(q.date)}: ${q.line.text}` });
  switch (rung) {
    case 'earth':
      return { big: String(l.year ?? scene.year), small: [{ text: l.year ? `${scene.place}, ${l.year} год.` : `${up(scene.dateLine ?? String(scene.year))}. ${scene.place}.` }] };
    case 'country':
      return { big: l.country.name, small: beyond.length ? beyond.slice(0, 2).map(dated) : [{ text: l.year ? `${l.year} год.` : `${up(scene.dateLine ?? String(scene.year))}.` }] };
    case 'town':
      return { big: town, small: ofTown.slice(0, 2).map(dated) };
    case 'quarter':
      return { big: l.quarter?.name ?? town, small: scene.fabric?.measure ? [line(scene.fabric.measure)] : [] };
    default:
      if (l.lab) return { big: l.last, small: [{ text: `${scene.person?.name ?? scene.title}${scene.person?.life ? `, ${scene.person.life}` : ''}.` }, ...l.lab.words] };
      return { big: l.last, small: [{ text: `${scene.person?.name ?? scene.title}${scene.person?.life ? `, ${scene.person.life}` : ''}.` }, line(scene.lede), ...inside.slice(0, 1).map(dated)] };
  }
}
