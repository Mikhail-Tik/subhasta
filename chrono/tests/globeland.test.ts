/* BOARD L-27: the plains of the globe close by show their true valleys and rises (globe/shaders.ts BAKE_FRAG). */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* the source: the build's own copy has its GLSL minified */
const BAKE_FRAG = /export const BAKE_FRAG = \/\* glsl \*\/ `([\s\S]*?)`;/.exec(readFileSync('src/globe/shaders.ts', 'utf8'))![1]!;
const MARGIN = Number(/const MARGIN = (\d+);/.exec(readFileSync('src/globe/earth.ts', 'utf8'))![1]);
const block = /float relief = 0\.0;\s+if \(shadeStep\.x < 1\. \/ (\d+)\.\) \{([\s\S]*?)\n  \}/.exec(BAKE_FRAG)!;

describe('the relief of the plains', () => {
  it('is read on the close levels alone: the whole earth and level 1 keep their look', () => {
    const limit = 1 / Number(block[1]);
    expect(1 / 4096).toBeGreaterThan(limit);                                  // levels 0–1
    for (const k of [2, 3, 4, 5, 6]) expect(1 / (8 * 2 ** k * 512)).toBeLessThan(limit);
  });
  it('looks round no further than a tile’s margin, so two tiles agree on their seam', () => {
    const [near, far] = /\(k < 6 \? ([\d.]+) : ([\d.]+)\)/.exec(block[2]!)!.slice(1).map(Number) as [number, number];
    expect(near).toBeLessThan(far); expect(far + 1).toBeLessThanOrEqual(MARGIN);
  });
  it('is cheap: a tile is baked within a frame, so nothing is read twice', () => {
    /* the map's 25 neighbours once, four beside the pixel and itself; the shade nine times, four and twelve more for the plains */
    const reads = (name: string): number => [...BAKE_FRAG.matchAll(new RegExp(`texture2D\\(${name},`, 'g'))].length;
    expect(reads('map')).toBe(3); expect(reads('shade')).toBe(3);
    expect(block[2]).not.toMatch(/int i = /);
  });
  it('draws nothing of its own: no noise in the bake, and mountains, strong enough, are left alone', () => {
    expect(BAKE_FRAG).not.toMatch(/noise|hash|fract\(/i);
    expect(block[2]).toMatch(/smoothstep\(\.075, \.02, dev\)/);
  });
});
