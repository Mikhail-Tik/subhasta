/* field3d/room/arrival.ts — how the eye comes into a 1:1 scene from the globe: out of the haze at a bird's height, down a long
   curve onto the place where one stands, and, when the scene opens in a room, across the yard and in through its door.

   Pure functions of the scene's data (no renderer, no DOM): tested in tests/arrival.test.ts. The path never passes through a
   building: it is chosen among bearings around the landing place by sampling it against the fabric's volumes (its parts and the
   large features of a palace), and comes straight down only when no bearing is clear. The camera flies the legs
   (field3d/room/camera.ts `arrive`); the engine switches the space when a leg crosses a threshold (field3d/room/index.ts). */

import type { FabricPart, Feature, Figure, RoomScene, RoomSpace } from '../../types/sandbox';
import { EYE } from './camera';

export type P3 = [number, number, number];

/** One leg of the arrival: a cubic Bézier for the eye, where the eye looks at its start and at its end, its length in ms. */
export interface Leg { path: [P3, P3, P3, P3]; look: [P3, P3]; ms: number }

export interface ArrivalPlan {
  /** the outdoor space the eye comes down into */
  land: string;
  /** the room the eye then walks into (the scene's opening space), or null when it opens outdoors */
  then: string | null;
  legs: Leg[];
  /** the threshold crossings: at the end of leg `at` the eye stands inside `space` */
  crossings: { at: number; space: string }[];
  /** the height the descent starts from, metres above the landing place */
  height: number;
}

/** A volume the eye must not pass through: an oriented box (centre of its base, half sizes, turn in degrees, height). */
export interface Volume { x: number; z: number; hw: number; hd: number; y0: number; y1: number; turn: number }

const D2R = Math.PI / 180;

/** The fabric's solid volumes: buildings, walls, towers, hills; not the ground's slabs or the water. */
export function volumesOf(scene: RoomScene): Volume[] {
  const out: Volume[] = [];
  for (const p of scene.fabric.parts) {
    const v = partVolume(p);
    if (v) out.push(v);
  }
  for (const f of scene.fabric.features ?? []) {
    const v = featureVolume(f);
    if (v) out.push(v);
  }
  return out;
}

function partVolume(p: FabricPart): Volume | null {
  const [w, h, d] = p.size;
  if (p.material === 'water') return null;
  /* a slab of ground, a floor, a road: thin and wide */
  if (h <= 0.6 && Math.max(w, d) > 6) return null;
  if (h <= 0.25) return null;
  let top = p.at[1] + h;
  const dress = p.dress;
  if (dress && dress.roof && dress.roof !== 'none' && dress.roof !== 'flat') top += Math.min(w, d) * (dress.roof === 'tent' ? 0.9 : 0.55);
  if (dress?.crenels) top += 1;
  return { x: p.at[0], z: p.at[2], hw: w / 2, hd: d / 2, y0: p.at[1], y1: top, turn: p.turn ?? 0 };
}

function featureVolume(f: Feature): Volume | null {
  if (f.kind === 'facade') {
    const storeys = f.storeys.reduce((s, x) => s + x.height, 0);
    const top = f.at[1] + f.plinth + storeys + f.cornice.height + (f.attic ?? 0) + (f.balustrade ? 1.2 : 0);
    return { x: f.at[0], z: f.at[2], hw: f.length / 2 + 1, hd: f.depth / 2 + 1, y0: f.at[1], y1: top, turn: f.turn ?? 0 };
  }
  if (f.kind === 'roof') {
    const lantern = f.lantern ? f.lantern.height + f.lantern.capHeight : 0;
    return { x: f.at[0], z: f.at[2], hw: f.length / 2 + (f.overhang ?? 0.5), hd: f.depth / 2 + (f.overhang ?? 0.5), y0: f.at[1], y1: f.at[1] + f.height + lantern + (f.finial ?? 0), turn: f.turn ?? 0 };
  }
  if (f.kind === 'obelisk') return { x: f.at[0], z: f.at[2], hw: f.base / 2, hd: f.base / 2, y0: f.at[1], y1: f.at[1] + f.height, turn: 0 };
  return null;
}

