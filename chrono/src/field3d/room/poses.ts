/* field3d/room/poses.ts — how the people of a 1:1 scene hold themselves (BOARD H-1): the stance of each at a second of the scene's clock.
   A body is never a post: its weight is on one foot, the hip out over it and the shoulders sloping the other way; one stoops, one stands
   square; the hands are in the belt, in the sleeves, behind the back, at the beard — each for a while and in an order of their own.
   Everything is a function of the clock and of the figure's name (skeleton.ts turns a stance into bones). */

import type { Now } from './acts';
import type { Dress, Figure } from '../../types/sandbox';
import { habit, nearWalk, type Gait } from './gait';
import type { Regard } from './regard';
import { hang, upright, type Arm, type Stance, type V3 } from './skeleton';

const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
const smooth = (x: number): number => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Who it is, as far as the way they hold themselves goes. */
export interface Person { id: string; woman: boolean;
  /** 0 twenty … 1 seventy; 0 … 1 stout */
  old: number; stout: number;
  /** a soldier in the ranks: square, sparing of gestures; one under arms holds a musket or a pike */
  drilled: boolean; officer: boolean;
  /** a belt or a sash to put a thumb in; the season: hands go into the sleeves */
  belted: boolean; cold: boolean;
  /** P-10: a historical person's own bearing from their card: more stoop, the shoulders let down; H-53: or the scene's own word for one of its
   *  people (types/sandbox.ts Bearing): the line of the shoulders, the head, how far a soldier lets the drill go */
  bearing?: { stoop?: number; shoulders?: number; roll?: number; cock?: number; nod?: number; ease?: number } }

const DRILLED = /grenadier|gunner|warrior|greatcoat|chasseur/, OFFICER = /general|officer/;
export function personOf(f: Pick<Figure, 'id' | 'dress'> & Pick<Partial<Figure>, 'bearing'>, o: { old?: number; stout?: number; woman?: boolean; belted?: boolean; cold?: boolean; bearing?: Person['bearing'] } = {}): Person {
  return { id: f.id, woman: !!o.woman, old: o.old ?? 0.3 * habit(f.id, 23), stout: o.stout ?? 0, drilled: DRILLED.test(f.dress as Dress), officer: OFFICER.test(f.dress as Dress), belted: !!o.belted, cold: !!o.cold,
    /* the scene's own word for this figure comes over the card's */
    ...(f.bearing ? { bearing: { ...o.bearing, ...f.bearing } } : o.bearing ? { bearing: o.bearing } : {}) };
}

/** a habit of a person, 0 … 1 (gait.ts), kept once it is known: it is asked for in every frame */
const known = new WeakMap<Person, Map<number, number>>();
function own(p: Person, k: number): number {
  let had = known.get(p);
  if (!had) known.set(p, had = new Map());
  let v = had.get(k);
  if (v === undefined) had.set(k, v = habit(p.id, k));
  return v;
}

