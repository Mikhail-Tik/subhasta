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
      if (l.open.kind === 'doc') expect(ix.nodes.get(l.open.id)?.headline).toBe(l.text);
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

  it('asks for at most as many lines as it is given room for', () => {
    expect(sameTimeOf(ix, day, borodino.centre, chapterOf(borodino.date.start), 1).length).toBe(1);
  });
});
