/* field3d/room/acts.ts — what the people of a 1:1 scene are busy with (BOARD H-2, schema 2.19 `Figure.does`): one warms the hands at a
   fire, one crosses themselves, one smokes, sews, counts money, reads aloud, holds an icon. Each doing is a movement of the whole body
   given as gestures (poses.ts) that are led in and out by the bones (skeleton.ts); what is in the hand comes with it and is laid by after.
   The doings of a figure follow one another on the clock of the scene, with a rest between them: a function of the second alone, so a
   frame is the same however it was reached. The words, the aim and the source of a doing are the scene's (types/sandbox.ts Doing). */

import type { Act, Doing, Figure, Prop } from '../../types/sandbox';
import { angle, beatAt, habit, placeAt } from './gait';
import { HANDS, READY, rubbing, blowing, type Gesture, type Person } from './poses';
import { hang, type Arm, type V3 } from './skeleton';
import { singing } from './song';

const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
const smooth = (x: number): number => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** a slow swing to and fro, 0 … 1, that waits at both ends */
const sway = (t: number, period: number): number => { const u = ((t / period) % 1 + 1) % 1; return smooth(u / 0.28) * (1 - smooth((u - 0.52) / 0.3)); };
const to = (at: V3, fingers: V3, palm: V3, over: Partial<Arm> = {}): Arm => hang({ at, fingers, palm, ...over });

/** A moment of a doing: gestures laid one over the other, each led in by its share. */
export interface Laid { gesture: Gesture; k: number }
type Way = (t: number, p: Person, c: { seated: boolean; prop?: Prop; near?: boolean }) => Laid[];
const one = (gesture: Gesture, k = 1): Laid[] => [{ gesture, k }];

/* ———— where the hands go; the right one's, metres on the body of a figure 1.7 m tall ———— */
const LIPS = to([0.045, 1.44, -0.185], [-0.35, 0.86, 0.35], [-0.45, -0.1, 0.88], { curl: 0.5, elbow: [0.6, -1, -0.1] });
const CUP = to([0.075, 1.425, -0.225], [-0.88, 0.2, -0.05], [-0.1, 0.1, 0.99], { curl: 0.72, elbow: [0.75, -1, 0] });
const CHEST = to([0.115, 1.17, -0.235], [-0.75, 0.32, -0.55], [-0.4, 0.35, 0.85], { curl: 0.62 });
const SAUCER = to([0.05, 1.135, -0.265], [-0.72, 0.08, -0.7], [-0.1, 0.98, 0.1], { curl: 0.35 });
const BOOK = to([0.105, 1.155, -0.285], [-0.42, 0.3, -0.86], [-0.55, 0.72, 0.42], { curl: 0.42 });
const PALM_UP = to([0.06, 1.13, -0.25], [-0.6, 0.12, -0.78], [-0.1, 0.99, 0.1], { curl: 0.2 });
const FIRE = to([0.125, 1.1, -0.42], [-0.12, 0.3, -0.95], [-0.12, -0.93, -0.32], { curl: 0.1, elbow: [0.5, -1, 0.3] });
const FACE = to([0.035, 1.47, -0.165], [-0.42, 0.9, 0.02], [-0.1, 0.05, 0.99], { curl: 0.16, elbow: [0.5, -1, -0.2] });
const POINT = to([0.19, 1.36, -0.47], [-0.06, 0.03, -1], [-0.9, -0.42, 0], { curl: 0.42, elbow: [0.8, -1, 0.2] });
const CALL = to([0.05, 1.475, -0.17], [-0.2, 0.95, -0.2], [-0.95, 0.1, -0.2], { curl: 0.24, elbow: [0.75, -1, 0] });
const HAIL = to([0.27, 1.78, -0.14], [0.02, 0.98, -0.18], [-0.1, 0.1, -0.99], { curl: 0.12, elbow: [1, -0.4, 0.1] });
const GIVE = to([0.1, 1.16, -0.48], [-0.12, 0.06, -0.99], [-0.35, 0.92, 0.1], { curl: 0.3 });
const NEEDLE = to([0.06, 1.17, -0.255], [-0.68, 0.1, -0.72], [-0.6, -0.35, 0.72], { curl: 0.58 });
const ICON = to([0.155, 1.15, -0.27], [-0.55, 0.38, -0.74], [-0.78, 0.35, 0.52], { curl: 0.55 });
/* a staff before one, a hand over the other: a banner, a cross, a flag */
const STAFF = { high: to([0.075, 1.31, -0.185], [-0.88, 0.05, -0.47], [-0.35, 0, 0.94], { curl: 0.95 }), low: to([0.075, 1.04, -0.185], [-0.88, 0.0, -0.47], [-0.35, 0, 0.94], { curl: 0.95 }) };
/* a casket before the breast: the right hand flat under it, the left at its side, the fingers along it; it is the scene's thing and stands still, and so do they */
const CASKET = { right: to([0.12, 0.945, -0.15], [-0.22, 0.02, -0.97], [-0.05, 1, 0], { free: true, curl: 0.06, elbow: [0.7, -0.6, 0.8] }), left: to([0.196, 1.03, -0.17], [-0.1, -0.12, -0.98], [-1, 0.12, 0.1], { free: true, curl: 0.12, elbow: [0.8, -0.5, 0.7] }) };
const CROSS: V3[] = [[0.0, 1.665, -0.195], [0.02, 1.13, -0.205], [0.185, 1.36, -0.185], [-0.075, 1.36, -0.195]];

