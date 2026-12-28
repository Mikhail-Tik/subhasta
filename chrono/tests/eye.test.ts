/* The shared eye (field3d/shared/eye.ts, board task F-6): one way of walking, flying and going to a click for every place. The eye
   knows of a place its ground, where a body may not be, and its ceiling — here a hillside with a wall, which no room is. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { bezier, createEye, easeFlight, EYE, flightHeight, hopOver, type EyeHost, type Terrain } from '../src/field3d/shared/eye';
import { pushOut, spaceTerrain, type Bounds } from '../src/field3d/room/camera';
import { quarterLand } from '../src/field3d/pilot/camera';
import { details, views } from '../src/field3d/pilot/views';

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
  /* a drag of the pointer over the picture: the eye turns and tilts */
  const drag = (dx: number, dy: number) => {
    fire('canvas:pointerdown', { pointerId: 1, clientX: 500, clientY: 500 });
    fire('canvas:pointermove', { pointerId: 1, clientX: 500 + dx, clientY: 500 + dy });
    fire('canvas:pointerup', { pointerId: 1 }); fire('canvas:lostpointercapture', { pointerId: 1 });
  };
  /* an event as the test made it, to the eye's own listeners */
  const tell = (type: string, e: unknown) => { for (const f of heard[type] ?? []) f(e); };
  return { eye, pos, run, place, drag, tell, key: (code: string, down: boolean) => fire(down ? 'keydown' : 'keyup', { code }) };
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

/* open country two hundred metres above the sea, rising to the north, with a ridge across the way at z = −300 */
const country: Terrain = {
  aboveGround: true,
  ground: (_x, z) => 200 - 0.05 * z + 40 * Math.exp(-((z + 300) ** 2) / 5000),
  ceiling: 400,
  hold: (x, z) => [Math.max(-4000, Math.min(4000, x)), Math.max(-4000, Math.min(4000, z))],
};