/* ———— the hands: the right one's; the left is its mirror. Points are on the body at rest, metres of a figure 1.7 m tall ———— */
const to = (at: V3, fingers: V3, palm: V3, over: Partial<Arm> = {}): Arm => hang({ at, fingers, palm, ...over });
/** the ways of holding a hand that stand by themselves */
export const HANDS = {
  /* the thumb in the belt, the fingers down over the hip */
  belt: to([0.168, 1.045, -0.105], [-0.45, -0.75, -0.35], [-0.45, 0.05, 0.9], { curl: 0.35, elbow: [1, -0.35, 0.45] }),
  /* akimbo, the back of the hand on the hip */
  hip: to([0.205, 1.03, -0.015], [-0.5, -0.45, -0.7], [-0.85, 0.1, 0.45], { curl: 0.3, elbow: [1, -0.1, 0.4] }),
  /* the hands laid one over the other below the belt; the left lies under */
  over: to([0.075, 0.925, -0.182], [-0.8, -0.58, -0.08], [-0.05, -0.12, 1], { curl: 0.3 }),
  under: to([0.06, 0.945, -0.158], [-0.86, -0.5, -0.05], [-0.05, -0.12, 1], { curl: 0.2 }),
  /* behind the back, a wrist in the other hand */
  behind: to([0.075, 0.985, 0.19], [-0.95, -0.28, 0.1], [0, 0.1, 1], { curl: 0.45, elbow: [1, -0.6, 0.55] }),
  behindUnder: to([0.055, 0.955, 0.225], [-0.95, -0.3, 0], [0, 0.1, 1], { curl: 0.55, elbow: [1, -0.6, 0.55] }),
  /* the arms folded on the chest */
  folded: to([-0.075, 1.185, -0.185], [-0.93, 0.3, 0.12], [0.1, 0.1, 1], { curl: 0.25, elbow: [0.75, -1, -0.1] }),
  foldedUnder: to([-0.035, 1.145, -0.155], [-0.97, 0.12, 0.2], [0.1, 0, 1], { curl: 0.5, elbow: [0.75, -1, -0.1] }),
  /* each hand in the other sleeve: the way to stand in frost */
  sleeve: to([-0.015, 1.09, -0.205], [-0.99, 0.02, 0.05], [0.05, 0.15, 1], { curl: 0.4, elbow: [0.8, -1, 0.1] }),
  sleeveUnder: to([-0.005, 1.075, -0.18], [-0.99, 0.04, 0.05], [0.05, 0.1, 1], { curl: 0.4, elbow: [0.8, -1, 0.1] }),
  /* the chin or the beard in the hand */
  chin: to([0.052, 1.352, -0.168], [-0.28, 0.93, 0.2], [-0.3, -0.05, 0.95], { curl: 0.55, elbow: [0.35, -1, -0.1] }),
  /* the elbow of that arm in the other palm */
  prop: to([-0.045, 1.13, -0.165], [-0.96, 0.12, -0.05], [0, 0.75, 0.65], { curl: 0.35, elbow: [0.7, -1, 0] }),
  /* the hand in the breast of the coat; at the lapel */
  breast: to([0.045, 1.215, -0.165], [-0.93, 0.25, 0.28], [0.25, 0.1, 1], { curl: 0.15, elbow: [0.9, -0.9, 0.2] }),
  lapel: to([0.09, 1.235, -0.165], [-0.25, 0.9, 0.15], [-0.5, 0, 0.85], { curl: 0.75, elbow: [0.8, -1, 0.1] }),
  /* on the hilt of a sword at the left hip (the left hand) */
  hilt: to([0.185, 1.0, -0.085], [-0.1, -0.5, -0.86], [-0.4, -0.85, 0.35], { curl: 0.6, elbow: [0.9, -0.5, 0.6] }),
  /* the palms together before the breast, in prayer */
  pray: to([0.032, 1.2, -0.215], [-0.03, 0.9, -0.42], [-1, 0, 0], { curl: 0.04, elbow: [0.55, -1, 0] }),
  /* the shawl held together at the throat */
  shawl: to([0.04, 1.275, -0.155], [-0.5, 0.8, 0.1], [-0.35, 0, 0.95], { curl: 0.8, elbow: [0.4, -1, 0] }),
} as const satisfies Record<string, Arm>;
export type Hand = keyof typeof HANDS;

