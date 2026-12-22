/* «В это же время» for one moment (core/sametime.ts): lines about other places on the same day, read from the cartridge, none made up. */
import { describe, expect, it } from 'vitest';
import { isoToJdn } from '../src/core/calendar';
import { loadEra } from '../src/core/load';
import { ELSEWHERE_KM, sameTimeOf } from '../src/core/sametime';
import { era1812 } from '../src/data/eras/1812';

const ix = loadEra(era1812);
const borodino = ix.battles.get('borodino')!;
const chapterOf = (_iso: string): number => ix.chapters.findIndex((c) => c.id === borodino.chapterId);
const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }): number => {
  const r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};

describe('the same day elsewhere', () => {
  const day = isoToJdn(borodino.date.start), lines = sameTimeOf(ix, day, borodino.centre, chapterOf(borodino.date.start));

  it('gives one to three lines, each from somewhere else, one a place', () => {
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length).toBeLessThanOrEqual(3);
    for (const l of lines) expect(km(l.at!, borodino.centre)).toBeGreaterThan(ELSEWHERE_KM);
    expect(new Set(lines.map((l) => l.place)).size).toBe(lines.length);
  });

  it('says only what the cartridge says: a headline, an event\'s title, a head of state', () => {
    for (const l of lines) {
      if (l.open.kind === 'doc') {
        /* a headline that opens with its own place loses that opening beside the place, and nothing else */
        const h = ix.nodes.get(l.open.id)!.headline;
        expect(h === l.text || h.toLowerCase().endsWith(l.text.toLowerCase())).toBe(true);
      }
      else if (l.open.kind === 'event') expect(ix.events.find((e) => e.id === l.open.id)?.title).toBe(l.text);
      else {
        /* a head of state: where his road puts him, or his realm and its capital — his name either way, never a stay unrecorded */
        const p = ix.roster.get(l.open.id)!;
        expect(l.text.includes(p.short)).toBe(true);
        if (!ix.personAt(p.id, day) || ix.personAt(p.id, day)!.moving) expect(l.text.startsWith(`${p.realm!.realm}:`)).toBe(true);
      }
    }
  });

  it('is a function of the moment', () => {
    expect(sameTimeOf(ix, day, borodino.centre, chapterOf(borodino.date.start))).toEqual(lines);
  });

  it('fills a day without its own documents from the chapter\'s grid of these days, each line with its date', () => {
    const krasnoe = ix.battles.get('krasnoe')!, ch = ix.chapters.findIndex((c) => c.id === krasnoe.chapterId);
    const d = isoToJdn(krasnoe.date.start), got = sameTimeOf(ix, d, krasnoe.centre, ch);
    for (const l of got.filter((x) => x.open.kind === 'doc')) {
      const n = ix.nodes.get(l.open.id)!, a = isoToJdn(n.date.start), z = n.date.end ? isoToJdn(n.date.end) : a;
      if (d < a || d > z) expect(l.when).toBeTruthy();
    }
  });

  it('asks for at most as many lines as it is given room for', () => {
    expect(sameTimeOf(ix, day, borodino.centre, chapterOf(borodino.date.start), 1).length).toBe(1);
  });

  it('leads every line to its moment: the scene\'s day or the nearest day of its own span', () => {
    for (const l of lines) expect(Number.isFinite(l.day)).toBe(true);
  });

  it('lets a capital\'s own voice speak instead of its ruler, and hears the grid across a chapter\'s seam', async () => {
    await ix.need('synchrony');
    const at = (iso: string): ReturnType<typeof sameTimeOf> => {
      const d = isoToJdn(iso), t = ix.tOfDay(d + 0.5);
      return sameTimeOf(ix, d + 0.5, null, ix.chapters.findIndex((c) => t >= c.timelineStart && t < c.timelineEnd), 3);
    };
    /* Dresden, May 1812: Metternich's record is Vienna's voice — the line of the Austrian emperor's realm does not stand beside it */
    const may = at('1812-05-20');
    expect(may.some((l) => l.key === 'n:metternich-dresden-may-1812')).toBe(true);
    expect(may.some((l) => l.key === 'p:francis-i' && l.text.startsWith('Австрийская империя'))).toBe(false);
    /* the plague of Constantinople is known to the months: it stands for every day of them, with its months */
    const nov = at('1812-11-05').find((l) => l.key === 'n:andreossy-plague-constantinople-1812');
    expect(nov?.when).toBeTruthy();
    expect(nov?.day).toBe(isoToJdn('1812-11-05'));
    /* a document of another day takes the film to that day (a record known to its month stands on the scene's own day) */
    const near = at('1812-05-20').find((l) => l.when && l.open.kind === 'doc' && ix.nodes.get(l.open.id)!.date.precision === 'day');
    if (near) expect(near.day).not.toBe(isoToJdn('1812-05-20'));
  });
});
