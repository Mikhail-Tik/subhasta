/* core/era.ts — a cartridge made ready for the clock.

   The cartridge says what happened, where and when. This file turns it into things a frame can be read from in a few lookups:
   every scene as a key on the timeline, the calendar as a function of the timeline and back, every line on the map as a dense
   path with its own timetable, the synchrony grid by chapter and region, every provenance unfolded. Nothing here knows about 1812.

   The page opens a cartridge by its core (core/shelves.ts): the film, the lines on the map and the inventory of the rest are there
   from the first frame; the records of a shelf come in when something asks for them (`need`), and every map and list below is
   filled again in place — a reader that holds one keeps it. Opened whole (the tests, the tools), every shelf is in from the start. */
import type {
  CameraKeyframe, ChronicleEvent, ChronoChapter, EquipmentItem, Faction, ForceUnit, HistoricalDate, HistoricalEraPackage, MoodPreset, NarrativeBeat,
  PaletteToken, Person, PlaceLabel, PlaceRef, Provenance, RegionNode, SourceProvenance, SourceRecord, SynchronyNode, TacticalBattle,
  Trajectory, TrajectoryStyle, UniformPlate,
} from '../types/chronoglobe';
import { hoursOf, isoToJdn } from './calendar';
import { type Epoch, readEpoch } from './epoch';
import { type LatLng, type Vec3, EARTH_KM, angleBetween, clamp, distanceKm, lerp, llToVec, normalize, slerp, vecToLl } from './math';
import { type BattleEntry, type EraCore, type EventEntry, type GridEntry, type NodeEntry, type PersonEntry, type Shelf, type ShelfName, type StopEntry, SHELF_NAMES, inventoryOf, openInventory, putGrounds, putShelf } from './shelves';

/** A scene on the timeline. */
export interface BeatKey {
  index: number;
  t: number;                    // place on the timeline, 0–1
  chapterIndex: number;
  beatInChapter: number;
  chapter: ChronoChapter;
  beat: NarrativeBeat;
  camera: CameraKeyframe;
  day: number;                  // Julian day number with the hour as a fraction
  hour: number;                 // local solar hour of the scene's light
  precision: HistoricalDate['precision'];
  seconds: number;              // how long the scene and the flight after it play
  travel: number;               // the share of the way to the next scene that is flight (travelShare of the hop)
  what: string;
  where: PlaceRef;
  moodId: string;
}

/** A line on the map, ready to draw and to time. */
export interface Track {
  id: string;
  label: string;
  style: TrajectoryStyle;
  color: PaletteToken;
  faction: Faction | null;
  points: Vec3[];               // unit vectors along the smoothed path
  along: number[];              // share of the path's length at each point, 0–1
  lengthKm: number;
  widthKm: number[] | null;     // by strength, where the source gives one; otherwise the style decides
  strength: { along: number; men: number }[] | null;
  keys: { day: number; along: number }[]; // the timetable: where the head is on which day (Julian day number, hour as a fraction)
  next: Track | null;           // the line that carries the same body on (an advance, then its retreat)
  /** 2.1: a column of one unit, shown near the ground; the unit it carries. */
  operational: boolean;
  unitId: string | null;
}

export interface EraIndex {
  pkg: HistoricalEraPackage;
  /** the epoch beside the cartridge: its threads and its passages «привело к»; null where the cartridge has none */
  epoch: Epoch | null;
  chapters: ChronoChapter[];
  beats: BeatKey[];
  tracks: Track[];
  places: PlaceLabel[];
  placeChapter: Map<string, number>;   // the chapter that first names a place: its label waits for that chapter
  seconds: number;              // the whole film at its own pace
  moods: Map<string, MoodPreset>;
  /** A moment of the calendar (Julian day number, hour as a fraction) to its place on the timeline. */
  tOfDay(day: number): number;
  /** The calendar at a place on the timeline: it stands still while a scene is held and runs while the camera flies. */
  dayOfT(t: number): number;
  /** Dates in both styles (Russia before February 1918) or in one. */
  dual: boolean;
  regions: RegionNode[];
  nodes: Map<string, SynchronyNode>;
  /** The synchrony grid of a chapter, in the order of its dates. */
  nodesOf(chapterIndex: number): SynchronyNode[];
  /** Where a region stands in a chapter: an army moves, a capital does not. */
  regionPlace(regionId: string, chapterIndex: number): PlaceRef | null;
  source(id: string): SourceRecord | undefined;
  /** A provenance unfolded into the blueprint's four fields: what the screen and any outside reader get. */
  provenance(p: Provenance): SourceProvenance;
  /* 2.1 — the depth of the epoch */
  people: Map<string, Person>;
  forces: Map<string, ForceUnit>;
  equipment: Map<string, EquipmentItem>;
  uniforms: Map<string, UniformPlate>;
  battles: Map<string, TacticalBattle>;
  chronicle: ChronicleEvent[];          // in the order of their dates
  /** The units under a unit, in the cartridge's order. */
  childrenOf(unitId: string): ForceUnit[];
  /** Where a person was on a day (Julian day number), by the stops of his route; between two stops close in time, on the way. */
  personAt(personId: string, day: number): PersonFix | null;
  /** The synchrony nodes a person wrote, received or is the subject of. */
  nodesOfPerson(personId: string): SynchronyNode[];