/** a thing done with the hands now and then: what each does, and what the body does with it */
export interface Gesture { right?: Arm; left?: Arm; body?: Partial<Pick<Stance, 'lean' | 'stoop' | 'nod' | 'shrug' | 'cock' | 'roll' | 'yaw' | 'turn'>> }
/** the hands rubbed together in the cold; `t` runs on */
export const rubbing = (t: number): Gesture => {
  const k = Math.sin(t * 7.4), a = to([0.05, 1.13 + 0.012 * k, -0.265 - 0.022 * k], [-0.35, 0.4, -0.85], [-0.93, 0, 0.36], { curl: 0.12 }), b = to([0.05, 1.13 - 0.012 * k, -0.265 + 0.022 * k], [-0.35, 0.4, -0.85], [-0.93, 0, 0.36], { curl: 0.12 });
  return { right: a, left: b, body: { stoop: 0.12, nod: -0.16, shrug: 0.018 } };
};
/** the breath blown into the hands */
export const blowing = (t: number): Gesture => {
  const k = Math.sin(t * 2.6), a = to([0.047, 1.372, -0.215], [-0.25, 0.94, 0.1], [-0.75, 0, 0.66], { curl: 0.45, elbow: [0.35, -1, 0] });
  return { right: a, left: a, body: { stoop: 0.16 + 0.02 * k, nod: -0.2 - 0.03 * k, shrug: 0.028 } };
};
const REST: Gesture = {};
/** What people do with their hands standing at leisure: a gesture of `t`, by who they are. */
function leisure(p: Person): ((t: number) => Gesture)[] {
  const g = (right?: Hand, left?: Hand, body?: Gesture['body']) => (): Gesture => ({ ...(right ? { right: HANDS[right] } : {}), ...(left ? { left: HANDS[left] } : {}), ...(body ? { body } : {}) });
  const rest = () => REST, clasp = g('over', 'under'), behind = g('behind', 'behindUnder'), chin = g('chin', 'prop', { nod: -0.08, cock: 0.06 });
  if (p.woman) return [clasp, g('foldedUnder', 'folded'), ...(p.cold ? [g('sleeve', 'sleeveUnder', { shrug: 0.02 }), g('shawl', 'foldedUnder', { shrug: 0.02 }), blowing] : [g('shawl', 'under'), g('hip')]), rest];
  if (p.officer) return [behind, g('breast', 'hilt'), g(undefined, 'hilt'), clasp, chin, behind];
  if (p.drilled) return [rest, clasp, rest, ...(p.belted ? [g('belt', 'belt')] : []), ...(p.cold ? [rubbing] : [])];
  return [...(p.belted ? [g('belt', 'belt'), g('belt')] : [g(undefined, 'hip')]), g('folded', 'foldedUnder'), behind, ...(p.cold ? [g('sleeve', 'sleeveUnder', { stoop: 0.1, shrug: 0.02 }), g('sleeveUnder', 'sleeve', { stoop: 0.08, shrug: 0.02 }), rubbing, blowing] : [clasp, chin]), rest];
}

/** the hand raised before one, ready to speak */
export const READY = to([0.13, 1.09, -0.25], [-0.45, 0.1, -0.88], [-0.6, 0.55, 0.5], { curl: 0.3 });
/** The beats of a talk: where the right hand goes as one speaks, from the hand made ready; the left helps now and then. `t` runs on. */
function spoken(p: Person, beat: number, t: number): Gesture {
  const what = Math.floor(own(p, 500 + beat) * 7), small = 0.02 * Math.sin(t * 5.3), OPEN: V3 = [-0.1, 0.35, -0.93], UP: V3 = [-0.25, 0.94, 0.2];
  switch (what) {
    /* the open palm put forward: «judge for yourself» */
    case 0: return { right: to([0.2, 1.2, -0.42], OPEN, UP, { curl: 0.12 }), body: { nod: -0.03 + small } };
    /* both palms opened out: «what is there to do» */
    case 1: { const a = to([0.26, 1.13, -0.34], [0.35, 0.25, -0.9], UP, { curl: 0.14 }); return { right: a, left: a, body: { shrug: 0.03, cock: 0.08 } }; }
    /* the hand to the heart */
    case 2: return { right: to([0.0, 1.235, -0.165], [-0.9, 0.38, 0.1], [0.1, 0, 1], { curl: 0.12 }), body: { nod: -0.06, lean: 0.03 } };
    /* the finger raised, beating the words */
    case 3: { const k = 0.5 + 0.5 * Math.sin(t * 5.2); return { right: to([0.16, 1.32 - 0.05 * k, -0.34], [-0.1, 0.95, -0.3], [-0.75, 0.1, 0.6], { curl: 0.62 }), body: { nod: -0.05 * k } }; }
    /* the edge of the hand cuts the air */
    case 4: { const k = (0.5 + 0.5 * Math.sin(t * 4.6)) ** 2; return { right: to([0.12, 1.2 - 0.09 * k, -0.36], [-0.25, 0.25 - 0.4 * k, -0.95], [-0.95, 0, 0.2], { curl: 0.08 }), body: { nod: -0.06 * k } }; }
    /* the hand waved off to the side */
    case 5: return { right: to([0.42, 1.24, -0.24], [0.75, 0.1, -0.65], [-0.35, -0.65, -0.65], { curl: 0.2 }) };
    default: return { right: READY, body: { nod: small } };
  }
}

