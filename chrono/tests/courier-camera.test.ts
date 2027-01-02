import * as T from 'three';
import { describe, it, expect } from 'vitest';
import { morning } from '../src/field3d/courier/air';
import { shelter } from '../src/field3d/courier/boom';
import { Journey } from '../src/field3d/courier/journey';
import { surfaceHeight } from '../src/field3d/courier/land';
import { watering } from '../src/field3d/courier/watering';
import { bearing, bridge, centre, deckHeight, span, wellZ } from '../src/field3d/courier/way';

describe('G-13 · follow the same eye across the join', () => {
  it('keeps the road level with both ends of the planking in every lane', () => {
    for (const end of [-1, 1]) {
      const x = bridge + end * span;
      for (let lane = -6; lane <= 4; lane += .25) {
        const at = (dx: number) => surfaceHeight(x + dx, centre(x + dx) + lane);
        expect(at(0)).toBeCloseTo(deckHeight, 6);
        expect(Math.abs(at(-.01) - at(.01))).toBeLessThan(.001);
        expect(Math.abs(at(-.55) - at(.55))).toBeLessThan(.045);
      }
    }
  });

  it('retains the shifted centre ray through both saddle transitions and the reply', () => {
    const j = new Journey([]), r = j.ride;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 16 / 9, .025, 550);
    const water = watering(scene, camera, morning({ value: 0 }));
    const horse = new T.Mesh(), bit = new T.Matrix4();
    const grip = { top: new T.Vector3(1, 0, 0), palm: new T.Vector3(), exit: new T.Vector3() };
    r.x = 637.66;
    r.z = wellZ + .06;
    r.yaw = bearing;
    j.look = -.52;
    j.progress = 1;
    expect(r.landing()).toBe(true);
    horse.position.set(r.x, surfaceHeight(r.x, r.z), r.z);
    const prev = new T.Vector3(), dir = new T.Vector3();
    let turn = 0;
    function capture() {
      j.frame(camera, horse);
      water(j, grip, bit, r.elapsed);
      if (r.beside.side && j.progress < .72) shelter(camera, r);
      camera.updateMatrixWorld();
      // The optical axis alone would miss a reset of the lens shift.
      dir.set(0, 0, .5).unproject(camera).sub(camera.position).normalize();
      if (prev.lengthSq()) turn = Math.max(turn, dir.angleTo(prev));
      prev.copy(dir);
    }
    r.water.here = true;
    for (let i = 0; i <= 65; i++) {
      j.progress = 1 - i / 65;
      capture();
    }
    r.water.served = true;
    r.water.returned = 0;
    for (let i = 0; i <= 180; i++) {
      r.elapsed = i / 30;
      capture();
      expect(Math.hypot(camera.position.x - r.beside.x, camera.position.z - r.beside.z)).toBeGreaterThan(.41);
      expect(dir.y).toBeGreaterThan(-.48);
    }
    for (let i = 0; i <= 65; i++) {
      j.progress = i / 65;
      if (j.inSaddle) r.beside.side = 0;
      capture();
    }
    expect(T.MathUtils.radToDeg(turn)).toBeLessThan(4.5);
  });
});
