/* core/shelves.ts — a cartridge cut into the page's core and its shelves.

   The first screen is drawn from the core: the cartridge's own lines, its chapters and scenes, its lines on the map, its regions,
   the documents the scenes quote, the sources all these name — and an inventory (опись) of the heavy shelves: for each person,
   event, document and battle, what the globe, the strip and the navigator need to place it in time and space and to name it. The
   records themselves stand on the shelves, files beside the page, read before their first use (core/era.ts: `need`).

   The cut is a function of the cartridge alone: the same cartridge gives the same files, and the shelves put back on the core give
   the cartridge again, field for field and in its own order (tests/shelves.test.ts). A shelf carries its fields whole and the
   sources its records name; the core keeps copies of the few records its scenes quote. Nothing here knows an era by name. */
import type { ChronicleEvent, FactionId, Person, PersonFigure, PersonRealm, PersonStop, PlaceRef, SourceRecord, SynchronyNode, TacticalBattle } from '../types/chronoglobe';

/** The shelves and the cartridge's fields each carries. A field not named here stays in the core. */
export const SHELVES = {
  synchrony: ['synchrony', 'artworks'],
  people: ['people', 'chronicle'],
  /* the things of the grounds lie where the grounds are read: with the battles (schema 2.7) */
  battles: ['battles', 'fieldThings'],
  army: ['forces', 'arms', 'equipment', 'uniforms'],
  lessons: ['lessons', 'fires', 'archive'],
  /* the scenes' words (BEAT_SHELVES): no field of the cartridge whole; the page asks for it with the first frame and reads it right after (core/clock.ts) */
  story: [],
} as const satisfies Record<string, readonly string[]>;
export type ShelfName = keyof typeof SHELVES;
/** Fields of every chapter that only a later view reads (the exam and the lessons' curriculum, the chapter's own questions): they stand
 *  on a shelf, not in the first screen's core (≈ 115 KB of 1812's core), and are put back into each chapter, in its own order, when the
 *  shelf comes in. The film, the titles and the strip read none of them. */
export const CHAPTER_SHELVES = { lessons: ['fgosMarker', 'quizzes'] } as const satisfies Partial<Record<ShelfName, readonly string[]>>;
/** Fields of every scene (narrative beat) that only a later view reads: the records behind a scene (its provenance, ≈ 40 KB, and the
 *  sources only they name) are read by «Связи» and the reading room, which wait for every shelf; the titles show the scene's words. */
export const BEAT_SHELVES = { synchrony: ['provenance'], story: ['caption'] } as const satisfies Partial<Record<ShelfName, readonly string[]>>;
/** …but the first chapter, which the page opens on, keeps its scenes' words in the core, and so does the first scene of every chapter,
 *  where a link to a chapter (…#borodino) opens the page: a first frame never waits for words. Every other scene's caption (≈ 30 KB of
 *  1812's core, and more with every new scene) waits on `story`, which is read right after the first frame, long before the film comes
 *  to the next scene. */
const FIRST_CHAPTER_BEATS = { synchrony: BEAT_SHELVES.synchrony } as const satisfies Partial<Record<ShelfName, readonly string[]>>;
type Part = { order: string[]; fields: Record<string, unknown> };
type ChapterParts = Record<string, Part & { beats?: (Part | null)[] }>;
/** a record without the fields a shelf carries; what it gave up goes to `put(shelf, part)` */
const strip = (x: Record<string, unknown>, table: Partial<Record<ShelfName, readonly string[]>>, put: (shelf: ShelfName, part: Part) => void): Record<string, unknown> => {
  const kept: Record<string, unknown> = {}, given = new Map<ShelfName, Part>();
  for (const [k, v] of Object.entries(x)) {
    const shelf = (Object.entries(table) as [ShelfName, readonly string[]][]).find(([, fields]) => fields.includes(k))?.[0];
    if (!shelf || v === undefined) { kept[k] = v; continue; }
    let part = given.get(shelf);
    if (!part) { part = { order: Object.keys(x), fields: {} }; given.set(shelf, part); }
    part.fields[k] = v;
  }
  for (const [shelf, part] of given) put(shelf, part);
  return kept;
};
/** a record given back its fields, in place and in its own order */
const restore = (x: Record<string, unknown>, part: Part): void => {
  const was = { ...x };
  for (const k of Object.keys(x)) delete x[k];
  for (const k of part.order) { const v = k in part.fields ? part.fields[k] : was[k]; if (v !== undefined) x[k] = v; }
  for (const k of Object.keys(was)) if (!(k in x)) x[k] = was[k];
};
export const SHELF_NAMES = Object.keys(SHELVES) as ShelfName[];