/** The sign of the cross of the Orthodox: the brow, the belly, the right shoulder, the left, and a bow. `u` seconds from its beginning. */
function crossing(u: number): Laid[] {
  const steps = [0, 0.75, 1.5, 2.1, 2.75], pinch = (i: number): Arm => to([CROSS[i]![0] + 0.075, CROSS[i]![1] - 0.075, CROSS[i]![2] - 0.02], i === 3 ? [-0.85, 0.5, 0.16] : i === 2 ? [0.02, 0.7, 0.71] : i === 1 ? [-0.7, -0.35, 0.62] : [-0.66, 0.72, 0.2], [-0.45, 0.1, 0.88], { curl: 0.72, elbow: [0.7, -1, 0] });
  const out: Laid[] = [];
  for (let i = 0; i < 4; i++) if (u > steps[i]!) out.push({ gesture: { right: pinch(i) }, k: smooth((u - steps[i]!) / 0.55) });
  const down = smooth((u - 2.9) / 0.6) * (1 - smooth((u - 4.1) / 0.8));
  out.push({ gesture: { right: hang({ fore: 0.25 }), body: { lean: 0.42, stoop: 0.18, nod: -0.4 } }, k: down });
  return u > 5 ? [] : [...out.map((l) => ({ ...l, k: l.k * (l.gesture.body ? 1 : 1 - smooth((u - 3.0) / 0.7)) }))];
}
/** a hand that goes to the mouth and comes back to the chest, every `period` seconds */
const sip = (t: number, period: number, up: Arm, rest: Arm, left?: Arm, tip = 0.1): Laid[] => { const k = sway(t, period); return [{ gesture: { right: rest, ...(left ? { left } : {}) }, k: 1 }, { gesture: { right: up, body: { nod: tip } }, k }]; };

/** the fingers at the brim of a hat, as `TO_CAP` of the greetings (which reads this file's neighbour, so it is written out here) */
const HAT_HELD = to([0.105, 1.7, -0.15], [-0.86, 0.42, 0.1], [-0.05, -0.75, 0.65], { onHead: true, curl: 0.3, elbow: [1, -0.5, -0.1] });

/** 2.33: the hand at the peak, held: `TO_PEAK` of the greetings, written out for the same reason */
const SALUTE = to([0.128, 1.6, -0.115], [-0.5, 0.8, -0.28], [-0.35, -0.25, -0.9], { elbow: [1, -0.35, 0.05] });

