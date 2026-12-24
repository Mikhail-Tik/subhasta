/* field3d/shared/threshold.ts — the threshold: how the eye passes from one space of a place into the next through a door.

   A scene's spaces (a street, a yard, a room) are joined by doors: in each space a door is the spot where one stands to pass,
   and the space it opens (types/sandbox.ts RoomSpace.doors). Until now a step into a door flew the eye to the next space's
   first view — across the room, turned to that view's own aim, the light changed at a stroke. A man who walks into a house
   does none of that: he goes on through the doorway and stands a pace inside, looking where he was going (the author's word
   of 24 Dec 2026: «проработать возможность зайти внутрь»).

   The two sides of a door are its spot in this space and the spot of the door back in the next. Where they stand near one
   another on one floor (a hut's door, a carriage's step: under four and a half metres, a rise of a few steps) the eye walks
   through — a `step`. Where they are far apart or on different floors (a staircase, a passage through a building, another set
   of the scene) there is no way to walk that is drawn — a `passage`: the picture dissolves a little and the eye steps forward
   from the far door. Either way it ends beyond the far door, clear of it, so that the door does not take it back.

   Pure numbers: tests/threshold.test.ts. The place's engine does the walking (field3d/shared/eye.ts `cross`). */

/** One side of a door: where one stands to pass (the scene's metres, x east and z south) and the height of that space's floor. */
export interface DoorSide { at: readonly [number, number]; floor: number }

export interface Crossing {
  /** walked through, or a passage too long or too steep to walk */
  kind: 'step' | 'passage';
  /** where the eye ends: beyond the far door, at a man's height over that floor */
  to: [number, number, number];
  /** where it looks when it has come: on ahead, level */
  aim: [number, number, number];
  /** how long the walk takes, ms (a step); a passage has its own short time */
  ms: number;
  /** the far door's spot: the door that must not take the eye back until it has left it */
  far: [number, number];
}

/** a threshold is walked when its two sides are no farther apart than this, m, and no more than this much apart in height */
export const STEP_GAP = 4.5, STEP_RISE = 1.3;
/** how far beyond the far door the eye ends, m: clear of the door's own reach (0,8 m in a scene) */
export const BEYOND = 1.25;
/** a man's pace through a doorway, m/s */
const PACE = 1.25;

/** The way through a door. `eye` — where the eye stands now (x, z); `near` — the door stepped into; `far` — the door back in the
 *  next space, or null where the next space has none (then there is no threshold to walk: null, and the place shows the next
 *  space's own first view as it always did); `heading` — the way the eye looks now (radians, the eye's yaw: 0 looks to −z),
 *  used where the two sides stand on one spot and give no direction; `height` — the eye's height over a floor. */
export function crossingOf(eye: { x: number; z: number }, near: DoorSide, far: DoorSide | null, heading: number, height = 1.7): Crossing | null {
  if (!far) return null;
  let ux = far.at[0] - near.at[0], uz = far.at[1] - near.at[1];
  const gap = Math.hypot(ux, uz), rise = far.floor - near.floor;
  if (gap >= 0.4) { ux /= gap; uz /= gap; } else { ux = -Math.sin(heading); uz = -Math.cos(heading); }
  const x = far.at[0] + ux * BEYOND, z = far.at[1] + uz * BEYOND, y = far.floor + height;
  const walked = Math.hypot(x - eye.x, z - eye.z);
  const step = gap <= STEP_GAP && Math.abs(rise) <= STEP_RISE;
  return {
    kind: step ? 'step' : 'passage',
    to: [x, y, z], aim: [x + ux * 8, y, z + uz * 8],
    /* a pace of a walk, a little slower on steps; never a dash, never a crawl */
    ms: Math.round(Math.min(4200, Math.max(1100, ((walked + Math.abs(rise) * 1.5) / PACE) * 1000))),
    far: [far.at[0], far.at[1]],
  };
}

/** How the eye meets the light of the next space: stepping indoors from the open air it sees darker at first and opens
 *  (a factor under 1 that returns to 1); stepping out it is dazzled and closes (over 1, returning to 1). `since` — ms since
 *  the threshold; 1 when the two spaces are of one kind. */
export function adaptation(from: 'interior' | 'open', to: 'interior' | 'open', since: number): number {
  if (from === to || !(since >= 0)) return 1;
  const k = Math.exp(-since / 650);
  return to === 'interior' ? 1 - 0.3 * k : 1 + 0.38 * k;
}

/** a door's own reach, m: the eye that walks this near its spot steps into it */
export const REACH = 0.8;
/** …and the reach of a door one presses towards: a wall, a porch or a bench beside a door may hold the eye a pace short of its
 *  spot, and a man who keeps walking at a door he faces means to go in */
export const PRESS_REACH = 1.9, PRESS_SECONDS = 0.3;

/** The door the eye steps into: the nearest door within its reach; or, when the eye has been walking without getting on for
 *  `pressed` seconds, the nearest door within the wider reach that lies ahead of it (within some sixty degrees of where it
 *  looks: `heading` is the eye's yaw, 0 looks to −z). −1: none. `skip` — a door that keeps quiet (the one just come in by). */
export function doorStepped(doors: readonly { at: readonly [number, number] }[], eye: { x: number; z: number }, heading: number, pressed: number, skip = -1): number {
  let best = -1, bestD = Infinity;
  const fx = -Math.sin(heading), fz = -Math.cos(heading);
  for (let i = 0; i < doors.length; i++) {
    if (i === skip) continue;
    const dx = doors[i]!.at[0] - eye.x, dz = doors[i]!.at[1] - eye.z, d = Math.hypot(dx, dz);
    const near = d < REACH, ahead = pressed >= PRESS_SECONDS && d < PRESS_REACH && (dx * fx + dz * fz) / (d || 1) > 0.5;
    if ((near || ahead) && d < bestD) { best = i; bestD = d; }
  }
  return best;
}
