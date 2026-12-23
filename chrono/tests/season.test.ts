/* L-15: snow on the globe follows the date and the place of a scene, not one mood of a whole chapter. */
import { describe, expect, it } from 'vitest';
import { dayOfYear } from '../src/core/calendar';
import { loadEra } from '../src/core/load';
import { sampleFrame } from '../src/core/frame';
import { EARTH_FRAG } from '../src/globe/shaders';
import { HEIGHTS, SNOW_GLSL, coldOf, coverAt, inWinter, sceneSnow, snowLine } from '../src/core/season';
import { era1812 } from '../src/data/eras/1812';

const on = (iso: string, lat: number, lng: number): number => coverAt(lat, lng, snowLine(dayOfYear(iso)));

describe('season', () => {
  it('the line of snow comes down for the winter and goes up for the summer without a step', () => {
    for (let d = 1; d <= 366; d++) expect(Math.abs(snowLine(d + 1) - snowLine(d))).toBeLessThan(1.2);
    expect(snowLine(366)).toBeCloseTo(snowLine(1), 6);
    expect(snowLine(35)).toBeLessThan(snowLine(100)); expect(snowLine(200)).toBeGreaterThan(80);
  });
  it('Moscow is white in January and bare in June; Paris, London and Madrid are bare in both; the Alps keep their snow in May', () => {
    expect(on('1812-01-20', 55.75, 37.6)).toBeGreaterThan(0.95); expect(on('1812-06-24', 55.75, 37.6)).toBe(0);
    for (const [lat, lng] of [[48.86, 2.35], [51.5, 0], [40.4, -3.7]] as const) { expect(on('1812-01-20', lat, lng)).toBe(0); expect(on('1812-06-24', lat, lng)).toBe(0); }
    expect(on('1800-05-15', 46.5, 9.4)).toBeGreaterThan(0.9); expect(on('1800-05-15', 48.1, 11.6)).toBe(0);
  });
  it('the towns and fields of 1812: Petersburg in its winter at the end of 1810 and on 5 April 1812, in its summer on 1 August; no battle of the summer or autumn under snow', () => {
    const at = (iso: string, lat: number, lng: number): boolean => inWinter(dayOfYear(iso), lat, lng);
    expect(at('1810-12-31', 59.94, 30.32)).toBe(true); expect(at('1812-04-05', 59.94, 30.32)).toBe(true); expect(at('1825-12-26', 59.94, 30.32)).toBe(true);
    expect(at('1812-08-01', 59.94, 30.32)).toBe(false); expect(at('1812-09-07', 55.52, 35.82)).toBe(false); expect(at('1812-09-20', 55.75, 37.62)).toBe(false);
    expect(at('1805-12-02', 49.13, 16.76)).toBe(false); expect(at('1814-03-30', 48.88, 2.38)).toBe(false);
  });
  it('a mood brings snow to its scene only in a season when snow can lie there', () => {
    expect(sceneSnow(dayOfYear('1808-05-02'), 40.42, -3.7, 0.55).cover).toBe(0);
    const b = sceneSnow(dayOfYear('1812-11-26'), 54.45, 28.4, 0.82);
    expect(b.cover).toBe(1); expect(coverAt(54.45, 28.4, b.line)).toBeCloseTo(1, 6); expect(coverAt(48.86, 2.35, b.line)).toBe(0);
    const s = sceneSnow(dayOfYear('1812-11-03'), 55.21, 34.3, 0.06);
    expect(coverAt(55.21, 34.3, s.line)).toBeCloseTo(s.cover, 6);      // the line is where its cover says
  });
  it('the shader reads the same numbers', () => {
    expect(SNOW_GLSL.match(/exp\(-dot/g)).toHaveLength(HEIGHTS.length);
    /* the torn edge is added to the cold, never to the latitude: a range half a degree wide would else come out as rings (BOARD L-41) */
    expect(SNOW_GLSL).toMatch(/c \+ m \+ torn \+ rough/);
    expect(EARTH_FRAG).toContain('snowCover(vUv.y * 180. - 90., vUv.x * 360. - 180., snowLine,');
    expect(coldOf(46.5, 9.4)).toBeGreaterThan(coldOf(48.1, 11.6) + 25);
  });
  it('the film: Madrid and Bailén without snow, the Gulf of Bothnia and Eylau under it', () => {
    const ix = loadEra(era1812), at = (iso: string) => sampleFrame(ix, ix.beats.find((k) => (k.beat.date ?? k.chapter.date).start === iso)!.t).air;
    for (const iso of ['1808-05-02', '1808-07-19', '1809-07-06', '1805-10-21']) expect(at(iso).snow, iso).toBe(0);
    for (const iso of ['1809-03-10', '1807-02-08', '1812-11-26', '1812-12-14']) expect(at(iso).snow, iso).toBeGreaterThan(0.6);
    expect(at('1808-05-02').saturation).toBe(1);                       // and without the colours of the ice
    expect(at('1807-02-08').saturation).toBeLessThan(0.85);
  });
});