/** The doings, each a way of moving; what is not here is done by standing and looking (the head turns to whom it concerns). */
export const WAYS: Partial<Record<Act, Way>> = {
  listen: (t, p) => habit(p.id, 951) < 0.45 ? one({ right: HANDS.chin, left: HANDS.prop, body: { cock: 0.1, lean: 0.03 } }) : one({ right: HANDS.over, left: HANDS.under, body: { cock: 0.09 * Math.sin(t * 0.3), lean: 0.05 } }),
  'look-out': (t, p, c) => c.seated ? one({ body: { lean: 0.05 } }) : !c.near && habit(p.id, 952) < 0.4 ? [{ gesture: { right: to([0.05, 1.63, -0.155], [-0.92, 0.3, -0.2], [0.05, -0.75, 0.65], { curl: 0.1, elbow: [1, -0.6, 0] }) }, k: sway(t, 11) }] : one({ right: HANDS.behind, left: HANDS.behindUnder, body: { lean: 0.02 } }),
  read: (t) => one({ right: BOOK, left: BOOK, body: { nod: -0.36 + 0.02 * Math.sin(t * 0.8), stoop: 0.06 } }),
  'read-aloud': (t) => [{ gesture: { right: BOOK, left: BOOK, body: { nod: -0.2 + 0.08 * Math.sin(t * 0.9), shrug: 0.006 } }, k: 1 }, { gesture: { right: to([0.2, 1.34, -0.35], [-0.1, 0.9, -0.35], [-0.6, 0.1, 0.75], { curl: 0.3 }) }, k: sway(t, 7.3) }],
  write: (t) => one({ right: to([0.09 + 0.03 * Math.sin(t * 0.7), 1.06 + 0.004 * Math.sin(t * 9), -0.33], [-0.55, -0.42, -0.72], [-0.6, -0.55, 0.55], { curl: 0.62 }), left: PALM_UP, body: { nod: -0.42, stoop: 0.1 } }),
  pray: (t) => one({ right: HANDS.pray, left: HANDS.pray, body: { nod: -0.24 + 0.03 * Math.sin(t * 1.1), stoop: 0.08 } }),
  'cross-self': (t) => crossing(t % 9.5),
  'raise-card': (t, p) => { const k = 0.02 * Math.sin(t * 1.7 + 6 * habit(p.id, 954)); return one({ right: { ...HAIL, at: [0.25 + k, 1.9 + 0.05 * habit(p.id, 955), -0.12], curl: 0.5 }, left: hang({ fore: 0.05 }), body: { lean: 0.02, nod: 0.05, roll: -0.03 } }); },
  nod: (t) => [{ gesture: { body: { lean: 0.09, stoop: 0.05, nod: -0.34 } }, k: t % 5.2 < 3.1 ? Math.sin((t % 5.2) * Math.PI / 3.1) : 0 }],
  bow: (t) => [{ gesture: { body: { lean: 0.55, stoop: 0.2, nod: -0.35 }, right: hang({ fore: 0.35 }), left: hang({ fore: 0.35 }) }, k: sway(t, 6) }],
  kneel: (t) => one({ right: HANDS.pray, left: HANDS.pray, body: { nod: -0.3 + 0.03 * Math.sin(t * 1.1), stoop: 0.12 } }),
  warm: (t) => { const rub = sway(t, 9); const away = (a: Arm): Arm => ({ ...a, at: [a.at![0], a.at![1] + 0.012 * Math.sin(t * 1.7), a.at![2]] }); return [{ gesture: { right: away(FIRE), left: away(FIRE), body: { lean: 0.1, stoop: 0.1, nod: -0.14, shrug: 0.015 } }, k: 1 }, { gesture: rubbing(t), k: rub }]; },
  smoke: (t, _p, c) => sip(t, 8.5, LIPS, c.seated ? to([0.14, 1.02, -0.26], [-0.55, -0.1, -0.83], [-0.75, 0.35, 0.55], { curl: 0.5 }) : CHEST, undefined, 0.03),
  drink: (t) => sip(t, 7.5, CUP, to([0.08, 1.19, -0.27], [-0.85, 0.15, -0.5], [-0.35, 0.1, 0.93], { curl: 0.7 }), SAUCER, 0.14),
  eat: (t) => sip(t, 4.4, LIPS, to([0.05, 1.12, -0.3], [-0.6, -0.2, -0.75], [-0.6, -0.3, 0.7], { curl: 0.55 }), SAUCER, -0.08),
  doze: (t) => one({ body: { nod: -0.44 - 0.1 * sway(t, 13) + 0.02 * Math.sin(t * 1.1), stoop: 0.24, cock: 0.12, lean: 0.03 } }),
  sleep: (t) => one({ body: { nod: -0.5 + 0.02 * Math.sin(t * 1.0), stoop: 0.3, cock: 0.2, roll: 0.06 }, right: HANDS.folded, left: HANDS.foldedUnder }),
  weep: (t) => { const sob = Math.max(0, Math.sin(t * 5.1)) * sway(t, 4.2); return one({ right: FACE, left: HANDS.prop, body: { nod: -0.36 - 0.03 * sob, stoop: 0.22, shrug: 0.012 + 0.012 * sob } }); },
  sing: (t) => one({ right: HANDS.breast, left: HANDS.under, body: { nod: 0.12 + 0.05 * Math.sin(t * 1.3), roll: 0.045 * Math.sin(t * 0.65), lean: -0.03, shrug: 0.006 * Math.sin(t * 1.3) } }),
  applaud: (t) => { const k = 0.5 + 0.5 * Math.sin(t * 9.5), a = to([0.045 + 0.055 * k, 1.27, -0.27], [-0.18, 0.75, -0.64], [-0.99, 0.02, -0.12], { curl: 0.1 }); return one({ right: a, left: a, body: { nod: 0.02 } }); },
  shout: (t) => { const k = sway(t, 5); return [{ gesture: { right: CALL, left: hang({ fore: 0.2 }), body: { lean: 0.07, nod: 0.08 } }, k: 1 }, { gesture: { right: HAIL, body: { nod: 0.05 } }, k: 1 - k }]; },
  argue: (t, p) => { const k = 0.5 + 0.5 * Math.sin(t * 5.4), which = Math.floor(habit(p.id, 960 + Math.floor(t / 2.7)) * 3), u = (t / 2.7) % 1, w = smooth(u / 0.25) * (1 - smooth((u - 0.78) / 0.22));
    const a = which === 0 ? to([0.15, 1.34 - 0.06 * k, -0.38], [-0.1, 0.92, -0.35], [-0.75, 0.1, 0.6], { curl: 0.66 }) : which === 1 ? to([0.27, 1.16, -0.36], [0.3, 0.22, -0.92], [-0.2, 0.95, 0.2], { curl: 0.16 }) : to([0.13, 1.22 - 0.09 * k, -0.4], [-0.22, 0.1 - 0.3 * k, -0.95], [-0.95, 0, 0.2], { curl: 0.08 });
    return [{ gesture: { right: READY, left: HANDS.hip, body: { lean: 0.07 } }, k: 1 }, { gesture: { right: a, ...(which === 1 ? { left: a } : {}), body: { lean: 0.06, nod: -0.05 * k } }, k: w }]; },
  sell: (t, p) => { const k = sway(t, 7 + 2 * habit(p.id, 953)); return [{ gesture: { left: SAUCER, right: CHEST, body: { lean: 0.03 } }, k: 1 }, { gesture: { right: GIVE, body: { lean: 0.08, nod: 0.02 } }, k }]; },
  buy: (t) => [{ gesture: { left: PALM_UP, right: NEEDLE, body: { nod: -0.3 } }, k: 1 }, { gesture: { right: GIVE, body: { nod: 0.05 } }, k: sway(t, 9) }],
  count: (t) => { const s = 0.018 * Math.sin(t * 4.1); return one({ left: PALM_UP, right: to([0.055 + s, 1.175 + Math.abs(s), -0.265], [-0.72, -0.25, -0.62], [-0.45, -0.7, 0.52], { curl: 0.5 }), body: { nod: -0.4, stoop: 0.08 } }); },
  point: (t, p) => [{ gesture: { right: POINT, body: { lean: 0.04, turn: 0.1 } as Gesture['body'] }, k: 0.12 + 0.88 * sway(t, 6 + 2 * habit(p.id, 954)) }],
  hold: (t, _p, c) => c.prop === 'casket' ? one({ ...CASKET, body: { lean: -0.04, nod: -0.05 } }) : c.prop === 'banner' || c.prop === 'cross' || c.prop === 'poles' || c.prop === 'horugv' || c.prop === 'fonar' || c.prop === 'sponge' ? one({ right: STAFF.high, left: STAFF.low, body: { lean: -0.02, nod: 0.03 } })
    : one({ right: ICON, left: ICON, body: { nod: 0.01 * Math.sin(t * 0.6), lean: -0.03 } }),
  /* a thing carried in both hands before the breast while they walk; an ordinary load is the figure's own (`Figure.holds`) */
  /* the poles of a litter, one in each hanging hand */
  carry: (_t, _p, c) => c.prop === 'poles' ? one({ right: to([0.27, 0.735, -0.05], [0, -1, -0.05], [-1, 0, 0], { curl: 0.95 }), left: to([0.27, 0.735, -0.05], [0, -1, -0.05], [-1, 0, 0], { curl: 0.95 }), body: { lean: 0.08, shrug: -0.02 } })
    : c.prop === 'charge' ? one({ right: ICON, left: ICON, body: { lean: 0.02 } })
    /* a full glass goes before the breast, the other hand under it, the eyes on the brim */
    : c.prop === 'glass' || c.prop === 'cup' ? one({ right: CHEST, left: SAUCER, body: { nod: -0.14 } }) : [],
  hand: (t) => [{ gesture: { right: CHEST }, k: 1 }, { gesture: { right: GIVE, body: { lean: 0.1, nod: -0.05 } }, k: sway(t, 8) }],
  knock: (t) => { const k = Math.max(0, Math.sin(t * 7)) * sway(t, 4); return one({ right: to([0.1, 1.42, -0.36 - 0.03 * k], [-0.2, 0.55, -0.8], [-0.6, -0.55, -0.55], { curl: 0.85 }), body: { lean: 0.05 } }); },
  sweep: (t) => { const s = Math.sin(t * 2.1); return one({ right: to([0.11 + 0.1 * s, 1.2, -0.27], [-0.8, -0.15, -0.55], [-0.5, 0.1, 0.85], { curl: 0.95 }), left: to([0.06 - 0.12 * s, 0.98, -0.33], [-0.8, -0.25, -0.5], [-0.5, 0.1, 0.85], { curl: 0.95 }), body: { lean: 0.2, stoop: 0.12, nod: -0.26, yaw: 0.06 * s } }); },
  /* the staff goes from the right hip forward and to the left, level with the bore; short strong thrusts with the whole trunk, three and a rest */
  ram: (t) => { const u = ((t / 4.6) % 1 + 1) % 1, s = u < 0.75 ? Math.sin(Math.PI * ((u / 0.25) % 1)) ** 2 : 0, d = -0.2 + 0.36 * s, e = 0.2 + 0.36 * s;
    return one({ right: to([0.255 - 0.707 * d, 1.065, -0.255 - 0.707 * d], [0, -1, -0.12], [-0.707, 0, 0.707], { free: true, curl: 0.95, elbow: [0.9, -0.3, 0.7] }), left: to([-(0.255 - 0.707 * e), 1.065, -0.255 - 0.707 * e], [-0.25, -0.8, -0.5], [-0.707, 0.1, -0.7], { free: true, curl: 0.95 }),
      body: { lean: 0.12 + 0.2 * s, stoop: 0.08, nod: -0.2, yaw: 0.12 + 0.22 * s } }); },
  stoke: (t) => { const s = sway(t, 5); return one({ right: to([0.12, 0.98 - 0.08 * s, -0.36 - 0.14 * s], [-0.25, -0.5, -0.82], [-0.75, -0.3, 0.55], { curl: 0.8 }), left: hang({ fore: 0.4, bend: 0.5 }), body: { lean: 0.42, stoop: 0.14, nod: -0.12 } }); },
  sew: (t) => { const k = sway(t, 2.6); return [{ gesture: { left: NEEDLE, right: NEEDLE, body: { nod: -0.42, stoop: 0.12 } }, k: 1 }, { gesture: { right: to([0.2, 1.29, -0.3], [-0.5, 0.45, -0.72], [-0.7, 0, 0.72], { curl: 0.6 }) }, k }]; },
  make: (t) => { const s = 0.02 * Math.sin(t * 3.3), c = 0.02 * Math.cos(t * 3.3); return one({ left: NEEDLE, right: to([0.075 + s, 1.17 + c, -0.27], [-0.7, 0.05, -0.7], [-0.55, -0.45, 0.7], { curl: 0.66 }), body: { nod: -0.4, stoop: 0.14 } }); },
  mend: (t) => { const s = Math.max(0, Math.sin(t * 5.2)) * sway(t, 5); return one({ left: to([0.05, 1.03, -0.27], [-0.8, -0.05, -0.6], [-0.4, 0.5, 0.75], { curl: 0.7 }), right: to([0.115, 1.13 - 0.05 * s, -0.27], [-0.55, -0.2, -0.8], [-0.8, -0.1, 0.55], { curl: 0.9 }), body: { nod: -0.42, stoop: 0.18, lean: 0.08 } }); },
  play: (t) => { const k = 0.5 + 0.5 * Math.sin(t * 2.3), a = to([0.15 + 0.07 * k, 1.12, -0.235], [-0.6, 0.35, -0.7], [-0.98, 0.05, 0.1], { curl: 0.4 }); return one({ right: a, left: a, body: { nod: -0.12 + 0.05 * Math.sin(t * 2.3), roll: 0.03 * Math.sin(t * 1.15) } }); },
  embrace: (t) => one({ right: to([0.02, 1.33, -0.44], [-0.93, 0.1, -0.1], [0.05, 0, 0.99], { curl: 0.2, elbow: [1, -0.4, 0] }), left: to([-0.02, 1.2, -0.44], [-0.93, 0.1, -0.1], [0.05, 0, 0.99], { curl: 0.2, elbow: [1, -0.5, 0] }), body: { lean: 0.1, cock: 0.14, nod: -0.1 + 0.02 * Math.sin(t * 1.2) } }),
  /* `none` in the hands: it is the hat that is seen to: both the hand at its brim and the shoulders say it is held on */
  dress: (t, _p, c) => { if (c.prop === 'none') return one({ right: HAT_HELD, left: HANDS.under, body: { shrug: 0.02, stoop: 0.05, nod: -0.08 } }); const s = sway(t, 5); return one({ right: { ...HANDS.lapel, at: [0.09, 1.3 - 0.16 * s, -0.17] }, left: { ...HANDS.lapel, at: [0.09, 1.3 - 0.16 * s, -0.17] }, body: { nod: -0.22, shrug: 0.02 * (1 - s) } }); },
  vote: (t) => [{ gesture: { right: CHEST }, k: 1 }, { gesture: { right: to([0.08, 1.12, -0.43], [-0.15, -0.72, -0.68], [-0.85, 0, 0.5], { curl: 0.45 }), body: { lean: 0.1, nod: -0.25 } }, k: sway(t, 9) }],
  /* `none` in the hand: a military salute, the hand at the brim and the other down the seam */
  signal: (t, _p, c) => { if (c.prop === 'none') return one({ right: SALUTE, left: hang({ fore: 0.02 }), body: { lean: 0.01, nod: 0.04, shrug: 0.004 } }); const s = Math.sin(t * 2.4); return one({ right: { ...HAIL, at: [0.33 + 0.1 * s, 1.68, -0.25], curl: 0.9 }, body: { nod: 0.05 } }); },
  'stand-guard': (_t, _p, c) => c.prop === 'cap' ? one({ left: hang({ bend: 0.5, fore: 0.12, turn: 0.35, curl: 0.6 }) }) : [],
  wait: (t, _p, c) => c.prop === 'none' ? one({ right: HANDS.folded, left: HANDS.foldedUnder, body: { nod: -0.34 + 0.015 * Math.sin(t * 0.7), stoop: 0.12, shrug: 0.004 } }) : c.prop === 'cap' ? one({ left: to([0.1, 0.96, -0.2], [-0.62, -0.62, -0.4], [-0.5, 0.1, 0.86], { curl: 0.6 }), right: HANDS.over }) : [],
  phone: (t) => one({ right: to([0.115, 1.5, -0.055], [-0.15, 0.95, 0.25], [-0.98, 0.1, 0.1], { curl: 0.75, elbow: [0.8, -1, -0.1] }), left: HANDS.under, body: { cock: 0.12, nod: -0.05 + 0.03 * Math.sin(t * 1.4) } }),
  type: (t) => { const k = 0.012 * Math.sin(t * 13) * sway(t, 6), a = (s: number): Arm => to([0.095, 1.03 + s * k, -0.33], [-0.2, -0.2, -0.96], [-0.1, -0.97, 0.2], { curl: 0.35 }); return one({ right: a(1), left: a(-1), body: { nod: -0.34, stoop: 0.08 } }); },
};
const RAISED: Partial<Record<Act, true>> = { 'cross-self': true, bow: true, applaud: true };

