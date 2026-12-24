/* field3d/room/regard.ts — where the people of a 1:1 scene look: at the one who speaks (tested; a pure function of the clock).

   One who stands or sits at leisure within hearing of a speaker keeps the head to them for the most of the time, and now and then
   looks away on a round of their own. A speaker looks at the one they talk with, or passes from one listener to the next. The head
   turns as far as a neck lets it, the chest gives a little after it; one who sits looks up to one who stands. */

import type { Figure } from '../../types/sandbox';
import { angle, habit } from './gait';
import { heeded } from './heed';

export interface Regard {
  /** the turn of the head from the heading of the body and its lift, radians */
  yaw: number; pitch: number;
  /** the turn of the chest after it */
  chest: number;
  /** 0..1: how far the figure attends at all; at 0 the eyes wander by themselves (people.ts) */
  hold: number;
}
const FREE: Regard = { yaw: 0, pitch: 0, chest: 0, hold: 0 };
/** within hearing of a speaker, within the reach of a talk of two (m) */
const HEARING = 6, PAIR = 2.6;
/** a neck turns so far (radians); one behind the back is not looked at */
export const NECK = 1.25;
const BEHIND = 2, TURNING = 0.7;

const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const still = (f: Figure): boolean => !f.path?.length && !f.part && (f.pose === 'stand' || f.pose === 'sit' || f.pose === 'talk');

interface Sight { yaw: number; pitch: number; far: number }
/** how `a` sees the face of `b`; `low` — how far one who sits is let down */
function sight(a: Figure, b: Figure, low: number): Sight {
  const dx = b.at[0] - a.at[0], dz = b.at[1] - a.at[1], far = Math.hypot(dx, dz);
  const eye = (f: Figure): number => (0.93 * (f.height ?? 1.68)) - (f.pose === 'sit' ? low * (f.height ?? 1.68) / 1.7 : 0) - (f.depth ?? 0);
  const yaw = angle(((a.turn ?? 0) * Math.PI) / 180, Math.atan2(-dx, -dz));
  return { yaw, pitch: Math.min(0.32, Math.max(-0.32, Math.atan2(eye(b) - eye(a), far))), far };
}

/** For each figure where it looks at a second of the scene; `deaf` — those who may not turn (a man under arms), `low` — see sight(). */
export function regards(list: Figure[], low: number, deaf: (f: Figure) => boolean = () => false): (i: number, t: number) => Regard {
  const plans = list.map((f, i) => {
    if (!still(f) || deaf(f)) return null;
    /* a listener has eyes for the speakers alone, a speaker for everyone who stands or sits by */
    const near = list.filter((g, j) => j !== i && g.space === f.space && still(g) && (g.pose === 'talk' || f.pose === 'talk'));
    const seen = near.map((g) => ({ g, ...sight(f, g, low) })).filter((q) => q.far > 0.2 && Math.abs(q.yaw) < BEHIND).sort((a, b) => a.far - b.far);
    const voices = seen.filter((q) => q.g.pose === 'talk');
    const at = f.pose === 'talk' ? (voices[0] && voices[0].far < PAIR ? [voices[0]] : seen.filter((q) => q.far < HEARING && !deaf(q.g) && Math.abs(q.yaw) < NECK)) : voices.filter((q) => q.far < HEARING).slice(0, 1);
    if (!at.length) return null;
    const P = (at.length > 1 ? 3.6 : 8) + 4 * habit(f.id, 11), off = P * habit(f.id, 12);
    return { at, P, off, id: f.id, speaks: f.pose === 'talk' };
  });
  /* and each of them may notice the one who walks among them (heed.ts): with no viewer the look is the figure's own */
  return (i, t) => heeded(list[i]!, own(i, t), t);
  function own(i: number, t: number): Regard {
    const p = plans[i];
    if (!p) return FREE;
    const x = (t + p.off) / p.P, k = Math.floor(x), u = (x - k) * p.P;
    const whom = (n: number): Sight => p.at[Math.min(p.at.length - 1, Math.floor(habit(p.id, 100 + n) * p.at.length))]!;
    const a = whom(k - 1), b = whom(k), w = smooth(u / TURNING), mix = (from: number, to: number): number => from + (to - from) * w;
    const yaw = Math.min(NECK, Math.max(-NECK, mix(a.yaw, b.yaw))), pitch = mix(a.pitch, b.pitch);
    /* a listener looks away for the last quarter of a round or so; one who speaks to a single face, for a moment */
    const away = p.speaks ? (p.at.length > 1 ? 0 : 0.14) : 0.16 + 0.14 * habit(p.id, 300 + k), from = p.P * (1 - away);
    const hold = away ? smooth(u / TURNING) * (1 - smooth((u - from) / TURNING)) : 1;
    return { yaw, pitch, chest: Math.max(-0.2, Math.min(0.2, 0.28 * yaw)) * (p.speaks ? 1 : 0.8), hold };
  }
}
