import { describe, expect, it } from 'vitest';
import { fili1812 } from '../src/data/eras/timemachine/fili-1812';
import { tarutino1812 } from '../src/data/eras/timemachine/tarutino-1812';
import { maloyaroslavets1812 } from '../src/data/eras/timemachine/maloyaroslavets-1812';
import { campaignCoats } from '../src/data/eras/timemachine/soldiers-1812';

describe('B-72 · soldiers on foot at the three doors', () => {
  for (const [place, scene, dress, count] of [
    ['Fili', fili1812, 'grenadier-1812', 7],
    ['Tarutino', tarutino1812, 'grenadier-1812', 19],
    ['Tarutino', tarutino1812, 'militia-1812', 19],
    ['Maloyaroslavets', maloyaroslavets1812, 'grenadier-1812', 12],
  ] as const) {
    const men = scene.people!.filter(f => f.dress === dress);
    it(`${place} · ${dress} includes short adults, retains the full party`, () => {
      expect(men).toHaveLength(count);
      const heights = men.map(f => f.height!);
      const mean = heights.reduce((sum, h) => sum + h, 0) / heights.length;
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(1.58); // childOf must remain zero
      expect(Math.min(...heights)).toBeLessThan(1.6);
      expect(mean).toBeGreaterThanOrEqual(dress === 'militia-1812' ? 1.65 : 1.68);
      expect(mean).toBeLessThanOrEqual(1.70);
    });
  }
  it('neighbours are distinct, and keep their own coat when the list changes', () => {
    for (const [scene, prefix, n] of [[fili1812, 'pair-', 2], [tarutino1812, 'sentry-', 2],
      [tarutino1812, 'singer-', 3], [maloyaroslavets1812, 'column-', 8]] as const) {
      const row = scene.people!.filter(f => f.id.startsWith(prefix));
      expect(row).toHaveLength(n);
      for (const [i, f] of row.entries()) if (i) {
        const prev = row[i - 1]!;
        expect(Math.abs(f.height! - prev.height!)).toBeGreaterThan(0.045);
        expect(f.palette![0]).not.toEqual(prev.palette![0]);
      }
      const reverse = row.map(f => ({ ...f, palette: undefined })).reverse();
      expect(campaignCoats(reverse).reverse()).toEqual(row);
    }
  });
  it('keeps the bench heights and hand loads', () => {
    const camp = tarutino1812.people!;
    expect(camp.filter(f => f.holds === 'buckets' || f.holds === 'firewood')
      .map(f => [f.id, f.height])).toEqual([['wood', 1.72], ['water', 1.70]]);
    const sit = (scene: typeof fili1812, prefix: string) => scene.people!
      .filter(f => f.id.startsWith(prefix) && f.pose === 'sit').map(f => Math.round(f.height! * 100));
    expect(sit(fili1812, 'camp-')).toEqual([171, 175]);
    expect(sit(tarutino1812, 'militia-')).toEqual([168, 174, 170]);
    expect(sit(maloyaroslavets1812, 'bivouac-')).toEqual([166, 169, 172]);
  });
});
