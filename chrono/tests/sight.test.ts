/* The view of a place as a few plain numbers (field3d/shared/sight.ts; task F-21, for a lesson's stops): read from the rig, made
   safe when read from outside, the same after a way through an address. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readSight, sightCode, sightFrom, sightOf, type GroundRig } from '../src/field3d/shared/sight';

const src = (file: string): string => readFileSync(join(__dirname, '..', 'src', file), 'utf8');
const rig = (more: Partial<GroundRig>): GroundRig => ({ mode: 'orbit', tx: 0, tz: 0, dist: 6000, pitch: 34, bearing: 290, wx: 0, wz: 0, wb: 0, wt: -2, eye: 1.7, ...more });

describe('the sight of a ground', () => {
  it('over the field: the point looked at, how far, how steeply, from which side, the lens', () => {
    expect(sightOf(rig({ tx: 1250.04, tz: -60.26, dist: 140, pitch: 9, bearing: 255 }), 45))
      .toEqual({ mode: 'orbit', x: 1250, z: -60.3, dist: 140, pitch: 9, bearing: 255, lens: 45 });
  });

  it('on foot: where the eye stands, which way it looks, its height and its lens — the other hand of the rig is left out', () => {
    const s = sightOf(rig({ mode: 'walk', wx: 951.26, wz: 1593.94, wb: 258.04, wt: -1.5, eye: 1.7, tx: 5, dist: 9000 }), 55);
    expect(s).toEqual({ mode: 'walk', x: 951.3, z: 1593.9, bearing: 258, tilt: -1.5, eye: 1.7, lens: 55 });
  });

  it('a bearing is kept within the circle, a tilt and a lens within what a camera can do', () => {
    expect(sightOf(rig({ bearing: -30 }), 45)).toMatchObject({ bearing: 330 });
    expect(sightOf(rig({ bearing: 725.04 }), 45)).toMatchObject({ bearing: 5 });
    expect(sightOf(rig({ bearing: 359.98 }), 45)).toMatchObject({ bearing: 0 });
    expect(sightOf(rig({ pitch: 120, dist: 1 }), 200)).toMatchObject({ pitch: 89.9, dist: 5, lens: 90 });
    expect(sightOf(rig({ mode: 'walk', wt: -200, eye: 0 }), 2)).toMatchObject({ tilt: -85, eye: 0.5, lens: 8 });
  });

  it('goes through an address and comes back the same', () => {
    for (const r of [rig({ tx: 1250, tz: 60, dist: 140, pitch: 9, bearing: 255 }), rig({ mode: 'walk', wx: -567.3, wz: 483.3, wb: 69.1, wt: 4.5, eye: 1.7 }), rig({ tx: -3500, tz: -500, dist: 9000, pitch: 38, bearing: 270 })]) {
      const s = sightOf(r, 45), code = sightCode(s);
      expect(code).toMatch(/^[ow](,-?\d+(\.\d)?){6}$/);
      expect(sightFrom(code)).toEqual(s);
      /* and once more: nothing drifts on a second way through */
      expect(sightCode(sightFrom(code)!)).toBe(code);
    }
    expect(sightCode(sightOf(rig({ tx: 1250, tz: 60, dist: 140, pitch: 9, bearing: 255 }), 45))).toBe('o,1250,60,140,9,255,45');
  });

  it('what is not a sight is not read as one; what is one is made safe', () => {
    for (const bad of [null, 7, 'o', {}, { mode: 'orbit' }, { mode: 'fly', x: 1, z: 2 }, { mode: 'walk', x: 'a', z: 2 }]) expect(readSight(bad)).toBeNull();
    for (const bad of ['', 'o,1,2,3', 'x,1,2,3,4,5,6', 'o,1,2,three,4,5,6', 'w,1,2,3,4,5,6,7']) expect(sightFrom(bad)).toBeNull();
    /* numbers left out take the view's own defaults; wild ones are brought within bounds */
    expect(readSight({ mode: 'walk', x: 10, z: 20, bearing: 90 })).toEqual({ mode: 'walk', x: 10, z: 20, bearing: 90, tilt: -1.5, eye: 1.7, lens: 45 });
    expect(readSight({ mode: 'orbit', x: 0, z: 0, bearing: 0, dist: -5, pitch: 400, lens: 999 })).toEqual({ mode: 'orbit', x: 0, z: 0, dist: 5, pitch: 89.9, bearing: 0, lens: 90 });
  });
});

describe('the engines give and take a sight', () => {
  it('a ground reads its view and goes to one by its curves; the globe gives its free pose and flies to one with its bearing', () => {
    const view = src('field3d/view.ts'), stage = src('globe/stage.ts');
    expect(view).toContain('get sight(): GroundSight { return sightOf(this.rig, this.lensWant); }');
    expect(view).toMatch(/see\(s: GroundSight\): void \{[\s\S]{0,260}this\.lookFrom\(s\.x, s\.z, s\.bearing, s\.tilt, s\.eye, s\.lens\)[\s\S]{0,120}this\.orbitAt\(s\.x, s\.z, s\.dist, s\.pitch, s\.bearing\)/);
    /* both of the ground's setters fly: a hop is asked for, nothing is set at once */
    expect(view).toMatch(/orbitAt\([^)]*\): void \{[\s\S]{0,220}this\.hopAsk = true;/);
    expect(stage).toContain('get freeSight(): Pose | null');
    expect(stage).toContain('flyFree(lat: number, lng: number, distance?: number, pitch?: number, bearing?: number): void');
  });
});
