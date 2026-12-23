/* The view of a place as a few plain numbers (field3d/shared/sight.ts; task F-21, for a lesson's stops): read from the rig, made
   safe when read from outside, the same after a way through an address. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { aimOf, pilotSight, pilotSightCode, pilotSightFrom, readRoomSight, readSight, roomSight, roomSightCode, roomSightFrom, sightCode, sightFrom, sightOf, type GroundRig } from '../src/field3d/shared/sight';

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

describe('the sight of a 1:1 scene (F-22)', () => {
  it('is the space, the eye\'s place, where it looks and the lens — centimetres and tenths of a degree', () => {
    /* in the hut at Fili, looking a little to the right of north and slightly down */
    const s = roomSight('izba', { x: 1.2345, y: 1.7, z: -0.4567 }, -0.35, -0.1, 55);
    expect(s).toEqual({ mode: 'room', space: 'izba', x: 1.23, y: 1.7, z: -0.46, bearing: 20.1, tilt: -5.7, lens: 55 });
    /* a turn to the left is a greater yaw for the eye, a smaller bearing for the sight */
    expect(roomSight('izba', { x: 0, y: 1.7, z: 0 }, Math.PI / 2, 0, 55).bearing).toBe(270);
    expect(roomSight('izba', { x: 0, y: 1.7, z: 0 }, 0, 2, 200)).toMatchObject({ tilt: 85, lens: 90 });
  });

  it('looks ten metres before the eye, along its bearing and its tilt', () => {
    const north = aimOf({ mode: 'room', space: 's', x: 1, y: 1.7, z: 2, bearing: 0, tilt: 0, lens: 55 });
    expect(north[0]).toBeCloseTo(1, 9); expect(north[1]).toBeCloseTo(1.7, 9); expect(north[2]).toBeCloseTo(-8, 9);
    const east = aimOf({ mode: 'room', space: 's', x: 1, y: 1.7, z: 2, bearing: 90, tilt: 0, lens: 55 });
    expect(east[0]).toBeCloseTo(11, 9); expect(east[2]).toBeCloseTo(2, 9);
    const down = aimOf({ mode: 'room', space: 's', x: 0, y: 30, z: 0, bearing: 0, tilt: -30, lens: 55 });
    expect(down[1]).toBeCloseTo(25, 9); expect(down[2]).toBeCloseTo(-8.66, 2);
    /* the aim read back by the eye's own rule (yaw from −x, −z; pitch from the height) gives the sight's bearing and tilt */
    const s = roomSight('s', { x: 3, y: 2, z: -4 }, 1.1, 0.2, 40), a = aimOf(s);
    const dx = a[0] - s.x, dy = a[1] - s.y, dz = a[2] - s.z;
    expect((((-Math.atan2(-dx, -dz) * 180) / Math.PI) + 360) % 360).toBeCloseTo(s.bearing, 6);
    expect((Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI).toBeCloseTo(s.tilt, 6);
  });

  it('goes through an address and comes back the same; what is not a sight is not read as one', () => {
    const s = roomSight('izba-frolova', { x: -2.5, y: 1.7, z: 3.25 }, 2.2, 0.05, 48), code = roomSightCode(s);
    expect(code).toBe('r,izba-frolova,-2.5,1.7,3.25,233.9,2.9,48');
    expect(roomSightFrom(code)).toEqual(s);
    expect(roomSightCode(roomSightFrom(code)!)).toBe(code);
    for (const bad of ['', 'r,izba', 'o,1,2,3,4,5,6', 'r,,1,2,3,4,5,6', 'r,izba,1,2,x,4,5,6', 'r,izba,1,2,3,4,5,6,7']) expect(roomSightFrom(bad)).toBeNull();
    for (const bad of [null, {}, { mode: 'room' }, { mode: 'room', space: 'a b', x: 0, y: 0, z: 0 }, { mode: 'room', space: 'ok', x: 0, y: 'z', z: 0 }, { mode: 'orbit', space: 'ok', x: 0, y: 0, z: 0 }]) expect(readRoomSight(bad)).toBeNull();
    expect(readRoomSight({ mode: 'room', space: 'yard', x: 1, y: 1.7, z: 2 })).toEqual({ mode: 'room', space: 'yard', x: 1, y: 1.7, z: 2, bearing: 0, tilt: 0, lens: 55 });
  });

  it('a scene gives its sight and flies to one, into another space and into the air', () => {
    const room = src('field3d/room/index.ts');
    expect(room).toContain('get sight(): RoomSight { return roomSight(state.space, eye.position, eye.yaw, eye.pitch, eye.lens); }');
    expect(room).toMatch(/see\(s: RoomSight\): boolean \{[\s\S]{0,420}commit\(\{ \.\.\.state, space: s\.space \}, false\)[\s\S]{0,260}eye\.enter\(boundsOf\(to\.id\)/);
    /* a view from the air is come to as a flight that stays in the air */
    expect(room).toMatch(/s\.y > \(to\.floor \?\? 0\) \+ EYE \+ 0\.6\)/);
    expect(src('field3d/room/camera.ts')).toContain('room.enter = (b, at, aim, lens, hover) => eye.enter(spaceTerrain(b), at, aim, lens, hover);');
  });
});

describe('the sight of the pilot (F-28)', () => {
  it('is the named view, the eye\'s place, where it looks and the lens — and goes through an address the same', () => {
    const s = pilotSight('moat', { x: 1.1, y: 1.7, z: -4.2 }, -1.4, -0.3, 61);
    expect(s).toEqual({ mode: 'pilot', space: 'moat', x: 1.1, y: 1.7, z: -4.2, bearing: 80.2, tilt: -17.2, lens: 61 });
    expect(pilotSightCode(s)).toBe('p,moat,1.1,1.7,-4.2,80.2,-17.2,61');
    expect(pilotSightFrom(pilotSightCode(s))).toEqual(s);
    /* a scene's code is not a pilot's, and the other way round */
    expect(pilotSightFrom('r,moat,1.1,1.7,-4.2,80.2,-17.2,61')).toBeNull();
    expect(roomSightFrom(pilotSightCode(s))).toBeNull();
    for (const bad of ['', 'p', 'p,moat', 'p,,1,2,3,4,5,6', 'p,moat,1,2,x,4,5,6']) expect(pilotSightFrom(bad), bad).toBeNull();
  });
  it('the pilot gives its sight and flies to one: another named view opens first, a view from over the roofs stays in the air', () => {
    const index = src('field3d/pilot/index.ts'), camera = src('field3d/pilot/camera.ts');
    expect(index).toMatch(/get sight\(\): PilotSight \{ return eye\.sight; \}/);
    expect(index).toMatch(/see\(s: PilotSight\): boolean \{[\s\S]{0,220}if \(to\.id !== view\.id\) go\(to\);\s+eye\.see\(s\);/);
    expect(camera).toMatch(/eye\.enter\(land, at, aim, s\.lens, aloft\(view\) \|\| s\.y > levelOf\(view\) \+ EYE \+ 0\.6\);/);
    /* every named view the guide offers can be recorded and come back to */
    expect(index).toMatch(/\[\.\.\.views, \.\.\.details\]\.find\(\(v\) => v\.id === s\.space\)/);
  });
});
