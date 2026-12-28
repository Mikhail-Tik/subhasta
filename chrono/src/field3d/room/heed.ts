/* field3d/room/heed.ts — the people of a 1:1 scene notice the one who walks among them (task F-34; tests/heed.test.ts).

   The author's word of 24 Dec 2026 to the coordinator's proposal «отклик людей на зрителя: человек оборачивается, когда подходишь,
   уступает дорогу, отвечает жестом» — «Да». Step 1 is the look: who turns the head, how far, for how long, and who does not.

   How one answers depends on who one is and what one is at:
     · under arms (a sentry at his post, a rank, a patrol on its beat): the head stays where it is, the eyes go to the side;
     · at prayer, asleep: not at all;
     · a named person of history, one busy with the hands or a book, one in a talk: looks up for a second or two and goes back;
     · one who walks by: looks round on the way;
     · one who sits or stands at leisure: turns the head, the chest after it, some of them bow the head, and after a while
       they are used to the stranger and only glance now and then.
   And on the minute: a figure with doings by the hour (schema 2.19, acts.ts) answers by what it is at now — on guard it keeps
   its head, crossing itself it does not turn, at the fire with nothing to do it turns as anyone would.
   Each has a reach, a wait, a quickness of their own, from the name (gait.ts `habit`) — the same on every visit, and never a
   crowd turning as one. A viewer in flight is not there for them: what is over the roofs is not a guest.

   All of it is a reconstruction — no source tells how the people of 1812 met a visitor from our day — and the figure's card says
   so. Gestures of the time (a cap taken off, a hand to the shako) come with their sources in a later step, with the arms.

   The look goes out through regard.ts: `regards()` gives each figure's own look to `heeded()`, and with no viewer the answer is
   the figure's own look, bit for bit. What a figure remembers of the viewer is half a second of easing (when it noticed, how far
   its head has come): it follows the scene's clock, so a held scene holds it too. */

import type { Act, Doing, Figure } from '../../types/sandbox';
import type { Regard } from './regard';
import { angle, beatAt, habit, placeAt } from './gait';

export type Manner = 'ranks' | 'devout' | 'asleep' | 'person' | 'busy' | 'ease' | 'passer' | 'seated' | 'idle';

/** Where the viewer stands: on the plan of the scene (x east, z south, metres), in which space, which spaces are drawn with it,
 *  and whether they are on their feet (in flight or on the way in no one sees them); how they move, metres a second on the plan
 *  (none given: they stand). */
export interface Viewer { x: number; z: number; space: string; open: ReadonlySet<string>; afoot: boolean; vx?: number; vz?: number }

/** What the scene knows of a figure that the figure's record does not say by itself. */
export interface Rules {
  /** drawn with a musket: at his post or in the ranks when he stands or walks */
  armed(f: Figure): boolean;
  /** a person of history with a likeness of their own: at the act the document gives them */
  named(f: Figure): boolean;
  /** how far one who sits is let down, metres at 1,7 m of height (people.ts `SEAT`) */
  seat: number;
}

/* what a doing makes of the one who does it; a doing not named here (waiting, warming at a fire, looking out, smoking, listening,
   walking) leaves the figure to its pose */
const AT: Partial<Record<Act, Manner>> = {
  'stand-guard': 'ranks',
  pray: 'devout', 'cross-self': 'devout', bow: 'devout', kneel: 'devout',
  sleep: 'asleep', doze: 'asleep',
  talk: 'ease', argue: 'ease', shout: 'ease', applaud: 'ease', embrace: 'ease', weep: 'ease', 'read-aloud': 'ease', sing: 'ease',
  carry: 'busy', 'carry-two': 'busy', hold: 'busy', read: 'busy', write: 'busy', type: 'busy', phone: 'busy', drink: 'busy', eat: 'busy', sell: 'busy',
  buy: 'busy', count: 'busy', point: 'busy', knock: 'busy', sweep: 'busy', stoke: 'busy', dress: 'busy', hand: 'busy', rise: 'busy', vote: 'busy',
  signal: 'busy', sew: 'busy', make: 'busy', play: 'busy', mend: 'busy', link: 'busy', pick: 'busy',
};

/* the round of a figure's doings, as acts.ts `busy` keeps it: each lasts its `for` (16 s; 9,5 s for a hand raised — a sign of the
   cross, a bow, applause), with a rest of 4,5 s after it; one doing alone goes on without a rest; the round starts at a moment
   of the figure's own. tests/heed.test.ts holds the two together on every scene. */
