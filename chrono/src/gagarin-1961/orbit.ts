import { D2R, EARTH_KM, R2D, llToVec } from '../core/math';

// See briefs/gagarin-1961/istochniki.md, И 728, Ф 110, П 440. This solution
// is local to the first minutes in free flight. The globe's preset is rounded.
const a = EARTH_KM + (327 + 181) / 2;
const e = (327 - 181) / (2 * a);
const n = Math.sqrt(398600.435507 / a ** 3);
const i = (64 + 57 / 60) * D2R;
const u0 = Math.asin(Math.sin(63 * D2R) / Math.sin(i));
const azimuth = (u: number) => Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u));
export const period = 2 * Math.PI / n;

export function orbit(seconds: number) {
  const mean = n * (152 + seconds); // 09:18:28 to 09:21:00 Moscow
  let E = mean;
  for (let k = 0; k < 4; k++) E = mean + e * Math.sin(E);
  const u = u0 + Math.atan2(Math.sqrt(1 - e * e) * Math.sin(E), Math.cos(E) - e);
  const lng = 97 + R2D * (azimuth(u) - azimuth(u0)) - (152 + seconds) * 360 / 86164.09;
  const lat = R2D * Math.asin(Math.sin(i) * Math.sin(u));
  const km = a * (1 - e * Math.cos(E)) - EARTH_KM;
  return { lat, lng, km, dip: Math.acos(EARTH_KM / (EARTH_KM + km)) };
}

// NOAA GML, General Solar Position Calculations p. 1. East longitudes positive.
export function sunlight(seconds: number) {
  const utc = 6 + 21 / 60 + seconds / 3600;
  const g = 2 * Math.PI * (101 + (utc - 12) / 24) / 365;
  const { sin, cos } = Math;
  const eq = 229.18 * (.000075 + .001868 * cos(g) - .032077 * sin(g) - .014615 * cos(2*g) - .040849 * sin(2*g));
  const dec = .006918 - .399912 * cos(g) + .070257 * sin(g) - .006758 * cos(2*g)
    + .000907 * sin(2*g) - .002697 * cos(3*g) + .00148 * sin(3*g);
  return llToVec(dec * R2D, 180 - 15 * utc - eq / 4);
}
