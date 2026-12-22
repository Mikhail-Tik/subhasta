/* The shared eye (field3d/shared/eye.ts, board task F-6): one way of walking, flying and going to a click for every place. The eye
   knows of a place its ground, where a body may not be, and its ceiling — here a hillside with a wall, which no room is. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createEye, EYE, flightHeight, type EyeHost, type Terrain } from '../src/field3d/shared/eye';
import { pushOut, spaceTerrain, type Bounds } from '../src/field3d/room/camera';

type Handler = (e: unknown) => void;
/* The page as the eye needs it: something that hears keys, a canvas that hears the pointer, a clock (the tests run without a browser). */
function stand(terrain: Terrain, reduced = false) {
  const heard: Record<string, Handler[]> = {};
  let clock = 0;
  const host: EyeHost = { keys: { addEventListener: (t: string, f: Handler) => { (heard[t] ??= []).push(f); } } as EyeHost['keys'], reduced: () => reduced, now: () => clock };
  const canvas = { addEventListener: (t: string, f: Handler) => { (heard['canvas:' + t] ??= []).push(f); }, setPointerCapture: () => {} };
  const eye = createEye(canvas as unknown as HTMLCanvasElement, new AbortController().signal, host);
  const fire = (type: string, e: Record<string, unknown>) => { for (const f of heard[type] ?? []) f({ preventDefault() {}, stopImmediatePropagation() {}, target: null, ctrlKey: false, metaKey: false, altKey: false, ...e }); };
  const pos = eye.camera.position;
  /** the frames of `seconds` at 60 a second; returns the longest step the eye made in one frame, metres */
  const run = (seconds: number, dt = 1 / 60): number => {
    let longest = 0;
    const before = new THREE.Vector3();
    for (let i = 0, n = Math.round(seconds / dt); i < n; i++) {
      before.copy(pos); clock += dt * 1000;
      eye.update(clock, dt);
      longest = Math.max(longest, before.distanceTo(pos));
    }
    return longest;
  };
  /* stand at a point of the ground at once (a test's starting place, not a move a viewer sees) */
  const place = (x: number, z: number, lookX = x, lookZ = z - 10) => {
    eye.start(terrain, new THREE.Vector3(x, terrain.ground(x, z) + EYE, z), new THREE.Vector3(lookX, terrain.ground(lookX, lookZ) + EYE, lookZ), 55);
    run(4);
  };
  return { eye, pos, run, place, key: (code: string, down: boolean) => fire(down ? 'keydown' : 'keyup', { code }) };
}

/* a hillside rising to the north (−z), a long wall across it at z = −20, open sky to 120 m */
const hill: Terrain = {
  ground: (_x, z) => -0.1 * z,
  ceiling: 120,
  hold: (x, z, _height, reach, solid = true) => [Math.max(-200, Math.min(200, x)), Math.max(reach === 'walk' && solid ? -20 : -300, Math.min(100, z))],
};