const LAST = 16, RAISED_LAST = 9.5, PAUSE = 4.5, RAISED: Partial<Record<Act, true>> = { 'cross-self': true, bow: true, applaud: true };
interface Round { spans: { d: Doing; last: number; rest: number }[]; round: number; off: number }
function roundOf(f: Pick<Figure, 'id' | 'does'>): Round | null {
  const does = f.does;
  if (!does?.length) return null;
  const single = does.length === 1, spans = does.map((d) => ({ d, last: d.for ?? (RAISED[d.act] ? RAISED_LAST : LAST), rest: single && !RAISED[d.act] ? 0 : PAUSE }));
  const round = spans.reduce((a, x) => a + x.last + x.rest, 0);
  return { spans, round, off: habit(f.id, 950) * round };
}
function doingIn(r: Round | null, t: number): Doing | null {
  if (!r) return null;
  let u = (((t + r.off) % r.round) + r.round) % r.round, n = 0;
  while (u >= r.spans[n]!.last + r.spans[n]!.rest && n < r.spans.length - 1) { u -= r.spans[n]!.last + r.spans[n]!.rest; n++; }
  return u > r.spans[n]!.last ? null : r.spans[n]!.d;
}
/** Which of its doings a figure is at, at the scene's second `t`; null — it has none, or rests between two. */
export function doingAt(f: Figure, t: number): Doing | null { return f.part ? inStory(f, t) : doingIn(roundOf(f), t); }
/** H-25: one who has a part in a story is at the doing of its beat, or on the way */
const ON_THE_WAY: Doing = { act: 'walk', note: { text: 'Идёт.', provenance: [], evidence: 'reconstruction' } };
const inStory = (f: Figure, t: number): Doing | null => { const b = beatAt(f, t); return b ? f.does![b.does]! : null; };

/** How a figure answers the viewer, by who it is and what it is at — at this minute, when `doing` says what it is at now. */
export function mannerOf(f: Figure, rules: Pick<Rules, 'armed' | 'named'>, doing: Doing | null = null): Manner {
  const now = doing ? AT[doing.act] : undefined;
  if (now === 'asleep' || now === 'devout' || now === 'ranks') return now;
  if (f.pose === 'pray') return 'devout';
  if (rules.armed(f) && (f.pose === 'stand' || f.pose === 'walk') && now !== 'ease') return 'ranks';
  if (rules.named(f)) return 'person';
  if (now) return now;
  if (doing === ON_THE_WAY) return 'passer';
  switch (f.pose) {
    case 'work': case 'write': case 'read': case 'row': case 'carry': return 'busy';
    case 'talk': return 'ease';
    case 'sit': return 'seated';
    case 'walk': return f.path?.length || f.part ? 'passer' : 'idle';
    default: return 'idle';
  }
}

/* by manner: how near the viewer must come (m), how long the first look lasts (s, from–to), how far the neck turns (rad), whether
   the chest follows, how much of the head's turn is given at all, and what share of such people bow the head */
const BY: Record<Manner, { reach: number; first: [number, number]; neck: number; chest: number; share: number; nod: number }> = {
  ranks: { reach: 2.2, first: [0.9, 1.6], neck: 0.2, chest: 0, share: 0.9, nod: 0 },
  devout: { reach: 0, first: [0, 0], neck: 0, chest: 0, share: 0, nod: 0 },
  asleep: { reach: 0, first: [0, 0], neck: 0, chest: 0, share: 0, nod: 0 },
  person: { reach: 2.8, first: [1.4, 2.6], neck: 0.9, chest: 0, share: 0.85, nod: 0 },
  busy: { reach: 2.6, first: [1.2, 2.4], neck: 0.95, chest: 0, share: 0.9, nod: 0 },
  ease: { reach: 3.0, first: [1.6, 3.0], neck: 1.1, chest: 0.5, share: 1, nod: 0.35 },
  passer: { reach: 3.4, first: [1.8, 3.2], neck: 1.0, chest: 0, share: 1, nod: 0.45 },
  seated: { reach: 3.6, first: [5, 9], neck: 1.25, chest: 1, share: 1, nod: 0.7 },
  idle: { reach: 4.2, first: [6, 11], neck: 1.25, chest: 1, share: 1, nod: 0.7 },
};