describe('the shared eye over open country (Terrain.aboveGround)', () => {
  it('takes off to a bird\'s height over the ground it stands on, and keeps that height as the land rises', () => {
    const s = stand(country);
    s.place(0, 0);
    expect(s.pos.y).toBeCloseTo(country.ground(0, 0) + EYE, 1);
    s.eye.toggleFly();
    s.run(8);
    expect(s.pos.y - country.ground(s.pos.x, s.pos.z)).toBeCloseTo(flightHeight(country), 0);     /* 34 m over the land, not over the sea */
    /* taking off the eye looks down at the land; a drag levels the look, so that flying on keeps the height */
    while (s.eye.pitch < -0.02) { s.drag(0, -20); s.run(0.3); }
    s.key('KeyW', true); s.key('ShiftLeft', true);
    let lowest = Infinity;
    for (let i = 0; i < 40; i++) { s.run(0.25); lowest = Math.min(lowest, s.pos.y - country.ground(s.pos.x, s.pos.z)); }
    s.key('KeyW', false); s.key('ShiftLeft', false);
    expect(s.pos.z).toBeLessThan(-200);                              /* it has flown up to the ridge and over it */
    expect(lowest).toBeGreaterThan(8);                               /* and never came near the ground on the way */
    s.eye.toggleFly();
    s.run(25);
    expect(s.eye.flying).toBe(false);
    expect(s.pos.y - country.ground(s.pos.x, s.pos.z)).toBeCloseTo(EYE, 1);
  });

  it('takes the picture over from another camera without a move, then flies a long way on a curve that clears the land', () => {
    const s = stand(country);
    const from = new THREE.Vector3(0, country.ground(0, 600) + 300, 600), look = new THREE.Vector3(0, country.ground(0, 0), 0);
    s.eye.place(country, from, look, 45);
    expect(s.run(0.5)).toBeLessThan(1e-6);                           /* placed: nothing moves until something is asked */
    expect(s.eye.camera.fov).toBeCloseTo(45, 5);
    const to = new THREE.Vector3(0, country.ground(0, -600) + EYE, -600);
    s.eye.enter(country, to, new THREE.Vector3(0, to.y, -700), 45);
    let frames = 0, under = 0, longest = 0;
    const before = new THREE.Vector3();
    while (s.pos.distanceTo(to) > 0.05 && frames < 2000) {
      before.copy(s.pos); longest = Math.max(longest, s.run(1 / 60)); frames++;
      if (s.pos.y < country.ground(s.pos.x, s.pos.z) + 1.1) under++;
    }
    const seconds = frames / 60;
    expect(under).toBe(0);                                           /* over the ridge, never through it */
    expect(seconds).toBeGreaterThan(2.4);                            /* a kilometre and a half is not crossed in a blink… */
    expect(seconds).toBeLessThan(6);                                 /* …nor does the viewer wait for it */
    expect(longest).toBeLessThan(1500 / 60);
  });

  it('stands where the place says a man\'s eye is', () => {
    const low: Terrain = { ...country, eye: 1.2 };
    const s = stand(low);
    s.eye.start(low, new THREE.Vector3(0, low.ground(0, 0) + 1.2, 0), new THREE.Vector3(0, low.ground(0, -10) + 1.2, -10), 55);
    s.run(4);
    s.key('KeyW', true); s.run(3); s.key('KeyW', false); s.run(1);
    expect(s.pos.y - low.ground(s.pos.x, s.pos.z)).toBeCloseTo(1.2, 1);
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

describe('the hand\'s key (E) is not the eye\'s', () => {
  it('E and Q neither turn the eye nor are taken from the place; the arrows turn', () => {
    const s = stand(hill);
    s.place(0, 0);
    const yaw0 = s.eye.yaw;
    let prevented = 0;
    const press = (code: string) => {
      const e = { code, preventDefault() { prevented++; }, stopImmediatePropagation() { prevented++; }, target: null, ctrlKey: false, metaKey: false, altKey: false };
      s.tell('keydown', e); s.run(1); s.tell('keyup', e);
    };
    press('KeyE'); press('KeyQ');
    expect(prevented).toBe(0);                                       /* the scene's own handler gets E: a thing goes into the hand */
    expect(Math.abs(s.eye.yaw - yaw0)).toBeLessThan(1e-6);
    press('ArrowRight');
    expect(prevented).toBeGreaterThan(0);
    s.run(1);
    expect(s.eye.yaw).toBeLessThan(yaw0 - 0.5);                       /* to the right: the turn about the vertical falls */
  });
});

describe('a look-out in the air, and a picture stopped on its view', () => {
  it('a flight to a look-out ends hovering there; F then brings the eye down to walk', () => {
    const s = stand(hill);
    s.place(0, 0);
    s.eye.enter(hill, new THREE.Vector3(20, 50, 10), new THREE.Vector3(0, 0, -30), 50, true);
    s.run(6);
    expect(s.eye.flying).toBe(true);
    expect(s.pos.y).toBeCloseTo(50, 1);
    expect(s.run(2)).toBeLessThan(1e-3);                             /* it stays: no sinking to the ground */
    s.eye.toggleFly();
    s.run(25);
    expect(s.eye.flying).toBe(false);
    expect(s.pos.y - hill.ground(s.pos.x, s.pos.z)).toBeCloseTo(EYE, 1);
  });
  it('settle ends a flight where it leads, at once, and does nothing when the eye is at rest', () => {
    const s = stand(hill);
    s.place(0, 0);
    const to = new THREE.Vector3(12, hill.ground(12, -8) + EYE, -8);
    s.eye.enter(hill, to, new THREE.Vector3(12, 2, -40), 40);
    s.run(0.2);
    expect(s.pos.distanceTo(to)).toBeGreaterThan(1);
    s.eye.settle();
    expect(s.pos.distanceTo(to)).toBeLessThan(1e-6);
    expect(s.eye.camera.fov).toBeCloseTo(40, 5);
    const before = s.pos.clone();
    s.eye.settle(); s.run(1);
    expect(s.pos.distanceTo(before)).toBeLessThan(0.02);
  });
});

describe('the Paris pilot\'s views as the eye knows a place (field3d/pilot/camera.ts)', () => {
  const of = (id: string) => [...views, ...details].find((v) => v.id === id)!;
  it('stands each view on its own level: the street, the organ loft, the tower\'s platform', () => {
    expect(quarterLand(of('street')).ground(0, 30)).toBeCloseTo(0, 6);
    expect(quarterLand(of('organ')).ground(0, -39)).toBeCloseTo(5.3, 6);
    expect(quarterLand(of('launay')).ground(5, -16)).toBeCloseTo(25.31 - EYE, 6);
    expect(quarterLand(of('air')).ground(0, 0)).toBe(0);              /* the look-out is in the air over the street's level */
  });
  it('keeps a walker on the bridge, in the street and in the nave, and lets a flight out over the roofs', () => {
    const street = quarterLand(of('street')), nave = quarterLand(of('nave'));
    expect(street.hold(8, 5, EYE, 'walk')).toEqual([1.45, 5]);          /* on the bridge: no step over the ditch */
    expect(street.hold(40, 30, EYE, 'walk')).toEqual([13, 30]);         /* the street's width */
    expect(street.hold(40, 30, 30, 'fly')).toEqual([40, 30]);           /* a flight goes over the houses */
    expect(street.hold(400, -400, 30, 'fly')).toEqual([65, -64]);       /* but not out of the quarter */
    expect(nave.hold(40, 30, EYE, 'walk')).toEqual([4.7, -6]);
    expect(nave.hold(40, 30, 10, 'fly')).toEqual([4.7, -6]);            /* indoors a flight keeps within the walls */
    expect(nave.ceiling).toBeLessThan(30);
    expect(street.ceiling).toBe(60);
  });
});

describe('a hop between two views over a field (hopOver)', () => {
  const fly = (from: THREE.Vector3, to: THREE.Vector3) => {
    const { b, c, span } = hopOver(from, to), p = new THREE.Vector3(), before = from.clone();
    let top = -Infinity, longest = 0;
    for (let i = 1; i <= 600; i++) {
      bezier(from, b, c, to, easeFlight(i / 600), p);
      top = Math.max(top, p.y); longest = Math.max(longest, before.distanceTo(p)); before.copy(p);
    }
    return { span, top, longest, end: p.clone() };
  };
  it('takes its time: no way of a hundred metres or more is covered in under 0.7 s, and six kilometres take a few seconds', () => {
    const at = (d: number) => hopOver(new THREE.Vector3(0, 300, 0), new THREE.Vector3(d, 300, 0)).span;
    expect(at(100)).toBeGreaterThanOrEqual(0.7);
    expect(at(1000)).toBeGreaterThan(at(100));
    expect(at(6000)).toBeGreaterThan(3);
    expect(at(6000)).toBeLessThan(4.5);
  });
  it('rises in its middle over both ends, ends exactly where it leads and starts and stops without a jerk', () => {
    const from = new THREE.Vector3(0, 400, 0), to = new THREE.Vector3(3000, 120, -2000);
    const h = fly(from, to);
    expect(h.top).toBeGreaterThan(Math.max(from.y, to.y) + 100);
    expect(h.end.distanceTo(to)).toBeLessThan(1e-6);
    /* the first and the last of six hundred steps are a thousandth of the longest: the eye leaves and arrives at rest */
    const { b, c } = hopOver(from, to), first = new THREE.Vector3();
    bezier(from, b, c, to, easeFlight(1 / 600), first);
    expect(first.distanceTo(from)).toBeLessThan(h.longest / 100);
  });
});

describe('an arrival\'s leg (arrive): the way down out of the sky', () => {
  /* open country: a plain at 32.8 m, four hundred metres of air over it (a battlefield, field3d/view.ts) */
  const plain: Terrain = { aboveGround: true, eye: EYE, ceiling: 400, ground: () => 32.8, hold: (x, z) => [x, z] };
  const path: [number, number, number][] = [[100, 184.5, 240], [55, 184.5, 130], [7, 82.5, 17], [0, 34.5, 0]];
  const leg = { path, look: [[-12, 32.8, -28], [-25, 33, -54]] as [[number, number, number], [number, number, number]], ms: 4500 };
  const v = (p: [number, number, number]) => new THREE.Vector3(p[0], p[1], p[2]);
  const onCurve = (u: number) => bezier(v(path[0]!), v(path[1]!), v(path[2]!), v(path[3]!), easeFlight(u), new THREE.Vector3());

  it('is flown on its curve whatever the frames are: at ten a second as at sixty', () => {
    for (const dt of [1 / 60, 1 / 30, 0.1]) {
      const s = stand(plain);
      s.eye.arrive(plain, [leg], 45, () => {});
      /* a second and a half down the leg: a third of its time */
      s.run(1.5, dt);
      const at = onCurve(1 / 3);
      expect(s.pos.distanceTo(at), `dt ${dt}`).toBeLessThan(dt === 0.1 ? 1.2 : 0.4);
      /* still high: the walk's pull to a man's height has no hand on the eye here (it took 45 % of the height in one slow frame) */
      expect(s.pos.y).toBeGreaterThan(170);
      expect(s.eye.arriving).toBe(true);
    }
  });

  it('takes its own time where a frame takes seconds and the step of a frame is capped (D-71: no graphics card)', () => {
    /* the 1:1 scene hands the eye a step of at most a tenth of a second; frames three seconds apart once took the 4.5 s leg 45 frames */
    const s = stand(plain);
    s.eye.arrive(plain, [leg], 45, () => {});
    let t = 1e6, frames = 0;
    while (s.eye.arriving && frames < 100) { t += 3000; s.eye.update(t, 0.1); frames++; }
    expect(frames).toBeLessThanOrEqual(5);
    expect(s.pos.distanceTo(v(path[3]!))).toBeLessThan(0.05);
  });

  it('never steps, lands at a man\'s height over the land and then walks', () => {
    const s = stand(plain);
    let crossed = -1;
    s.eye.arrive(plain, [leg], 45, (i) => { crossed = i; });
    expect(s.eye.position.distanceTo(v(path[0]!))).toBeLessThan(1e-9);
    const longest = s.run(4.6);
    /* 240 m and 150 m of height in four and a half seconds, eased at both ends: no frame over three metres (two and a half at
       the middle of the way), none at all at its ends */
    expect(longest).toBeLessThan(3);
    expect(crossed).toBe(0);
    expect(s.eye.arriving).toBe(false);
    expect(s.pos.distanceTo(v(path[3]!))).toBeLessThan(0.05);
    expect(s.pos.y).toBeCloseTo(32.8 + EYE, 1);
    /* and it is a walker again: W takes it forward at a pace, on the ground */
    const before = s.pos.clone();
    s.key('KeyW', true); s.run(2); s.key('KeyW', false);
    expect(s.pos.distanceTo(before)).toBeGreaterThan(1.5);
    expect(s.pos.y).toBeCloseTo(32.8 + EYE, 1);
  });

  it('a key on the way down hurries the leg and does not push the eye off it', () => {
    const s = stand(plain);
    s.eye.arrive(plain, [leg], 45, () => {});
    s.run(0.5);
    s.key('KeyW', true);
    s.run(0.5);
    /* five times faster since the key: 0.5 s + 2.5 s of the leg's 4.5 s */
    expect(s.pos.distanceTo(onCurve(3 / 4.5))).toBeLessThan(1.5);
    s.run(0.5); s.key('KeyW', false);
    expect(s.eye.arriving).toBe(false);
  });
});