  /* the inventory (core/shelves.ts): whole from the first frame, whatever shelves are read */
  /** the people: a name, a side, a road */
  roster: Map<string, PersonEntry>;
  /** the chronicle's events, in the order of their dates: what, when, where */
  events: EventEntry[];
  /** the battles drawn by the hour: a name, a day, a place, the sides */
  fields: Map<string, BattleEntry>;
  /** the documents of a chapter's grid, one entry each: from which region (the pins count them; the documents are `nodesOf`) */
  gridOf(chapterIndex: number): GridEntry[];

  /* the shelves */
  /** whether these shelves are read */
  has(...shelves: ShelfName[]): boolean;
  /** reads the shelves not read yet; resolves when all of them are in (at once for a cartridge opened whole) */
  need(...shelves: ShelfName[]): Promise<void>;
  /** the shelves, not read yet, that carry these sources */
  shelvesOf(sourceIds: Iterable<string>): ShelfName[];
  /** reads these shelves once the frame being drawn is done (a shelf asked for while the first frame is drawn comes after it) */
  soon(...shelves: ShelfName[]): void;
  /** a shelf came in; returns the way to stop listening */
  onShelf(listener: (shelf: ShelfName) => void): () => void;
}

/** A person's place on a day: at a stop, or on the road between two. The stop says what he did there once his shelf is read. */
export interface PersonFix { at: LatLng; stop: StopEntry; next: StopEntry | null; moving: boolean }

/** Where the page reads the shelves its core does not hold (core/load.ts: openEra). */
export interface ShelfSupply { core: EraCore; read(name: ShelfName): Promise<Shelf> }

/** How much of the way from one scene to the next is flight; the rest is the scene itself, held. */
export const TRAVEL_SHARE = 0.46;
/** A long hop flies longer: up to 1500 km the flight takes TRAVEL_SHARE of the way, by 2500 km 0.62 of it, never more. The camera
    then crosses Europe from Cadiz to Moravia no faster than it crosses a province, and a scene of 20 s is still held for 7.6 s —
    long enough to read its title (CLAUDE.md, section 3). */
export const travelShare = (hopKm: number): number => TRAVEL_SHARE + (0.62 - TRAVEL_SHARE) * clamp((hopKm - 1500) / 1000);
const STEP = 0.0012;            // radians between points of a dense path: about 7.6 km
const DEFAULT_SECONDS = 14;

/** Minard's own proportion, kept: a ribbon's width in kilometres for a number of men. */
export const widthForMen = (men: number): number => 5 + (men / 1000) * 0.15;
const STYLE_WIDTH: Record<TrajectoryStyle, number> = {
  'solid-advance': 9, 'flank-maneuver': 8, 'retreat-dashed': 8, 'partisan-raid': 4, 'supply-train': 4,
  journey: 4, 'character-path': 4, expedition: 5, diffusion: 6, provenance: 4,
};

export const dayOfDate = (d: HistoricalDate): number => isoToJdn(d.start) + (hoursOf(d.time) ?? 12) / 24;