/** A shelf's file is at most this many bytes of JSON (tools/measure.mjs holds every part beside the page to 1000 KB): a shelf that
 *  outgrows it is written as several files, read together and put back by `joinShelf` (D-55: the grid's shelf of 1812 was 1067 KB
 *  on 24 Dec, and every new scene adds to it). */
export const SHELF_FILE_BYTES = 900 * 1024;
type Unit = { key: string; sub: string | number | null; value: unknown; bytes: number };
const bytesOf = (x: unknown): number => new TextEncoder().encode(JSON.stringify(x) ?? 'null').length;
/** A shelf cut into pieces of at most `limit` bytes each, in its own order: its lists by their records, its maps by their keys, every
 *  other field whole; a single record heavier than `limit` stands alone in a piece. One piece when the shelf fits. */
export function pieceShelf(shelf: Record<string, unknown>, limit = SHELF_FILE_BYTES): Record<string, unknown>[] {
  if (bytesOf(shelf) <= limit) return [shelf];
  const units: Unit[] = [];
  for (const [key, v] of Object.entries(shelf)) {
    if (Array.isArray(v) && v.length) v.forEach((value, sub) => units.push({ key, sub, value, bytes: bytesOf(value) + 1 }));
    else if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length) for (const [sub, value] of Object.entries(v)) units.push({ key, sub, value, bytes: bytesOf(value) + bytesOf(sub) + 2 });
    else units.push({ key, sub: null, value: v, bytes: bytesOf(v) });
  }
  const pieces: Record<string, unknown>[] = [];
  let piece: Record<string, unknown> = {}, size = 2;
  for (const u of units) {
    if (size + (u.key in piece ? 0 : bytesOf(u.key) + 3) + u.bytes > limit && Object.keys(piece).length) { pieces.push(piece); piece = {}; size = 2; }
    const head = u.key in piece ? 0 : bytesOf(u.key) + 3, at = shelf[u.key];
    if (u.sub === null) piece[u.key] = u.value;
    else if (Array.isArray(at)) ((piece[u.key] ??= []) as unknown[]).push(u.value);
    else ((piece[u.key] ??= {}) as Record<string, unknown>)[u.sub] = u.value;
    size += head + u.bytes;
  }
  if (Object.keys(piece).length) pieces.push(piece);
  return pieces;
}
/** The pieces of a shelf put back into the shelf, field for field and in its own order (`pieceShelf`). */
export function joinShelf(pieces: readonly Record<string, unknown>[]): Record<string, unknown> {
  if (pieces.length === 1) return pieces[0]!;
  const out: Record<string, unknown> = {};
  for (const piece of pieces) for (const [key, v] of Object.entries(piece)) {
    const at = out[key];
    if (Array.isArray(v) && Array.isArray(at)) at.push(...v);
    else if (v && typeof v === 'object' && !Array.isArray(v) && at && typeof at === 'object' && !Array.isArray(at)) Object.assign(at, v);
    else out[key] = Array.isArray(v) ? [...v] : v && typeof v === 'object' ? { ...(v as object) } : v;
  }
  return out;
}

