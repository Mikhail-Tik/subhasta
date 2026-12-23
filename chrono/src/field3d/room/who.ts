/* field3d/room/who.ts — who stands under a touch: the figure of a 1:1 scene that a ray from the eye falls on first.

   The people of a scene are one mesh posed in its shader (people.ts), so a ray cannot be cast at them as at a thing. But where
   each stands at a second is a function of the scene's time alone (gait.ts `placeAt`), and a standing or a sitting figure is, for
   a touch, a post of its own height: the ray is met with that post. Pure functions, no renderer (tests/who.test.ts); the scene
   casts the ray and shows the figure's card (index.ts, ui.ts). The clock is not stopped: the figure walks on, the card stays. */

import type { Figure } from '../../types/sandbox';
import { placeAt } from './gait';

interface V3 { x: number; y: number; z: number }

/** A figure as a touch meets it at a second: a post on its feet — its axis, its foot and its crown, its half width. */
export interface Post { figure: Figure; x: number; z: number; y0: number; y1: number; r: number }

/** how much of its height a figure keeps in its pose: seated at a table, at the oars, on its knees */
const SHARE: Partial<Record<Figure['pose'], number>> = { sit: 0.78, write: 0.78, row: 0.7, pray: 0.72 };
/** a touch is wider than a shoulder: a finger on a small screen must find a man six metres off */
const HALF_WIDTH = 0.36;
/** and far off a figure is a target no narrower than this share of its distance — a little over half a degree to each side, a
 *  dozen pixels on a wide screen: a man across a square is found by a finger as one across a room is */
const HALF_ANGLE = 0.011;

/** Where a figure stands at the scene's second `t`; `level` is the height of its space's floor over the scene's zero. */
export function postOf(figure: Figure, t: number, level = 0): Post {
  const p = placeAt(figure, t), y0 = level - (figure.depth ?? 0);
  return { figure, x: p.x, z: p.z, y0, y1: y0 + (figure.height ?? 1.68) * (SHARE[figure.pose] ?? 1), r: HALF_WIDTH };
}

/** How far along a ray (a unit `dir` from `origin`) it meets a post: its side, or its crown from above. Infinity — it misses. */
export function meets(post: Post, origin: V3, dir: V3): number {
  const ox = origin.x - post.x, oz = origin.z - post.z;
  const a = dir.x * dir.x + dir.z * dir.z;
  if (a > 1e-9) {
    const b = ox * dir.x + oz * dir.z, c = ox * ox + oz * oz - post.r * post.r, disc = b * b - a * c;
    if (disc < 0) return Infinity;
    const root = Math.sqrt(disc), near = (-b - root) / a, far = (-b + root) / a;
    if (far < 0) return Infinity;
    /* the side, where the ray comes into the post's round at the figure's height */
    if (near >= 0) { const y = origin.y + dir.y * near; if (y >= post.y0 && y <= post.y1) return near; }
    /* over its head looking down (or from inside its round): the crown, if the ray comes down through it within the round */
    if (dir.y < -1e-9) {
      const top = (post.y1 - origin.y) / dir.y;
      if (top >= Math.max(0, near) && top <= far) return top;
    }
    return Infinity;
  }
  /* straight down or up: inside the round or not at all */
  if (ox * ox + oz * oz > post.r * post.r) return Infinity;
  const top = (post.y1 - origin.y) / dir.y;
  return top >= 0 ? top : Infinity;
}

/** The figure a ray falls on first: among those drawn now (`seen`), within `reach` metres and nearer than `before` (a wall, a
 *  thing the ray reaches first). `levelOf` gives the floor of a figure's space. Null when the touch is on no one. */
export function figureAt(figures: readonly Figure[], t: number, origin: V3, dir: V3, seen: (f: Figure) => boolean,
  levelOf: (space: string) => number = () => 0, reach = 16, before = Infinity): { figure: Figure; distance: number } | null {
  let best: { figure: Figure; distance: number } | null = null;
  for (const f of figures) {
    if (!seen(f)) continue;
    const post = postOf(f, t, levelOf(f.space));
    post.r = Math.max(post.r, Math.hypot(post.x - origin.x, post.z - origin.z) * HALF_ANGLE);
    const d = meets(post, origin, dir);
    if (d <= reach && d < before && (!best || d < best.distance)) best = { figure: f, distance: d };
  }
  return best;
}
