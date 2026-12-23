/* The cartridge cut into its core and its shelves (core/shelves.ts): the shelves put back give the cartridge again, an index opened
   by its core answers as the whole one once its shelves are read, and no part is too heavy for one file. */
import { describe, expect, it } from 'vitest';
import { indexEra } from '../src/core/era';
import { loadEra, openEra } from '../src/core/load';
import { type Shelf, type ShelfName, BEAT_SHELVES, CHAPTER_SHELVES, SHELF_NAMES, SHELVES, cutCartridge, openLibrary, packLibrary, putGrounds, putShelf, splitGrounds } from '../src/core/shelves';
import { readGrounds } from '../src/field3d/manifest';
import { CARTRIDGES, EPOCHS, GROUNDS } from '../src/data/eras';
import type { SynchronyCartridge } from '../src/types/chronoglobe';

const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

describe.each(Object.entries(CARTRIDGES))('the cut of %s', (_, raw) => {
  const whole = copy(raw) as Record<string, unknown>;
  const { core, shelves } = copy(cutCartridge(whole));

  it('puts back into the cartridge, field for field and in its own order', () => {
    const pkg = copy(core.cartridge);
    const order = new Map(core.library.map(([id], i) => [id, i]));
    for (const name of [...SHELF_NAMES].reverse()) putShelf(pkg, shelves[name], order);
    expect(pkg).toEqual(whole);
    /* each chapter's keys in its own order too, its later fields put back where they stood */
    const keys = (x: Record<string, unknown>) => ((x.chapters ?? []) as Record<string, unknown>[]).map((c) => Object.keys(c).join(','));
    expect(keys(pkg)).toEqual(keys(whole));
    const beatKeys = (x: Record<string, unknown>) => ((x.chapters ?? []) as { narrativeBeats?: Record<string, unknown>[] }[]).flatMap((c) => (c.narrativeBeats ?? []).map((b) => Object.keys(b).join(',')));
    expect(beatKeys(pkg)).toEqual(beatKeys(whole));
  });

  it('keeps the chapters\' later fields (the exam, the questions) out of the core: the first screen does not carry them', () => {
    for (const [, fields] of Object.entries(CHAPTER_SHELVES)) for (const c of (core.cartridge.chapters ?? []) as Record<string, unknown>[])
      for (const f of fields) expect(c[f], `${String(c.id)}.${f}`).toBeUndefined();
    for (const [, fields] of Object.entries(BEAT_SHELVES)) for (const c of (core.cartridge.chapters ?? []) as { narrativeBeats?: Record<string, unknown>[] }[])
      for (const b of c.narrativeBeats ?? []) for (const f of fields) expect(b[f]).toBeUndefined();
  });

  it('keeps the shelves\' fields out of the core, but for the documents its scenes quote', () => {
    for (const name of SHELF_NAMES) for (const f of SHELVES[name]) if (f !== 'synchrony') expect(core.cartridge[f], f).toBeUndefined();
    const quoted = new Set(((whole.chapters ?? []) as { narrativeBeats: { pullQuoteNodeId?: string }[] }[]).flatMap((c) => c.narrativeBeats.map((b) => b.pullQuoteNodeId)).filter(Boolean));
    expect(((core.cartridge.synchrony ?? []) as { id: string }[]).every((n) => quoted.has(n.id))).toBe(true);
  });

  it('names a carrier for every source, and the carrier has it', () => {
    const ids = new Set(((whole.sources ?? []) as { id: string }[]).map((s) => s.id));
    expect(new Set(core.library.map(([id]) => id))).toEqual(ids);
    for (const [id, name] of core.library) {
      const where = name ? shelves[name].sources ?? [] : (core.cartridge.sources as { id: string }[]);
      expect(where.some((s) => s.id === id), `${id} on ${name || 'the core'}`).toBe(true);
    }
  });

  it('leaves no file heavier than 1000 KB', () => {
    expect(JSON.stringify(core).length / 1024).toBeLessThan(1000);
    for (const name of SHELF_NAMES) expect(JSON.stringify(shelves[name]).length / 1024, name).toBeLessThan(1000);
  });

  it('opened by its core, reads its shelves when asked and then answers as the whole cartridge', async () => {
    const asked: ShelfName[] = [];
    const ix = openEra(copy(core), (name) => { asked.push(name); return Promise.resolve(copy(shelves[name]) as Shelf); });
    const full = loadEra(copy(raw));
    /* the inventory is whole from the start */
    expect([...ix.roster.keys()]).toEqual([...full.roster.keys()]);
    expect(ix.events.map((e) => e.id)).toEqual(full.events.map((e) => e.id));
    expect([...ix.fields.keys()]).toEqual([...full.fields.keys()]);
    expect(ix.chapters.map((_, i) => ix.gridOf(i).length)).toEqual(full.chapters.map((_, i) => full.nodesOf(i).length));
    /* a road is the same day by day before and after its shelf */
    const days = [0.1, 0.35, 0.5, 0.65, 0.9].map((t) => full.dayOfT(t));
    const roads = (x: typeof ix) => [...full.roster.keys()].flatMap((id) => days.map((d) => x.personAt(id, d)?.at ?? null));
    const before = roads(ix);
    expect(ix.has('people')).toBe(false);
    await ix.need('battles', 'people');
    await ix.need('people');                  /* read once */
    expect(asked).toEqual(['battles', 'people']);
    expect(roads(ix)).toEqual(before);
    await ix.need(...SHELF_NAMES);
    expect(ix.has(...SHELF_NAMES)).toBe(true);
    expect(ix.pkg).toEqual(full.pkg);
    expect(ix.people.size).toBe(full.people.size);
    expect(ix.battles.size).toBe(full.battles.size);
    expect(ix.chronicle.map((e) => e.id)).toEqual(full.chronicle.map((e) => e.id));
    expect(ix.chapters.map((_, i) => ix.nodesOf(i).map((n) => n.id))).toEqual(full.chapters.map((_, i) => full.nodesOf(i).map((n) => n.id)));
    expect(roads(ix)).toEqual(roads(full));
    for (const s of full.pkg.sources) expect(ix.source(s.id), s.id).toEqual(s);
  });

  it('carries the epoch on the grid\'s shelf, as the page\'s cut does (vite.config.ts): none in the first screen, all after', async () => {
    const id = Object.entries(CARTRIDGES).find(([, x]) => x === raw)![0], epoch = (EPOCHS as Record<string, unknown>)[id];
    if (epoch === undefined) return;
    const ix = openEra(copy(core), (name) => Promise.resolve({ ...copy(shelves[name]), ...(name === 'synchrony' ? { epoch: copy(epoch) } : {}) } as Shelf));
    expect(ix.epoch).toBeNull();
    await ix.need(...SHELF_NAMES);
    expect(ix.epoch).toEqual(loadEra(copy(whole), copy(epoch)).epoch);
    expect(ix.epoch!.threads.length).toBeGreaterThan(0);
    expect((ix.pkg as unknown as Record<string, unknown>).epoch).toBeUndefined();
  });

  it('opens the same from the file\'s form: the library as two lines (vite.config.ts), the chronicle as rows', async () => {
    const lib = packLibrary(core.library);
    expect(openLibrary(lib)).toEqual(core.library);
    expect(JSON.stringify(lib).length).toBeLessThan(JSON.stringify(core.library).length * 0.75);
    const filed = { ...copy(core), library: lib } as unknown as typeof core;
    const a = openEra(filed, (name) => Promise.resolve(copy(shelves[name]) as Shelf)), b = openEra(copy(core), (name) => Promise.resolve(copy(shelves[name]) as Shelf));
    expect([...a.fields.keys()]).toEqual([...b.fields.keys()]);
    expect(a.chronicle).toEqual(b.chronicle);
    await a.need(...SHELF_NAMES); await b.need(...SHELF_NAMES);
    expect(a.pkg.sources.map((x) => x.id)).toEqual(b.pkg.sources.map((x) => x.id));
    expect(a.shelvesOf(core.library.map(([i]) => i))).toEqual([]);
  });

  it('a shelf that did not come may be asked for again', async () => {
    let fail = true;
    const ix = openEra(copy(core), (name) => (fail ? Promise.reject(new Error('offline')) : Promise.resolve(copy(shelves[name]) as Shelf)));
    await expect(ix.need('lessons')).rejects.toThrow('offline');
    fail = false;
    await ix.need('lessons');
    expect(ix.has('lessons')).toBe(true);
  });

  it('a whole cartridge needs no shelf', async () => {
    const ix = indexEra(copy(raw) as SynchronyCartridge);
    expect(ix.has(...SHELF_NAMES)).toBe(true);
    await ix.need(...SHELF_NAMES);
  });
});

describe.each(Object.entries(GROUNDS))('the grounds of %s, cut for the first screen', (id, raw) => {
  const list = ((raw as { grounds?: Record<string, unknown>[] } | undefined)?.grounds ?? []).map(({ anchors: _a, sha256: _s, ...g }) => g);
  it('keep in the core what the globe and «О проекте» read, and come back whole with the battles\' shelf', () => {
    if (!list.length) return;
    const { core, parts } = splitGrounds(copy(list));
    expect(readGrounds({ grounds: core }).length, id).toBe(readGrounds({ grounds: list }).length);
    for (const g of core) {
      expect(g.method).toBeUndefined();
      expect(g.marks).toBeUndefined();
      const s = g.source as Record<string, unknown>;
      expect(typeof s.notice).toBe('string'); expect(typeof s.disclaimer).toBe('string'); expect(typeof s.title).toBe('string');
    }
    expect(JSON.stringify(core).length).toBeLessThan(JSON.stringify(list).length * 0.6);
    const held = core;
    putGrounds(held, copy(parts));
    expect(held).toEqual(list);
  });
});