type Place = Pick<PlaceRef, 'name' | 'coord'>;
/** A stop of a person's road as the inventory has it; read from the shelf it also says what he did there, and on what record. */
export type StopEntry = Pick<PersonStop, 'from' | 'to'> & { place: Place } & Partial<Pick<PersonStop, 'what' | 'provenance'>>;
/** A person as the globe needs him: his name in the titles, his side, his road; a head of state with his seat and medallion. */
export type PersonEntry = Pick<Person, 'id' | 'short' | 'side' | 'rank'> & {
  realm?: Pick<PersonRealm, 'title' | 'realm' | 'seat'>;
  /** the days he held the realm's title: his post of that name (`posts[].from/to`); a head without it rules on no day */
  reign?: { from?: string; to?: string }[];
  figure?: Pick<PersonFigure, 'drawing' | 'over' | 'hair' | 'stars'>;
  stops?: StopEntry[];
};
/** An event of the chronicle: what, when, where. */
export type EventEntry = Pick<ChronicleEvent, 'id' | 'kind' | 'date' | 'title' | 'battleId'> & { place?: Place };
/** A document of the synchrony grid: in which chapter, from which region, of which day. */
export type NodeEntry = Pick<SynchronyNode, 'id' | 'chapterId' | 'regionId' | 'date' | 'later'>;
/** A battle drawn by the hour: its name, day, place, the sides on its field and how many phases the sources give it. */
export type BattleEntry = Pick<TacticalBattle, 'id' | 'name' | 'chapterId' | 'date' | 'centre' | 'extentKm'> & { sides: FactionId[]; phases: number };
/** A document of the grid as the globe needs it before the grid's shelf: in which chapter, from which region (the pins count them). */
export type GridEntry = Pick<NodeEntry, 'chapterId' | 'regionId'>;
export interface Inventory { people: PersonEntry[]; events: EventEntry[]; nodes: GridEntry[]; battles: BattleEntry[] }
/** The grid's documents as the core's file holds them: how many each region has in each chapter, nothing more (the pins on the globe
 *  and the counts on the «В это же время» button read no other field; the documents themselves stand on the grid's shelf). A new voice
 *  adds no byte to the first screen. { chapter: { region: count } } */
export type GridCounts = Record<string, Record<string, number>>;
/** The inventory as the core's file holds it. */
/** A stop of a road as the core's file holds it: [first day, last day or '', place, lat, lng]. */
export type StopRow = [string, string, string, number, number];
export type PackedPerson = Omit<PersonEntry, 'stops'> & { stops?: StopRow[] };
/** An event of the chronicle as the core's file holds it: [id, kind, date, title, battle or '', place, lat, lng] (no place: five long). */
export type EventRow = [string, EventEntry['kind'], EventEntry['date'], string, string, string?, number?, number?];
export type PackedInventory = Omit<Inventory, 'nodes' | 'people' | 'events'> & { grid: GridCounts; people: PackedPerson[]; events: EventRow[] };
/** The library as the core's file holds it: the ids one a line, and for each its shelf as one letter of `SHELF_NAMES` ('-' the core). */
export interface PackedLibrary { ids: string; at: string }
export function packLibrary(lib: [string, ShelfName | ''][]): PackedLibrary {
  return { ids: lib.map(([id]) => id).join('\n'), at: lib.map(([, n]) => (n ? String(SHELF_NAMES.indexOf(n)) : '-')).join('') };
}
export function openLibrary(lib: PackedLibrary | [string, ShelfName | ''][]): [string, ShelfName | ''][] {
  if (Array.isArray(lib)) return lib;
  const ids = lib.ids ? lib.ids.split('\n') : [];
  return ids.map((id, i) => [id, lib.at[i] === '-' ? '' : SHELF_NAMES[Number(lib.at[i])]!]);
}
export function packInventory(inv: Inventory): PackedInventory {
  const people = inv.people.map(({ stops, ...p }) => (stops ? { ...p, stops: stops.map((q): StopRow => [q.from, q.to ?? '', q.place.name, q.place.coord.lat, q.place.coord.lng]) } : p));
  const events = inv.events.map((e): EventRow => {
    const row: EventRow = [e.id, e.kind, e.date, e.title, e.battleId ?? ''];
    if (e.place) row.push(e.place.name, e.place.coord.lat, e.place.coord.lng);
    return row;
  });
  const grid: GridCounts = {};
  for (const n of inv.nodes) { const c = (grid[n.chapterId] ??= {}); c[n.regionId] = (c[n.regionId] ?? 0) + 1; }
  const { nodes: _, ...rest } = inv;
  return { ...rest, people, events, grid };
}
export function openInventory(inv: PackedInventory): Inventory {
  const people = inv.people.map(({ stops, ...p }): PersonEntry => (stops ? { ...p, stops: stops.map(([from, to, name, lat, lng]) => ({ from, ...(to ? { to } : {}), place: { name, coord: { lat, lng } } }) as StopEntry) } : p));
  const events = inv.events.map(([id, kind, date, title, battleId, name, lat, lng]): EventEntry => ({
    id, kind, date, title, ...(battleId ? { battleId } : {}), ...(name !== undefined ? { place: { name, coord: { lat: lat!, lng: lng! } } } : {}),
  }));
  const { grid, ...rest } = inv;
  const nodes: GridEntry[] = Object.entries(grid).flatMap(([chapterId, by]) => Object.entries(by).flatMap(([regionId, n]) => Array.from({ length: n }, () => ({ chapterId, regionId }))));
  return { ...rest, people, events, nodes };
}