function beatsOf(chapters: ChronoChapter[]): BeatKey[] {
  const out: BeatKey[] = [];
  chapters.forEach((chapter, chapterIndex) => {
    const span = chapter.timelineEnd - chapter.timelineStart;
    let camera = chapter.camera;
    chapter.narrativeBeats.forEach((beat, beatInChapter) => {
      camera = beat.camera ?? (beatInChapter === 0 ? chapter.camera : camera);
      const date = beat.date ?? chapter.date;
      out.push({
        index: out.length, t: chapter.timelineStart + beat.timeOffset * span, chapterIndex, beatInChapter, chapter, beat, camera,
        day: dayOfDate(date), hour: hoursOf(date.time) ?? 12, precision: date.precision, seconds: beat.durationSec ?? DEFAULT_SECONDS,
        what: beat.what ?? chapter.title, where: beat.where ?? chapter.place, moodId: chapter.mood, travel: TRAVEL_SHARE,
      });
    });
  });
  for (let i = 0; i < out.length - 1; i++) {
    const a = out[i]!.camera.target, b = out[i + 1]!.camera.target;
    out[i]!.travel = travelShare(distanceKm({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng }));
  }
  return out;
}

/** The calendar runs while the camera flies and stands still while a scene is held. */
function calendar(beats: BeatKey[]): (t: number) => number {
  return (t) => {
    let i = 0;
    while (i < beats.length - 1 && beats[i + 1]!.t <= t) i++;
    const a = beats[i]!, b = beats[i + 1];
    if (!b) return a.day;
    const takeoff = b.t - (b.t - a.t) * a.travel;
    return t < takeoff ? a.day : lerp(a.day, b.day, clamp((t - takeoff) / (b.t - takeoff)));
  };
}
/** The same function, turned round. */
function calendarInverse(beats: BeatKey[]): (day: number) => number {
  return (day) => {
    if (!beats.length) return 0;
    if (day <= beats[0]!.day) return beats[0]!.t;
    for (let i = 0; i < beats.length - 1; i++) {
      const a = beats[i]!, b = beats[i + 1]!;
      if (day <= b.day) {
        const flight = b.t - (b.t - a.t) * a.travel;
        return b.day === a.day ? flight : lerp(flight, b.t, clamp((day - a.day) / (b.day - a.day)));
      }
    }
    return beats[beats.length - 1]!.t;
  };
}

const blend = (a: Vec3, b: Vec3, wa: number, wb: number): Vec3 => [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
const knot = (a: Vec3, b: Vec3): number => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));

/** A smooth line through every point the source gives (a centripetal Catmull–Rom spline): the corners are rounded, and the line
    still passes through each of its towns. */
function densePath(tr: Trajectory): { points: Vec3[]; along: number[]; lengthKm: number; atWaypoint: number[]; byLegs: number[] } {
  const way = tr.path.map((p) => llToVec(p.lat, p.lng));
  /* the share of the path at each of its own points, measured along the straight legs between them: the measure the package
     itself uses for a strength's place on the line */
  const legs = [0];
  for (let i = 1; i < way.length; i++) legs.push(legs[i - 1]! + angleBetween(way[i - 1]!, way[i]!));
  const byLegs = legs.map((c) => c / (legs[legs.length - 1]! || 1));
  const points: Vec3[] = [], waypointIndex: number[] = [];
  for (let i = 0; i < way.length - 1; i++) {
    waypointIndex.push(points.length);
    const p1 = way[i]!, p2 = way[i + 1]!, gap = angleBetween(p1, p2);
    if (gap < 1e-9) continue;                                // two points of the source at one place
    /* the neighbours shape the bend; at an end of the line, and where a neighbour stands on the same place, the segment is mirrored */
    let p0 = way[i - 1], p3 = way[i + 2];
    if (!p0 || angleBetween(p0, p1) < 1e-9) p0 = blend(p1, p2, 2, -1);
    if (!p3 || angleBetween(p3, p2) < 1e-9) p3 = blend(p2, p1, 2, -1);
    const t1 = knot(p0, p1), t2 = t1 + knot(p1, p2), t3 = t2 + knot(p2, p3);
    const n = Math.max(1, Math.ceil(gap / STEP));
    for (let k = 0; k < n; k++) {
      const t = t1 + (t2 - t1) * (k / n);
      const a1 = blend(p0, p1, (t1 - t) / t1, t / t1);
      const a2 = blend(p1, p2, (t2 - t) / (t2 - t1), (t - t1) / (t2 - t1));
      const a3 = blend(p2, p3, (t3 - t) / (t3 - t2), (t - t2) / (t3 - t2));
      const b1 = blend(a1, a2, (t2 - t) / t2, t / t2);
      const b2 = blend(a2, a3, (t3 - t) / (t3 - t1), (t - t1) / (t3 - t1));
      points.push(normalize(blend(b1, b2, (t2 - t) / (t2 - t1), (t - t1) / (t2 - t1))));
    }
  }
  waypointIndex.push(points.length);
  points.push(way[way.length - 1]!);
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1]! + angleBetween(points[i - 1]!, points[i]!));
  const total = cum[cum.length - 1]! || 1;
  const along = cum.map((c) => c / total);
  return { points, along, lengthKm: total * EARTH_KM, atWaypoint: waypointIndex.map((i) => along[i]!), byLegs };
}

