/* field3d/ranks.ts — BOARD F-44, a private's day: the viewer takes a man's place in the ranks of a battalion.

   The army's ranks are drawn for the distance (crowd.ts): a man at the viewer's elbow was thinned to dots so that the eye should not
   look into him. One who stands in the ranks has men at his elbow all the time. So the handful about him are drawn as people are in
   the 1:1 scenes — the same bodies, faces and small stories (field3d/vignettes.ts, room/people.ts) — each in the very place of the
   man of the ranks he is: the crowd leaves a spot free about the viewer (crowd.ts `uAway`), and these stand in it, rank for rank
   and file for file. Farther off the ranks are the army's own, as before.

   Here: which man the viewer is, who stands about him, and the spot. Pure reckoning (tests/ranks.test.ts). Who they are, what they
   do and what it rests on is the battle's own data (data/stories/ranks-<battle>.ts). */
import type { Vignette } from './vignettes';
import type { Rumour } from '../story/ranks/rumour';

/** A man of the ranks where the army has him (field3d/hit.ts `menNear`): the unit's row, his number in it, his place on the ground
 *  (m, x to the east, z to the south), the compass bearing he faces (radians) and his rank, 0 the front one. */
export interface Mate { row: number; man: number; x: number; z: number; yaw: number; rank: number }
/** One who stands about the viewer: how far to the viewer's right along the front, how far behind him, how far off (m). */
export interface Around extends Mate { right: number; behind: number; far: number }
export interface Place {
  me: Mate;
  /** those within the spot, the nearest first */
  mates: Around[];
  /** the spot the ranks leave free: its middle and its reach (m) */
  room: { x: number; z: number; r: number };
  /** the way the rank faces: a compass bearing in degrees, and the same as a figure's turn (degrees, counted the other way: 90 is the west) */
  bearing: number; turn: number;
}

/** The crowd thins a man within this of the eye (crowd.ts FADE: `close < 1.6`): the spot must cover it wherever the head turns. */
export const CLEAR = 1.6;
/** The spot: its middle a little before the viewer — he looks ahead more than back — and its reach. Twenty-odd men stand in it. */
export const AHEAD = 0.3, REACH = CLEAR + AHEAD;

/** Where `m` stands in the frame of one who faces `yaw` at (x, z): metres to his right, metres behind him. */
export function frameOf(me: { x: number; z: number; yaw: number }, m: { x: number; z: number }): { right: number; behind: number } {
  const c = Math.cos(me.yaw), s = Math.sin(me.yaw), dx = m.x - me.x, dz = m.z - me.z;
  return { right: dx * c + dz * s, behind: -dx * s + dz * c };
}

/** The viewer's place in the unit of row `row`: a man of the second rank — backs before him, a man behind — `along` of the way
 *  along the front (0 its left end, 1 its right; a third by default: not the flank, not the colours); of the front rank where the
 *  unit stands in one. Null when no man of that row is among `men`. */
export function placeIn(men: readonly Mate[], row: number, along = 1 / 3): Place | null {
  const own = men.filter((m) => m.row === row);
  if (!own.length) return null;
  const ranks = [...new Set(own.map((m) => m.rank))].sort((a, b) => a - b), rank = ranks[Math.min(1, ranks.length - 1)]!;
  const first = own.find((m) => m.rank === rank)!;
  const line = own.filter((m) => m.rank === rank).map((m) => ({ m, right: frameOf(first, m).right })).sort((a, b) => a.right - b.right);
  const me = line[Math.min(line.length - 1, Math.max(0, Math.floor(line.length * Math.min(1, Math.max(0, along)))))]!.m;
  /* forward of one who faces the bearing `yaw`: (sin, −cos) */
  const room = { x: me.x + Math.sin(me.yaw) * AHEAD, z: me.z - Math.cos(me.yaw) * AHEAD, r: REACH };
  const mates = men.filter((m) => m !== me && Math.hypot(m.x - room.x, m.z - room.z) < REACH)
    .map((m): Around => ({ ...m, ...frameOf(me, m), far: Math.hypot(m.x - me.x, m.z - me.z) })).sort((a, b) => a.far - b.far);
  const bearing = ((me.yaw * 180) / Math.PI % 360 + 360) % 360;
  return { me, mates, room, bearing, turn: -bearing };
}

/** A post: a company set in ranks at a point of the ground where the army's own record has no battalion, though the sources put its men there
 *  (the works of a position, held by companies the record gathers into battalions behind them). The battle's data name it. */
