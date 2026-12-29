/* tests/relief.test.ts — the globe's close relief (globe/earth.ts, tools/globe_fine.py): the level a screen pixel needs, the tile
   under a point, and the list of tiles against the files and the places of the film. */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CARTRIDGES } from '../src/data/eras';
import { loadEra } from '../src/core/load';
import { kmPerPx, levelFor, tileAt } from '../src/globe/earth';

const relief = join(__dirname, '..', '..', 'docs', 'img', 'relief', 'globe') + '/';
const manifest = JSON.parse(readFileSync(relief + 'fine.json', 'utf8')) as { tiles: Record<string, string[]> };
const has = (k: number, lat: number, lng: number): boolean => { const { c, r } = tileAt(k, lat, lng); return manifest.tiles[String(k)]?.includes(`${c}_${r}`) ?? false; };

describe('the level a pixel of the screen needs', () => {
  it('halves the ground a pixel covers at every level, from ≈ 2.4 km to ≈ 150 m', () => {
    expect(kmPerPx(2)).toBeCloseTo(2.446, 2);
    expect(kmPerPx(6)).toBeCloseTo(0.153, 2);
    for (let k = 2; k < 6; k++) expect(kmPerPx(k + 1) / kmPerPx(k)).toBeCloseTo(0.5, 9);
  });
  it('is the finest not finer than the screen, never past 7 (a few towns only), never below 1', () => {
    expect(levelFor(20)).toBe(1);
    expect(levelFor(2)).toBe(2);
    expect(levelFor(0.5)).toBe(4);
    expect(levelFor(0.11)).toBe(6);
    expect(levelFor(0.06)).toBe(7);
    expect(levelFor(0.001)).toBe(7);
  });
  it('finds the tile under a point, at the edges of the earth too', () => {
    expect(tileAt(2, 90, -180)).toEqual({ c: 0, r: 0 });
    expect(tileAt(2, -90, 180)).toEqual({ c: 31, r: 15 });
    expect(tileAt(6, 55.52, 35.82)).toEqual({ c: Math.floor((35.82 + 180) / (45 / 64)), r: Math.floor((90 - 55.52) / (45 / 64)) });
  });
});

describe('the tiles of the close relief', () => {
  it('are all on disk', () => {
    for (const [k, list] of Object.entries(manifest.tiles)) for (const cr of list) expect(existsSync(`${relief}fine/${k}/${cr}.jpg`), `${k}/${cr}`).toBe(true);
  });
  it('reach 150 m a pixel at every place the film comes down to, and 1.2 km all round Europe', () => {
    const ix = loadEra(CARTRIDGES['war-1812']);
    const missing: string[] = [];
    for (const b of ix.beats) {
      const p = b.where.coord;
      for (const k of [2, 3, 4, 5, 6]) if (!has(k, p.lat, p.lng)) missing.push(`${b.where.name} (${p.lat}, ${p.lng}) level ${k}`);
    }
    for (const f of ix.fields.values()) if (!has(6, f.centre.lat, f.centre.lng)) missing.push(`${f.id} level 6`);
    expect(missing).toEqual([]);
  });
});
