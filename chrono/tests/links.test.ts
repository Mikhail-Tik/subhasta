/* «Связи»: every link is read from a record of the cartridge and can be followed back to a source; none is made up. */
import { describe, expect, it } from 'vitest';
import { isoToJdn } from '../src/core/calendar';
import { arcsOf, entityOf, graphOf, keyOf, linksOf, placeNear, shortList, RELATION_TEXT } from '../src/core/links';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import type { SynchronyCartridge } from '../src/types/chronoglobe';

const ix = loadEra(era1812), pkg = ix.pkg, g = graphOf(pkg);
const day = isoToJdn('1812-09-07');
const KUTUZOV = { kind: 'person', id: 'kutuzov' } as const, BORODINO = { kind: 'battle', id: 'borodino' } as const;

/** The record a basis names, looked up in the cartridge: `people/kutuzov/stops/0`, `synchrony/<id>`. */
function recordAt(p: SynchronyCartridge, path: string): unknown {
  const [head, id, ...rest] = path.split('/');
  const list = (p as unknown as Record<string, unknown>)[head!];
  let cur: unknown = Array.isArray(list) ? list.find((x) => (x as { id: string }).id === id) : undefined;
  for (const k of rest) {
    if (cur === undefined || cur === null) return undefined;
    const v: unknown = (cur as Record<string, unknown>)[k];
    if (v !== undefined) { cur = v; continue; }
    /* a list addressed by the id or the chapter of its member, or a derived field (a field's centre, a lesson's archive) */
    if (Array.isArray(cur)) { cur = cur.find((x) => (x as { id?: string; chapterId?: string }).id === k || (x as { chapterId?: string }).chapterId === k) ?? cur[Number(k)]; continue; }
    return cur;
  }
  return cur;
}

describe('links: the graph of a cartridge', () => {
  it('reads every link from a record that exists and carries a provenance the library knows', () => {
    const sources = new Set(pkg.sources.map((s) => s.id));
    let n = 0;
    for (const [from, list] of g.links) {
      expect(g.entities.has(from)).toBe(true);
      for (const l of list) {
        expect(g.entities.has(keyOf(l.to)), `${from} → ${keyOf(l.to)}`).toBe(true);
        for (const b of [l.basis, ...l.more]) {
          expect(b.provenance.length).toBeGreaterThan(0);
          for (const p of b.provenance) expect(sources.has(p.sourceId), `${b.record}: ${p.sourceId}`).toBe(true);
          for (const part of b.record.split(' + ')) expect(recordAt(pkg, part), `${from} → ${keyOf(l.to)}: ${part}`).toBeDefined();
          n++;
        }
      }
    }
    expect(n).toBeGreaterThan(1000);
  });

  it('is the same from both ends', () => {
    for (const [from, list] of g.links) for (const l of list) {
      const back = (g.links.get(keyOf(l.to)) ?? []).find((x) => x.relation === l.relation && keyOf(x.to) === from);
      expect(back, `${from} ⇄ ${keyOf(l.to)} (${l.relation})`).toBeDefined();
      expect(RELATION_TEXT[l.relation]).toContain(l.label);
    }
    const ends = [...g.links.values()].reduce((s, l) => s + l.length, 0);
    expect(ends).toBe(g.total * 2);
  });

  it('is a function of the cartridge alone: built twice, the same', () => {
    const again = graphOf(JSON.parse(JSON.stringify(pkg)) as SynchronyCartridge);
    expect(again.total).toBe(g.total);
    expect(again.counts).toEqual(g.counts);
    expect(linksOf(JSON.parse(JSON.stringify(pkg)) as SynchronyCartridge, KUTUZOV, { day }).map((l) => `${l.relation}:${keyOf(l.to)}`))
      .toEqual(linksOf(ix, KUTUZOV, { day }).map((l) => `${l.relation}:${keyOf(l.to)}`));
  });

  it('knows where Kutuzov stood on the day of Borodino, by the plan\'s own record', () => {
    const links = linksOf(ix, KUTUZOV, { day });
    const hq = links[0]!;
    expect(hq.relation).toBe('headquarters');
    expect(hq.to).toEqual(BORODINO);
    expect(hq.basis.record).toBe('battles/borodino/hq/0');
    expect(hq.basis.how).toBe('id');
    const stop = links.find((l) => l.relation === 'stayed')!;
    expect(entityOf(ix, stop.to)?.title).toBe('Бородино');
    expect(stop.basis.record).toMatch(/^people\/kutuzov\/stops\/\d+$/);
    /* his own words are tied to him by the name the record gives, and the basis says so */
    const words = links.filter((l) => l.relation === 'wrote');
    expect(words.length).toBeGreaterThan(0);
    for (const w of words) { expect(w.basis.how).toBe('name'); expect(ix.nodes.get(w.to.id)?.excerpt?.speaker).toMatch(/^М\. И\. Кутузов/); }
  });

  it('ties a battle to its chapter, its place, its headquarters, its commanders and the same day elsewhere', () => {
    const rel = new Set(linksOf(ix, BORODINO).map((l) => l.relation));
    for (const r of ['in-chapter', 'fought-at', 'headquarters', 'commanded-in', 'same-day', 'event-of-battle', 'line-of', 'lesson-of', 'cites'] as const) expect(rel.has(r), r).toBe(true);
    const place = linksOf(ix, BORODINO, { only: ['fought-at'] })[0]!;
    expect(place.to).toEqual({ kind: 'place', id: 'borodino' });
    /* a commander read through the forces' record held the unit on the battle's day */
    for (const l of linksOf(ix, BORODINO, { only: ['commanded-in'] })) expect(ix.people.has(l.to.id)).toBe(true);
  });

  it('does not take one man for another by a likeness of names', () => {
    /* «А. А. Тучков» and «Н. А. Тучков» are two people: the 3rd corps at Borodino is Nikolai's */
    const a = linksOf(ix, { kind: 'person', id: 'a-tuchkov' }, { only: ['commanded-in'] });
    expect(a.some((l) => l.basis.note?.includes('3-й пехотный корпус'))).toBe(false);
    /* no link without both ends in the cartridge */
    expect(linksOf(ix, { kind: 'person', id: 'nobody' })).toEqual([]);
  });

  it('gives a source everything that points into it', () => {
    const src = pkg.synchrony[0]!.provenance.sourceId;
    const back = linksOf(ix, { kind: 'source', id: src });
    expect(back.some((l) => l.to.kind === 'node' && l.to.id === pkg.synchrony[0]!.id)).toBe(true);
    for (const l of back) expect(l.relation).toBe('cites');
  });

  it('links an idea only through what the cartridge holds: a line of the programme or of a codifier', () => {
    const topics = [...g.entities.values()].filter((e) => e.kind === 'topic');
    expect(topics.length).toBeGreaterThan(0);
    for (const t of topics) for (const l of linksOf(ix, t)) { expect(['curriculum', 'cites']).toContain(l.relation); if (l.relation === 'curriculum') expect(l.basis.record).toMatch(/fgosMarker\/curriculumRefs/); }
  });

  it('keeps the short list varied and the map quiet: no more than eight arcs, one to a place', () => {
    const all = linksOf(ix, KUTUZOV, { day });
    const short = shortList(all, 8);
    expect(short.length).toBe(8);
    expect(short.filter((l) => l.relation === 'same-place').length).toBeLessThanOrEqual(4);
    expect(short.some((l) => l.relation === 'cites')).toBe(false);
    for (const p of pkg.people ?? []) {
      const at = ix.personAt(p.id, day)?.at;
      if (!at) continue;
      const arcs = arcsOf(ix, { kind: 'person', id: p.id }, at, { day });
      expect(arcs.length).toBeLessThanOrEqual(8);
    }
    const arcs = arcsOf(ix, KUTUZOV, ix.personAt('kutuzov', day)!.at, { day });
    expect(arcs.length).toBeGreaterThan(2);
    expect(arcs[0]!.title).toBe('Фили');
    expect(placeNear(ix, { lat: 55.5293, lng: 35.83786 })?.id).toBe('borodino');
  });
});

