/* field3d/room/greetings.ts — F-35, the lane of bodies (H): how a hand answers the viewer who comes up. heed.ts says who notices, when and how
   much; the record data/research/v95/greetings.json says which gesture a source gives to whom. For 1812 there are two:
   an officer in a kiver with its peak and no arms in his hands puts his hand to it (Tolstoy, PSS vol. 11, p. 305), and some of the peasants take their
   caps off, others look on with their caps on (p. 158). A cap is one piece with its wearer here, so a peasant's hand only goes to it:
   that much is ours. Everybody else answers with the head alone, as heed.ts has it. One gesture each time the viewer comes up. */

import type { Figure } from '../../types/sandbox';
import { hang, type Arm } from './skeleton';
import type { Gesture } from './poses';
import { noticing } from './heed';
import { DRESSES } from './people';

const to = (at: [number, number, number], fingers: [number, number, number], palm: [number, number, number], elbow: [number, number, number]): Arm => hang({ at, fingers, palm, curl: 0.14, elbow });
/** the fingers at the right end of the peak, the palm half forward, the elbow out */
const TO_PEAK: Gesture = { right: to([0.128, 1.6, -0.115], [-0.5, 0.8, -0.28], [-0.35, -0.25, -0.9], [1, -0.35, 0.05]), body: { lean: 0.03 } };
/** the hand on the cap, about to take it off; a slight stoop */
const TO_CAP: Gesture = { right: to([0.085, 1.665, -0.145], [-0.86, 0.42, 0.1], [-0.05, -0.75, 0.65], [1, -0.5, -0.1]), body: { lean: 0.08, nod: 0.1 } };
/** the gesture's way (s): the wait after the eyes have met, up, held, down */
const WAIT = 0.35, UP = 0.55, HELD = 1.1, DOWN = 0.7;
const ease = (x: number): number => { const v = x < 0 ? 0 : x > 1 ? 1 : x; return v * v * (3 - 2 * v); };
export const course = (age: number): number => (age < WAIT ? 0 : age < WAIT + UP ? ease((age - WAIT) / UP) : age < WAIT + UP + HELD ? 1 : ease(1 - (age - WAIT - UP - HELD) / DOWN));

const draw = (id: string): number => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };
/** which gesture the sources of the scene's year give to this figure; null — none, the head answers alone */
export function greetingOf(f: Pick<Figure, 'id' | 'dress' | 'pose' | 'holds' | 'wears'>, year: number): Gesture | null {
  if (year !== 1812 || f.holds || f.wears?.hat === 'bare') return null;
  const d = DRESSES[f.dress], seated = f.pose === 'sit' || f.pose === 'write' || f.pose === 'row';
  if (seated || d.extras.includes('musket')) return null;
  if (/officer/.test(f.dress) && d.hat === 'kiver1812' && !f.wears?.hat) return TO_PEAK;
  if (/^peasant/.test(f.dress) && d.hat !== 'none' && draw(f.id) < 0.55) return TO_CAP;
  return null;
}
/** the manners in which a hand is free to answer (heed.ts): not in the ranks, at prayer, asleep, at a doing, nor a person of the record at theirs */
const FREE: ReadonlySet<string> = new Set(['idle', 'passer', 'ease']);

/** Of one scene's people: when each began to answer. */
export function createGreetings(year: number): (f: Figure, t: number) => { gesture: Gesture; k: number } | null {
  const began = new Map<string, number>(), own = new Map<string, Gesture | null>();
  return (f, t) => {
    let g = own.get(f.id);
    if (g === undefined) own.set(f.id, (g = greetingOf(f, year)));
    if (!g) return null;
    const n = noticing(f, t);
    if (!n || n.k < 0.02) { began.delete(f.id); return null; }
    let at = began.get(f.id);
    if (at === undefined) { if (n.k < 0.45 || !FREE.has(n.manner)) return null; began.set(f.id, (at = t)); }
    const k = t < at ? 0 : course(t - at);
    return k > 0 ? { gesture: g, k } : null;
  };
}
