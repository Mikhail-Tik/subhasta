/* core/moon.ts — the night sky by calculation: where the moon stood and how much of it was lit, how the stars were turned.
   The moon by the largest terms of the lunar theory (J. Meeus, Astronomical Algorithms, ch. 47, truncated): within about a third
   of a degree for the centuries of the project, less than the moon's own breadth. Local frame: x east, y up, z south. */
import { type Vec3, D2R, R2D } from './math';

const sin = (d: number): number => Math.sin(d * D2R), cos = (d: number): number => Math.cos(d * D2R);
/** centuries from J2000 of a Julian date */
const centuries = (jd: number): number => (jd - 2451545) / 36525;
const obliquity = (T: number): number => 23.4393 - 0.013 * T;

/** The Julian date of a day (its Julian day number) at `hour` o'clock local solar time on a meridian. */
export const julianDate = (jdn: number, hour: number, lng: number): number => jdn + (hour - 12) / 24 - lng / 360;

/** The sun's ecliptic longitude, degrees. */
export function sunLongitude(jd: number): number {
  const T = centuries(jd), g = 357.5291 + 35999.0503 * T;
  return 280.4665 + 36000.7698 * T + (1.9146 - 0.0048 * T) * sin(g) + 0.02 * sin(2 * g);
}
/** The moon's ecliptic longitude and latitude, degrees, of the equinox of the date. */
export function moonEcliptic(jd: number): { lon: number; lat: number } {
  const T = centuries(jd), L = 218.3164 + 481267.8812 * T, D = 297.8502 + 445267.1114 * T, M = 357.5291 + 35999.0503 * T, A = 134.9634 + 477198.8675 * T, F = 93.2721 + 483202.0175 * T;
  const lon = L + 6.2888 * sin(A) + 1.274 * sin(2 * D - A) + 0.6583 * sin(2 * D) + 0.2136 * sin(2 * A) - 0.1851 * sin(M) - 0.1143 * sin(2 * F) + 0.0588 * sin(2 * D - 2 * A)
    + 0.0571 * sin(2 * D - M - A) + 0.0533 * sin(2 * D + A) + 0.0458 * sin(2 * D - M) - 0.0409 * sin(M - A) - 0.0347 * sin(D) - 0.0304 * sin(M + A);
  const lat = 5.1281 * sin(F) + 0.2806 * sin(A + F) + 0.2777 * sin(A - F) + 0.1732 * sin(2 * D - F) + 0.0554 * sin(2 * D - A + F) + 0.0463 * sin(2 * D - A - F) + 0.0326 * sin(2 * D + F);
  return { lon: ((lon % 360) + 360) % 360, lat };
}

/** The sidereal angle over the place, degrees: the right ascension on the meridian. By the sun's own hour, as the scenes keep it. */
const sidereal = (jd: number, hour: number): number => {
  const l = sunLongitude(jd);
  return Math.atan2(cos(obliquity(centuries(jd))) * sin(l), cos(l)) * R2D + 15 * (hour - 12);
};
/** an equatorial direction of the date in the local frame of a place at latitude `lat` */
const local = (e: Vec3, theta: number, lat: number): Vec3 => {
  const m = cos(theta) * e[0] + sin(theta) * e[1];
  return [-sin(theta) * e[0] + cos(theta) * e[1], cos(lat) * m + sin(lat) * e[2], sin(lat) * m - cos(lat) * e[2]];
};

export interface NightSky {
  /** the direction to the moon; the lit share of its disc, 0 new to 1 full; `age` its days since the new moon */
  moon: Vec3; lit: number; age: number;
  /** turns a star's J2000 equatorial unit vector into the local frame: nine numbers, by rows */
  stars: number[];
}

/** The night sky over a place: `jdn` the Julian day number of the day, `hour` its local solar hour. */
export function nightSky(jdn: number, hour: number, lat: number, lng: number): NightSky {
  const jd = julianDate(jdn, hour, lng), T = centuries(jd), eps = obliquity(T), theta = sidereal(jd, hour);
  const m = moonEcliptic(jd), x = cos(m.lat) * cos(m.lon), y = cos(m.lat) * sin(m.lon), z = sin(m.lat);
  const elong = Math.acos(Math.max(-1, Math.min(1, cos(m.lat) * cos(m.lon - sunLongitude(jd))))) * R2D;
  const from = (((m.lon - sunLongitude(jd)) % 360) + 360) % 360;
  /* the stars: from the equator of J2000 to the ecliptic, along it by the precession, to the equator of the date, to the place */
  const p = (5029.0966 * T + 1.1116 * T * T) / 3600, col = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(([a, b, c]) => {
    const e0 = 23.4393, ey = cos(e0) * b! + sin(e0) * c!, ez = -sin(e0) * b! + cos(e0) * c!, qx = cos(p) * a! - sin(p) * ey, qy = sin(p) * a! + cos(p) * ey;
    return local([qx, cos(eps) * qy - sin(eps) * ez, sin(eps) * qy + cos(eps) * ez], theta, lat);
  });
  return {
    moon: local([x, cos(eps) * y - sin(eps) * z, sin(eps) * y + cos(eps) * z], theta, lat),
    lit: (1 - cos(elong)) / 2, age: (from / 360) * 29.5306,
    stars: [0, 1, 2].flatMap((r) => col.map((c) => c[r]!)),
  };
}