describe('the epoch beside the cartridge', () => {
  it('ties what came first to what it led to, in the words of the authority, both ways, and draws it across the years', async () => {
    const { era1812 } = await import('../src/data/eras/1812');
    const { loadEra } = await import('../src/core/load');
    const { EPOCHS } = await import('../src/data/eras');
    const { readEpoch, passagesOf } = await import('../src/core/epoch');
    const ix = loadEra(era1812, EPOCHS['war-1812']);
    expect(ix.epoch).not.toBeNull();
    expect(readEpoch(EPOCHS['war-1812'])!.causes.length).toBe(ix.epoch!.causes.length);
    /* every passage stands as a link, both ends known to the cartridge, its provenance in the library */
    for (const k of ix.epoch!.causes) {
      const out = linksOf(ix, k.from, { only: ['led-to'] });
      const l = out.find((x) => x.to.kind === k.to.kind && x.to.id === k.to.id);
      expect(l, k.id).toBeDefined();
      expect(l!.label).toBe('привело к');
      expect(l!.basis.note).toBe(k.text);
      expect(linksOf(ix, k.to, { only: ['led-to'] }).some((x) => x.to.id === k.from.id && x.label === 'выросло из')).toBe(true);
    }
    /* Tilsit: from the blockade, to the tariff of 1810 and the duchy's growth in 1809 */
    const tilsit = passagesOf(ix.epoch, { kind: 'event', id: 'frame-tilsit-3' });
    expect(tilsit.in.map((p) => p.from.id)).toContain('frame-berlin-decree-1806');
    expect(tilsit.out.map((p) => p.to.id)).toEqual(expect.arrayContaining(['frame-eve-1', 'frame-schonbrunn-1809']));
    /* the arcs reach across years: on the day of Tilsit the map shows where it led, five years on */
    const e = ix.chronicle.find((x) => x.id === 'frame-tilsit-3')!;
    const arcs = arcsOf(ix, { kind: 'event', id: e.id }, e.place!.coord, { day: isoToJdn(e.date.start) });
    expect(arcs.some((a) => a.relation === 'led-to')).toBe(true);
    /* without the epoch there is no such link: nothing is made up */
    expect(linksOf(loadEra(era1812), { kind: 'event', id: 'frame-tilsit-3' }, { only: ['led-to'] })).toEqual([]);
    /* every thread names things the cartridge has, in the order of their dates */
    for (const t of ix.epoch!.threads) {
      const days = t.items.map((r) => isoToJdn(r.kind === 'event' ? ix.chronicle.find((x) => x.id === r.id)!.date.start
        : r.kind === 'node' ? ix.nodes.get(r.id)!.date.start : ix.chapters.find((c) => c.id === r.id)!.date.start));
      days.forEach((d, i) => { if (i) expect(d, `${t.id} #${i}`).toBeGreaterThanOrEqual(days[i - 1]!); });
    }
  });
});