/** Is a point inside a volume, grown by a margin? */
export function inside(v: Volume, x: number, y: number, z: number, margin = 1.2): boolean {
  if (y < v.y0 - margin || y > v.y1 + margin) return false;
  const t = -v.turn * D2R, dx = x - v.x, dz = z - v.z;
  const lx = dx * Math.cos(t) + dz * Math.sin(t), lz = -dx * Math.sin(t) + dz * Math.cos(t);
  return Math.abs(lx) < v.hw + margin && Math.abs(lz) < v.hd + margin;
}

/** The point at u (0..1) of a cubic Bézier, as plain numbers. */
export function bez(p: [P3, P3, P3, P3], u: number): P3 {
  const s = 1 - u, a = s * s * s, b = 3 * s * s * u, c = 3 * s * u * u, d = u * u * u;
  return [0, 1, 2].map((i) => a * p[0][i]! + b * p[1][i]! + c * p[2][i]! + d * p[3][i]!) as P3;
}

/** Does a path keep clear of every volume? The last few metres before the landing are not checked: the eye stands there. */
export function clear(path: [P3, P3, P3, P3], volumes: Volume[], samples = 48): boolean {
  for (let i = 0; i < samples; i++) {
    const u = (i / samples) * 0.96;
    const [x, y, z] = bez(path, u);
    for (const v of volumes) if (inside(v, x, y, z)) return false;
  }
  return true;
}

/** The descent onto a point: from `height` metres up and back along a bearing, falling steeply and levelling out at the eye.
 *  `bearing` is the direction (radians, 0 = −z, clockwise as seen from above… in the scene's axes: x = sin, z = −cos) the eye
 *  comes FROM, measured from the landing place. */
export function descent(land: P3, bearing: number, height: number): [P3, P3, P3, P3] {
  const bx = Math.sin(bearing), bz = -Math.cos(bearing), back = height * 0.95;
  const at = (k: number, up: number): P3 => [land[0] + bx * back * k, land[1] + up, land[2] + bz * back * k];
  return [at(1, height), at(0.52, height * 0.5), at(0.16, Math.min(height * 0.05, 3.2)), [...land]];
}

const outdoors = (s: RoomSpace) => s.kind !== 'interior';
const centre = (s: RoomSpace): [number, number] => [(s.bounds[0] + s.bounds[1]) / 2, (s.bounds[2] + s.bounds[3]) / 2];
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** The height the descent starts from: a bird's height over a square, higher over a wide river bank, lower in a narrow yard. */
export function arrivalHeight(space: RoomSpace): number {
  const span = Math.max(space.bounds[1] - space.bounds[0], space.bounds[3] - space.bounds[2]);
  return clamp(Math.min(space.ceiling * 0.8, 38 + span * 0.35), 36, 110);
}

/** The rooms one passes through from a yard or a street to `target`, by the scene's doors (the nearest outdoor space first). */
export function doorway(scene: RoomScene, target: string): RoomSpace[] | null {
  const by = new Map(scene.spaces.map((s) => [s.id, s]));
  const from = new Map<string, string>();
  const queue = [target], seen = new Set(queue);
  /* backwards from the room: which space has a door into it */
  while (queue.length) {
    const id = queue.shift()!;
    const here = by.get(id);
    if (!here) continue;
    if (outdoors(here)) {
      const chain: RoomSpace[] = [here];
      let at = id;
      while (at !== target) { at = from.get(at)!; chain.push(by.get(at)!); }
      return chain;
    }
    for (const s of scene.spaces) if (!seen.has(s.id) && s.doors.some((d) => d.to === id)) { seen.add(s.id); from.set(s.id, id); queue.push(s.id); }
  }
  return null;
}

/** The plan of an arrival into `target` (a space id of the scene), or null when the scene has no sky to come down from (rooms
 *  only, with no yard or street that opens into them). `reduced`: a reader who asked for less motion gets short glides. */
