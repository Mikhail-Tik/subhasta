import { describe, expect, it } from 'vitest';
import { Euler, Vector3 } from 'three';
import { alignGlobe } from '../src/gagarin-1961/instruments';
import { D2R, EARTH_KM, dot, llToVec, vecToLl } from '../src/core/math';
import { orbit, period, sunlight } from '../src/gagarin-1961/orbit';
import { cover } from '../src/gagarin-1961/cloud-cover';

describe('Восток • 09:21 МСК', () => {
  it('starts at the preset position and arrives at the northern turn after separation', () => {
    const start = orbit(-152);
    expect(start.km).toBeCloseTo(181, 6);
    expect(start.lat).toBeCloseTo(63, 6);
    expect(start.lng).toBeCloseTo(97, 6);
    const p = orbit(0);
    expect(p.lat).toBeCloseTo(64.95, 3);
    expect(p.lng).toBeCloseTo(119.85, 2);
    expect(orbit(4).lng).toBeGreaterThan(p.lng);
    expect((EARTH_KM + p.km) * Math.cos(p.dip)).toBeCloseTo(EARTH_KM, 6);
    expect(period / 60).toBeCloseTo(89.44, 2);
    expect(orbit(period / 2 - 152).km).toBeCloseTo(327, 6);
  });
  it('keeps the navigation ball under the reticle at the same latitude and longitude as Earth', () => {
    const turn=new Euler();
    for(const seconds of [0,12,30,59.9]) {
      const {lat,lng}=orbit(seconds);
      alignGlobe(turn,seconds);
      const point=new Vector3(...llToVec(lat,lng)).applyEuler(turn);
      expect(point.distanceTo(new Vector3(0,0,1))).toBeLessThan(1e-10);
    }
  });
  it('lights the day side from the April subsolar meridian at 06:21 UTC', () => {
    const s = sunlight(0), p = orbit(0);
    expect(vecToLl(s).lat).toBeCloseTo(8.31, 2);
    expect(vecToLl(s).lng).toBeCloseTo(85.03, 2);
    expect(Math.asin(dot(s, llToVec(p.lat, p.lng))) / D2R).toBeCloseTo(28.35, 2);
  });
  it('keeps NOAA rows in north to south order and tenths of a percent', () => {
    expect(cover).toHaveLength(16);
    expect(cover.every(row => row.length === 47 && row.every(c => c >= 0 && c <= 1000))).toBe(true);
    expect(cover[12-7][66-42]).toBe(89); // 65.7125 N, 123.75 E
    expect(cover[17-7][69-42]).toBeGreaterThan(980);
  });
});
