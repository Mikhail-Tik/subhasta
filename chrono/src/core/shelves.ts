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
  battles: ['battles'],
  army: ['forces', 'arms', 'equipment', 'uniforms'],
  lessons: ['lessons', 'fires', 'archive'],
} as const satisfies Record<string, readonly string[]>;
export type ShelfName = keyof typeof SHELVES;
/** Fields of every chapter that only a later view reads (the exam and the lessons' curriculum, the chapter's own questions): they stand
 *  on a shelf, not in the first screen's core (≈ 115 KB of 1812's core), and are put back into each chapter, in its own order, when the
 *  shelf comes in. The film, the titles and the strip read none of them. */
export const CHAPTER_SHELVES = { lessons: ['fgosMarker', 'quizzes'] } as const satisfies Partial<Record<ShelfName, readonly string[]>>;
type ChapterParts = Record<string, { order: string[]; fields: Record<string, unknown> }>;
export const SHELF_NAMES = Object.keys(SHELVES) as ShelfName[];

type Place = Pick<PlaceRef, 'name' | 'coord'>;
/** A stop of a person's road as the inventory has it; read from the shelf it also says what he did there, and on what record. */
export type StopEntry = Pick<PersonStop, 'from' | 'to'> & { place: Place } & Partial<Pick<PersonStop, 'what' | 'provenance'>>;
/** A person as the globe needs him: his name in the titles, his side, his road; a head of state with his seat and medallion. */
export type PersonEntry = Pick<Person, 'id' | 'short' | 'side' | 'rank'> & {
  realm?: Pick<PersonRealm, 'title' | 'realm' | 'seat'>;
  figure?: Pick<PersonFigure, 'drawing' | 'over' | 'hair' | 'stars'>;
  stops?: StopEntry[];
};
/** An event of the chronicle: what, when, where. */
export type EventEntry = Pick<ChronicleEvent, 'id' | 'kind' | 'date' | 'title' | 'battleId'> & { place?: Place };
/** A document of the synchrony grid: in which chapter, from which region, of which day. */
export type NodeEntry = Pick<SynchronyNode, 'id' | 'chapterId' | 'regionId' | 'date' | 'later'>;
/** A battle drawn by the hour: its name, day, place, the sides on its field and how many phases the sources give it. */
export type BattleEntry = Pick<TacticalBattle, 'id' | 'name' | 'chapterId' | 'date' | 'centre' | 'extentKm'> & { sides: FactionId[]; phases: number };
export interface Inventory { people: PersonEntry[]; events: EventEntry[]; nodes: NodeEntry[]; battles: BattleEntry[] }

/** The core file of a cartridge. */
export interface EraCore {
  /** the cartridge without its shelves' fields, but for the copies of the documents its scenes quote */
  cartridge: Record<string, unknown>;
  inventory: Inventory;
  /** every source of the cartridge, in the cartridge's order, with the shelf that carries it ('' — the core) */
  library: [string, ShelfName | ''][];
  /** what lies beside the cartridge and is not of its schema: the measured grounds (relief files, how they were made) */
  grounds?: unknown;
  /** the epoch beside the cartridge: its threads and its passages «привело к» (core/epoch.ts) */
  epoch?: unknown;
}
export type Shelf = Record<string, unknown> & { sources?: SourceRecord[] };

const pick = <T extends object, K extends keyof T>(o: T, keys: readonly K[]): Pick<T, K> => {
  const out = {} as Pick<T, K>;
  for (const k of keys) if (o[k] !== undefined) out[k] = o[k];
  return out;
};
const placeOf = (p: PlaceRef): Place => ({ name: p.name, coord: p.coord });

/** The inventory of a cartridge's heavy records. */
export function inventoryOf(pkg: { people?: Person[]; chronicle?: ChronicleEvent[]; synchrony?: SynchronyNode[]; battles?: TacticalBattle[] }): Inventory {
  return {
    people: (pkg.people ?? []).map((p) => ({
      ...pick(p, ['id', 'short', 'side', 'rank']),
      /* a head of state is marked from any height with his medallion, at his seat when his road is not recorded */
      ...(p.realm ? { realm: pick(p.realm, ['title', 'realm', 'seat']), ...(p.figure ? { figure: pick(p.figure, ['drawing', 'over', 'hair', 'stars']) } : {}) } : {}),
      ...(p.stops?.length ? { stops: p.stops.map((s) => ({ ...pick(s, ['from', 'to']), place: placeOf(s.place) })) } : {}),
    })),
    events: (pkg.chronicle ?? []).map((e) => ({ ...pick(e, ['id', 'kind', 'date', 'title', 'battleId']), ...(e.place ? { place: placeOf(e.place) } : {}) })),
    nodes: (pkg.synchrony ?? []).map((n) => pick(n, ['id', 'chapterId', 'regionId', 'date', 'later'])),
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
    cartridge.chapters = (whole.chapters as Record<string, unknown>[]).map((c) => {
      const kept: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(c)) {
        const shelf = (Object.entries(CHAPTER_SHELVES) as [ShelfName, readonly string[]][]).find(([, fields]) => fields.includes(k))?.[0];
        if (!shelf || v === undefined) { kept[k] = v; continue; }
        const at = ((parts[shelf] ??= {})[String(c.id)] ??= { order: Object.keys(c), fields: {} });
        at.fields[k] = v;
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
      inventory: inventoryOf(whole as Parameters<typeof inventoryOf>[0]),
      library: all.map((s) => [s.id, carrier.get(s.id) ?? '']),
    },
    shelves,
  };
}

/** A shelf put on the cartridge as it stands: its fields whole, its sources among the others in the cartridge's own order. */
export function putShelf(pkg: Record<string, unknown>, shelf: Shelf, order: ReadonlyMap<string, number>): void {
  for (const [k, v] of Object.entries(shelf)) if (k !== 'sources' && k !== 'chapterParts') pkg[k] = v;
  /* the chapters' later fields back into each chapter, in place (a reader holding a chapter keeps it) and in the chapter's own order */
  const chapterParts = shelf.chapterParts as ChapterParts | undefined;
  if (chapterParts) for (const c of (pkg.chapters ?? []) as Record<string, unknown>[]) {
    const part = chapterParts[String(c.id)];
    if (!part) continue;
    const was = { ...c };
    for (const k of Object.keys(c)) delete c[k];
    for (const k of part.order) { const v = k in part.fields ? part.fields[k] : was[k]; if (v !== undefined) c[k] = v; }
    for (const k of Object.keys(was)) if (!(k in c)) c[k] = was[k];
  }
  const by = new Map(((pkg.sources ?? []) as SourceRecord[]).map((s) => [s.id, s]));
  for (const s of shelf.sources ?? []) if (!by.has(s.id)) by.set(s.id, s);
  pkg.sources = [...by.values()].sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));
}
