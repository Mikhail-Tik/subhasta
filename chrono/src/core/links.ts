/* core/links.ts — «Связи»: what is tied to what in a cartridge, read from its own records.

   Nothing is added here. A link exists only where a record of the cartridge says so: a stop of a person's route, a headquarters on
   a battle's clock, a commander of a unit, a node's chapter, region, artwork and source, an event's battle, a lesson's steps. Each
   link carries its basis — the record it was read from (a path into the cartridge), how it was read, and that record's provenance —
   so every line on the screen can be followed back to an edition and a page. Four ways of reading, named in the basis:

     id     one record names the other by its id (the strong case);
     name   a record gives a person by name, and the name begins with the person's own `short`, `name` or `nameOriginal`, whole
            (the grid's `speaker`, a battle unit's `commander`): the same words, never a likeness of sense;
     place  two records give coordinates within PLACE_KM of each other — the same place on the map;
     date   two records of one chapter stand on the same day.

   Links «by sense» are not made: an idea is linked only where the cartridge already holds something to point at (a line of the
   programme, of the ИКС or of a FIPI codifier in a chapter's exam layer). One exception, and it is still a record: a passage of the
   epoch beside the cartridge (core/epoch.ts) — «привело к», from a chapter or an event to the one it led to, in the words of the
   authority it rests on. Nothing here knows of 1812. */
import type {
  ChronoChapter, GeoCoordinate, HistoricalDate, Person, PlaceRef, Provenance, SynchronyCartridge, TacticalBattle,
} from '../types/chronoglobe';
import { isoToJdn } from './calendar';
import type { Epoch } from './epoch';
import { type LatLng, distanceKm } from './math';

export type EntityKind =
  | 'person' | 'place' | 'battle' | 'node' | 'source' | 'chapter' | 'region' | 'unit' | 'event' | 'artwork' | 'line' | 'lesson'
  | 'fire' | 'sheet' | 'topic';
export interface EntityRef { kind: EntityKind; id: string }
export interface Entity extends EntityRef {
  title: string;
  /** One line: who or what this is, in the cartridge's own words. */
  summary: string;
  at?: LatLng;
  /** Julian day numbers of its own dates, where it has them. */
  from?: number; to?: number;
  /** The colour of its side, for the map. */
  side?: string;
}

export type Relation =
  | 'stayed' | 'headquarters' | 'commanded-in' | 'commands' | 'wrote' | 'addressed' | 'named-in' | 'took-part' | 'key-figure' | 'same-place' | 'eyes'
  | 'fought-at' | 'in-chapter' | 'unit-in-battle' | 'event-of-battle' | 'lesson-of' | 'line-of' | 'same-day'
  | 'in-region' | 'written-at' | 'shows' | 'quoted-in-scene' | 'lesson-step' | 'happened-at' | 'unit-in-event' | 'part-of'
  | 'burned' | 'seen-from' | 'sheet-of' | 'curriculum' | 'region-stands' | 'cites' | 'led-to';

/** How each relation reads from either end: [from the first entity, from the second]. */
export const RELATION_TEXT: Record<Relation, [string, string]> = {
  stayed: ['был здесь', 'здесь был'],
  headquarters: ['ставка на поле', 'ставка'],
  'commanded-in': ['командовал в сражении', 'командир части'],
  commands: ['командовал', 'командир'],
  wrote: ['его слова', 'автор'],
  addressed: ['ему писали', 'адресат'],
  'named-in': ['назван в записи', 'назван'],
  'took-part': ['участник события', 'участник'],
  'key-figure': ['имя главы', 'имя главы'],
  'same-place': ['в том же месте в те же дни', 'в том же месте в те же дни'],
  eyes: ['его глазами — урок', 'чьими глазами'],
  'fought-at': ['место сражения', 'здесь сражение'],
  'in-chapter': ['глава', 'в главе'],
  'unit-in-battle': ['часть на поле', 'на поле'],
  'event-of-battle': ['в хронике', 'поле по часам'],
  'lesson-of': ['урок', 'поле урока'],
  'line-of': ['строки на часах боя', 'час боя'],
  'same-day': ['в тот же день', 'в тот же день'],
  'in-region': ['регион', 'запись региона'],
  'written-at': ['написано здесь', 'отсюда'],
  shows: ['лист или полотно', 'запись о нём'],
  'quoted-in-scene': ['слова сцены', 'цитата сцены'],
  'lesson-step': ['шаг урока', 'в уроке'],
  'happened-at': ['место', 'здесь'],
  'unit-in-event': ['в событии', 'часть'],
  'part-of': ['в составе', 'в составе есть'],
  burned: ['где горело', 'пожар'],
  'seen-from': ['откуда видели', 'отсюда видели пожар'],
  'sheet-of': ['лист архива', 'архивный лист'],
  curriculum: ['программа и экзамен', 'глава'],
  'region-stands': ['стоит здесь', 'здесь регион'],
  cites: ['источник', 'на него ссылается'],
  'led-to': ['привело к', 'выросло из'],
};

