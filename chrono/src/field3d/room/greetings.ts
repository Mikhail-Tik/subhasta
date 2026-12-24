/* field3d/room/greetings.ts — F-35, H-20, the lane of bodies (H): how a hand answers the viewer who comes up. heed.ts says who notices, when and
   how much; the record data/research/v95/greetings.json says which gesture a source gives to whom, and where:
   · 1812: an officer in a kiver with its peak and no arms in his hands puts his hand to it (Tolstoy, PSS vol. 11, p. 305); some of the peasants
     take their caps off, others look on with their caps on (p. 158); coachmen and a yardman take theirs off before a gentleman, all of them
     (the edition of 1912, vol. 3, p. 316); a gentleman takes his hat off and bends to one above him (p. 196); a peasant under arms takes his
     off, comes up and holds his head high (vol. 4, p. 133) — so the warrior of the militia, a peasant of yesterday, does it here (ours);
   · Russia of 1752 and 1755: a young nobleman takes his hat off before he has come up («Юности честное зерцало», § 22, p. 37–38 of the edition of 1767);
   · Russian towns from the 1860s to 1914: a yardman, a carter, a shop's young man takes the cap off and bows; a man of the clean public raises
     his hat (Leikin, 1879, 1908);
   · Novgorod of 1270: «поклон» is the word a letter on birchbark greets with; the bow of the body by it is ours;
   · from 1 March 1917 there is none: Order No. 1 did away with the saluting of soldiers off duty, and for the rest there is no source yet.
   Not where people mourn or are shot at. Everybody else answers with the head alone, as heed.ts has it. One gesture each time the viewer comes up. */

import type { Figure } from '../../types/sandbox';
import { hang, type Arm } from './skeleton';
import type { Gesture } from './poses';
import { noticing } from './heed';
import { DRESSES, hatWorn, WOMEN } from './people';

const to = (at: [number, number, number], fingers: [number, number, number], palm: [number, number, number], elbow: [number, number, number], over: Partial<Arm> = {}): Arm => hang({ at, fingers, palm, curl: 0.14, elbow, ...over });
/** the fingers at the right end of the peak, the palm half forward, the elbow out */
const TO_PEAK: Gesture = { right: to([0.128, 1.6, -0.115], [-0.5, 0.8, -0.28], [-0.35, -0.25, -0.9], [1, -0.35, 0.05]), body: { lean: 0.03 } };
/** the hand on the hat, about to take it off, wherever the head is turned */
export const TO_CAP: Gesture = { right: to([0.1, 1.675, -0.155], [-0.86, 0.42, 0.1], [-0.05, -0.75, 0.65], [1, -0.5, -0.1], { onHead: true, curl: 0.3 }) };
/** the cap taken off and held before the chest, its crown away from one, with a bow */
const CAP_OFF: Gesture = { right: to([0.14, 1.05, -0.35], [-0.93, -0.1, -0.3], [-0.18, 0.12, 0.98], [0.9, -0.8, 0.2], { curl: 0.34 }), body: { lean: 0.3, stoop: 0.1, nod: -0.34 } };
/** the hat taken off and carried down to the side, the back straight, the body bent a little from the waist: one gentleman to another */
const HAT_BOW: Gesture = { right: to([0.36, 0.98, -0.24], [-0.35, -0.75, -0.55], [-0.75, 0.05, 0.65], [0.95, -0.4, 0.45], { curl: 0.34 }), body: { lean: 0.27, nod: -0.22 } };
/** the cap taken off and held down at the thigh, the body upright and the head high, as one who has been taught to stand */
const CAP_DOWN: Gesture = { right: to([0.245, 0.8, -0.05], [0.0, -0.98, -0.18], [-0.95, 0.0, 0.3], [0.5, 0.0, 0.9], { curl: 0.34 }), body: { lean: -0.035, nod: 0.07 } };
/** the hat raised a hand's breadth over the head and a little forward */
const RAISED: Gesture = { right: to([0.17, 1.785, -0.235], [-0.84, 0.52, -0.02], [-0.02, -0.82, 0.55], [1, -0.45, -0.1], { onHead: true, curl: 0.3 }), body: { lean: 0.07, nod: -0.1 } };
/** a bow from the waist, the hands as they were */
const BOW: Gesture = { body: { lean: 0.42, stoop: 0.16, nod: -0.46 } };

