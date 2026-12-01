/* core/scroll.ts — the film under a scrolling hand: Track A of the dual scroll.

   A wheel or a swipe moves along the scenes, not along the seconds. In the film a scene is held for more than half of its span,
   so that its lines can be read; under a hand that would be dead travel — notch after notch with nothing moving. Here the hold is
   a short breath and the flight takes the rest: every notch moves the picture. The scroll position is counted in scenes: 3.4 is
   the flight from the fourth scene to the fifth, a little under half done. */
import { type EraIndex, TRAVEL_SHARE } from './era';
import { clamp, lerp } from './math';

/** The share of a scene's scroll that its hold takes. */
export const HOLD_SCROLL = 0.16;

const takeoff = (ix: EraIndex, i: number): number => { const a = ix.beats[i]!.t, b = ix.beats[i + 1]?.t ?? 1; return b - (b - a) * TRAVEL_SHARE; };

/** A scroll position in scenes to a place on the timeline. */
export function tOfScroll(ix: EraIndex, u: number): number {
  const n = ix.beats.length;
  if (n < 2) return ix.beats[0]?.t ?? 0;
  const x = clamp(u, 0, n - 1), i = Math.min(n - 2, Math.floor(x)), f = x - i;
  const a = ix.beats[i]!.t, b = ix.beats[i + 1]!.t, off = takeoff(ix, i);
  return f < HOLD_SCROLL ? lerp(a, off, f / HOLD_SCROLL) : lerp(off, b, (f - HOLD_SCROLL) / (1 - HOLD_SCROLL));
}

/** And back: where on the scroll a place on the timeline is. */
export function scrollOfT(ix: EraIndex, t: number): number {
  const n = ix.beats.length;
  if (n < 2) return 0;
  let i = 0;
  while (i < n - 2 && ix.beats[i + 1]!.t <= t) i++;
  const a = ix.beats[i]!.t, b = ix.beats[i + 1]!.t, off = takeoff(ix, i);
  if (t >= b) return i + 1;
  return t < off ? i + HOLD_SCROLL * clamp((t - a) / (off - a)) : i + HOLD_SCROLL + (1 - HOLD_SCROLL) * clamp((t - off) / (b - off));
}

/** The scene a hand that has let go is taken to: the one it was moving towards, once it has moved a fifth of the way — one
    notch of a wheel is a decision, and the film goes on to the next scene. */
export function restOfScroll(ix: EraIndex, u: number, direction: number): number {
  const n = ix.beats.length, i = Math.floor(clamp(u, 0, n - 1)), f = u - i;
  const forward = direction > 0 ? f > 0.2 : direction < 0 ? f > 0.8 : f >= 0.5;
  return clamp(forward ? i + 1 : i, 0, n - 1);
}