/** The core file of a cartridge. */
export interface EraCore {
  /** the cartridge without its shelves' fields, but for the copies of the documents its scenes quote */
  cartridge: Record<string, unknown>;
  inventory: PackedInventory;
  /** every source of the cartridge, in the cartridge's order, with the shelf that carries it ('' — the core) */
  library: [string, ShelfName | ''][];
  /** what lies beside the cartridge and is not of its schema: the measured grounds (relief files, how they were made) */
  grounds?: unknown;
  /** the epoch beside the cartridge: its threads and its passages «привело к» (core/epoch.ts); the page's cut carries it on the
   *  grid's shelf instead (`synchrony`: «Связи» and the reading room wait for every shelf), so the core has it only where given whole */
  epoch?: unknown;
}
export type Shelf = Record<string, unknown> & { sources?: SourceRecord[] };

const pick = <T extends object, K extends keyof T>(o: T, keys: readonly K[]): Pick<T, K> => {
  const out = {} as Pick<T, K>;
  for (const k of keys) if (o[k] !== undefined) out[k] = o[k];
  return out;
};
const placeOf = (p: PlaceRef): Place => ({ name: p.name, coord: p.coord });

/** The spans in which a head of state held his realm's title: his posts named as the realm names him (C-15). */
export function reignOf(p: Pick<Person, 'realm' | 'posts'>): { from?: string; to?: string }[] {
  const title = p.realm?.title;
  return (p.posts ?? []).filter((q) => !!title && q.post === title && (q.from || q.to)).map((q) => ({ ...(q.from ? { from: q.from } : {}), ...(q.to ? { to: q.to } : {}) }));
}
/** Whether a head of state ruled on the day (a Julian day number): the realm's title was his then. */
export function rulesOn(p: Pick<PersonEntry, 'realm' | 'reign'>, day: number, jdn: (iso: string) => number): boolean {
  if (!p.realm) return false;
  return (p.reign ?? []).some((r) => (!r.from || jdn(r.from) <= day) && (!r.to || day <= jdn(r.to)));
}
/** The inventory of a cartridge's heavy records. */
export function inventoryOf(pkg: { people?: Person[]; chronicle?: ChronicleEvent[]; synchrony?: SynchronyNode[]; battles?: TacticalBattle[] }): Inventory {
  return {
    people: (pkg.people ?? []).map((p) => ({
      ...pick(p, ['id', 'short', 'side', 'rank']),
      /* a head of state is marked from any height with his medallion, at his seat when his road is not recorded */
      ...(p.realm ? { realm: pick(p.realm, ['title', 'realm', 'seat']), reign: reignOf(p), ...(p.figure ? { figure: pick(p.figure, ['drawing', 'over', 'hair', 'stars']) } : {}) } : {}),
      ...(p.stops?.length ? { stops: p.stops.map((s) => ({ ...pick(s, ['from', 'to']), place: placeOf(s.place) })) } : {}),
    })),
    events: (pkg.chronicle ?? []).map((e) => ({ ...pick(e, ['id', 'kind', 'date', 'title', 'battleId']), ...(e.place ? { place: placeOf(e.place) } : {}) })),
    nodes: (pkg.synchrony ?? []).map((n) => pick(n, ['chapterId', 'regionId'])),
    battles: (pkg.battles ?? []).map((b) => ({ ...pick(b, ['id', 'name', 'chapterId', 'date', 'centre', 'extentKm']), sides: [...new Set(b.units.map((u) => u.side))], phases: b.phases.length })),
  };
}

