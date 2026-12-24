/* The threshold (field3d/shared/threshold.ts; task F-32): how the eye passes through a door of a 1:1 scene — walked where the two
   sides of the door stand together, a short passage where they do not — and how it meets the next space's light. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEYOND, PRESS_REACH, REACH, STEP_GAP, STEP_RISE, adaptation, crossingOf, doorStepped } from '../src/field3d/shared/threshold';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

const src = (file: string): string => readFileSync(join(__dirname, '..', 'src', file), 'utf8');

describe('through a doorway', () => {
  /* a hut's door: the street side at (0, 2), the inner side at (0, 0.7) — one floor */
  const street = { at: [0, 2] as const, floor: 0 }, inside = { at: [0, 0.7] as const, floor: 0 };

  it('a threshold whose sides stand together is walked: the eye ends a pace beyond the far door, looking on the way it went', () => {
    const c = crossingOf({ x: 0.3, z: 2.6 }, street, inside, 0)!;
    expect(c.kind).toBe('step');
    expect(c.to[0]).toBeCloseTo(0, 6); expect(c.to[2]).toBeCloseTo(0.7 - BEYOND, 6); expect(c.to[1]).toBeCloseTo(1.7, 6);
    /* it looks on ahead (to −z here), level — not at the room's own first view */
    expect(c.aim[2]).toBeLessThan(c.to[2] - 7); expect(c.aim[1]).toBe(c.to[1]);
    /* clear of the far door's reach (0,8 m): the door does not take it back */
    expect(Math.hypot(c.to[0] - inside.at[0], c.to[2] - inside.at[1])).toBeGreaterThan(1.1);
    expect(c.far).toEqual([0, 0.7]);
  });

  it('at a man\'s pace: neither a dash nor a crawl', () => {
    const c = crossingOf({ x: 0.3, z: 2.6 }, street, inside, 0)!;
    const walked = Math.hypot(c.to[0] - 0.3, c.to[2] - 2.6);
    expect(walked / (c.ms / 1000)).toBeGreaterThan(0.9); expect(walked / (c.ms / 1000)).toBeLessThan(2.2);
    /* right at the door a short way still takes over a second; a long threshold never more than a few */
    expect(crossingOf({ x: 0, z: 0.9 }, { at: [0, 1], floor: 0 }, { at: [0, 0.4], floor: 0 }, 0)!.ms).toBeGreaterThanOrEqual(1100);
    expect(crossingOf({ x: 0, z: 9 }, { at: [0, 4.4], floor: 0 }, { at: [0, 0], floor: 0 }, 0)!.ms).toBeLessThanOrEqual(4200);
  });

  it('a few steps down are walked, slower; a staircase or a long way is a passage', () => {
    const car = crossingOf({ x: 0, z: 0 }, { at: [0, 0.5], floor: 0 }, { at: [2.8, 0.5], floor: -1.15 }, 0)!;   /* down from a carriage */
    expect(car.kind).toBe('step'); expect(car.to[1]).toBeCloseTo(-1.15 + 1.7, 6);
    expect(car.ms).toBeGreaterThan(crossingOf({ x: 0, z: 0 }, { at: [0, 0.5], floor: 0 }, { at: [2.8, 0.5], floor: 0 }, 0)!.ms);
    expect(crossingOf({ x: 0, z: 0 }, { at: [0, 0], floor: 0 }, { at: [6.6, 0], floor: 5.2 }, 0)!.kind).toBe('passage');       /* up to a gallery */
    expect(crossingOf({ x: 0, z: 0 }, { at: [0, 0], floor: 0 }, { at: [205, 10], floor: 0 }, 0)!.kind).toBe('passage');       /* another set */
    expect(crossingOf({ x: 0, z: 0 }, { at: [0, 0], floor: 0 }, { at: [STEP_GAP, 0], floor: STEP_RISE }, 0)!.kind).toBe('step');
    /* a passage too ends beyond the far door, looking on */
    const p = crossingOf({ x: 0, z: 0 }, { at: [0, 0], floor: 0 }, { at: [18.5, 0], floor: -6.5 }, 0)!;
    expect(p.to[0]).toBeCloseTo(18.5 + BEYOND, 6); expect(p.to[1]).toBeCloseTo(-6.5 + 1.7, 6); expect(p.aim[0]).toBeGreaterThan(p.to[0] + 7);
  });

  it('two sides on one spot give no direction: the eye goes on the way it looks; no door back — no threshold', () => {
    /* looking east (a yaw of −90°): on to +x */
    const c = crossingOf({ x: 0, z: 0 }, { at: [1, 0], floor: 0 }, { at: [1.1, 0], floor: 0 }, -Math.PI / 2)!;
    expect(c.kind).toBe('step'); expect(c.to[0]).toBeCloseTo(1.1 + BEYOND, 5); expect(c.to[2]).toBeCloseTo(0, 5);
    expect(crossingOf({ x: 0, z: 0 }, street, null, 0)).toBeNull();
  });
});

describe('the eye meets the next light', () => {
  it('indoors from the open air: darker at first, then it opens; out of doors: dazzled, then it closes', () => {
    expect(adaptation('open', 'interior', 0)).toBeCloseTo(0.7, 6);
    expect(adaptation('interior', 'open', 0)).toBeCloseTo(1.38, 6);
    let was = adaptation('open', 'interior', 0);
    for (let t = 100; t <= 4000; t += 100) { const now = adaptation('open', 'interior', t); expect(now).toBeGreaterThan(was); expect(now).toBeLessThanOrEqual(1); was = now; }
    expect(Math.abs(adaptation('interior', 'open', 4000) - 1)).toBeLessThan(0.004);
  });
  it('from room to room, and from yard to street, the eye has nothing to get used to', () => {
    expect(adaptation('interior', 'interior', 0)).toBe(1);
    expect(adaptation('open', 'open', 300)).toBe(1);
  });
});