export type Kind = 'peak' | 'cap-off' | 'hat-raised' | 'bow' | 'hat-bow' | 'cap-down';
/** what is done at an age of the gesture: the parts led over the body in their turn, and whether the hat is in the hand (0 or 1) */
export interface Answer { over: { gesture: Gesture; k: number }[]; off: number }

const ease = (x: number): number => { const v = x < 0 ? 0 : x > 1 ? 1 : x; return v * v * (3 - 2 * v); };
/** the way (s) of a gesture of one part: the wait after the eyes have met, up, held, down */
const WAIT = 0.35, UP = 0.55, HELD = 1.1, DOWN = 0.7;
export const course = (age: number): number => (age < WAIT ? 0 : age < WAIT + UP ? ease((age - WAIT) / UP) : age < WAIT + UP + HELD ? 1 : ease(1 - (age - WAIT - UP - HELD) / DOWN));
/** a hat taken off: the hand goes to it; it is carried to its place, held, put back; the hand comes down. */
const HELD_AT = { 'cap-off': CAP_OFF, 'hat-raised': RAISED, 'hat-bow': HAT_BOW, 'cap-down': CAP_DOWN } as const;
const REACH = 0.6, CARRY = { 'cap-off': 0.75, 'hat-raised': 0.34, 'hat-bow': 0.8, 'cap-down': 0.7 } as const, STAY = { 'cap-off': 1.5, 'hat-raised': 0.45, 'hat-bow': 1.1, 'cap-down': 1.9 } as const, GRIP = 0.12;
export function answer(kind: Kind, age: number): Answer | null {
  if (kind === 'peak' || kind === 'bow') { const k = course(age); return k > 0 ? { over: [{ gesture: kind === 'peak' ? TO_PEAK : BOW, k }], off: 0 } : null; }
  const c = CARRY[kind], a = age - WAIT, t1 = REACH + GRIP, t2 = t1 + c, t3 = t2 + STAY[kind], t4 = t3 + 1.1 * c, t5 = t4 + GRIP, t6 = t5 + DOWN;
  if (a <= 0 || a >= t6) return null;
  const hand = a < REACH ? ease(a / REACH) : a < t5 ? 1 : ease(1 - (a - t5) / DOWN), away = a < t1 || a > t4 ? 0 : a < t2 ? ease((a - t1) / c) : a < t3 ? 1 : ease(1 - (a - t3) / (1.1 * c));
  return { over: [{ gesture: TO_CAP, k: hand }, ...(away > 0 ? [{ gesture: HELD_AT[kind], k: away }] : [])], off: a >= REACH && a < t5 ? 1 : 0 };
}

/** H-25: the hat taken off with a bow and held down at the side for as long as one stands before a greater man, then put on again */
const AT_SIDE: Gesture = { right: HAT_BOW.right!, body: { nod: 0.03 } };
export function bared(since: number, left: number): Answer {
  const c = 0.8, t1 = REACH + GRIP, in1 = ease(since / REACH), out = ease(left / DOWN), away = Math.min(ease((since - t1) / c), ease((left - DOWN - GRIP) / (1.1 * c))), bow = ease((since - t1) / c) * (1 - ease((since - t1 - c - 1.3) / 1.0));
  return { over: [{ gesture: TO_CAP, k: Math.min(in1, out) }, ...(away > 0 ? [{ gesture: AT_SIDE, k: away }, ...(bow > 0 ? [{ gesture: { body: HAT_BOW.body! }, k: bow }] : [])] : [])], off: since >= REACH && left > DOWN ? 1 : 0 };
}

