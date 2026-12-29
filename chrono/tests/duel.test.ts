import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bump } from '../src/duel/motion';
import { MOON, MOON_UP, SUN, moonAt } from '../src/duel/sky';

const at = (n: string): string => new URL(`../src/duel/${n}`, import.meta.url).pathname;
interface Shape { kind: string; name: string; min: number[]; size: number[]; n: number; position: number; index?: number; count: number; wide?: number; strip?: number }
const place = JSON.parse(readFileSync(at('place.json'), 'utf8')) as { parts: Shape[]; eye: number[]; people: Record<string, { neck: number[]; eyes: number[] }>; ground: { nx: number; ny: number; x: number; y: number; z: number; lo: number; span: number } };
const bytes = readFileSync(at('place.bin')), buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer;

describe('the duel, ten minutes to five', () => {
  it('has the moon to the left of the glow, thin and a hand above the wood', () => {
    /* 27 January (8 February) 1837, 60.00° N 30.30° E: the sun set at azimuth 240° and is 1.6° down, the moon stands at 210°, 24.5° up */
    expect((SUN - MOON) * 180 / Math.PI).toBeCloseTo(33, 0);
    expect(MOON_UP * 180 / Math.PI).toBeCloseTo(24.5, 1);
    expect(moonAt.length()).toBeCloseTo(1, 5);
    expect(moonAt.z).toBeLessThan(0);
  });
  it('shows the coat, three men, the wood and the road, and no weapon', () => {
    const names = place.parts.map((p) => p.name);
    for (const n of ['greatcoat', 'second', 'pushkin', 'dantes', 'darchiac', 'road', 'pushkin-curls', 'pushkin-whiskers', 'pushkin-bear']) expect(names, n).toContain(n);
    expect(names.filter((n) => /pistol|gun|weapon|sabre|sword/.test(n))).toEqual([]);
    expect(names.filter((n) => n.startsWith('tree')).length).toBeGreaterThan(50);
  });
  it('keeps every shape whole and inside its file', () => {
    for (const p of place.parts) {
      if (p.strip) { expect(p.n % (p.strip * 2), p.name).toBe(0); expect(p.count, p.name).toBe(p.n / (p.strip * 2) * (p.strip - 1) * 6); continue; }
      expect(p.index! + p.count * p.wide!, p.name).toBeLessThanOrEqual(bytes.length);
      const ix = p.wide === 4 ? new Uint32Array(buffer, p.index!, p.count) : new Uint16Array(buffer, p.index!, p.count);
      let top = 0;
      for (const i of ix) if (i > top) top = i;
      expect(top, p.name).toBeLessThan(p.n);
    }
  });
  it('gives the men their own heights and stands them in the snow, not over it', () => {
    const { nx, ny, lo, span } = place.ground, x = new Float32Array(buffer, place.ground.x, nx), y = new Float32Array(buffer, place.ground.y, ny), z = new Uint16Array(buffer, place.ground.z, nx * ny);
    const near = (a: Float32Array, v: number): number => { let b = 0; for (let i = 1; i < a.length; i++) if (Math.abs(a[i]! - v) < Math.abs(a[b]! - v)) b = i; return b; };
    for (const who of ['pushkin', 'dantes', 'darchiac']) {
      const p = place.parts.find((q) => q.name === who)!, pos = new Uint16Array(buffer, p.position, p.n * 4);
      let foot = 1e9, fx = 0, fz = 0;
      for (let i = 0; i < p.n; i++) { const h = p.min[1]! + pos[i * 4 + 1]! / 65535 * p.size[1]!; if (h < foot) { foot = h; fx = p.min[0]! + pos[i * 4]! / 65535 * p.size[0]!; fz = p.min[2]! + pos[i * 4 + 2]! / 65535 * p.size[2]!; } }
      const ground = lo + z[near(y, -fz) * nx + near(x, fx)]! / 65535 * span;
      expect(foot, `${who}: ${foot.toFixed(3)} over ${ground.toFixed(3)}`).toBeLessThan(ground + .02);
      /* d'Archiac has stepped off the way and stands in whole snow to his shins */
      expect(foot, who).toBeGreaterThan(ground - (who === 'darchiac' ? .32 : .12));
    }
  });
  it('turns a head once in a while and always brings it back', () => {
    let most = 0;
    for (let t = 0; t < 60; t += .05) most = Math.max(most, bump(t, 13, 4.2, 2.6));
    expect(most).toBeGreaterThan(.99);
    expect(bump(4.2, 13, 4.2, 2.6)).toBe(0);
    expect(bump(9, 13, 4.2, 2.6)).toBe(0);
  });
  it('stays a light place to open', () => {
    let sum = 0;
    for (const n of ['place.bin', 'place.json', 'far.webp', 'needles.webp', ...['ground', 'greatcoat', 'pushkin', 'dantes', 'darchiac', 'second'].map((w) => `light-${w}.webp`)]) { expect(existsSync(at(n)), n).toBe(true); sum += readFileSync(at(n)).length; }
    expect(sum / 1048576).toBeLessThan(30);
  });
});