function interpolate(pairs: { along: number; men: number }[], x: number): number {
  if (x <= pairs[0]!.along) return pairs[0]!.men;
  for (let i = 0; i < pairs.length - 1; i++) {
    const a = pairs[i]!, b = pairs[i + 1]!;
    if (x <= b.along) return b.along === a.along ? b.men : lerp(a.men, b.men, (x - a.along) / (b.along - a.along));
  }
  return pairs[pairs.length - 1]!.men;
}

function trackOf(tr: Trajectory, pkg: HistoricalEraPackage, dayOfT: (t: number) => number): Track {
  const { points, along, lengthKm, atWaypoint, byLegs } = densePath(tr);
  /* a strength's place, carried from the package's measure to the drawn line; one that stands on a point of the path stays on it */
  const carry = (x: number): number => {
    const on = byLegs.findIndex((v) => Math.abs(v - x) < 1e-5);
    if (on >= 0) return atWaypoint[on]!;
    for (let i = 0; i < byLegs.length - 1; i++) {
      if (x <= byLegs[i + 1]!) return lerp(atWaypoint[i]!, atWaypoint[i + 1]!, (x - byLegs[i]!) / ((byLegs[i + 1]! - byLegs[i]!) || 1));
    }
    return 1;
  };
  const faction = 'faction' in tr ? pkg.factions.find((f) => f.id === tr.faction) ?? null : null;
  const color: PaletteToken = 'faction' in tr ? faction?.color ?? 'parchment' : tr.color ?? 'parchment';
  const strength = 'strength' in tr && tr.strength?.length ? tr.strength.map((s) => ({ along: carry(s.along), men: s.men })) : null;
  /* The timetable is kept in days, not in places on the timeline: a line moves with the calendar and stands still with it, so the
     date on the screen always finds the head where the army was on that date. A date on a point is the day the head sets out
     from it (or comes to the last one): the first hour of that day. Where the direction gives a place on the timeline instead
     (and for a line's own start and end), it is read as the calendar's day at that place. */
  const last = tr.path.length - 1;
  const keys: { day: number; along: number }[] = [];
  tr.path.forEach((p, i) => {
    const day = p.date ? isoToJdn(p.date) : p.at !== undefined ? dayOfT(p.at) : i === 0 ? dayOfT(tr.progressStart) : i === last ? dayOfT(tr.progressEnd) : null;
    if (day !== null) keys.push({ day, along: atWaypoint[i]! });
  });
  return {
    id: tr.id, label: tr.label, style: tr.style, color, faction, points, along, lengthKm,
    widthKm: strength ? along.map((a) => widthForMen(interpolate(strength, a))) : null, strength, keys, next: null,
    operational: 'scale' in tr && tr.scale === 'operational', unitId: 'unitId' in tr ? tr.unitId ?? null : null,
  };
}

/** How far along its path a line's head is on a day of the calendar: −1 before it sets out. */
export function progressAt(track: Track, day: number): number {
  const k = track.keys;
  if (!k.length || day < k[0]!.day) return -1;
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i]!, b = k[i + 1]!;
    if (day <= b.day) return b.day === a.day ? b.along : lerp(a.along, b.along, (day - a.day) / (b.day - a.day));
  }
  return k[k.length - 1]!.along;
}
/** Where the head of a line is on a day, and which way it goes: for a camera that follows a column. */
export function headAt(track: Track, day: number): { at: LatLng; ahead: LatLng } | null {
  const p = progressAt(track, day);
  if (p < 0) return null;
  const a = track.along;
  let lo = 0, hi = a.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (a[mid]! <= p) lo = mid; else hi = mid; }
  const f = a[hi]! > a[lo]! ? clamp((p - a[lo]!) / (a[hi]! - a[lo]!)) : 0;
  const here = slerp(track.points[lo]!, track.points[hi]!, f);
  const ahead = track.points[Math.min(track.points.length - 1, hi + 3)]!;
  return { at: vecToLl(here), ahead: vecToLl(ahead) };
}
/** The count as the source wrote it: the figure of the last point the head has passed. A ribbon's width is smoothed between
    Minard's points; a number on the screen never is. */