export interface Post {
  id: string;
  /** a point of the ground, and the metres to the east and to the south of it at which the viewer stands */
  at: { lat: number; lng: number }; east: number; south: number;
  /** the compass bearing the ranks face, degrees; the minutes of the day between which they stand there */
  bearing: number; from: number; to: number;
  /** how many files and ranks are drawn; the viewer's own file and rank, counted from the left and from the front (0 the first) */
  files: number; ranks: number; me: readonly [number, number];
  /** the unit whose men they are (the army's id), for the note */
  unit: string;
  /** a small scene of the field at the same point of the ground (field3d/vignettes.ts) whose people stand with this company: while the viewer is at
   *  the post they are people of his own set, on its clock, and the field does not draw them a second time */
  covers?: string;
}
/** elbow to elbow and rank behind rank, m: the measures the army's battalions on foot are drawn by (crowd specs) */
export const FILE = 0.62, RANK = 0.66;
/** The viewer's place at a post: `p` is where he stands. The men are set file by file and rank by rank about him, none quite on the line —
 *  each a few centimetres off, his own every time. */
export function postPlace(post: Post, p: { x: number; z: number }): Place {
  const yaw = (post.bearing * Math.PI) / 180, c = Math.cos(yaw), s = Math.sin(yaw), men: Mate[] = [];
  for (let r = 0; r < post.ranks; r++) for (let f = 0; f < post.files; f++) {
    const man = r * post.files + f, own = f === post.me[0] && r === post.me[1];
    const right = (f - post.me[0]) * FILE + (own ? 0 : (own01(-1, man, 6) - 0.5) * 0.1), behind = (r - post.me[1]) * RANK + (own ? 0 : (own01(-1, man, 7) - 0.5) * 0.1);
    men.push({ row: -1, man, x: p.x + right * c - behind * s, z: p.z + right * s + behind * c, yaw, rank: r });
  }
  const me = men[post.me[1] * post.files + post.me[0]]!;
  const room = { x: me.x + Math.sin(yaw) * AHEAD, z: me.z - Math.cos(yaw) * AHEAD, r: REACH };
  /* a post is a handful of men: all of them are people, however far along the rank */
  const mates = men.filter((m) => m !== me).map((m): Around => ({ ...m, ...frameOf(me, m), far: Math.hypot(m.x - me.x, m.z - me.z) })).sort((a, b) => a.far - b.far);
  const bearing = ((post.bearing % 360) + 360) % 360;
  return { me, mates, room, bearing, turn: -bearing };
}

/** The one of `mates` nearest to a spot of the viewer's frame (m to his right, m behind him), within `within` of it; null if none. */
export function mateAt(mates: readonly Around[], right: number, behind: number, within = 0.4): Around | null {
  let best: Around | null = null, far = within;
  for (const m of mates) { const d = Math.hypot(m.right - right, m.behind - behind); if (d < far) { far = d; best = m; } }
  return best;
}

/** A number of a man's own, 0 … 1, the same every time: his height, his years, the minute he does a thing in. */
export const own01 = (row: number, man: number, salt: number): number => { const x = Math.sin(row * 127.1 + man * 311.7 + salt * 74.7) * 43758.5453; return x - Math.floor(x); };

/** The people of the ranks about a place, as the battle's data tell them. */
export interface Company {
  v: Vignette; books: readonly { id: string; title: string; url: string }[];
  /** the viewer's own: the shape of the piece he leans on (field3d/musket.ts FIREARMS), the cloth of his sleeve and the facing of his cuff, his eye */
  own: { piece: string; cloth: number; cuff: number; /** his eye over the ground, m: he is as tall as his place in the rank has him */ eye: number };
  /** what is said among them that depends on the viewer (story/ranks/rumour.ts), which of the lines are a novel's own words, and how the two kinds
   *  of words are named on the screen */
  life: { rumour: Rumour | null; novel: readonly string[]; composed: string; quoted: string };
  /** the seconds between two volleys of the battery the men flinch at: their clock is set in step with it (army.ts SHOT) */
  every: number;
  /** the field's small scenes whose people this set carries itself (Post.covers) */
  covers?: readonly string[];
}
export interface CompanyOf {
  /** `shots`: when each gun of the nearest battery fires, seconds after its volley begins, the earliest first (none: no battery near) */
  company(place: Place, o: { unit: string; files: number; ranks: number; shots: readonly number[]; /** the post he stands at, if it is one */ post?: string }): Company; POSTS: readonly Post[];
}
/** the battles whose ranks have such people */
export const COMPANIES: Readonly<Record<string, () => Promise<CompanyOf>>> = { borodino: () => import('../data/stories/ranks-borodino-1812') };