describe('the shared eye on open ground (field3d/shared/eye.ts)', () => {
  it('walks at a pace and keeps 1.7 m over the ground as the land rises', () => {
    const s = stand(hill);
    s.place(0, 10);
    const z0 = s.pos.z, y0 = s.pos.y;
    s.key('KeyW', true);
    const longest = s.run(5);
    s.key('KeyW', false);
    /* 1.4 m/s, started and stopped on a spring: a little under 7 m in five seconds, and no frame longer than a pace allows */
    expect(z0 - s.pos.z).toBeGreaterThan(6.3);
    expect(z0 - s.pos.z).toBeLessThan(7.05);
    expect(longest).toBeLessThan(1.5 / 60 + 0.01);
    s.run(1);
    expect(s.pos.y - hill.ground(s.pos.x, s.pos.z)).toBeCloseTo(EYE, 1);
    expect(s.pos.y - y0).toBeGreaterThan(0.6);                      /* it has climbed with the land: this is not a level floor */
  });

  it('runs with Shift, and is turned aside where the place says a body may not be', () => {
    const s = stand(hill);
    s.place(0, 0);
    s.key('KeyW', true); s.key('ShiftLeft', true);
    s.run(12);
    s.key('KeyW', false); s.key('ShiftLeft', false);
    s.run(1);
    expect(s.pos.z).toBeCloseTo(-20, 3);                            /* 3.2 m/s for twelve seconds would be 38 m: the wall holds at 20 */
  });

  it('walks to a clicked point, slows as it arrives and stops there', () => {
    const s = stand(hill);
    s.place(0, 0);
    s.eye.goTo(6, -4);
    const longest = s.run(12);
    expect(Math.hypot(s.pos.x - 6, s.pos.z + 4)).toBeLessThan(0.12);
    expect(longest).toBeLessThan(1.5 / 60 + 0.01);
    expect(s.eye.update(1e9, 1 / 60).walking).toBe(false);
    /* a click beyond what the place allows goes to the nearest point it does allow */
    s.eye.goTo(0, -500);
    s.run(40);
    expect(s.pos.z).toBeCloseTo(-20, 1);
  });

  it('F rises on a spring to a bird\'s height, never above the ceiling, and F again lands at 1.7 m where the eye is', () => {
    const s = stand(hill);
    s.place(0, 0);
    expect(s.eye.toggleFly()).toBe(true);
    const longest = s.run(6);
    expect(s.eye.flying).toBe(true);
    expect(s.pos.y).toBeCloseTo(flightHeight(hill), 0);
    expect(longest).toBeLessThan(0.6);                              /* a rise, not a jump: 34 m take seconds */
    s.key('Space', true); s.run(60); s.key('Space', false);
    expect(s.pos.y).toBeLessThanOrEqual(hill.ceiling - 0.35 + 1e-6);
    s.key('KeyW', true); s.run(4); s.key('KeyW', false);
    /* a flight goes over the wall that stops a walker: the place gives it wider limits */
    expect(s.pos.z).toBeLessThan(-20);
    expect(s.eye.toggleFly()).toBe(false);
    s.run(20);
    expect(s.eye.flying).toBe(false);
    expect(s.pos.y - hill.ground(s.pos.x, s.pos.z)).toBeCloseTo(EYE, 1);
    expect(s.pos.z).toBeGreaterThanOrEqual(-300);
  });

  it('gives the same walk at 30 and at 60 frames a second', () => {
    const a = stand(hill), b = stand(hill);
    a.place(0, 0); b.place(0, 0);
    a.key('KeyW', true); b.key('KeyW', true);
    a.run(4, 1 / 60); b.run(4, 1 / 30);
    expect(Math.abs(a.pos.z - b.pos.z)).toBeLessThan(0.12);
  });

  it('a reader who asked for less motion still travels: a short glide, not a cut', () => {
    const s = stand(hill, true);
    s.place(0, 0);
    s.eye.enter(hill, new THREE.Vector3(30, hill.ground(30, -10) + EYE, -10), new THREE.Vector3(30, 3, -30), 55);
    const longest = s.run(1);
    expect(Math.hypot(s.pos.x - 30, s.pos.z + 10)).toBeLessThan(0.01);
    expect(longest).toBeLessThan(4);
    expect(longest).toBeGreaterThan(0.5);
  });
});

describe('a scene\'s space as the eye knows a place (field3d/room/camera.ts)', () => {
  const yard: Bounds = { minX: -10, maxX: 10, minZ: -15, maxZ: 5, ceiling: 60, margin: 8, floor: 0.6, blocks: [[-2, 2, -9, -6, 4]] };
  const t = spaceTerrain(yard);
  it('has the space\'s floor for its ground and its ceiling for the top of a flight', () => {
    expect(t.ground(3, -2)).toBe(0.6);
    expect(t.ground(-50, 50)).toBe(0.6);
    expect(t.ceiling).toBe(60);
  });
  it('keeps a walker within the walls and out of what stands on the floor, and lets a flight out by the margin', () => {
    expect(t.hold(50, -50, EYE, 'walk')).toEqual([10, -15]);
    expect(t.hold(50, -50, 30, 'fly')).toEqual([18, -23]);
    expect(t.hold(0, -7.5, EYE, 'walk')).toEqual(pushOut(0, -7.5, yard.blocks, 0.3, EYE));
    expect(t.hold(0, -7.5, EYE, 'walk')).not.toEqual([0, -7.5]);
    expect(t.hold(0, -7.5, 12, 'fly')).toEqual([0, -7.5]);          /* over the roof: nothing in the way */
    expect(t.hold(0, -7.5, EYE, 'walk', false)).toEqual([0, -7.5]);   /* the limits only: what stands there is left out */
  });
});
