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
    const steps = [...block[2]!.matchAll(/shadeStep \* ([\d.]+)/g)].map((m) => Number(m[1]));
    expect(steps.length).toBe(2);
    for (const s of steps) expect(2 * s + 1).toBeLessThanOrEqual(MARGIN);
  });
  it('draws nothing of its own: no noise in the bake, and mountains, strong enough, are left alone', () => {
    expect(BAKE_FRAG).not.toMatch(/noise|hash|sin\(/i);
    expect(block[2]).toMatch(/smoothstep\(\.075, \.02, dev\)/);
  });
});