/** Every source a part of the cartridge names. */
export function sourcesNamed(x: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(x)) for (const v of x) sourcesNamed(v, out);
  else if (x && typeof x === 'object') {
    for (const [k, v] of Object.entries(x)) {
      if (k === 'sourceId' && typeof v === 'string') out.add(v);
      else if (v && typeof v === 'object') sourcesNamed(v, out);
    }
  }
  return out;
}

/** The cut: the core and the shelves of a whole cartridge. */
export function cutCartridge(whole: Record<string, unknown>): { core: EraCore; shelves: Record<ShelfName, Shelf> } {
  const onShelves = new Set<string>(SHELF_NAMES.flatMap((n) => SHELVES[n]));
  const cartridge: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(whole)) if (!onShelves.has(k) && k !== 'sources') cartridge[k] = v;
  /* the chapters' later fields leave the core for their shelf (CHAPTER_SHELVES) */
  const parts = {} as Record<ShelfName, ChapterParts>;
  if (Array.isArray(whole.chapters)) {
    const list = whole.chapters as Record<string, unknown>[];
    const opening = [...list].sort((x, y) => Number(x.order) - Number(y.order))[0];
    cartridge.chapters = list.map((c) => {
      const id = String(c.id);
      const slot = (shelf: ShelfName) => ((parts[shelf] ??= {})[id] ??= { order: Object.keys(c), fields: {} });
      const kept = strip(c, CHAPTER_SHELVES, (shelf, part) => { slot(shelf).fields = part.fields; });
      if (Array.isArray(kept.narrativeBeats)) {
        const beats = kept.narrativeBeats as Record<string, unknown>[];
        kept.narrativeBeats = beats.map((b, i) => strip(b, c === opening || i === 0 ? FIRST_CHAPTER_BEATS : BEAT_SHELVES, (shelf, part) => { const at = slot(shelf); (at.beats ??= new Array(beats.length).fill(null))[i] = part; }));
      }
      return kept;
    });
  }
  /* the documents a scene quotes on the screen stand in the core too: the titles never wait for a shelf */
  const chapters = (whole.chapters ?? []) as { narrativeBeats: { pullQuoteNodeId?: string }[] }[];
  const quoted = new Set(chapters.flatMap((c) => c.narrativeBeats.map((b) => b.pullQuoteNodeId).filter((x): x is string => !!x)));
  const grid = (whole.synchrony ?? []) as SynchronyNode[];
  if (quoted.size) cartridge.synchrony = grid.filter((n) => quoted.has(n.id));

  const all = (whole.sources ?? []) as SourceRecord[];
  const inCore = sourcesNamed(cartridge);
  const shelves = {} as Record<ShelfName, Shelf>;
  const carrier = new Map<string, ShelfName>();
  for (const name of SHELF_NAMES) {
    const shelf: Shelf = {};
    for (const f of SHELVES[name]) if (whole[f] !== undefined) shelf[f] = whole[f];
    if (parts[name]) shelf.chapterParts = parts[name];
    const named = sourcesNamed(shelf);
    shelf.sources = all.filter((s) => named.has(s.id) && !inCore.has(s.id));
    for (const s of shelf.sources) if (!carrier.has(s.id)) carrier.set(s.id, name);
    shelves[name] = shelf;
  }
  /* a source no record names (a credit of the relief, a record kept for the library) stays in the core */
  cartridge.sources = all.filter((s) => !carrier.has(s.id));
  return {
    core: {
      cartridge,
      inventory: packInventory(inventoryOf(whole as Parameters<typeof inventoryOf>[0])),
      library: all.map((s) => [s.id, carrier.get(s.id) ?? '']),
    },
    shelves,
  };
}