/* ———— the stance ———— */
export interface Moment { t: number; gait: Gait; look: Regard;
  /** the number the scene gives the figure: its phase */
  me: number }
/** A stance, and the hands led over it by a gesture: how far each has come. */
export interface Held { stance: Stance; over: { gesture: Gesture; k: number }[] }

const lot = (x: number): number => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** how a person stands when nothing is asked of them */
function standing(p: Person, m: Moment, pose: Figure['pose']): Stance {
  const { t, gait, me } = m, h = (k: number): number => own(p, k), walk = gait.walking, sw = gait.swing, idle = 1 - walk, breath = Math.sin(t * 1.3 + me);
  /* H-53: a soldier who has stood for hours lets the square go by as much as the scene says (`ease`); with none he stands as on parade */
  const ease = p.bearing?.ease ?? 0;
  /* the weight lies on one foot for a while, then goes over to the other */
  const P = 13 + 10 * h(61), W = idle * Math.tanh(2.6 * Math.sin((t / P) * Math.PI * 2 + 6.3 * h(62))) * (p.drilled ? 0.22 + (0.53 + 0.35 * h(63)) * ease : 0.75 + 0.35 * h(63));
  const old = p.old, square = p.drilled || p.officer ? 0.25 + 0.75 * ease : 1;
  const stoop = square * (0.03 + 0.1 * h(64) + 0.3 * old * old) + (p.bearing?.stoop ?? 0), swayed = pose === 'work' ? 0 : 1;
  const st = upright({
    lean: 0.035 * walk + 0.1 * old * old * square - 0.05 * p.stout, stoop, reach: square * (0.006 + 0.014 * h(65) + 0.03 * old),
    shift: 0.036 * W * swayed, tilt: 0.075 * W * swayed, roll: 0.05 * W * swayed + 0.014 * Math.sin(t * 0.31) + 0.02 * (h(66) - 0.5) * square + (p.bearing?.roll ?? 0),
    hips: 0.09 * sw * walk, turn: -0.12 * sw * walk + idle * 0.13 * Math.sin(t * 0.17 + me) * Math.sin(t * 0.071), shrug: 0.004 * breath + (p.drilled ? 0.004 : -0.012 * old) + (p.bearing?.shoulders ?? 0),
    /* P-15: each carries the head a little their own way: one a shade lower, one a shade higher, one cocked; the drilled hold it straight */
    fore: 0, cock: (0.05 + 0.07 * square) * (h(67) - 0.5) - 0.04 * W * swayed + (p.bearing?.cock ?? 0), nod: square * 0.09 * (h(68) - 0.45),
  });
  /* the arms: at a walk against the legs; at rest a little bent, the hands turned in, never alike */
  const arm = (side: -1 | 1): Arm => { const s = -side * sw, k = side > 0 ? 71 : 72, a = 0.36 * s * (s < 0 ? 0.8 : 1);
    return hang({ fore: a * walk + idle * (0.02 + 0.07 * (h(k) - 0.35) + 0.35 * stoop) + 0.014 * breath + 0.09 * stoop, out: 0.05 + 0.03 * h(k + 2) + 0.05 * p.stout + 0.006 * breath + (p.drilled ? -0.012 : 0), turn: 0.12 + 0.3 * h(k + 4),
      bend: 0.16 + 0.16 * h(k + 6) + 0.16 * walk + 0.24 * Math.max(0, s) * walk, wrist: 0.04 + 0.1 * h(k + 8), roll: 0.05 + 0.35 * h(k + 10), curl: 0.18 + 0.2 * h(k + 12) }); };
  st.left = arm(-1); st.right = arm(1);
  return st;
}
const angles = (fore: number, bend: number, out: number, turn: number, over: Partial<Arm> = {}): Arm => hang({ fore, bend, out, turn, ...over });

