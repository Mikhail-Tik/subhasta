/* L-5: one light of the hour — the globe, the fields and the scenes on foot put the sun in the same place, and a shadow at an hour is
   as deep and a sunset as gold in a scene as on a field. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { sunAltitude } from '../src/core/sun';
import { airOf, dayOfYear, localSun } from '../src/field3d/common';
import { sunLocal } from '../src/field3d/room/index';
import { openAir } from '../src/field3d/shared/daylight';

const D = Math.PI / 180, up = (deg: number): THREE.Vector3 => new THREE.Vector3(Math.cos(deg * D), Math.sin(deg * D), 0);
const bright = (c: THREE.Color): number => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
/** what open ground shows, in linear light: in the sun and in a shadow */
const scene = (deg: number): { lit: number; shade: number } => { const a = openAir(up(deg)); return { shade: bright(a.sky), lit: bright(a.sky) + bright(a.sun) * Math.max(0, Math.sin(deg * D)) }; };
const field = (deg: number): { lit: number; shade: number } => {
  const a = airOf(up(deg)), lin = (c: THREE.Color): number => bright(new THREE.Color(c.r ** 2.2, c.g ** 2.2, c.b ** 2.2)), sky = a.sky.clone().multiplyScalar(0.85);
  return { shade: lin(sky), lit: lin(sky.clone().add(a.sunColour.clone().multiplyScalar(0.55))) };
};

describe('one sun', () => {
  it('stands at the same height and bearing on the globe, on a field and in a scene', () => {
    for (const [iso, lat, lng] of [['1812-09-14', 55.73, 37.5], ['1812-10-05', 55.2, 36.8], ['1803-08-07', 60, 29.8]] as const) for (const hour of [6, 8, 12, 14.5, 18, 21]) {
      const f = localSun(lat, lng, dayOfYear(iso), hour), s = sunLocal(iso, hour, lat);
      expect(f.angleTo(s.dir) / D, `${iso} ${hour}`).toBeLessThan(0.6);
      expect(Math.abs(sunAltitude(dayOfYear(iso), hour, lat, lng) - s.altitude)).toBeLessThan(0.6);
    }
  });
});

describe('one light', () => {
  it('a shadow in a scene is as deep as on a field', () => {
    for (const deg of [20, 30, 40, 55]) {
      const s = scene(deg), f = field(deg);
      expect(s.shade / s.lit, `${deg}°`).toBeLessThan(0.45);
      expect(Math.abs(s.shade / s.lit - f.shade / f.lit), `${deg}°`).toBeLessThan(0.16);
    }
  });
  it('the sun goes from white to ember as it sinks and gives nothing once it is down', () => {
    const warmth = (deg: number): number => { const c = openAir(up(deg)).sun; return c.r / c.b; };
    expect(warmth(45)).toBeLessThan(1.3); expect(warmth(8)).toBeGreaterThan(warmth(20)); expect(warmth(2)).toBeGreaterThan(4);
    for (const deg of [-1.2, -4, -20]) expect(bright(openAir(up(deg)).sun)).toBe(0);
    expect(bright(openAir(up(3)).sun)).toBeGreaterThan(1);
  });
  it('the light falls with the sun without a jump, and the night is never dead black', () => {
    let last = scene(60).lit;
    for (let deg = 59.5; deg >= -20; deg -= 0.5) { const now = scene(deg).lit; expect(Math.abs(now - last), `${deg}°`).toBeLessThan(0.12); expect(now).toBeLessThan(last + 0.02); last = now; }
    expect(last).toBeGreaterThan(0.02); expect(last).toBeLessThan(0.05);
  });
  it('the eye opens to the dark: the day keeps its exposure, the night is read half as light again, without a jump', () => {
    for (const deg of [60, 30, 10, 3]) expect(openAir(up(deg)).eye).toBe(1);
    expect(openAir(up(-10)).eye).toBeGreaterThan(1.5); expect(openAir(up(-40)).eye).toBeLessThan(2);
    let last = 1; for (let deg = 5; deg >= -20; deg -= 0.25) { const e = openAir(up(deg)).eye; expect(e).toBeGreaterThanOrEqual(last); expect(e - last).toBeLessThan(0.08); last = e; }
  });
  it('the horizon is gold on the sun’s side and cool away from it; snow gives the light back', () => {
    const a = openAir(up(3)), warm = (c: THREE.Color): number => c.r / c.b;
    expect(warm(a.horizon)).toBeGreaterThan(3); expect(warm(a.anti)).toBeLessThan(1);
    expect(bright(openAir(up(20), true).ground)).toBeGreaterThan(1.6 * bright(openAir(up(20)).ground));
  });
  it('the scene takes its open air from the table and from nowhere else', () => {
    const text = readFileSync('src/field3d/room/index.ts', 'utf8'), light = text.slice(text.indexOf('function light()'), text.indexOf('function fireLevel()'));
    expect(light).toMatch(/air = openAir\(dir, winter, weather\.grey\)/); expect(light).toMatch(/sun\.color\.copy\(air\.sun\)/);
    expect(readFileSync('src/field3d/shared/daylight.ts', 'utf8')).not.toMatch(/Date\.now|performance\.now|Math\.random/);
  });
});

describe('clipped hedges', () => {
  it('are painted by their true size, not stretched to their length', () => {
    expect(readFileSync('src/field3d/room/fabric.ts', 'utf8')).toMatch(/name === 'foliage'[\s\S]{0,900}length\(instanceMatrix\[0\]\.xyz\)/);
  });
});