/* a laugh held back: the hand lies over the mouth, the head is bent aside, the shoulders give one away in short runs */
WAYS.stifle = (t, p) => { const u = ((t / 3.7 + habit(p.id, 957)) % 1 + 1) % 1, k = smooth(u / 0.15) * (1 - smooth((u - 0.55) / 0.3)), jolt = k * Math.max(0, Math.sin(t * 15));
  return one({ right: to([0.03, 1.425, -0.185], [-0.5, 0.86, 0.1], [-0.12, 0.05, 0.99], { curl: 0.3, elbow: [0.6, -1, -0.2] }), left: HANDS.prop, body: { nod: -0.2 - 0.05 * k, cock: 0.08, stoop: 0.05, shrug: 0.012 + 0.012 * jolt } }); };
/* a laugh comes in bursts: the breath thrown out in quick jolts, the head back, then a rest with a hand at the belt */
WAYS.laugh = (t, p) => { const u = ((t / 4.4 + habit(p.id, 955)) % 1 + 1) % 1, k = smooth(u / 0.1) * (1 - smooth((u - 0.5) / 0.28)), jolt = k * Math.max(0, Math.sin(t * 17));
  return [{ gesture: { right: HANDS.over, left: HANDS.under, body: { lean: 0.02 } }, k: 1 }, { gesture: { body: { nod: 0.3 - 0.05 * jolt, lean: -0.08 + 0.07 * jolt, shrug: 0.014 + 0.016 * jolt, cock: 0.07 } }, k }]; };