/** How much a relation tells: the order of the short list. A date near the day on the screen adds to it. */
const WEIGHT: Record<Relation, number> = {
  headquarters: 10, stayed: 9, 'commanded-in': 8, wrote: 8, 'fought-at': 8, 'same-day': 7, 'line-of': 7, 'lesson-of': 7, eyes: 6, 'same-place': 6,
  addressed: 6, commands: 6, 'event-of-battle': 6, 'quoted-in-scene': 6, shows: 6, 'in-chapter': 5, 'took-part': 5, 'lesson-step': 5, 'happened-at': 5,
  burned: 5, 'seen-from': 5, 'written-at': 5, 'sheet-of': 5, 'unit-in-battle': 4, 'key-figure': 4, 'named-in': 4, curriculum: 4, 'in-region': 3,
  'unit-in-event': 3, 'part-of': 3, 'region-stands': 3, cites: 1, 'led-to': 9,
};

export interface Basis {
  /** A path into the cartridge: `people/kutuzov/stops/2`, `battles/borodino/hq/0`, `synchrony/<id>`. Two records: joined by « + ». */
  record: string;
  how: 'id' | 'name' | 'place' | 'date';
  /** The provenance of the record(s) the link was read from: never empty. */
  provenance: Provenance[];
  /** The record's own words for the tie: a stop's `what`, a headquarters' place, a post. */
  note?: string;
  from?: number; to?: number;
}
export interface Link {
  to: EntityRef;
  relation: Relation;
  /** The relation as it reads from the asking end. */
  label: string;
  /** The first record that makes the link (by the cartridge's order; with a day given — the nearest in time). */
  basis: Basis;
  /** Further records that say the same. */
  more: Basis[];
  weight: number;
}

export interface LinkGraph {
  entities: Map<string, Entity>;
  links: Map<string, Link[]>;
  /** Links counted once (not once per end), by relation. */
  counts: Partial<Record<Relation, number>>;
  total: number;
}

/** Two coordinates this near are one place on the map. */
export const PLACE_KM = 5;
export const keyOf = (r: EntityRef): string => `${r.kind}:${r.id}`;

