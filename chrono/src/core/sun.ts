/* core/sun.ts — where the sun stood. By the date, the hour and the meridian of the scene; a mood never moves it. */
import { type Vec3, D2R, R2D, clamp, dot, llToVec } from './math';

/** The sun's declination in degrees on a day of the year (Cooper's formula; within a degree, which is all the light needs). */
export const declination = (dayOfYear: number): number => 23.44 * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365);

/** The direction to the sun as a unit vector, when it is `hour` o'clock local solar time on the meridian `lng`. */
export function sunDirection(dayOfYear: number, hour: number, lng: number): Vec3 {
  return llToVec(declination(dayOfYear), lng - 15 * (hour - 12));
}
/** Height of the sun over the horizon, in degrees, seen from a place at that hour. */
export function sunAltitude(dayOfYear: number, hour: number, lat: number, lng: number): number {
  return Math.asin(clamp(dot(llToVec(lat, lng), sunDirection(dayOfYear, hour, lng)), -1, 1)) * R2D;
}
/** Local solar hours of sunrise and sunset at a latitude (the centre of the disc on the horizon; no refraction). */
export function sunriseSunset(dayOfYear: number, lat: number): { rise: number; set: number } {
  const x = clamp(-Math.tan(lat * D2R) * Math.tan(declination(dayOfYear) * D2R), -1, 1);
  const half = (Math.acos(x) * R2D) / 15;
  return { rise: 12 - half, set: 12 + half };
}