describe('the doors of the scenes', async () => {
  const scenes = await Promise.all(Object.values(ROOM_SCENES).map((load) => load()));
  it('every door has a door back, so every door is a threshold; most are walked', () => {
    let step = 0, passage = 0;
    for (const s of scenes) {
      const by = new Map(s.spaces.map((x) => [x.id, x]));
      for (const a of s.spaces) for (const d of a.doors) {
        const b = by.get(d.to), back = b?.doors.find((q) => q.to === a.id);
        expect(back, `${s.id}: ${a.id} → ${d.to} has a door back`).toBeTruthy();
        const c = crossingOf({ x: d.at[0], z: d.at[1] }, { at: d.at, floor: a.floor ?? 0 }, { at: back!.at, floor: b!.floor ?? 0 }, 0)!;
        if (c.kind === 'step') {
          step++;
          /* a walked threshold ends inside the next space's limits, or within a pace of them (the eye is held to them) */
          const [x0, x1, z0, z1] = b!.bounds, m = b!.kind === 'interior' ? 1.6 : 31;
          expect(c.to[0] > x0 - m && c.to[0] < x1 + m && c.to[2] > z0 - m && c.to[2] < z1 + m, `${s.id}: ${a.id} → ${d.to} ends in the space`).toBe(true);
        } else passage++;
      }
    }
    expect(step).toBeGreaterThan(passage);
    expect(step + passage).toBeGreaterThan(100);
  });
});

describe('the scene engine walks through its doors', () => {
  const room = src('field3d/room/index.ts'), eye = src('field3d/shared/eye.ts');
  it('a step into a door is a crossing, not a flight to the next space\'s first view', () => {
    expect(room).toMatch(/const i = doorStepped\(here\.doors, camera\.position, eye\.yaw, pressed, quiet \? [^;]+;\s+if \(i >= 0\) \{ doorAt = now; pressed = 0; through\(here, here\.doors\[i\]!, now\); \}/);
    expect(room).toMatch(/if \(c\.kind === 'step'\) \{\s+eye\.cross\(boundsOf\(next\.id\), to, aim, c\.ms\);/);
    /* the walk is straight and has the pace it was given: no lift, no hop */
    expect(eye).toMatch(/cross\(t: Terrain, to: THREE\.Vector3, aim: THREE\.Vector3, ms: number\) \{[\s\S]{0,420}path = \[pos\.clone\(\), pos\.clone\(\)\.lerp\(to, 1 \/ 3\), pos\.clone\(\)\.lerp\(to, 2 \/ 3\), to\.clone\(\)\];\s+span = host\.reduced\(\) \? 380 : ms;/);
  });
  it('the scene takes the next space in the doorway, and the door the eye came in by keeps quiet until it has left it', () => {
    expect(room).toMatch(/pass = \{ at: now \+ \(paused \? 0 : c\.ms \* 0\.5\), space: d\.to, far: c\.far \};/);
    expect(room).toMatch(/if \(pass && now >= pass\.at\) \{[\s\S]{0,260}commit\(\{ \.\.\.state, space: p\.space \}, false\);\s+quiet = \{ space: p\.space, at: p\.far \};/);
    expect(room).toMatch(/if \(pass && next\.space !== state\.space\) pass = null;/);
  });
  it('a passage dissolves a little — never to black — and the light is met, not switched', () => {
    expect(room).toMatch(/canvas\.animate\(\[\{ opacity: 0\.3 \}, \{ opacity: 1 \}\], \{ duration: 640, easing: 'ease-out' \}\)/);
    expect(room).toMatch(/renderer\.toneMappingExposure = 1\.2 \* \(1 \+ \(opened - 1\) \* \(1 - handK\)\) \* meets;/);
    /* a door with no door back still shows the next space's own first view */
    expect(room).toMatch(/if \(!c\) \{ commit\(\{ \.\.\.state, space: d\.to \}\); return; \}/);
  });
});

describe('stepping into a door', () => {
  const doors = [{ at: [4.6, -9.7] as const }, { at: [-20, 3] as const }];
  it('within its reach a door is stepped into, whichever way one looks', () => {
    expect(doorStepped(doors, { x: 5.2, z: -9.5 }, 0, 0)).toBe(0);
    expect(doorStepped(doors, { x: 4.6 + REACH + 0.05, z: -9.7 }, 0, 0)).toBe(-1);
  });
  it('a porch holds the walker a pace short: pressing on at the door he faces is a step into it', () => {
    const eye = { x: 5.78, z: -9.7 }, west = Math.PI / 2;      /* looking to −x: the door is ahead, 1,18 m off */
    expect(doorStepped(doors, eye, west, 0)).toBe(-1);         /* walking past, not held */
    expect(doorStepped(doors, eye, west, 0.1)).toBe(-1);       /* held for an instant only */
    expect(doorStepped(doors, eye, west, 0.35)).toBe(0);       /* held, and still walking at it */
    expect(doorStepped(doors, eye, -Math.PI / 2, 0.5)).toBe(-1);   /* pressing at a wall with the door behind his back */
    expect(doorStepped(doors, { x: 4.6 + PRESS_REACH + 0.1, z: -9.7 }, west, 1)).toBe(-1);   /* too far to be meant */
  });
  it('the door just come in by keeps quiet', () => {
    expect(doorStepped(doors, { x: 5.0, z: -9.7 }, Math.PI / 2, 1, 0)).toBe(-1);
  });
});