/** A figure's own way of noticing: its manner with the measures that are its alone. */
export interface Way {
  manner: Manner;
  /** the viewer is noticed within this (m); from behind — at a little over half of it, by the steps */
  reach: number;
  /** seconds before the head starts to turn, and how long it takes to come round and to go back */
  wait: number; rise: number; fall: number;
  /** the first look lasts so long; then a glance of `glance` seconds every `again` */
  first: number; glance: number; again: number;
  neck: number; chest: number; share: number;
  /** bows the head once on noticing */
  nods: boolean;
}

export function wayOf(f: Figure, rules: Pick<Rules, 'armed' | 'named'>, doing: Doing | null = null): Way {
  const manner = mannerOf(f, rules, doing), b = BY[manner], h = (k: number): number => habit(f.id, k);
  return {
    manner, reach: b.reach * (0.8 + 0.4 * h(41)), wait: 0.2 + 1.0 * h(42), rise: 0.45 + 0.5 * h(43), fall: 0.9 + 0.7 * h(44),
    first: b.first[0] + (b.first[1] - b.first[0]) * h(45), glance: 1.2 + 0.8 * h(46), again: 8 + 6 * h(47),
    neck: b.neck, chest: b.chest, share: b.share, nods: h(48) < b.nod,
  };
}

/** What the card «Кто это» says of the answer: a reconstruction, named as one. */
export function heedLine(w: Way): string {
  const how = w.manner === 'ranks' ? 'под ружьём головы не поворачивает, только косится'
    : w.manner === 'devout' ? 'молится и не оборачивается'
      : w.manner === 'asleep' ? 'спит и не оборачивается'
        : w.manner === 'passer' ? 'оглядывается на ходу'
          : w.manner === 'seated' || w.manner === 'idle' ? `оборачивается${w.nods ? ' и кивает' : ''}`
            : `поднимает взгляд${w.nods ? ', кивает' : ''} и возвращается к своему`;
  return `Отклик на зрителя: ${how} — реконструкция.`;
}

const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const smooth = (x: number): number => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
/** one right behind is not seen but heard: at this turn from the heading (rad) the reach shortens */
const BEHIND = 2, HEARD = 0.55;
/** once noticed, the viewer is kept in mind a little farther than they were noticed at */
const KEPT = 1.3;
/** the eye of one who walks, metres over the floor; nearer than `CLOSE` the direction to the viewer means nothing */
const EYE = 1.6, CLOSE = 0.3;
/** the head lifts and drops so far (rad), as in regard.ts; the bow of the head, and when it comes after the look */
const LIFT = 0.32, BOW = 0.2, BOW_AFTER = 0.35, BOW_LASTS = 0.75;

/** How far a figure attends at `age` seconds after it has noticed (the wait already taken off): 1 through the first look, then a
 *  glance now and then. */
export function attending(w: Pick<Way, 'first' | 'glance' | 'again'>, age: number): number {
  if (age < 0) return 0;
  if (age < w.first) return 1;
  return (age - w.first) % w.again > w.again - w.glance ? 1 : 0;
}
/** The bow of the head at `age`: down and up once, after the head has come round. Radians, down is negative. */
export function bowing(w: Pick<Way, 'nods' | 'rise'>, age: number): number {
  if (!w.nods) return 0;
  const u = (age - w.rise - BOW_AFTER) / BOW_LASTS;
  return u > 0 && u < 1 ? -BOW * Math.sin(Math.PI * u) ** 2 : 0;
}

/** Two looks in one: the figure's own (`own`, with its own share `own.hold`) and the look at the viewer taken at `k` of the
 *  whole. Exact for the stance that reads it (head = mix(wander, yaw, hold)): the head ends at (1 − k) of where it was by itself
 *  and k of the way to the viewer. */
export function blend(own: Regard, to: { yaw: number; pitch: number; chest: number }, k: number): Regard {
  if (!(k > 0)) return own;
  const hold = 1 - (1 - k) * (1 - own.hold), keep = (1 - k) * own.hold;
  return { yaw: (keep * own.yaw + k * to.yaw) / hold, pitch: (keep * own.pitch + k * to.pitch) / hold, chest: (keep * own.chest + k * to.chest) / hold, hold };
}

/** Who gives way to the viewer (F-35): one who walks by and one who stands at leisure. Not a rank or a sentry, not one who sits,
 *  works, prays or sleeps, not one in a talk, not a named person at the act the document gives them. */
