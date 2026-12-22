import { describe, expect, it } from 'vitest';
import { battleClock, unitsAt } from '../src/core/battle';
import { isoToJdn } from '../src/core/calendar';
import { moonEcliptic, nightSky, sunLongitude } from '../src/core/moon';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { localSun, dayOfYear } from '../src/field3d/common';
import { campFires } from '../src/field3d/night';
import { starTable } from '../src/field3d/shared/stars';

/* L-11: the night of the field by calculation */
const deg = Math.PI / 180;
const star = (ra: number, de: number): [number, number, number] => [Math.cos(de * deg) * Math.cos(ra * deg), Math.cos(de * deg) * Math.sin(ra * deg), Math.sin(de * deg)];
const turn = (m: number[], v: number[]): number[] => [0, 1, 2].map((r) => m[r * 3]! * v[0]! + m[r * 3 + 1]! * v[1]! + m[r * 3 + 2]! * v[2]!);

describe('the moon and the stars by the date', () => {
  it('the moon stands where the theory’s own example puts it (Meeus, 12 April 1992, 0h: 133.16°, −3.23°)', () => {
    const m = moonEcliptic(2448724.5);
    expect(Math.abs(m.lon - 133.16)).toBeLessThan(0.3); expect(Math.abs(m.lat + 3.23)).toBeLessThan(0.3);
  });
  it('is dark at an eclipse of the sun and full at an eclipse of the moon', () => {
    /* 11 August 1999, 11:03 UT, a total eclipse of the sun; 21 January 2000, 04:44 UT, a total eclipse of the moon */
    const far = (jd: number): number => { const d = moonEcliptic(jd).lon - sunLongitude(jd); return ((d % 360) + 360) % 360; };
    expect(Math.min(far(2451401.96), 360 - far(2451401.96))).toBeLessThan(0.6);
    expect(Math.abs(far(2451564.697) - 180)).toBeLessThan(0.6);
  });
  it('gives the pole its height and carries the sky round with the hour', () => {
    const a = nightSky(isoToJdn('1812-09-07'), 0, 55.52, 35.82), b = nightSky(isoToJdn('1812-09-07'), 6, 55.52, 35.82), polar = star(37.95, 89.26);
    for (const s of [a, b]) { const v = turn(s.stars, polar); expect(Math.asin(v[1]!) / deg).toBeGreaterThan(53); expect(Math.asin(v[1]!) / deg).toBeLessThan(58); expect(v[2]!).toBeLessThan(0); }
    /* six hours turn the sky by a quarter: what culminated stands in the west */
    const c = nightSky(isoToJdn('1812-09-07'), 18, 55.52, 35.82), vega = star(279.23, 38.78);
    expect(turn(b.stars, vega)[1]!).toBeLessThan(turn(c.stars, vega)[1]!);
  });
  it('agrees with the scenes’ own sun: at the new moon the two stand together', () => {
    const s = nightSky(isoToJdn('1812-09-05'), 22, 55.52, 35.82), sun = localSun(55.52, 35.82, dayOfYear('1812-09-05'), 22);
    expect(s.lit).toBeLessThan(0.01); expect(s.moon[0] * sun.x + s.moon[1] * sun.y + s.moon[2] * sun.z).toBeGreaterThan(Math.cos(8 * deg));
  });
  it('the night before Borodino had no moon; over Tarutino it was near the full', () => {
    const b = nightSky(isoToJdn('1812-09-07'), 2, 55.52, 35.82);
    expect(b.moon[1]).toBeLessThan(0); expect(b.lit).toBeLessThan(0.04);
    expect(nightSky(isoToJdn('1812-10-17'), 22, 55.2, 36.8).lit).toBeGreaterThan(0.85);
  });
});

const ix = loadEra(era1812), b = ix.battles.get('borodino')!;
const k = 6371008.8 * deg, land = {
  toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * deg), z: (b.centre.lat - lat) * k }),
  heightAt: () => 0, bounds: [-9000, -9000, 9000, 9000] as [number, number, number, number],
};
describe('the camp fires of Borodino', () => {
  const fires = campFires(b, land, new Map(b.units.map((u) => [u.id, 5000])));
  it('burn behind both armies’ lines, by night only, the night before the battle and the night after', () => {
    for (const night of [0, 1]) {
      const of = fires.filter((f) => f.night === night);
      expect(of.length).toBeGreaterThan(300); expect(of.length).toBeLessThanOrEqual(3000);
      for (const f of of) {
        for (const s of [f.from, f.to]) { const h = (((s / 3600) % 24) + 24) % 24; expect(h < 6.5 || h > 18).toBe(true); }
        expect(f.to - f.from).toBeGreaterThan(7 * 3600); expect(f.to - f.from).toBeLessThan(13 * 3600);
      }
    }
  });
  it('are never lit under the enemy’s eyes', () => {
    const at = 120, there = unitsAt(b, at).filter((x) => !x.moving).map((x) => ({ side: x.u.side, attacking: x.state === 'attacking', ...land.toLocal(x.lat, x.lng) }));
    const near = (x: number, z: number, side: string): number => Math.min(...there.filter((o) => o.side === side).map((o) => Math.hypot(o.x - x, o.z - z)));
    const sides = [...new Set(there.map((o) => o.side))];
    /* no fire between two lines that stand a musket shot apart */
    const wrong = fires.filter((f) => f.night === 0 && sides.every((s) => near(f.x, f.z, s) < 250));
    expect(wrong.length).toBe(0);
  });
  it('are the same however often they are laid', () => {
    const again = campFires(b, land, new Map(b.units.map((u) => [u.id, 5000])));
    expect(again).toEqual(fires); expect(battleClock(b)('02:00')).toBe(120);
  });
});

describe('the table of the stars', () => {
  it('holds the brightest where they are and in their colours', () => {
    const t = starTable(), at = (ra: number, de: number): number => { const v = star(ra, de); let best = 0, far = -2; for (let i = 0; i < t.mag.length; i++) { const d = t.dir[i * 3]! * v[0] + t.dir[i * 3 + 1]! * v[1] + t.dir[i * 3 + 2]! * v[2]; if (d > far) { far = d; best = i; } } expect(far).toBeGreaterThan(Math.cos(0.1 * deg)); return best; };
    const sirius = at(101.29, -16.72), betelgeuse = at(88.79, 7.41);
    expect(t.mag[sirius]!).toBeCloseTo(-1.46, 1); expect(t.colour[betelgeuse * 3 + 2]!).toBeLessThan(t.colour[sirius * 3 + 2]!);
  });
});
