import { describe, expect, it } from 'vitest';
import { PAINTED, TILE, drawn, fbm, paintSurface, worley } from '../src/field3d/room/textures';
import { ratio } from './pace';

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
  it('the walls have no dotted cracks and no torn vine (L-13)', () => {
    /* a crack thinner than a pixel flips the normal from one pixel to the next (it was 244 of 255): a hairline here is wide enough to hold */
    const n = 512, p = paintSurface('plaster', n)!; let jump = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4, r = (y * n + ((x + 1) % n)) * 4, d = (((y + 1) % n) * n + x) * 4;
      jump = Math.max(jump, Math.abs(p.normal[i]! - p.normal[r]!), Math.abs(p.normal[i + 1]! - p.normal[d + 1]!));
    }
    expect(jump).toBeLessThan(130);
    /* the damask is one trellis: half a repeat across and half a repeat up stands the same figure (read from the gloss) */
    const w = paintSurface('wallpaper', 128)!; let off = 0;
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) off = Math.max(off, Math.abs(w.albedo[(y * 128 + x) * 4 + 3]! - w.albedo[(((y + 64) % 128) * 128 + ((x + 64) % 128)) * 4 + 3]!));
    expect(off).toBeLessThanOrEqual(1);
  });
  it('the ground, the stone and the metal are no sheet of dots (L-14)', () => {
    for (const [u, v] of [[0, 0.3], [0.5, 0], [0.21, 0.77]] as const) {
      expect(drawn(u, v, 3, 22, 3, 5)).toBeCloseTo(drawn(u + 1, v, 3, 22, 3, 5), 9);
      expect(drawn(u, v, 3, 22, 3, 5)).toBeCloseTo(drawn(u, v + 1, 3, 22, 3, 5), 9);
    }
    /* the share of a tile whose surface leans by more than 20 degrees: dimples, pimples and shards all over it (iron had 0.51, earth 0.043) */
    const n = 512, tile = (kind: 'earth' | 'iron' | 'bronze' | 'cobble' | 'travertine') => paintSurface(kind, n)!;
    const steep = (kind: 'earth' | 'iron' | 'bronze' | 'cobble') => {
      const s = tile(kind); let many = 0, all = 0;
      for (let i = 0; i < n * n; i += 7, all++) if (Math.hypot(s.normal[i * 4]! / 127.5 - 1, s.normal[i * 4 + 1]! / 127.5 - 1) > 0.35) many++;
      return many / all;
    };
    expect(steep('earth')).toBeLessThan(0.02);
    expect(steep('iron')).toBeLessThan(0.02);
    expect(steep('bronze')).toBeLessThan(0.02);
    expect(steep('cobble')).toBeLessThan(0.53);
    /* travertine lies in beds: eight pixels along the bed change its colour far less than eight across it */
    const t = tile('travertine'), at = (x: number, y: number) => t.albedo[((y % n) * n + (x % n)) * 4]!;
    let along = 0, across = 0;
    for (let y = 0; y < n; y += 5) for (let x = 0; x < n; x += 5) { along += Math.abs(at(x, y) - at(x + 8, y)); across += Math.abs(at(x, y) - at(x, y + 8)); }
    expect(across / along).toBeGreaterThan(1.4);
  });
  it('paints a 1024 tile quickly (the worker paints them one by one after the first frame)', () => {
    /* about 5 reference works here (tests/pace.ts); 15 holds on a loaded machine and fails a code four times slower */
    const u = ratio(() => paintSurface('tuff', 1024));
    expect(u).toBeLessThan(15);
  });
});
