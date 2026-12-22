/* The core of 1812 is not thinner than its frame (BOARD N-1, part of C-16): the chapter «Бородино» has at least as many scenes as
   «Канун», from Kutuzov's arrival to the night retreat, every caption resting on a source marked V or S, the calendar running forward. */
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { checkEra } from '../src/core/validate';
import { indexEra } from '../src/core/era';

const verdict = checkEra(era1812);
const ix = indexEra(verdict.pkg!);
const chapter = (id: string) => ix.chapters.find((c) => c.id === id)!;

describe('the core of 1812 in the film', () => {
  it('gives Borodino as many scenes as the eve of the war, at least ten', () => {
    const borodino = chapter('borodino').narrativeBeats, eve = chapter('eve').narrativeBeats;
    expect(borodino.length).toBeGreaterThanOrEqual(10);
    expect(borodino.length).toBeGreaterThanOrEqual(eve.length);
  });
  it('rests every scene of Borodino on a checked source (V or S), and none on U', () => {
    for (const b of chapter('borodino').narrativeBeats) {
      expect(b.provenance.length).toBeGreaterThan(0);
      expect(b.provenance.every((p) => p.certainty === 'V' || p.certainty === 'S')).toBe(true);
    }
  });
  it('runs from Kutuzov at the army to the retreat through Mozhaisk, the day of battle hour by hour', () => {
    const beats = chapter('borodino').narrativeBeats;
    const whats = beats.map((b) => b.what);
    for (const w of ['Кутузов — главнокомандующий', 'Шевардинский бой', 'Бой у Утицы', 'Атаки на Багратионовы флеши', 'Рейд Уварова и Платова',
      'Падение Курганной батареи', 'Ночной отход русской армии', 'Арьергардное дело у Можайска']) expect(whats).toContain(w);
    const day = beats.filter((b) => b.date?.start === '1812-09-07').map((b) => b.date!.time!);
    expect(day.length).toBeGreaterThanOrEqual(6);
    expect([...day].sort()).toEqual(day);
  });
  it('gives every chapter of 1812 at least five scenes, each on a checked source (BOARD N-4, second part of C-16)', () => {
    for (const id of ['neman', 'smolensk', 'borodino', 'moscow', 'tarutino', 'maloyaroslavets', 'berezina']) {
      const beats = chapter(id).narrativeBeats;
      expect(beats.length, id).toBeGreaterThanOrEqual(5);
      for (const b of beats) expect(b.provenance.every((p) => p.certainty === 'V' || p.certainty === 'S'), `${id}: ${b.what}`).toBe(true);
    }
  });
  it('quotes on the screen only nodes of the grid that carry an excerpt short enough for a caption', () => {
    const nodes = new Map(verdict.pkg!.synchrony.map((n) => [n.id, n]));
    for (const b of ix.chapters.flatMap((c) => c.narrativeBeats).filter((x) => x.pullQuoteNodeId)) {
      const n = nodes.get(b.pullQuoteNodeId!)!;
      expect(n.excerpt).toBeTruthy();
      expect((n.excerpt!.translation?.text ?? n.excerpt!.text).length).toBeLessThanOrEqual(170);
    }
  });
  it('N-10: every scene of 1812 flies to a place labelled on the globe within 15 km, from its chapter or an earlier one', () => {
    const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }): number => {
      const r = Math.PI / 180, p1 = a.lat * r, p2 = b.lat * r, dl = (b.lng - a.lng) * r;
      return 6371 * Math.acos(Math.min(1, Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl)));
    };
    const core = ['neman', 'smolensk', 'borodino', 'moscow', 'tarutino', 'maloyaroslavets', 'berezina'];
    for (const id of core) {
      const at = ix.chapters.findIndex((c) => c.id === id);
      const labels = ix.chapters.slice(0, at + 1).flatMap((c) => c.places ?? []);
      for (const b of ix.chapters[at]!.narrativeBeats) {
        if (!b.where) continue;
        const where = b.where;
        const near = Math.min(...labels.map((p) => km(where.coord, p.coord)));
        expect(near, `${id}: ${b.what} (${where.name})`).toBeLessThanOrEqual(15);
      }
    }
  });
});