const isProv = (x: unknown): x is Provenance => !!x && typeof x === 'object' && typeof (x as Provenance).sourceId === 'string' && typeof (x as Provenance).citationDetail === 'string';
/** Every provenance inside a record, in the record's order. */
function provsIn(x: unknown, out: Provenance[] = []): Provenance[] {
  if (Array.isArray(x)) for (const v of x) provsIn(v, out);
  else if (isProv(x)) out.push(x);
  else if (x && typeof x === 'object') for (const v of Object.values(x)) provsIn(v, out);
  return out;
}
const span = (d: HistoricalDate): { from: number; to: number } => ({ from: isoToJdn(d.start), to: isoToJdn(d.end ?? d.start) });
const flat = (s: string): string => s.replace(/[  ]/g, ' ').trim();
const LETTER = /[\p{L}\p{N}]/u;
/** A name given in a record is the person's when it begins with the person's own name, whole. */
function nameIs(given: string, own: string | undefined): boolean {
  if (!own) return false;
  const g = flat(given), o = flat(own);
  if (!g.startsWith(o)) return false;
  const next = g.charAt(o.length);
  if (next === '' || !LETTER.test(next)) {
    /* «Александр I» is not «Александр II», and «Тучков 1-й» stays Tuchkov: a numeral after a space belongs to the given name */
    return true;
  }
  return false;
}
/** The family name as a record writes it: the last word before any bracket or numeral («Н. А. Тучков 1-й» → «Тучков»). */
const surname = (s: string): string => flat(s).replace(/\s*\(.*$/, '').split(/\s+/).filter((w) => /^\p{Lu}\p{Ll}/u.test(w)).pop() ?? '';
export function fnv(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** The first sentence of a record's text: it ends after a whole word, a figure or a closing quote — not after an initial or «г.». */
const firstSentence = (s: string, max = 150): string => { const m = /^.*?(?:(?:\p{Ll}{3}|[\d»)])\.|[!?…])(?=\s+[\p{Lu}«]|\s*$)/u.exec(s); const t = (m ? m[0] : s).trim(); return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t; };

const cache = new WeakMap<object, { epoch: Epoch | null; g: LinkGraph }>();

/** The whole graph of a cartridge. Pure: the same cartridge gives the same graph, in the same order. */
export function graphOf(pkg: SynchronyCartridge, epoch: Epoch | null = null): LinkGraph {
  const hit = cache.get(pkg);
  if (hit && hit.epoch === epoch) return hit.g;
  const entities = new Map<string, Entity>();
  const links = new Map<string, Link[]>();
  const counts: Partial<Record<Relation, number>> = {};
  let total = 0;
  const sourceIds = new Set(pkg.sources.map((s) => s.id));
  const ent = (e: Entity): Entity => { const k = keyOf(e); const had = entities.get(k); if (had) return had; entities.set(k, e); return e; };

  const push = (a: EntityRef, b: EntityRef, relation: Relation, label: string, basis: Basis): void => {
    const list = links.get(keyOf(a)) ?? [];
    if (!links.has(keyOf(a))) links.set(keyOf(a), list);
    const had = list.find((l) => l.relation === relation && l.to.kind === b.kind && l.to.id === b.id);
    if (had) { if (had.basis.record !== basis.record && !had.more.some((m) => m.record === basis.record)) had.more.push(basis); }
    else list.push({ to: { kind: b.kind, id: b.id }, relation, label, basis, more: [], weight: WEIGHT[relation] });
  };
  /** A link, from both ends. Without a provenance that the library knows there is no link. */
  const tie = (a: EntityRef, b: EntityRef, relation: Relation, basis: Basis): void => {
    const provenance = basis.provenance.filter((p) => sourceIds.has(p.sourceId));
    if (!provenance.length || !entities.has(keyOf(a)) || !entities.has(keyOf(b)) || keyOf(a) === keyOf(b)) return;
    const fresh = !(links.get(keyOf(a)) ?? []).some((l) => l.relation === relation && l.to.kind === b.kind && l.to.id === b.id);
    const bs = { ...basis, provenance };
    push(a, b, relation, RELATION_TEXT[relation][0], bs);
    push(b, a, relation, RELATION_TEXT[relation][1], bs);
    if (fresh) { counts[relation] = (counts[relation] ?? 0) + 1; total++; }
  };

  /* ───── places: the labels of the chapters first, then every other named point, gathered by nearness ───── */
  const placeList: Entity[] = [];
  const placeAt = (name: string, c: GeoCoordinate, id?: string, withinKm = PLACE_KM): EntityRef => {
    const at = { lat: c.lat, lng: c.lng };
    let best: Entity | null = null, bestKm = withinKm;
    for (const p of placeList) { const km = distanceKm(p.at!, at); if (km <= bestKm) { best = p; bestKm = km; } }
    if (best) return best;
    const e = ent({ kind: 'place', id: id ?? `at-${Math.round(c.lat * 100)}-${Math.round(c.lng * 100)}`, title: name, summary: '', at });
    if (!placeList.includes(e)) placeList.push(e);
    return e;
  };
  const place = (p: PlaceRef): EntityRef => placeAt(p.name, p.coord);
  const chapters = [...pkg.chapters].sort((a, b) => a.order - b.order);
  for (const c of chapters) for (const l of c.places ?? []) if (l.kind !== 'river' && l.kind !== 'region') placeAt(l.name, l.coord, l.id);

  /* ───── the entities ───── */
  for (const s of pkg.sources) ent({ kind: 'source', id: s.id, title: s.title, summary: s.authorOrInstitution });
  for (const c of chapters) ent({ kind: 'chapter', id: c.id, title: c.title, summary: c.subtitle, at: { lat: c.place.coord.lat, lng: c.place.coord.lng }, ...span(c.date) });
  for (const r of pkg.regions) ent({ kind: 'region', id: r.id, title: r.name, summary: '', at: { lat: r.place.coord.lat, lng: r.place.coord.lng } });
  for (const n of pkg.synchrony) {
    const at = n.place?.coord ?? pkg.regions.find((r) => r.id === n.regionId)?.stands?.find((s) => s.chapterId === n.chapterId)?.place.coord ?? pkg.regions.find((r) => r.id === n.regionId)?.place.coord;
    ent({ kind: 'node', id: n.id, title: n.headline, summary: firstSentence(n.context), ...(at ? { at: { lat: at.lat, lng: at.lng } } : {}), ...(n.later && n.date.precision === 'year' ? {} : span(n.date)) });
  }
  for (const a of pkg.artworks) ent({ kind: 'artwork', id: a.id, title: a.label.title, summary: [a.label.maker, a.label.dateLabel, a.label.collection].filter(Boolean).join(' · ') });
  for (const p of pkg.people ?? []) ent({ kind: 'person', id: p.id, title: p.short, summary: p.rank ?? firstSentence(p.role), side: p.side });
  for (const u of pkg.forces ?? []) ent({ kind: 'unit', id: u.id, title: u.name, summary: u.commanders[0]?.name ?? '', side: u.side });
  for (const b of pkg.battles ?? []) {
    ent({ kind: 'battle', id: b.id, title: b.name, summary: '', at: { lat: b.centre.lat, lng: b.centre.lng }, ...span(b.date) });
    for (const l of b.literature ?? []) ent({ kind: 'line', id: l.id, title: `${l.author}. ${l.work}`, summary: firstSentence(l.text.replace(/\n/g, ' / '), 110), ...(l.date ? { from: isoToJdn(l.date), to: isoToJdn(l.date) } : span(b.date)) });
  }
  for (const e of pkg.chronicle ?? []) ent({ kind: 'event', id: e.id, title: e.title, summary: firstSentence(e.text), ...(e.place ? { at: { lat: e.place.coord.lat, lng: e.place.coord.lng } } : {}), ...span(e.date) });
  for (const l of pkg.lessons ?? []) ent({ kind: 'lesson', id: l.id, title: l.title, summary: l.questions.middle });
  for (const f of pkg.fires ?? []) ent({ kind: 'fire', id: f.id, title: f.place.name, summary: firstSentence(f.observed), ...(f.place.coord ? { at: { lat: f.place.coord.lat, lng: f.place.coord.lng } } : {}), ...span(f.date) });
  for (const a of pkg.archive ?? []) ent({ kind: 'sheet', id: a.id, title: a.title, summary: [a.creator, a.date, a.institution].filter(Boolean).join(' · ') });

  const people = pkg.people ?? [];
  const personNamed = (given: string | undefined): Person | undefined =>
    given ? people.find((p) => nameIs(given, p.short) || nameIs(given, p.name) || nameIs(given, p.nameOriginal)) : undefined;
  const P = (p: Person): EntityRef => ({ kind: 'person', id: p.id });
  const chapterRef = (id: string): EntityRef => ({ kind: 'chapter', id });

  /* ───── chapters: their place, the words of their scenes, the lines of the programme ───── */
  chapters.forEach((c: ChronoChapter) => {
    const C = chapterRef(c.id), first = c.narrativeBeats[0]?.provenance ?? [];
    tie(C, place(c.place), 'happened-at', { record: `chapters/${c.id}/place`, how: 'id', provenance: first, ...span(c.date) });
    c.narrativeBeats.forEach((b, i) => {
      if (b.where) tie(C, place(b.where), 'happened-at', { record: `chapters/${c.id}/narrativeBeats/${i}`, how: 'id', provenance: b.provenance, ...(b.date ? span(b.date) : {}) });
      const n = b.pullQuoteNodeId ? pkg.synchrony.find((x) => x.id === b.pullQuoteNodeId) : undefined;
      if (n) tie({ kind: 'node', id: n.id }, C, 'quoted-in-scene', { record: `chapters/${c.id}/narrativeBeats/${i}`, how: 'id', provenance: [n.provenance] });
    });
    (c.fgosMarker.curriculumRefs ?? []).forEach((r, i) => {
      const id = `t-${fnv(`${r.provenance.sourceId}|${r.code ?? ''}|${r.wording}`).toString(36)}`;
      const T = ent({ kind: 'topic', id, title: r.wording, summary: [r.exam, r.code ? `код ${r.code}` : '', r.subject].filter(Boolean).join(' · ') });
      tie(T, C, 'curriculum', { record: `chapters/${c.id}/fgosMarker/curriculumRefs/${i}`, how: 'id', provenance: [r.provenance] });
    });
    c.fgosMarker.keyFigures.forEach((name, i) => {
      const p = personNamed(name);
      if (p) tie(P(p), C, 'key-figure', { record: `chapters/${c.id}/fgosMarker/keyFigures/${i}`, how: 'name', provenance: c.fgosMarker.provenance ?? [] });
    });
  });

  /* ───── regions ───── */
  for (const r of pkg.regions) {
    for (const s of r.state ?? []) {
      tie({ kind: 'region', id: r.id }, chapterRef(s.chapterId), 'in-chapter', { record: `regions/${r.id}/state/${s.chapterId}`, how: 'id', provenance: [s.provenance], note: s.text });
      const stand = r.stands?.find((x) => x.chapterId === s.chapterId)?.place ?? r.place;
      tie({ kind: 'region', id: r.id }, place(stand), 'region-stands', { record: `regions/${r.id}/stands/${s.chapterId}`, how: 'id', provenance: [s.provenance] });
    }
  }

  /* ───── the grid: time × region × lens, and who speaks ───── */
  for (const n of pkg.synchrony) {
    const N: EntityRef = { kind: 'node', id: n.id }, rec = `synchrony/${n.id}`, when = entities.get(keyOf(N))!;
    const dates = when.from !== undefined ? { from: when.from, to: when.to! } : {};
    const base = { record: rec, provenance: [n.provenance], ...dates };
    tie(N, chapterRef(n.chapterId), 'in-chapter', { ...base, how: 'id' });
    tie(N, { kind: 'region', id: n.regionId }, 'in-region', { ...base, how: 'id' });
    if (n.place) tie(N, place(n.place), 'written-at', { ...base, how: 'id' });
    if (n.artworkId) tie(N, { kind: 'artwork', id: n.artworkId }, 'shows', { ...base, how: 'id' });
    const named = new Set<string>();
    const speaker = personNamed(n.excerpt?.speaker), addressee = personNamed(n.excerpt?.addressee);
    if (speaker) { tie(P(speaker), N, 'wrote', { ...base, how: 'name', note: n.excerpt!.speaker! }); named.add(speaker.id); }
    if (addressee && !named.has(addressee.id)) { tie(P(addressee), N, 'addressed', { ...base, how: 'name', note: n.excerpt!.addressee! }); named.add(addressee.id); }
    for (const id of n.people ?? []) if (!named.has(id)) tie({ kind: 'person', id }, N, 'named-in', { ...base, how: 'id' });
  }
  /* an artwork belongs to the chapter of the record that shows it */
  for (const n of pkg.synchrony) if (n.artworkId) tie({ kind: 'artwork', id: n.artworkId }, chapterRef(n.chapterId), 'in-chapter', { record: `synchrony/${n.id}`, how: 'id', provenance: [n.provenance] });

  /* ───── people: the route, the commands; who stood at the same place in the same days ───── */
  for (const p of people) {
    (p.stops ?? []).forEach((s, i) => tie(P(p), place(s.place), 'stayed', {
      record: `people/${p.id}/stops/${i}`, how: 'id', provenance: [s.provenance], note: s.what, from: isoToJdn(s.from), to: isoToJdn(s.to ?? s.from),
    }));
    (p.posts ?? []).forEach((q, i) => {
      if (q.unitId) tie(P(p), { kind: 'unit', id: q.unitId }, 'commands', { record: `people/${p.id}/posts/${i}`, how: 'id', provenance: [q.provenance], note: q.post, ...(q.from ? { from: isoToJdn(q.from) } : {}), ...(q.to ? { to: isoToJdn(q.to) } : {}) });
    });
  }
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const a = people[i]!, b = people[j]!;
    (a.stops ?? []).forEach((sa, ia) => (b.stops ?? []).forEach((sb, ib) => {
      const a0 = isoToJdn(sa.from), a1 = isoToJdn(sa.to ?? sa.from), b0 = isoToJdn(sb.from), b1 = isoToJdn(sb.to ?? sb.from);
      if (a0 > b1 || b0 > a1 || distanceKm({ lat: sa.place.coord.lat, lng: sa.place.coord.lng }, { lat: sb.place.coord.lat, lng: sb.place.coord.lng }) > PLACE_KM) return;
      tie(P(a), P(b), 'same-place', { record: `people/${a.id}/stops/${ia} + people/${b.id}/stops/${ib}`, how: 'place', provenance: [sa.provenance, sb.provenance], note: sa.place.name, from: Math.max(a0, b0), to: Math.min(a1, b1) });
    }));
  }

  /* ───── forces ───── */
  for (const u of pkg.forces ?? []) {
    const U: EntityRef = { kind: 'unit', id: u.id };
    if (u.parentId) tie(U, { kind: 'unit', id: u.parentId }, 'part-of', { record: `forces/${u.id}`, how: 'id', provenance: [u.provenance] });
    u.commanders.forEach((c, i) => {
      if (c.personId) tie({ kind: 'person', id: c.personId }, U, 'commands', { record: `forces/${u.id}/commanders/${i}`, how: 'id', provenance: [c.provenance], ...(c.from ? { from: isoToJdn(c.from) } : {}), ...(c.to ? { to: isoToJdn(c.to) } : {}) });
    });
  }

  /* ───── battles: the field, its chapter, headquarters, commanders, units, the novel's lines, the grid's same day ───── */
  const battles = pkg.battles ?? [];
  const forceOf = new Map((pkg.forces ?? []).map((u) => [u.id, u]));
  battles.forEach((b: TacticalBattle) => {
    const B: EntityRef = { kind: 'battle', id: b.id }, day = span(b.date);
    tie(B, chapterRef(b.chapterId), 'in-chapter', { record: `battles/${b.id}`, how: 'id', provenance: b.provenance, ...day });
    /* a field is wider than a point: the named place inside the field's own square is its place */
    tie(B, placeAt(b.name, b.centre, undefined, Math.max(PLACE_KM, b.extentKm / 2)), 'fought-at', { record: `battles/${b.id}/centre`, how: 'id', provenance: b.provenance, ...day });
    b.hq.forEach((h, i) => {
      const p = h.personId ? people.find((x) => x.id === h.personId) : undefined;
      const d = h.date ? isoToJdn(h.date) : day.from;
      if (p) tie(P(p), B, 'headquarters', { record: `battles/${b.id}/hq/${i}`, how: 'id', provenance: [h.provenance], note: `${h.timeLabel ?? h.time} · ${h.place}`, from: d, to: d });
    });
    b.units.forEach((u) => {
      const rec = `battles/${b.id}/units/${u.id}`, prov = u.positions.map((x) => x.provenance).slice(0, 1);
      if (u.unitId && forceOf.has(u.unitId)) tie({ kind: 'unit', id: u.unitId }, B, 'unit-in-battle', { record: rec, how: 'id', provenance: prov, note: u.name, ...day });
      const found = new Map<string, Basis>();
      if (u.commanderId) found.set(u.commanderId, { record: rec, how: 'id', provenance: prov, note: u.name, ...day });
      /* a commander given by name: each of «А; Б» is read on its own */
      for (const part of (u.commander ?? '').split(/;\s*/)) {
        const p = personNamed(part);
        if (p && !found.has(p.id)) found.set(p.id, { record: rec, how: 'name', provenance: prov, note: u.name, ...day });
      }
      /* the unit's commander by the forces' own record, if he held it on the battle's day */
      const force = u.unitId ? forceOf.get(u.unitId) : undefined;
      force?.commanders.forEach((c, k) => {
        if (!c.personId || found.has(c.personId)) return;
        if ((c.from && isoToJdn(c.from) > day.to) || (c.to && isoToJdn(c.to) < day.from)) return;
        /* the battle's own record must not name another man at the head of this body (a division of the corps under its own general) */
        if (u.commander && surname(u.commander) !== surname(c.name)) return;
        found.set(c.personId, { record: `${rec} + forces/${force.id}/commanders/${k}`, how: u.commander ? 'name' : 'id', provenance: [...prov, c.provenance], note: u.name, ...day });
      });
      for (const [id, basis] of found) tie({ kind: 'person', id }, B, 'commanded-in', basis);
    });
    for (const l of b.literature ?? []) tie({ kind: 'line', id: l.id }, B, 'line-of', { record: `battles/${b.id}/literature/${l.id}`, how: 'id', provenance: [l.provenance], note: `${l.from}–${l.to}` });
    for (const n of pkg.synchrony) {
      if (n.chapterId !== b.chapterId || (n.date.precision !== 'day' && n.date.precision !== 'hour')) continue;
      const d = span(n.date);
      if (d.from > day.to || d.to < day.from) continue;
      tie(B, { kind: 'node', id: n.id }, 'same-day', { record: `synchrony/${n.id} + battles/${b.id}`, how: 'date', provenance: [n.provenance], ...d });
    }
  });

  /* ───── the chronicle ───── */
  for (const e of pkg.chronicle ?? []) {
    const E: EntityRef = { kind: 'event', id: e.id }, rec = `chronicle/${e.id}`, base = { record: rec, provenance: [e.provenance], ...span(e.date) };
    if (e.place) tie(E, place(e.place), 'happened-at', { ...base, how: 'id' });
    if (e.battleId) tie(E, { kind: 'battle', id: e.battleId }, 'event-of-battle', { ...base, how: 'id' });
    for (const id of e.unitIds ?? []) tie({ kind: 'unit', id }, E, 'unit-in-event', { ...base, how: 'id' });
    const seen = new Set<string>();
    for (const id of e.personIds ?? []) { seen.add(id); tie({ kind: 'person', id }, E, 'took-part', { ...base, how: 'id' }); }
    for (const s of e.sides ?? []) for (const name of s.commanders ?? []) {
      const p = personNamed(name);
      if (p && !seen.has(p.id)) { seen.add(p.id); tie(P(p), E, 'took-part', { ...base, how: 'name', note: name }); }
    }
  }

  /* ───── fires, archive sheets, lessons ───── */
  for (const f of pkg.fires ?? []) {
    const F: EntityRef = { kind: 'fire', id: f.id }, base = { record: `fires/${f.id}`, how: 'id' as const, provenance: [f.provenance], ...span(f.date) };
    if (f.place.coord) tie(F, placeAt(f.place.name, f.place.coord), 'burned', base);
    if (f.observer) tie(F, placeAt(f.observer.name, f.observer.coord), 'seen-from', { ...base, note: f.observer.name });
  }
  for (const a of pkg.archive ?? []) {
    const b = a.featureId ? battles.find((x) => x.features.some((ft) => ft.id === a.featureId)) : undefined;
    if (b) tie({ kind: 'sheet', id: a.id }, { kind: 'battle', id: b.id }, 'sheet-of', { record: `archive/${a.id}`, how: 'id', provenance: [a.provenance], note: b.features.find((ft) => ft.id === a.featureId)!.name });
  }
  for (const l of pkg.lessons ?? []) {
    const L: EntityRef = { kind: 'lesson', id: l.id };
    const b = l.battleId ? battles.find((x) => x.id === l.battleId) : undefined;
    if (b) tie(L, { kind: 'battle', id: b.id }, 'lesson-of', { record: `lessons/${l.id}`, how: 'id', provenance: b.provenance });
    (l.perspectives ?? []).forEach((v) => {
      const h = v.who && b ? b.hq.find((x) => x.who === v.who && x.personId) : undefined;
      if (h) tie({ kind: 'person', id: h.personId! }, L, 'eyes', { record: `lessons/${l.id}/perspectives/${v.id} + battles/${b!.id}/hq`, how: 'id', provenance: [h.provenance], note: v.label });
    });
    (l.steps ?? []).forEach((s, i) => {
      const n = s.nodeId ? pkg.synchrony.find((x) => x.id === s.nodeId) : undefined;
      const f = s.fireId ? (pkg.fires ?? []).find((x) => x.id === s.fireId) : undefined;
      if (n) tie({ kind: 'node', id: n.id }, L, 'lesson-step', { record: `lessons/${l.id}/steps/${i}`, how: 'id', provenance: [n.provenance], note: s.title });
      if (f) tie({ kind: 'fire', id: f.id }, L, 'lesson-step', { record: `lessons/${l.id}/steps/${i}`, how: 'id', provenance: [f.provenance], note: s.title });
    });
    for (const id of l.archive ?? []) { const a = (pkg.archive ?? []).find((x) => x.id === id); if (a) tie({ kind: 'sheet', id }, L, 'lesson-step', { record: `lessons/${l.id}/archive`, how: 'id', provenance: [a.provenance] }); }
  }

  /* ───── a source and everything that points into it ───── */
  const cite = (ref: EntityRef, record: string, raw: unknown): void => {
    const by = new Map<string, Provenance[]>();
    for (const p of provsIn(raw)) { const l = by.get(p.sourceId) ?? []; l.push(p); by.set(p.sourceId, l); }
    for (const [sourceId, list] of by) tie(ref, { kind: 'source', id: sourceId }, 'cites', { record, how: 'id', provenance: [list[0]!], ...(list.length > 1 ? { note: `ссылок: ${list.length}` } : {}) });
  };
  for (const c of chapters) cite(chapterRef(c.id), `chapters/${c.id}`, c);
  for (const r of pkg.regions) cite({ kind: 'region', id: r.id }, `regions/${r.id}`, r);
  for (const n of pkg.synchrony) cite({ kind: 'node', id: n.id }, `synchrony/${n.id}`, n);
  for (const a of pkg.artworks) cite({ kind: 'artwork', id: a.id }, `artworks/${a.id}`, a);
  for (const p of people) cite(P(p), `people/${p.id}`, p);
  for (const u of pkg.forces ?? []) cite({ kind: 'unit', id: u.id }, `forces/${u.id}`, u);
  for (const b of battles) { cite({ kind: 'battle', id: b.id }, `battles/${b.id}`, { ...b, literature: [] }); for (const l of b.literature ?? []) cite({ kind: 'line', id: l.id }, `battles/${b.id}/literature/${l.id}`, l); }
  for (const e of pkg.chronicle ?? []) cite({ kind: 'event', id: e.id }, `chronicle/${e.id}`, e);
  for (const f of pkg.fires ?? []) cite({ kind: 'fire', id: f.id }, `fires/${f.id}`, f);
  for (const a of pkg.archive ?? []) cite({ kind: 'sheet', id: a.id }, `archive/${a.id}`, a);

  /* ───── the epoch: a passage from what came first to what it led to, in the words it rests on ───── */
  for (const k of epoch?.causes ?? []) {
    const a = entities.get(keyOf(k.from)), b = entities.get(keyOf(k.to));
    if (!a || !b) continue;
    tie(k.from, k.to, 'led-to', { record: `epoch/causes/${k.id}`, how: 'id', provenance: k.provenance, note: k.text });
  }

  /* a place says how many records stand on it */
  for (const p of placeList) { const n = (links.get(keyOf(p)) ?? []).length; p.summary = n ? `записей о месте: ${n}` : ''; }
  for (const b of battles) { const e = entities.get(`battle:${b.id}`)!; const c = chapters.find((x) => x.id === b.chapterId); e.summary = c ? `глава «${c.title}»` : ''; }

  const g: LinkGraph = { entities, links, counts, total };
  cache.set(pkg, { epoch, g });
  return g;
}

