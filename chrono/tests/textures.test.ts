import { describe, expect, it } from 'vitest';
import { PAINTED, TILE, fbm, paintSurface, worley } from '../src/field3d/room/textures';
import { timed, units } from './pace';

describe('the painted surfaces of a 1:1 scene', () => {
  it('repeat without a seam: the noise at u = 0 and u = 1 is the same', () => {
    for (const [u, v] of [[0, 0.3], [0.5, 0], [0, 0]] as const) {
      expect(fbm(u, v, 4, 5, 1)).toBeCloseTo(fbm(u + 1, v, 4, 5, 1), 9);
      expect(fbm(u, v, 4, 5, 1)).toBeCloseTo(fbm(u, v + 1, 4, 5, 1), 9);
      expect(worley(u, v, 6, 2)[0]).toBeCloseTo(worley(u + 1, v, 6, 2)[0], 9);
    }
  });
  it('paints every material the same on every run, with roughness in the alpha and a unit normal', () => {
    for (const kind of PAINTED) {
      const a = paintSurface(kind, 32)!, b = paintSurface(kind, 32)!;
      expect(a.albedo).toEqual(b.albedo);
      expect(TILE[kind]).toBeGreaterThan(0);
      let rough = 0, zs = 0;
      for (let i = 0; i < 32 * 32; i++) { rough += a.albedo[i * 4 + 3]!; zs += a.normal[i * 4 + 2]!; }
      expect(rough / 1024).toBeGreaterThan(40);       // nothing is a mirror unless it is metal or marble
      expect(zs / 1024).toBeGreaterThan(200);         // the normals point out of the surface
    }
    expect(paintSurface('glass', 32)).toBeNull();
  });
  it('paints a 1024 tile quickly (the worker paints them one by one after the first frame)', () => {
    /* about 5 reference works here (tests/pace.ts); 12 holds on a loaded machine and fails a code four times slower */
    const u = units(timed(() => paintSurface('tuff', 1024), 2));
    expect(u).toBeLessThan(12);
  });
});