/* H-53: a start at a shot or at a ball overhead. The head is down between the shoulders within a seventh of a second and comes back in the
   best part of a second, each a little their own way; `t` from its beginning. The hands stay where they are: one may hold a musket. */
WAYS.flinch = (t, p) => { const deep = 0.7 + 0.3 * habit(p.id, 958), k = smooth(t / 0.14) * (1 - smooth((t - 0.32) / (0.55 + 0.4 * habit(p.id, 959))));
  return [{ gesture: { body: { nod: -0.3 * deep, shrug: 0.034 * deep, stoop: 0.09 * deep, lean: 0.05 * deep } }, k }]; };
/* F-44: drawn up before a senior who passes: what the back had given is taken back, the chin comes up. The hands stay where they are. */
WAYS['draw-up'] = () => one({ body: { stoop: -0.055, nod: 0.05, lean: -0.02, shrug: -0.004 } });
/* H-53: a yawn that will not be kept down: the chin drops and the head goes back, the shoulders come up, and the free hand — the left: the right
   may hold a musket — comes before the mouth; `t` from its beginning, some five seconds in all */
const MOUTH = to([0.03, 1.425, -0.185], [-0.5, 0.86, 0.1], [-0.12, 0.05, 0.99], { curl: 0.42, elbow: [0.6, -1, -0.2] });
WAYS.yawn = (t) => { const open = smooth(t / 1.3) * (1 - smooth((t - 3.1) / 1.3)), hand = smooth((t - 0.45) / 0.8) * (1 - smooth((t - 3.0) / 1.1));
  return [{ gesture: { body: { nod: 0.17, shrug: 0.022, stoop: -0.03, lean: -0.035 } }, k: open }, { gesture: { left: MOUTH }, k: hand }]; };