type Era = SynchronyCartridge | { pkg: SynchronyCartridge; epoch?: Epoch | null };
const graph = (era: Era): LinkGraph => ('pkg' in era ? graphOf(era.pkg, era.epoch ?? null) : graphOf(era));

/** How far a basis stands from a day: 0 inside its dates, the days between otherwise; undated — null. */
function away(b: { from?: number; to?: number }, day: number): number | null {
  if (b.from === undefined && b.to === undefined) return null;
  const from = b.from ?? -Infinity, to = b.to ?? Infinity;
  return day < from ? from - day : day > to ? day - to : 0;
}

export interface LinksQuery {
  /** The day on the screen (Julian day number): what stands on it comes first, and each link shows its record nearest to it. */
  day?: number;
  /** Only these relations. */
  only?: Relation[];
}

/**
 * Everything a thing of the cartridge is tied to: the other end, how the tie reads from this end, and the record it was read from.
 * The most telling first; with a day given, what stands on that day before the rest. An unknown thing has no links.
 */
export function linksOf(era: Era, ref: EntityRef, query: LinksQuery = {}): Link[] {
  const g = graph(era);
  let list = g.links.get(keyOf(ref)) ?? [];
  if (query.only) list = list.filter((l) => query.only!.includes(l.relation));
  const { day } = query;
  const scored = list.map((l) => {
    if (day === undefined) return { l, score: l.weight };
    /* the record nearest to the day speaks for the link */
    const all = [l.basis, ...l.more];
    let best = l.basis, bestAway = away(l.basis, day);
    for (const b of all) { const a = away(b, day); if (a !== null && (bestAway === null || a < bestAway)) { best = b; bestAway = a; } }
    const near = bestAway === null ? 0 : bestAway === 0 ? 6 : Math.max(-3, 3 - bestAway / 7);
    const link: Link = best === l.basis ? l : { ...l, basis: best, more: all.filter((b) => b !== best) };
    return { l: link, score: l.weight + near };
  });
  return scored.sort((a, b) => b.score - a.score || a.l.to.kind.localeCompare(b.l.to.kind) || a.l.to.id.localeCompare(b.l.to.id)).map((x) => x.l);
}