export const givesWay = (m: Manner): boolean => m === 'passer' || m === 'idle';
/** the viewer is on their way at this pace or more (m/s); one in the way is one within `CLEAR` of the line of that way (m) and
 *  no farther ahead than `AHEAD`; one steps till `ROOM` from the line, by no more than `STEP` */
const PACE = 0.25, CLEAR = 0.55, AHEAD = 2.4, ROOM = 0.75, STEP = 0.6;
/** once aside, one stays there till the viewer is this far off (m) or has gone by; and is back in place this long after (s) */
const LET_BY = AHEAD + 0.6, GONE_BY = 0.4, BACK = 1.2;
/** Where one who stands at `p` steps to let the viewer by: across the viewer's way, to the side one is already on, far enough to
 *  leave the way free. Null — the viewer stands, or goes another way, or is not near yet. Metres on the plan. */
export function stepAside(p: { x: number; z: number }, v: Pick<Viewer, 'x' | 'z' | 'vx' | 'vz'>): { dx: number; dz: number } | null {
  const vx = v.vx ?? 0, vz = v.vz ?? 0, pace = Math.hypot(vx, vz);
  if (pace < PACE) return null;
  const ux = vx / pace, uz = vz / pace, rx = p.x - v.x, rz = p.z - v.z, ahead = rx * ux + rz * uz;
  if (ahead < 0.2 || ahead > AHEAD) return null;
  /* across the way: its left-hand normal (−uz, ux) */
  const side = -rx * uz + rz * ux;
  if (Math.abs(side) > CLEAR) return null;
  const by = clamp((side >= 0 ? ROOM : -ROOM) - side, -STEP, STEP);
  return { dx: -uz * by, dz: ux * by };
}
/** A step aside as the scene keeps it: where to, the scene's second it was decided at, and the second the way back began (null —
 *  still aside). The gait makes steps of it (gait.ts, lane L); heed.ts only says who, where and when. */
export interface Aside { dx: number; dz: number; out: number; back: number | null }

interface Mind { round: Round | null; ways: Map<Doing | null, Way>; in: boolean; since: number; k: number; last: number; yaw: number; pitch: number; aside: Aside | null }

export interface Heed {
  /** where the viewer stands this frame; null — no one is there to notice */
  see(v: Viewer | null): void;
  /** the look of a figure at the scene's second `t`, given the look it has by itself */
  look(f: Figure, own: Regard, t: number): Regard;
  /** a figure's way of noticing at the scene's second `t` (the card, the tests) */
  way(f: Figure, t?: number): Way;
  /** how far a figure attends to the viewer now, 0..1 */
  attention(id: string): number;
  /** the step aside a figure has taken to let the viewer by, or is coming back from; null — it is at its place */
  aside(id: string): Aside | null;
  /** F-45: the figure the viewer is in talk with (null — none): whatever its manner, it turns to the viewer — head, and the
   *  chest after it — and keeps its eyes on him while he stands within TALK metres */
  address(id: string | null): void;
}
/** how near the viewer stands for a talk to hold, m; how far the head and the chest of one spoken with may turn, radians */
export const TALK = 5, TALK_NECK = 1.3, TALK_CHEST = 0.6;

