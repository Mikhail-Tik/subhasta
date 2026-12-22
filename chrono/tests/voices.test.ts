/* Voices of the world in the chapters of 1812 (BOARD N-3): «В это же время» hears, beside Russia, what was said elsewhere on the same
   days — Goethe on Beethoven a week before Borodino, Wellington in Madrid on the first day of Smolensk, before Burgos on the last day of
   the Moscow fire and on the day of Tarutino. Each excerpt was read on the edition's page image (V) and keeps its original beside the
   translation; each is heard in a scene of its own chapter. */
import { describe, expect, it } from 'vitest';
import { isoToJdn } from '../src/core/calendar';
import { loadEra } from '../src/core/load';
import { sameTimeOf } from '../src/core/sametime';
import { checkEra } from '../src/core/validate';
import { era1812 } from '../src/data/eras/1812';

const ix = loadEra(era1812);
const HOME = new Set(['army', 'petersburg', 'moscow', 'province']);
const CORE = ['neman', 'smolensk', 'borodino', 'moscow', 'tarutino', 'maloyaroslavets', 'berezina'];
const NEW = ['goethe-beethoven-1812', 'wellington-madrid-16-aug-1812', 'wellington-burgos-20-sept-1812', 'wellington-burgos-18-oct-1812'];

describe('voices of the world in 1812', () => {
  it('pass the check', () => { expect(checkEra(era1812).errors).toEqual([]); });

  it('give every chapter of 1812 at least one voice from outside Russia', () => {
    for (const c of CORE) {
      const abroad = [...ix.nodes.values()].filter((n) => n.chapterId === c && !HOME.has(n.regionId));
      expect(abroad.length, c).toBeGreaterThan(0);
    }
  });

  it('are read on the page: V, an original with its translation, a dated letter or order of the chapter\'s days', () => {
    for (const id of NEW) {
      const n = ix.nodes.get(id)!;
      expect(n, id).toBeDefined();
      expect(n.provenance.certainty).toBe('V');
      expect(n.provenance.citationDetail).toMatch(/\d/);
      expect(n.excerpt?.lang).not.toBe('ru');
      expect(n.excerpt?.translation?.text.length).toBeGreaterThan(20);
      expect(n.excerpt?.translation?.translator).toBe('перевод редакции');
      expect(n.date.precision).toBe('day');
      expect(HOME.has(n.regionId)).toBe(false);
      const c = ix.chapters.find((x) => x.id === n.chapterId)!;
      const days = c.narrativeBeats.map((b) => isoToJdn((b.date ?? c.date).start));
      expect(isoToJdn(n.date.start)).toBeGreaterThanOrEqual(Math.min(...days) - 21);
      expect(isoToJdn(n.date.start)).toBeLessThanOrEqual(Math.max(...days) + 21);
    }
  });

  it('are heard in «В это же время» in a scene of their own chapter', () => {
    for (const id of NEW) {
      const n = ix.nodes.get(id)!, ci = ix.chapters.findIndex((c) => c.id === n.chapterId);
      const heard = ix.beats.filter((b) => b.chapterIndex === ci).some((b) => sameTimeOf(ix, Math.floor(b.day), { lat: b.where.coord.lat, lng: b.where.coord.lng }, ci).some((l) => l.key === `n:${id}`));
      expect(heard, id).toBe(true);
    }
  });
});