/** the ways the older poses of the scenes hold their arms, as they were given (types/sandbox.ts Pose) */
function posed(m: Moment, pose: Figure['pose'], st: Stance): void {
  const { t } = m, breath = Math.sin(t * 1.3);
  switch (pose) {
    case 'work': {
      const go = (side: number): Arm => angles(0.85 + 0.14 * Math.sin(t * 3.7 - side), 0.75 + 0.2 * Math.sin(t * 3.7 - side + 1), 0.16, 0.22, { curl: 0.45, wrist: 0.2 });
      st.left = go(-1); st.right = go(1); st.lean = 0.24; st.stoop += 0.14; st.nod = -0.42; break;
    }
    case 'read': {
      const a = to([0.1, 1.17, -0.3], [-0.35, 0.42, -0.84], [-0.72, 0.4, 0.56], { curl: 0.5 });
      st.left = a; st.right = a; st.lean += 0.04; st.stoop += 0.06; st.nod = -0.4 + 0.02 * Math.sin(t * 0.7); break;
    }
    case 'carry': {
      /* the load lies on the forearms, held to the body */
      const a = to([0.25, 1.125 + 0.004 * breath, -0.31], [-0.62, 0.12, -0.78], [-0.72, 0.62, 0.32], { curl: 0.4, elbow: [0.6, -1, 0.5] });
      st.left = a; st.right = a; st.lean -= 0.05; st.nod -= 0.04; break;
    }
    case 'pray': st.left = HANDS.pray; st.right = HANDS.pray; st.lean = 0.06; st.stoop += 0.08; st.nod = -0.3 + 0.02 * breath; break;
    case 'row': {
      const r = Math.sin(t * 2.2), a = angles(0.95 + 0.45 * r, 0.35 + 0.45 * (1 - r), 0.16, 0.1, { curl: 0.95 });
      st.left = a; st.right = a; st.lean = 0.18 * r; break;
    }
    case 'write':
      st.right = angles(0.7 + 0.02 * Math.sin(t * 1.1), 0.95 + 0.03 * Math.sin(t * 7.3) * Math.sin(t * 0.9), -0.02, 0.32, { curl: 0.6 }); st.left = angles(0.6, 1.08, 0.18, 0.3, { curl: 0.15 });
      st.lean = 0.14; st.stoop += 0.06; st.nod = -0.44; break;
    default: break;
  }
}

/* ———— seated ———— */
/** the hands of one who sits: the right one's and the left one's, given as the right's (its mirror) */
export interface Sit { pose: number; lean: number; right: Arm; left: Arm }
/* on the body of a figure that sits as in skeleton.ts: these stay where they lie while the chest breathes */
const rest = (at: V3, fingers: V3, palm: V3, curl: number): Arm => to(at, fingers, palm, { free: true, curl });
const onThigh = rest([0.125, 0.64, -0.249], [-0.18, -0.16, -1], [0.1, -1, 0.1], 0.16);
export const SITS: readonly Sit[] = [
  { pose: 5, lean: 0.03, right: onThigh, left: onThigh },
  /* the right hand in the breast of the coat, as the officers of the time sit to a painter */
  { pose: 14, lean: 0.02, right: to([0.045, 1.2, -0.16], [-0.93, 0.25, 0.28], [0.25, 0.1, 1], { curl: 0.15, elbow: [0.9, -0.9, 0.2] }), left: onThigh },
  /* leaning on a knee, the other hand turned in on the thigh */
  { pose: 13, lean: 0.16, right: rest([0.116, 0.611, -0.344], [-0.12, -0.5, -0.86], [0, -0.86, 0.5], 0.22), left: rest([0.15, 0.64, -0.169], [-0.86, -0.1, -0.5], [0, -1, 0.1], 0.2) },
  /* the hands one on the other in the lap */
  { pose: 12, lean: 0.03, right: rest([0.085, 0.655, -0.185], [-0.86, -0.12, -0.5], [0, -0.94, 0.34], 0.2), left: rest([0.081, 0.631, -0.199], [-0.86, -0.12, -0.5], [0, -0.94, 0.34], 0.24) },
  /* the forearms on the thighs, the hands between the knees */
  { pose: 15, lean: 0.2, right: rest([0.056, 0.6, -0.33], [-0.5, -0.72, -0.5], [-0.8, 0, 0.5], 0.35), left: rest([0.056, 0.6, -0.33], [-0.5, -0.72, -0.5], [-0.8, 0, 0.5], 0.35) },
];