export function planArrival(scene: RoomScene, target: string, reduced = false, onto?: { at: P3; aim: P3 }): ArrivalPlan | null {
  const S = scene.spaces.find((s) => s.id === target) ?? scene.spaces[0]!;
  const chain = outdoors(S) ? [S] : doorway(scene, S.id);
  if (!chain) return null;
  const volumes = volumesOf(scene);
  const land = chain[0]!;
  const mid = (a: P3, b: P3, k: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  let point: P3, aim: P3;
  /* the hops after landing: to the door, across the threshold, on to the room's first pose */
  const after: Leg[] = [];
  const crossings: { at: number; space: string }[] = [];
  if (chain.length === 1) {
    /* `onto`: a view of the outdoor space to come down onto in place of its own (a descent's rung, ui/ladders.ts), so that the eye
       does not land at the space's pose and then fly on to the view */
    point = onto ? [...onto.at] : [...S.eye]; aim = onto ? [...onto.aim] : [...S.aim];
  } else {
    const firstRoom = chain[1]!, door = land.doors.find((d) => d.to === firstRoom.id)!;
    /* the door's outward side: from the room's middle towards the door, along the nearer axis of the room's wall */
    const [cx, cz] = centre(firstRoom), dx = door.at[0] - cx, dz = door.at[1] - cz;
    const nearX = Math.min(Math.abs(door.at[0] - firstRoom.bounds[0]), Math.abs(door.at[0] - firstRoom.bounds[1]));
    const nearZ = Math.min(Math.abs(door.at[1] - firstRoom.bounds[2]), Math.abs(door.at[1] - firstRoom.bounds[3]));
    const n: [number, number] = nearX < nearZ ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1];
    const y = (land.floor ?? 0) + EYE;
    point = [clamp(door.at[0] + n[0] * 2.4, land.bounds[0], land.bounds[1]), y, clamp(door.at[1] + n[1] * 2.4, land.bounds[2], land.bounds[3])];
    aim = [door.at[0], y - 0.1, door.at[1]];
    let here: P3 = point, look: P3 = aim;
    for (let i = 1; i < chain.length; i++) {
      const prev = chain[i - 1]!, room = chain[i]!, d = prev.doors.find((x) => x.to === room.id)!;
      const ry = (room.floor ?? 0) + EYE;
      /* where one stands just inside: the room's own door point back, or a step in from its wall */
      const back = room.doors.find((x) => x.to === prev.id);
      const [rx, rz] = centre(room), len = Math.hypot(rx - d.at[0], rz - d.at[1]) || 1;
      const inside: P3 = back ? [back.at[0], ry, back.at[1]]
        : [clamp(d.at[0] + ((rx - d.at[0]) / len) * 1.2, room.bounds[0] + 0.3, room.bounds[1] - 0.3), ry, clamp(d.at[1] + ((rz - d.at[1]) / len) * 1.2, room.bounds[2] + 0.3, room.bounds[3] - 0.3)];
      /* At a second threshold the eye reaches the near door point. Look
         through the opening to its other side. Aiming at the near point
         itself tipped the camera vertically down onto the boards at Fili. */
      if (i > 1) {
        const at: P3 = [d.at[0], (prev.floor ?? 0) + EYE, d.at[1]];
        const across: P3 = [inside[0], ry - 0.1, inside[2]];
        if (Math.hypot(across[0] - at[0], across[2] - at[2]) < 0.3) {
          across[0] = rx;
          across[2] = rz;
        }
        after.push({ path: [here, mid(here, at, 1 / 3), mid(here, at, 2 / 3), at], look: [look, across], ms: reduced ? 400 : 1300 });
        here = at; look = across;
      }
      const next: P3 = i === chain.length - 1 ? [...room.aim] : [rx, ry - 0.2, rz];
      after.push({ path: [here, mid(here, inside, 1 / 3), mid(here, inside, 2 / 3), inside], look: [look, next], ms: reduced ? 400 : 1700 });
      crossings.push({ at: after.length, space: room.id });
      here = inside; look = next;
    }
    /* on to the room's own first pose, the path held under its ceiling */
    const e = S.eye, lift = Math.min(S.ceiling - 0.4, Math.max(here[1], e[1]) + 0.2);
    const b = mid(here, e, 1 / 3), c = mid(here, e, 2 / 3);
    b[1] = c[1] = lift;
    after.push({ path: [here, b, c, [...e]], look: [look, [...S.aim]], ms: reduced ? 400 : 1500 });
  }
  /* the walk in from the door keeps a step's width from everyone standing or sitting in its rooms (board A-17): the eye never goes
     through a person's head on its way to the first pose */
  const rooms = new Set(chain.slice(1).map((r) => r.id));
  const still = [...(scene.people ?? []).filter((f) => rooms.has(f.space) && !f.path?.length), ...postsOf(scene, chain.slice(1))];
  /* a leg that crosses a threshold stays straight: bent, it would cut the door's jamb */
  const through = new Set(crossings.map((c) => c.at - 1));
  for (let i = 0; i < after.length; i++) if (!through.has(i)) after[i] = { ...after[i]!, path: around(after[i]!.path, still, scene) };
  const height = arrivalHeight(land);
  /* the eye comes from behind the place it lands on (the scene ahead of it as it comes down); if that way is blocked, the nearest
     clear bearing round about; if none, straight down */
  const ahead = Math.atan2(aim[0] - point[0], -(aim[2] - point[2]));
  const offsets = [0, 30, -30, 60, -60, 95, -95, 135, -135, 180];
  let path: [P3, P3, P3, P3] | null = null;
  for (const o of offsets) {
    const p = descent(point, ahead + Math.PI + o * D2R, height);
    if (clear(p, volumes)) { path = p; break; }
  }
  if (!path) path = [[point[0], point[1] + height, point[2]], [point[0], point[1] + height * 0.5, point[2]], [point[0], point[1] + 2.5, point[2]], [...point]];
  /* at the start the eye looks at the ground a little ahead of where it will land; at the end, where the space looks */
  const fx = Math.sin(ahead), fz = -Math.cos(ahead);
  const first: P3 = [point[0] + fx * height * 0.25, land.floor ?? 0, point[2] + fz * height * 0.25];
  const legs: Leg[] = [{ path, look: [first, aim], ms: reduced ? 700 : Math.round(clamp(3800 + height * 22, 4400, 6200)) }, ...after];
  /* a crossing ends the leg before it: indices count from the sky's leg */
  return { land: land.id, then: chain.length > 1 ? S.id : null, legs, crossings: crossings.map((c) => ({ at: c.at, space: c.space })), height };
}