export function menAt(track: Track, along: number): number {
  if (!track.strength) return 0;
  let men = track.strength[0]!.men;
  for (const s of track.strength) { if (s.along <= along + 1e-6) men = s.men; else break; }
  return men;
}
export const styleWidthKm = (style: TrajectoryStyle): number => STYLE_WIDTH[style];

/** The grid's order: the later responses last, then by date, then by id. */
const gridOrder = (a: NodeEntry, b: NodeEntry): number =>
  Number(a.later ?? false) - Number(b.later ?? false) || isoToJdn(a.date.start) - isoToJdn(b.date.start) || a.id.localeCompare(b.id);

/** how soon a shelf that did not come is asked for again by `soon` */
const RETRY_MS = 4000;

export function indexEra(pkg: HistoricalEraPackage, supply?: ShelfSupply, epochRaw?: unknown): EraIndex {
  const chapters = [...pkg.chapters].sort((a, b) => a.order - b.order);
  const beats = beatsOf(chapters);
  const tOfDay = calendarInverse(beats), dayOfT = calendar(beats);
  const tracks = [...(pkg.vectors ?? []), ...chapters.flatMap((c) => c.vectors)].map((v) => trackOf(v, pkg, dayOfT));
  /* a body's advance and its retreat are two lines; the second takes over where and when the first ends */
  for (const a of tracks) {
    if (!a.strength || !a.keys.length) continue;
    const end = a.points[a.points.length - 1]!, done = a.keys[a.keys.length - 1]!.day;
    a.next = tracks.find((b) => b !== a && b.strength && b.faction === a.faction && b.keys.length > 0 && b.keys[0]!.day >= done
      && angleBetween(end, b.points[0]!) * EARTH_KM < 60) ?? null;
  }
  const placeChapter = new Map<string, number>(), places: PlaceLabel[] = [];
  chapters.forEach((c, i) => { for (const p of c.places ?? []) if (!placeChapter.has(p.id)) { placeChapter.set(p.id, i); places.push(p); } });
  const moods = new Map<string, MoodPreset>((pkg.moods ?? []).map((m) => [m.id, m]));
  const sources = new Map<string, SourceRecord>(), nodes = new Map<string, SynchronyNode>();
  let grid: SynchronyNode[][] = [];
  const regionPlace = (regionId: string, chapterIndex: number): PlaceRef | null => {
    const r = pkg.regions.find((x) => x.id === regionId), chapterId = chapters[chapterIndex]?.id;
    return r ? r.stands?.find((s) => s.chapterId === chapterId)?.place ?? r.place : null;
  };
  const provenance = (p: Provenance): SourceProvenance => {
    const s = sources.get(p.sourceId);
    return {
      source_type: s?.sourceType ?? 'academic_monograph', author_or_institution: s?.authorOrInstitution ?? '', title: s?.title ?? p.sourceId,
      citation_detail: p.citationDetail, certainty: p.certainty, ...(s?.url ? { url: s.url } : {}),
    };
  };
  /* the inventory, whole from the start */
  const inv = supply ? openInventory(supply.core.inventory) : inventoryOf(pkg);
  const byDate = (a: EventEntry, b: EventEntry): number => isoToJdn(a.date.start) - isoToJdn(b.date.start) || a.id.localeCompare(b.id);
  const roster = new Map(inv.people.map((p) => [p.id, p])), events = [...inv.events].sort(byDate), fields = new Map(inv.battles.map((b) => [b.id, b]));
  const gridEntries = chapters.map((c) => inv.nodes.filter((n) => n.chapterId === c.id));

  /* the records, filled again in place whenever a shelf comes in */
  const people = new Map<string, Person>(), forces = new Map<string, ForceUnit>(), equipment = new Map<string, EquipmentItem>();
  const uniforms = new Map<string, UniformPlate>(), battles = new Map<string, TacticalBattle>(), children = new Map<string, ForceUnit[]>();
  const chronicle: ChronicleEvent[] = [], byPerson = new Map<string, SynchronyNode[]>();
  let routes = new Map<string, { s: StopEntry; a: number; b: number }[]>();
  const loaded = new Set<ShelfName>(supply ? [] : SHELF_NAMES);
  const refill = <K, V>(m: Map<K, V>, items: Iterable<[K, V]>): void => { m.clear(); for (const [k, v] of items) m.set(k, v); };
  const fill = (): void => {
    refill(sources, pkg.sources.map((s) => [s.id, s]));
    refill(nodes, pkg.synchrony.map((n) => [n.id, n]));
    grid = chapters.map((c) => pkg.synchrony.filter((n) => n.chapterId === c.id).sort(gridOrder));
    refill(people, (pkg.people ?? []).map((p) => [p.id, p]));
    refill(forces, (pkg.forces ?? []).map((u) => [u.id, u]));
    refill(equipment, (pkg.equipment ?? []).map((x) => [x.id, x]));
    refill(uniforms, (pkg.uniforms ?? []).map((x) => [x.id, x]));
    refill(battles, (pkg.battles ?? []).map((x) => [x.id, x]));
    children.clear();
    for (const u of pkg.forces ?? []) if (u.parentId) { const list = children.get(u.parentId) ?? []; list.push(u); children.set(u.parentId, list); }
    chronicle.length = 0;
    chronicle.push(...[...(pkg.chronicle ?? [])].sort(byDate));
    /* a stop lasts from its first day to the end of its last (or of its first, if no last is given); the roads are the inventory's
       until the people's shelf is read, and the same days and places after it, with what was done there */
    const roads: { id: string; stops?: StopEntry[] }[] = loaded.has('people') ? pkg.people ?? [] : inv.people;
    routes = new Map(roads.map((p) => [p.id, (p.stops ?? []).map((s) => ({ s, a: isoToJdn(s.from), b: isoToJdn(s.to ?? s.from) + 1 }))]));
    byPerson.clear();
    for (const n of pkg.synchrony) for (const pid of n.people ?? []) { const list = byPerson.get(pid) ?? []; list.push(n); byPerson.set(pid, list); }
  };
  fill();

  /* the shelves: each read once, put on the cartridge in its own order, and every lookup filled again */
  let epoch = readEpoch(epochRaw ?? supply?.core.epoch);
  const order = new Map((supply?.core.library ?? pkg.sources.map((x) => [x.id, ''] as const)).map(([id], i) => [id, i]));
  const carrier = new Map(supply?.core.library ?? []);
  const asked = new Set<ShelfName>(), failed = new Map<ShelfName, number>(), pending = new Map<ShelfName, Promise<void>>(), listeners = new Set<(shelf: ShelfName) => void>();
  const read = (name: ShelfName): Promise<void> => {
    let p = pending.get(name);
    if (!p) {
      p = supply!.read(name).then((shelf) => {
        if (loaded.has(name)) return;
        putShelf(pkg as unknown as Record<string, unknown>, shelf, order);
        if (shelf.epoch !== undefined) epoch = readEpoch(shelf.epoch);   /* the epoch rides on a shelf (vite.config.ts) */
        /* the grounds' later fields ride on the battles' shelf (core/shelves.ts splitGrounds): back into the core's manifests */
        const gl = (supply!.core.grounds as { grounds?: unknown } | undefined)?.grounds;
        if (shelf.groundParts && Array.isArray(gl)) putGrounds(gl as Record<string, unknown>[], shelf.groundParts as Record<string, Record<string, unknown>>);
        loaded.add(name);
        fill();
        for (const f of listeners) f(name);
      });
      pending.set(name, p);
      p.catch(() => pending.delete(name));   /* a shelf that did not come may be asked for again */
    }
    return p;
  };

  const personAt = (personId: string, day: number): PersonFix | null => {
    const r = routes.get(personId);
    if (!r || !r.length || day < r[0]!.a) return null;
    for (let i = 0; i < r.length; i++) {
      const x = r[i]!, y = r[i + 1];
      if (day < x.b) return { at: { lat: x.s.place.coord.lat, lng: x.s.place.coord.lng }, stop: x.s, next: y?.s ?? null, moving: false };
      if (y && day < y.a) {
        /* on the road: along the great circle, by the days, if the two stops are a few days apart. Further apart, the record does not
           say where he was: he stays at the last stop three days, as after the last of all, and then is not shown until the next
           (a commander wounded on the field is not left standing on it for a month) */
        if (y.a - x.b > 8) return day < x.b + 3 ? { at: { lat: x.s.place.coord.lat, lng: x.s.place.coord.lng }, stop: x.s, next: y.s, moving: false } : null;
        const w = clamp((day - x.b) / Math.max(0.5, y.a - x.b));
        const v = slerp(llToVec(x.s.place.coord.lat, x.s.place.coord.lng), llToVec(y.s.place.coord.lat, y.s.place.coord.lng), w);
        return { at: vecToLl(v), stop: x.s, next: y.s, moving: true };
      }
    }
    const last = r[r.length - 1]!;
    return day < last.b + 3 ? { at: { lat: last.s.place.coord.lat, lng: last.s.place.coord.lng }, stop: last.s, next: null, moving: false } : null;
  };
  return {
    pkg, get epoch() { return epoch; }, chapters, beats, tracks, places, placeChapter, seconds: beats.reduce((s, b) => s + b.seconds, 0), moods, tOfDay, dayOfT,
    dual: pkg.calendar === 'julian-gregorian', regions: pkg.regions, nodes,
    nodesOf: (i) => grid[i] ?? [], regionPlace, source: (id) => sources.get(id), provenance,
    people, forces, equipment, uniforms, battles, chronicle,
    childrenOf: (id) => children.get(id) ?? [], personAt, nodesOfPerson: (id) => byPerson.get(id) ?? [],
    roster, events, fields, gridOf: (i) => gridEntries[i] ?? [],
    has: (...names) => names.every((n) => loaded.has(n)),
    need: (...names) => (!supply ? Promise.resolve() : Promise.all(names.filter((n) => !loaded.has(n)).map(read)).then(() => undefined)),
    shelvesOf: (ids) => { const out = new Set<ShelfName>(); for (const id of ids) { const n = carrier.get(id); if (n && !loaded.has(n)) out.add(n); } return [...out]; },
    soon: (...names) => {
      if (!supply) return;
      /* a shelf that did not come is asked for again, but not more than once in RETRY_MS (a page offline does not ask every frame) */
      for (const n of names) if (!loaded.has(n) && !pending.has(n) && !asked.has(n) && !(Date.now() - (failed.get(n) ?? -Infinity) < RETRY_MS)) {
        asked.add(n);
        setTimeout(() => { asked.delete(n); read(n).catch(() => { failed.set(n, Date.now()); }); }, 0);
      }
    },
    onShelf: (f) => { listeners.add(f); return () => listeners.delete(f); },
  };
}