/* ———— what is held for the whole of a scene ———— */
/** The musket and the pike stand by themselves; the hands find them. Where the shaft is: its foot and its head, m of a figure 1.7 m tall. */
export const SHAFT = { order: [[0.27, 0.02, -0.07], [0.272, 1.47, -0.08]], shouldered: [[-0.2, 0.84, -0.075], [-0.15, 2.28, 0.1]], pike: [[0.27, 0.02, -0.22], [0.262, 2.35, -0.2]], borne: [[0.262, 0.16, -0.16], [0.2, 2.47, 0.06]] } as const satisfies Record<string, readonly [V3, V3]>;
const GRIP = {
  order: to([0.312, 0.93, 0.0], [-0.22, -0.3, -0.93], [-0.97, 0.05, 0.22], { free: true, curl: 0.85, elbow: [1, -0.6, 0.5] }),
  shouldered: to([0.225, 0.885, 0.01], [-0.12, -0.42, -0.9], [-0.55, 0.75, -0.35], { curl: 0.7, elbow: [0.9, -0.7, 0.6] }),
  pike: to([0.302, 1.13, -0.135], [-0.12, 0.12, -0.98], [-0.98, 0.05, 0.15], { free: true, curl: 0.9, elbow: [0.8, -1, 0.3] }),
  borne: to([0.268, 1.07, -0.015], [-0.12, 0.05, -0.99], [-0.98, 0.05, 0.15], { curl: 0.9, elbow: [0.8, -1, 0.4] }),
  /* one hand up on the end of the yoke */
  yoke: to([0.335, 1.33, -0.02], [0.12, 0.92, 0.36], [-0.45, -0.25, -0.85], { curl: 0.7, elbow: [1, -0.7, -0.2] }),
};
/** under arms: a musket at the order or on the shoulder, a pike standing or borne on the march */
export type Arms = 'order' | 'shouldered' | 'pike' | 'borne';

/** one whose doing is to kneel is on the knees for the whole of the scene */
export const kneels = (f: Figure): boolean => f.does?.[0]?.act === 'kneel' && f.pose !== 'sit' && !f.path?.length;
/** H-29: a child in arms: the left forearm under it, its head in the crook of the elbow, the right hand about it from outside; rocked a little. It is held
 *  whatever else is going on: only the head turns to whom they are with. */