/**
 * The short list of a panel: the first `n` links, no more than `perRelation` of one relation while others wait — so that nine
 * generals who stood on the same field do not push the field itself, the day's letter and the chapter off the list.
 */
export function shortList(links: Link[], n = 8, perRelation = 2): Link[] {
  const out: Link[] = [], used = new Map<Relation, number>();
  for (const l of links) {
    if (out.length >= n) break;
    if (l.relation === 'cites') continue;
    const k = used.get(l.relation) ?? 0;
    if (k >= perRelation) continue;
    used.set(l.relation, k + 1); out.push(l);
  }
  for (const l of links) { if (out.length >= n) break; if (!out.includes(l) && l.relation !== 'cites') out.push(l); }
  return out;
}

export const entityOf = (era: Era, ref: EntityRef): Entity | undefined => graph(era).entities.get(keyOf(ref));

/** The place of the map two coordinates share, if the cartridge names one there. */
export function placeNear(era: Era, at: LatLng): Entity | undefined {
  let best: Entity | undefined, bestKm = PLACE_KM;
  for (const e of graph(era).entities.values()) if (e.kind === 'place' && e.at) { const km = distanceKm(e.at, at); if (km <= bestKm) { best = e; bestKm = km; } }
  return best;
}

export interface Arc { to: EntityRef; at: LatLng; title: string; relation: Relation; side?: string }
/**
 * The hair lines of the map: from a thing to the places its links stand on, on a day. At most `max` (eight), one to a place, the
 * most telling first; a place closer than `minKm` to the thing itself draws no line. With a day, a dated link further than
 * `withinDays` from it is left out: the map shows that day's ties, not the whole war's.
 */
export function arcsOf(era: Era, ref: EntityRef, from: LatLng, query: LinksQuery & { max?: number; minKm?: number; withinDays?: number } = {}): Arc[] {
  const g = graph(era), out: Arc[] = [];
  const max = Math.min(8, query.max ?? 8), minKm = query.minKm ?? 12, within = query.withinDays ?? 45;
  for (const l of linksOf(era, ref, query)) {
    if (out.length >= max) break;
    if (l.relation === 'cites') continue;
    const e = g.entities.get(keyOf(l.to));
    if (!e?.at) continue;
    /* a passage of the epoch reaches across years: what led here and what came of it stand on the map whatever the day */
    if (query.day !== undefined && l.relation !== 'led-to') { const a = away(l.basis, query.day) ?? away(e, query.day); if (a !== null && a > within) continue; }
    if (distanceKm(e.at, from) < minKm || out.some((o) => distanceKm(o.at, e.at!) < minKm)) continue;
    out.push({ to: l.to, at: e.at, title: e.title, relation: l.relation, ...(e.side ? { side: e.side } : {}) });
  }
  return out;
}
