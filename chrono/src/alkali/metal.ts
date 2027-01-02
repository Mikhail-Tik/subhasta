import type { Thing } from '../znat/thing';
import type { Phase } from './score';

/* One metal is one part: a file beside this one (natriy.ts, litiy.ts). The table, the knife, the dish and the water are common and know
   nothing of its name. A new metal = its file, its card in src/znat, its line in METALS (index.ts), its jar (tools/alkali/room.py). */
type Colour = readonly [number, number, number];
/** how it is to the eye */
export interface Look {
  /** the old skin: thin, thick, and the bare metal showing through; their mirrors; roughness of both */
  thin: Colour; thick: Colour; bare: Colour; thinMirror: Colour; bareMirror: Colour; rough: readonly [number, number];
  /** how wet with its oil, 0..1, one if not said */
  oily?: number;
  /** drawn lines along the stick, 0..1; how far bare metal shows, 0..1 */
  drawn: number; rubbed: number;
  /** what the air makes of the fresh cut: the first breath over the silver, then the dull skin and its mirror */
  breath: Colour; dull: Colour; dullMirror: Colour;
  /** roughness of the metal seen under the tarnished cut, edge reflectivity */
  patina?: readonly [number, number];
  /** the stick: 2 is round, more is squarer; how uneven */
  square: number; uneven: number;
}
/** how it is to the hand and in the water */
export interface Temper {
  /** how easily the knife goes, 1 is sodium; does it stick on the way, 0..1 */
  /** Physical inputs are optional for existing presets. Reaction is a relative rate for this reconstruction. */
  density?: number; melting?: number; reaction?: number;
  /** A vigorous reaction needs a second gesture, a screen and light cast by the metal. */
  fire?: { tint: Colour; screen: boolean; burst: boolean };
  knife: number; sticks: number;
  /** seconds for the fresh cut to go quite dull */
  air: number;
  /** draws itself into a ball in the water, or stays the piece it was */
  melts: boolean;
  /** seconds on the water; how hard the gas pushes it (at least, and by chance); how the water holds it; how loud it is (middle, swing) */
  secs: number; push: readonly [number, number]; drag: number; loud: readonly [number, number];
  /** the middle of the slice over the water, metres */
  rides: number;
  /** how near the eyes come to it on the water, 0..1: what runs is seen from afar, what floats quietly is looked at */
  close: number;
}
export interface Metal {
  /** id of the lesson and the address of the scene */
  id: string; name: string; thing: Thing; look: Look; temper: Temper;
  /** folder in plates/ with what differs in the painted room: the jar with its word, and where it is mirrored */
  pictures?: string;
  say?: Partial<Record<Phase | 'shield', string>>;
  /** «Что я вижу»: heading and paragraphs */
  why: { title: string; text: readonly string[]; from: string };
}