const nursing = (t: number): Gesture => { const w = Math.sin(t * 1.25), y = 0.006 * w; return { left: to([-0.09, 1.075 + y, -0.215], [-0.95, 0.12, -0.12], [0.1, 0.85, 0.5], { curl: 0.35, elbow: [0.95, -0.85, 0.1] }), right: to([0.045, 1.1 + y, -0.3], [-0.9, 0.2, 0.2], [0.1, 0.25, 0.96], { curl: 0.3, elbow: [0.9, -0.8, -0.1] }), body: { roll: 0.022 * w, lean: -0.03, nod: -0.16 + 0.02 * Math.sin(t * 0.4) } }; };
/** H-31: a stout body: the hands folded, held or crossed before the breast lie on the belly, not in it (people.ts `stouten` swells the trunk by the same bell) */
const overBelly = (a: Arm | undefined, stout: number): Arm | undefined => {
  if (!a?.at || a.at[2] > -0.05) return a;
  const u = (a.at[1] - 1.055) / 0.17;
  return { ...a, at: [a.at[0], a.at[1], a.at[2] - 0.1 * stout * Math.exp(-u * u)] };
};
/** The stance of a figure at a moment, and what its hands are led to; `arms` what it is under, `sit` the way it sits; `as`: in another pose than its own (one who has got up). */
export function stanceOf(f: Figure, p: Person, m: Moment, arms: Arms | null = null, sit: Sit | null = null, now: Now | null = null, as: Figure['pose'] = f.pose): Held {
  const { t, gait, look, me } = m, st = standing(p, m, as), over: Held['over'] = [], mine = t * (0.9 + 0.2 * lot(me + 0.3)) + me, low = !!sit || as === 'write' || as === 'row' || (as === f.pose && kneels(f));
  /* whoever has a load holds it, standing or going */
  posed(m, f.holds && f.holds !== 'buckets' && !low ? 'carry' : as, st);
  if (low) { st.shift = 0; st.tilt = 0; st.hips = 0; st.roll *= 0.3; }
  if (sit) { st.lean = sit.lean + 0.012 * Math.sin(mine * 1.3); st.stoop = 0.04 + 0.5 * st.stoop; st.right = sit.right; st.left = sit.left; }
  if (f.holds === 'buckets') st[own(p, 83) < 0.5 ? 'left' : 'right'] = GRIP.yoke;
  if (arms) { if (arms === 'shouldered') st.left = GRIP.shouldered; else st.right = GRIP[arms]; st.shrug += arms === 'shouldered' ? 0.006 : 0; }
  const doing = !!now?.laid.length && !f.holds, free = (as === 'stand' || as === 'walk') && !f.holds && !arms && !(doing && now!.k >= 1), armed = !!arms;
  /* the eyes wander, or are held by someone (regard.ts) */
  const wander = (armed ? 0.3 : 0.5) * Math.sin(mine * 0.23 + 1.7) * Math.sin(mine * 0.11 + me) * (1 - gait.walking), level = as === 'stand' || as === 'walk' || as === 'talk' || sit ? -0.03 + 0.04 * Math.sin(mine * 0.4) - 0.1 * p.old * st.stoop + (p.bearing?.nod ?? 0) : st.nod;
  st.yaw = mix(wander, look.yaw, look.hold); st.nod = mix(level, 0.4 * level + look.pitch, look.hold); st.turn += look.chest * look.hold;
  if (now?.look) { st.yaw = mix(st.yaw, now.look.yaw * 0.8, now.k); st.turn = mix(st.turn, now.look.yaw * 0.24, now.k); st.nod = mix(st.nod, now.look.pitch, now.k); }
  if (as === 'talk' && !doing) {
    /* one beat after another; between the thoughts the hand rests */
    const B = 2.1 + 1.1 * own(p, 81), x = mine / B, beat = Math.floor(x), u = x - beat, quiet = (b: number): number => (own(p, 700 + b) < 0.24 ? 0 : 1);
    st.nod += 0.045 * Math.sin(mine * 2.1) * Math.sin(mine * 0.7); st.lean += 0.025 * Math.sin(mine * 0.9);
    const on = quiet(beat) * (quiet(beat - 1) ? 1 : smooth(u / 0.24)) * (quiet(beat + 1) ? 1 : 1 - smooth((u - 0.74) / 0.26)), w = smooth(u / 0.32) * (1 - smooth((u - 0.7) / 0.3));
    over.push({ gesture: { right: READY }, k: on }, { gesture: spoken(p, beat, mine), k: on * w });
  } else if (free) {
    /* now one thing, now another: each held for most of its time */
    const all = leisure(p), P = 9 + 9 * own(p, 82), x = mine / P, k = Math.floor(x), u = x - k, pick = (i: number): (typeof all)[number] => all[Math.floor(own(p, 900 + i) * all.length)]!;
    const g = pick(k), same = pick(k + 1) === g, had = pick(k - 1) === g, on = (had ? 1 : smooth((u * P) / 0.9)) * (same ? 1 : 1 - smooth((u * P - (P - 0.9)) / 0.9));
    over.push({ gesture: g(mine), k: on * (1 - nearWalk(f, t)) });
  }
  /* what one is busy with comes over all of that; under arms the hand on the musket stays there */
  if (doing) for (const { gesture: g, k } of now!.laid) over.push({ gesture: arms ? { body: g.body, ...(arms === 'shouldered' ? { right: g.right } : { left: g.left }) } : g, k: k * now!.k * (1 - nearWalk(f, t)) });
  if (f.holds === 'infant') over.push({ gesture: nursing(t), k: 1 });
  if (p.stout > 0.45) for (const o of over) if (o.gesture.right?.at || o.gesture.left?.at) o.gesture = { ...o.gesture, right: overBelly(o.gesture.right, p.stout), left: overBelly(o.gesture.left, p.stout) };
  return { stance: st, over };
}
