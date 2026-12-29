/* field3d/shared/laying.ts — BOARD L-105: a battery lays its guns.

   The guns of a battery fired straight before them, each beside the other, whatever stood there: by the afternoon of Borodino two balls out of five went through
   their own infantry, and two out of three through nobody. A gunner turns his piece by the trail to what he fires at. So a battery takes a mark among the enemy's
   bodies it can see from its place, within the turn the trail allows without moving the wheels about, keeps to it for some rounds, and takes another; it does not
   fire through its own people while there is any other mark. The guns of the flanks turn a little inwards, to the same mark. Between two rounds, when the gun has
   been run up again, the crew heaves the trail over, and stands about the gun as it lies now.

   Where a battery stood and whose it was is the record's (the package); what it fired at in a given minute no record says: the mark, how long it is kept and
   how far a gun is turned are ours, a reconstruction (army.ts ARMY_NOTES). All of it is a function of the second. */
import { hash11 } from '../drill';

/** how far a battery turns from its front, rad — in the open, and behind the parapet of a work; how much of the way to the one mark the guns of the flanks turn;
 *  rounds on one mark; s after the shot the trail is moved, and is in its place; how near and how far a mark may be, m; how near to the line of fire one's own
 *  body must stand to be in the way, m beyond its flank, and from how far before the muzzle, how far before the mark */
export const LAY = { open: 0.5, work: 0.18, meet: 0.65, rounds: 6, from: 12, to: 21, near: 130, far: 1350, clear: 8, muzzle: 25, short: 45, masked: 7 } as const;

/** A body of men as a battery sees it: its middle, the half of its front, whose it is, how much of a mark it makes (less — sooner taken). */
export interface Mark { id: number; x: number; z: number; half: number; side: string; worth: number }
/** How a battery's guns lie at a round: turned from its front, rad (+ to the right); a gun `gx` m to the right of its middle by `meet`·gx more; how far the mark is, m;
 *  whether its own people are in the way. */
export interface Aim { turn: number; meet: number; range: number; masked: boolean; id: number }

const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
const smooth = (v: number): number => { const q = Math.min(1, Math.max(0, v)); return q * q * (3 - 2 * q); };

/** The mark of a battery at its round `k`: `key` — the battery's own number, `most` — how far it may turn; null — nobody to fire at. */
export function markOf(x: number, z: number, yaw: number, side: string, key: number, k: number, most: number, marks: readonly Mark[]): Aim | null {
  const s = Math.sin(yaw), c = -Math.cos(yaw), spell = Math.floor(k / LAY.rounds + hash11(key * 17.3)), foes: { m: Mark; d: number; a: number }[] = [], own: Mark[] = [];
  for (const m of marks) {
    const ex = m.x - x, ez = m.z - z, ahead = ex * s + ez * c;
    if (ahead < LAY.muzzle || ahead > LAY.far) continue;
    const aside = Math.abs(ex * c - ez * s);
    if (m.side === side) { if (aside < ahead * most * 1.2 + m.half + LAY.clear) own.push(m); continue; }
    const d = Math.hypot(ex, ez), a = wrap(Math.atan2(ex, -ez) - yaw);
    if (d >= LAY.near && d <= LAY.far && Math.abs(a) <= most) foes.push({ m, d, a });
  }
  let best: Aim | null = null, least = Infinity;
  for (const { m, d, a } of foes) {
    const worth = d * m.worth * (0.6 + 0.8 * hash11(key * 5.1 + m.id * 0.731 + (((spell % 97) + 97) % 97) * 0.377));
    if (worth >= least) continue;
    const dx = (m.x - x) / d, dz = (m.z - z) / d, masked = own.some((o) => { const ex = o.x - x, ez = o.z - z, u = ex * dx + ez * dz; return u > LAY.muzzle && u < d - LAY.short && Math.abs(ex * dz - ez * dx) < o.half + LAY.clear; });
    const cost = worth * (masked ? LAY.masked : 1);
    if (cost < least) { least = cost; best = { turn: a, meet: -LAY.meet / d, range: d, masked, id: m.id }; }
  }
  return best;
}

/** Between two rounds: `since` s after the last one. */
export function laying(was: Aim | null, next: Aim | null, since: number): { turn: number; meet: number } {
  const k = smooth((since - LAY.from) / (LAY.to - LAY.from)), a = was ?? { turn: 0, meet: 0 }, b = next ?? { turn: 0, meet: 0 };
  return { turn: a.turn + (b.turn - a.turn) * k, meet: a.meet + (b.meet - a.meet) * k };
}
/** the place `x`, `z` turned with the gun whose middle is at `cx`, `cz` */
export function aboutGun(x: number, z: number, cx: number, cz: number, by: number): { x: number; z: number } {
  const c = Math.cos(by), s = Math.sin(by), dx = x - cx, dz = z - cz;
  return { x: cx + c * dx - s * dz, z: cz + s * dx + c * dz };
}