/** The strength of the side the cartridge's counter names, as the sources count it at a moment: every body once, at the head of
    the line that carries it now. The count stands while those lines are on the map: from the day the first of them sets out to the
    end of the chapter in which the last of them ends. A cartridge's frame may be wider than its counted war (a prologue years
    before, an epilogue after): there the counter is not shown, rather than showing a count from another year. */
export function strengthAt(ix: EraIndex, t: number): { total: number; main: number } | null {
  const side = ix.pkg.strengthCounter?.factionId;
  const lines = side ? ix.tracks.filter((k) => k.strength && k.faction?.id === side && k.keys.length) : [];
  if (!lines.length) return null;
  const carried = new Set(lines.map((k) => k.next).filter(Boolean));
  const day = ix.dayOfT(t);
  const opens = Math.min(...lines.map((k) => k.keys[0]!.day)), closes = Math.max(...lines.map((k) => k.keys[k.keys.length - 1]!.day));
  let at = 0;
  while (at < ix.beats.length - 1 && ix.beats[at + 1]!.t <= t) at++;
  const chapterOpens = ix.beats.find((b) => b.chapterIndex === ix.beats[at]?.chapterIndex)?.day ?? day;
  if (day < opens || chapterOpens > closes) return null;
  let total = 0, main = 0, mainStart = -1;
  for (const first of lines) {
    if (carried.has(first)) continue;                 // not the first line of its body
    let line = first;
    while (line.next && day >= line.next.keys[0]!.day) line = line.next;
    const men = menAt(line, Math.max(0, progressAt(line, day)));
    total += men;
    const start = first.strength![0]!.men;
    if (start > mainStart) { mainStart = start; main = men; }
  }
  return { total, main };
}