/* picking, gathering: down to it with the right hand, up to the left, which keeps what is gathered */
WAYS.pick = (t) => [{ gesture: { left: PALM_UP, right: CHEST, body: { nod: -0.25 } }, k: 1 }, { gesture: { right: to([0.12, 0.66, -0.5], [-0.1, -0.75, -0.65], [-0.75, -0.2, 0.62], { curl: 0.6 }), body: { lean: 0.5, stoop: 0.18, nod: -0.05 } }, k: sway(t, 6.5) }];
/* arm in arm: each elbow hooked through the neighbour's */
WAYS.link = (t) => { const a = to([-0.015, 1.13 + 0.006 * Math.sin(t * 1.1), -0.2], [-0.96, 0.12, 0.05], [0.05, 0.1, 1], { curl: 0.6, elbow: [1, -0.55, 0.1] }); return one({ right: a, left: { ...a, at: [0.01, 1.09, -0.17] }, body: { lean: -0.02, roll: 0.018 * Math.sin(t * 0.8) } }); };
/* 2.33: flowers in the right hand, whatever else one is at; who only waits with them looks about, up to the ceiling, and sets them straight */
const POSY = to([0.045, 1.085, -0.262], [-0.82, 0.16, -0.5], [-0.34, 0.06, 0.94], { curl: 0.86 }), FUSS = to([-0.055, 1.3, -0.345], [-0.62, 0.5, -0.6], [-0.7, -0.2, 0.68], { curl: 0.45 });
const flowers = (t: number, act: Act): Laid[] => {
  const s = act === 'wait' ? sway(t, 7.5) : 0, look = act === 'wait' ? 1 - s : 0;
  return [{ gesture: { right: POSY }, k: 1 }, { gesture: { left: FUSS, body: { nod: -0.28 } }, k: s }, { gesture: { body: { nod: 0.34, yaw: 0.35 * Math.sin(t * 0.8) } }, k: look }];
};
/** What a figure is at, now: which of its doings, its gestures, what is in the hand, where it turns. */
export interface Now { doing: Doing; n: number; k: number; laid: Laid[]; look: { yaw: number; pitch: number } | null }
/** the seconds of a doing and of the rest after it */
const LAST = 16, PAUSE = 4.5;
/** the seconds a hand takes to its work and back; an arm goes overhead more slowly */
const lead = (a: Act): number => (a === 'signal' ? 2 : a === 'flinch' ? 0.08 : 1);

