/* BOARD L-32: the far country of the 1812 scenes (field3d/room/country.ts) — fields, folds and woods in place of a plane, and nothing
   of them before the town, the camps and the fires that a scene shows by its sources. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fili1812 } from '../src/data/eras/timemachine/fili-1812';
import { maloyaroslavets1812 } from '../src/data/eras/timemachine/maloyaroslavets-1812';
import { petrovsky1812 } from '../src/data/eras/timemachine/petrovsky-1812';
import { poklonnaya1812 } from '../src/data/eras/timemachine/poklonnaya-1812';
import { tarutino1812 } from '../src/data/eras/timemachine/tarutino-1812';
import { buildCountry, Lie, takeLand } from '../src/field3d/room/country';

const SCENES = [poklonnaya1812, petrovsky1812, tarutino1812, maloyaroslavets1812];
const autumn = { autumn: 0.5, bare: false, snow: false };

describe.each(SCENES.map((s) => [s.id, s] as const))('the far country of %s', (_, scene) => {
  const { features, lands } = takeLand(scene.fabric.features), land = lands[0]!, lie = new Lie(land), g = buildCountry(land, autumn), p = g.getAttribute('position');
  it('is taken out of the scene whole, and everything else is left', () => {
    expect(lands.length).toBe(1);
    const left = features!.flatMap((f) => (f.kind === 'skyline' ? f.items : [])), all = scene.fabric.features!.flatMap((f) => (f.kind === 'skyline' ? f.items : []));
    expect(left.some((it) => it.type === 'ground' || it.type === 'hills')).toBe(false);
    expect(left.length + land.grounds.length + land.hills.length).toBe(all.length);
  });
  it('hides nothing the scene shows: what stands nearer ends under its foot', () => {
    let over = 0, near = 0;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), d = r <= land.near ? r : land.near + (r - land.near) / land.reach;
      const b = ((Math.atan2(x, -z) * 180) / Math.PI + 360) % 360;
      /* what is shown at this bearing: the nearest of it, and the lowest foot (inside a town its houses stand before its churches) */
      let foot = 9, first = Infinity;
      for (const it of land.shown) {
        const d0 = Array.isArray(it.distance) ? it.distance[0] : it.distance, [b0, b1] = Array.isArray(it.bearing) ? it.bearing : [it.bearing - 0.4, it.bearing + 0.4];
        if (((b - b0 + 720) % 360) <= ((b1 - b0 + 720) % 360)) { foot = Math.min(foot, lie.look(d0, it.base ?? 0)); first = Math.min(first, d0); }
      }
      if (d > first * 0.97 || first === Infinity) continue;
      near++;
      if ((y - 1.7) / r > foot) over++;
    }
    expect(near).toBeGreaterThan(500);
    expect(over).toBe(0);
  });
  it('is not a plane: the ground folds, the sky meets it in a line that is not ruled', () => {
    const top = new Map<number, number>();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = Math.floor((((Math.atan2(x, -z) * 180) / Math.PI + 360) % 360) / 2), a = (p.getY(i) - 1.7) / Math.hypot(x, z); top.set(k, Math.max(top.get(k) ?? -9, a)); }
    const line = [...top.values()], mean = line.reduce((s, a) => s + a, 0) / line.length;
    expect(line.length).toBe(180);
    expect(Math.sqrt(line.reduce((s, a) => s + (a - mean) ** 2, 0) / line.length)).toBeGreaterThan(0.0008);
  });
  it('has crowns drawn by their own shader: a middle and a rim in every triangle, one tree to a triangle, the fields and the trunks without (L-70)', () => {
    const w = g.getAttribute('crown'), winter = buildCountry(land, { autumn: 0, bare: true, snow: true }).getAttribute('crown'); let trees = 0, kinds = new Set<number>();
    expect(w.count).toBe(p.count);
    for (let i = 0; i < w.count; i += 3) {
      const k = w.getW(i); if (k < 0.1) { expect(w.getW(i + 1) + w.getW(i + 2)).toBe(0); continue; }
      trees++; if (trees % 50 === 0) { expect([w.getZ(i), w.getZ(i + 1), w.getZ(i + 2)]).toEqual([1, 0, 0]); expect(w.getW(i + 2)).toBe(k); }
      kinds.add(Math.floor((k - 0.19) / 0.3));
    }
    expect(trees).toBeGreaterThan(3000); expect([...kinds].sort()).toEqual([0, 2]);
    kinds = new Set(); for (let i = 0; i < winter.count; i++) if (winter.getW(i) > 0.1) kinds.add(Math.floor((winter.getW(i) - 0.19) / 0.3));
    expect([...kinds].sort()).toEqual([1, 2]);
  });
  it('is the same at every visit, and light', () => {
    const q = buildCountry(land, autumn).getAttribute('position');
    expect(q.count).toBe(p.count);
    for (let i = 0; i < p.count; i += 997) expect(q.getY(i)).toBe(p.getY(i));
    expect(p.count / 3).toBeLessThan(90000);
  });
});

describe('the far country', () => {
  it('leaves a scene without a far ground as it was', () => {
    const { features, lands } = takeLand(fili1812.fabric.features);
    expect(lands).toEqual([]); expect(features).toBe(fili1812.fabric.features);
  });
  it('takes the season of the scene: green in June, yellow in October', () => {
    const land = takeLand(tarutino1812.fabric.features).lands[0]!, red = (s: { autumn: number; bare: boolean; snow: boolean }) => { const c = buildCountry(land, s).getAttribute('color'); let v = 0; for (let i = 0; i < c.count; i++) v += c.getX(i) / (c.getY(i) + 1e-6); return v / c.count; };
    expect(red({ autumn: 1, bare: false, snow: false })).toBeGreaterThan(red({ autumn: 0, bare: false, snow: false }) + 0.05);
  });
});

describe('the haze of the skyline', () => {
  it('is mixed in as the screen shows it, as the scene’s fog is: the distance pales, it does not darken', () => {
    const fabric = readFileSync('src/field3d/room/fabric.ts', 'utf8');
    expect(fabric).toContain('vec3 air = linearToOutputTexel(vec4(uHaze, 1.0)).rgb;');
    expect(fabric).not.toContain('mix(gl_FragColor.rgb, uHaze, vHaze)');
  });
});
