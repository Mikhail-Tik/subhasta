/* The armies on the ground (field3d/army.ts): strengths from the units' own records, the scheme where there is none, and
   everything a function of the battle's second. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import type { Ground } from '../src/field3d/ground';

const ix = loadEra(era1812);
const b = ix.battles.get('borodino')!;
/* a flat field in the battle's frame: what the army asks of the ground */
const D2R = Math.PI / 180, k = 6371008.8 * D2R;
const ground = {
  toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * D2R), z: (b.centre.lat - lat) * k }),
  heightAt: () => 0,
} as unknown as Ground;
const build = (): { army: Army; crowd: Crowd } => {
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  crowd.add({ id: 'scale', name: 'scale', kind: 'foot', men: 500, files: 167, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 36, headgear: 'kiver', palette: 0, stride: 0.7 });
  return { army: new Army(b, ground, crowd, ix, 1), crowd };
};

describe('the armies of Borodino on the ground', () => {
  it('draws a unit with its own record\'s strength, and says when the figure is a scheme', () => {
    const { army } = build();
    const c7 = army.of('ru-7-corps')!;
    expect(c7.source?.men).toBe(11552);                               // the 7th Corps by its muster roll (Tselorungo)
    expect(Math.abs(c7.men - 11552)).toBeLessThan(c7.parts.length);     // shared among its battalions, give or take rounding
    const ney = army.of('fr-3-corps')!;
    expect(ney.source).toBeNull();                                     // no strength at the battle in the package
    expect(ney.men).toBe(16 * 500);                                    // the stated scheme: a corps, 16 battalions of 500
  });
  it('fits the crowd, and a frame is the same however the clock got there', () => {
    const { army, crowd } = build();
    expect(crowd.units.length).toBeLessThanOrEqual(crowd.capacity);
    const eye = new THREE.Vector3(0, 2, 0);
    const a = army.update(8 * 3600 + 5 * 60, eye).map((e) => `${e.t.toFixed(2)}:${e.x.toFixed(1)}`);
    army.update(13 * 3600, eye);
    const b2 = army.update(8 * 3600 + 5 * 60, eye).map((e) => `${e.t.toFixed(2)}:${e.x.toFixed(1)}`);
    expect(b2).toEqual(a);
    expect(a.length).toBeGreaterThan(0);                               // somebody is firing at 08:05
    const p = crowd.pose(army.of('ru-7-corps')!.parts[0]!.row);
    expect(p.alive).toBe(1);
  });
});