/* The measured grounds' manifests (field3d/manifest.ts) in the core keep what the globe and «О проекте» read — the ground's name, its
   files, grid, origin, heights' scale, box, door and voice, the licence's own words — and leave what only a ground at 1:1 reads
   (how it was measured, its marks, its statistics, the description of its source and of the heights' file) for the battles' shelf,
   which every way onto a ground already waits for (main.ts FIELD_SHELVES, GROUND_SHELVES). ≈ 15 KB of the first screen. */
const GROUND_CORE = ['battleId', 'name', 'files', 'grid', 'origin', 'heights', 'source', 'bbox', 'voice', 'door'] as const;
const GROUND_SOURCE_CORE = ['title', 'notice', 'disclaimer', 'licence', 'url'] as const;
const GROUND_HEIGHTS_CORE = ['base', 'unit', 'min', 'max'] as const;
type Loose = Record<string, unknown>;
/** The grounds cut: what the core keeps and, by ground, what waits on the battles' shelf (`groundParts`). */
export function splitGrounds(list: Loose[]): { core: Loose[]; parts: Record<string, Loose> } {
  const parts: Record<string, Loose> = {};
  const core = list.map((g) => {
    const kept: Loose = {}, part: Loose = {};
    for (const [k, v] of Object.entries(g)) {
      if (k === 'source' || k === 'heights') {
        const keep = (k === 'source' ? GROUND_SOURCE_CORE : GROUND_HEIGHTS_CORE) as readonly string[], inner = v as Loose, a: Loose = {}, b: Loose = {};
        for (const [kk, vv] of Object.entries(inner)) (keep.includes(kk) ? a : b)[kk] = vv;
        kept[k] = a;
        if (Object.keys(b).length) part[k] = b;
      } else ((GROUND_CORE as readonly string[]).includes(k) ? kept : part)[k] = v;
    }
    if (Object.keys(part).length) parts[String(g.battleId)] = part;
    return kept;
  });
  return { core, parts };
}
/** The grounds' later fields back into the core's manifests, in place (a reader holding a manifest keeps it). */
export function putGrounds(list: Loose[], parts: Record<string, Loose>): void {
  for (const g of list) {
    const part = parts[String(g.battleId)];
    if (!part) continue;
    for (const [k, v] of Object.entries(part)) {
      if ((k === 'source' || k === 'heights') && g[k] && typeof g[k] === 'object') Object.assign(g[k] as Loose, v);
      else g[k] = v;
    }
  }
}

/** A shelf put on the cartridge as it stands: its fields whole, its sources among the others in the cartridge's own order. */
export function putShelf(pkg: Record<string, unknown>, shelf: Shelf, order: ReadonlyMap<string, number>): void {
  for (const [k, v] of Object.entries(shelf)) if (k !== 'sources' && k !== 'chapterParts' && k !== 'epoch' && k !== 'groundParts') pkg[k] = v;
  /* the chapters' later fields back into each chapter, in place (a reader holding a chapter keeps it) and in the chapter's own order */
  const chapterParts = shelf.chapterParts as ChapterParts | undefined;
  if (chapterParts) for (const c of (pkg.chapters ?? []) as Record<string, unknown>[]) {
    const part = chapterParts[String(c.id)];
    if (!part) continue;
    if (Object.keys(part.fields).length) restore(c, part);
    const beats = c.narrativeBeats as Record<string, unknown>[] | undefined;
    part.beats?.forEach((b, i) => { if (b && beats?.[i]) restore(beats[i]!, b); });
  }
  const by = new Map(((pkg.sources ?? []) as SourceRecord[]).map((s) => [s.id, s]));
  for (const s of shelf.sources ?? []) if (!by.has(s.id)) by.set(s.id, s);
  pkg.sources = [...by.values()].sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));
}