/** How near the walking eye may pass a person who stands or sits (metres, on the floor plan). */
export const PERSON_CLEAR = 0.7;

/** A leg's path bent so that no point of it passes nearer than `PERSON_CLEAR` to a still person below the eye's height: the two
 *  middle handles are pushed sideways, away from the nearest one, a few times over; the ends stay where they are (a door, a pose). */
export function around(path: [P3, P3, P3, P3], people: readonly Figure[], scene?: RoomScene): [P3, P3, P3, P3] {
  const out = path.map((p) => [...p] as P3) as [P3, P3, P3, P3];
  const within = (f: Figure) => {
    const sp = scene?.spaces.find((s) => s.id === f.space);
    return sp ? sp.bounds : null;
  };
  for (let pass = 0; pass < 16; pass++) {
    let worst: { f: Figure; d: number; u: number; x: number; z: number; r: number } | null = null;
    for (let k = 2; k <= 46; k++) {
      const u = k / 48, [x, y, z] = bez(out, u);
      for (const f of people) {
        if (y > (f.height ?? 1.75) + 0.25) continue;
        const d = Math.hypot(x - f.at[0], z - f.at[1]);
        const r = PERSON_CLEAR + ((f as Figure & { clear?: number }).clear ?? 0);
        if (d < r && (!worst || d - r < worst.d - worst.r)) worst = { f, d, u, x, z, r };
      }
    }
    if (!worst) break;
    /* sideways to the leg, on the side away from the person */
    const [a, , , b] = out, lx = b[0] - a[0], lz = b[2] - a[2], len = Math.hypot(lx, lz) || 1;
    let nx = -lz / len, nz = lx / len;
    if ((worst.x - worst.f.at[0]) * nx + (worst.z - worst.f.at[1]) * nz < 0) { nx = -nx; nz = -nz; }
    const push = (worst.r - worst.d + 0.15) * 1.6, bounds = within(worst.f);
    for (const [i, w] of [[1, 1 - worst.u], [2, worst.u]] as const) {
      const h = out[i];
      h[0] += nx * push * (0.5 + w); h[2] += nz * push * (0.5 + w);
      if (bounds) { h[0] = clamp(h[0], bounds[0] + 0.2, bounds[1] - 0.2); h[2] = clamp(h[2], bounds[2] + 0.2, bounds[3] - 0.2); }
    }
  }
  if (margin(out, people) >= 0) return out;
  /* still too near (a row of columns crossed on the slant): the leg through the best of a grid of waypoints round its middle, the
     one that keeps the widest berth of everyone and every column, inside the leg's rooms */
  const [a, , , d] = path, lx = d[0] - a[0], lz = d[2] - a[2], len = Math.hypot(lx, lz) || 1, nx = -lz / len, nz = lx / len;
  /* the room the leg runs in: the one that holds both its ends (a leg that crosses a threshold is never bent) */
  const holds = (b: readonly number[], p: P3) => p[0] >= b[0]! - 0.6 && p[0] <= b[1]! + 0.6 && p[2] >= b[2]! - 0.6 && p[2] <= b[3]! + 0.6;
  const box = scene?.spaces.filter((sp) => sp.kind === 'interior' && holds(sp.bounds, a) && holds(sp.bounds, d)).map((sp) => sp.bounds) ?? [];
  if (scene && !box.length) return out;
  const ok = (x: number, z: number) => !box.length || box.some((b) => x > b[0] + 0.3 && x < b[1] - 0.3 && z > b[2] + 0.3 && z < b[3] - 0.3);
  let best = out, bestM = margin(out, people);
  for (let t = 0.25; t <= 0.75; t += 0.05) for (let o = -4; o <= 4; o += 0.25) {
    const w: P3 = [a[0] + lx * t + nx * o, (a[1] + d[1]) / 2 + 0.1, a[2] + lz * t + nz * o];
    if (!ok(w[0], w[2])) continue;
    /* a cubic whose two handles meet at q passes through w at its middle: B(½) = (a + 6q + d) / 8 */
    const q: P3 = [(8 * w[0] - a[0] - d[0]) / 6, w[1], (8 * w[2] - a[2] - d[2]) / 6];
    const c: [P3, P3, P3, P3] = [[...a], [...q], [...q], [...d]];
    const m = margin(c, people);
    if (m > bestM) { best = c; bestM = m; }
  }
  return best;
}

