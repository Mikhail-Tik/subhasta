/* field3d/shared/noman.ts — BOARD L-128: the ground between two lines. A chain of skirmishers goes out before its battalion, and where the enemy is near it has only its own half of that
   ground: every man of it is nearer to his own line than to the enemy's. As the enemy comes on the chain gives ground before him, man after man; as he goes back it follows; and where
   the two lines are too near for a chain between them it comes in. How far out, when and how fast is ours (a reconstruction); that the chain goes before the line and falls back upon it is the
   way of the time. */

/** (ours) how far short of the middle of the ground between the lines a chain keeps, m; the nearest to its line it stays out at; how fast its men go, and run, m/s; within how many seconds the last of them
 *  sets off; how long a man goes at the most, s; the longest way at one time, m; how fast the whole may give ground, m a minute; for how many minutes it goes out at all */
export const CHAIN = { short: 7, least: 30, pace: 1.9, run: 3.2, late: 22, within: 32, most: 60, rate: 40, stays: 6, sees: 9 } as const;

export interface Front { x: number; z: number; yaw: number; half: number }
/** How far before the line of `own` its chain, `wide` m to either flank, may stand for this body of the enemy: up to the middle of the ground between them; Infinity — he isn't before it. */
export function halfWay(own: { x: number; z: number; s: number; c: number }, wide: number, foe: Front): number {
  const dx = foe.x - own.x, dz = foe.z - own.z, u = own.c * dx + own.s * dz, v = own.s * dx - own.c * dz;
  const fc = Math.cos(foe.yaw), fs = Math.sin(foe.yaw), ru = own.c * fc + own.s * fs, rv = own.s * fc - own.c * fs;
  let d = Infinity;
  for (let j = -2; j <= 2; j++) {
    const e = (j / 2) * foe.half, qu = u + ru * e, qv = v + rv * e; if (qv < 6) continue;
    /* (the nearest man of the chain: straight before that point of the enemy's front, or at the flank) */
    const near = Math.max(0, Math.abs(qu) - wide);
    d = Math.min(d, (near * near + qv * qv) / (2 * qv));
  }
  return d - CHAIN.short;
}
/** How far out the chain may be at each minute, so that it need not run for it: `room` — the ground it has, by the minutes. */
export function inTime(room: ArrayLike<number>): Float32Array {
  const n = room.length, out = new Float32Array(n);
  for (let m = 0; m < n; m++) { let d = room[m]!; for (let j = 1; j <= CHAIN.sees && m + j < n; j++) d = Math.min(d, room[m + j]! + CHAIN.rate * (j - 1)); out[m] = d; }
  return out;
}

/** A chain that goes over from `from` to `to` m before its line, `side` m to the right of its battalion's middle, from the second `at` on. */
export interface Shift { at: number; from: number; to: number; side: number }
/** over a long way they run, so that a minute is enough for it, m/s */
const paceFor = (way: number): number => Math.min(CHAIN.run, Math.max(CHAIN.pace, way / CHAIN.within));
/** the longest it takes them all, s */
export const overFor = (d: number): number => CHAIN.late + Math.abs(d) / paceFor(Math.abs(d));
/** How much of his way a man has gone, 0…1: each sets off in his own second (place() in crowd.ts, the same reckoning). */
export const gone = (seed: number, hash: (n: number) => number, since: number, way: number): number => Math.min(1, Math.max(0, ((since - hash(seed * 53.3) * CHAIN.late) * paceFor(way)) / Math.max(way, 0.01)));
export const NOMAN_GLSL = /* glsl */ `
float paceOver(float way) { return min(${CHAIN.run.toFixed(2)}, max(${CHAIN.pace.toFixed(2)}, way / ${CHAIN.within.toFixed(1)})); }
float goneOver(float seed, float since, float way) { return clamp((since - hash11(seed * 53.3) * ${CHAIN.late.toFixed(1)}) * paceOver(way) / max(way, 0.01), 0.0, 1.0); }
`;