export function createHeed(rules: Rules): Heed {
  const minds = new Map<string, Mind>();
  let viewer: Viewer | null = null;
  const mind = (f: Figure): Mind => {
    let m = minds.get(f.id);
    if (!m) minds.set(f.id, (m = { round: roundOf(f), ways: new Map(), in: false, since: 0, k: 0, last: NaN, yaw: 0, pitch: 0, aside: null }));
    return m;
  };
  /* the way of this minute: by the doing the figure is at now (each doing's way is made once) */
  const wayAt = (f: Figure, m: Mind, t: number): Way => {
    const d = f.part ? inStory(f, t) ?? (placeAt(f, t).walking > 0.05 ? ON_THE_WAY : null) : doingIn(m.round, t);
    let w = m.ways.get(d);
    if (!w) m.ways.set(d, (w = wayOf(f, rules, d)));
    return w;
  };
  const shares = new Map<string, number>();
  let spokenWith: string | null = null;
  const eyeOf = (f: Figure): number => {
    const h = f.height ?? 1.68, low = f.pose === 'sit' || f.pose === 'write' || f.pose === 'row';
    return 0.93 * h - (low ? (rules.seat * h) / 1.7 : 0) - (f.depth ?? 0);
  };
  return {
    see(v) { viewer = v; },
    way: (f, t = 0) => wayAt(f, mind(f), t),
    attention: (id) => { const m = minds.get(id); return m ? smooth(m.k) * (spokenWith === id ? 1 : shares.get(id) ?? 1) : 0; },
    aside: (id) => minds.get(id)?.aside ?? null,
    address(id) { spokenWith = id; },
    look(f, own, t) {
      const m = mind(f), w = wayAt(f, m, t), v = viewer;
      shares.set(f.id, w.share);
      /* the scene's clock: a held scene holds the head; a leap of the clock is one long step and no more */
      let dt = t - m.last;
      m.last = t;
      if (!(dt > 0)) dt = 0; else if (dt > 0.25) dt = 0.25;
      let want = 0;
      /* back at one's place a moment after the way back began: a new step may be taken then */
      if (m.aside && m.aside.back !== null && (t - m.aside.back > BACK || t < m.aside.out)) m.aside = null;
      if (v && v.afoot && (w.share > 0 || spokenWith === f.id) && (f.space === v.space || v.open.has(f.space))) {
        const p = placeAt(f, t), dx = v.x - p.x, dz = v.z - p.z, far = Math.hypot(dx, dz);
        /* in the viewer's way: a step to the side, kept till they have gone by or are well off */
        if (!m.aside) { const s = givesWay(w.manner) ? stepAside(p, v) : null; if (s) m.aside = { ...s, out: t, back: null }; }
        else if (m.aside.back === null) {
          const pace = Math.hypot(v.vx ?? 0, v.vz ?? 0), ahead = pace < PACE ? 1 : (-dx * (v.vx ?? 0) - dz * (v.vz ?? 0)) / pace;
          if (far > LET_BY || ahead < -GONE_BY) m.aside.back = t;
        }
        const to = far > CLOSE ? angle(p.heading, Math.atan2(-dx, -dz)) : m.yaw;
        const reach = w.reach * (Math.abs(to) > BEHIND ? HEARD : 1) * (m.in ? KEPT : 1);
        const spoken = spokenWith === f.id && far < TALK;
        if (far < reach || spoken) {
          if (!m.in) { m.in = true; m.since = t; }
          const age = t - m.since - w.wait;
          want = spoken ? 1 : attending(w, age);
          m.yaw = spoken ? clamp(to, -TALK_NECK, TALK_NECK) : clamp(to, -w.neck, w.neck);
          m.pitch = clamp(Math.atan2(EYE - eyeOf(f), Math.max(far, CLOSE)), -LIFT, LIFT) + bowing(w, age);
        } else m.in = false;
      } else { m.in = false; if (m.aside && m.aside.back === null) m.aside.back = t; }
      m.k += clamp(want - m.k, -dt / w.fall, dt / w.rise);
      const k = smooth(m.k) * (spokenWith === f.id ? 1 : w.share);
      if (k < 1e-4) return own;
      /* one spoken with turns his body to the speaker as far as his feet let him; another only as his manner has it */
      const chest = spokenWith === f.id ? clamp(0.5 * m.yaw, -TALK_CHEST, TALK_CHEST) : clamp(0.28 * m.yaw, -0.2, 0.2) * w.chest;
      return blend(own, { yaw: m.yaw, pitch: m.pitch, chest }, k);
    },
  };
}

/* the scene on the screen: one at a time (room/index.ts sets it on mount and takes it away on dispose) */
let present: Heed | null = null;
/** The scene lets its people notice the viewer; null — no scene, or none of its people do. */
export function heedIn(h: Heed | null): void { present = h; }
/** A figure's look through the scene's heed: its own look when no one is there. regard.ts calls it for every figure. */
export function heeded(f: Figure, own: Regard, t: number): Regard { return present ? present.look(f, own, t) : own; }

/** How far a figure attends to the viewer now, and in what manner: for the hand that answers (greetings.ts, lane H). */
export function noticing(f: Figure, t: number): { k: number; manner: Manner } | null { return present ? { k: present.attention(f.id), manner: present.way(f, t).manner } : null; }

/** The scenes whose people do not notice the viewer: none. The council at Fili was walked first (all the manners are there: the
 *  council, a sentry, a patrol, two grenadiers in talk, the host of the hut, a woman going by); the way is the same in every
 *  scene and asks nothing of a scene's record, so every scene has it — and a scene that should not is named here, in one line. */
export const UNHEEDING: ReadonlySet<string> = new Set<string>();
/** Do the people of this scene notice the viewer? */
export const heeds = (scene: string): boolean => !UNHEEDING.has(scene);