/** The narrowest berth a leg gives anyone below the eye: distance less clearance, metres (negative: too near). */
function margin(path: [P3, P3, P3, P3], people: readonly Figure[]): number {
  let m = Infinity;
  for (let k = 2; k <= 46; k++) {
    const [x, y, z] = bez(path, k / 48);
    for (const f of people) {
      if (y > (f.height ?? 1.75) + 0.25) continue;
      m = Math.min(m, Math.hypot(x - f.at[0], z - f.at[1]) - PERSON_CLEAR - ((f as Figure & { clear?: number }).clear ?? 0));
    }
  }
  return m;
}

/** The columns standing in the rooms the eye walks through (board A-21): a column, a slim cylinder, each column of a colonnade —
 *  as still «figures» at their centres, their clearance grown by their radius, for `around`. */
export function postsOf(scene: RoomScene, rooms: readonly RoomSpace[]): Figure[] {
  const out: Figure[] = [];
  const inRoom = (x: number, z: number) => rooms.find((r) => x > r.bounds[0] - 0.5 && x < r.bounds[1] + 0.5 && z > r.bounds[2] - 0.5 && z < r.bounds[3] + 0.5);
  const add = (x: number, z: number, d: number, top: number, i: string) => {
    const r = inRoom(x, z);
    /* a column is passed closer than a person: its radius and 0.45 m (the clearance is PERSON_CLEAR + clear) */
    if (r && top > 1.2) out.push({ id: `post-${i}`, space: r.id, pose: 'stand', at: [x, z], height: top, clear: d / 2 + 0.45 - PERSON_CLEAR } as unknown as Figure);
  };
  scene.fabric.parts.forEach((p, k) => {
    const [L, H, D] = p.size;
    if (p.kind === 'column' || (p.kind === 'cylinder' && L <= 1.6 && H > 2)) add(p.at[0], p.at[2], L, p.at[1] + H, `${k}`);
    else if (p.kind === 'colonnade') {
      const n = Math.max(2, p.count ?? Math.round((L - D) / (3 * D)) + 1), a = (p.turn ?? 0) * D2R, c = Math.cos(a), sn = Math.sin(a);
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + D * 0.75 + (i * (L - 1.5 * D)) / (n - 1);
        add(p.at[0] + x * c, p.at[2] - x * sn, D, p.at[1] + H, `${k}-${i}`);
      }
    }
  });
  return out;
}

