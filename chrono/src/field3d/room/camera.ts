/* field3d/room/camera.ts — the eye of a 1:1 scene: the shared eye (field3d/shared/eye.ts) in a room's space.

   The walking, the flight F, the walk to a click, the orbit about a thing and the arrival from the globe live in the shared eye;
   it knows of a place only its ground, where a body may not be and how high a flight may go. This file says those three things
   for a scene's space — a level floor, its walls and what stands in it, its ceiling (Bounds) — and keeps the names the scene's
   engine calls (field3d/room/index.ts). */

import type * as THREE from 'three';
import { createEye, EYE, type Terrain } from '../shared/eye';

export { EYE, spring, bezier, flightPath, flightHeight } from '../shared/eye';

/** A space's limits: walls, ceiling (a flight's top), obstacles [minX, maxX, minZ, maxZ, height?]; outdoors a flight may leave
 *  the walkable rectangle by `margin` metres. */
export interface Bounds { minX: number; maxX: number; minZ: number; maxZ: number; ceiling: number; blocks?: number[][]; margin?: number;
  /** the walking level of the space (a garden's lower parterre, a palace's main floor), metres; 0 if absent */
  floor?: number }

/** Out of an obstacle by the shortest way, with a margin of a body's half-width. */
export function pushOut(x: number, z: number, blocks: number[][] | undefined, margin = 0.3, y = EYE): [number, number] {
  for (const [x0 = 0, x1 = 0, z0 = 0, z1 = 0, top = 1e9] of blocks ?? []) {
    if (y > top + 0.6) continue;
    if (x <= x0 - margin || x >= x1 + margin || z <= z0 - margin || z >= z1 + margin) continue;
    const d = [x - (x0 - margin), x1 + margin - x, z - (z0 - margin), z1 + margin - z];
    const k = d.indexOf(Math.min(...d));
    if (k === 0) x = x0 - margin; else if (k === 1) x = x1 + margin; else if (k === 2) z = z0 - margin; else z = z1 + margin;
  }
  return [x, z];
}

/** A scene's space as the eye knows a place: its floor's level, its walls and blocks, its ceiling. Walking keeps within the walls;
 *  a flight may leave them by the space's margin; what stands on the floor turns a body aside while the eye is no higher than it. */
export function spaceTerrain(b: Bounds): Terrain {
  const floor = b.floor ?? 0, clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  return {
    ground: () => floor,
    ceiling: b.ceiling,
    hold(x, z, height, reach, solid = true) {
      const m = reach === 'fly' ? b.margin ?? 0 : 0;
      const cx = clamp(x, b.minX - m, b.maxX + m), cz = clamp(z, b.minZ - m, b.maxZ + m);
      return solid ? pushOut(cx, cz, b.blocks, 0.3, height) : [cx, cz];
    },
  };
}

type Eye = ReturnType<typeof createEye>;
type Legs = Parameters<Eye['arrive']>[1];
/** The shared eye with a space given as its Bounds, as the scene's engine has always called it. */
export type RoomEye = Omit<Eye, 'enter' | 'start' | 'arrive' | 'setTerrain' | 'cross'> & {
  /** a new space: its walls, its ceiling; the eye flies to its first pose */
  enter(b: Bounds, eye: THREE.Vector3, aim: THREE.Vector3, lens: number, hover?: boolean): void;
  /** the first frame of a visit: the eye starts a few metres back and comes forward (no cut into the scene) */
  start(b: Bounds, eye: THREE.Vector3, aim: THREE.Vector3, lens: number): void;
  /** the arrival from the globe (field3d/room/arrival.ts): the legs flown one after another */
  arrive(b: Bounds, legs: Legs, lens: number, crossed: (index: number) => void): void;
  /** through a doorway on foot into the next space: a straight walk at a man's pace, looking on ahead */
  cross(b: Bounds, to: THREE.Vector3, aim: THREE.Vector3, ms: number): void;
  /** a space's limits without a flight: the eye has walked into it on its own (the arrival's threshold) */
  setBounds(b: Bounds): void;
};

export function roomCamera(canvas: HTMLCanvasElement, signal: AbortSignal): RoomEye {
  const eye = createEye(canvas, signal);
  /* until a space is entered: a small room, as before */
  eye.setTerrain(spaceTerrain({ minX: -5, maxX: 5, minZ: -5, maxZ: 5, ceiling: 3 }));
  /* the eye's own handle stays the prototype: its getters (flying, arriving, descended, dragged…) go on reading its state */
  const room = Object.create(eye) as RoomEye;
  room.enter = (b, at, aim, lens, hover) => eye.enter(spaceTerrain(b), at, aim, lens, hover);
  room.start = (b, at, aim, lens) => eye.start(spaceTerrain(b), at, aim, lens);
  room.arrive = (b, legs, lens, crossed) => eye.arrive(spaceTerrain(b), legs, lens, crossed);
  room.cross = (b, to, aim, ms) => eye.cross(spaceTerrain(b), to, aim, ms);
  room.setBounds = (b) => eye.setTerrain(spaceTerrain(b));
  return room;
}