const draw = (id: string): number => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };
/** the scenes the record's words can be said of (greetings.json, `scenes`): Russian, and not of a disaster, a shooting, a prison */
const NOBLE: ReadonlySet<string> = new Set(['lomonosov-lab-1752', 'moscow-university-1755']);
const TOWN: ReadonlySet<string> = new Set(['dostoevsky-1866', 'mendeleev-1869', 'nikolskoe-1885', 'mkht-1902', 'tauride-duma-1906', 'winter-palace-1914']);
const SOFT: ReadonlySet<string> = new Set(['cap', 'peakcap', 'lamb', 'furcap', 'papakha', 'militiacap']), GENT: ReadonlySet<string> = new Set(['bowler', 'tophat', 'tricorne']);
/** those of 1812 who serve a gentleman: all of them take the cap off */
const SERVES = /coachman|driver|yardman|host/;
/** which gesture the sources give to this figure in this scene; null — none, the head answers alone */
export function greetingOf(f: Pick<Figure, 'id' | 'dress' | 'pose' | 'holds' | 'wears'>, year: number, scene = ''): Kind | null {
  if (f.holds || f.pose === 'sit' || f.pose === 'write' || f.pose === 'row') return null;
  const hat = hatWorn(f), d = DRESSES[f.dress];
  if (d.extras.includes('musket') || WOMEN.has(f.dress)) return null;
  if (scene === 'novgorod-1270') return f.dress !== 'hanse-merchant' && draw(f.id) < 0.7 ? 'bow' : null;
  if (year === 1812) {
    if (/officer/.test(f.dress) && d.hat === 'kiver1812' && !f.wears?.hat) return 'peak';
    /* a gentleman by his hat, or by the sabre at his side */
    if (GENT.has(hat) || f.wears?.sabre) return 'hat-bow';
    if (f.dress === 'militia-1812') return SOFT.has(hat) && (f.pose === 'talk' || f.wears?.kit === 'off') ? 'cap-down' : null;
    return /^peasant/.test(f.dress) && SOFT.has(hat) && (SERVES.test(f.id) || draw(f.id) < 0.55) ? 'cap-off' : null;
  }
  if (NOBLE.has(scene)) return GENT.has(hat) ? 'cap-off' : null;
  if (TOWN.has(scene)) return GENT.has(hat) ? 'hat-raised' : /^(peasant|worker)/.test(f.dress) && SOFT.has(hat) && draw(f.id) < 0.75 ? 'cap-off' : null;
  return null;
}
/** H-25: whose hat comes off before a greater man in a story: a gesture of the sources, or any cap or hat a man of the town or the village wears */
export const doffOf = (f: Figure, year: number, scene = ''): Kind | null => greetingOf(f, year, scene) ?? (!WOMEN.has(f.dress) && (SOFT.has(hatWorn(f)) || GENT.has(hatWorn(f))) ? 'cap-off' : null);
/** the manners in which a hand is free to answer (heed.ts): not in the ranks, at prayer, asleep, at a doing, nor a person of the record at theirs */
const FREE: ReadonlySet<string> = new Set(['idle', 'passer', 'ease']);

/** Of one scene's people: when each began to answer. */
export function createGreetings(year: number, scene = ''): (f: Figure, t: number) => Answer | null {
  const began = new Map<string, number>(), own = new Map<string, Kind | null>();
  return (f, t) => {
    let g = own.get(f.id);
    if (g === undefined) own.set(f.id, (g = greetingOf(f, year, scene)));
    if (!g) return null;
    const n = noticing(f, t);
    /* the hat goes back on, whoever has walked away meanwhile */
    const at0 = began.get(f.id), doing = at0 !== undefined && t >= at0 ? answer(g, t - at0) : null;
    if (doing?.off) return doing;
    if (!n || n.k < 0.02) { began.delete(f.id); return null; }
    let at = at0;
    if (at === undefined) { if (n.k < 0.45 || !FREE.has(n.manner)) return null; began.set(f.id, (at = t)); }
    return t < at ? null : answer(g, t - at);
  };
}