/** The doings of the figures of a scene, one after another. `eye` gives a figure's eyes over its floor (m). */
export function busy(list: readonly Figure[], people: readonly Person[], eye: (f: Figure) => number): (i: number, t: number) => Now | null {
  const plans = list.map((f, i) => {
    const does = f.does;
    if (!does?.length) return null;
    /* one thing alone is done nearly without a stop; several give way to each other */
    const single = does.length === 1, spans = does.map((d) => ({ d, last: d.for ?? (RAISED[d.act] ? 9.5 : LAST), rest: single && !RAISED[d.act] ? 0 : PAUSE }));
    const round = spans.reduce((a, s) => a + s.last + s.rest, 0), off = habit(f.id, 950) * round, h = ((f.turn ?? 0) * Math.PI) / 180;
    const looks = does.map((d) => {
      const g = d.with ? list.find((q) => q.id === d.with || q.id.endsWith(`/${d.with}`)) : undefined, at = d.at ?? g?.at;
      if (!at || f.path?.length) return null;
      const dx = at[0] - f.at[0], dz = at[1] - f.at[1], far = Math.hypot(dx, dz);
      return { yaw: clamp(angle(h, Math.atan2(-dx, -dz)), -1.2, 1.2), pitch: clamp(Math.atan2((g ? eye(g) : 0.35) - eye(f), Math.max(0.4, far)), -0.5, 0.32) };
    });
    /* a hand goes to the brow against the light and for what is far; across a room it would be a salute */
    const near = does.map((d) => { const g = d.with ? list.find((q) => q.id === d.with || q.id.endsWith(`/${d.with}`)) : undefined, o = d.at ?? g?.at; return !!o && Math.hypot(o[0] - f.at[0], o[1] - f.at[1]) < 7; });
    return { spans, round, off, looks, near, seated: f.pose === 'sit' || f.pose === 'write', p: people[i]!, single };
  });
  const whom = list.map((f) => (f.part ? f.does?.map((d) => (d.with ? list.find((q) => q.id === d.with || q.id.endsWith(`/${d.with}`)) : undefined)) : undefined));
  const towards = (i: number, d: Doing, t: number): Now['look'] => {
    const f = list[i]!, g = whom[i]?.[f.does!.indexOf(d)], o = d.at ? { x: d.at[0], z: d.at[1] } : g && placeAt(g, t);
    if (!o) return null;
    const me = placeAt(f, t), dx = o.x - me.x, dz = o.z - me.z;
    if (Math.abs(dx) > 1e4) return null;                 // they have gone out of the room
    return { yaw: clamp(angle(me.heading, Math.atan2(-dx, -dz)), -1.2, 1.2), pitch: clamp(Math.atan2((g ? eye(g) : 0.35) - eye(f), Math.max(0.4, Math.hypot(dx, dz))), -0.5, 0.32) };
  };
  const at = (i: number, t: number): Now | null => {
    const q = plans[i], f = list[i]!;
    if (!q) return null;
    /* H-25: a part in a story: the doing of the beat, from the moment one is there; whom it is done with may be on the way themselves */
    if (f.part) {
      const b = beatAt(f, t);
      if (!b) return null;
      const d = f.does![b.does]!, by = Math.min(lead(d.act), (b.since + b.left) / 2), k = (b.held?.before ? 1 : smooth(b.since / by)) * (b.held?.after ? 1 : smooth(b.left / by)), way = WAYS[d.act];
      return { doing: d, n: b.does, k, laid: [...(way ? way(b.since, q.p, { seated: q.seated, prop: d.holds, near: q.near[b.does]! }) : []), ...(d.holds === 'bouquet' ? flowers(b.since, d.act) : [])], look: towards(i, d, t) };
    }
    let u = (((t + q.off) % q.round) + q.round) % q.round, n = 0;
    while (u >= q.spans[n]!.last + q.spans[n]!.rest && n < q.spans.length - 1) { u -= q.spans[n]!.last + q.spans[n]!.rest; n++; }
    const { d, last, rest } = q.spans[n]!;
    if (u > last) return null;
    const by = lead(d.act), k = rest ? smooth(u / by) * (1 - smooth((u - last + by) / by)) : 1, way = WAYS[d.act], clock = q.single && !rest ? t + q.off : u;
    return { doing: d, n, k, laid: way ? way(clock, q.p, { seated: q.seated, prop: d.holds, near: q.near[n]! }) : [], look: q.looks[n]! };
  };
  /* V-1: the scene's song is heard and this one is of its chorus: they take it up, whatever they were at, and go back to it after
     (one who plays goes on playing). The one movement gives way to the other, so no hand jumps. */
  return (i, t) => {
    const was = at(i, t), s = smooth(singing(list[i]!.id));
    if (s < 0.004 || list[i]!.does?.some((d) => d.act === 'play')) return was;
    const k = s + (1 - s) * (was?.k ?? 0), old = was ? was.laid.map((l) => ({ ...l, k: (l.k * was.k * (1 - s)) / k })) : [];
    return { doing: was?.doing ?? SONG, n: was?.n ?? 0, k, laid: [...old, ...WAYS.sing!(t, people[i]!, { seated: !!plans[i]?.seated }).map((l) => ({ ...l, k: (l.k * s) / k }))], look: was?.look ?? null };
  };
}
const SONG: Doing = { act: 'sing', note: { text: 'Подхватывает песню.', provenance: [], evidence: 'reconstruction' } };
/** blown on, rubbed: the hands of someone who only waits in the cold (poses.ts does it by itself for those without a doing) */
export const COLD = { rubbing, blowing };
