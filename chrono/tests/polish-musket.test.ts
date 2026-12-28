import { expect, it } from 'vitest';
import { Builder, musket, P, WORN } from '../src/field3d/geometry';

// Cross sections on both sides of the junction. Checking heights alone missed the depth gap.
it.each(['far', 'near', 'hero'] as const)('L-84 · stock, barrel and bayonet meet in the %s mesh', (detail) => {
  const b = new Builder();
  musket(b, detail);
  const section = (y: number, part: number, blade = false) => {
    const zs: number[] = [];
    for (let i = 0; i < b.idx.length; i += 3) for (let j = 0; j < 3; j++) {
      const a = b.idx[i + j]!, c = b.idx[i + (j + 1) % 3]!;
      if (b.part[a] !== part || (b.worn[a] === WORN.bayonet) !== blade) continue;
      const h = b.pos[a * 3 + 1]!, k = b.pos[c * 3 + 1]!;
      if (h < y && y < k) zs.push(b.pos[a * 3 + 2]! + (b.pos[c * 3 + 2]! - b.pos[a * 3 + 2]!) * (y - h) / (k - h));
    }
    expect(zs.length).toBeGreaterThan(1);
    return [Math.min(...zs), Math.max(...zs)] as const;
  };
  const overlap = (a: readonly number[], c: readonly number[]) =>
    expect(Math.min(a[1]!, c[1]!) - Math.max(a[0]!, c[0]!)).toBeGreaterThan(0);
  overlap(section(1.267, P.wood), section(1.267, P.steel));
  overlap(section(1.46, P.steel), section(1.46, P.steel, true));
  section(1.9, P.steel, true);
});
