/* field3d/army.ts — the armies of the battle on the ground, man by man.

   Every unit the records put on the field at a minute stands there as battalions (squadrons, sotnias, batteries) in two lines,
   where its record puts it (core/battle.ts: the same rule as the plan, with the drill's stages between records). What is the
   source's and what is ours is said on the page (ARMY_NOTES):
     · where and when — the records (with their circles of error); between them the drill's stages, which never move a record;
     · how many men — the strength of the unit's own record in `forces` at the battle (date within three days), with its
       source; where the package has none, a stated scheme by the unit's level (a corps 16 battalions of 500, a division 8…);
     · formations and pace — the regulations of the time where they give a figure (data/research/v52/drill_1812.json), ours
       where they do not; a change of formation is walked by every man (field3d/crowd.ts);
     · fire, skirmishers and losses — a reconstruction, the losses held under the documented ones (field3d/losses.ts);
     · the uniform — the cartridge's plate of the same side and arm, as a sample (the plate is named on the page).
   Everything here is a function of the battle's time in seconds: a frame at 07:42:10 is the same however it was reached. */
import * as THREE from 'three';
import { DRILL, holds, legPlan, legWays, QUICK_SPEED, ROUTE_SPEED, STALE_MINUTES, type Stage, unitsAt, type UnitAt } from '../core/battle';
import type { EraIndex } from '../core/era';
import { isoToJdn } from '../core/calendar';
import type { BattleUnit, FactionId, TacticalBattle, Provenance, UniformDrawing, UniformPlate } from '../types/chronoglobe';
import { fromPlate, MATERIAL, type Palette } from './common';
import { frayFrom, frayTo, tornLeft } from './shared/fray';
import { BACK_FOR, CLASH, type Crowd, type Fallen, type Formation, type Gait, hash11, seedOf, type UnitPose, type UnitSpec } from './crowd';
import { type Deck, lengthOnWay, onWay, WayLine, Ways } from './crossing';
import type { Masonry } from './plan1812';
import { CHAIN, type Front, gone, halfWay, inTime, overFor, type Shift } from './shared/noman';
import { chainsOf, type Crenel, crenelsOf, downFrom, FIRST, GAP, footOf, type Garrison, lineOf, onward, type Post, postsOf, type WayDown, within } from './shared/rampart';
import { FIGURE, heightOf, HEIGHTS, statureOf } from './shared/stature';
import { garrisonOf, gunsOf, type Outline, outlinesOf, type Station } from './shared/banquette';
import { type House, nooksOf, POST_KIND, postAt, type Posted, type Seeker } from './shared/posts';
import { type Exodus, type Home, type Hit, passes, ROLE, Wounded } from './shared/wounded';
import { type Aim, LAY, laying, type Mark, markOf } from './shared/laying';
import { gunSeed, LATE, lateOf, READY, ROUND, type Rounds } from './shared/gunners';
import { hotOf } from './shared/underfire';
import { lipOf, onRight } from './shared/whiskers';
import { type Lines, aside, BATTALION_INTERVAL, behind, depthOf, divided, divisionFiles, evenly, extentOf, type Gate, GATE, gateOf, mirror, MIX, rideOf, slotOf, type Bout, waveOf, type WaveStep } from './drill';
import { coloursOf, coloursTold, madeWay, partyOf, POST } from './shared/colours';
import { SHOT_LIFE, type Shot } from './fire';
import { type Cut, cutOf, type Headgear, PLAIN, TEAM } from './geometry';
import { FILES } from './shared/filefire';
import { FORD_NOTE, WADE } from './shared/ford';
import { Wade, type Wader } from './shared/wade';
import { ALL_LOADED, VOLLEY_AT } from './shared/hold';
import { companyIn, downAt, faceLate, halfSquare, ROUND as PAST, rounded, shotAt, SQUARE, type Stand as InSquare, TUCK } from './shared/square';
import { lapped, strapOf } from './shared/nap';
import { asideOfBrooks, onDryGround, wetAt } from './shared/dryground';
import { type Bend, type Block, block as groundBlock, blockOf, goRound, MOST_ASIDE, onBend, standAside, Taking, touch, turnsOf } from './shared/elbowroom';
import { both, type Cut as Through, cutOf as wayCut, type Goer, openFor, type Standing, type Way as Opening } from './shared/passage';
import { armoured, cuirassed, type Dress, platesOfHorse } from './shared/plates';
import { marksOf, powderAfter, roadIn } from './shared/worn';
import { type Falls, Lying, ROOM } from './shared/lying';
import { SIT } from './shared/sitting';
import { alone, packFrom, saddleOf, saddles } from './shared/riderless';
import { type Shade, shadeOf, thickOf, tornOf } from './shared/torn';
import { unevenAt } from './shared/dressing';
import { EDGE } from './river';
import type { Ground } from './ground';
import { NIGHTS } from './night';
import { sunriseSunset } from '../core/sun';
import { dayOfYear } from '../core/calendar';
import { ceilings, countBy, cumulate, type Exposure, fallTimes, type SideLedger } from './losses';
import type { Emission } from './smoke';

type Kind = 'foot' | 'horse' | 'gun' | 'crew' | 'skirm' | 'team';
interface Seated { work: number; line: number; x: number; z: number; yaw: number; /** beside the work, not in it */ open?: boolean }
type State = BattleUnit['positions'][number]['state'];
interface Part {
  row: number; kind: Kind; ox: number; oz: number; men: number; first: boolean; seed: number; front: number; spacing?: number; /** L-124: its place in a work */ seat?: Seated;
  spec: UnitSpec;
  /** of a body of horse: the plate these squadrons wear; `loose` — a unit of cossacks, who ride and stand in open order: an uhlan's lance does not make him one, and cossacks beside other horse keep the line, for
   *  their open order is four hundred metres to a squadron */
  wears?: Dress;
  loose?: boolean;
  /** a company of skirmishers: the battalion it belongs to */
  bat?: Part;
  /** its share of the unit's losses (by its men and its place), and the seconds its men fall */
  weight: number; falls: number[];
  /** L-96: of a squadron: how many of its first j to fall left their horses in the ranks (shared/riderless.ts) */
  empty?: Uint16Array;
  /** L-117: a battalion on the fortress wall: the line it stands along (a row of Army.ways) and the middle of it, m; where that is and the way out of it; the
   *  gaps it holds; from when, s, and minute by minute whether the enemy is before it */
  wall?: { way: number; s: number; x: number; z: number; yaw: number; gaps: Crenel[]; from: number; hot?: Uint8Array; /** L-119: how it comes down, and its march when the town is left; which gap of the wall is its first */ down: WayDown | null; first: number; leaves?: Over };
}
export interface ArmyUnit {
  u: BattleUnit;
  men: number;
  /** the strength's source, or null when the figure is the scheme's */
  source: { what: string; men: number; provenance: Provenance } | null;
  /** L-117: the strength of the body it belongs to, when the record gives no other: a corps' figure is not its division's */
  whole: { name: string; what: string; men: number; provenance: Provenance } | null;
  plate: UniformPlate | null;
  /** a body of horse of several kinds: the plate of each, in the order they stand from the right; `own` — this very regiment's, not a sample of its arm */
  dress: Dress[];
  /** the plate of the men at its guns (the artillery's of its side), or null */
  crew: UniformPlate | null;
  parts: Part[];
  /** the batteries drawn with it (a scheme): guns and their crews, not counted in `men` */
  guns: number; gunners: number;
}
/* a unit's records in order, in the field's metres, the front it takes at each, and each leg's moving time */
interface Rec { m: number; x: number; z: number; state: State }
interface Leg {
  /** L-69: the bridge the leg goes over, and which end of it comes first; L-119: no bridge — it goes through a gate of the town's wall */
  over: { bridge: { deck: Deck; first: { x: number; z: number } } | null } | null;
  /** L-77: after an attack it leads away from an enemy who stands near: beaten off, whatever the record calls it */
  away?: boolean;
  travel: number; D: number; attack: boolean; move0: number; move1: number;
  /** the seconds it is under way, first to last (the forming before and after not counted) */
  go0: number; go1: number;
  /** its stages in order, and whether it has time to form up before and to deploy after */
  stages: Stage[]; starts: number[]; times: number[]; forms: boolean; deploys: boolean; firstLen: number; going: number;
}
interface Plan { recs: Rec[]; facing: number[]; legs: Leg[] }
/** `home` — where a battalion of the line has its place while it is away from it, in an attack */
interface PartPose { pose: UnitPose; engaged: boolean; home?: { x: number; z: number; yaw: number; /** from when to when it stands there, s (told while it is engaged) */ stays?: { from: number; to: number } } }
/* how a part is drawn up: its formation, its front, and whether its files are counted from the left (a battery that turns about
   does not carry its right-hand gun over to the left) */
interface Stand { form: Formation; yaw: number; flip: boolean }
/* a part's own way along a leg: straight from its place at one record to its place at the next, `L` metres on the heading
   `head`; how it stood, how it goes, how it stands after; the seconds it takes to change (0: the records leave no time, it stays
   as it goes); `walked`: the metres before this leg. Where the unit does not move (`still`), the change is made on foot at the
   next record's minute. */
/* what the men of a part wear */
interface Look { palette: number; head: Headgear; cuirass: boolean; lance: boolean; cut: Cut; wears?: Dress; loose?: boolean }
/* `narrow` (L-132): squadrons that attack through their own go in column as long as those stand in their way: the second they begin to form line, s */
interface Way { narrow?: number; x: number; z: number; dx: number; dz: number; L: number; head: number; from: Stand; go: { yaw: number; flip: boolean }; to: Stand; depart: number; arrive: number; walked: number; still: boolean; over?: Over; bend?: Bend }
/** (ours) for so many minutes a battalion waits for its own who move before it to stand there again */
const CHANGES = 8;
/** (ours) one who stands longer than this has chosen his ground clear of bushes, s */
const STOOD = 600;
/** (ours) a squadron goes from its column into line at the trot, s */
const SPREAD = 25;
/* L-69: the same leg over a bridge: its way (a row of Army.ways, `L` metres of it), the second it begins to form for the road, the
   second it sets off, how fast it goes, m/s, and the second it comes */
/* L-88: a wave of an attack: from when to when, and its steps (drill.ts waveOf()) */
interface Wave { at: number; to: number; steps: WaveStep[] }
/* L-95: a squadron's part in a fight: when it sets off, halts and is back; along `yaw` from its place, leg after leg (`way` m from `from`, `for` s from `t`); how far behind its place it needs clear ground */
interface Ride { at: number; halt: number; to: number; yaw: number; behind: number; bout: Bout; /** L-132: the square it rides round: how far from its place the middle of it is, and how far out the way round it lies, m */ round?: { d: number; r: number }; legs: { t: number; for: number; from: number; way: number; at(sec: number): { s: number; v: number } }[] }
/* L-128: a body of troops where it stands, from when to when */
interface Body extends Front { side: FactionId; part: Part; from: number; to: number; b: Block }
interface Holds { a: ArmyUnit; part: Part; from: number; to: number; x: number; z: number; yaw: number; attacks: boolean; i: number; at: number }
interface Growth { wood: Float32Array; yard: Float32Array; at(ch: Float32Array, x: number, z: number): number }
interface Occupied { from: number; to: number; d0: number; d1: number }
/** (ours) a chain gives ground to what comes in the next minute and a half: the moments looked at, s */
const SOON = [0, 30, 60, 90];
/** (ours) how far aside a chain may go out, m */
const ASIDE = [0, 12, -12, 24, -24, 36, -36, 48, -48, 60, -60];
const BODIES: ReadonlySet<Part['kind']> = new Set(['foot', 'horse', 'gun']), IN = { k: 0, back: false }, OVER_SMOKE = 24;
interface Over { way: number; form: number; off: number; v: number; came: number; /** L-119: how far along it its head (on the wall: its middle) is as it sets off, m */ at?: number }
interface Track { start: { x: number; z: number; at: Stand; lay: number }[]; lay: number[]; ways: Way[][] }

const SCHEME_BATTALIONS: Record<BattleUnit['level'], number> = { army: 24, corps: 16, division: 8, detachment: 4, brigade: 4, regiment: 2, battery: 0 };
/** L-132 (ours): how far the third row of squadrons and the fourth stand behind the one before, m: a squadron can wheel out */
const ROW_BEHIND = 90;
const SCHEME_SQUADRONS: Record<BattleUnit['level'], number> = { army: 32, corps: 24, division: 16, detachment: 8, brigade: 8, regiment: 4, battery: 0 };
/* L-111, ours: three battalions of four fire by files and the fourth by volleys; a puff of smoke of every platoon each PUFF s; less than FILES_LEAST s of it is not begun, and it is
   over FILES_AFTER s before the battalion leaves its place */
const PUFF = 4, FILES_LEAST = 45, FILES_AFTER = 28, byFiles = (p: Part): boolean => hash11(p.seed * 63.7) < 0.75;
/* ours: a battalion's volley every 24 s with the enemy within 600 m; a battery's shot every 40 s within 1000 m (the Musée de
   l'Armée's «portée utile … 1 000 m environ»); skirmishers out with the enemy within 1200 m, 150 m ahead, a sixth of a
   first-line battalion, a shot every 35–50 s; a horse turns to a new direction in 20 s */
/** how near a brook's edge a part may stand, metres (ours) */
const BROOK = 0.5;
/** L-132 (ours): a brook of less than a metre and a half does not stop a squadron at the gallop: half the breadth of the narrowest that does, m */
const LEAPT = 0.75;
/* L-80: how far from the standing enemy an attack stops, the most a unit is held back from its point, and how far its battalions may
   part for it, m (ours) */
/* L-118, ours: how long a battalion takes to go to its posts among the houses and back into its ranks, s; how far a skirmisher goes to a shelter, m */
const INTO = 80, SHELTER = 12;
const NOBACK = { x: 0, z: 0 };
/* L-78: how far a battalion goes for the enemy's line, how near the points come, how long they fight, and how often it is tried, m and s (ours) */
const REACH = 340, POINT = 2.3, EVERY = 1100;
const SHORT = 110, HELD = 900, HELD_HORSE = 1300, APART = 200;
/* L-88: how near the enemy must stand for a battalion to go at him, the most it goes, m, and how often, s (ours) */
const STORM = 700, BACK_MOST = 190, AGAIN = 1560;
/* L-95 (ours): how far a squadron rides for an enemy squadron and for foot, how near the foot it comes, how often it is tried, m and s; how far the beaten side goes behind
   its place and how far it is ridden after, m */
const RIDE = { horse: 460, foot: 560, short: 62, chain: 30, least: 58, again: 660, behind: 85, after: 80 } as const;
/* L-132 (ours): of the rides at a square seven in ten go past it, the others turn off so far short of it; how far aside of its front a squadron rides at a square, and how far the horse may stand off
   the square's front, radians; the battalions of the same line within so many metres form square too; it fires at so many metres (Roth, p. 98: «höchstens auf 20 Schritte»); a battalion of
   less than so many metres to a face has no room inside for its company */
const AT_SQUARE = { past: 0.7, short: 40, turn: 0.45, front: 0.8, beside: 330, fires: 16, least: 10.5, near: 130, far: 700 } as const;
/* L-105: how a battery's guns lie at a second: turned from its front, more to the flanks; how far its mark is (null — none); whether its own people mask it */
interface Lies { turn: number; meet: number; range: number | null; masked: boolean }
/* L-105: every so many seconds the bodies on the field are looked over for the batteries */
const SEEN = 40;
/* L-117: how big a body of each level is: a figure for a bigger one is not a smaller one's */
const SIZE: Readonly<Record<string, number>> = { army: 5, corps: 4, 'cavalry-corps': 4, division: 3, detachment: 2.5, brigade: 2, regiment: 1, battery: 0 };
/* L-117 (ours): how far a battery may go aside for a wall, m; how long after sunset one still sees to fire, minutes; how near the enemy must come to the wall for the men on it to fire, m; how far before a body a house stands in the way of its fire, m; how far
   before a body inside the walls the wall itself does, m */
const FAR_GUN = 90, DUSK = 90, WALL_RANGE = 450, HOUSE_BEFORE = 25, WALL_BEFORE = 400;
/* L-114: whose the ground of a yard is */
const YARD = {};
/* how far a unit's men are ever from their places by its centre, m: an attack, a way round (tests/laying.test.ts looks at every battle) */
export const ASTRAY = 1000;
/* (ours) L-116: nobody of the second line sits down with the enemy nearer than this, m; of the first, within the reach of its fire */
const WAITS_FROM = 400;
/* L-126: how long a body takes to dress its ranks when it has come, s; and the number that holds both: how far each man is off his place (0…1), and over it the whole body (shared/dressing.ts) */
/** What of a front (`half` of it to either hand of `at`) the ground of `b` shuts, m along the front, as far as it lies nearer than `far`: a battery that stands aslant shuts it with its near end */
export function nearerThan(b: Block, at: { x: number; z: number; yaw: number }, far: number, half: number): { lo: number; hi: number } {
  const c = Math.cos(at.yaw), s = Math.sin(at.yaw), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = b.x + b.c * b.hx * i! - b.s * b.hz * j! - at.x, z = b.z + b.s * b.hx * i! + b.c * b.hz * j! - at.z; return { u: c * x + s * z, f: s * x - c * z }; });
  let lo = Infinity, hi = -Infinity; const take = (u: number): void => { lo = Math.min(lo, u); hi = Math.max(hi, u); };
  P.forEach((p, k) => { const n = P[(k + 1) % 4]!; if (p.f < far) take(p.u); if (p.f < far !== n.f < far) take(p.u + ((far - p.f) / (n.f - p.f)) * (n.u - p.u)); });
  return { lo: Math.max(-half, lo), hi: Math.min(half, hi) };
}
const STRAIGHT = { ahead: 0, turn: 0 }, HOUSES_NEAR = 100, DRESSES = 45, lost = (each: number, k: number): number => each + (1 - each) * Math.min(1, k / 0.15) + k;
/* L-120: what of its own may stand before a battalion */
const OWN = ['foot', 'gun', 'horse'] as const, OWN_WORDS = ['свой батальон', 'своя батарея', 'своя конница'];
const VOLLEY = 24, SHOT = ROUND, VOLLEY_RANGE = 600, GUN_RANGE = 1000, SKIRMISH_RANGE = 1200, AHEAD = 150, /* L-120 (ours): how far ahead a body of its own keeps a battalion from firing */ MASKED = 300, SKIRMISH_SHARE = 1 / 6, TURN = 20, OUT = 120;
/* L-76 (ours): where else a chain goes out when another chain or a body stands on that ground, m ahead of its battalion */
const CHAINS = [0, 12, -12, 24, -24, 36, -36, 48, -48, 60, -60, 72, 84, 96, 108, 120].map((d) => AHEAD + d), BEYOND = [...CHAINS, 294, 318, 342];
/* a horse's whole stride at each gait, m (ours): the walk 1.7, the trot 2.6, the gallop 3.6, the charge 4.6 */
const HORSE_STRIDE = { walk: 1.7, trot: 2.6, gallop: 3.6, charge: 4.6 } as const;
const RUN_STEP = 1.05;
const HEADGEAR: Record<string, Headgear> = { shako: 'shako', kiver: 'kiver', bearskin: 'bearskin', 'helmet-crest': 'helmet', bicorne: 'bicorne', czapka: 'czapka', colpack: 'colpack', 'cossack-cap': 'cossack', 'militia-cap': 'cap' };
/* L-119: the ground of a column on its way from `s0` on, by pieces of 20 m: on each it is from the time its head has gone `from` metres to the time it has gone `to` */
const bedOf = (l: WayLine, s0: number, ahead: number, long: number, wall: boolean, slack = 10): { b: Block; from: number; to: number }[] => {
  const out: { b: Block; from: number; to: number }[] = [];
  for (let s = s0 + 10; s < l.length; s += 20) { const q = l.at(s); out.push({ b: groundBlock(q.x, q.z, wall ? q.yaw + Math.PI / 2 : q.yaw, wall ? 1.6 : 3.4, 11), from: s - ahead - slack, to: s - ahead + long }); }
  return out;
};
/** The palette of a plate. A kaftan has no facings: what the plate does not colour of its collar and cuffs, and a cap of cloth, is of the
 *  coat's own cloth; the piping (the cossacks' stripe, the top of their cap) takes the place of the epaulettes it does not wear. */
const dressOf = (d: UniformDrawing): Palette => {
  const p = fromPlate(d), named = (c?: string): string | null => (!c || c === 'unknown' ? null : c);
  if (named(d.frogging)) p.cords = named(d.frogging);   // a hussar's braid, on the breast and on the cap
  return d.body !== 'kaftan' ? p : { ...p, collar: p.collar ?? p.coat, cuffs: p.cuffs ?? p.coat, headgear: p.headgear ?? (d.headgear === 'militia-cap' ? p.coat : null), epaulettes: named(d.piping) ?? p.coat };
};

/** What the card «Что здесь точно, а что — нет» says of the armies (the engine's own account, kept with the engine). */
/* men to a company, for the count of officers drawn (three to a company): ours — a round figure between the establishments */
const COMPANY = 120;
/** a plate's name without its sheet numbers and album notes: «Кирасирский Его Величества полк (лист 12 …)» → «Кирасирский Его Величества полк» */
const workName = (n: string): string => n.replace(/\s*\([^()]*(?:\([^()]*\)[^()]*)*\)\s*$/, '').trim() || n;

/** What a touch on a figure shows: short lines for the screen, the sources and the editors' notes for «Источник». */
export interface FigureCard { title: string; lines: { label: string; text: string }[]; provenance: Provenance[]; note: string }

/** L-102: and of his moustache */
const LIP_NOTE = 'Усы — реконструкция. В ранце русского солдата с 14 июля 1808 г. лежала фабра, чёрная краска для усов (А. В. Висковатов, «Историческое описание одежды и вооружения российских войск», ч. 10, 1900, с. 210–211); у гренадер и унтер-офицеров усы показаны почти у всех, у рядовых — примерно у половины, у офицеров пехоты их нет. У французов усы полагались одним гренадерам: «Les seuls grenadiers porteront des moustaches» (É.-A. Bardin, Mémorial de l’officier d’infanterie, 1813, с. 156). Их рота показана на правом фланге батальона: так устав ставит её в первом батальоне полка (Règlement 1791 г., изд. 1793, с. 6), для остальных это допущение.';
/** L-105: at what the batteries fire */
const LAY_NOTE = 'Наводка батарей — реконструкция: места батарей взяты из записей плана, а во что они стреляли в данную минуту, источники не говорят. Батарея выбирает часть неприятеля, которую видит перед собой в пределах поворота лафета, держит её несколько выстрелов и берёт другую; когда её заслоняют свои, она молчит. Между выстрелами прислуга поворачивает орудие за хобот.';
/** L-110: how the eight men of a crew serve their gun */
const CREW_NOTE = 'Служба при орудии — по руководству Т. Дюртюби («Manuel de l’artilleur», 4-е изд., Париж, 1794, с. 85–89): восемь человек, место каждого и порядок действий — банник, заряд, прибить, протравить и вставить трубку, пальник. Сколько секунд занимает каждое действие, накат орудия силами прислуги и то, что русские расчёты работали в том же порядке, — реконструкция: от выстрела до выстрела 40 секунд.';
/** L-104: what the men of a line do while they wait under fire */
const WAIT_NOTE = 'Ожидание под огнём — реконструкция по свидетельствам очевидцев. И. Т. Радожицкий видел при Бородине, что «почти каждый солдат провожает ядро глазами» («Походные записки артиллериста», ч. 1, 1835, с. 153); А. С. Норов пишет, что разговоры там серьёзны («Война и мир (1805–1812)», 1903, с. 45). Поэтому люди ждущего строя смотрят вслед пролетевшему ядру, шепчут, русские крестятся, соседи поворачиваются друг к другу, а большинство стоит неподвижно. Доли — оценка редакции: из ста человек 60 неподвижны, 20 следят за ядром, 10 шепчут или крестятся, 10 смотрят на соседа. Отступающие шагом оглядываются на неприятеля: это допущение.';
/** L-101: what the card and «Источник» say of a soldier's height */
const HEIGHT_NOTE = 'Рост солдат — реконструкция по измеренным долям. Средний рост 1022 русских рядовых 1812 г. — 165 см, у французской линейной пехоты — столько же, у лёгкой — 162 (Д. Г. Целорунго, «Офицеры и солдаты российской армии эпохи Отечественной войны 1812 года», Бородино, 2017, с. 176–177). Насколько выше были гренадеры и ниже стрелки — наше допущение. Рота строилась по росту справа налево: самая рослая треть — первая шеренга, самая малорослая — вторая, остальные — третья (Règlement concernant l’exercice et les manœuvres de l’infanterie, 1 августа 1791 г., изд. 1793, с. 7). К дню боя порядок нарушен: место павшего занимал тот, кто стоял сзади, поэтому почти треть людей стоит не по росту — это допущение.';
/** L-117: of the men behind the teeth of a fortress wall */
const WALL_NOTE = 'Люди на крепостной стене — реконструкция по свидетельству участника похода. Капитан конной артиллерии императорской гвардии Ж. де Шамбре о Смоленске 5 (17) августа 1812 г.: Дохтуров разместил войска «в предместьях, в наружных укреплениях, в прикрытых путях и за зубцами на верху стены» («dans les faubourgs, les ouvrages extérieurs, dans les chemins couverts et derrière les créneaux du sommet de la muraille»; G. de Chambray. Histoire de l’expédition de Russie. 2e éd. T. 1. Paris, 1825, p. 312–313; перевод редакции). Какие батальоны стояли наверху, у каких зубцов и сколько людей — наше допущение: по ряду в три человека на промежуток между зубцами. Потери стоявших на стене отдельно не показаны: они в общем числе части.';
/** L-119: how long the men on the wall take to turn to the right before they go off, s (ours) */
const FACING = 3;
const DOWN_NOTE = 'Уход со стены — реконструкция. Капитан конной артиллерии императорской гвардии Ж. де Шамбре пишет о ночи на 6 (18) августа 1812 г., что город оставили «в порядке, быстро и в глубочайшей тишине» (Histoire de l’expédition de Russie. 2e éd. T. 1. Paris, 1825, с. 317–318; перевод редакции). Как сходили со стены, источник не говорит: через ближайшую башню, по трое в ряд — наше допущение.';
/** L-122: the wounded who go through the town */
const WOUNDED_NOTE = 'Раненые на улицах Смоленска — реконструкция по свидетельству очевидца. Принц Евгений Вюртембергский, командир 4-й пехотной дивизии, пишет о 5 (17) августа 1812 г.: за мостом его окружила «такая густая масса раненых», что пробиться было почти невозможно; ушедшие из боя заполняли «все широкие улицы от мостов до Малаховских ворот», а неприятельские ядра всё время били вдоль этого пути (Memoiren des Herzogs Eugen von Württemberg. T. 2. Frankfurt a. O., 1862, с. 4; перевод редакции). Сколько их шло в какой час, кто кого вёл, кого несли на ружьях, где садились отдохнуть и в какие дворы за Днепром их вели, источник не говорит: это наше допущение. Всего их не больше двух тысяч: столько лежит между двумя счетами русского урона — 4000 убитыми и ранеными по донесению Барклая-де-Толли и 6000 за 5 августа по Бутурлину и Толю (М. И. Богданович. История Отечественной войны 1812 года. Т. 1. СПб., 1859, с. 269).';
/** L-124: who holds an earthwork stands in it */
const WORK_NOTE = 'Флеши и батарея Раевского изнутри — реконструкция. Меры взяты из справочника французской артиллерии (Ж. Ж. Б. де Гассенди. Aide-mémoire à l’usage des officiers d’artillerie. Т. 2, 1798, с. 658–659): ступень за бруствером шириной 4½ фута, под полевое орудие — 10–12 футов, бруствер над ступенью чуть выше четырёх футов, чтобы солдат стрелял поверх него; что русские укрепления строили по тем же мерам, — допущение. Сколько орудий стояло в укреплении, говорит запись плана; на каком фасе какое — наше. На батарее Раевского орудия были внутри укрепления: так их видел на другое утро Л. Рот фон Шрекенштейн (Die Kavallerie in der Schlacht an der Moskwa. Münster, 1855, S. 90–91). Батальон в каждой флеши — по записи о 2-й сводно-гренадерской дивизии; в других укреплениях и кто где стоит — допущение.';
/** L-132: the square and the horse that rides round it */
const SQUARE_NOTE = 'Каре против конницы — реконструкция по свидетельству очевидца. Л. Рот фон Шрекенштейн был при Бородине в 4-м кавалерийском корпусе. Русская пехота, пишет он, дала огонь «самое большее на 20 шагов», а большая часть всадников «прошла мимо каре вправо и влево»; в тылу у них пехота «уже снова начинала стрелять» (L. Roth von Schreckenstein. Die Kavallerie in der Schlacht an der Moskwa. Münster, 1855, с. 94, 98, перевод редакции). Каре Измайловского и Литовского полков французская кавалерия не разорвала, даже обскакав их кругом (с. 31, прим. 24). Сколько было таких атак, в какую минуту, какой батальон строился в каре и где внутри стояли офицеры, знамя и рота стрелков — наше допущение. Рот видел и каре, у которого последние полки «закололи довольно много людей» (с. 95): такого прорыва на поле нет.';
export const ARMY_NOTES: readonly string[] = [
  WORK_NOTE,
  WALL_NOTE,
  'Знаки частей стоят там, куда их ставят записи плана, между записями — по прямой, и к минуте записи часть всегда на месте. Шаг — по уставу, где устав называет число: шаг в два фута (0,65 м), походом по дороге 85–90 шагов в минуту, скорым шагом 100 (французский устав 1 августа 1791 г., с. 22, 65, 130, 189–190); конь шагом 50–55, рысью 100–110, галопом 160–170 туазов в минуту (французский устав конницы 1788 г., с. 120); в атаку — рысью, после 500–600 шагов галопом, за 80–100 шагов «марш! марш!» (русский устав кавалерии 1797 г., с. 40). Реконструкция: последние 120 м атаки бегом (3 м/с), колонна к атаке строится в 600 м от цели, перестроение — 2,5 минуты, рысь — с 600 м, карьер — 8 м/с; один устав для обеих армий (русский пехотный устав 1797 г. даёт шаг не более ¾ аршина и 75 шагов в минуту — для церемониального марша).',
  'Строй: три шеренги, фут от груди до спины переднего (1791, с. 7); в колонне к атаке — дивизии по три шеренги, три шага между ними (с. 169); в походной колонне шеренги разомкнуты до трёх футов (с. 129), и солдаты идут не в ногу; между развёрнутыми батальонами 8 туазов (с. 330). Реконструкция: ширина ряда 0,62 м, восемь человек в ряд на походе, вторая линия в 230 м за первой. Офицеры и унтер-офицеры — у своих рот: капитан на правом фланге у первой шеренги, поручики и трое сержантов — в двух шагах за третьей (с. 8–9); одна рота на 120 человек, шпага и шарф — реконструкция. Цвета, которых лист формы не называет (ранец, чепрак, этишкет), — нейтральный тон: реконструкция. Каждое перестроение проходит пешком: человек идёт со своего места на новое, поворачиваясь туда, куда идёт; нога ставится на землю и не скользит.',
  'Строй не по линейке — реконструкция под уставом. Как батальон теряет равнение, сказано во французском уставе 1 августа 1791 г.: стоит знаменосцу уклониться, и одно крыло укорачивает шаг, другое удлиняет, в одной половине люди теснят друг друга, в другой между рядами открываются щели («l’alignement se perdroit; il surviendroit des poussées dans le demi-bataillon de droite, et de l’ouverture dans les files du demi-bataillon de gauche», с. 198); неверный шаг одного идёт от соседа к соседу до самого крыла (с. 49). А. А. Жомини тоже пишет о «flottement» батальона, который идёт развёрнутым (Précis de l’art de la guerre. Т. 2, 1838, с. 230). На сколько метров и в каком месте — наше допущение: у знамени равнение держится, к крыльям теряется, под огнём и на ходу больше, в резерве порядок остаётся. Батальоны корпуса тоже стоят не на одной прямой, а следуют за местностью: до двух-трёх десятков метров вперёд и назад.',
  'Живой строй — реконструкция: шеренга гнётся под огнём, хвост колонны растягивается, отбитый батальон отходит толпой, двое из ряда идут к перевязке и возвращаются. Кто именно, когда и сколько — наше допущение.',
  'В лесу строй рвётся: ряды теряют касание локтей, одни уходят вперёд, другие отстают. Командир вестфальского батальона Ф. В. фон Лоссберг о бое в лесу у Утицы, письмо от 9 сентября 1812 г.: «как во всех лесных делах, где каждый хочет командовать, всё сильно перемешалось» («wie bei allen Waldaffairen, wo ein jeder commandiren will, sehr durch einander ging». Loßberg F. W. von. Briefe in die Heimath. Cassel, 1844. S. 178; перевод редакции). На сколько шагов кто отстал — реконструкция.',
  'Кто часами ждёт приказа в лесу, садится. Лоссберг, там же, S. 178: «несколько часов мы провели там в бездействии, ожидая приказаний, и теряли от ружейных пуль солдат, которые сидели и отдыхали» («Mehrere Stunden brachten wir auch, Befehle erwartend, unthätig darin zu, wo wir manchen Soldaten sitzend und ruhend durch Flintenkugeln verloren»; перевод редакции). Сколько людей сидит и когда кто встаёт — реконструкция.',
  'Проход линий — реконструкция: батальон или эскадрон на месте пропускает своих сквозь строй — ряды на пути отходят за соседей или раздвигаются — и смыкается за ними. Где и когда — следует из путей в записях, кто именно и как — наше допущение.',
  'Волны атаки — реконструкция. Об атаке на флеши источник говорит: головные части французских колонн, поражаемые картечью и огнём егерей, «были опрокинуты в лес несколько раз» (М. И. Богданович. История Отечественной войны 1812 года. Т. 2. СПб., 1859, с. 178). Поэтому батальон первой линии наступающей части идёт вперёд, останавливается под огнём, подаётся назад, откатывается толпой и снова строится на своём месте. Который, когда, сколько раз и на сколько шагов — наше допущение; место и минута записи не меняются.',
  'Следы похода и боя — реконструкция: у каждого своя мера пыли (в холодные месяцы — грязи), выгоревшего сукна и пороховой копоти, у немногих нет кивера или видна повязка; цвета формы — по источнику. О пыли под Смоленском пишет очевидец, художник Х. В. Фабер дю Фор: колонны на дальних холмах поднимали «вихри пыли» (изд. 1895 г., с. 85, перевод редакции). Кто именно и сколько — наше допущение.',
  'Войска в городе — реконструкция: запись даёт место части, а не каждого человека, и ряды обходят дома. Ряд, перед которым стоит дом, продолжается за ним; стрелок в цепи у стены держится своего места.',
  'Кто держит предместье, дерётся из-за домов. Лейтенант вюртембергской пехоты Х. фон Мартенс о перестрелке у Смоленска 6 (18) августа 1812 г.: «Больше, чем русские, стоявшие за поленницами, были открыты огню мы за нашей низкой изгородью» («Mehr als die Russen, welche hinter Holzbeugen standen, waren wir hinter unserer niederen Hecke dem Feuer ausgesetzt». Martens C. von. Vor fünfzig Jahren. I. Stuttgart, 1862. S. 99; перевод редакции). Кто стреляет из-за угла, плетня или поленницы, кто ждёт за стеной и какая рота держит улицу — реконструкция.',
  'Конный бой — реконструкция. О бое у кургана 26 августа (7 сентября) 1812 года источник говорит: «атаки следовали за атаками» (Военная энциклопедия. Т. 5. СПб., 1911, статья «Бородино», с. 19–31). Поэтому эскадрон первой линии идёт на конницу, стоящую перед ним, рысью, потом галопом. Всадники рубятся один на один, меньше чем через минуту одна сторона уходит, другая её преследует, и обе собираются снова. Через лес, ручей и цепь стрелков эскадрон не атакует. То же пишет очевидец из 4-го кавалерийского корпуса Великой армии Л. Рот фон Шрекенштейн: русская конница налетала на артиллерию «с переменным успехом» (Die Kavallerie in der Schlacht an der Moskwa. Мюнстер, 1855, с. 102, перевод редакции). Который эскадрон, когда, сколько раз и кто взял верх — наше допущение.',
  SQUARE_NOTE,
  'Лошади без всадников — реконструкция по свидетельству очевидца. Л. Рот фон Шрекенштейн видел при Бородине, что лошади «ещё долго проделывали в строю все движения, когда их всадники были убиты», и что даже тяжело раненные чаще всего шли за своими полками (изд. 1855 г., с. 101, прим. 71, перевод редакции). Поэтому часть всадников падает одна, а их лошади с пустым седлом остаются в рядах. Каждая такая лошадь принадлежит павшему из счёта потерь; сколько их и где они стоят — наше допущение.',
  'Конница на месте — реконструкция: в долгом ожидании лошадь отдыхает то одной, то другой задней ногой, опускает шею, мотает головой, отмахивается хвостом, изредка бьёт копытом. Всадник оглядывается, опускает руку с саблей на бедро, наклоняется к шее лошади. Перед маршем и атакой все подбираются. Кто, когда и как долго — наше допущение.',
  'Под огнём — реконструкция по свидетельству очевидца. Л. Рот фон Шрекенштейн пишет, что при Бородине люди «чрезвычайно спокойно» выдерживали сильнейший огонь, и всё же «пригибание (когда ядра проносились вплотную над рядами) не прекращалось совсем» — даже у старых солдат, хотя опасность к этому мигу уже миновала; оглядывались на тех, кого убивало совсем рядом (изд. 1855 г., с. 42, прим. 28, перевод редакции). Поэтому там, где ядро летит низко, люди и всадники клонятся, каждый по-своему, и выпрямляются, а соседи оборачиваются на упавшего. Кто, насколько и как долго — наше допущение.',
  WAIT_NOTE,
  LAY_NOTE,
  CREW_NOTE,
  HEIGHT_NOTE,
  LIP_NOTE,
  'Знамёна — реконструкция по уставу и статье. Знаменосец стоит в первой шеренге, пятка древка у правого бедра, стража по сторонам; при наступлении они идут в шести шагах впереди, во время огня отходят на уровень третьей шеренги и не стреляют (французский устав 1 августа 1791 г., с. 10, 150, 157–158, 245). В русском батальоне два знамени, у егерей их не было («Военная энциклопедия», СПб., 1911–1915, статья «Знамя»). У какого полка какие цвета, мы не знаем; ветра в день Бородина прочитанные источники не называют, поэтому шёлк висит и раскрывается на ходу.',
  'Рукопашная — реконструкция: батальон первой линии бросается в штыки на линию, стоящую против него, около минуты дерётся и отходит к своему месту. Ровной линии в схватке нет: люди сходятся кучками, между ними просветы, задние держатся врозь, кое-кто бьёт прикладом. Который батальон, когда и сколько раз — наше допущение.',
  'Ружьё в руках — реконструкция: в ожидании его держат по-разному — у ноги, двумя руками на стволе, на сгибе руки, на плече — и перекладывают каждый в свою минуту; к залпам берут на плечо. Приёмы заряжания идут от устройства ружья: патрон скусить, порох на полку, порох и пулю в ствол, прибить шомполом. Сколько длится каждый — наше допущение.',
  'Стрельба пехоты — реконструкция по французскому уставу 1 августа 1791 г., с. 57–59 и 89–90: огонь двух шеренг. Стреляют первая и вторая, обе стоя; третья заряжает и передаёт ружьё второй. Начинает правый ряд взвода, за ним следующий, а после первого выстрела каждый «заряжает и стреляет, не равняясь на других» (перевод редакции); конец — по барабану. Три батальона из четырёх стреляют так, четвёртый — залпами; кто именно, сколько секунд занимает приём и что русские стреляли так же — наше допущение.',
  'Бой — реконструкция: пока противник ближе 600 м, батальон первой линии по нескольку минут стреляет, а если залпами, то каждые 24 с, а между этим стоит, смыкает ряды и ждёт — вероятно, большую часть сражения люди именно ждали; батальон, у которого больше половины фронта закрыто своими, не стреляет; орудие — выстрел каждые 40 с ближе 1000 м (дальность — по карточке Музея армии, с. 2); перед стоящей в бою пехотной частью — стрелки рассыпным строем, шестая часть батальонов первой линии, в 150 м впереди, каждый стреляет и заряжает в своём ритме и перебегает с места на место.',
  'Павшие — реконструкция под документом: лежат там, где упали, и остаются до конца дня; строй смыкается. Сколько — не больше нижней из документированных цифр потерь стороны за сражение, в доле нарисованных людей (цифры меньше 15 % численности — только убитые, только пленные, один день — не берутся). Когда и кто — наше допущение: потери идут, пока противник ближе 1,5 км, втрое чаще ближе 600 м, вшестеро — ближе 150 м; первая линия, стрелки и прислуга орудий теряют больше второй линии; часть не теряет больше 60 %. Место каждого — тоже наше: каждый лежит на своём месте, и там, где потом встанут пехота, орудие или упряжка, не лежит никто; кому не нашлось места рядом с рядами, тот раненым выходит из строя сам и падает в нескольких шагах.',
  'Ночь. Подтверждено расчётом: звёзды стоят на небе по дате, часу и месту, луна — там, где она была, и освещена настолько, насколько была. Реконструкция: костры биваков — примерно один на сто человек, рядами позади тех мест, куда части ставит план; часть, которую план впервые застаёт в атаке, ночует дальше от противника. Где горел каждый костёр, источники пакета не говорят.',
  'Султаны гренадер. У рядовых гренадерских полков на кивере чёрный волосяной султан, новый — с 4 февраля 1811 года: девять с половиной вершков в высоту (А. В. Висковатов. Историческое описание одежды и вооружения российских войск, ч. 10. СПб., 1900, с. 214, 216). Что в день сражения их не сняли — реконструкция: свидетельства об этом мы не нашли.',
];

/** a work the batteries may stand in: its place, its front, and the outline its record carries */
export interface Seat { x: number; z: number; yaw: number; kind?: string; trace?: { x: number; z: number }[]; /** how many guns its record gives it */ guns?: number; /** logs close its gorge */ palisade?: boolean }
/* L-124: a work as those who hold it use it: its crests, where its guns stand, whose they are */
interface Fortress { lines: Outline[]; guns: Station[][] }
/* a work a unit holds, from its record to the next, min; and the places its guns have there */
interface Hold { u: BattleUnit; work: number; from: number; to: number; own: boolean; told: boolean; d: number; at: { line: number; q: Station }[] }
/* the works a unit's battalions man: so far along its front, m; from so far behind its place to so far before it (its record is one point of a front of hundreds
   of metres); and how far behind the gorge a battalion that is to man it forms (ours) */
const MANS: Record<BattleUnit['level'], number> = { army: 700, corps: 700, division: 400, detachment: 260, brigade: 260, regiment: 200, battery: 0 }, MANS_BACK = 100, MANS_ON = 480, BEHIND = 45;
/* how far behind the gorge the ground of a work goes: its reserve and the teams of its guns, m (ours) */
const REAR = 34, TEAM_AT = TEAM[0] - 1;
/* how many guns a unit is drawn with: the record's, where it gives them (B-67: the flèches' artillery by what each work held); else a battery of twelve to a
   division, two to a corps (a scheme: the order of battle is not in the package) */
const gunsOfUnit = (u: BattleUnit): number => (u.arm === 'artillery' ? (u.guns && u.guns > 0 ? Math.min(24, Math.round(u.guns)) : 12) : u.arm === 'cavalry' || u.arm === 'cossacks' ? 0 : u.level === 'corps' || u.level === 'army' ? 24 : u.level === 'division' ? 12 : 0);

const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
const MOVING: ReadonlySet<Stage> = new Set(['route', 'approach', 'run', 'even']);
/* the state a unit stands in: the record it has reached (come there before its minute, the record it went to) */
const standingAt = (x: UnitAt): State => ((x.stage === 'halt' || x.stage === 'deploy') && x.to && x.legLength >= 1 ? x.toState! : x.state);

/** The men of a formation's front rank a viewer can walk up to, nearest to a place `lx` metres along its front from its centre
 *  (and to its mirror, for a formation counted from the other flank): not within six files of a line's end or two of a column's,
 *  where they can be spared. Other formations: their first man. */
export function frontMen(form: Formation, alive: number, g: { ranks: number; fileSpacing: number; columnFiles: number }, lx: number): number[] {
  const R = Math.max(g.ranks, 1), byFile = form === 'line' || divided(g), wide = form === 'line' ? Math.ceil(alive / R) : form === 'column' ? divisionFiles(0, alive, Math.max(g.columnFiles, 1), byFile ? R : 1) : 0;
  if (form === 'posts') return Array.from({ length: alive }, (_, n) => n);   // L-118: whoever stands nearest
  if (!wide) return [0];
  const keep = Math.min(form === 'line' ? 6 : 2, Math.floor((wide - 1) / 2));
  const file = (x: number): number => Math.min(wide - 1 - keep, Math.max(keep, Math.round(x / g.fileSpacing + (wide - 1) / 2)));
  const men = [...new Set([file(lx), file(-lx)])].map((f) => (byFile ? f * R : f)).filter((n) => n < alive);
  return men.length ? men : [0];
}

/* L-76: the share of a leg gone at a second of it, at an even pace over the whole time under way */
const goneOf = (leg: Leg, into: number): number => leg.stages.reduce((s, l, j) => (MOVING.has(l) ? s + Math.min(leg.times[j]!, Math.max(0, into - leg.starts[j]!)) / leg.going : s), 0);
/* L-76 (ours): a body goes round by the oblique step, its front half turned to where it goes; the wider the front, the less it turns: its flank would have to run */
const turnOf = (part: Part, turn: number): number => turn * Math.min(0.5, 14 / Math.max(1, part.kind === 'foot' || part.kind === 'skirm' ? part.spec.columnFiles * part.spec.fileSpacing : part.front));
/* where a company of skirmishers stands with its battalion: in the interval at the left of the line, behind the column */
const homeOf = (B: Part, form: Formation): { left: number; back: number } => (form === 'line' ? { left: B.front / 2 + 4 + (8 * B.spec.fileSpacing) / 2, back: 0 } : { left: 0, back: depthOf(form, B.men, { ...B.spec, crewPerGun: 8 }) + 2 });

/** within this of the eye a colour's cloth is hung by the way its bearer has gone, m (L-99) */
const FLAG_NEAR = 300;

export class Army {
  readonly units: ArmyUnit[] = [];
  /** the guns' shots of the last update still followed in the air (field3d/fire.ts) */
  readonly shots: Shot[] = [];
  private readonly atFrame = new Map<string, UnitAt>();
  private readonly byId = new Map<string, ArmyUnit>();
  private readonly plans = new Map<string, Plan>();
  private readonly tracks = new Map<ArmyUnit, Track>();
  /** L-76: where every part stands at every record, each on ground of its own */
  private readonly laid = new Map<ArmyUnit, { x: number; z: number; yaw: number; seat?: boolean }[][]>();
  /** L-76: how far ahead of its battalion each company's chain goes out at every record, m */
  private readonly ahead = new Map<ArmyUnit, number[][]>();
  /** L-76: the ground taken by those who stand, and how each part goes round them on each leg */
  private standing = new Taking();
  private chains = new Taking();   // the skirmishers' ground, the same way
  private readonly bends = new Map<ArmyUnit, (Bend | null)[][]>();
  /** … and the parts that wind their way between the others as a column */
  private readonly files = new Map<ArmyUnit, Over[][]>();
  /** L-69: the ways of the columns that go over a bridge */
  readonly ways = new Ways();
  private readonly index = new Map<ArmyUnit, number>();
  private readonly skirmishing = new Set<ArmyUnit>();
  /** figures on the field (for the card) */
  readonly total: number;
  /** the losses, side by side: the documented figure, the ceiling for the men drawn, how many lie at nightfall */
  readonly ledger: SideLedger[] = [];
  /* minute by minute: whether a unit stands engaged (its skirmishers out); the field's minutes */
  private engagedGrid: Uint8Array[] = [];
  /* L-90: the minutes each unit has been in the fire so far, minute by minute */
  private firedGrid: Uint16Array[] = [];
  private lastSec = 0;
  /** the nearest enemy of every unit, minute by minute, m (1500: farther) */
  private nearGrid: Float32Array[] = [];
  private gridFrom = 0;
  private gridTo = -1;
  private readonly clock: (time: string, date?: string) => number;
  /* the batteries that stand in the works. A battery goes into a work when it is an artillery unit's within 600 m of it, or when its unit stands within 150 m of
     the work (it holds it); a division's battery nearby stays before its division. L-124: gun by gun on the faces that look to the enemy, a part of a battery to a
     face; the guns a work has no place for stand in the open (shared/banquette.ts) */
  private readonly forts: Fortress[] = [];
  /** the battalions that man the works: `unit:record:part` → the work and its crest */
  private readonly manned = new Map<string, { work: number; line: number }>();

  /** `works`: the earthworks' places — a defending unit within 600 m sets its batteries in the nearest */
  constructor(private readonly b: TacticalBattle, private readonly g: Ground, private readonly crowd: Crowd, private readonly ix: EraIndex, firstRow: number,
    private readonly works: Seat[] = [], /** L-114: the yards of the villages: nobody takes his place in one */ private readonly yards: readonly Block[] = [],
    /** L-115: the woods of the place */ wood?: { wood: Float32Array; yard?: Float32Array; at(ch: Float32Array, x: number, z: number): number },
    /** L-117: its fortress walls */ stone?: Masonry | null,
    /** L-118: what stands on the lots of its villages: who fights there fights from behind it */ private readonly houses: readonly House[] = []) {
    if (wood) this.trees = (x, z) => thickOf(wood.at(wood.wood, x, z));
    if (wood?.yard) this.growth(wood as Growth);
    crowd.trodden = (b) => this.trodden(b); crowd.taken = (b) => !this.camped.free(b, 0, 1, 0);
    const plates = [...ix.uniforms.values()];
    const day0 = isoToJdn(b.date.start), day1 = isoToJdn(b.date.end ?? b.date.start);
    (crowd.uniforms.uRoad!.value as THREE.Vector4).set(...roadIn(Number(b.date.start.slice(5, 7))));   // the ground they have marched over
    const rows = new Map<string, number>();
    let paletteRow = firstRow;
    const rowOf = (p: UniformPlate | null): number => {
      const k = p?.id ?? '-';
      if (!rows.has(k)) { crowd.palette(paletteRow, p ? { ...dressOf(p.drawing), ...(!p.drawing.epaulettes && strapOf(p) ? { epaulettes: strapOf(p) } : {}) } : { ...MATERIAL }); rows.set(k, paletteRow++); }
      return rows.get(k)!;
    };
    this.clock = (time, date) => (date ? isoToJdn(date) - day0 : 0) * 1440 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
    let total = 0;
    for (const w of stone?.walls ?? []) if (w.height > 3) for (let i = 1; i < w.pts.length; i++) { const p = w.pts[i - 1]!, q = w.pts[i]!; this.bricks.push(groundBlock((p.x + q.x) / 2, (p.z + q.z) / 2, Math.atan2(q.z - p.z, q.x - p.x), Math.hypot(q.x - p.x, q.z - p.z) / 2, w.thickness / 2)); }
    /* L-117: who of the garrison goes up on the wall (the plan's file names the units): most of a unit's second line, and one battalion stays below */
    this.walls = stone?.walls ?? [];
    const fort = this.walls.find((w) => w.guard?.length), gaps = fort ? crenelsOf(fort, stone!.towers, (x, z) => g.heightAt(x, z)) : [];
    const posts = postsOf(gaps, b.units.filter((u) => fort?.guard!.includes(u.id) && u.arm !== 'artillery' && u.positions.length).map((u): Garrison => {
      /* (from the last record it holds the town by: after it the unit is over the river) */
      const p = this.plan(u), i = p.recs.reduce((q, x, k) => (x.state === 'defending' ? k : q), 0), r = p.recs[i]!;
      this.keepers = { side: u.side, to: Math.max(r.m, this.keepers?.to ?? 0), ring: fort!.pts };
      return { id: u.id, x: r.x, z: r.z, yaw: p.facing[i]!, battalions: Math.floor(SCHEME_BATTALIONS[u.level] / 2) - 1, files: Math.ceil(500 / 3) };
    }));
    this.holding();
    for (const u of b.units) {
      /* the strength: the unit's own record, at the battle */
      let source: ArmyUnit['source'] = null;
      const f = u.unitId ? ix.forces.get(u.unitId) : undefined;
      const near = (f?.strength ?? []).filter((s) => s.men && s.date && isoToJdn(s.date) >= day0 - 3 && isoToJdn(s.date) <= day1)
        .sort((x, y) => (x.provenance.certainty === 'V' ? 0 : 1) - (y.provenance.certainty === 'V' ? 0 : 1));
      const whole = near[0] && (SIZE[f!.level] ?? 0) > (SIZE[u.level] ?? 9) ? { name: f!.name, what: near[0].what, men: near[0].men!, provenance: near[0].provenance } : null;
      if (near[0] && !whole) source = { what: near[0].what, men: near[0].men!, provenance: near[0].provenance };
      const horse = u.arm === 'cavalry' || u.arm === 'cossacks';
      const dress = u.arm === 'cavalry' ? platesOfHorse(u, plates) : [], plate = dress[0]?.plate ?? this.plateFor(u, plates);
      const hat = (p: UniformPlate | null): Headgear => p ? HEADGEAR[p.drawing.headgear] ?? 'none' : u.arm === 'militia' || u.arm === 'cossacks' ? 'none' : u.side === 'russia' ? 'kiver' : 'shako';
      const palette = rowOf(plate), crew = plates.find((p) => p.side === u.side && p.arm === 'artillery') ?? null;
      /* (the crest of a helmet takes the plume's colour, and needs no other figure) */
      const cutBy = (p: UniformPlate | null): Cut => { const c = cutOf(p?.drawing); return { ...c, plume: c.plume && p?.drawing.headgear !== 'helmet-crest', lapped: lapped(p), straps: !!strapOf(p) }; }, cut = cutBy(plate), head = hat(plate);
      const parts: Part[] = [];
      const a: ArmyUnit = { u, men: 0, source, whole, plate, dress, crew, parts, guns: 0, gunners: 0 };
      if (u.arm === 'artillery') {
        this.seated(a, gunsOfUnit(u), 0, -60, palette, head);
      } else if (horse) {
        const per = u.arm === 'cossacks' ? 100 : 125;
        const n = source ? Math.max(2, Math.min(48, Math.round(source.men / per))) : SCHEME_SQUADRONS[u.level];
        const men = source ? Math.round(source.men / n) : per;
        const look = (p: UniformPlate | null, wears?: Dress): Look => { const loose = u.arm === 'cossacks'; return { palette: rowOf(p), head: hat(wears?.hat ?? p), cuirass: wears ? armoured(wears) : cuirassed(p), lance: loose || p?.arm === 'cossacks' || p?.drawing.weapon === 'lance', cut: cutBy(p), ...(wears ? { wears } : {}), loose }; };
        this.lines(a, n, men, 'horse', 160, dress.length ? dress.map((d) => look(d.plate, d)) : [look(plate)]);
      } else {
        const n = source ? Math.max(1, Math.min(40, Math.round(source.men / 520))) : SCHEME_BATTALIONS[u.level];
        const men = source ? Math.round(source.men / n) : 500;
        this.lines(a, n, men, 'foot', 230, [{ palette, head, cuirass: false, lance: plate?.drawing.weapon === 'lance', cut }], u.arm === 'infantry' || u.arm === 'guard', posts.get(u.id)?.slice(0, Math.max(0, Math.floor(n / 2) - 1)).map((q) => ({ ...q, gaps, down: downFrom(gaps, q.from, q.many, stone!.towers, fort!.pts, (x, z) => g.heightAt(x, z)) })));
        this.seated(a, gunsOfUnit(u), 0, -110, rowOf(crew), u.side === 'russia' ? 'kiver' : 'shako');
      }
      a.men = parts.reduce((n, p) => n + (p.kind === 'foot' || p.kind === 'horse' || p.kind === 'skirm' ? p.men : 0), 0);
      a.guns = parts.reduce((n, p) => n + (p.kind === 'gun' ? p.men : 0), 0);
      a.gunners = parts.reduce((n, p) => n + (p.kind === 'crew' ? p.men : 0), 0);
      total += a.men + a.gunners;
      this.index.set(a, this.units.length);
      if (parts.some((p) => p.kind === 'skirm')) this.skirmishing.add(a);
      this.units.push(a);
      this.byId.set(u.id, a);
      this.plans.set(u.id, this.plan(u));
    }
    this.total = total;
    NIGHTS.set(g, { b, men: new Map(this.units.map((a) => [a.u.id, a.source?.men ?? a.men + a.gunners])), walls: this.walls });
    this.parks();
    this.manning();
    this.exodus = this.wayOut(stone); const clear = this.exodus ? this.kept(this.exodus) : [];
    const held = this.ways.lines.length;
    this.layOut(clear);
    /* nobody stands on the road while a column goes over a bridge by it: the ways are reckoned first, then the places again */
    const over = this.units.filter((a) => this.plans.get(a.u.id)!.legs.some((l) => l.over));
    if (over.length) {
      const roads = over.flatMap((a) => this.roadOf(a));
      this.ways.lines.length = held; this.tracks.clear(); this.overs = null; this.standing = new Taking();
      this.layOut([...clear, ...roads]);
    }
    this.wayRound();
    this.lodge();
    this.assaults();
    this.passages();
    this.attacks();
    this.rides();
    /* the columns that go over a bridge: their ways are the figures' shader's too (L-69) */
    for (const a of this.units) if (this.plans.get(a.u.id)!.legs.some((l) => l.over)) this.track(a);
    if (this.ways.lines.length) crowd.setWays(this.ways);
    this.wading();
    this.garrison();
    this.carryOff();
    this.losses();
    this.masks();
    this.watch();
  }
  private readonly walls: Masonry['walls'];

  /* ───────── L-122: the wounded who go through the town and over its bridge (shared/wounded.ts) ───────── */
  private readonly exodus: { x: Exodus; line: WayLine; homes: { s: number; side: number; way: Home }[] } | null = null;
  /** who goes: the figures, their rows of the crowd, whose they are */
  wounded: { of: Wounded; rows: number[]; whose: ArmyUnit[]; side: FactionId } | null = null;
  /* from the gate's arch over the bridge that stands all the time to the street of the suburb behind it, and along it; the yards there whose gates stand open */
  private wayOut(stone?: Masonry | null): { x: Exodus; line: WayLine; homes: { s: number; side: number; way: Home }[] } | null {
    const x = stone?.exodus, net = this.g.roads, gate = stone?.towers.find((t) => t.gate && t.name === x?.gate), deck = net?.decks.find((d) => d.from === undefined);
    if (!x || !net || !gate || !deck) return null;
    const near = Math.hypot(deck.a.x - gate.x, deck.a.z - gate.z) < Math.hypot(deck.b.x - gate.x, deck.b.z - gate.z), s = near ? 1 : -1, far = near ? deck.fb : deck.fa;
    const beyond = this.houses.filter((h) => h.street && ((h.x - far.x) * deck.ux + (h.z - far.z) * deck.uz) * s > 0 && Math.hypot(h.x - far.x, h.z - far.z) < 900), first = [...beyond].sort((p, q) => Math.hypot(p.x - far.x, p.z - far.z) - Math.hypot(q.x - far.x, q.z - far.z))[0], street = first?.street;
    if (!street) return null;
    /* the stretch of the street between the first of its houses and the last */
    const run = new WayLine([...street]), own = beyond.filter((h) => h.street === street), along = (p: { x: number; z: number }, l: WayLine): { s: number; side: number } => {
      let best = Infinity, at = { s: 0, side: 1 };
      for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1]!, b = l.p[i]!, dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, f = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L2)), d = Math.hypot(a.x + dx * f - p.x, a.z + dz * f - p.z); if (d < best) { best = d; at = { s: a.s + (b.s - a.s) * f, side: dx * (p.z - a.z) - dz * (p.x - a.x) > 0 ? 1 : -1 }; } }
      return at;
    };
    const on = own.map((h) => along(h, run).s), lo = Math.min(...on) - 14, hi = Math.max(...on) + 6, ends = [run.at(lo), run.at(hi)], back = Math.hypot(ends[1]!.x - far.x, ends[1]!.z - far.z) < Math.hypot(ends[0]!.x - far.x, ends[0]!.z - far.z);
    const steps = Array.from({ length: 9 }, (_, i) => { const w = run.at(back ? hi + ((lo - hi) * i) / 8 : lo + ((hi - lo) * i) / 8); return { x: w.x, z: w.z }; });
    const way = net.over({ x: gate.x, z: gate.z }, deck, near ? deck.a : deck.b, steps[0]!, this.g).line;
    /* they come out from under the gate's arch, into the town */
    const under = way.p.filter((q) => q.narrow < 0.62 && q.s < 90), mid = under.length ? way.at((under[0]!.s + under.at(-1)!.s) / 2) : null, inside = mid ? way.p.filter((q) => q.s > under.at(-1)!.s - 1) : way.p;
    const line = new WayLine([...(mid ? [{ x: mid.x, z: mid.z, narrow: under[0]!.narrow }] : []), ...inside.slice(0, -1).map((q) => ({ x: q.x, z: q.z, narrow: q.narrow, ...(q.y > -9000 ? { y: q.y } : {}) })), ...steps]);
    const homes = own.filter((h) => h.home).map((h) => { const c = Math.cos(h.yaw), n = Math.sin(h.yaw), to = h.home!.map(([a, b]) => ({ x: h.x + c * a - n * b, z: h.z + n * a + c * b })); return { ...along(to[0]!, line), way: to }; }).sort((p, q) => p.s - q.s);
    return { x, line, homes };
  }
  /* nobody else takes his place on that way while they go by it */
  private kept(e: { x: Exodus; line: WayLine }): { b: Block; from: number; to: number; own: null }[] {
    const out: { b: Block; from: number; to: number; own: null }[] = [];
    for (let s = 10; s < e.line.length; s += 20) { const q = e.line.at(s); out.push({ b: groundBlock(q.x, q.z, q.yaw, 8.6, 11), from: e.x.from * 60, to: (e.x.until + 75) * 60, own: null }); }
    return out;
  }
  /** the town's houses are built: how broad its streets are, the wounded know from now on */
  housed(solid: (x: number, z: number) => boolean): void { this.wounded?.of.widen(solid); }
  private carryOff(): void {
    const e = this.exodus; if (!e) return;
    const whose = e.x.units.map((id) => this.byId.get(id)).filter((a): a is ArmyUnit => !!a && a.parts.some((p) => p.kind === 'foot'));
    if (!whose.length) return;
    /* the columns that go the same streets, over the same bridge */
    const columns: { line: WayLine; off: number; at: number; long: number; v: number; came: number; half: number }[] = [];
    for (const a of this.units) if (this.plans.get(a.u.id)!.legs.some((l) => l.over)) for (const row of this.track(a).ways) a.parts.forEach((part, k) => {
      const o = row[k]!.over; if (!o || part.kind === 'crew' || part.kind === 'team' || o.came < e.x.from * 60 || o.off > (e.x.until + 75) * 60) return;
      const long = part.wall ? part.front : lengthOnWay(part.spec, 'march', depthOf('march', part.men, { ...part.spec, crewPerGun: 8 }));
      /* a company of skirmishers goes behind its battalion's column */
      const deep = part.kind === 'skirm' && part.bat ? depthOf('march', part.bat.men, { ...part.bat.spec, crewPerGun: 8 }) + 2 : 0;
      columns.push({ line: this.ways.lines[o.way]!, off: o.off, at: (o.at ?? 0) - deep, long, v: o.v, came: o.came, half: part.kind === 'horse' ? 4.3 : 3.7 });
    });
    const men = 256, rows = 5, of = new Wounded(e.line, e.x, (p) => columns.flatMap((c) => { const w = passes(p, c, 6); return w ? [{ from: w.from, to: w.to, half: c.half * Math.min(1, p.narrow) + Math.min(w.off, 2) }] : []; }), e.homes, rows, men, (x, z) => this.g.heightAt(x, z));
    const own = Array.from({ length: rows }, (_, r) => {
      const { officers: _o, colours: _c, id: _i, name: _n, ...like } = whose[r % whose.length]!.parts.find((p) => p.kind === 'foot')!.spec;
      return this.crowd.add({ ...like, id: `wounded:${r}`, name: 'Раненые', men, files: men, ranks: 1, columnFiles: men });
    });
    this.wounded = { of, rows: own, whose: own.map((_, r) => whose[r % whose.length]!), side: whose[0]!.u.side };
    this.crowd.follow(of);
  }
  private readonly hitAgain = (h: Hit): Fallen => ({ x: h.x, z: h.z, yaw: h.yaw + (hash11(h.t * 0.013) - 0.5) * 0.8, t: h.t, row: this.wounded!.rows[h.row]!, variant: 1, seed: hash11(h.t * 0.0071 + h.man) });

  /* ───────── L-118: who holds a village fights from its houses (shared/posts.ts) ───────── */
  /** by a part's row and the record it stands at: the post of each of its men */
  private readonly nooks = new Map<string, Posted>();
  private lodge(): void {
    if (!this.houses.length) return;
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!, had = new Map<string, (Posted | null)[]>();
      p.recs.forEach((r, i) => {
        if (r.state !== 'attacking' && r.state !== 'defending' && r.state !== 'deployed') return;
        const seekers: Seeker[] = [], of: Part[] = [];
        a.parts.forEach((part, k) => {
          const bat = part.kind === 'skirm' ? part.bat : part.kind === 'foot' && part.first && !part.wall ? part : undefined;
          if (!bat) return;
          const q = laid[i]![a.parts.indexOf(bat)]!, d = bat === part ? 0 : this.outpost.get(part)?.find((q) => q.recs.includes(i))?.least ?? this.ahead.get(a)![i]![k]!; if (Number.isNaN(d)) return;   // (L-128: its own fill the place)
          const L = { ...part.spec, crewPerGun: 8 }, form = bat === part ? 'line' : 'open';
          seekers.push({ x: q.x + Math.sin(q.yaw) * d, z: q.z - Math.cos(q.yaw) * d, yaw: q.yaw, men: part.men, extras: bat === part ? (part.spec.officers ?? 0) + partyOf(part.spec.colours) : 0, party: partyOf(part.spec.colours), seed: part.seed, reach: bat === part ? Infinity : SHELTER,
            slot: (n) => slotOf(form, n, Math.fround(seedOf(part.row, n)), part.men, L) });
          of.push(part);
        });
        if (!seekers.length) return;
        const key = seekers.map((q) => `${q.x.toFixed(2)},${q.z.toFixed(2)},${q.yaw.toFixed(4)}`).join(';'), all = had.get(key) ?? nooksOf(seekers, this.houses);
        had.set(key, all);
        all.forEach((q, j) => { if (q) this.nooks.set(`${of[j]!.row}:${i}`, q); });
      });
    }
  }
  /* how far a part is in its posts at a second (0: in its ranks, 1: each at his own), and whether it is on its way back into the ranks */
  private inNooks(a: ArmyUnit, part: Part, k: number, i: number, sec: number): { nook: Posted; k: number; back: boolean } | null {
    const nook = this.nooks.get(`${part.row}:${i}`);
    if (!nook) return null;
    let { from, to } = this.stood(a, part, k, i, sec);
    for (const q of this.waves.get(part) ?? []) { if (q.to <= sec) from = Math.max(from, q.to); else to = Math.min(to, q.at); }
    for (const q of this.strikes.get(part) ?? []) { const end = q.at + q.out + CLASH + BACK_FOR + 5; if (end <= sec) from = Math.max(from, end); else to = Math.min(to, q.at); }
    if (this.manned.has(`${a.u.id}:${i}:${k}`)) to = Math.min(to, (this.plans.get(a.u.id)!.recs[i]!.m + STALE_MINUTES) * 60);   // (nobody knows where it is by then)
    if (to - from < INTO * 2 + 60) return null;
    const out = Math.min(1, (sec - from) / INTO), back = Math.min(1, (to - 4 - sec) / INTO), f = Math.min(out, back);
    return f > 0 ? { nook, k: f, back: back < out } : null;
  }

  /** the cartridge's plate of the unit's side and arm: a sample of the uniform, never a claim about this unit's own */
  private plateFor(u: BattleUnit, plates: UniformPlate[]): UniformPlate | null {
    const mine = plates.filter((p) => p.side === u.side);
    if (u.arm === 'infantry') return mine.find((p) => (p.arm === 'infantry' || p.arm === 'grenadiers') && p.drawing.weapon === 'musket') ?? null;
    if (u.arm === 'guard') return mine.find((p) => p.arm === 'guard' && p.drawing.weapon === 'musket') ?? null;
    if (u.arm === 'cossacks' || u.arm === 'militia' || u.arm === 'artillery') return mine.find((p) => p.arm === u.arm) ?? null;
    return null;
  }

  private add(spec: Omit<UnitSpec, 'id' | 'name'>, a: ArmyUnit, k: number): { row: number; spec: UnitSpec } {
    const full = { ...spec, id: `${a.u.id}:${k}`, name: a.u.name, ...(spec.kind !== 'foot' ? {} : spec.crewPerGun ? { lip: { ...lipOf(a.u), right: false } } : { height: heightOf(a.u, !spec.officers), lip: lipOf(a.u, !spec.officers) }) } as UnitSpec;
    return { row: this.crowd.add(full), spec: full };
  }

  /** n battalions (squadrons) of `men` in two lines, eight toises apart along the front, `depth` between the lines; a company
   *  of skirmishers from each first-line battalion where `skirmish` */
  private lines(a: ArmyUnit, n: number, men: number, kind: 'foot' | 'horse', depth: number, looks: readonly Look[], skirmish = false, up: readonly (Post & { gaps: readonly Crenel[]; down: WayDown | null })[] = []): void {
    /* L-132: a great body of horse stands regiment behind regiment, not in two lines a kilometre wide (Roth, p. 79 n. 54: «in geöffneter Regiments-Colonne»; p. 85, 93) */
    const rows = kind === 'horse' && n > 8 ? (n < 12 ? 3 : 4) : 2;
    const n1 = Math.ceil(n / rows), n2 = n - n1 - up.length;
    const ranks = kind === 'foot' ? 3 : 2, fs = kind === 'foot' ? 0.62 : 1.0;
    for (let k = 0; k < n; k++) {
      const first = k < n1, post = k < n1 + n2 ? undefined : up[k - n1 - n2]!, row_ = rows > 2 ? Math.floor(k / n1) : first ? 0 : 1, inLine = rows > 2 ? Math.min(n1, n - row_ * n1) : first ? n1 : post ? n - n1 : n2, at = rows > 2 ? k - row_ * n1 : first ? k : k - n1;
      const sk = skirmish && first ? Math.round(men * SKIRMISH_SHARE) : 0, own = men - sk;
      const front = Math.ceil(own / ranks) * fs;
      const gap = kind === 'foot' ? front + BATTALION_INTERVAL : a.u.arm === 'cossacks' ? 85 : 75;
      const ox = (at - (inLine - 1) / 2) * gap, oz = first ? 0 : depth + (row_ - 1) * ROW_BEHIND;
      const { palette, head, cuirass, lance, cut, wears, loose } = looks[Math.min(looks.length - 1, Math.floor(((at + 0.5) / inLine) * looks.length))]!;   // each kind in its own squadrons, side by side in both lines
      const spec: Omit<UnitSpec, 'id' | 'name'> = kind === 'foot'
        ? { kind: 'foot', men: own, files: Math.ceil(own / 3), ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: Math.max(12, Math.ceil(own / 9)), headgear: head, palette, ...(lance ? { pike: true } : {}), stride: DRILL.pace, officers: 6 * Math.max(1, Math.min(6, Math.round(own / COMPANY))), cut }
        : { kind: 'horse', men: own, files: Math.ceil(own / 2), ranks: 2, fileSpacing: 1.0, rankSpacing: 3.2, columnFiles: 12, headgear: head, palette, stride: HORSE_STRIDE.walk, cuirass, lance, cut };
      /* L-99: the colours of the battalion (shared/colours.ts) */
      const flags = kind === 'foot' ? coloursOf(a.u, Number(this.b.date.start.slice(0, 4)), k, [...a.u.id].reduce((q, c) => (q * 31 + c.charCodeAt(0)) % 9973, 7) / 9973) : [];
      if (post) { spec.files = post.many; spec.fileSpacing = GAP; }   // L-117: a file to a gap between the teeth
      else if (flags.length) spec.colours = flags;
      const { row, spec: full } = this.add(spec, a, a.parts.length);
      const part: Part = { row, kind, ox, oz, men: own, first, seed: hash11(row * 7.31 + 0.5), front, spec: full, weight: own * (first ? 1.4 : 0.6), falls: [], ...(wears ? { wears } : {}), ...(loose ? { loose } : {}) };
      if (post) {
        const line = lineOf(post.gaps, post.from, post.many), s = FIRST + ((post.many - 1) * GAP) / 2, m = line.at(s);
        Object.assign(part, { weight: 0, front: post.many * GAP, wall: { way: this.ways.add(line), s, x: m.x, z: m.z, yaw: m.yaw, gaps: post.gaps.slice(post.from, post.from + post.many), from: Math.min(...a.u.positions.map((q) => this.clock(q.time, q.date))) * 60, down: post.down, first: post.from } });
      }
      a.parts.push(part);
      if (sk > 0) {
        const s = this.add({ kind: 'foot', men: sk, files: Math.ceil(sk / 3), ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 8, headgear: head, palette, stride: DRILL.pace, cut }, a, a.parts.length);
        a.parts.push({ row: s.row, kind: 'skirm', ox, oz, men: sk, first: true, seed: hash11(s.row * 7.31 + 0.5), front: 8 * 0.62, spec: s.spec, bat: part, weight: sk * 1.8, falls: [] });
      }
    }
  }

  /** the ground under a man's feet: the survey's, and the bank of a work over it (L-124) */
  private height(x: number, z: number): number { return this.g.heightAt(x, z) + this.crowd.over(x, z); }
  /* L-124: whose guns stand in which work, and when. An artillery unit's within 600 m of it, a unit's that stands within 150 m of it (it holds it), or one's
     before whose front it lies, when the others have left: at Borodino the 6th corps after the 7th at Raevsky's battery */
  private readonly holds = new Map<string, Hold>();
  private holding(): void {
    /* a work closed all round looks where those look who hold it: its outline does not say (the page's guess by the nearest record turned the Royal bastion's guns on the town). Before the
       day of the field there is no enemy on it to look at */
    for (const w of this.works) {
      const o = outlinesOf(w)[0]!; if (!o.closed) continue;
      let least = 150 + Math.max(...o.pts.map((q) => Math.hypot(q.x - o.c.x, q.z - o.c.z)));
      for (const u of this.b.units) { const p = this.plan(u); p.recs.forEach((r, i) => { const d = Math.hypot(o.c.x - r.x, o.c.z - r.z); if (r.state === 'defending' && r.m >= 0 && d < least) { least = d; w.yaw = p.facing[i]!; } }); }
    }
    const all: Hold[] = [], lines = this.works.map((w) => outlinesOf(w));
    for (const u of this.b.units) {
      if (!gunsOfUnit(u)) continue;
      const p = this.plan(u);
      p.recs.forEach((r, i) => {
        if (r.state !== 'defending') return;
        const to = i < p.legs.length ? p.recs[i + 1]!.m : r.m + STALE_MINUTES;
        this.works.forEach((w, work) => { const d = Math.hypot(w.x - r.x, w.z - r.z), own = d < (u.arm === 'artillery' ? 600 : 150); if (own || lines[work]!.some((o) => this.onFront(o, r, p.facing[i]!, u.level))) all.push({ u, work, from: r.m, to, own, told: w.guns !== undefined, d, at: [] }); });
      });
    }
    /* each unit one work: that whose record gives it guns, then the nearest */
    all.sort((p, q) => Number(q.told) - Number(p.told) || Number(q.own) - Number(p.own) || p.d - q.d);
    for (const h of all) { const was = this.holds.get(h.u.id); if (!was) this.holds.set(h.u.id, h); else if (was.work === h.work && h.to > was.from) { was.from = Math.min(was.from, h.from); was.to = Math.max(was.to, h.to); } }
    const mine = [...this.holds.values()].sort((p, q) => Number(q.own) - Number(p.own) || p.d - q.d);
    this.works.forEach((w, work) => {
      const come = mine.filter((h) => h.work === work);
      w.guns ??= come.reduce((n, h) => n + gunsOfUnit(h.u), 0);
      const guns = gunsOf(w, lines[work]!), at = guns.flatMap((q, line) => q.map((s) => ({ line, q: s })));
      this.forts.push({ lines: lines[work]!, guns });
      const taken: Hold[] = [];
      for (const h of come) { h.at = at.filter((q) => !taken.some((o) => o.from < h.to && o.to > h.from && o.at.includes(q))).slice(0, gunsOfUnit(h.u)); taken.push(h); }
    });
  }
  /* whether a work lies on the front of a unit that stands at r, facing `lay`, and looks where it looks */
  private onFront(o: Outline, r: { x: number; z: number }, lay: number, level: BattleUnit['level']): boolean {
    const s = Math.sin(lay), c = Math.cos(lay), dx = o.c.x - r.x, dz = o.c.z - r.z, on = s * dx - c * dz;
    return Math.abs(c * dx + s * dz) < MANS[level] && on > -MANS_BACK && on < MANS_ON && o.fx * s - o.fz * c > -0.2;
  }
  /* a unit's guns: a battery to twelve side by side; of a unit that holds a work, as many as there is room for by its faces, the others as a battery beside them */
  private seated(a: ArmyUnit, guns: number, ox: number, oz: number, palette: number, head: Headgear): void {
    const hold = this.holds.get(a.u.id), work = hold && hold.at.length ? hold.work : -1, groups: { n: number; spacing: number; seat?: Seated }[] = [];
    let left = guns;
    for (let i = 0; hold && i < hold.at.length;) {
      const first = hold.at[i]!; let n = 1; while (i + n < hold.at.length && hold.at[i + n]!.line === first.line && hold.at[i + n]!.q.face === first.q.face) n++;
      const p = first.q, q = hold.at[i + n - 1]!.q; i += n; left -= n;
      groups.push({ n, spacing: n > 1 ? Math.hypot(q.x - p.x, q.z - p.z) / (n - 1) : 5.5, seat: { work, line: first.line, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, yaw: p.yaw } });
    }
    const most = a.u.arm === 'artillery' || work >= 0 ? 24 : 12;
    for (; left > 0; left -= most) { const n = Math.min(most, left); groups.push({ n, spacing: 18, ...(work >= 0 ? { seat: this.besideWork(work, hold!.at[0]!.line, n * 18) } : {}) }); }
    /* side by side: two batteries of a corps far apart, the parts of one that stood in a work a gun's room */
    const apart = (i: number): number => (groups[i]!.seat || groups[i + 1]?.seat ? 8 : 260 - 12 * 18), whole = groups.reduce((s, q, i) => s + q.n * q.spacing + (i < groups.length - 1 ? apart(i) : 0), 0);
    let at = -whole / 2;
    groups.forEach((q, i) => { this.battery(a, q.n, ox + at + (q.n * q.spacing) / 2, oz, palette, head, q.spacing, q.seat); at += q.n * q.spacing + apart(i); });
  }
  /* the guns a work has no room for: in the open beside it, on the side where they have no other work before or behind them */
  private besideWork(work: number, line: number, wide: number): Seated {
    const o = this.forts[work]!.lines[line]!, rx = -o.fz, rz = o.fx, u = o.pts.map((q) => (q.x - o.gorge.x) * rx + (q.z - o.gorge.z) * rz), banks = this.banks().filter((b) => Math.hypot(b.x - o.gorge.x, b.z - o.gorge.z) > 40);
    const at = [1, -1].map((side) => { const v = (side > 0 ? Math.max(...u) : -Math.min(...u)) + 14 + wide / 2, x = o.gorge.x + rx * v * side, z = o.gorge.z + rz * v * side; return { x, z, foul: banks.filter((b) => touch(b, groundBlock(x + o.fx * 90, z + o.fz * 90, Math.atan2(o.fx, -o.fz), wide / 2, 110))).length }; });
    const best = at[1]!.foul < at[0]!.foul ? at[1]! : at[0]!;
    return { work, line, x: best.x, z: best.z, yaw: Math.atan2(o.fx, -o.fz), open: true };
  }
  /* the teams of the guns in a work: out of it, side by side behind its gorge (B-67: among the gunners they filled the view); in a fortress behind their guns */
  private parks(): void {
    for (const a of this.units) this.forts.forEach((f, work) => f.lines.forEach((o, line) => {
      const teams = a.parts.filter((p) => p.kind === 'team' && p.seat?.work === work && p.seat.line === line && !p.seat.open), rx = -o.fz, rz = o.fx, aside = (p: Part): number => (p.seat!.x - o.gorge.x) * rx + (p.seat!.z - o.gorge.z) * rz;
      if (!teams.length) return;
      const deep = Math.min(...o.faces.map((q) => (q.a.x - o.c.x) * q.nx + (q.a.z - o.c.z) * q.nz));
      if (o.closed && deep > 60) { for (const p of teams) p.seat = { ...p.seat!, x: p.seat!.x - Math.sin(p.seat!.yaw) * 12, z: p.seat!.z + Math.cos(p.seat!.yaw) * 12 }; return; }
      teams.sort((p, q) => aside(p) - aside(q));
      let at = -teams.reduce((s, p) => s + p.front, 0) / 2; const back = (o.closed ? Math.max(...o.pts.map((q) => -((q.x - o.c.x) * o.fx + (q.z - o.c.z) * o.fz))) + 6 : 0) + REAR - TEAM_AT;
      for (const p of teams) { const u = at + p.front / 2; at += p.front; p.seat = { ...p.seat!, x: o.gorge.x + rx * u - o.fx * back, z: o.gorge.z + rz * u - o.fz * back, yaw: Math.atan2(o.fx, -o.fz) }; }
    }));
  }
  private banks(): Block[] {
    return this.forts.flatMap((f) => f.lines.flatMap((o) => {
      const yaw = Math.atan2(o.fx, -o.fz), rx = -o.fz, rz = o.fx;
      if (o.closed) return o.faces.map((q) => groundBlock((q.a.x + q.b.x) / 2 + q.nx * 2, (q.a.z + q.b.z) / 2 + q.nz * 2, Math.atan2(q.nx, -q.nz), q.len / 2 + 3, 7));
      const u = o.pts.map((q) => (q.x - o.gorge.x) * rx + (q.z - o.gorge.z) * rz), v = o.pts.map((q) => (q.x - o.gorge.x) * o.fx + (q.z - o.gorge.z) * o.fz), u0 = Math.min(...u) - 9, u1 = Math.max(...u) + 9, v0 = Math.min(...v) - REAR, v1 = Math.max(...v) + 9;
      const a = (u0 + u1) / 2, b = (v0 + v1) / 2;
      return [groundBlock(o.gorge.x + rx * a + o.fx * b, o.gorge.z + rz * a + o.fz * b, yaw, (u1 - u0) / 2, (v1 - v0) / 2)];
    }));
  }
  /* L-124: each man of a battalion that mans a work has his post in it */
  private garrison(): void {
    for (const a of this.units) this.plans.get(a.u.id)!.recs.forEach((_, i) => a.parts.forEach((part, k) => {
      const w = this.manned.get(`${a.u.id}:${i}:${k}`); if (!w) return;
      const f = this.forts[w.work]!, party = partyOf(part.spec.colours), q = garrisonOf(f.lines[w.line]!, f.guns[w.line]!, this.laid.get(a)![i]![k]!, part.men, (part.spec.officers ?? 0) + party, party, part.seed);
      if (q) this.nooks.set(`${part.row}:${i}`, q);
    }));
  }
  /* who mans the works: a battalion of the first line of a unit that defends the ground about it, to each work one, till the unit goes. The 2nd combined grenadier
     division stood «по батальону в каждой флеши, остальные батальоны — в одну линию позади флешей» (В. Н. Земцов, А. И. Попов, by the package's record); elsewhere ours */
  private manning(): void {
    const held: { key: string; from: number; to: number }[] = [];
    for (const a of [...this.units].sort((p, q) => this.plans.get(p.u.id)!.recs[0]!.m - this.plans.get(q.u.id)!.recs[0]!.m || this.index.get(p)! - this.index.get(q)!)) {
      const p = this.plans.get(a.u.id)!, able = a.parts.map((q, k) => ({ q, k })).filter(({ q }) => q.kind === 'foot' && q.first && !q.wall);
      p.recs.forEach((r, i) => {
        if (r.state !== 'defending' || !able.length) return;
        const from = r.m, to = i < p.legs.length ? p.recs[i + 1]!.m : r.m + STALE_MINUTES, stays = i > 0 && !(p.legs[i - 1]!.D > 1), used = new Set<number>(), lay = p.facing[i]!;
        const near = this.forts.flatMap((f, work) => f.lines.map((o, line) => ({ o, work, line, key: `${work}:${line}`, d: Math.hypot(o.c.x - r.x, o.c.z - r.z) })))
          .filter((q) => this.onFront(q.o, r, lay, a.u.level) && !held.some((h) => h.key === q.key && h.from < to && h.to > from)).sort((x, y) => x.d - y.d);
        for (const w of near) {
          const was = stays ? able.find(({ k }) => { const m = this.manned.get(`${a.u.id}:${i - 1}:${k}`); return m && m.work === w.work && m.line === w.line; }) : undefined;
          const u = (w.o.c.x - r.x) * Math.cos(lay) + (w.o.c.z - r.z) * Math.sin(lay), one = was ?? able.filter(({ k }) => !used.has(k) && !(stays && this.manned.has(`${a.u.id}:${i - 1}:${k}`))).sort((x, y) => Math.abs(x.q.ox - u) - Math.abs(y.q.ox - u))[0];
          if (!one) continue;
          used.add(one.k); held.push({ key: w.key, from, to });
          this.manned.set(`${a.u.id}:${i}:${one.k}`, { work: w.work, line: w.line });
        }
      });
    }
  }

  private battery(a: ArmyUnit, guns: number, ox: number, oz: number, palette: number, head: Headgear, spacing = 18, seat?: Seated): void {
    const k = a.parts.length, own = seat ? { seat } : {};
    const g = this.add({ kind: 'gun', men: guns, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 2, headgear: 'none', palette, stride: 1, calibre: 'light' }, a, k);
    const c = this.add({ kind: 'foot', men: guns * 8, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 4, crewPerGun: 8, headgear: head, palette, stride: DRILL.pace, cut: { ...PLAIN, lapped: lapped(a.crew), straps: !!strapOf(a.crew) } }, a, k + 1);
    const seed = hash11(g.row * 3.7 + 0.25);
    a.parts.push({ row: g.row, kind: 'gun', ox, oz, men: guns, first: true, seed, front: guns * spacing, spacing, spec: g.spec, weight: 0, falls: [], ...own });
    a.parts.push({ row: c.row, kind: 'crew', ox, oz, men: guns * 8, first: true, seed, front: guns * spacing, spec: c.spec, weight: guns * 8 * 1.2, falls: [], ...own });
    /* the teams: four horses to a gun behind its limber, a driver on each near horse (a scheme: the package does not describe them) */
    const t = this.add({ kind: 'horse', team: true, men: guns * 4, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 2, headgear: head, palette, stride: HORSE_STRIDE.walk }, a, k + 2);
    a.parts.push({ row: t.row, kind: 'team', ox, oz, men: guns * 4, first: true, seed, front: guns * spacing, spec: t.spec, weight: 0, falls: [], ...own });
  }

  /* ───────── the unit's records, its fronts and its legs ───────── */
  private plan(u: BattleUnit): Plan {
    const g = this.g, horse = u.arm === 'cavalry' || u.arm === 'cossacks';
    const recs: (Rec & { lat: number; lng: number })[] = u.positions.map((q) => ({ m: this.clock(q.time, q.date), ...g.toLocal(q.coord.lat, q.coord.lng), state: q.state, lat: q.coord.lat, lng: q.coord.lng })).sort((x, y) => x.m - y.m);
    const legs: Leg[] = [];
    for (let i = 0; i + 1 < recs.length; i++) {
      /* the leg's timing by the same measure as core/battle.ts; its length on this ground for the odometer */
      const a = recs[i]!, c = recs[i + 1]!, D = Math.hypot(c.x - a.x, c.z - a.z), T = Math.max(1, c.m - a.m) * 60, attack = c.state === 'attacking';
      const way = legWays(this.b, u)[i]!, ends = way.via?.map((q) => g.toLocal(q.lat, q.lng)), deck = ends && g.roads?.deckNear({ x: (ends[0]!.x + ends[1]!.x) / 2, z: (ends[0]!.z + ends[1]!.z) / 2 });
      const st = legPlan(way.D, T, attack, horse, !!way.via, holds(a.state, c.state));
      let t = a.m * 60, move0 = Infinity, move1 = a.m * 60, go0 = Infinity, go1 = a.m * 60, firstLen = 0;
      for (const l of st) {
        if (l.stage !== 'wait' && l.stage !== 'halt' && move0 === Infinity) move0 = t;
        if (MOVING.has(l.stage) && go0 === Infinity) { go0 = t; firstLen = l.t; }
        t += l.t;
        if (l.stage !== 'wait' && l.stage !== 'halt') move1 = t;
        if (MOVING.has(l.stage)) go1 = t;
      }
      const stages = st.map((l) => l.stage), times = st.map((l) => l.t), starts = times.map((_, k) => times.slice(0, k).reduce((n, q) => n + q, 0)), going = Math.max(1, st.reduce((n, l) => n + (MOVING.has(l.stage) ? l.t : 0), 0)), end = c.m * 60;
      /* L-119: and between two places the town's wall stands between one goes by a gate */
      const gate = !deck && D > 1 && !attack && !!g.roads?.walled(a, c);
      legs.push({ over: deck ? { bridge: { deck, first: ends![0]! } } : gate ? { bridge: null } : null, travel: D > 1 ? Math.atan2(c.x - a.x, -(c.z - a.z)) : NaN, D, attack, move0: Math.min(move0, end), move1, go0: Math.min(go0, end), go1, stages, starts, times, going, forms: stages.includes('form'), deploys: stages.includes('deploy'), firstLen });
    }
    /* the front at each record: towards the enemy near it over the next two and a half hours (nearer enemies count more);
       with no enemy on the field yet, towards where the enemy is first placed */
    const enemyFirst = this.b.units.filter((e) => e.side !== u.side && e.positions.length).map((e) => { const q = [...e.positions].sort((x, y) => this.clock(x.time, x.date) - this.clock(y.time, y.date))[0]!; return g.toLocal(q.coord.lat, q.coord.lng); });
    const facing = recs.map((r, i) => {
      let vx = 0, vz = 0;
      for (const dm of [30, 90, 150]) for (const e of unitsAt(this.b, r.m + dm)) {
        if (e.u.side === u.side) continue;
        const p = g.toLocal(e.lat, e.lng), dx = p.x - r.x, dz = p.z - r.z, d2 = dx * dx + dz * dz, w = 1 / (d2 + 400 * 400), l = Math.sqrt(d2) || 1;
        vx += (dx / l) * w; vz += (dz / l) * w;
      }
      /* L-80: and to the side the attacks come from that end where he stands (who has come there to defend it; nobody else wheels for it) */
      const until = recs[i + 1]?.m ?? Infinity;
      if (i === 0 ? r.state !== 'attacking' : r.state === 'defending') for (const e of this.b.units) if (e.side !== u.side) {
        const came = e.positions.map((q) => ({ m: this.clock(q.time, q.date), state: q.state, ...g.toLocal(q.coord.lat, q.coord.lng) })).sort((x, y) => x.m - y.m);
        for (let j = 1; j < came.length; j++) {
          const q = came[j]!, o = came[j - 1]!, near = Math.hypot(q.x - r.x, q.z - r.z), l = Math.hypot(o.x - r.x, o.z - r.z);
          if (q.state !== 'attacking' || q.m < r.m || q.m >= until || near > 900 || l < 300) continue;
          const w = 3 / (near * near + 400 * 400); vx += ((o.x - r.x) / l) * w; vz += ((o.z - r.z) / l) * w;
        }
      }
      if (vx === 0 && vz === 0) for (const p of enemyFirst) { const dx = p.x - r.x, dz = p.z - r.z, d2 = dx * dx + dz * dz, l = Math.sqrt(d2) || 1, w = 1 / (d2 + 400 * 400); vx += (dx / l) * w; vz += (dz / l) * w; }
      if (vx === 0 && vz === 0) { const lg = legs[i] ?? legs[i - 1]; return lg && !Number.isNaN(lg.travel) ? lg.travel : 0; }
      /* a place reached by an attack: the front is the attack's own direction (the enemy may stand on the very spot) */
      const into = legs[i - 1];
      /* … unless it led away from him: who takes a hill behind him does not turn his back to the enemy (L-81) */
      if (into?.attack && into.D >= 300 && !Number.isNaN(into.travel)) {
        if (Math.cos(into.travel - Math.atan2(vx, -vz)) > -0.7) return into.travel;
        /* L-95: … nor does horse turn from the enemy it has just ridden at, who is before it still when it comes (where the day's later records put that enemy is another matter) */
        let near = 600, to = NaN;
        if (horse) for (const e of unitsAt(this.b, r.m)) if (e.u.side !== u.side && !e.stale) { const p = g.toLocal(e.lat, e.lng), d = Math.hypot(p.x - r.x, p.z - r.z); if (d < near) { near = d; to = Math.atan2(p.x - r.x, -(p.z - r.z)); } }
        if (near < 600 && Math.cos(into.travel - to) > 0.5) return into.travel;
      }
      return Math.atan2(vx, -vz);
    });
    /* an attack over a step of a hundred metres or two (within the error of the records) does not turn the front */
    /* L-119: nor does who draws off a few hundred metres to lie down for the night: he backs away from the enemy as he stood */
    for (let i = 1; i < recs.length; i++) { const leg = legs[i - 1]!; if ((leg.attack && leg.D < 300) || (leg.D > 1 && leg.D < 600 && recs[i]!.state === 'reserve' && recs[i - 1]!.state === 'attacking')) facing[i] = facing[i - 1]!; }
    /* B-67: a unit that stood where it stood and leaves straight from this record (no room to wheel in place first) keeps its
       front until it moves: the turn is walked as the leg's departure, not jumped at the record (the flèche batteries at 9:45) */
    for (let i = 1; i < recs.length; i++) {
      const stood = legs[i - 1]!, goes = legs[i];
      if (!(stood.D > 1) && goes && goes.D > 1 && (legWays(this.b, u)[i]!.via || goes.move0 - recs[i]!.m * 60 < 40)) facing[i] = facing[i - 1]!;   // (L-119: and those who go off to a bridge)
      /* B-60: and one that stands to its last record keeps the front it stood with: the screen of skirmishers before Claparède's
         division in Krasnoe would otherwise jump round with a front turned at the end of the day */
      if (!(stood.D > 1) && !goes) facing[i] = facing[i - 1]!;
    }
    return { recs, facing, legs };
  }

  /* ───────── where everybody stands ───────── */
  /* L-76: the places of all the parts at all the records. The units take their ground in the order they come to it (at one minute the
     smaller body first: its record says more of where it stood), each battalion with its company of skirmishers, each battery with
     its teams; one whose ground is taken stands aside (shared/elbowroom.ts). A battery in a work stays in it. */
  private layOut(roads: readonly { b: Block; from: number; to: number; own: ArmyUnit | null }[]): void {
    interface Stand { a: ArmyUnit; own: number[]; at: { i: number; b: Block; from: number; to: number }[]; from: number; seat: boolean; men: number; far: number }
    const stands: Stand[] = [], turned = (from: number, to: number): boolean => Math.abs(wrap(to - from)) > Math.PI / 2 + 1e-6;
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, seated = new Set<string>();
      let mirrored = false;
      const places = p.recs.map((r, i) => {
        if (i > 0 && turned(p.facing[i - 1]!, p.facing[i]!)) mirrored = !mirrored;
        const at = this.outside(a, r, i, p.facing[i]!, this.places(a, r, p.facing[i]!, mirrored));
        at.forEach((q, k) => { if (q.seat) seated.add(`${i}:${k}`); });
        return at.map(({ x, z, yaw }) => ({ x, z, yaw }));
      });
      this.laid.set(a, places);
      a.parts.forEach((part, k) => {
        if (part.kind === 'crew' || part.kind === 'team' || part.kind === 'skirm' || part.wall) return;
        const own = [k];
        for (let j = k + 1; j < a.parts.length && (part.kind === 'gun' ? a.parts[j]!.kind === 'crew' || a.parts[j]!.kind === 'team' : a.parts[j]!.bat === part); j++) own.push(j);
        let last: Stand | null = null;
        p.recs.forEach((r, i) => {
          const seat = seated.has(`${i}:${k}`), moved = i > 0 && p.legs[i - 1]!.D > 1, from = i === 0 ? r.m * 60 : moved ? p.legs[i - 1]!.go1 : r.m * 60, to = i < p.legs.length ? (p.legs[i]!.D > 1 ? p.legs[i]!.go0 : p.recs[i + 1]!.m * 60) : Infinity;
          const at = { i, b: blockOf(places[i]![k]!, this.ground(a, k, r.state)), from, to };
          /* it has not left: whatever it changes there, it keeps to its ground */
          if (last && !moved) { last.at.push(at); last.seat ||= seat; }
          else stands.push((last = { a, own, at: [at], from, seat, men: a.men + a.gunners, far: Math.abs(part.oz) * 4 + Math.abs(part.ox) }));
        });
      });
    }
    this.holdFront(stands);
    stands.sort((p, q) => Number(q.seat) - Number(p.seat) || p.from - q.from || p.men - q.men || (p.a === q.a ? p.far - q.far : this.index.get(p.a)! - this.index.get(q.a)!));
    const taking = this.standing, river = this.g.river, brooks = this.g.brooks;
    const wet = (x: number, z: number): boolean => (!!brooks && brooks.near(x, z) < BROOK) || (!!river && this.g.waterAt(x, z) > EDGE * 0.6);
    for (const y of this.yards) taking.add(y, -Infinity, Infinity, YARD);
    /* L-124: nobody takes his place on the banks of a work, nor on the ground behind them its garrison and its teams need */
    for (const y of this.banks()) taking.add(y, -Infinity, Infinity, YARD);
    /* L-117: nobody stands in the brick of a wall, and no enemy within the walls while they are held */
    const clear = (s: Stand, dx: number, dz: number): boolean => !this.walls.length || s.at.every(({ i, b }) => { const q = { ...b, x: b.x + dx, z: b.z + dz };
      /* (a battery's teams may stand behind the wall its guns stand before) */
      if (s.a.parts[s.own[0]!]!.kind === 'gun') { const w = this.laid.get(s.a)![i]![s.own[0]!]!, line = groundBlock(w.x + dx, w.z + dz, w.yaw, b.hx, 7); return !this.brick(line) && !(this.besieges(s.a, this.plans.get(s.a.u.id)!.recs[i]!) && this.town(line)); }
      return !this.brick(q) && !(this.besieges(s.a, this.plans.get(s.a.u.id)!.recs[i]!) && this.town(q)); });
    for (const r of roads) taking.add(r.b, r.from, r.to, r.own);
    for (const s of stands) {
      const laid = this.laid.get(s.a)!, k = s.own[0]!;
      /* the ground it can come to by the record at the pace of a man, or a horse, in haste */
      const i0 = s.at[0]!.i, leg = this.plans.get(s.a.u.id)!.legs[i0 - 1], was = laid[i0 - 1]?.[k], q0 = laid[i0]![k]!, far = leg && leg.D > 1 && was ? leg.going * (s.a.parts[k]!.kind === 'horse' ? 8 : 2) : Infinity;
      const inTime = (dx: number, dz: number): boolean => far === Infinity || Math.hypot(q0.x + dx - was!.x, q0.z + dz - was!.z) < Math.max(far, Math.hypot(q0.x - was!.x, q0.z - was!.z));
      const stand = (must?: (dx: number, dz: number) => boolean): readonly [number, number] | null => standAside(taking, s.at, s.a, (dx, dz) => inTime(dx, dz) && (!(river || brooks) || s.at.every(({ i, b }) => { const q = laid[i]![k]!; return !wetAt(wet, { x: q.x + dx, z: q.z + dz, yaw: q.yaw }, { front: 2 * b.hx, deep: 2 * b.hz }); })),
        this.plans.get(s.a.u.id)!.recs[i0]!.state === 'attacking' ? (own) => !!own && own !== YARD && (own as ArmyUnit).u.side !== s.a.u.side : undefined, must);
      let go = s.seat ? null : stand(this.walls.length ? (dx, dz) => clear(s, dx, dz) : undefined);
      /* (a battery keeps by its record: were it to go far from it for the wall's sake, it stands as it stood) */
      if (this.walls.length && s.a.parts[k]!.kind === 'gun' && !s.seat && !this.besieges(s.a, this.plans.get(s.a.u.id)!.recs[i0]!) && (!go || Math.hypot(go[0], go[1]) > FAR_GUN)) go = stand();
      if (go && (go[0] || go[1])) for (const q of s.at) { q.b = { ...q.b, x: q.b.x + go[0], z: q.b.z + go[1] }; for (const j of s.own) { const w = laid[q.i]![j]!; laid[q.i]![j] = { x: w.x + go[0], z: w.z + go[1], yaw: w.yaw }; } }
      for (const q of s.at) taking.add(q.b, q.from, q.to);
    }
    /* the chains of skirmishers: ahead of the battalion, where no body stands and no other chain is out */
    this.outpost.clear();
    const bodies: Body[] = stands.flatMap((s) => { const k = s.own[0]!, part = s.a.parts[k]!, last = this.plans.get(s.a.u.id)!.recs.at(-1)!.m; return s.at.map(({ i, b, from, to }) => ({ b, side: s.a.u.side, part, ...this.laid.get(s.a)![i]![k]!, half: this.ground(s.a, k, this.plans.get(s.a.u.id)!.recs[i]!.state)[1], from, to: Math.min(to, (last + STALE_MINUTES) * 60) })); });
    const chains = (this.chains = new Taking()); this.chainOf.length = 0; const inRiver = (x: number, z: number): boolean => this.g.waterAt(x, z) > EDGE;   // (L-123: nor in the river)
    for (const a of this.units) this.ahead.set(a, this.laid.get(a)!.map((r) => r.map(() => AHEAD)));
    for (const s of stands) for (const k of s.own) {
      const part = s.a.parts[k]!, plan = this.plans.get(s.a.u.id)!, box = extentOf('open', part.men, { ...part.spec, crewPerGun: 8 });
      const out = s.at.filter((q) => plan.recs[q.i]!.state !== 'reserve' && plan.recs[q.i]!.state !== 'withdrawing');
      if (part.kind !== 'skirm' || !part.bat || !out.length) continue;
      const at = (d: number): { b: Block; from: number; to: number }[] => out.map(({ i, from, to }) => { const q = this.laid.get(s.a)![i]![s.own[0]!]!, lay = q.yaw; return { b: blockOf({ x: q.x + Math.sin(lay) * d, z: q.z - Math.cos(lay) * d, yaw: lay }, box), from, to }; });
      let best = AHEAD, least = Infinity;
      const near = Math.min(...out.map(({ i }) => this.before.get(`${s.a.u.id}:${i}`) ?? 1e9));
      /* (L-124: from behind a work they go out before it) */
      for (const d of near < 1e9 ? chainsOf(near, AHEAD) : this.forts.length ? BEYOND : CHAINS) {
        let n = 0;
        for (const q of at(d)) n += taking.near(q.b, q.from, q.to).filter((t) => touch(q.b, t, 1)).length * 3 + chains.near(q.b, q.from, q.to).filter((t) => touch(q.b, t)).length + (this.walls.length && this.brick(q.b) ? 2 : 0) + (river && wetAt(inRiver, { x: q.b.x, z: q.b.z, yaw: q.b.yaw }, { front: 2 * q.b.hx, deep: 2 * q.b.hz }) ? 2 : 0);
        if (n < least) { least = n; best = d; }
        if (!n) break;
      }
      for (const q of s.at) this.ahead.get(s.a)![q.i]![k] = best;
      /* L-128: before an enemy who stands near only as far as half the way to him */
      const j = s.own[0]!, caps = out.map(({ i, from, to }) => Math.max(CHAIN.least, Math.min(best, this.halfTo(s.a.u.side, this.laid.get(s.a)![i]![j]!, box, from, to, bodies))));
      caps.forEach((d, n) => { const { b, from, to } = at(d)[n]!; chains.add(b, from, to, s.a); this.chainOf.push({ part, b, from, to }); });
      /* (and where it has houses for its posts, one place for all that time: nearer than the nearest of those, and nobody of its own there) */
      const all = Math.min(...caps); let post = all; while (at(post).some((q) => taking.near(q.b, q.from, q.to).some((t) => touch(q.b, t, 1)))) if ((post -= 4) < CHAIN.least) { post = NaN; break; }
      this.outpost.set(part, [...(this.outpost.get(part) ?? []), { recs: s.at.map((q) => q.i), least: post, caps: new Map(out.map((q, n) => [q.i, caps[n]!])) }]);
    }
    this.bodies = bodies;
  }

  /* ───────── L-128: a chain has its own half of the ground between the lines (shared/noman.ts) ───────── */
  /** who stands, or goes, where; by the minutes, whether a company is out before its battalion, and when it goes over to another distance */
  private bodies: Body[] = [];
  private readonly chainOf: { part: Part; b: Block; from: number; to: number }[] = [];   // L-132: whose chain each of them is
  private readonly outpost = new Map<Part, { recs: number[]; least: number; caps: Map<number, number> }[]>();
  private readonly outs = new Map<Part, { grid: Uint8Array; overs: Shift[] }>();
  private halfTo(side: FactionId, q: { x: number; z: number; yaw: number }, box: readonly number[], from: number, to: number, of: readonly Body[]): number {
    const own = { x: q.x, z: q.z, s: Math.sin(q.yaw), c: Math.cos(q.yaw) }; let d = Infinity;
    for (const f of of) if (f.side !== side && f.from < to && f.to > from && Math.abs(f.x - q.x) < 700 && Math.abs(f.z - q.z) < 700) d = Math.min(d, halfWay(own, box[1]!, f) + box[2]!);
    return d;
  }
  /* how far out a company is at a second, and the way it is on */
  private outAt(part: Part, sec: number): { d: number; side: number; over: Shift | null } | null {
    const list = this.outs.get(part)?.overs; if (!list?.length) return null;
    let over = list[0]!; for (const q of list) { if (q.at > sec) break; over = q; }
    return { d: over.to, side: over.side, over: over.from !== over.to && sec >= over.at && sec < over.at + overFor(over.to - over.from) + OVER_SMOKE ? over : null };
  }
  /* the distances, from `d0` to `d1` m before the line and `aside` m to its right, where a body of its own side stands, or a yard is: the chain does not stand there */
  private taken(part: Part, side: FactionId, q: { x: number; z: number; yaw: number }, box: readonly [number, number, number, number], aside: number, from: number, to: number): Occupied[] {
    const out: Occupied[] = [], s = Math.sin(q.yaw), c = Math.cos(q.yaw), most = AHEAD * 3, at0 = blockOf({ x: q.x + c * aside, z: q.z + s * aside, yaw: q.yaw }, box), b = { ...at0 };
    const look = (f: { b: Block; from: number; to: number }): void => {
      /* (looked at only where the two are within reach of one another at all) */
      const reach = at0.r + f.b.r + 3, dx = f.b.x - at0.x, dz = f.b.z - at0.z, ahead = s * dx - c * dz; if (Math.abs(c * dx + s * dz) > reach || ahead < CHAIN.least - reach || ahead > most + reach) return;
      let d0 = -1;
      for (let d = CHAIN.least + 4 * Math.max(0, Math.floor((ahead - reach - CHAIN.least) / 4)); d <= most && (d0 >= 0 || d <= ahead + reach); d += 4) {
        b.x = at0.x + s * d; b.z = at0.z - c * d;
        const hit = d < most - 4 && touch(b, f.b, 2);
        if (hit && d0 < 0) d0 = d; else if (!hit && d0 >= 0) { out.push({ from: Math.max(from, f.from), to: Math.min(to, f.to), d0: d0 - 4, d1: d }); d0 = -1; }
      }
    };
    for (const f of this.bodies) if (f.side === side && f.part !== part.bat && f.from < to && f.to > from && Math.abs(f.x - q.x) <= 500 && Math.abs(f.z - q.z) <= 500) look(f);
    for (const y of this.yards) look({ b: y, from: -Infinity, to: Infinity });
    return out;
  }
  private outposts(): void {
    const n = this.gridTo - this.gridFrom + 1, T = (m: number): number => (m + this.gridFrom) * 60;
    /* those who are under way between two places */
    const goers: { side: FactionId; part: Part; half: number; from: number; to: number; a: { x: number; z: number; yaw: number }; b: { x: number; z: number; yaw: number } }[] = [];
    for (const a of this.units) { const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!; a.parts.forEach((part, k) => { if (BODIES.has(part.kind) && !part.wall) p.legs.forEach((leg, i) => { if (leg.D > 1) goers.push({ side: a.u.side, part, half: this.ground(a, k, p.recs[i + 1]!.state)[1], from: leg.go0, to: leg.go1, a: laid[i]![k]!, b: laid[i + 1]![k]! }); }); }); }
    /* where a battalion is that goes at the enemy from its place, in a wave or with the bayonet */
    const known = new Map<Part, [number, number][]>(), sallies = (part: Part): [number, number][] => { let l = known.get(part); if (!l) known.set(part, l = [...(this.waves.get(part) ?? []).map((q): [number, number] => [q.at, q.to]), ...(this.strikes.get(part) ?? []).filter((q) => q.mine).map((q): [number, number] => [q.at, q.at + q.out + CLASH + BACK_FOR + 5])]); return l; };
    const seen = new Map<object, Map<number, UnitPose>>(), sallied = (part: Part, q: { x: number; z: number; yaw: number }, sec: number): { x: number; z: number; yaw: number } => { let by = seen.get(q); if (!by) seen.set(q, by = new Map()); const had = by.get(sec); if (had) return had; const pose: UnitPose = { x: q.x, z: q.z, yaw: q.yaw, form: 'line', gait: 'order', odometer: 0, alive: 1 }; if (!this.waved(part, pose, sec)) this.struck(part, pose, sec); by.set(sec, pose); return pose; };
    for (const a of this.units) if (this.skirmishing.has(a)) {
      const engaged = this.engagedGrid[this.index.get(a)!]!, p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!, side = a.u.side;
      /* the next minute, from each, at which its chain may be out */
      const next = new Int32Array(n + 1).fill(n); for (let m = n - 1; m >= 0; m--) next[m] = engaged[m] || engaged[m - 1] || engaged[m - 2] ? m : next[m + 1]!;
      a.parts.forEach((part, k) => {
        if (part.kind !== 'skirm' || !part.bat) return;
        const kb = a.parts.indexOf(part.bat), r1 = p.recs.at(-1)!.m, box = extentOf('open', part.men, { ...part.spec, crewPerGun: 8 }), hi = new Float32Array(n).fill(AHEAD * 3), lo = new Float32Array(n).fill(CHAIN.least), held = new Uint8Array(n), shut: Occupied[] = [], sides = new Float32Array(n);
        const cut = (from: number, to: number, d: (m: number) => number): void => { for (let m = next[Math.min(n, Math.max(0, Math.floor(from / 60) - this.gridFrom))]!; m < n && T(m) < to; m = next[m + 1]!) hi[m] = Math.min(hi[m]!, d(m)); };
        for (const post of this.outpost.get(part) ?? []) {
          const nook = post.recs.some((i) => this.nooks.has(`${part.row}:${i}`));
          const span = (i: number): [number, number] => [i && p.legs[i - 1]!.D > 1 ? p.legs[i - 1]!.go1 : p.recs[i]!.m * 60, i < p.legs.length ? (p.legs[i]!.D > 1 ? p.legs[i]!.go0 : p.recs[i + 1]!.m * 60) : T(n)];
          /* where its own stand before the battalion the chain goes out beside them, and away from an enemy who stands at its flank: as little aside as there is need to */
          let aside = 0, worst = Infinity;
          if (!nook) for (const w of ASIDE) {
            let shutFor = 0;
            for (const [i, cap] of post.caps) {
              const q = laid[i]![kb]!, [from, to] = span(i), all = this.taken(part, side, q, box, w, from, to), s = Math.sin(q.yaw), c = Math.cos(q.yaw), x = q.x + s * cap + c * w, z = q.z - c * cap + s * w;
              let d = cap; for (let j = 0, hit = true; hit && j < 60; j++) { hit = false; for (const e of all) if (d > e.d0 && d < e.d1) { d = e.d0; hit = true; } }
              if (d < CHAIN.least || (w && (this.g.waterAt?.(x, z) > EDGE || (this.walls.length && this.brick(blockOf({ x, z, yaw: q.yaw }, box)))))) shutFor += Math.min(to, (r1 + STALE_MINUTES) * 60) - from;
              else { let no = 0; const own = { x: q.x + c * w, z: q.z + s * w, s, c }; for (const f of this.bodies) if (f.side !== side && f.from < to && f.to > from && Math.abs(f.x - q.x) < 300 && Math.abs(f.z - q.z) < 300 && halfWay(own, box[1], f) + box[2] < CHAIN.least) no = Math.max(no, Math.min(to, f.to) - Math.max(from, f.from)); shutFor += no; }
            }
            if (shutFor < worst) { worst = shutFor; aside = w; } if (!worst) break;
          }
          for (const i of post.recs) {
            const q = laid[i]![kb]!, [from, to] = span(i);
            cut(from, to, () => this.ahead.get(a)![i]![k]!);
            for (let m = Math.max(0, Math.floor(from / 60) - this.gridFrom); m < n && T(m) < to; m++) { sides[m] = aside; if (nook) held[m] = 1; }
            for (const e of this.taken(part, side, q, box, aside, from, to)) shut.push({ ...e, from: Math.floor(e.from / 60) - this.gridFrom, to: Math.ceil(e.to / 60) - this.gridFrom });
            const own = { x: q.x + Math.cos(q.yaw) * aside, z: q.z + Math.sin(q.yaw) * aside, s: Math.sin(q.yaw), c: Math.cos(q.yaw) }, far = 700, near = (x: number, z: number): boolean => Math.abs(x - q.x) < far && Math.abs(z - q.z) < far;
            /* the half of the ground is reckoned from where the lines are: its battalion goes on in a wave, and the chain before it; by the minute and the next one and a half */
            const mine = sallies(part.bat!).filter(([at, end]) => at < to && end > from), ahead_ = new Map<number, number>();
            const farthest = (m: number): number => { let d = ahead_.get(m); if (d === undefined) { d = 0; if (mine.some(([at, end]) => at < T(m) + 90 && end > T(m))) for (const j of SOON) { const e = sallied(part.bat!, q, T(m) + j); d = Math.max(d, own.s * (e.x - q.x) - own.c * (e.z - q.z)); } ahead_.set(m, d); } return d; };
            const roomAt = (m: number, f: Front): number => { const g = farthest(m); return g + halfWay(g ? { ...own, x: own.x + own.s * g, z: own.z - own.c * g } : own, box[1], f) + box[2]; };
            for (const f of this.bodies) {
              if (f.side === side || f.from >= to || f.to <= from || !near(f.x, f.z)) continue;
              const his = sallies(f.part).filter(([at, end]) => at < Math.min(to, f.to) && end > Math.max(from, f.from)), still = halfWay(own, box[1], f) + box[2];
              cut(Math.max(from, f.from), Math.min(to, f.to), (m) => {
                if (!his.some(([at, end]) => at < T(m) + 90 && end > T(m))) return farthest(m) ? roomAt(m, f) : still;
                return Math.min(...SOON.map((j) => roomAt(m, { ...f, ...sallied(f.part, f, T(m) + j) })));
              });
            }
            for (const f of goers) {
              if (f.side === side || f.from >= to || f.to <= from || !(near(f.a.x, f.a.z) || near(f.b.x, f.b.z) || near((f.a.x + f.b.x) / 2, (f.a.z + f.b.z) / 2))) continue;
              cut(Math.max(from, f.from), Math.min(to, f.to), (m) => Math.min(...SOON.map((j) => { const e = Math.min(1, Math.max(0, (T(m) + j - f.from) / Math.max(1, f.to - f.from))); return roomAt(m, { x: f.a.x + (f.b.x - f.a.x) * e, z: f.a.z + (f.b.z - f.a.z) * e, yaw: f.b.yaw, half: f.half }); })));
            }
            /* its own battalion never goes past its chain: a minute before it goes on, three minutes before it goes in with the bayonet */
            const charges = (this.strikes.get(part.bat!) ?? []).filter((e) => e.mine);
            for (const [at, end] of mine) { const early = charges.some((e) => e.at === at) ? 3 : 1; for (let sec = at; sec < end; sec += 15) {
              const e = sallied(part.bat!, q, sec), out = own.s * (e.x - q.x) - own.c * (e.z - q.z);
              for (let m = Math.max(0, Math.floor(sec / 60) - this.gridFrom - early); m <= Math.min(n - 1, Math.floor(sec / 60) - this.gridFrom); m++) lo[m] = Math.max(lo[m]!, out + CHAIN.least);
            } }
          }
        }
        const room = inTime(hi), grid = new Uint8Array(n);
        /* the farthest free place not farther than `d` in the minutes from `a` to `b`; NaN — there is none */
        const fit = (d: number, a_: number, b_: number, up = false): number => {
          for (let q = 0, hit = true; hit && q < 60; q++) { hit = false; for (const e of shut) if (e.from < b_ && e.to > a_ && d > e.d0 && d < e.d1) { d = up ? e.d1 : e.d0; hit = true; } }
          return d >= CHAIN.least ? d : NaN;
        };
        for (let m = 0; m < n; m++) grid[m] = engaged[m] && (held[m] ? hi[m]! >= CHAIN.least && lo[m]! <= CHAIN.least : fit(room[m]!, m, m + 1) >= lo[m]!) ? 1 : 0;
        /* L-132: it is in with its battalion before that forms square, and as long as it is in it */
        for (const q of this.squares.get(part.bat!) ?? []) grid.fill(0, Math.max(0, Math.floor((q.at - TUCK.all - TUCK.ready) / 60) - this.gridFrom - 2), Math.max(0, Math.floor((q.to + TUCK.all + TUCK.rests) / 60) - this.gridFrom + 1));
        for (let m = 1, came = -9; m < n; m++) { if (!grid[m] && grid[m - 1]) came = m; if (grid[m] && m - came < 4) grid[m] = 0; }
        /* it is in before its battalion forms for the road, or comes in as it forms: not across the second it begins */
        /* (… and before it steps off: a company called in as a quarter of the forming is over is still on its way when the column goes) */
        const steps = (m: number): boolean => p.legs.some((l) => l.forms && l.go0 > T(m) - 60 && l.go0 < T(m) + 120);
        for (let m = 1; m <= n; m++) if (engaged[m - 1] && !engaged[m] && (!grid[m - 1] || steps(m))) for (let j = m - 1; j >= m - 4 && j >= 0; j--) grid[j] = 0;
        for (let m = 0, from = 0; m <= n; m++) if (grid[m] !== 1) { if (m - from < CHAIN.stays) grid.fill(0, from, Math.min(m, n)); from = m + 1; }
        const overs: Shift[] = [], least = (from: number, to: number): number => { let d = Infinity; for (let m = from; m < Math.min(n, to); m++) d = Math.min(d, room[m]!); return d; };
        for (let m = 0; m < n; m++) if (grid[m] && !(m && grid[m - 1])) {
          let end = m; while (end < n && grid[end]) end++;
          const post = held[m] ? this.outpost.get(part)!.find((q) => q.recs.some((i) => T(m) >= p.recs[i]!.m * 60 && (i + 1 >= p.recs.length || T(m) < p.recs[i + 1]!.m * 60))) : undefined;
          const place = (j: number, w: number): number => { for (let k = w; k > 0; k--) { const e = Math.min(j + k, end), q = fit(least(j, e), j, e); if (q >= CHAIN.least) return q; } return CHAIN.least; };
          let d = post?.least ?? place(m, 4);
          overs.push({ at: T(m), from: d, to: d, side: sides[m]! });
          if (!post) for (let j = m + 2; j < end; j++) {
            if (held[j]) break;
            const must = least(j, j + 2) < d - 0.5 || fit(d, j, Math.min(j + 2, end)) !== d, soon = place(j, 4), long = place(j, 7);
            /* by bounds, sixty metres and no more at a time, unless its own stand in the way */
            let to = d;
            if (must) { to = soon; const half = fit(d - CHAIN.most, j, j + 2, true); if (d - soon > CHAIN.most && half < d - 12) to = half; }
            else if (long > d + 14) { to = long; const half = fit(d + CHAIN.most, j, j + 7); if (long - d > CHAIN.most && half > d + 12) to = half; }
            const more = Math.ceil((overFor(to - d) + 5) / 60) - 1; if (j + more >= end) break;   // (it would not be there before it is called in)
            if (Math.abs(to - d) > 0.5) { overs.push({ at: T(j) + 5 * hash11(part.seed * 3.7), from: d, to, side: sides[m]! }); d = to; j += more; }
          }
        }
        this.outs.set(part, { grid, overs });
      });
    }
  }

  /* ───────── L-117: a fortress wall and those who stand about it ───────── */
  private readonly bricks: Block[] = [];
  /** the records of the units that have come up to the wall, and how far from it their first line is, m */
  private readonly before = new Map<string, number>();
  private keepers: { side: FactionId; to: number; ring: Masonry['walls'][number]['pts'] } | null = null;
  private brick(b: Block): boolean { return this.bricks.some((w) => touch(b, w, 1)); }
  private town(b: Block): boolean {
    const ring = this.keepers!.ring;
    return within(ring, b.x, b.z) || ([[1, 1], [1, -1], [-1, 1], [-1, -1]] as const).some(([i, j]) => within(ring, b.x + b.c * b.hx * i - b.s * b.hz * j, b.z + b.s * b.hx * i + b.c * b.hz * j));
  }
  /* the enemy of those who hold it, while they hold it */
  private besieges(a: ArmyUnit, r: Rec): boolean { return !!this.keepers && a.u.side !== this.keepers.side && r.m < this.keepers.to; }
  /* who has come up to the wall stands along its foot, his first line in one line with it: laid out across the field it went through the wall into the town */
  private outside<T extends { x: number; z: number; yaw: number }>(a: ArmyUnit, r: Rec, i: number, lay: number, at: T[]): T[] {
    if (!this.besieges(a, r) || !a.parts.some((p, k) => { if (p.kind !== 'foot' && p.kind !== 'horse' && p.kind !== 'gun') return false; const b = blockOf(at[k]!, this.ground(a, k, r.state)); return this.brick(b) || this.town(b); })) return at;
    const c = Math.cos(lay), s = Math.sin(lay);
    return a.parts.map((p, k) => { const q = at[k]!, dx = q.x - r.x, dz = q.z - r.z, { x, z, yaw, far } = footOf(this.keepers!.ring, r.x, r.z, dx * c + dz * s, dz * c - dx * s, p.front); this.before.set(`${a.u.id}:${i}`, far); return { ...q, x, z, yaw }; });
  }

  /** L-80: how far a unit stands from the spot of its record, to put its sign over its men, m */
  heldBack(x: UnitAt): { x: number; z: number } {
    const n = this.plans.get(x.u.id)?.recs.length ?? 0, min = this.lastSec / 60, recs = this.plans.get(x.u.id)?.recs;
    let i = 0;
    while (i < n - 1 && recs![i + 1]!.m <= min) i++;
    /* L-119: over a bridge or through a gate the sign goes with the middle one of its battalions, by the way that one takes */
    const w = i < n - 1 ? this.middleOf(x.u.id, i) : null;
    if (w) {
      const q = this.crowd.pose(w.row), p = this.g.toLocal(x.lat, x.lng), k = Math.max(0, Math.min(1, (min - recs![i]!.m) / 2, (recs![i + 1]!.m - min) / 2));
      return { x: (q.x - p.x) * k, z: (q.z - p.z) * k };
    }
    const at = (k: number): { x: number; z: number } => { for (let j = k; j >= 0; j--) { const h = this.held.get(`${x.u.id}:${j}`); if (h) return h; if (j > 0 && this.plans.get(x.u.id)!.legs[j - 1]!.D > 1) break; } return NOBACK; };
    const a = at(i), f = x.legLength > 0 ? Math.min(1, x.walked / x.legLength) : 0;
    if (!f) return a;
    const b = at(i + 1);
    return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f };
  }
  private readonly held = new Map<string, { x: number; z: number }>();
  /* the middle one of a unit's battalions on a leg over a bridge or through a gate, in the order they go, and its way */
  private middleOf(id: string, i: number): { row: number; way: number; at: number; off: number; v: number } | null {
    const a = this.byId.get(id); if (!a || !this.plans.get(id)?.legs[i]?.over) return null;
    const all = this.track(a).ways[i]!.flatMap((w, k) => (w.over && a.parts[k]!.kind !== 'crew' && a.parts[k]!.kind !== 'team' ? [{ row: a.parts[k]!.row, wall: !!a.parts[k]!.wall, way: w.over.way, at: w.over.at ?? 0, off: w.over.off, v: w.over.v }] : [])).sort((p, q) => p.off - q.off), foot = all.filter((q) => !q.wall), of = foot.length ? foot : all;
    return of[of.length >> 1] ?? null;
  }
  /** L-119: the roads a unit came by and is to go, where some of them lead over a bridge or through a gate, for the lines on the ground */
  roads(id: string, sec: number): { came: { x: number; z: number }[]; goes: { x: number; z: number }[] } | null {
    const p = this.plans.get(id); if (!p?.legs.some((l) => l.over)) return null;
    const came: { x: number; z: number }[] = [], goes: { x: number; z: number }[] = [];
    let i = 0;
    while (i < p.recs.length - 1 && p.recs[i + 1]!.m <= sec / 60) i++;
    for (let k = 0; k <= i; k++) {
      came.push({ x: p.recs[k]!.x, z: p.recs[k]!.z });
      const w = this.middleOf(id, k); if (!w) continue;
      const l = this.ways.lines[w.way]!, s = k < i ? Infinity : sec < w.off ? 0 : w.at + (sec - w.off) * w.v;
      for (const q of l.p) (q.s <= s ? came : goes).push({ x: q.x, z: q.z });
      if (k === i) goes.push({ x: p.recs[k + 1]!.x, z: p.recs[k + 1]!.z });
    }
    return { came, goes };
  }

  /* L-80: between two enemies there is a front. The record of an attack often gives the very point the defender stands on: laid out from it, the
     two bodies had walked through one another and stood back to back. Who comes later stops short of the enemy who stands there, a
     musket shot before him, the whole unit at once and straight back along its own front. The records' points and minutes are not moved */
  private holdFront(stands: readonly { a: ArmyUnit; own: number[]; at: { i: number; b: Block; from: number; to: number }[]; from: number; seat: boolean }[]): void {
    this.held.clear();
    const groups = new Map<string, { a: ArmyUnit; i: number; from: number; yaw: number; stands: typeof stands[number][] }>();
    for (const s of stands) {
      const i = s.at[0]!.i, k = `${s.a.u.id}:${i}`, g = groups.get(k);
      if (g) g.stands.push(s); else groups.set(k, { a: s.a, i, from: s.from, yaw: this.plans.get(s.a.u.id)!.facing[i]!, stands: [s] });
    }
    const done: { side: string; b: Block; from: number; to: number }[] = [];
    /* the ground of who stands is his: he is placed first, and of the attackers who came first */
    const comes = (g: { a: ArmyUnit; i: number }): number => Number(this.plans.get(g.a.u.id)!.recs[g.i]!.state === 'attacking');
    for (const g of [...groups.values()].sort((p, q) => comes(p) - comes(q) || p.from - q.from || p.a.men - q.a.men || this.index.get(p.a)! - this.index.get(q.a)!)) {
      const s = Math.sin(g.yaw), c = Math.cos(g.yaw), foes = done.filter((e) => e.side !== g.a.u.side), attacks = comes(g) > 0, HOLD = g.a.u.arm === 'cavalry' ? HELD_HORSE : HELD;
      /* each battalion by the enemy before it, the foremost first; who stands behind it goes back with it */
      const own = attacks && foes.length ? g.stands.filter((q) => !q.seat).map((q) => { const b = q.at[0]!.b, co = Math.abs(b.c * c + b.s * s), si = Math.abs(b.s * c - b.c * s); return { q, x: c * b.x + s * b.z, z: s * b.x - c * b.z, hx: b.hx * co + b.hz * si, back: 0 }; }).sort((p, q) => q.z - p.z) : [];
      own.forEach((o, k) => {
        for (let j = 0; j < k; j++) if (Math.abs(own[j]!.x - o.x) < own[j]!.hx + o.hx) o.back = Math.max(o.back, own[j]!.back);
        for (let n = 0; n < 12; n++) {
          let need = 0;
          for (const { b, from, to } of o.q.at) for (const e of foes) {
            if (e.from >= to || e.to <= from) continue;
            /* in the attacker's own frame: how far ahead of his foremost man the enemy's nearest stands */
            const dx = e.b.x - (b.x - s * o.back), dz = e.b.z - (b.z + c * o.back), x = c * dx + s * dz, ahead = s * dx - c * dz;
            const co = Math.abs(b.c * c + b.s * s), si = Math.abs(b.s * c - b.c * s), ce = Math.abs(e.b.c * c + e.b.s * s), se = Math.abs(e.b.s * c - e.b.c * s);
            if (Math.abs(x) > b.hx * co + b.hz * si + e.b.hx * ce + e.b.hz * se + 20) continue;
            const between = ahead - (b.hz * co + b.hx * si) - (e.b.hz * ce + e.b.hx * se);
            if (between < SHORT && ahead > -HOLD) need = Math.max(need, SHORT - between);
          }
          if (need < 1 || o.back + need > HOLD) break;
          o.back += need;
        }
      });
      /* a unit keeps together: nobody stands much farther back, or much farther out, than the middle one of its battalions */
      const mid = own.map((o) => o.back).sort((p, q) => p - q)[own.length >> 1] ?? 0;
      for (const o of own) o.back = Math.min(mid + APART, Math.max(mid - APART, o.back));
      /* and nobody has to run for it, on his way there or on his way on */
      const plan = this.plans.get(g.a.u.id)!, laidAt = this.laid.get(g.a)!, last = Math.max(g.i, ...own.map((o) => o.q.at.at(-1)!.i));
      const inTime = (o: typeof own[number], share: number, more = 0): boolean => ([[g.i - 1, g.i, g.i], [last, last + 1, last]] as const).every(([l, to, at]) => {
        const leg = plan.legs[l], k = o.q.own[0]!, there = laidAt[to === at ? l : to]?.[k], q = laidAt[at]![k]!;
        /* (the next place of an attack is held back in its turn) */
        if (!leg || !(leg.D > 1) || !there || (to !== at && plan.recs[to]!.state === 'attacking')) return true;
        const off = o.back * share + more;
        const L = Math.hypot(q.x - s * off - there.x, q.z + c * off - there.z);
        return L <= Math.max(leg.going * (o.q.a.parts[k]!.kind === 'horse' ? 8 : 2), Math.hypot(q.x - there.x, q.z - there.z), leg.D);
      });
      let share = 1, more = 0;
      while (more < HOLD && !own.every((o) => inTime(o, 1, more))) more += 25;
      if (more >= HOLD) more = 0;
      for (const o of own) o.back += more;
      while (share > 0.05 && !own.every((o) => inTime(o, share))) share -= 0.1;
      if (share <= 0.05) share = 0;
      for (const o of own) o.back *= share;
      if ((mid + more) * share) this.held.set(`${g.a.u.id}:${g.i}`, { x: -s * (mid + more) * share, z: c * (mid + more) * share });
      for (const { q, back } of own) if (back) for (const w of q.at) {
        w.b = { ...w.b, x: w.b.x - s * back, z: w.b.z + c * back };
        const laid = this.laid.get(q.a)![w.i]!;
        for (const j of q.own) { const o = laid[j]!; laid[j] = { x: o.x - s * back, z: o.z + c * back, yaw: o.yaw }; }
      }

      for (const q of g.stands) for (const w of q.at) done.push({ side: g.a.u.side, b: w.b, from: w.from, to: Math.min(w.to, (this.plans.get(q.a.u.id)!.recs.at(-1)!.m + STALE_MINUTES) * 60) });
    }
  }

  /* L-78: hand to hand. Where an attack stands before the enemy's line, a battalion of its first line goes at it with the bayonet now and then: it
     runs up, the two lines stand point to point for a minute, and it goes back in a crowd to where it fired from. The line it goes for is the
     nearest one of foot facing it, with nobody between. That such strikes were made on these fields the sources say; which battalion, how
     often and how long is ours */
  private readonly strikes = new Map<Part, { n: number; at: number; out: number; gone: number; x: number; z: number; yaw: number; foe: Part; mine: boolean }[]>();
  private assaults(): void {
    interface Line { a: ArmyUnit; part: Part; from: number; to: number; x: number; z: number; yaw: number; attacks: boolean; housed: boolean }
    const lines: Line[] = [];
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!, { ways } = this.track(a);
      a.parts.forEach((part, k) => {
        if (part.kind !== 'foot' || !part.first) return;
        p.recs.forEach((r, i) => {
          if (r.state !== 'attacking' && r.state !== 'defending' && r.state !== 'deployed') return;
          const w = ways[i - 1]?.[k], next = p.legs[i], from = (p.legs[i - 1] && p.legs[i - 1]!.D > 1 ? p.legs[i - 1]!.go1 : r.m * 60) + (w?.arrive ?? 0), f = next ? next.stages.findIndex((q) => q !== 'wait') : -1;
          const to = !next ? (r.m + STALE_MINUTES / 4) * 60 : next.D > 1 ? Math.min(next.go0, r.m * 60 + (next.starts[f] ?? Infinity)) : p.recs[i + 1]!.m * 60, q = laid[i]![k]!;
          lines.push({ a, part, from, to, ...q, attacks: r.state === 'attacking', housed: this.nooks.has(`${part.row}:${i}`) });
        });
      });
    }
    const busy = new Map<Part, [number, number][]>(), free = (q: Part, from: number, to: number): boolean => !(busy.get(q) ?? []).some(([x, y]) => x < to && y > from);
    /* the attackers go first; and who stands goes at them in his turn */
    for (const l of [...lines.filter((q) => q.attacks), ...lines.filter((q) => !q.attacks)]) {
      if (l.to - l.from < 420) continue;
      const s = Math.sin(l.yaw), c = Math.cos(l.yaw);
      const near: { e: Line; d: number }[] = [];
      for (const e of lines) {
        if (e.a.u.side === l.a.u.side || Math.cos(e.yaw - l.yaw) > -0.5 || Math.min(e.to, l.to) - Math.max(e.from, l.from) < 420) continue;
        if ((l.housed || e.housed) && !l.attacks && !e.attacks) continue;   // L-123: who holds houses and is not stormed fires from them, and nobody goes at him either
        const dx = e.x - l.x, dz = e.z - l.z, ahead = s * dx - c * dz, aside = Math.abs(c * dx + s * dz);
        if (ahead < 60 || ahead > REACH || aside > 150 || aside > ahead) continue;
        near.push({ e, d: Math.hypot(dx, dz) });
      }
      for (const { e, d } of near.sort((p, q) => p.d - q.d)) {
        const dx = e.x - l.x, dz = e.z - l.z, lane = groundBlock(l.x + dx / 2, l.z + dz / 2, Math.atan2(dx, -dz), 12, d / 2 - 16);
        const x = e.x + Math.sin(e.yaw) * POINT, z = e.z - Math.cos(e.yaw) * POINT, yaw = l.yaw + wrap(e.yaw + Math.PI - l.yaw), gone = Math.hypot(x - l.x, z - l.z), out = gone / 2.2 + (Math.abs(yaw - l.yaw) * l.part.front) / 3;
        const whole = out + CLASH + BACK_FOR + 6, from = Math.max(l.from, e.from) + 90 + hash11(l.part.seed * 9.1) * 240, to = Math.min(l.to, e.to) - whole - 60;
        let made = 0;
        for (let at = from, n = 0; at < to && made < 12; n++, at += EVERY * (0.8 + 0.4 * hash11(l.part.seed * 5.3 + n * 0.37))) {
          if (!free(l.part, at - 60, at + whole + 60) || !free(e.part, at - 60, at + whole + 60)) continue;
          /* nobody between, no battery before the line */
          if (this.standing.near(lane, at, at + whole).some((t) => touch(lane, t))) continue;
          made++;
          const it = { n: made, at, out, gone, x, z, yaw };
          for (const [q, foe, mine] of [[l.part, e.part, true], [e.part, l.part, false]] as const) {
            (busy.get(q) ?? busy.set(q, []).get(q)!).push([at, at + whole]);
            (this.strikes.get(q) ?? this.strikes.set(q, []).get(q)!).push({ ...it, foe, mine });
          }
        }
        if (made) break;
      }
    }
  }
  /* the strike a standing battalion is in at this second: where it is, and what its men do */
  private struck(part: Part, pose: UnitPose, sec: number): void {
    const list = this.strikes.get(part);
    if (!list) return;
    /* its wounded are not led away between two strikes */
    pose.leave = 0;
    const q = list.find((e) => sec >= e.at && sec < e.at + e.out + CLASH + BACK_FOR + 5);
    if (!q) return;
    /* L-129: where they meet the line bends and breaks, for both sides alike (shared/fray.ts) */
    { const at = q.at + q.out; if (sec >= at + frayFrom && sec < at + frayTo(CLASH) && pose.form === 'line' && !pose.formTo) pose.fray = { at, seed: hash11((q.mine ? part : q.foe).seed * 17.3 + q.n * 0.71), side: q.mine ? -1 : 1, foe: q.foe.front * 0.45 };
      /* each line's own bend goes into the common one */
      if (pose.fray && (pose.loose ?? 0) > 1) pose.loose = 1 + (pose.loose! - 1) * tornLeft(sec - at, CLASH); }
    const t = sec - q.at, met = t - q.out, away = met - CLASH, ease = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
    if (!q.mine) { if (met >= -2 && away < 3) { pose.gait = 'melee'; pose.volley = q.at + q.out; pose.loose = Math.max(pose.loose ?? 0, 0.8); } return; }
    /* out at a run, evenly but for the first and the last steps; back at a walk, each for himself */
    const f = away < 0 ? evenly(t / q.out) : 1 - evenly(away / BACK_FOR);
    pose.x += (q.x - pose.x) * f; pose.z += (q.z - pose.z) * f; pose.yaw += (q.yaw - pose.yaw) * f;
    /* (the way is counted down again: the shader steps him by it) */
    pose.odometer += f * q.gone; pose.loose = Math.max(pose.loose ?? 0, 0.8);
    if (met < 0) { pose.gait = 'charge'; pose.free = true; pose.stride = 1; pose.scatter = 0.34 * ease(t / 25) * ease(-met / 20); }
    else if (away < 0) { pose.gait = 'melee'; pose.volley = q.at + q.out; }
    else { pose.gait = 'back'; pose.free = true; pose.volley = q.at + q.out + CLASH; pose.scatter = 0.6 * ease(away / 40) * ease((BACK_FOR - away) / 45); }
  }

  /* L-88: an attack comes in waves. A battalion of the first line of a unit that attacks and stands before the enemy goes on at him, stops under his canister, gives
     ground, goes on, fires, and falls back to its place; one that stands close to him already is thrown back and comes up again. Two neighbours go together, one
     a little after the other; never through anybody who stands, over a brook or a wall, nor when it lets its own through or fights hand to hand. A general rule */
  private readonly waves = new Map<Part, Wave[]>();
  private attacks(): void {
    interface Foe { side: FactionId; from: number; to: number; x: number; z: number }
    const foes: Foe[] = [], mine: { a: ArmyUnit; part: Part; from: number; to: number; x: number; z: number; yaw: number; at: number; i: number }[] = [];
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!, { ways } = this.track(a);
      a.parts.forEach((part, k) => {
        if ((part.kind !== 'foot' && part.kind !== 'gun') || !part.first) return;
        p.recs.forEach((r, i) => {
          if (r.state !== 'attacking' && r.state !== 'defending' && r.state !== 'deployed') return;
          const { from, to } = this.stays(p, ways[i - 1]?.[k], i), q = laid[i]![k]!;
          foes.push({ side: a.u.side, from, to, x: q.x, z: q.z });
          if (part.kind === 'foot' && r.state === 'attacking') mine.push({ a, part, from, to, ...q, at: a.parts.filter((e, j) => j < k && e.kind === 'foot' && e.first).length, i });
        });
      });
    }
    for (const l of mine) {
      if (l.to - l.from < 700) continue;
      const s = Math.sin(l.yaw), c = Math.cos(l.yaw), hx = l.part.front / 2 + 1, home = groundBlock(l.x - s * 0.5, l.z + c * 0.5, l.yaw, 1, 0.3);
      let near = Infinity;
      for (const e of foes) {
        if (e.side === l.a.u.side || Math.min(e.to, l.to) - Math.max(e.from, l.from) < 600) continue;
        const dx = e.x - l.x, dz = e.z - l.z, ahead = s * dx - c * dz, wide = Math.abs(c * dx + s * dz);
        if (ahead > 40 && wide < 60 + ahead * 0.6) near = Math.min(near, Math.hypot(dx, dz));
      }
      if (near > STORM) continue;
      /* the pair it goes with, and its own delay in it */
      const pair = hash11(this.index.get(l.a)! * 7.7 + (l.at >> 1) * 3.31 + l.i * 0.77), late = (l.at & 1) * (8 + 14 * hash11(l.part.seed * 6.1)), taken = [...(this.strikes.get(l.part) ?? []).map((q) => [q.at, q.at + q.out + CLASH + BACK_FOR]), ...(this.gates.get(l.part.row) ?? []).map((q) => [q.open, q.shut])];
      /* the pairs of a unit take turns, so that while one is thrown back the others hold the line */
      const line = mine.filter((q) => q.a === l.a && q.i === l.i), pairs = Math.ceil(line.length / 2), turn = ((l.at >> 1) + Math.floor(hash11(this.index.get(l.a)! * 3.3 + l.i * 1.7) * pairs)) % pairs;
      const first = Math.max(...line.map((q) => q.from)) + 120 + ((turn + 0.3 * pair) / pairs) * AGAIN + late;
      for (let at = first, n = 0; at < l.to; n++, at = first + AGAIN * (n + (0.4 * hash11(pair * 5.3 + n * 0.37)) / pairs)) {
        const seed = hash11(l.part.seed * 4.1 + n * 0.61 + l.from * 1.3e-3), back = -(90 + 60 * seed), on = Math.min(BACK_MOST, near - SHORT);
        /* on, if there is where to go; else he is thrown back and comes again */
        for (const f of [...(on > 100 ? [on, on * 0.6] : []), back, back * 0.6]) {
          const steps = waveOf(f, seed, BACK_FOR), whole = steps.reduce((t, q) => t + q.t, 0), lane = groundBlock(l.x + s * f / 2, l.z - c * f / 2, l.yaw, hx, Math.abs(f) / 2 + 4);
          if (at + whole + 60 > l.to || taken.some(([x, y]) => at - 60 < y! && at + whole + 60 > x!)) continue;
          if (this.standing.near(lane, at, at + whole).some((t) => touch(lane, t) && !touch(t, home)) || !this.open(l, f, hx)) continue;
          (this.waves.get(l.part) ?? this.waves.set(l.part, []).get(l.part)!).push({ at, to: at + whole, steps }); break;
        }
      }
    }
  }
  /* L-95: the horse of the first line does not stand before the enemy for hours. Squadron after squadron rides at him: at horse both sides ride out, mix, and one gives way with the
     other after it; at foot it wheels off short of the bayonets. Then it falls in behind its place and comes up again. Never through anybody who stands, over a brook or a
     wall, nor while it lets its own through. A general rule */
  private readonly fights = new Map<Part, Ride[]>();
  private grown: ((x: number, z: number) => number) | null = null;
  private trees: ((x: number, z: number) => number) | null = null;
  /** Where the place has woods and yards, 0..1 (field3d/cover.ts), known only after the army stands: horse doesn't ride through them. */
  woods(cover: Growth): void {
    if (this.grownBy === cover) return;   // (the army has stood by it from the first)
    this.growth(cover);
    this.trees ??= (x, z) => thickOf(cover.at(cover.wood, x, z));
    this.rides();
  }
  private grownBy: Growth | null = null;
  private growth(cover: Growth): void { this.grownBy = cover; this.grown = (x, z) => Math.max(cover.at(cover.wood, x, z), cover.at(cover.yard, x, z)); }
  /* L-115: how much wood there is about a body of foot, at each end of its front: its files lose touch there */
  private woodAt(part: Part, x: number, z: number, yaw: number, form: Formation): Shade | null {
    const f = this.trees; if (!f || part.spec.crewPerGun || part.kind !== 'foot' && part.kind !== 'skirm') return null;
    const c = Math.cos(yaw), s = Math.sin(yaw), h = form === 'line' ? (part.spec.files * part.spec.fileSpacing) / 2 : 8, back = form === 'line' ? 0 : 10;
    return shadeOf((u) => f(x + c * u * h - s * back, z + s * u * h + c * back));
  }
  /* the ground of a body whose ranks a wood has torn, piece by piece along its front, each as far ahead and back as its own files are */
  private tornGround(part: Part, form: Formation, box: readonly [number, number, number, number], [l, r]: Shade): [number, number, number, number][] {
    const half = (part.spec.files * part.spec.fileSpacing) / 2, step = part.spec.fileSpacing, n = Math.max(1, Math.round((box[1] - box[0]) / (step * (form === 'line' ? 8 : 5)))), out: [number, number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = box[0] + ((box[1] - box[0]) * i) / n, b = box[0] + ((box[1] - box[0]) * (i + 1)) / n, e: [number, number, number, number] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let x = a; x < b + step * 0.5; x += step * 0.5) for (const z of [box[2], box[3]]) { const t = tornOf(x, z, part.row, 0, l, r, half, step); e[0] = Math.min(e[0], x + t.x); e[1] = Math.max(e[1], x + t.x); e[2] = Math.min(e[2], z + t.z); e[3] = Math.max(e[3], z + t.z); }
      out.push(e);
    }
    return out;
  }
  /* while it changes its formation, between the two places; those who come to the bayonet close up before the enemy, and part again after it */
  private shade(part: Part, pose: UnitPose, sec: number): void {
    const a = this.woodAt(part, pose.x, pose.z, pose.yaw, pose.form); if (!a) return;
    const k = pose.formTo ? pose.blend ?? 0 : 0, b = k > 0 ? this.woodAt(part, pose.x + (pose.toX ?? 0), pose.z + (pose.toZ ?? 0), pose.yawTo ?? pose.yaw, pose.formTo!)! : a;
    const l = a[0] + (b[0] - a[0]) * k, r = a[1] + (b[1] - a[1]) * k;
    const ease = (v: number): number => { const w = Math.min(1, Math.max(0, v)); return w * w * (3 - 2 * w); }; let own = 1;
    for (const q of this.strikes.get(part) ?? []) { const met = sec - q.at - q.out; own = Math.min(own, 1 - 0.9 * ease((met + 26) / 18) * ease((CLASH + 34 - met) / 26)); }
    if (l + r > 0.004) pose.wood = [l * own, r * own];
  }
  private clear(l: { x: number; z: number; yaw: number }, lo: number, hi: number, hx: number): boolean {
    const f = this.grown, s = Math.sin(l.yaw), c = Math.cos(l.yaw), n = Math.ceil((hi - lo) / 10);
    if (f) for (let u = -hx; u <= hx; u += hx / 3) for (let k = 0; k <= n; k++) { const v = lo + ((hi - lo) * k) / n; if (f(l.x + c * u + s * v, l.z + s * u - c * v) > 0.25) return false; }
    return true;
  }
  private rides(): void {
    interface Stands { a: ArmyUnit; part: Part; from: number; to: number; x: number; z: number; yaw: number; attacks: boolean; i: number; at: number }
    const all: Stands[] = [], taken = new Map<Part, [number, number][]>(), ground = new Taking();
    this.fights.clear(); this.squares.clear();
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!, { ways } = this.track(a);
      a.parts.forEach((part, k) => {
        if ((part.kind !== 'foot' && part.kind !== 'gun' && part.kind !== 'horse') || !part.first || part.loose) return;
        if (part.kind === 'horse') taken.set(part, (this.gates.get(part.row) ?? []).map((q) => [q.open, q.shut]));
        p.recs.forEach((r, i) => {
          if (r.state !== 'attacking' && r.state !== 'defending' && r.state !== 'deployed') return;
          const { from, to } = this.stays(p, ways[i - 1]?.[k], i);
          if (to - from > 200) all.push({ a, part, from, to, ...laid[i]![k]!, attacks: r.state === 'attacking', i, at: a.parts.filter((e, j) => j < k && e.kind === part.kind && e.first).length });
        });
      });
    }
    const horse = all.filter((q) => q.part.kind === 'horse'), idle = (q: Part, from: number, to: number): boolean => !taken.get(q)!.some(([x, y]) => x < to && y > from);
    for (const l of horse.filter((q) => q.attacks)) {
      const near: { e: Stands; d: number; yaw: number; past?: true }[] = [], round: typeof near = [], s = Math.sin(l.yaw), c = Math.cos(l.yaw);
      let foot: Stands | null = null, clear = Infinity;
      for (const e of all) {
        if (e.a.u.side === l.a.u.side || Math.min(e.to, l.to) - Math.max(e.from, l.from) < 200) continue;
        const dx = e.x - l.x, dz = e.z - l.z, d = Math.hypot(dx, dz), yaw = Math.atan2(dx, -dz), ahead = s * dx - c * dz;
        if (e.part.kind === 'horse') { if (d > RIDE.least && d < RIDE.horse && Math.abs(wrap(yaw - l.yaw)) < 0.55 && Math.abs(wrap(yaw + Math.PI - e.yaw)) < 0.65) near.push({ e, d, yaw }); }
        else {
          if (ahead > 0 && ahead < RIDE.foot && Math.abs(c * dx + s * dz) < (l.part.front + e.part.front) / 2 + 40 && ahead < clear) { clear = ahead; foot = e; }
          /* L-132: a battalion that can form square is ridden at for its middle, and passed on both sides */
          const half = this.halfOf(e.part), mx = dx - Math.sin(e.yaw) * half, mz = dz + Math.cos(e.yaw) * half, to = Math.atan2(mx, -mz), D = Math.hypot(mx, mz);
          if (e.part.kind === 'foot' && half > AT_SQUARE.least && D > AT_SQUARE.near && D < AT_SQUARE.far && Math.abs(wrap(to - l.yaw)) < AT_SQUARE.turn && Math.abs(wrap(to + Math.PI - e.yaw)) < AT_SQUARE.front) round.push({ e, d: D, yaw: to, past: true });
        }
      }
      /* horse before foot, and the nearer before the farther; before foot straight on, short of whoever is nearest */
      near.sort((p, q) => p.d - q.d);
      near.push(...round.sort((p, q) => p.d - q.d).slice(0, 3));
      if (foot && clear > RIDE.short + 45) near.push({ e: foot, d: clear, yaw: l.yaw });
      if (!near.length) continue;
      const fits = new Map<string, boolean>(), line = horse.filter((q) => q.a === l.a && q.i === l.i), turn = ((l.at * 5 + Math.floor(hash11(this.index.get(l.a)! * 3.3 + l.i * 1.7) * line.length)) % line.length) / line.length;
      for (let n = 0, at = l.from + 40 + turn * RIDE.again; at < l.to; n++, at += RIDE.again * (0.8 + 0.4 * hash11(l.part.seed * 5.3 + n * 0.37))) {
        const h = (k: number): number => hash11(l.part.seed * 4.1 + n * 0.61 + k + l.from * 1.3e-3);
        tries: for (const { e, d, yaw, past } of near) for (const back of e.part.kind === 'horse' ? [RIDE.behind, 50] : [RIDE.behind]) {
          if (past) { let me: Ride | null = null; const rides = new Map<string, Ride>(); for (let w = 0; !me && w < RIDE.again * 0.8; w += 75) me = this.atSquare(l, at + w, e, d, yaw, all, h, (r) => r.to < l.to - 20 && idle(l.part, r.at - 40, r.to + 30), ground, fits, rides); if (me) { taken.get(l.part)!.push([me.at, me.to]); (this.fights.get(l.part) ?? this.fights.set(l.part, []).get(l.part)!).push(me); break tries; } continue; }
          const on = e.part.kind === 'horse', clash = on ? Math.round(320 + 180 * h(0.7)) / 10 : 0, wins = ((this.fights.get(l.part)?.length ?? 0) + (hash11(l.part.seed * 4.1 + 0.3) < 0.5 ? 1 : 0)) % 2 === 0;   // «с переменным успехом»: by turns
          /* who attacks rides the longer way; the two halt on both sides of one point, `gap` from it each */
          const all_ = d - 2 * MIX.gap, mine = on ? Math.max(12, all_ * (0.5 + 0.12 * h(0.9))) : Math.min(d - RIDE.short, this.toChain(l, d, at) - RIDE.chain), theirs = all_ - mine;
          if (!on && mine < RIDE.least * 0.75) continue;
          const me = this.rideFor(l, at, yaw, mine, clash, wins, on ? theirs : 0, back), foe = on ? this.rideFor(e, 0, yaw + Math.PI, theirs, clash, !wins, mine, back) : null;
          if (foe) { const by = me.halt - foe.halt; foe.at += by; foe.halt += by; foe.to += by; if (foe.at < e.from + 20 || foe.to > e.to - 20 || !idle(e.part, foe.at - 40, foe.to + 30)) continue; }
          if (me.to > l.to - 20 || !idle(l.part, me.at - 40, me.to + 30)) continue;
          /* the ground of it all is free but for the two themselves: the ground between them, and each one's behind its own place */
          const from = Math.min(me.at, foe?.at ?? Infinity), to = Math.max(me.to, foe?.to ?? 0), wide = Math.max(l.part.front, on ? e.part.front : 0) / 2 + 5, own = [l, ...(foe ? [e] : [])].map((q) => groundBlock(q.x, q.z, q.yaw, 1, 0.3));
          const way = (q: { x: number; z: number }, w: number, lo: number, hi: number, hx: number): { b: Block; q: { x: number; z: number; yaw: number }; lo: number; hi: number; hx: number } => ({ b: groundBlock(q.x + (Math.sin(w) * (lo + hi)) / 2, q.z - (Math.cos(w) * (lo + hi)) / 2, w, hx, (hi - lo) / 2), q: { ...q, yaw: w }, lo, hi, hx });
          const ways = [way(l, yaw, 0, foe ? d : mine + 14, wide), way(l, l.yaw, -me.behind, 0, l.part.front / 2 + 4), ...(foe ? [way(e, e.yaw, -foe.behind, 0, e.part.front / 2 + 4)] : [])];
          if (ways.some(({ b, q, lo, hi, hx }) => this.standing.near(b, from, to).some((t) => touch(b, t) && !own.some((o) => touch(t, o))) || !ground.free(b, from, to, 0) || !this.chains.free(b, from, to, 0) || !this.open(q, lo || hi, hx) || !this.clear(q, lo, hi, hx))) continue;
          for (const w of ways) ground.add(w.b, from, to);
          for (const [q, r] of [[l.part, me], ...(foe ? [[e.part, foe]] : [])] as [Part, Ride][]) { taken.get(q)!.push([r.at, r.to]); (this.fights.get(q) ?? this.fights.set(q, []).get(q)!).push(r); }
          break tries;
        }
      }
    }
    for (const list of this.fights.values()) list.sort((p, q) => p.at - q.at);
  }
  /* ───────── L-132: the battalion in square, and the squadron that rides at it (shared/square.ts) ───────── */
  private readonly squares = new Map<Part, InSquare[]>();
  /* how far out the faces of its square would stand, m; 0 — it forms none */
  private halfOf(part: Part): number { return part.kind === 'foot' && !part.wall && part.spec.ranks > 2 ? halfSquare(part.men, part.spec) : 0; }
  /* whether a battalion can be in square from one second to another: on its place all that time, in the open, with nothing else to do, its company in it; the span it gives with one it has already */
  private canSquare(e: Holds, from: number, to: number, ground: Taking): { from: number; to: number; b: Block } | null {
    const half = this.halfOf(e.part); if (half < AT_SQUARE.least || this.nooks.has(`${e.part.row}:${e.i}`)) return null;
    for (const q of this.squares.get(e.part) ?? []) if (from < q.to + 480 && to > q.at - 480) { from = Math.min(from, q.at); to = Math.max(to, q.to); }
    if (from - TUCK.all < e.from + 90 || to + TUCK.all > e.to - 40) return null;
    const lo = from - 75, hi = to + 75, free = (list: readonly { from: number; to: number }[]): boolean => !list.some((q) => q.from < hi && q.to > lo);
    if (!free((this.gates.get(e.part.row) ?? []).map((q) => ({ from: q.open, to: q.shut }))) || !free((this.waves.get(e.part) ?? []).map((q) => ({ from: q.at, to: q.to }))) || !free((this.strikes.get(e.part) ?? []).map((q) => ({ from: q.at, to: q.at + q.out + CLASH + BACK_FOR + 5 })))) return null;
    const s = Math.sin(e.yaw), c = Math.cos(e.yaw), b = groundBlock(e.x - s * half, e.z + c * half, e.yaw, half + 1, half), own = groundBlock(e.x, e.z, e.yaw, 1, 0.3);
    if (this.standing.near(b, lo, hi).some((t) => touch(b, t) && !touch(t, own)) || !ground.free(b, lo, hi, 0, e.part) || !this.open(e, -2 * half - 1, half + 1) || !this.clear(e, -2 * half - 1, 0, half + 1)) return null;
    return { from, to, b };
  }
  private atSquare(l: Holds, at: number, e: Holds, d: number, yaw: number, all: readonly Holds[], h: (k: number) => number, may: (r: Ride) => boolean, ground: Taking, fits: Map<string, boolean>, rides: Map<string, Ride>): Ride | null {
    /* (a square they come at aslant shows them a corner) */
    const half = this.halfOf(e.part), r = half * (Math.abs(Math.cos(yaw - e.yaw)) + Math.abs(Math.sin(yaw - e.yaw))) + PAST.clear, s = Math.sin(yaw), c = Math.cos(yaw), past = h(0.33) < AT_SQUARE.past;
    for (const [beyond, back_] of (past ? PAST.beyond : [-half - AT_SQUARE.short]).flatMap((b) => [[b, 50 + 30 * h(0.51)], [b, 0]] as const)) {
      /* (the same ride at another hour) */
      const is = `${beyond}:${back_}`, one_ = rides.get(is) ?? rides.set(is, this.rideFor(l, at, yaw, d + beyond, 0, false, 0, back_, { d, r })).get(is)!, me = { ...one_, at, halt: at + one_.halt - one_.at, to: at + one_.to - one_.at }; if (!may(me)) return null;
      /* the way is free but for the two themselves, and for the chains of those who have taken theirs in */
      const wide = Math.max(l.part.front / 2 + 5, r + 20), lane = groundBlock(l.x + (s * (d + beyond + 14)) / 2, l.z - (c * (d + beyond + 14)) / 2, yaw, wide, (d + beyond + 14) / 2), rear = groundBlock(l.x - (Math.sin(l.yaw) * me.behind) / 2, l.z + (Math.cos(l.yaw) * me.behind) / 2, l.yaw, l.part.front / 2 + 4, me.behind / 2);
      const own = [l, e].map((q) => groundBlock(q.x, q.z, q.yaw, 1, 0.3)), shut = (b: Block): boolean => this.standing.near(b, me.at, me.to).some((t) => touch(b, t) && !own.some((o) => touch(t, o)));
      /* what never changes about that ground is looked at once; the hour of it comes last, it costs the most */
      const key = `${e.part.row}:${e.i}:${beyond}:${me.behind}`; let fit = fits.get(key);
      if (fit === undefined) fits.set(key, (fit = this.open({ x: l.x, z: l.z, yaw }, d + beyond + 14, wide) && this.open(l, -me.behind, l.part.front / 2 + 4) && this.clear({ x: l.x, z: l.z, yaw }, 0, d + beyond + 14, wide) && this.clear(l, -me.behind, 0, l.part.front / 2 + 4)));
      if (!fit) continue;
      if (shut(lane) || shut(rear) || !ground.free(lane, me.at, me.to, 0, e.part) || !ground.free(rear, me.at, me.to, 0)) continue;
      /* when they are so far from their place, on the way out and on the way back */
      const when = (gone: number, home: boolean): number => { for (let t = home ? me.halt : me.at; t < (home ? me.to : me.halt); t += 0.5) { const q = this.rodeOut(me, t - me.at); if (home ? q <= gone : q >= gone) return t; } return home ? me.to : me.halt; };
      const back = when(d - r - 110, true), from = me.at - SQUARE.form, to = back + SQUARE.calm + SQUARE.form, down: [number, number] = [when(d - r - 170, false), back];
      const its = this.canSquare(e, from, to, ground); if (!its) return null;
      /* the battalions beside it in the line form too, each a little later than the last */
      const form: { e: Holds; it: { from: number; to: number; b: Block } }[] = [{ e, it: its }];
      for (const q of all) if (q !== e && q.a === e.a && q.i === e.i && q.part.kind === 'foot' && Math.hypot(q.x - e.x, q.z - e.z) < AT_SQUARE.beside) { const w = 9 * hash11(q.part.seed * 7.9), it = this.canSquare(q, from + w, to + w, ground); if (it) form.push({ e: q, it }); }
      if (this.chainOf.some((q) => q.from < me.to && q.to > me.at && (touch(q.b, lane) || touch(q.b, rear)) && !form.some((f) => f.e.part === q.part.bat))) continue;
      ground.add(lane, me.at, me.to); ground.add(rear, me.at, me.to);
      for (const { e: q, it } of form) {
        const list = this.squares.get(q.part) ?? [], kept = list.filter((o) => o.to < it.from || o.at > it.to), was = list.filter((o) => !kept.includes(o));
        const one: InSquare = { at: it.from, to: it.to, x: q.x, z: q.z, yaw: q.yaw, half: this.halfOf(q.part), downs: [...was.flatMap((o) => o.downs), down], shots: [was.flatMap((o) => o.shots[0]), was.flatMap((o) => o.shots[1])] };
        if (q === e && past) for (const [n, t] of [when(d - half - AT_SQUARE.fires - 4, false) - 1.7, when(d + half + AT_SQUARE.fires, true) - 1.7].entries()) if (!one.shots[n]!.some((o) => Math.abs(o - t) < TUCK.loads)) one.shots[n]!.push(t);
        this.squares.set(q.part, [...kept, one].sort((o, w) => o.at - w.at)); ground.add(it.b, it.from, it.to, q.part);
      }
      return me;
    }
    return null;
  }
  /* what a battalion that forms square, stands in it or goes back into line does at this second */
  private squared(part: Part, pose: UnitPose, sec: number): boolean {
    const list = this.squares.get(part); if (!list) return false;
    pose.leave = 0;   // nobody is led to the rear between two of them
    const q = list.find((e) => sec >= e.at - TUCK.ready && sec < e.to + TUCK.rests); if (!q) return false;
    if (sec < q.at) { pose.gait = 'fire'; pose.volley = q.at; return true; }
    if (sec >= q.to) { pose.gait = 'fire'; pose.volley = q.to - VOLLEY_AT.over; return true; }
    const T = SQUARE.form, [from, till] = downAt(q.downs, sec), square = { count: part.men - countBy(part.falls, q.at), from, till, second: shotAt(q.shots[1], sec) };
    if (sec < q.at + T) Object.assign(pose, { formTo: 'square', yawTo: pose.yaw, blend: (sec - q.at) / T, span: T, gait: 'halt', square });
    else if (sec >= q.to - T) Object.assign(pose, { form: 'square', formTo: 'line', yawTo: pose.yaw, blend: 1 - (q.to - sec) / T, span: T, gait: 'halt', square, rest: undefined, restTo: pose.rest });
    else Object.assign(pose, { form: 'square', gait: 'fire', volley: shotAt(q.shots[0], sec), square, rest: undefined });
    return true;
  }
  /* its company goes in behind the middle of the line before the square is formed, stands in it, and comes out again */
  private tucked(part: Part, pose: UnitPose, sec: number): void {
    const list = this.squares.get(part.bat!); if (!list || pose.form !== 'column' || pose.formTo) return;
    const q = list.find((e) => sec >= e.at - TUCK.all - TUCK.ready && sec < e.to + TUCK.all + TUCK.rests); if (!q) return;
    const t = sec - q.at + TUCK.all, u = q.to + TUCK.all - sec, all = TUCK.all, one = TUCK.back;
    if (t < 0) { pose.gait = 'fire'; pose.volley = q.at - all; return; }
    if (u <= 0) { pose.gait = 'fire'; pose.volley = q.to + all - VOLLEY_AT.over; return; }
    const { left } = homeOf(part.bat!, 'line'), back = companyIn(q.half, depthOf('column', part.men, { ...part.spec, crewPerGun: 8 })), c = Math.cos(pose.yaw), s = Math.sin(pose.yaw), P = [[0, 0], [0, back], [left, back]].map(([x, z]) => ({ x: c * x! - s * z!, z: s * x! + c * z! })) as [{ x: number; z: number }, { x: number; z: number }, { x: number; z: number }];
    const go = (a: { x: number; z: number }, b: { x: number; z: number }, blend: number, span: number): void => { Object.assign(pose, { x: pose.x + a.x, z: pose.z + a.z, formTo: 'column', yawTo: pose.yaw, toX: b.x - a.x, toZ: b.z - a.z, blend, span }); };
    pose.gait = 'halt'; pose.rest = undefined;
    if (t < one) go(P[0], P[1], t / one, one);
    else if (t < all) go(P[1], P[2], (t - one) / (all - one), all - one);
    else if (u >= all) { pose.x += P[2].x; pose.z += P[2].z; }
    else if (u > one) go(P[2], P[1], (all - u) / (all - one), all - one);
    else go(P[1], P[0], 1 - u / one, one);
  }
  /* the smoke over its faces */
  private squareSmoke(p: Part, sec: number, out: Emission[]): void {
    const life = 46;
    for (const q of this.squares.get(p) ?? []) if (sec > q.at && sec < q.to + life) for (const [n, list] of q.shots.entries()) for (const shot of list) for (const k of [0, 1, -1, 2]) {
      const t = shot + faceLate(k, n === 1) + 1.5; if (sec < t || sec > t + life) continue;
      const yaw = q.yaw + (k * Math.PI) / 2, H = q.half, mx = q.x - Math.sin(q.yaw) * H, mz = q.z + Math.cos(q.yaw) * H, x = mx + Math.sin(yaw) * (H + 1.5), z = mz - Math.cos(yaw) * (H + 1.5);
      out.push({ t, x, y: this.height(x, z) + 1.5, z, yaw, width: 1.8 * H, count: 5, size: 4.2, life, push: 2.5 });
    }
  }
  /* how far ahead of a squadron, up to `far` m, the enemy's chain of skirmishers is out in those minutes */
  private toChain(l: { a: ArmyUnit; part: Part; x: number; z: number; yaw: number }, far: number, at: number): number {
    const s = Math.sin(l.yaw), c = Math.cos(l.yaw), lane = groundBlock(l.x + (s * far) / 2, l.z - (c * far) / 2, l.yaw, l.part.front / 2 + 5, far / 2);
    let least = far;
    for (const t of this.chains.near(lane, at, at + 120)) if (touch(lane, t) && (t as Block & { own: ArmyUnit }).own.u.side !== l.a.u.side) least = Math.min(least, s * (t.x - l.x) - c * (t.z - l.z) - t.hz * Math.abs(Math.cos(t.yaw - l.yaw)) - t.hx * Math.abs(Math.sin(t.yaw - l.yaw)));
    return least;
  }
  /* one squadron's part in it: out at a growing pace to its halt, `out` m from its place; then after the enemy and home, or back behind its place, and up to it when it has fallen in */
  private rideFor(l: { part: Part; x: number; z: number; yaw: number }, at: number, yaw: number, out: number, clash: number, wins: boolean, theirs: number, back: number, round?: { d: number; r: number }): Ride {
    const go = rideOf(out, 8, round ? Math.max(130, out - round.d + 150) : 130), legs: Ride['legs'] = [], h = hash11(l.part.seed * 8.7 + at * 1e-3), met = clash > 0;
    let t = go.t, s = out;
    const ride = (gone: number, top: number): void => { const r = rideOf(Math.abs(gone), top); legs.push({ t, for: r.t, from: s, way: gone, at: r.at }); t += r.t; s += gone; }, halt = go.t;
    legs.push({ t: 0, for: go.t, from: 0, way: out, at: go.at });
    let turn: number, face: number, behind: number;
    if (met && wins) {
      behind = 26; t += clash + 3; ride(Math.min(RIDE.after, theirs + 2 * MIX.gap + back - 45), 5); turn = t - halt; t += 2; ride(-s, 4.6); face = t - halt; t += 20;
    } else if (round && !back) {
      /* (nobody is after it, and there is no room behind its place: straight home, and about) */
      behind = 26; turn = -0.5; t += 2.2; ride(-s, 6); face = t - halt; t += 20;
    } else {
      /* thrown back, or off from before the bayonets: behind its place, there it falls in, and at a walk to its place again */
      behind = met || round ? back : 45 + 40 * h; turn = met ? clash : -0.5; t += met ? clash + 1.5 : 2.2; ride(-s - behind, met ? 7 : 6); face = t - halt; t += 40 + 40 * h; ride(behind, 1.6); t += 4; behind += 26;
    }
    return { at, halt: at + halt, to: at + t, yaw, legs, behind, bout: { count: 0, clash, turn, face }, ...(round ? { round } : {}) };
  }
  private rodeOut(q: Ride, t: number): number { let s = 0; for (const e of q.legs) if (t >= e.t) s = e.from + Math.sign(e.way) * e.at(Math.min(e.for, t - e.t)).s; return s; }
  /* the squadron's fight at this second */
  private ridden(part: Part, pose: UnitPose, sec: number): void {
    const q = this.fights.get(part)?.find((e) => sec >= e.at && sec < e.to);
    if (!q) return;
    const t = sec - q.at, ease = (v: number): number => { const w = Math.min(1, Math.max(0, v)); return w * w * (3 - 2 * w); };
    let s = 0, v = 0;
    for (const e of q.legs) if (t >= e.t) { const r = e.at(Math.min(e.for, t - e.t)); s = e.from + Math.sign(e.way) * r.s; v = t < e.t + e.for ? r.v : 0; }
    /* before its place along the line to the enemy, behind it straight back; it wheels to him on the way out and to its own front on the way in */
    const off = wrap(q.yaw - pose.yaw), home = pose.yaw, out = q.halt - q.at;
    if (s >= 0) { pose.x += Math.sin(q.yaw) * s; pose.z -= Math.cos(q.yaw) * s; }
    else for (let u = 0; u > s; u -= 2) { const d = Math.max(s - u, -2), w = home + off * ease(1 + (u + d / 2) / 24); pose.x += Math.sin(w) * d; pose.z -= Math.cos(w) * d; }
    pose.odometer += s;
    /* (L-132: at a square the squadron fronts the middle of it before it comes near, and until it is past it on the way home) */
    pose.yaw += off * (q.round ? ease(s / Math.max(20, q.round.d - q.round.r - PAST.over - 25)) : sec < q.halt + q.bout.clash ? ease(t / Math.max(6, out * 0.8)) : ease((s + 24) / (q.legs[0]!.way + 24)) * ease((q.to - sec) / 20));
    pose.scatter = 0; pose.volley = q.halt;
    /* how many rode out: the number that fall on the way does not move the others to other places */
    const gone = countBy(part.falls, q.at); pose.bout = { ...q.bout, count: part.men - gone + (part.empty?.[gone] ?? 0), ...(q.round ? { round: { ahead: q.round.d - s, r: q.round.r } } : {}) };
    if (sec >= q.halt && sec < q.halt + q.bout.clash) { pose.gait = 'melee'; pose.stride = HORSE_STRIDE.walk; }
    else if (v < 0.05) pose.gait = 'halt';
    else { pose.gait = v < 2.4 ? 'march' : v < 4.4 ? 'quick' : 'charge'; pose.stride = v < 2.4 ? HORSE_STRIDE.walk : v < 4.4 ? HORSE_STRIDE.trot : v < 6.6 ? HORSE_STRIDE.gallop : HORSE_STRIDE.charge; }
  }
  /* L-97: since when a squadron or a team has stood where it stands, and when it goes on: over the records that change nothing for it, between its rides
     and the ways it opened through itself */
  private stood(a: ArmyUnit, part: Part, k: number, i: number, sec: number): { from: number; to: number } {
    const p = this.plans.get(a.u.id)!, ways = this.track(a).ways, idle = (j: number): boolean => { const w = ways[j]?.[k]; return !!w && !(p.legs[j]!.D > 1) && !w.over && !(w.arrive > 0) && !(Math.hypot(w.dx, w.dz) > 0.01); };
    let first = i, last = i;
    while (first > 0 && idle(first - 1)) first--;
    while (last < p.legs.length && idle(last)) last++;
    const w = ways[first - 1]?.[k], next = ways[last]?.[k];
    let from = first > 0 ? (w!.over ? w!.over.came + w!.arrive : this.stays(p, w, first).from) : -Infinity, to = last < p.legs.length ? Math.min(next!.over?.form ?? Infinity, this.stays(p, w, last).to) : Infinity;
    for (const q of this.fights.get(part) ?? []) { if (q.to <= sec) from = Math.max(from, q.to); else to = Math.min(to, q.at); }
    for (const q of this.gates.get(part.row) ?? []) { if (q.shut <= sec) from = Math.max(from, q.shut); else to = Math.min(to, q.open); }
    for (const q of this.squares.get(part) ?? []) { if (q.to + TUCK.rests <= sec) from = Math.max(from, q.to + TUCK.rests); else to = Math.min(to, q.at - TUCK.ready); }
    return { from, to };
  }
  /* L-116: how long a battalion has waited where nobody disturbs it — no enemy within a musket's reach, no attack, nobody let through — and how soon it must be on its feet, s */
  private waits(a: ArmyUnit, part: Part, k: number, i: number, sec: number): { since: number; till: number } | null {
    const near = this.nearGrid[this.index.get(a) ?? -1], m = Math.floor(sec / 60) - this.gridFrom, reach = part.first ? VOLLEY_RANGE + 60 : WAITS_FROM, close = (j: number): boolean => (near?.[j] ?? 9999) < reach;
    if (close(m)) return null;
    let { from, to } = this.stood(a, part, k, i, sec);
    for (let j = m - 1; j > m - 14; j--) if (close(j)) { from = Math.max(from, (j + 1 + this.gridFrom) * 60); break; }
    for (let j = m + 1; j < m + 3; j++) if (close(j)) { to = Math.min(to, (j + this.gridFrom) * 60); break; }
    const been = (at: number, gone: number): void => { if (gone <= sec) from = Math.max(from, gone); else to = Math.min(to, at); };
    for (const q of this.waves.get(part) ?? []) been(q.at, q.to);
    for (const q of this.strikes.get(part) ?? []) been(q.at, q.at + q.out + CLASH + BACK_FOR + 5);
    const since = Math.min(3000, sec - from), till = Math.min(3000, to - 10 - sec);
    return since > SIT.first && till > 0 ? { since, till } : null;
  }
  /* from when to when a part stands at a record */
  private stays(p: Plan, w: Way | undefined, i: number): { from: number; to: number } {
    const r = p.recs[i]!, came = p.legs[i - 1], next = p.legs[i], f = next ? next.stages.findIndex((q) => q !== 'wait') : -1;
    return { from: (came && came.D > 1 ? came.go1 : r.m * 60) + (w?.arrive ?? 0), to: !next ? (r.m + STALE_MINUTES / 4) * 60 : next.D > 1 ? Math.min(next.go0, r.m * 60 + (next.starts[f] ?? Infinity)) : p.recs[i + 1]!.m * 60 };
  }
  /* no brook, water or wall on the way of a front `hx` wide to either side, `far` m ahead or behind */
  private open(l: { x: number; z: number; yaw: number }, far: number, hx: number): boolean {
    const s = Math.sin(l.yaw), c = Math.cos(l.yaw), brooks = this.g.brooks as { near(x: number, z: number, least?: number): number } | null, n = Math.ceil(Math.abs(far) / 12);
    for (let u = -hx; u <= hx; u += hx / 3) {
      const at = (v: number): { x: number; z: number } => ({ x: l.x + c * u + s * v, z: l.z + s * u - c * v });
      if (this.g.roads?.walled(at(0), at(far))) return false;
      for (let k = 1; k <= n; k++) { const q = at((far * k) / n); if ((brooks && brooks.near(q.x, q.z, LEAPT) < BROOK + 1) || (this.g.river && this.g.waterAt(q.x, q.z) > EDGE * 0.6)) return false; }
    }
    return true;
  }
  /* the wave a battalion is in at this second */
  private waved(part: Part, pose: UnitPose, sec: number): boolean {
    const q = this.waves.get(part)?.find((e) => sec >= e.at && sec < e.to);
    if (!q) return false;
    let t = sec - q.at, k = 0;
    while (k < q.steps.length - 1 && t >= q.steps[k]!.t) t -= q.steps[k++]!.t;
    const e = q.steps[k]!, ease = (v: number): number => { const w = Math.min(1, Math.max(0, v)); return w * w * (3 - 2 * w); }, f = e.from + (e.to - e.from) * evenly(t / e.t), s = Math.sin(pose.yaw), c = Math.cos(pose.yaw);
    pose.x += s * f; pose.z -= c * f; pose.odometer += f; pose.leave = 0;
    /* its ranks come loose as it goes, and it falls in again at the end */
    const held = pose.loose ?? 0, all = q.to - q.at, been = sec - q.at;
    pose.loose = held + (Math.max(held, 2.6) - held) * ease(been / 40) * ease((all - been) / 40);
    const apart = (j: number): number => { const w = q.steps[j]; return !w ? 0 : w.do === 'back' ? 0.62 : w.do === 'rally' ? 0 : w.do === 'fire' ? 0.2 : 0.16; };
    pose.scatter = apart(k - 1) + (apart(k) - apart(k - 1)) * ease(t / (e.do === 'rally' ? Math.min(50, e.t) : e.do === 'back' ? 40 : 15));
    if (k === q.steps.length - 1) pose.scatter *= ease((e.t - t) / 20);
    if (e.do === 'go' || e.do === 'give') { pose.gait = 'quick'; pose.free = true; pose.stride = DRILL.pace * (e.do === 'go' ? 1.05 : 0.6); }
    else if (e.do === 'back') { pose.gait = 'back'; pose.free = true; pose.volley = sec - t; }
    else if (e.do === 'fire') { pose.gait = 'fire'; pose.volley = sec - t + 4 + VOLLEY * Math.max(-1, Math.floor((t - 4) / VOLLEY)); }
    else { pose.gait = 'fire'; pose.volley = e.do === 'rally' ? sec - t - ALL_LOADED : sec - ALL_LOADED; }
    return true;
  }

  /* L-87: the passage of lines (shared/passage.ts): where one of its own side goes through a standing body all the same, the body lets it through. Which rows open,
     where and when; nobody opens in the middle of a hand-to-hand, and nobody for the enemy */
  private readonly goes = new Map<string, { times: number[]; share: number[]; half: number; deep: number }>();
  private readonly gates = new Map<number, { open: number; shut: number; gate: Opening }[]>();
  /* L-107: all the ground where a body of troops stands or passes at any hour of the day: no fallen trunk lies across it */
  private readonly trod = new Taking();
  trodden(b: Block): boolean { return !this.trod.free(b, 0, 1, 1.5); }
  /* L-135: the ground where one stands longer than it takes to go through a bush: no thicket grows among its ranks */
  private readonly camped = new Taking();
  private rows = new Taking();
  /* L-109: and who stands where, from when to when: nobody lies under their feet */
  private stands: { b: Block; from: number; to: number }[] = [];
  private passages(): void {
    interface Row extends Standing { a: ArmyUnit; part: Part; group: Part }
    this.gates.clear(); this.stands = [];
    const rows = this.rows = new Taking(), wanted = new Map<Part, { cut: Through; row: Row; g: Goer }[]>(), going = new Taking();
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!, { ways } = this.track(a);
      a.parts.forEach((part, k) => {
        if (part.kind === 'crew' || part.kind === 'team' || part.wall) return;
        p.recs.forEach((r, i) => {
          const w = ways[i - 1]?.[k], next = p.legs[i], from = (p.legs[i - 1] && p.legs[i - 1]!.D > 1 ? w?.over?.came ?? p.legs[i - 1]!.go1 : r.m * 60) + (w?.arrive ?? 0), f = next ? next.stages.findIndex((q) => q !== 'wait') : -1;
          const to = !next ? Infinity : next.D > 1 ? Math.min(next.go0, r.m * 60 + (next.starts[f] ?? Infinity)) : p.recs[i + 1]!.m * 60, q = laid[i]![k]!;
          if (to - from < 30) return;
          const lines = { ...part.spec, crewPerGun: 8 }, bat = part.bat, state = r.state, form = part.kind === 'skirm' ? 'column' : this.halted(part, state), home = bat ? homeOf(bat, this.halted(bat, state)) : { left: 0, back: 0 };
          if (form === 'open') return;
          const c = Math.cos(q.yaw), s = Math.sin(q.yaw), x = q.x - c * home.left - s * home.back, z = q.z - s * home.left + c * home.back, box = part.kind === 'gun' ? this.ground(a, k, state) : extentOf(form, part.men, lines);
          /* a horse is longer than its place in the rank */
          if (part.kind === 'horse') { box[2] -= 1.3; box[3] += 1.3; }
          const row: Row = { a, part, group: bat ?? part, dense: form === 'column', x, z, yaw: q.yaw, box, behind: behind(form, part.men, lines), horse: part.kind === 'horse', from, to };
          const own = blockOf(row, box); rows.add(own, from, to, row); this.trod.add(own, 0, 1); if (to - from > STOOD) this.camped.add(own, 0, 1);
          /* of a battery the ground of each gun with its men, its limber and its team, not what lies between them */
          const wild = this.woodAt(part, x, z, q.yaw, form);
          if (wild && wild[0] + wild[1] > 0.004) for (const e of this.tornGround(part, form, box, wild)) this.stands.push({ b: blockOf(row, e), from, to });
          else if (part.kind !== 'gun') this.stands.push({ b: own, from, to });
          else for (let g = 0; g < part.men; g++) { const gx = (g - (part.spec.files - 1) / 2) * part.spec.fileSpacing; this.stands.push({ b: blockOf(row, [gx - 1.9, gx + 1.9, box[2], box[3]]), from, to }); }
        });
      });
    }
    this.threading(rows);
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, { ways } = this.track(a);
      p.legs.forEach((leg, i) => {
        if (!(leg.D > 1)) return;
        a.parts.forEach((part, k) => {
          if (part.kind !== 'foot' && part.kind !== 'gun' && part.kind !== 'horse' || part.wall) return;
          const w = ways[i]![k]!, gun = part.kind === 'gun', horse = part.kind === 'horse', company = a.parts[k + 1]?.bat === part ? a.parts[k + 1]! : null, lines = { ...part.spec, crewPerGun: 8 };
          const gs: Goer[] = [];
          /* the column formed for the road stands behind the point its head starts from, and behind the one it comes to until it has fallen in */
          const next = p.recs[i + 1]!.m * 60, tail = (path: Goer['path'], long: number, v: number, since: number): Goer['path'] => { const q = path[0]!, r = path.find((e) => Math.hypot(e.x - q.x, e.z - q.z) > 1) ?? q, L = Math.hypot(r.x - q.x, r.z - q.z) || 1; return [{ x: q.x - ((r.x - q.x) / L) * long, z: q.z - ((r.z - q.z) / L) * long, t: q.t - long / v, from: since }, { ...q, from: since }, ...path.slice(1)]; };
          if (w.over) {
            const l = this.ways.lines[w.over.way]!, o = w.over, n = Math.max(2, Math.ceil(l.length / 10));
            const long = lengthOnWay(part.spec, 'march', depthOf('march', part.men, lines)) + (company ? depthOf('march', company.men, { ...company.spec, crewPerGun: 8 }) + 2 : 0);
            const path = Array.from({ length: n + 1 }, (_, j) => { const s = (l.length * j) / n, q = l.at(s); return { x: q.x, z: q.z, t: o.off + (s - (o.at ?? 0)) / o.v }; });
            gs.push({ path: tail(path, long, o.v, Math.min(o.off, o.form + w.depart * 0.4)), half: gun ? 1.9 : 3.6, lag: long / o.v, long, stays: o.came + w.arrive * 0.7 });
          } else {
            const go = this.goes.get(`${this.index.get(a)}:${i}:${k}`);
            if (!go) return;
            const v = Math.max(0.5, w.L / Math.max(1, leg.going)), path = go.share.map((h, j) => { const r = w.bend ? onBend(w.bend, h) : null, off = r ? r.v / w.L : 0; return { x: w.x + h * w.dx - off * w.dz, z: w.z + h * w.dz + off * w.dx, t: go.times[j]! }; });
            /* an attack goes by the road in column of route, long and narrow, and changes to the column of attack on the way */
            const change = leg.attack && (part.kind === 'foot' || part.kind === 'horse' && !part.loose) ? leg.stages.findIndex((q) => q === 'approach' || q === 'run') : 0, tc = w.narrow ?? (change > 0 ? p.recs[i]!.m * 60 + leg.starts[change]! : -Infinity), thin = path.filter((q) => q.t < tc + 25), thick = path.filter((q) => q.t > tc + 15);
            if (thin.length > 1) { const long = depthOf(horse ? 'column' : 'march', part.men, lines) + (company ? 2 + depthOf('march', company.men, { ...company.spec, crewPerGun: 8 }) : 0); gs.push({ path: tail(thin, long, v, leg.move0 + w.depart * 0.4), half: horse ? 6.4 : 3.6, lag: long / v, long, stays: tc + 45 }); }
            const whole = thin.length < 2;
            if (thick.length > 1) gs.push({ path: whole ? tail(thick, go.deep, v, leg.move0 + w.depart * 0.4) : thick, half: gun ? 1.9 : go.half + 0.3, lag: go.deep / v, long: go.deep, stays: Math.min(next, leg.go1) + w.arrive * 0.7, ...(gun ? { guns: part.men, every: part.spacing ?? 18 } : {}) });
          }
          for (const g of gs) {
            const met = new Set<Row>();
            for (let j = 1; j < g.path.length; j++) {
              const A = g.path[j - 1]!, B = g.path[j]!, b = groundBlock((A.x + B.x) / 2, (A.z + B.z) / 2, Math.atan2(B.x - A.x, A.z - B.z), g.guns ? part.front / 2 : g.half, Math.hypot(B.x - A.x, B.z - A.z) / 2 + 1);
              this.trod.add(b, 0, 1); going.add(b, A.t, B.t + g.lag, g);
              for (const t of rows.near(b, A.t, B.t + g.lag)) if (touch(b, t)) met.add((t as Block & { own: Row }).own);
            }
            for (const row of met) {
              if (row.a.u.side !== a.u.side || row.group === part || row.part.kind === 'gun') continue;
              const cut = wayCut(g, row);
              if (cut && cut.to > row.from && cut.from < row.to) (wanted.get(row.part) ?? wanted.set(row.part, []).get(row.part)!).push({ cut, row, g });
            }
          }
        });
      });
    }
    /* how much of a body's ground is under those who go by, with a way open or without, in square metres by seconds */
    const crush = (row: Row, gate: Omit<Gate, 't' | 'closing'> | null, cut: Through): number => {
      const [x0, x1, z0, z1] = row.box, c = Math.cos(row.yaw), s = Math.sin(row.yaw), big = blockOf(row, [x0 - 30, x1 + 30, z0 - 30, z1 + 30]), its = going.near(big, cut.from, cut.to) as (Block & { from: number; to: number; own: Goer })[], form: Formation = row.dense ? 'column' : 'line', lines = { ...row.part.spec, crewPerGun: 8 };
      let n = 0;
      for (let x = x0 + 0.5; x < x1; x += 1.8) for (let z = z0 + 0.5; z < z1; z += 1.8) {
        const q = gate && gateOf({ ...gate, t: 999, closing: false }, form, row.part.men, lines, x, z, 0.5, row.horse), u = x + (q?.x ?? 0), v = z + (q?.z ?? 0), X = row.x + c * u - s * v, Z = row.z + s * u + c * v;
        for (const b of its) { const dx = X - b.x, dz = Z - b.z; if (Math.abs(dx * b.c + dz * b.s) < b.hx && Math.abs(-dx * b.s + dz * b.c) < b.hz) n += Math.min(b.to, cut.to) - Math.max(b.from, cut.from); }
      }
      return n;
    };
    for (const [part, list] of wanted) {
      const out: { open: number; shut: number; gate: Opening }[] = [], strikes = this.strikes.get(part) ?? [];
      /* it opens in time, and is closed again before it has anything else to do */
      const plan = (cut: Through, row: Row, by: readonly Goer[]): { open: number; shut: number; gate: Opening } | null => {
        /* L-132: nor do they step out of one column's way into another's: of the ways to open, the one that leaves fewest under anybody's feet, and none that helps nobody */
        const clear = (b: Block): boolean => rows.free(b, Math.max(row.from, cut.from - 40), Math.min(row.to, cut.to + 40), 0.2, row), apart = (b: Block): boolean => clear(b) && !going.near(b, cut.from, cut.to).some((t) => touch(b, t) && !by.includes((t as Block & { own: Goer }).own));
        const strict = openFor(cut, row, apart), loose = openFor(cut, row, clear), ways = [strict, ...(strict && loose && strict.gate.split === loose.gate.split && strict.gate.mode === loose.gate.mode ? [] : [loose])].flatMap((q) => (q ? [{ ...q, n: crush(row, q.gate, cut) }] : [])).sort((p, q) => p.n - q.n), way = ways[0] && ways[0].n < crush(row, null, cut) * 0.7 ? ways[0] : null;
        if (!way) return null;
        const need = GATE.late + way.far / (row.horse ? GATE.horse : GATE.foot) + 1, open = Math.max(row.from, cut.from - need), shut = Math.min(row.to, Math.max(cut.to, open + need) + need);
        return shut - open < need * 1.6 || strikes.some((e) => e.at - 20 < shut && e.at + e.out + CLASH + BACK_FOR + 20 > open) ? null : { open, shut, gate: way.gate };
      };
      let held: { cut: Through; row: Row; by: Goer[] } | null = null;
      for (const { cut, row, g } of list.sort((x, y) => x.cut.from - y.cut.from)) {
        const q = plan(cut, row, [g]), last = out.at(-1);
        if (q && (!last || q.open >= last.shut)) { out.push(q); held = { cut, row, by: [g] }; continue; }
        /* two at one time: one way for both */
        const two: Through | null = last && held && held.row === row && cut.from < last.shut ? both(held.cut, cut) : null, r = two && plan(two, row, [...held!.by, g]);
        if (r && (out.length < 2 || r.open >= out.at(-2)!.shut)) { out[out.length - 1] = r; held = { cut: two!, row, by: [...held!.by, g] }; }
      }
      if (out.length) this.gates.set(part.row, out);
    }
  }
  /* L-132: horse that goes to the attack through its own infantry goes between the battalions squadron by squadron, in column, and forms line when it has them behind it
     (Roth, p. 79 n. 54, has the regiments of the 4th corps in columns «behind the crest»; where on its way a squadron formed line no source says: ours). A line fifty
     metres wide finds no gap, and no battalion can make one for it. */
  private threading(rows: Taking): void {
    for (const a of this.units) this.plans.get(a.u.id)!.legs.forEach((leg, i) => {
      if (!leg.attack || !(leg.D > 1)) return;
      a.parts.forEach((part, k) => {
        const w = this.track(a).ways[i]![k]!, go = part.kind === 'horse' && !part.loose && !w.over ? this.goes.get(`${this.index.get(a)}:${i}:${k}`) : undefined;
        if (!go) return;
        const v = Math.max(1, w.L / Math.max(1, leg.going)), depart = Math.max(w.depart, w.from.form === 'column' ? 0 : Math.min(60, leg.firstLen * 0.7)), first = leg.move0 + depart, last = leg.go1 - SPREAD - 15;
        const at = go.share.map((h) => { const q = w.bend ? onBend(w.bend, h) : null, off = q ? q.v / w.L : 0; return { x: w.x + h * w.dx - off * w.dz, z: w.z + h * w.dz + off * w.dx }; });
        let until = -Infinity;
        for (let j = 1; j < at.length; j++) {
          const p = at[j - 1]!, q = at[j]!, t = go.times[j]! + go.deep / v;
          if (t > last) break;
          const b = groundBlock((p.x + q.x) / 2, (p.z + q.z) / 2, Math.atan2(q.x - p.x, p.z - q.z), go.half, Math.hypot(q.x - p.x, q.z - p.z) / 2 + 1);
          if (rows.near(b, go.times[j - 1]!, t).some((e) => { const own = (e as Block & { own: { a: ArmyUnit; group: Part; part: Part } }).own; return own.a.u.side === a.u.side && own.group !== part && own.part.kind !== 'gun' && touch(b, e); })) until = t;
        }
        const line = leg.stages.findIndex((q) => q === 'approach' || q === 'run'), formed = line > 0 ? this.plans.get(a.u.id)!.recs[i]!.m * 60 + leg.starts[line]! : leg.move0;
        if (until < first || until < formed) return;
        w.narrow = until; w.depart = depart;
      });
    });
  }
  /* the way open through a standing body at this second */
  private opened(part: Part, pose: UnitPose, sec: number): boolean {
    const q = this.gates.get(part.row)?.find((e) => sec > e.open && sec < e.shut);
    if (!q || pose.formTo || pose.on || pose.cycle || pose.form === 'march') return false;
    const t = sec - q.open, left = q.shut - sec;
    pose.gate = { ...q.gate, t: Math.min(t, left), closing: left < t };
    /* nobody fires with his own before him */
    pose.gait = part.kind === 'horse' ? 'halt' : 'order';
    return true;
  }

  /* the ground of a unit's columns on the road, and from when to when */
  private roadOf(a: ArmyUnit): { b: Block; from: number; to: number; own: ArmyUnit }[] {
    const out: { b: Block; from: number; to: number; own: ArmyUnit }[] = [];
    for (const row of this.track(a).ways) a.parts.forEach((part, k) => {
      const o = row[k]!.over; if (!o || (part.kind !== 'foot' && part.kind !== 'gun')) return;
      const l = this.ways.lines[o.way]!, w = part.wall, long = w ? part.front : lengthOnWay(part.spec, 'march', depthOf('march', part.men, { ...part.spec, crewPerGun: 8 }));
      /* (those from the wall: from the tower's door on, their first man ahead of the middle of them) */
      const s0 = w ? w.down!.line.length : 0, ahead = w ? w.s + long / 2 : o.at ?? 0;
      out.push(...bedOf(l, s0, ahead, long, !!w).map((q) => ({ b: q.b, from: o.off + q.from / o.v, to: Math.min(o.came, o.off + q.to / o.v), own: a })));
    });
    return out;
  }

  /* L-76: how everybody goes from place to place: in the order they set off, straight where the ground is free at that minute, else round
     those who stand there and those already under way (a battery with its teams, a battalion with its company) */
  private wayRound(): void {
    const legs = this.units.flatMap((a) => { this.bends.set(a, this.plans.get(a.u.id)!.legs.map(() => a.parts.map(() => null))); return this.plans.get(a.u.id)!.legs.map((leg, i) => ({ a, leg, i })); })
      .filter(({ leg }) => leg.D > 1 && !leg.over).sort((p, q) => p.leg.go0 - q.leg.go0 || this.index.get(p.a)! - this.index.get(q.a)!);
    const moving = new Taking(), river = this.g.river;
    for (const { a, leg, i } of legs) {
      const p = this.plans.get(a.u.id)!, from = this.laid.get(a)![i]!, to = this.laid.get(a)![i + 1]!, n = Math.min(90, Math.max(6, Math.ceil((leg.go1 - leg.go0) / 15))), dt = (leg.go1 - leg.go0) / n;
      const times = Array.from({ length: n - 1 }, (_, j) => leg.go0 + (j + 1) * dt);
      const at = times.map((sec) => { const u = unitsAt({ ...this.b, units: [a.u] }, sec / 60)[0]; return { f: u && u.legLength > 0 ? u.walked / u.legLength : 0, gone: goneOf(leg, sec - p.recs[i]!.m * 60) }; });
      a.parts.forEach((part, k) => {
        if (part.kind === 'crew' || part.kind === 'team' || part.kind === 'skirm' || part.wall) return;
        const A = from[k]!, B = to[k]!, dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz);
        if (L < 1) return;
        const head = Math.atan2(dx, -dz), box = this.goingGround(a, k, leg), own: number[] = [k];
        for (let j = k + 1; j < a.parts.length && (part.kind === 'gun' ? a.parts[j]!.kind === 'crew' || a.parts[j]!.kind === 'team' : a.parts[j]!.bat === part); j++) own.push(j);
        const c = Math.min(1, Math.max(0, L / leg.D - 1) * 2), share = at.map((q) => q.f + (q.gone - q.f) * c);
        const block = (j: number, v: number, turn: number): Block => blockOf({ x: A.x + share[j]! * dx - (dz / L) * v, z: A.z + share[j]! * dz + (dx / L) * v, yaw: head + turnOf(part, turn) }, box);
        const wet = (b: Block): boolean => !!river && this.g.waterAt(b.x, b.z) > EDGE * 0.6;
        /* who is near the way at each of its minutes: looked up once */
        const wide = Math.min(MOST_ASIDE, L * 0.4) + 1, near: { still: Block[]; go: Block[] }[] = [], at0 = (j: number): { still: Block[]; go: Block[] } => near[j] ??= ((): { still: Block[]; go: Block[] } => {
          const m = block(j, 0, 0), w = groundBlock(m.x, m.z, head, m.r + wide, m.r + 1), t = times[j]!, only = (l: Block[]): Block[] => l.filter((b) => touch(w, b));
          return { still: only(this.standing.near(w, t - dt / 2, t + dt / 2)), go: only(moving.near(w, t - dt / 2, t + dt / 2)) };
        })();
        const meets = (j: number, v: number, turn: number): number => {
          const b = block(j, v, turn), t = times[j]!, on = (o: Block): boolean => touch(b, o, 1);
          if (!v && !near[j]) return (this.standing.free(b, t - dt / 2, t + dt / 2, 1) ? 0 : 2) + (moving.free(b, t - dt / 2, t + dt / 2, 1) ? 0 : 1) + (wet(b) ? 3 : 0);
          const o = at0(j);
          return (o.still.some(on) ? 2 : 0) + (o.go.some(on) ? 1 : 0) + (wet(b) ? 3 : 0);
        };
        /* a battalion in its column of route and a battery, its guns one behind another, wind their way between the others; a column of attack
           and a squadron go round as one body */
        let plain = 0;
        for (let j = 0; j < n - 1; j++) plain += meets(j, 0, 0);
        if (plain && part.kind !== 'horse' && !leg.attack && this.inFile(a, i, leg, own, A, B, moving, plain / (n - 1))) return;
        const after = p.legs[i + 1], next = after ? (after.D > 1 ? after.move0 : p.recs[i + 2]!.m * 60) : Infinity;
        /* with no time to halt between two legs it goes straight on */
        let bend = plain && next - leg.go1 >= 40 ? goRound(L, share, meets).way : null;
        /* nor where the way round would have to be run faster than a man runs and a horse gallops */
        if (bend) { let v = 0; for (let j = 1; j < n - 1; j++) { const q = onBend(bend, share[j]!), o = onBend(bend, share[j - 1]!); v = Math.max(v, (q.gone - o.gone + (part.kind === 'foot' ? Math.abs(q.turn - o.turn) * box[1] * 1.5 : 0)) / dt); } if (v > (part.kind === 'horse' ? 11 : 3.1)) bend = null; }
        if (bend && part.kind === 'foot') { const line = new WayLine(turnsOf(bend, A.x, A.z, dx, dz), true), by = line.length / bend.len; bend = { ...bend, s: bend.s.map((q) => q * by), len: line.length, way: this.ways.add(line) }; }
        for (const j of own) this.bends.get(a)![i]![j] = bend;
        this.goes.set(`${this.index.get(a)}:${i}:${k}`, { times: [leg.go0, ...times, leg.go1], share: [0, ...share, 1], half: Math.max(-box[0], box[1]), deep: box[3] });
        for (let j = 0; j < n - 1; j++) { const r = bend ? onBend(bend, share[j]!) : null; moving.add(block(j, r?.v ?? 0, r?.turn ?? 0), times[j]! - dt / 2, times[j]! + dt / 2); }
      });
    }
  }

  /* a column that winds its way from A to B between those who stand and those who go (L-69's column on a road, on a way of its own); false where
     it would meet no fewer of them so, or has no time to form */
  private inFile(a: ArmyUnit, i: number, leg: Leg, own: number[], A: { x: number; z: number }, B: { x: number; z: number }, moving: Taking, whole: number): boolean {
    const part = a.parts[own[0]!]!, gun = part.kind === 'gun', dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz), off = leg.go0 + (gun ? 70 : DRILL.form), v = L / Math.max(1, leg.go1 - off);
    const company = a.parts[own[1] ?? -1], lines = { ...part.spec, crewPerGun: 8 }, long = lengthOnWay(part.spec, 'march', depthOf('march', part.men, lines)) + (company?.bat ? depthOf('march', company.men, { ...company.spec, crewPerGun: 8 }) + 2 : 0);
    const after = this.plans.get(a.u.id)!.legs[i + 1], next = after ? (after.D > 1 ? after.move0 : this.plans.get(a.u.id)!.recs[i + 2]!.m * 60) : Infinity;
    if (L < 60 || leg.go1 - off < 60 || next - leg.go1 < (gun ? 100 : DRILL.form) || v > (gun ? DRILL.trot : 1.9)) return false;
    const n = Math.min(60, Math.ceil(L / 14)), share = Array.from({ length: n }, (_, j) => (j + 0.5) / n), head = Math.atan2(dx, -dz), lag = long / v;
    const at = (j: number, w: number, turn: number): Block => groundBlock(A.x + share[j]! * dx - (dz / L) * w, A.z + share[j]! * dz + (dx / L) * w, head + turn, gun ? 2 : 3, L / n / 2 + 1);
    const go = goRound(L, share, (j, w, turn) => {
      const b = at(j, w, turn), t = off + (share[j]! * L) / v, river = this.g.river;
      return (this.standing.free(b, t, Math.min(leg.go1, t + lag), 0) ? 0 : 2) + (moving.free(b, t, t + lag, 0) ? 0 : 1) + (river && this.g.waterAt(b.x, b.z) > EDGE * 0.6 ? 3 : 0);
    }, 'file');
    if (go.left / n >= whole) return false;
    const line = new WayLine(turnsOf(go.way, A.x, A.z, dx, dz), true), way = this.ways.add(line), rows = this.files.get(a) ?? [], row = (rows[i] ??= []);
    this.files.set(a, rows);
    const o: Over = { way, form: leg.go0, off, v: line.length / (leg.go1 - off), came: leg.go1 };
    for (const j of own) row[j] = o;
    share.forEach((g, j) => { const r = go.way ? onBend(go.way, g) : null, t = off + (g * L) / v; moving.add(at(j, r?.v ?? 0, r?.turn ?? 0), t, t + lag); });
    return true;
  }

  /* the ground a part covers on the march, in its own frame, its front on the way it goes */
  private goingGround(a: ArmyUnit, k: number, leg: Leg): [number, number, number, number] {
    const part = a.parts[k]!, lines = { ...part.spec, crewPerGun: 8 };
    if (part.kind === 'gun') { const w = extentOf('line', part.men, lines); return [w[0] - 1.6, w[1] + 1.6, -3, 15]; }
    const form = this.marching(part, leg.attack ? 'approach' : 'route', leg.attack), box = extentOf(form, part.men, lines), company = a.parts[k + 1];
    if (company?.bat === part) box[3] += 2 + depthOf(form, company.men, { ...company.spec, crewPerGun: 8 });
    return box;
  }

  /* the ground a part stands on in a state, in its own frame: a battalion with its company of skirmishers beside or behind it, a battery with its teams */
  private ground(a: ArmyUnit, k: number, state: State): [number, number, number, number] {
    const part = a.parts[k]!, form = this.halted(part, state), box = extentOf(form, part.men, { ...part.spec, crewPerGun: 8 });
    const join = (q: readonly number[]): void => { box[0] = Math.min(box[0], q[0]!); box[1] = Math.max(box[1], q[1]!); box[2] = Math.min(box[2], q[2]!); box[3] = Math.max(box[3], q[3]!); };
    for (let j = k + 1; j < a.parts.length; j++) {
      const with_ = a.parts[j]!, lines = { ...with_.spec, crewPerGun: 8 };
      if (part.kind === 'gun' && (with_.kind === 'crew' || with_.kind === 'team')) join(extentOf(with_.kind, with_.men, lines));
      else if (with_.bat === part) { const e = extentOf('column', with_.men, lines), h = homeOf(part, form); join([e[0] - h.left, e[1] - h.left, e[2] + h.back, e[3] + h.back]); } else break;
    }
    return box;
  }

  /* ───────── each part's own way ───────── */
  /* A battalion goes straight from its place in the old front to its place in the new one, and its step is counted along its own
     way: the ground does not slip under it. A front turned by more than a quarter keeps every battalion on its side of the field
     (the right becomes the left), as every gun of a battery that turns about stays where it stands. */
  private track(a: ArmyUnit): Track {
    const old = this.tracks.get(a);
    if (old) return old;
    const p = this.plans.get(a.u.id)!, places = this.laid.get(a)!, over = (from: number, to: number): boolean => Math.abs(wrap(to - from)) > Math.PI / 2 + 1e-6;
    const stand = (i: number, k: number, flip: boolean): Stand => ({ form: this.halted(a.parts[k]!, p.recs[i]!.state), yaw: places[i]![k]!.yaw, flip });
    const now = a.parts.map((_, k) => stand(0, k, false)), walked = a.parts.map(() => 0);
    const start = a.parts.map((_, k) => ({ x: places[0]![k]!.x, z: places[0]![k]!.z, at: now[k]!, lay: p.facing[0]! }));
    const ways = p.legs.map((leg, i) => {
      /* the time there is after this leg before the unit has anything else to do */
      const after = p.legs[i + 1], next = after ? (after.D > 1 ? after.move0 : p.recs[i + 2]!.m * 60) : Infinity;
      const still = !(leg.D > 1), came = still ? p.recs[i + 1]!.m * 60 : leg.go1, room = next - came;
      let gun: Way | null = null;
      const bridge = leg.over ? this.crossed().get(a)![i]! : null;
      return a.parts.map((part, k): Way => {
        const A = places[i]![k]!, B = places[i + 1]![k]!, dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz);
        const head = L > 1 ? Math.atan2(dx, -dz) : still ? A.yaw : leg.travel, from = now[k]!;
        const onFoot = part.kind === 'foot' || part.kind === 'skirm' || part.kind === 'crew';
        /* a gun goes limbered, trail first: the team leads, then the limber, then the gun (its yaw turned about) */
        const yaw = still ? from.yaw : head + (part.kind === 'gun' || part.kind === 'team' ? Math.PI : 0);
        const turn = (x: number, y: number): number => {
          const d = Math.abs(wrap(y - x)), q = Math.min(d, Math.PI - d);
          return d < 0.02 ? 0 : Math.min(100, Math.max(TURN, part.front * Math.sin(q / 2) / 2.2));
        };
        const go = { yaw, flip: onFoot ? false : from.flip !== over(from.yaw, yaw) };
        if (part.kind === 'crew' && gun) go.flip = still ? gun.go.flip : !gun.go.flip;
        const goes: Stand = { form: still ? from.form : this.marching(part, leg.stages.filter((q) => MOVING.has(q)).at(-1) ?? 'route', leg.attack), ...go };
        const to = stand(i + 1, k, onFoot ? false : go.flip !== over(yaw, B.yaw));
        if (part.kind === 'crew' && gun) to.flip = gun.to.flip;
        const same = still && L < 0.3 && to.form === from.form && Math.abs(wrap(to.yaw - from.yaw)) < 0.02;
        const arrive = same || room < 40 ? 0 : Math.min(room, still ? Math.max(DRILL.form, 60 + (L + part.front) / 1.2) : onFoot ? DRILL.form : turn(yaw, B.yaw));
        /* L-93: squadrons that go off in another formation than they stood in change it on the first yards, not at once */
        const reform = part.kind === 'horse' && !still && this.marching(part, leg.stages.find((q) => MOVING.has(q)) ?? 'route', leg.attack) !== from.form ? 60 : 0;
        const depart = still ? 0 : leg.forms ? (onFoot ? DRILL.form : Math.min(DRILL.form, Math.max(turn(from.yaw, yaw), reform))) : Math.min(leg.firstLen * (reform ? 0.7 : 0.5), onFoot ? 90 : Math.max(turn(from.yaw, yaw), reform));
        const o = bridge?.[k] ?? this.files.get(a)?.[i]?.[k], bend = o || still ? null : this.bends.get(a)?.[i]?.[k] ?? null;
        const way: Way = o
          ? { x: A.x, z: A.z, dx, dz, L: this.ways.lines[o.way]!.length, head, from, go, to, depart: o.off - o.form, arrive: Math.max(1, Math.min(next - o.came, onFoot ? DRILL.form : 100)), walked: walked[k]!, still, over: o }
          : { x: A.x, z: A.z, dx, dz, L, head, from, go, to: arrive > 0 || still ? to : goes, depart, arrive, walked: walked[k]!, still, ...(bend ? { bend } : {}) };
        now[k] = way.to;
        if (!still) walked[k]! += way.bend?.len ?? way.L;
        if (part.kind === 'gun') gun = way;
        return way;
      });
    });
    const t: Track = { start, lay: p.facing, ways };
    this.tracks.set(a, t);
    return t;
  }

  /* L-119: the columns of all the units that cross the river, in the order they set off: a bridge is free for the next battalion as the last man of the one
     before it has left the foot of its ramp */
  private overs: Map<ArmyUnit, Over[][]> | null = null;
  private readonly queue = new Map<unknown, number>();
  private crossed(): Map<ArmyUnit, Over[][]> {
    if (this.overs) return this.overs;
    this.overs = new Map(); this.queue.clear(); this.beds = new Taking();
    const all = this.units.flatMap((a) => { const p = this.plans.get(a.u.id)!; return p.legs.flatMap((leg, i) => (leg.over ? [{ a, leg, i, r: p.recs[i]!, to: p.recs[i + 1]! }] : [])); }).sort((p, q) => p.r.m - q.r.m || this.index.get(p.a)! - this.index.get(q.a)!);
    for (const q of all) { const at = this.laid.get(q.a)!, row = this.overs.get(q.a) ?? []; row[q.i] = this.crossing(q.a, q.leg, q.r, q.to, at[q.i]!, at[q.i + 1]!); this.overs.set(q.a, row); }
    return this.overs;
  }

  /** how long a battalion (a battery) with its skirmishers is on the road, m */
  private columnOf(a: ArmyUnit, k: number): number {
    const part = a.parts[k]!, next = a.parts[k + 1];
    return lengthOnWay(part.spec, 'march', depthOf('march', part.men, { ...part.spec, crewPerGun: 8 })) + (next?.kind === 'skirm' ? depthOf('march', next.men, { ...next.spec, crewPerGun: 8 }) + 2 : 0);
  }
  /* L-123: the water about the columns that go through a ford (shared/wade.ts) */
  private readonly wades: Wade[] = [];
  private wading(): void {
    for (const deck of this.g.roads?.decks ?? []) {
      if (!deck.ford || !this.g.river) continue;
      const all: Wader[] = [], seen = new Set<Over>();
      for (const a of this.units) if (this.plans.get(a.u.id)!.legs.some((l) => l.over?.bridge?.deck === deck)) for (const ways of this.track(a).ways) ways.forEach(({ over: o }, k) => {
        const p = o && !seen.has(o) ? this.ways.lines[o.way]!.p.filter((q) => q.y > -9000) : [];
        if (!o || p.length < 4 || a.parts[k]!.kind === 'skirm' || Math.min(Math.hypot(p[0]!.x - deck.fa.x, p[0]!.z - deck.fa.z), Math.hypot(p[0]!.x - deck.fb.x, p[0]!.z - deck.fb.z)) > 1) return;
        seen.add(o); all.push({ from: o.off + (p[0]!.s - (o.at ?? 0)) / o.v, v: o.v, long: this.columnOf(a, k), ahead: Math.hypot(p[0]!.x - deck.fa.x, p[0]!.z - deck.fa.z) < 1 });
      });
      if (!all.length) continue;
      const w = new Wade(this.g, deck, all, this.crowd.uniforms);
      this.wades.push(w); this.crowd.own(w);
    }
  }

  /* the ground of all who go over the bridges and through the gates, by the time they are on it (L-119) */
  private beds = new Taking();
  /* L-69: the ways of a unit's parts over a bridge. They go one after another, as one column: the nearest battalion first, each with its
     skirmishers behind it, the battery last (its guns stand over the river until the foot are across); each gets to the bridge as the
     one before it leaves the ramp's foot behind. All go at one pace: the route step, or as fast as it must be for the last of them to
     come by the next record. */
  private crossing(a: ArmyUnit, leg: Leg, r0: Rec, r1: Rec, from: { x: number; z: number }[], to: { x: number; z: number }[]): Over[] {
    const net = this.g.roads!, bridge = leg.over!.bridge, near0 = bridge?.first ?? r1, far = (k: number): number => (a.parts[k]!.wall ? -a.parts[k]!.wall!.first : Math.hypot(from[k]!.x - near0.x, from[k]!.z - near0.z));
    const down = (k: number): WayDown | null => a.parts[k]!.wall?.down ?? null;
    const guns = (k: number): boolean => a.parts[k]!.kind !== 'foot' && a.parts[k]!.kind !== 'skirm';
    /* the order of the march: the first line, the guns, the second line; in each the nearest to the bridge first (ours) */
    /* and those on the wall last of all, the right-hand battalion first: the others come after it by the same tower */
    const rank = (k: number): number => (a.parts[k]!.wall ? 3 : guns(k) ? 1 : a.parts[k]!.first ? 0 : 2);
    const heads = a.parts.map((_, k) => k).filter((k) => a.parts[k]!.kind === 'foot' || a.parts[k]!.kind === 'gun' || a.parts[k]!.kind === 'horse').sort((i, k) => rank(i) - rank(k) || far(i) - far(k));
    const t0 = r0.m * 60, ready = t0 + DRILL.form, out: Over[] = [];
    /* L-119: each battalion's way, by every bridge that stands then or, where no river is between, by the gates; `marks` — the places on it only one column can pass at a time, and how far its
       head has gone when it has them behind it; `long` — how far it goes in all */
    interface Road { d: Deck | null; line: WayLine; at: number; foot: number; long: number; marks: { key: unknown; at: number }[] }
    const columns = heads.map((k) => { const part = a.parts[k]!; return part.wall ? part.front : this.columnOf(a, k); });
    /* L-123: through the water only those go whose way the records take there (core/battle.ts legWays()) */
    const ford = bridge?.deck.ford ? bridge.deck : null, stands = ford ? [ford] : net.decks.filter((d) => !d.ford && (d.until === undefined || (r0.m < d.until && r1.m > d.from!))), ways = heads.map((k, j) => {
      const part = a.parts[k]!, gun = part.kind === 'gun', begin = down(k)?.out ?? from[k]!, wall = down(k) ? down(k)!.line.length - part.wall!.s - part.front / 2 : 0;
      /* (a battalion that stands with its unit's others over the river from them goes over a bridge all the same) */
      const dry = bridge ? null : net.through(begin, to[k]!);
      return (dry ? [null] : stands).map((d): Road => {
        let line: WayLine, foot = 0;
        if (d) {
          /* a battery that stands by the bridge forms its file on the road itself, behind the foot of the ramp: its place there is where the way begins */
          const near = bridge ? net.nearEnd(d, bridge.deck, bridge.first) : Math.hypot(d.a.x - begin.x, d.a.z - begin.z) < Math.hypot(d.b.x - begin.x, d.b.z - begin.z) ? d.a : d.b, s = Math.hypot(d.a.x - near.x, d.a.z - near.z) < 0.1 ? -1 : 1, foot0 = s < 0 ? d.fa : d.fb, by = gun && Math.hypot(from[k]!.x - foot0.x, from[k]!.z - foot0.z) < 120;
          ({ line, foot } = net.over(by ? { x: foot0.x + d.ux * s * 24, z: foot0.z + d.uz * s * 24 } : begin, d, near, to[k]!, this.g));
        } else line = dry!;
        const marks = [...(d ? [{ key: d as unknown, at: foot }] : []), ...net.gatesOn(line).map((q) => ({ key: q.gate as unknown, at: q.at }))];
        /* among the houses there is no room to form behind the place where the way begins: the column forms on the way itself, its last man there */
        const at = down(k) || !net.inTown(begin) ? 0 : Math.max(0, Math.min(columns[j]!, line.length / 2, ...marks.map((q) => q.at - 20))), more = wall - at;
        return { d, line, at, foot: foot + more, long: line.length + more, marks: marks.map((q) => ({ key: q.key, at: q.at + more })) };
      });
    });
    /* (horsemen who go by themselves go at their walk) */
    let v = ford ? WADE : heads.every((k) => a.parts[k]!.kind === 'horse') ? DRILL.walk : ROUTE_SPEED, plan: { k: number; way: Road; off: number; came: number; gun: boolean; free: [unknown, number][] }[] = [];
    for (let tries = 0; tries < 5; tries++) {
      const busy = new Map(this.queue), stairs = new Map<object, number>(), beds = new Taking();
      plan = heads.map((k, j) => {
        const part = a.parts[k]!, long = columns[j]! + BATTALION_INTERVAL / 2, t = down(k)?.tower;
        /* he comes soonest there; a bridge that will be taken up before his last man is over is no way */
        const all = ways[j]!.map((way) => { const off = Math.max(ready, (t && stairs.get(t)) ?? -Infinity, ...way.marks.map((q) => (busy.get(q.key) ?? -Infinity) - q.at / v)); return { way, off, came: off + way.long / v }; });
        const best = all.filter(({ way: { d, foot }, off }) => d?.until === undefined || (off + foot / v >= d.from! * 60 && off + (foot + long + d.len + 60) / v <= d.until * 60)).sort((p, q) => p.came - q.came)[0] ?? all[0]!;
        /* L-119: whose way another column crosses or joins lets it by: he sets off as much later (as long as his bridge stands) */
        const bed = bedOf(best.way.line, 0, best.way.at, columns[j]!, false, 2), until = best.way.d?.until, latest = until === undefined ? Infinity : until * 60 - (best.way.foot + long + best.way.d!.len + 60) / v;
        for (let wait = 0; wait <= 600 && !part.wall && best.off + wait <= latest; wait += 15) {
          const off = best.off + wait;
          if (!bed.every((q) => { const from = off + q.from / v, to = off + q.to / v; return this.beds.free(q.b, from, to, 0) && beds.free(q.b, from, to, 0); })) continue;
          best.off = off; best.came += wait; break;
        }
        for (const q of bed) beds.add(q.b, best.off + q.from / v, best.off + q.to / v);
        const free = best.way.marks.map((q): [unknown, number] => [q.key, best.off + (q.at + long) / v]);
        for (const [key, sec] of free) busy.set(key, sec);
        if (t) stairs.set(t, best.off);
        return { k, ...best, gun: part.kind === 'gun', free };
      });
      const last = Math.max(...plan.map((q) => q.came)), left = r1.m * 60 - ready;
      if (!leg.attack || last <= r1.m * 60 + 1 || left <= 0) break;
      v *= (last - ready) / left;
    }
    /* who holds his place till he must go (core/battle.ts holds()) goes to the gate as late as that */
    const late = !bridge && leg.stages[0] === 'wait' ? Math.max(0, r1.m * 60 - Math.max(...plan.map((q) => q.came))) : 0;
    if (late) plan = plan.map((q) => ({ ...q, off: q.off + late, came: q.came + late, free: q.free.map(([key, sec]) => [key, sec + late]) }));
    for (const q of plan) {
      for (const [key, sec] of q.free) this.queue.set(key, Math.max(sec, this.queue.get(key) ?? -Infinity));
      const w = a.parts[q.k]!.wall, o: Over = { way: this.ways.add(w?.down ? onward(w.down, q.way.line) : q.way.line), ...(w ? { at: w.s } : q.way.at ? { at: q.way.at } : {}), form: Math.max(t0 + late, q.off - (q.gun ? 100 : DRILL.form)), off: q.off, v, came: q.came };
      out[q.k] = o;
      if (w) w.leaves = o;
      else for (const g of bedOf(q.way.line, 0, q.way.at, columns[heads.indexOf(q.k)]!, false, 2)) this.beds.add(g.b, q.off + g.from / v, q.off + g.to / v);
      for (let k = q.k + 1; k < a.parts.length && a.parts[k]!.kind !== 'foot' && a.parts[k]!.kind !== 'gun' && a.parts[k]!.kind !== 'horse'; k++) out[k] = o;
    }
    return out;
  }

  /** whether the formation a part shows now (the new one from the middle of a change) goes on a way */
  onRoad(pose: UnitPose): boolean { return pose.way !== undefined && !!((pose.blend ?? 0) > 0.5 && pose.formTo ? pose.onTo : pose.on); }

  /* a part on its leg over a bridge at a second: it stands, forms for the road, waits for its turn, goes, and falls in at its place */
  private onBridge(part: Part, w: Way, at: UnitAt, sec: number, base: { alive: number; odometer: number }): UnitPose {
    const o = w.over!, l = this.ways.lines[o.way]!, onFoot = part.kind === 'foot' || part.kind === 'crew' || part.kind === 'skirm', still = onFoot ? 'order' : 'halt';
    const s = Math.min(w.L, (o.at ?? 0) + Math.max(0, (sec - o.off) * o.v)), q = l.at(s), form = part.kind === 'horse' ? 'march' : this.marching(part, 'route', false), go = { way: o.way, s, odometer: base.odometer + s };
    /* seen from far off the column is one box: along the road from its head to its tail */
    const tail = l.at(s - 60), yaw = Math.atan2(q.x - tail.x, -(q.z - tail.z)) + (part.kind === 'gun' || part.kind === 'team' ? Math.PI : 0);
    const A = { x: w.x, z: w.z, yaw: w.from.yaw };
    if (sec < o.form) return { ...base, x: w.x, z: w.z, yaw: w.from.yaw, flip: w.from.flip, form: w.from.form, gait: still, rest: A };
    if (sec < o.off - 1e-6 && sec < o.form + w.depart) return { ...base, ...go, onTo: true, x: w.x, z: w.z, yaw: w.from.yaw, flip: w.from.flip, form: w.from.form, formTo: form, yawTo: yaw, toX: q.x - w.x, toZ: q.z - w.z, blend: (sec - o.form) / w.depart, span: w.depart, gait: 'halt', rest: A };
    if (sec < o.came) {
      const goes = sec > o.off;
      return { ...base, ...go, on: true, x: q.x, z: q.z, yaw, form, ...this.gaitOf(part, { ...at, stage: 'route', pace: 'march' }, goes ? o.v : 0, goes), free: part.kind === 'gun' || onFoot };
    }
    const B = { x: w.x + w.dx, z: w.z + w.dz, yaw: w.to.yaw }, since = sec - o.came;
    if (since < w.arrive) return { ...base, ...go, on: true, x: q.x, z: q.z, yaw, form, formTo: w.to.form, yawTo: w.to.yaw, flipTo: w.to.flip, toX: B.x - q.x, toZ: B.z - q.z, blend: since / w.arrive, span: w.arrive, gait: 'halt', restTo: B };
    return { ...base, rest: B, odometer: go.odometer, x: B.x, z: B.z, yaw: w.to.yaw, flip: w.to.flip, form: w.to.form, gait: still };
  }

  /* where a unit's parts stand at a record: its layout on the record's front; a work it holds has its batteries in it and its
     battalions behind the parapet (a scheme: the sources name the work, not the ground behind it) */
  /* L-126: in a town and in a village's street the houses, the walls and the lots say where a battalion stands, not the lie of the ground */
  private readonly built = new Set<string>();
  private amongHouses(x: number, z: number): boolean {
    if (!this.built.size) { this.built.add('-'); for (const h of this.houses) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) this.built.add(`${Math.floor(h.x / HOUSES_NEAR) + i},${Math.floor(h.z / HOUSES_NEAR) + j}`); }
    return this.built.has(`${Math.floor(x / HOUSES_NEAR)},${Math.floor(z / HOUSES_NEAR)}`) || (!!this.keepers && this.town(groundBlock(x, z, 0, HOUSES_NEAR, HOUSES_NEAR)));
  }
  private readonly opens = new Map<Part, number[]>();
  private inOpen(a: ArmyUnit, part: Part, i: number): number {
    let at = this.opens.get(part); if (!at) this.opens.set(part, (at = []));
    return (at[i] ??= ((q) => (!q || !this.amongHouses(q.x, q.z) ? 1 : 0))(this.laid.get(a)?.[i]?.[a.parts.indexOf(part)]));
  }
  private places(a: ArmyUnit, r: Rec, lay: number, mirrored: boolean): { x: number; z: number; yaw: number; seat?: boolean }[] {
    const fx = Math.sin(lay), fz = -Math.cos(lay), rx = Math.cos(lay), rz = Math.sin(lay);
    let work = null as Seat | null;
    if (r.state === 'defending') {
      let best = 600;
      for (let k = 0; k < this.works.length; k++) { const w = this.works[k]!, d = Math.hypot(w.x - r.x, w.z - r.z); if (d < best) { best = d; work = w; } }
    }
    const behind = work && Math.hypot(work.x - r.x, work.z - r.z) < 150, i = this.plans.get(a.u.id)!.recs.indexOf(r), mans = (k: number): { work: number; line: number } | undefined => this.manned.get(`${a.u.id}:${i}:${k}`);
    const placed = a.parts.map((part, k) => {
      const ox = mirrored ? -part.ox : part.ox;
      /* L-126: the front of a corps is not ruled over the field either */
      const even = part.wall || this.amongHouses(r.x + rx * ox - fx * part.oz, r.z + rz * ox - fz * part.oz) ? STRAIGHT : unevenAt(part.ox, part.oz, this.index.get(a)!), oz = part.oz + (mirrored ? even.ahead : -even.ahead);
      let x = r.x + rx * ox - fx * oz, z = r.z + rz * ox - fz * oz;
      const post = mans(part.bat ? a.parts.indexOf(part.bat) : k);
      /* L-124: the battalion that mans a work forms behind its gorge */
      if (post) { const o = this.forts[post.work]!.lines[post.line]!, back = BEHIND + (o.closed ? Math.max(...o.pts.map((q) => -((q.x - o.c.x) * o.fx + (q.z - o.c.z) * o.fz))) : 0); return { x: o.gorge.x - o.fx * back, z: o.gorge.z - o.fz * back, yaw: Math.atan2(o.fx, -o.fz), seat: true }; }
      if (behind && (part.kind === 'foot' || part.kind === 'horse' || part.kind === 'skirm')) { const s = part.kind === 'horse' ? 260 : 140; x -= fx * s; z -= fz * s; }
      if (part.seat && r.state === 'defending' && this.holds.get(a.u.id)!.from <= r.m && this.holds.get(a.u.id)!.to > r.m) return { x: part.seat.x, z: part.seat.z, yaw: part.seat.yaw, seat: !part.seat.open };
      return { x, z, yaw: lay + even.turn };
    });
    /* nobody stands in the river of a town (shared/dryground.ts); a unit in a work keeps to the work */
    if (work) return placed;
    const river = this.g.river, brooks = this.g.brooks, wet = (x: number, z: number): boolean => this.g.waterAt(x, z) > EDGE * 0.6;
    const size = a.parts.map((q) => ({ front: q.front + 6, deep: q.kind === 'team' ? 14 : 8 })), dry = river ? onDryGround(wet, r, placed, size) : placed;
    if (!brooks) return [...dry];
    /* L-74: nor in a brook of the field — a battery's guns, gunners and teams go aside together, and a company with its battalion (L-123: by itself it came to stand among the battalion's files) */
    let battery = -1;
    const group = a.parts.map((q, k) => (q.kind === 'gun' ? (battery = k) : (q.kind === 'crew' || q.kind === 'team') && battery >= 0 ? battery : q.bat ? a.parts.indexOf(q.bat) : k));
    return [...asideOfBrooks((x, z) => brooks.near(x, z) < BROOK || (river !== null && wet(x, z)), dry, size, group)];
  }

  /* the formation a part goes in: the column of route on the road, the attack column in the approach and the run */
  private marching(part: Part, stage: Stage, attack: boolean): Formation {
    if (part.kind === 'crew') return 'escort';
    const road = stage === 'route' || (stage === 'even' && !attack);
    /* L-93: the squadrons go in columns, twelve abreast, and form line for the charge */
    if (part.kind === 'horse') return part.loose ? 'open' : road ? 'column' : 'line';
    if (part.kind === 'gun' || part.kind === 'team') return part.kind === 'gun' ? 'line' : 'team';
    return road ? 'march' : 'column';
  }

  /* ───────── a unit's parts at a second: where, in what formation, at what gait ───────── */
  private posesOf(a: ArmyUnit, at: UnitAt, sec: number, enemy: number): PartPose[] {
    const p = this.plans.get(a.u.id)!, T = this.track(a), min = sec / 60;
    let i = 0;
    while (i < p.recs.length - 1 && p.recs[i + 1]!.m <= min) i++;
    const leg = p.legs[i], stage = at.stage, sAt = at.stageAt;
    const f = at.legLength > 0 ? at.walked / at.legLength : 0;
    const under = !!leg && leg.D > 1 && stage !== 'wait' && stage !== 'halt' && stage !== 'deploy';
    /* standing: at which record, and the leg that brought it there */
    const there = !!leg && leg.D > 1 && (stage === 'halt' || stage === 'deploy') && !!at.to, k0 = there ? i : i - 1;
    const hot = (standingAt(at) === 'attacking' || standingAt(at) === 'defending' || standingAt(at) === 'deployed') && !at.stale;
    return a.parts.map((part, k): PartPose => {
      const skirm = part.kind === 'skirm' ? this.skirmishOut(a, sec, part) : IN;
      if (part.wall) return part.wall.leaves && sec > part.wall.leaves.off - FACING ? this.offWall(part, part.wall, part.wall.leaves, at, sec) : this.onGuard(part, part.wall, sec);
      const fallen = countBy(part.falls, sec), riderless = part.empty?.[fallen] ?? 0, alive = part.men > 0 ? (part.men - fallen + riderless) / part.men : 0;
      const base = { alive: at.stale ? alive * 0.85 : alive, odometer: 0, ...(riderless ? { riderless } : {}) };
      const onFoot = part.kind === 'foot' || part.kind === 'crew' || part.kind === 'skirm';
      let pose: UnitPose, engaged = false, lay: number, home: PartPose['home'];
      const on = leg ? T.ways[i]![k]! : null, now = on?.over && (under || (sec >= on.over.form && sec < on.over.came + on.arrive)) ? on : null, was = !under && k0 >= 0 ? T.ways[k0]![k]! : null;
      if (now) { base.odometer = now.walked + part.seed * 0.37; lay = p.facing[i]!; pose = this.onBridge(part, now, at, sec, base); }
      else if (was?.over && sec < was.over.came + was.arrive) { base.odometer = was.walked + part.seed * 0.37; lay = p.facing[k0 + 1]!; pose = this.onBridge(part, was, at, sec, base); }
      else if (under) {
        const w = T.ways[i]![k]!, moving = MOVING.has(stage) && at.pace !== 'stand' && w.L > 1;
        /* which stage it is (the horse's trot and gallop have one name), and how long it has been under way in all */
        const into = sec - p.recs[i]!.m * 60;
        let n = -1, gone = 0;
        leg.stages.forEach((l, j) => {
          const from = leg.starts[j]!, len = leg.times[j]!;
          if (MOVING.has(l)) gone += Math.min(len, Math.max(0, into - from)) / leg.going;
          if (l === stage && (n < 0 || into >= from - 1e-3)) n = j;
        });
        /* a part whose way is much longer than the unit's own (the outside of a turning front) keeps an even pace over the whole
           time under way, and does not double the unit's run */
        const c = Math.min(1, Math.max(0, w.L / leg.D - 1) * 2);
        const g = f + (gone - f) * c, r = w.bend ? onBend(w.bend, g) : null, off = r ? r.v / w.L : 0; let go = r ? { yaw: w.go.yaw + turnOf(part, r.turn), flip: w.go.flip } : w.go;
        const v = at.pace === 'stand' ? 0 : w.L * ((1 - c) * (at.speed / leg.D) + c / leg.going) * (r?.more ?? 1);
        base.odometer = w.walked + (r?.gone ?? g * w.L) + part.seed * 0.37;
        lay = p.facing[i]!;
        const before = leg.stages[n - 1], since = sec - leg.move0;
        const pace = this.gaitOf(part, at, v, moving);
        const form = w.narrow !== undefined ? (sec < w.narrow ? 'column' : 'line') : this.marching(part, stage === 'form' ? leg.stages[n + 1]! : stage === 'regroup' ? before! : stage, leg.attack);
        pose = { ...base, x: w.x + g * w.dx - off * w.dz, z: w.z + g * w.dz + off * w.dx, yaw: go.yaw, flip: w.go.flip, form, ...pace, free: part.kind === 'gun' || (onFoot && moving && (stage === 'route' || (stage === 'even' && !leg.attack))) };
        const change = (from: Stand, formTo: Formation, t: number, span: number): void => { Object.assign(pose, { form: from.form, yaw: from.yaw, flip: from.flip, formTo, yawTo: go.yaw, flipTo: go.flip, blend: Math.min(1, t / span), span }); };
        /* a column goes round man behind man */
        const line = w.bend?.way === undefined ? null : this.ways.lines[w.bend.way]!, q = line?.at(r!.gone);
        if (q) { const back = line!.at(r!.gone - 40), yaw = Math.atan2(q.x - back.x, back.z - q.z); go = { yaw, flip: w.go.flip }; Object.assign(pose, { x: q.x, z: q.z, yaw, way: w.bend!.way, s: r!.gone, on: since >= w.depart, onTo: true }); }
        /* forming up, before the first step or on it; the attack column formed at a halt or, with no time for one, on the move */
        if (since < w.depart) { change(w.from, form, since, w.depart); pose.rest = { x: w.x, z: w.z, yaw: w.from.yaw }; }
        else if (w.narrow !== undefined) { if (sec >= w.narrow && sec < w.narrow + SPREAD) change({ form: 'column', ...go }, 'line', sec - w.narrow, SPREAD); }
        else if (stage === 'regroup') { if (onFoot || part.kind === 'horse') change({ form, ...go }, this.marching(part, leg.stages[n + 1]!, leg.attack), sAt, at.stageLength); }
        else if ((onFoot || part.kind === 'horse') && before && MOVING.has(before)) {
          const was = this.marching(part, before, leg.attack), span = Math.min(60, at.stageLength * 0.6);
          if (was !== form && sAt < span) change({ form: was, ...go }, form, sAt, span);
        }
        if (q && !pose.formTo) pose.onTo = false;
      } else {
        const w = k0 >= 0 ? T.ways[k0]![k]! : null, s0 = T.start[k]!, to = w ? w.to : s0.at;
        const since = w && !w.over ? sec - (w.still ? p.recs[k0 + 1]!.m * 60 : p.legs[k0]!.go1) : Infinity;
        base.odometer = (w ? w.walked + (w.still ? 0 : w.bend?.len ?? w.L) : 0) + part.seed * 0.37;
        lay = p.facing[k0 + 1]!;
        const x = w ? w.x + w.dx : s0.x, z = w ? w.z + w.dz : s0.z, rest = { x, z, yaw: to.yaw };
        if (w && since < w.arrive) {
          const cut = p.legs[k0]!, last = cut.stages.filter((q) => MOVING.has(q)).at(-1) ?? 'route';
          pose = { ...base, x: w.still ? w.x : x, z: w.still ? w.z : z, yaw: w.go.yaw, flip: w.go.flip, form: w.still ? w.from.form : this.marching(part, last, cut.attack), formTo: to.form, yawTo: to.yaw, flipTo: to.flip, blend: since / w.arrive, span: w.arrive, gait: 'halt', free: part.kind === 'gun', restTo: rest, ...(w.still ? { rest: { x: w.x, z: w.z, yaw: w.from.yaw }, toX: w.dx, toZ: w.dz } : {}), ...(w.bend?.way === undefined ? {} : { on: true, way: w.bend.way, s: w.bend.len }) };
        } else {
          const near = part.kind === 'gun' || part.kind === 'crew' ? this.nearestAt(a, sec) < GUN_RANGE : enemy < VOLLEY_RANGE;
          engaged = hot && part.first && near && !this.blind(part, x, z, to.yaw) && (part.kind === 'foot' || part.kind === 'gun' || part.kind === 'crew') && (!w || w.arrive > 0 || w.still || p.legs[k0]!.stages.includes('deploy'));
          pose = { ...base, x, z, rest, yaw: to.yaw, flip: to.flip, form: to.form, gait: engaged ? (part.kind === 'crew' ? 'crew' : 'fire') : onFoot ? 'order' : 'halt' };
        }
      }
      const nook = !under && !now && (part.kind === 'skirm' || (part.kind === 'foot' && !pose.formTo)) ? this.inNooks(a, part, k, k0 + 1, sec) : null, lodged = !!nook && part.kind === 'foot';
      if (onFoot && part.kind !== 'crew' || part.kind === 'horse') this.living(a, part, pose, p, i, sec, this.enemyNear(a, sec), at);
      if (lodged) { pose = this.intoNooks(part, pose, nook!, hot && enemy < VOLLEY_RANGE); engaged = false; }
      else if (part.kind === 'foot' && pose.form === 'line' && !pose.formTo && !pose.scatter && !under && !now) { this.leave(a, part, pose, p, i, sec); home = { x: pose.x, z: pose.z, yaw: pose.yaw, ...(engaged && byFiles(part) ? { stays: this.stood(a, part, k, k0 + 1, sec) } : {}) }; if (!this.squared(part, pose, sec) && !this.waved(part, pose, sec)) this.struck(part, pose, sec); }
      if (part.kind === 'horse' && pose.form === 'line' && !pose.formTo && !under && !now) this.ridden(part, pose, sec);
      /* L-81: called in before the battalion forms for the road, and not in yet when it does: the company goes straight to where the column will stand */
      if (part.kind === 'skirm' && now?.over && skirm.back && skirm.k > 0 && sec < now.over.form && this.skirmishOut(a, now.over.form, part).k > 0) pose = this.onBridge(part, now, at, now.over.form + 1e-3, base);
      const shift = part.kind === 'skirm' ? this.outAt(part, sec) : null;
      if (part.kind === 'skirm' && part.bat) pose = this.skirmisher(part, pose, skirm, this.before.size ? this.laid.get(a)![under || now ? i : k0 + 1]![k]!.yaw : lay, shift?.d ?? this.ahead.get(a)![under || now ? i : k0 + 1]![k]!, skirm.k <= 0 && !!pose.formTo && this.skirmishOut(a, sec - pose.blend! * pose.span!, part).k > 0, nook, shift);
      if (part.kind === 'skirm' && part.bat && skirm.k <= 0) this.tucked(part, pose, sec);
      /* L-81: just in, a company stands close; it loses its dressing over the next minute, not at the step it sets off with */
      if (part.kind === 'skirm' && skirm.k <= 0 && pose.loose) { const m = Math.floor(min) * 60, since = this.skirmishOut(a, m - 1, part).k > 0 ? sec - m : 60; if (since < 60) pose.loose *= since / 60; }
      if (this.gates.has(part.row) && this.opened(part, pose, sec)) engaged = false;
      if (((part.kind === 'horse' || part.kind === 'team') && pose.gait === 'halt' || (part.kind === 'gun' || part.kind === 'crew') && pose.gait !== 'march') && !pose.formTo && !pose.gate && !pose.bout && !under && !now) pose.stood = this.stood(a, part, k, k0 + 1, sec);
      this.shade(part, pose, sec);
      /* L-116: a battalion that waits in a wood sits down */
      if (part.kind === 'foot' && pose.gait === 'order' && !engaged && !pose.formTo && !pose.gate && !pose.scatter && !under && !now && pose.wood && Math.min(...pose.wood) > 0.5) { const q = this.waits(a, part, k, k0 + 1, sec); if (q) pose.sits = q; }
      return { pose, engaged, ...(home ? { home } : {}) };
    });
  }

  /* ───────── L-117: the men behind the teeth of a fortress wall (shared/rampart.ts) ───────── */
  /* L-119: the town is left: they turn to the right and go off by threes along the walk, down inside the tower and by the streets over the river; there the battalion stands on its road */
  private offWall(part: Part, w: NonNullable<Part['wall']>, o: Over, at: UnitAt, sec: number): PartPose {
    const l = this.ways.lines[o.way]!, gone = Math.min(o.came - o.off, Math.max(0, sec - o.off)) * o.v, s = w.s + gone, q = l.at(s), goes = sec > o.off && sec < o.came;
    const gait = goes ? this.gaitOf(part, { ...at, stage: 'route', pace: 'march' }, o.v, true) : { gait: (sec < o.off ? 'order' : 'halt') as 'order' | 'halt' };
    return { pose: { x: q.x, z: q.z, yaw: q.yaw, form: 'line', ...gait, odometer: part.seed * 0.37 + gone, alive: 1, loose: 0.3, way: o.way, s, on: true, turned: Math.min(1, (sec - o.off + FACING) / FACING), free: true }, engaged: false };
  }
  private onGuard(part: Part, w: NonNullable<Part['wall']>, sec: number): PartPose {
    const engaged = w.hot?.[Math.floor(sec / 60) - this.gridFrom] === 1, at = { x: w.x, z: w.z, yaw: w.yaw };
    return { pose: { ...at, form: 'line', gait: engaged ? 'fire' : 'order', odometer: part.seed * 0.37, alive: 1, loose: 0.3, way: w.way, s: w.s, on: true }, engaged, ...(engaged ? { home: { ...at, stays: { from: w.from, to: Infinity } } } : {}) };
  }
  /* whether one sees to aim at this minute of the clock */
  private readonly days = new Map<number, { rise: number; set: number }>();
  private light(m: number): boolean {
    const d = Math.floor(m / 1440), t = m - d * 1440;
    let q = this.days.get(d);
    if (!q) this.days.set(d, (q = sunriseSunset(dayOfYear(this.b.date.start) + d, this.b.centre.lat)));
    return t > q.rise * 60 - DUSK / 2 && t < q.set * 60 + DUSK;
  }
  /* minute by minute, whether there is somebody to fire at from it: a battalion of the enemy before a part of the stretch, nearer than any battalion of its own */
  private watch(): void {
    const posts = this.units.flatMap((a) => a.parts.filter((p) => p.wall).map((p) => ({ side: a.u.side, w: p.wall! }))), n = this.gridTo - this.gridFrom + 1, EYES = 5;
    if (!posts.length) return;
    const eyes = posts.flatMap(({ side, w }) => Array.from({ length: EYES }, (_, j) => { const c = w.gaps[Math.round(((j + 0.5) / EYES) * (w.gaps.length - 1))]!; return { side, x: c.x, z: c.z, fx: Math.sin(c.yaw), fz: -Math.cos(c.yaw), foe: new Float32Array(n).fill(1e9), own: new Float32Array(n).fill(1e9) }; }));
    const see = (side: FactionId, x: number, z: number, m: number): void => {
      if (m < 0 || m >= n) return;
      for (const e of eyes) { const dx = x - e.x, dz = z - e.z, ahead = dx * e.fx + dz * e.fz; if (ahead < 3 || ahead > WALL_RANGE || Math.abs(dz * e.fx - dx * e.fz) > 40 + ahead * 0.5) continue; const g = side === e.side ? e.own : e.foe; if (ahead < g[m]!) g[m] = ahead; }
    };
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!;
      a.parts.forEach((part, k) => {
        if (part.kind !== 'foot' || !part.first) return;
        p.recs.forEach((r, i) => {
          const q = laid[i]![k]!, leg = p.legs[i], goes = leg && leg.D > 1, to = goes ? leg.go0 / 60 : p.recs[i + 1]?.m ?? r.m + STALE_MINUTES;
          for (let m = Math.ceil(r.m); m < to; m++) see(a.u.side, q.x, q.z, m - this.gridFrom);
          if (goes) { const b = laid[i + 1]![k]!; for (let m = Math.ceil(to); m <= p.recs[i + 1]!.m; m++) { const f = Math.min(1, Math.max(0, (m * 60 - leg.go0) / Math.max(1, leg.go1 - leg.go0))); see(a.u.side, q.x + (b.x - q.x) * f, q.z + (b.z - q.z) * f, m - this.gridFrom); } }
        });
      });
    }
    /* and in the light: by dark the fire dies down */
    posts.forEach(({ w }, j) => {
      const hot = new Uint8Array(n), mine = eyes.slice(j * EYES, (j + 1) * EYES);
      for (let m = 0; m < n; m++) hot[m] = (m + this.gridFrom) * 60 >= w.from && m + this.gridFrom < this.keepers!.to && this.light(m + this.gridFrom) && mine.filter((e) => e.foe[m]! < e.own[m]!).length > 1 ? 1 : 0;
      for (let m = 0, from = 0; m <= n; m++) if (hot[m] !== 1) { if (m - from < 5) hot.fill(0, from, Math.min(m, n)); from = m + 1; }
      w.hot = hot;
    });
  }
  /* whether half of a body's front has a house close before it, or — inside the walls — the wall: it does not fire into them */
  private readonly sees = new Map<string, boolean>();
  private seesBy: unknown = null;
  private blind(part: Part, x: number, z: number, yaw: number): boolean {
    const built = this.crowd.built, ring = this.walls.find((w) => w.height > 3 && within(w.pts, x, z))?.pts;
    if (!built && !ring) return false;
    if (this.seesBy !== built) { this.sees.clear(); this.seesBy = built; }
    const key = `${part.row}:${x.toFixed(1)}:${z.toFixed(1)}:${yaw.toFixed(3)}`, had = this.sees.get(key);
    if (had !== undefined) return had;
    const N = 9, c = Math.cos(yaw), s = Math.sin(yaw);
    let shut = 0;
    for (let i = 0; i < N; i++) {
      const u = ((i + 0.5) / N - 0.5) * part.front, X = x + c * u, Z = z + s * u;
      let hit = !!ring && within(ring, X, Z) && !within(ring, X + s * WALL_BEFORE, Z - c * WALL_BEFORE);
      for (let d = 1.5; built && !hit && d < HOUSE_BEFORE; d += 1) hit = built(X + s * d, Z - c * d);
      if (hit) shut++;
    }
    this.sees.set(key, shut * 2 >= N);
    return shut * 2 >= N;
  }

  /* how near the enemy is, m, by the minutes about a second: a battery's rounds before it and after it must be told without the whole field (L-110) */
  private nearestAt(a: ArmyUnit, sec: number): number {
    const grid = this.nearGrid[this.index.get(a) ?? -1], t = sec / 60 - this.gridFrom, M = Math.floor(t), at = (m: number): number => grid?.[Math.min(grid.length - 1, Math.max(0, m))] ?? 9999;
    return at(M) + (at(M + 1) - at(M)) * (t - M);
  }

  /* L-120: a battalion does not fire into the backs of its own. By the minutes of the day: whether more than half of its front has a battalion, a squadron or a
     battery of its own side before it, nearer than the enemy it would fire at. A battery shuts all the ground from its first gun to its last. */
  private readonly shut = new Map<Part, Uint8Array>();   // 0 — the ground is free, else 1 + the place in OWN of what shuts the most of it
  private masks(): void {
    interface Row { a: ArmyUnit; part: Part; group: Part }
    const minutes = this.gridTo - this.gridFrom + 1, of = OWN.map(() => 0);
    for (const a of this.units) {
      const p = this.plans.get(a.u.id)!, laid = this.laid.get(a)!, near = this.nearGrid[this.index.get(a)!]!, { ways } = this.track(a);
      a.parts.forEach((part, k) => {
        if (part.kind !== 'foot' || !part.first || part.wall) return;
        p.recs.forEach((r, i) => {
          /* (from when it comes there, which may be long before the hour of its record) */
          const came = p.legs[i - 1] && p.legs[i - 1]!.D > 1 ? Math.min(r.m, (ways[i - 1]![k]!.over?.came ?? p.legs[i - 1]!.go1) / 60) : r.m;
          const q = laid[i]![k]!, from = Math.max(0, Math.floor(came) - this.gridFrom), to = Math.min(minutes, i < p.legs.length ? Math.ceil(p.recs[i + 1]!.m) - this.gridFrom : minutes);
          const c = Math.cos(q.yaw), s = Math.sin(q.yaw), half = part.front / 2, ahead = groundBlock(q.x + s * (MASKED / 2 + 3), q.z - c * (MASKED / 2 + 3), q.yaw, half, MASKED / 2);
          const own = this.rows.near(ahead, came * 60, (to + this.gridFrom) * 60).filter((b) => { const e = (b as unknown as { own: Row }).own; return e.a.u.side === a.u.side && e.group !== part && e.part.kind !== 'skirm'; }) as (Block & { from: number; to: number })[];
          if (!own.length) return;
          /* how much of its front each of them shuts, and how far ahead it stands */
          const cuts = own.map((b) => { const dx = b.x - q.x, dz = b.z - q.z, u = c * dx + s * dz, w = Math.abs(b.hx * (b.c * c + b.s * s)) + Math.abs(b.hz * (b.c * s - b.s * c)); return { lo: Math.max(-half, u - w), hi: Math.min(half, u + w), far: s * dx - c * dz, deep: Math.abs(b.hx * (b.c * s - b.s * c)) + Math.abs(b.hz * (b.c * c + b.s * s)), b, from: b.from, to: b.to, what: OWN.indexOf((b as unknown as { own: Row }).own.part.kind as typeof OWN[number]) }; }).filter((e) => e.hi > e.lo && e.far > 4).sort((x, y) => x.lo - y.lo);
          const counts = (e: typeof cuts[number], t: number, d: number): boolean => e.from <= t && e.to > t && e.far < d;
          for (let m = from; m < to; m++) {
            const t = (m + this.gridFrom + 0.5) * 60; let sum = 0, end = -half; of.fill(0);
            /* who stands across the enemy's distance shuts only what of him is nearer; they are few, and only then the order may change */
            let there: { lo: number; hi: number; what: number }[] = cuts;
            if (cuts.some((e) => e.from <= t && e.to > t && Math.abs(e.far - near[m]!) < e.deep)) there = cuts.filter((e) => e.from <= t && e.to > t && e.far - e.deep < near[m]!).map((e) => (e.far + e.deep <= near[m]! ? e : { what: e.what, ...nearerThan(e.b, q, near[m]!, half) })).sort((x, y) => x.lo - y.lo);
            for (const e of there) if ((there !== cuts || counts(e as typeof cuts[number], t, near[m]!)) && e.hi > end) { const more = e.hi - Math.max(end, e.lo); sum += more; of[e.what]! += more; end = e.hi; }
            if (sum > half) { let g = this.shut.get(part); if (!g) this.shut.set(part, (g = new Uint8Array(minutes))); g[m] = 1 + of.indexOf(Math.max(...of)); }
          }
        });
        /* while a battery before it limbers up, goes a few yards and unlimbers again, it holds its fire on */
        const g = this.shut.get(part);
        if (g) for (let m = 1, last = -99; m < minutes; m++) if (g[m]) { if (m - last > 1 && m - last <= CHANGES) g.fill(g[last]!, last + 1, m); last = m; }
      });
    }
  }
  /** a battalion holds its fire: its own stand before it */
  masked(part: Part, sec: number): boolean { return !!this.shut.get(part)?.[Math.floor(sec / 60) - this.gridFrom]; }

  /* how near the enemy is, m, evened out over two minutes: a record that begins does not change the ranks at once */
  private enemyNear(a: ArmyUnit, sec: number): number {
    const grid = this.nearGrid[this.index.get(a) ?? -1], t = sec / 60 - this.gridFrom, M = Math.floor(t), x = t - M, at = (m: number): number => grid?.[Math.min(grid.length - 1, Math.max(0, m))] ?? 9999;
    return (at(M) * x + at(M - 1) + at(M - 2) * (1 - x)) / 2;
  }

  /* L-77: how far the wounded of a standing line may be on their way to the rear: from when it has come under fire, and all are back when it
     is to move or the fire is over */
  private leave(a: ArmyUnit, part: Part, pose: UnitPose, p: Plan, i: number, sec: number): void {
    const g = this.index.get(a) ?? -1, grid = this.engagedGrid[g], near = this.nearGrid[g], m = Math.floor(sec / 60) - this.gridFrom;
    const hot = (k: number): boolean => !!grid?.[k] && near![k]! < VOLLEY_RANGE;
    if (!hot(m)) return;
    let from = m, to = m + 1;
    while (from > m - 5 && hot(from - 1)) from--;
    while (to < m + 2 && hot(to)) to++;
    const came = p.legs[i - 1] && p.legs[i - 1]!.D > 1 ? p.legs[i - 1]!.go1 : p.recs[i]!.m * 60, leg = p.legs[i], here = leg && leg.D > 1 && sec >= leg.go1;
    const f = leg ? leg.stages.findIndex((q) => q !== 'wait') : -1;
    const goes = !leg ? Infinity : leg.D > 1 && !here ? Math.min(leg.go0, p.recs[i]!.m * 60 + (leg.starts[f] ?? Infinity)) : p.recs[i + 1]!.m * 60;
    /* and before the battalion goes on, or is thrown back (L-88) */
    const waves = this.waves.get(part), past = waves?.filter((q) => q.to <= sec).at(-1)?.to ?? -Infinity, soon = waves?.find((q) => q.to > sec)?.at ?? Infinity;
    const since = Math.min(sec - (from + this.gridFrom) * 60, sec - (here ? leg.go1 : came) - 80, sec - past), till = Math.min((to + this.gridFrom) * 60 - sec, goes - sec, soon - sec), s = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
    pose.leave = s(since / 240) * s(till / 60); pose.last = till < 60;
  }

  /* L-77: how far a part's ranks have lost their dressing: a little always, more under fire and after losses; and how far it has come apart:
     going back under fire, or running with the bayonet, and for a minute after, until it has fallen in again. The measure of it is ours, a reconstruction */
  private living(a: ArmyUnit, part: Part, pose: UnitPose, p: Plan, i: number, sec: number, enemy: number, at: UnitAt): void {
    const fire = Math.min(1, Math.max(0, (1000 - enemy) / 500)), turned = pose.blend ?? 0, road = pose.form === 'march' ? (pose.formTo && pose.formTo !== 'march' ? 1 - turned : 1) : pose.formTo === 'march' ? turned : 0;
    /* a battalion with its company behind it keeps closed up on the road: the company is the tail. It closes up as it forms for the road, not at the first step (L-93) */
    const stood = Math.min(1, 0.22 + 0.42 * fire + Math.min(0.36, (1 - pose.alive) * 1.5));
    /* L-119: and on the road through a town and over a bridge there are houses and the water on either hand */
    const kept = a.parts[a.parts.indexOf(part) + 1]?.bat === part ? 0.12 : this.track(a).ways[i]?.[a.parts.indexOf(part)]?.over ? Math.min(stood, 0.2) : stood;
    pose.loose = stood + (kept - stood) * road;
    /* L-126: and the body as a whole its dressing: under fire and after losses while it stands, and by and by as it goes; it dresses again when it has come */
    let k = (0.55 * fire + Math.min(0.4, (1 - pose.alive) * 1.6)) * (0.3 + 0.7 * fire), apart = 0;
    if (kept === stood) for (const j of [i - 1, i]) {
      const leg = p.legs[j]; if (!leg || !(leg.D > 1) || leg.over || sec <= leg.go0 || sec >= leg.go1 + DRESSES) continue;
      const s = (v: number): number => { const q = Math.min(1, Math.max(0, v)); return q * q * (3 - 2 * q); };
      k = Math.max(k, k + (1.1 + 0.5 * fire - k) * s((sec - leg.go0) / 120) * s((leg.go1 + DRESSES - sec) / DRESSES));
    }
    /* among houses the streets hold a body together, and who stands by a wall has his place there (shared/around.ts): by and by as it comes in and goes out */
    const here = this.inOpen(a, part, i), leg = p.legs[i]; k *= leg && sec > leg.go0 ? here + (this.inOpen(a, part, i + 1) - here) * Math.min(1, (sec - leg.go0) / Math.max(1, leg.go1 - leg.go0)) : here;
    if (k > 0.01 && !at.stale) pose.loose = lost(pose.loose, k);
    for (const j of [i - 1, i]) {
      const leg = p.legs[j], to = p.recs[j + 1];
      /* (over the bridges and through the gates they go «with order» — Chambray, p. 317) */
      if (!leg || !to || !(leg.D > 1) || (leg.over && !leg.attack)) continue;
      const back = to.state === 'withdrawing' || leg.away === true, run = leg.attack ? leg.stages.indexOf('run') : -1, from = back ? leg.go0 : run >= 0 ? p.recs[j]!.m * 60 + leg.starts[run]! : Infinity;
      if (sec <= from || sec >= leg.go1 + 75) continue;
      const k = Math.min(1, (sec - from) / (back ? 50 : 25)) * Math.min(1, (leg.go1 + 75 - sec) / 75);
      apart = Math.max(apart, k * k * (3 - 2 * k) * (back ? 0.85 * fire : 0.34));
    }
    if (apart > 0.01 && !at.stale) pose.scatter = apart * (part.kind === 'horse' ? 0.6 : 1);
  }

  /* the gait and the step of a part going at its own speed, m/s: a battalion on the outside of a turning front steps out */
  private gaitOf(part: Part, at: UnitAt, v: number, moving: boolean): { gait: Gait; stride?: number } {
    const by = (q: number): number => Math.min(1.3, Math.max(0.75, q));
    if (!moving) return { gait: 'halt' };
    if (part.kind === 'gun') return { gait: 'march', stride: 1 };
    if (part.kind === 'team') return v > 2.4 ? { gait: 'quick', stride: HORSE_STRIDE.trot * by(v / DRILL.trot) } : { gait: 'march', stride: HORSE_STRIDE.walk * by(v / DRILL.walk) };
    if (part.kind === 'horse') {
      const g = at.gait ?? 'walk';
      return { gait: g === 'walk' ? 'march' : g === 'trot' ? 'quick' : 'charge', stride: HORSE_STRIDE[g] * by(v / DRILL[g]) };
    }
    if (v > 2.3 || (at.pace === 'run' && v > 1.6)) return { gait: 'charge', stride: RUN_STEP * by(v / DRILL.run) };
    return { gait: at.stage === 'approach' ? 'quick' : 'march', stride: DRILL.pace * by(v / QUICK_SPEED) };
  }

  /* the formation a part takes when it stands in a state */
  private halted(part: Part, state: State): Formation {
    if (part.kind === 'gun') return 'line';
    if (part.kind === 'crew') return 'crew';
    if (part.kind === 'team') return 'team';
    /* L-93: the horse too waits in columns ("за ними… кавалерийские корпуса… в полковых колоннах", the disposition of 24 August 1812) */
    if (part.kind === 'horse' && part.loose) return 'open';
    if (state === 'reserve' || state === 'withdrawing') return 'column';
    if (part.kind === 'horse') return 'line';
    return part.first ? 'line' : 'column';
  }

  /* a battalion goes from its line to its posts among the houses, and from them into its line again (L-118); the time for it is ours */
  private intoNooks(part: Part, line: UnitPose, q: { nook: Posted; k: number; back: boolean }, near: boolean): UnitPose {
    const { rest, volley: _, leave: __, last: ___, ...own } = line, cycle = 38 + 14 * part.seed;
    if (q.k >= 1) return { ...own, form: 'posts', post: q.nook, flip: false, loose: 0, gait: near ? 'skirmish' : 'order', cycle };
    return q.back ? { ...own, form: 'posts', post: q.nook, flip: false, formTo: 'line', yawTo: line.yaw, flipTo: line.flip, blend: 1 - q.k, span: INTO, gait: 'halt', restTo: rest } : { ...own, rest, formTo: 'posts', postTo: q.nook, yawTo: line.yaw, flipTo: false, blend: q.k, span: INTO, gait: 'halt' };
  }

  /* a company of skirmishers: with its battalion, at the left of the line or behind its column, until the unit stands engaged;
     then out in open order 150 m ahead, each man on his own round, and back at a walk to where the battalion takes them in */
  private skirmisher(part: Part, bat0: UnitPose, out: { k: number; back: boolean }, lay: number, ahead: number, late: boolean, nook: { nook: Posted; k: number; back: boolean } | null = null, shift: { side: number; over: Shift | null } | null = null): UnitPose {
    let bat = bat0;
    const B = part.bat!, lines = { ...B.spec, crewPerGun: 8 };
    const home = (form: Formation, yaw: number, x: number, z: number): { x: number; z: number } => {
      const { left, back } = homeOf(B, form);
      return { x: x - Math.cos(yaw) * left - Math.sin(yaw) * back, z: z - Math.sin(yaw) * left + Math.cos(yaw) * back };
    };
    /* L-76: beside a battalion in line the company stands in column: its own line would be wider than the interval, and stood in the next battalion */
    bat = { ...bat, form: bat.form === 'line' ? 'column' : bat.form, ...(bat.formTo ? { formTo: bat.formTo === 'line' ? 'column' : bat.formTo } : {}) };
    const batForm = bat0.form, batTo = bat0.formTo;
    /* on the way over a bridge the company goes behind its battalion's column, on the same way (L-69) */
    const deep = (form: Formation): number => depthOf(form, B.men, lines), both = bat.on && bat.onTo && batTo, long = both ? deep(batForm) + (deep(batTo) - deep(batForm)) * (bat.blend ?? 0) : deep(bat.onTo && batTo ? batTo : batForm);
    const road = bat.way !== undefined ? { way: bat.way, s: bat.s! - long - 2 } : {}, trail = bat.way !== undefined ? this.ways.lines[bat.way]!.at(road.s!) : null;
    const changing = !!bat.formTo, H = bat.on ? trail! : home(batForm, bat.yaw, bat.x, bat.z);
    const to = bat.onTo ? trail! : changing ? home(batTo!, bat.yawTo ?? bat.yaw, bat.x + (bat.toX ?? 0), bat.z + (bat.toZ ?? 0)) : H;
    const on = { ...road, ...((changing ? bat.onTo : bat.on) ? { onTo: true } : {}) };
    /* L-75: where it stands at rest beside its battalion, and beside it when the battalion has formed */
    const restH = bat.rest && { ...home(batForm, bat.rest.yaw, bat.rest.x, bat.rest.z), yaw: bat.rest.yaw }, restT = bat.restTo && batTo && { ...home(batTo, bat.restTo.yaw, bat.restTo.x, bat.restTo.z), yaw: bat.restTo.yaw };
    /* called in while its battalion was forming up, it falls in where the battalion will stand */
    if (late) return { odometer: bat.odometer, alive: bat.alive, stride: bat.stride, loose: bat.loose, x: to.x, z: to.z, yaw: bat.yawTo ?? bat.yaw, form: bat.formTo!, gait: bat.gait, rest: restT, ...road, ...(bat.onTo ? { on: true } : {}) };
    if (out.k <= 0) return { ...bat, ...road, rest: restH, restTo: restT, x: H.x, z: H.z, ...(changing ? { toX: to.x - H.x, toZ: to.z - H.z } : {}) };
    const over = shift?.over, aside = nook ? 0 : shift?.side ?? 0, ax = bat.x + Math.sin(lay) * ahead + Math.cos(lay) * aside, az = bat.z - Math.cos(lay) * ahead + Math.sin(lay) * aside, cycle = 35 + 15 * part.seed;
    const still = { odometer: bat.odometer, alive: bat.alive, cycle }, out_ = { x: ax, z: az, yaw: lay };
    /* L-118: among houses each of the company has his post (shared/posts.ts) */
    const there = nook ? { form: 'posts' as Formation, post: nook.nook } : { form: 'open' as Formation, rest: out_ }, comes = nook ? { formTo: 'posts' as Formation, postTo: nook.nook } : { formTo: 'open' as Formation, restTo: out_ };
    if (out.k >= 1 && nook && nook.k < 1) return nook.back ? { ...still, x: ax, z: az, yaw: lay, ...there, formTo: 'open', restTo: out_, blend: 1 - nook.k, span: INTO, gait: 'halt' } : { ...still, x: ax, z: az, yaw: lay, form: 'open', rest: out_, ...comes, blend: nook.k, span: INTO, gait: 'halt' };
    if (out.k >= 1) return { ...still, x: ax, z: az, yaw: lay, ...there, gait: 'skirmish', ...(over && !nook ? { over: true, volley: over.at, toX: Math.sin(lay) * (over.from - over.to), toZ: -Math.cos(lay) * (over.from - over.to) } : {}) };
    const form = bat.formTo ?? bat.form, yaw = bat.yawTo ?? bat.yaw;
    /* L-93: called out while its battalion changes its formation where it stands, it goes from where it is, not from where it would have stood */
    const by = changing && !bat.onTo && !bat.on ? bat.blend ?? 1 : 1, off = { x: H.x + (to.x - H.x) * by, z: H.z + (to.z - H.z) * by };
    return out.back
      ? { ...still, x: ax, z: az, yaw: lay, ...there, formTo: form, blend: 1 - out.k, yawTo: yaw, toX: to.x - ax, toZ: to.z - az, span: OUT, gait: 'halt', restTo: changing ? restT : restH, ...on }
      : { ...still, x: off.x, z: off.z, yaw, form, ...comes, blend: out.k, yawTo: lay, toX: ax - off.x, toZ: az - off.z, span: OUT, gait: 'halt', rest: changing ? restT : restH };
  }

  /* L-90: how much of the day's fire a part has behind it, 0…1: its unit's minutes in the fire; those who stood behind the first line, a quarter of them */
  private fought(a: ArmyUnit, p: Part, sec: number): number {
    const grid = this.firedGrid[this.index.get(a) ?? -1]; if (!grid) return 0;
    return powderAfter(grid[Math.min(grid.length - 1, Math.max(0, Math.floor(sec / 60) - this.gridFrom))]! * (p.first ? 1 : 0.25));
  }

  /* how far out a unit's skirmishers are at a second: 0 with the battalion, 1 out; two minutes to go out or to come back: the
     share of the last two minutes the unit has stood engaged */
  private skirmishOut(a: ArmyUnit, sec: number, part: Part): { k: number; back: boolean } {
    const grid = this.outs.get(part)?.grid;
    if (!grid || !this.skirmishing.has(a)) return { k: 0, back: false };
    const at = (m: number): number => (m < this.gridFrom || m > this.gridTo ? 0 : grid[m - this.gridFrom]!);
    const t = sec / 60, M = Math.floor(t), x = t - M, k = (at(M) * x + at(M - 1) + at(M - 2) * (1 - x)) / 2;
    return { k, back: at(M) === 0 };
  }

  /* ───────── the losses of the day, fixed when the field is built ───────── */
  private losses(): void {
    const b = this.b, n = this.units.length;
    const first = Math.min(...this.units.flatMap((a) => this.plans.get(a.u.id)!.recs.map((r) => r.m)));
    const last = Math.max(...this.units.flatMap((a) => this.plans.get(a.u.id)!.recs.map((r) => r.m))) + 150;
    const minutes = last - first + 1;
    const exposure: Exposure = { from: first, to: last, of: this.units.map(() => new Float32Array(minutes)) };
    this.engagedGrid = this.units.map(() => new Uint8Array(minutes));
    this.nearGrid = this.units.map(() => new Float32Array(minutes).fill(1500));
    this.gridFrom = first; this.gridTo = last;
    const idx = new Map(this.units.map((a, k) => [a.u.id, k]));
    for (let m = first; m <= last; m++) {
      const now = unitsAt(b, m), lit = this.light(m);
      const pts = now.map((x) => ({ x, p: this.g.toLocal(x.lat, x.lng) }));
      for (const q of pts) {
        const k = idx.get(q.x.u.id)!;
        if (q.x.stale) continue;
        let d = Infinity;
        const st = standingAt(q.x);
        /* (L-119: in the dark those who lie by their fires are left alone, and leave the others alone) */
        for (const e of pts) if (e.x.u.side !== q.x.u.side && (lit || (st !== 'reserve' && standingAt(e.x) !== 'reserve'))) d = Math.min(d, Math.hypot(e.p.x - q.p.x, e.p.z - q.p.z));
        this.nearGrid[k]![m - first] = Math.min(1500, d);
        const zone = d < 150 ? 6 : d < 600 ? 3 : d < 1500 ? 1 : 0;
        const move = q.x.stage === 'approach' || q.x.stage === 'run' || q.x.stage === 'even' ? 1.5 : 1;
        exposure.of[k]![m - first] = zone * move * (st === 'reserve' ? 0.4 : 1);
        /* it stands: two and a half minutes after it came, or as it stood before the record (a record with no move in it) */
        const plan = this.plans.get(q.x.u.id)!, i = plan.recs.filter((r) => r.m <= m).length - 1;
        const standing = (q.x.stage === 'wait' || q.x.stage === 'halt') && (q.x.stageAt >= DRILL.form || (i > 0 && !(plan.legs[i - 1]!.D > 1) && !(q.x.stage === 'halt' && q.x.to && q.x.legLength >= 1)));
        this.engagedGrid[k]![m - first] = standing && d < SKIRMISH_RANGE && st !== 'reserve' && st !== 'withdrawing' ? 1 : 0;
      }
    }
    /* L-77: the legs that lead away from an enemy near: half a right angle and more off the way to him */
    for (const a of this.units) for (const leg of this.plans.get(a.u.id)!.legs) {
      const at = this.plans.get(a.u.id)!, was = at.recs[at.legs.indexOf(leg)]!.state;
      if (!(leg.D > 1) || leg.attack || was !== 'attacking') continue;
      const now = unitsAt(b, leg.go0 / 60), me = now.find((q) => q.u === a.u); if (!me) continue;
      const p = this.g.toLocal(me.lat, me.lng);
      let d = 1100, to = NaN;
      for (const e of now) if (e.u.side !== a.u.side && !e.stale) { const q = this.g.toLocal(e.lat, e.lng), r = Math.hypot(q.x - p.x, q.z - p.z); if (r < d) { d = r; to = Math.atan2(q.x - p.x, -(q.z - p.z)); } }
      leg.away = d < 1100 && Math.cos(leg.travel - to) < -0.3;
    }
    /* an engagement of a minute or two sends no skirmishers out */
    for (const grid of this.engagedGrid) for (let m = 0, from = 0; m <= minutes; m++) {
      if (grid[m] === 1) continue;
      if (m - from < 5) grid.fill(0, from, Math.min(m, minutes));
      from = m + 1;
    }
    this.outposts();
    /* L-93: a company out before its battalion, or on its way out or in, needs no way through it */
    for (const a of this.units) for (const part of a.parts) {
      const list = part.kind === 'skirm' ? this.gates.get(part.row) : undefined; if (!list) continue;
      const kept = list.filter((q) => { for (let t = q.open; t < q.shut + 30; t += 30) if (this.skirmishOut(a, Math.min(t, q.shut), part).k > 0) return false; return true; });
      if (kept.length) this.gates.set(part.row, kept); else this.gates.delete(part.row);
    }
    this.firedGrid = this.engagedGrid.map((grid) => { const out = new Uint16Array(grid.length); for (let m = 0, n = 0; m < grid.length; m++) out[m] = n += grid[m]!; return out; });
    /* the ceilings, and each unit's curve under them */
    const again = this.wounded ? this.wounded.of.hits.map(this.hitAgain) : [];   // L-122: who is hit once more on his way is one of the day's losses
    const drawn = new Map<FactionId, number>();
    for (const a of this.units) drawn.set(a.u.side, (drawn.get(a.u.side) ?? 0) + a.men + a.gunners);
    this.ledger.push(...ceilings(b, drawn));
    for (const l of this.ledger) if (l.side === this.wounded?.side) l.ceiling -= again.length;
    const men = this.units.map((a) => a.men + a.gunners);
    const curves = cumulate(exposure, men, this.units.map((a) => a.u.side), this.ledger);
    /* each part's share, the seconds its men fall, and where each one lies */
    const fallen: Fallen[] = [];
    for (let k = 0; k < n; k++) {
      const a = this.units[k]!, wsum = a.parts.reduce((s, p) => s + p.weight, 0);
      if (!wsum) continue;
      for (const part of a.parts) {
        if (!part.weight) continue;
        const share = part.weight / wsum;
        part.falls = fallTimes(curves[k]!, first, share, Math.floor(part.men * 0.6), (j) => hash11(part.row * 3.17 + j * 0.731));
        if (part.kind === 'horse') { let k = 0; part.empty = Uint16Array.from({ length: part.falls.length + 1 }, (_, j) => (j && alone(part.row, j - 1) ? ++k : k)); }
      }
    }
    /* where they lie: the unit's poses at each second a man falls (in front of the front rank or behind the rear one; beside
       a column), computed from the same rule as the frame */
    const one = (a: ArmyUnit, sec: number): UnitAt | undefined => unitsAt({ ...b, units: [a.u] }, sec / 60)[0];
    const down: { rec: Fallen; falls: Falls; home: { x: number; z: number } | null }[] = [];
    for (const a of this.units) {
      const cache = new Map<number, PartPose[]>();
      /* the poses at the second of a fall, by steps of 10 s while the unit moves or changes formation, of 2 min while it stands */
      const plan = this.plans.get(a.u.id)!;
      const busy = (t: number): boolean => plan.legs.some((l) => t >= l.move0 - DRILL.form - 10 && t <= l.move1 + DRILL.form + 10)
        || plan.recs.some((r) => t >= r.m * 60 && t <= r.m * 60 + DRILL.form + 10) || a.parts.some((q) => this.away(q, t) || !!this.outAt(q, t)?.over);
      const poseAt = (t: number): PartPose[] | null => {
        const step = busy(t) ? 10 : 120, key = Math.round(t / step) * step;
        if (cache.has(key)) return cache.get(key)!;
        const at = one(a, key);
        const r = at ? this.posesOf(a, at, key, 9999) : null;
        if (r) cache.set(key, r);
        return r;
      };
      a.parts.forEach((part, pi) => {
        part.falls.forEach((t, j) => {
          const ps = poseAt(t)?.[pi];
          if (!ps) return;
          const h = (q: number): number => hash11(part.row * 1.37 + j * 0.917 + q);
          const pose = ps.pose, alive = Math.max(1, Math.round(pose.alive * part.men));
          const form = (pose.blend ?? 0) > 0.5 && pose.formTo ? pose.formTo : pose.form;
          const yaw = (pose.blend ?? 0) > 0.5 && pose.yawTo !== undefined ? pose.yawTo : pose.yaw;
          const over = pose.over ? 1 - gone(seedOf(part.row, j), hash11, t - pose.volley!, Math.hypot(pose.toX!, pose.toZ!)) : (pose.blend ?? 0) > 0.5 ? 1 : 0;   // (L-128: on his way with the chain)
          const ox = over && (pose.toX ?? 0) * over, oz = over && (pose.toZ ?? 0) * over;
          /* (L-118: at his post, among the houses) */
          const nook = (pose.blend ?? 0) > 0.5 && pose.formTo ? pose.postTo : pose.post;
          const s = nook ? postAt(nook, Math.floor(h(0.1) * alive)) : slotOf(form, Math.floor(h(0.1) * alive), seedOf(part.row, j), (form === 'square' && pose.square?.count) || alive, { ...part.spec, crewPerGun: part.spec.crewPerGun ?? 8 });
          /* L-115: he falls where the wood has led him from his place */
          let off = 0;
          if (pose.wood && part.kind !== 'horse' && (form === 'line' || form === 'column')) { const tr = tornOf(s.x, s.z, part.row, seedOf(part.row, j), pose.wood[0], pose.wood[1], (part.spec.files * part.spec.fileSpacing) / 2, part.spec.fileSpacing); s.x += tr.x; s.z += tr.z; off = tr.z; }
          const deep = depthOf(form, alive, { ...part.spec, crewPerGun: part.spec.crewPerGun ?? 8 });
          /* a rider who falls alone (L-96) falls from his own horse, before the front rank or behind the last, and it stays; a horse that is hit breaks out of the ranks, forward or back, and comes down with him clear of them */
          const mounted = part.kind === 'horse', lone = mounted && alone(part.row, j), own = lone ? saddleOf(saddles(part.row, part.men), part.empty![j]!) : 0;
          const seat = lone ? slotOf(form, own, seedOf(part.row, own), alive, { ...part.spec, crewPerGun: 8 }) : null, tail = (Math.max(1, part.spec.ranks) - 1) * part.spec.rankSpacing;
          if (seat && ((pose.blend ?? 0) > 0.5 ? pose.flipTo : pose.flip)) seat.x = mirror(form, own, seat.x, { ...part.spec, crewPerGun: 8 });
          /* (L-124: who is hit behind a parapet goes down behind it) */
          const ahead = seat ? seat.rank === 0 : h(0.2) < 0.5 && !(part.seat && !part.seat.open) && !('kind' in s && s.kind === POST_KIND.low);
          let lx = seat ? seat.x + (h(0.8) - 0.5) * 0.9 : s.x, lz = s.z;
          if (mounted && form === 'line') lz = seat ? (ahead ? -2.6 - h(0.3) * 1.1 : tail + 2.2 + h(0.3) * 1.1) : ahead ? -3.6 - h(0.3) * 2.6 : tail + 3.4 + h(0.3) * 2.6;
          else if (mounted && form === 'open') lz = seat ? seat.z - 2.6 - h(0.3) * 1.1 : s.z - 3.6 - h(0.3) * 2.6;
          else if (mounted) { const q = seat ?? s; lz = q.z; lx = (q.x >= 0 ? 1 : -1) * ((Math.max(8, part.spec.columnFiles) * part.spec.fileSpacing) / 2 + (seat ? 1.6 : 3) + h(0.4) * 1.4); }
          else if (form === 'square') { const o = h(0.2) < 0.7 ? 1.4 + h(0.3) * 1.8 : -(2 * part.spec.rankSpacing - ('rank' in s ? s.rank : 0) * part.spec.rankSpacing + 0.8 + h(0.3)); lx = s.x + Math.sin(s.turn) * o; lz = s.z - Math.cos(s.turn) * o; }   // L-132: before his face or inside
          else if (nook) lz = s.z + (ahead ? -0.7 - h(0.3) * 0.6 : 0.8 + h(0.3) * 0.8);
          else if (form === 'line' || form === 'open' || form === 'crew') lz = (ahead ? -1.3 - h(0.3) * 1.5 : deep + 0.9 + h(0.3) * 1.5) + off;
          else lx = (s.x >= 0 ? 1 : -1) * ((part.spec.columnFiles * part.spec.fileSpacing) / 2 + 0.8 + h(0.4) * 1.2);
          /* L-132: a rider falls where he rode, not in the square his squadron parted round */
          let by = 0; if (pose.bout?.round) { by = rounded(lx, -lz - pose.bout.round.ahead, pose.bout.round.r + 1.5, lx >= 0).x; lx += by; }
          const c = Math.cos(yaw), sn = Math.sin(yaw), place = { x: pose.x + ox + c * lx - sn * lz, z: pose.z + oz + sn * lx + c * lz };
          if (this.onRoad(pose)) {
            /* he fell on the road of his column: where his comrades passed on; on the deck — by the bridge's foot, out of their way */
            const l = this.ways.lines[pose.way!]!;
            let q = onWay(l, pose.s!, part.spec, form, j, { x: lx, z: lz }), back = 0;
            while (q.y > -9000 && back < 400) q = onWay(l, pose.s! - (back += 10), part.spec, form, j, { x: lx, z: lz });
            place.x = q.x; place.z = q.z;
          }
          /* a man at foot comes out between two files */
          const from_ = seat ?? { x: s.x + (mounted ? 0 : part.spec.fileSpacing / 2), z: (form === 'line' ? (ahead ? 0 : tail) + off : s.z) + (mounted ? 0 : part.spec.rankSpacing / 2) }, out = by ? { x: from_.x + by, z: from_.z } : from_, road = this.onRoad(pose), home = road ? null : { x: pose.x + ox + c * out.x - sn * out.z, z: pose.z + oz + sn * out.x + c * out.z };
          const wide = mounted ? 1.6 : 2.6, rec: Fallen = {
            ...place, yaw: yaw + (h(0.5) - 0.5) * wide + (ahead ? 0 : Math.PI * (mounted && !lone || h(0.6) < 0.3 ? 1 : 0)),
            t, row: part.row, variant: ahead ? 1 : 0, seed: h(0.7), ...(lone ? { alone: true } : {}),
          };
          /* L-109: the way out of the ranks: before the front rank or behind the last, or to the side of a column */
          const aside = mounted ? form !== 'line' && form !== 'open' : !(form === 'line' || form === 'open' || form === 'posts' || form === 'crew'), way = form === 'square' && !mounted ? [(lx - s.x) * c - (lz - s.z) * sn, (lx - s.x) * sn + (lz - s.z) * c].map((v) => v / Math.max(0.1, Math.hypot(lx - s.x, lz - s.z))) : aside ? [c * Math.sign(lx || 1), sn * Math.sign(lx || 1)] : [-sn * Math.sign(lz || 1), c * Math.sign(lz || 1)];
          down.push({ rec, home, falls: { x: rec.x, z: rec.z, yaw: rec.yaw, t, dir: mounted && !lone ? 0 : ahead ? 1 : -1, outX: way[0]!, outZ: way[1]!, lot: (q) => h(1.7 + q * 0.413) } });
        });
      });
    }
    /* L-109: in the order they fell, each on ground of his own (shared/lying.ts); who lies farther off has come there himself: a horse that broke out of the
       ranks, a rider from his saddle (L-96), a man who left them wounded */
    const lying = new Lying(down.length); for (const q of this.stands) lying.stands(q.b, q.from, q.to);
    /* L-124: nor on the parapet of a work, nor under the feet of a man at his post */
    for (const o of this.forts.flatMap((f) => f.lines)) for (const f of o.faces) lying.stands(groundBlock((f.a.x + f.b.x) / 2 + f.nx * 1.8, (f.a.z + f.b.z) / 2 + f.nz * 1.8, Math.atan2(f.nx, -f.nz), f.len / 2 + 1, 2.4), -Infinity, Infinity);
    for (const a of this.units) { const p = this.plans.get(a.u.id)!; p.recs.forEach((r, i) => a.parts.forEach((part, k) => {
      const nook = this.manned.has(`${a.u.id}:${i}:${k}`) ? this.nooks.get(`${part.row}:${i}`) : undefined, q = this.laid.get(a)![i]![k]!, c = Math.cos(q.yaw), sn = Math.sin(q.yaw); if (!nook) return;
      for (let n = 0; n < part.men; n++) { const e = postAt(nook, n); lying.stands(groundBlock(q.x + c * e.x - sn * e.z, q.z + sn * e.x + c * e.z, q.yaw, 0.1, 0.1), r.m * 60, i < p.legs.length ? p.recs[i + 1]!.m * 60 : Infinity); }
    })); }
    const order = Float64Array.from(down, (q, i) => Math.round(q.rec.t * 16) * 131072 + i).sort();
    for (const n of order) {
      const { rec, falls, home } = down[n % 131072]!;
      Object.assign(rec, lying.lay(falls));
      const dx = (home?.x ?? falls.x) - rec.x, dz = (home?.z ?? falls.z) - rec.z, mounted = falls.dir === 0 || rec.alone;
      if (home && (mounted || Math.hypot(dx, dz) > ROOM.walks + 1.2)) { const from = packFrom(dx, dz); if (from) rec.from = from; }
      fallen.push(rec);
    }
    for (const l of this.ledger) if (l.side === this.wounded?.side) l.ceiling += again.length;
    fallen.push(...again);
    for (const l of this.ledger) l.fallen = (l.side === this.wounded?.side ? again.length : 0) + this.units.filter((a) => a.u.side === l.side).reduce((s, a) => s + a.parts.reduce((q, p) => q + p.falls.length, 0), 0);
    this.crowd.setFallen(fallen);
    this.fallen = fallen;
  }

  /** Sets every part's pose for the battle's second `sec`; returns the smoke of the volleys and shots still in the air near
   *  the eye (within `reach` metres). */
  update(sec: number, eye: THREE.Vector3, reach = 3200, now = unitsAt(this.b, sec / 60)): Emission[] {
    const g = this.g, here = this.atFrame;
    this.lastSec = sec;
    if (this.wades.length) {
      const ford = this.crowd.uniforms.uFord!.value as THREE.Vector4; ford.w = 0;
      for (const w of this.wades) { w.at(sec); if (w.mesh.visible) ford.set(w.middle.x, w.middle.z, w.middle.y, 1); }
    }
    if (this.wounded) { const there = this.wounded.of.tell(sec); this.wounded.rows.forEach((row, r) => this.crowd.set(row, { x: 0, z: 0, yaw: 0, form: 'open', gait: 'order', odometer: 0, alive: there ? 1 : 0, each: { of: this.wounded!.of, row: r } })); }
    here.clear();
    for (const x of now) here.set(x.u.id, x);
    const pts = now.map((x) => ({ x, p: g.toLocal(x.lat, x.lng) }));
    const out: Emission[] = [];
    let then: Map<string, UnitAt> | undefined;
    this.shots.length = 0;
    for (const a of this.units) {
      const at = here.get(a.u.id);
      if (!at) { for (const p of a.parts) this.crowd.set(p.row, { x: 0, z: 0, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 0 }); continue; }
      const c = g.toLocal(at.lat, at.lng);
      let enemy = Infinity;
      for (const q of pts) if (q.x.u.side !== a.u.side) enemy = Math.min(enemy, Math.hypot(q.p.x - c.x, q.p.z - c.z));
      const near = Math.hypot(c.x - eye.x, c.z - eye.z) < reach + 1500;
      const poses = this.posesOf(a, at, sec, enemy);
      /* L-99: how fast the colours near the eye have gone these four seconds: the cloth opens as they set off, and sinks when they stop */
      const flags = a.parts.some((p, k) => p.spec.colours && Math.hypot(poses[k]!.pose.x - eye.x, poses[k]!.pose.z - eye.z) < FLAG_NEAR);
      if (flags) then ??= new Map(unitsAt(this.b, (sec - 4) / 60).map((x) => [x.u.id, x]));
      const old = flags ? then?.get(a.u.id) : undefined, was = old ? this.posesOf(a, old, sec - 4, enemy) : null;
      let battery = -1, rounds: Rounds | undefined, stood: { from: number; to: number } | null = null;
      a.parts.forEach((p, k) => {
        const { pose, engaged, home } = poses[k]!, foot = p.kind === 'foot';
        let volley = !engaged || (foot && this.away(p, sec)) ? undefined : foot ? this.fired(p, sec) : this.beat(p, sec);
        if (p.kind === 'gun' || p.kind === 'crew') {
          /* L-110: which rounds about this beat are fired; the men serve the gun from the one to the next, whatever else has changed in the meantime */
          if (p.kind === 'gun') {
            const own = a.parts[k + 1]?.kind === 'crew' ? poses[k + 1]!.pose.stood : pose.stood;
            battery = k; stood = pose.stood && own ? { from: Math.max(pose.stood.from, own.from), to: Math.min(pose.stood.to, own.to) } : null;
            rounds = stood ? this.roundsAt(a, k, sec, stood) : undefined;
          }
          if (volley === undefined && rounds) volley = this.beat(p, sec);
          if (volley !== undefined) { const q = this.lies(a, p, pose, sec); pose.aim = { turn: q.turn, meet: q.meet }; }
          if (p.kind === 'crew') { pose.volley = this.beat(p, sec); pose.rounds = rounds; if (rounds) pose.gait = 'crew'; }
          else if (volley !== undefined) { pose.gait = 'fire'; pose.volley = -1e6; for (let n = 0; n < 3; n++) if (stood && this.shoots(a, k, volley - n * SHOT, stood)) { pose.volley = volley - n * SHOT; break; } }   // its last shot
        } else if (foot && engaged && home?.stays && !this.away(p, sec)) {
          /* L-111: most battalions fire by files; the volley they shoulder arms for before an attack is as it was */
          const q = this.fileFire(a, p, home.stays, sec);
          if (q) { pose.volley = q.at; pose.files = q.span; } else { volley = this.next(p, sec); if (volley !== undefined) pose.volley = volley; }
        } else if (volley !== undefined) pose.volley = volley;
        pose.fought = this.fought(a, p, sec);
        if (p.spec.colours) {
          const q = then && !!was && Math.hypot(pose.x - eye.x, pose.z - eye.z) < FLAG_NEAR ? was[k]!.pose : null, moves = pose.gait !== 'halt' && pose.gait !== 'fire' && pose.gait !== 'order' && pose.gait !== 'melee';
          pose.colours = { z: this.post(a, p, sec), v: (this.post(a, p, sec + 0.2) - this.post(a, p, sec - 0.2)) / 0.4, air: q ? Math.min(3, Math.hypot(pose.x - q.x, pose.z - q.z) / 4) : moves ? 1.2 : 0 };
        }
        this.crowd.set(p.row, pose);
        if (!near) return;
        const x = pose.x, z = pose.z;
        if (Math.hypot(x - eye.x, z - eye.z) > reach) return;
        if ((p.kind === 'skirm' || pose.post) && pose.gait === 'skirmish' && Math.hypot(x - eye.x, z - eye.z) < 900) { this.skirmSmoke(p, pose, sec, out); return; }
        if (foot) { this.squareSmoke(p, sec, out); if (engaged && home) this.volleys(p, home, pose.files ? { at: pose.volley!, span: pose.files } : undefined, sec, out); return; }
        if (volley === undefined || pose.gait !== 'fire' || p.kind !== 'gun') return;
        this.guns(p, x, z, pose.yaw, pose.flip ? -1 : 1, volley, sec, Math.max(120, enemy - Math.abs(p.oz)), out, (t) => (stood && this.shoots(a, battery, t, stood) ? this.lies(a, p, pose, t) : { turn: 0, meet: 0, range: null, masked: true }));
      });
    }
    return out;
  }

  /** L-99: where the colours of a battalion stand, m behind its front: in the front rank; under fire back
   *  level with the third, out of the way of the muskets; six paces ahead when it goes at the enemy (Règlement 1791, the firings and p. 245) */
  private post(a: ArmyUnit, p: Part, sec: number): number {
    const g = this.index.get(a) ?? -1, grid = this.engagedGrid[g], near = this.nearGrid[g], deep = (p.spec.ranks - 1) * p.spec.rankSpacing, ease = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
    const shut = this.shut.get(p), under = (m: number): number => (p.first && grid?.[m - this.gridFrom] && near![m - this.gridFrom]! < VOLLEY_RANGE && !shut?.[m - this.gridFrom] ? deep : POST.rank);
    /* each battalion at its own second of the minute it comes under fire in */
    const t = sec / 60 - p.seed * 0.8, M = Math.floor(t), rest = under(M - 1) + (under(M) - under(M - 1)) * ease(((t - M) * 60) / 7);
    /* it steps out before the battalion does («Bataillon en avant», then «Marche»), stays out when the attack checks or gives ground, and is back in time for the volley */
    const w = this.waves.get(p)?.find((e) => sec + 5 >= e.at && sec + 5 < e.to + 9);
    if (w) {
      let s = sec + 5 - w.at, k = 0;
      while (k < w.steps.length && s >= w.steps[k]!.t) s -= w.steps[k++]!.t;
      const out = (j: number): number => { const e = w.steps[j]?.do; return e === 'go' || e === 'check' || e === 'give' ? 1 : 0; }, far = out(k - 1) + (out(k) - out(k - 1)) * ease(s / Math.min(9, w.steps[k]?.t ?? 9));
      return rest + (POST.ahead - rest) * far;
    }
    const q = this.strikes.get(p)?.find((e) => e.mine && sec >= e.at && sec < e.at + e.out);
    return q ? rest - 2.2 * ease((sec - q.at) / 5) * ease((q.at + q.out - sec) / 5) : rest;
  }

  /* L-88: nobody fires all day long. A battalion fires for some minutes, then stands with its muskets at the shoulder, closes its ranks and waits: whether it
     fires at its n-th beat (ours: a little over half of the time, each in minutes of its own) */
  private fires(p: Part, n: number): boolean { const round = 20 + Math.floor(p.seed * 997) % 14; return (((n + Math.floor(p.seed * 7919)) % round) + round) % round < round * 0.55; }
  private away(p: Part, sec: number): boolean { return !!this.squares.get(p)?.some((q) => sec >= q.at - TUCK.ready && sec < q.to + TUCK.rests) || !!this.fights.get(p)?.some((q) => sec >= q.at && sec < q.to) || !!this.waves.get(p)?.some((q) => sec >= q.at && sec < q.to) || !!this.strikes.get(p)?.some((q) => (q.mine ? sec >= q.at && sec < q.at + q.out + CLASH + BACK_FOR + 5 : sec >= q.at + q.out - 2 && sec < q.at + q.out + CLASH + 3)); }
  /* whether it fires at its beat `t`: in a bout, on its place, with none of its own before it (L-120), and with the time to load before it goes at the enemy */
  private shot(p: Part, t: number): boolean { return this.fires(p, Math.round((t - p.seed * VOLLEY) / VOLLEY)) && !this.away(p, t) && !this.away(p, t + ALL_LOADED) && !this.masked(p, t); }
  /* the volley its muskets are at (shared/hold.ts): the last one, or from a little before it the first of a bout or the start of an attack, for which
     the ranks shoulder arms; undefined — nothing for long */
  private fired(p: Part, sec: number): number | undefined {
    const now = this.beat(p, sec), before = 1 - VOLLEY_AT.ready;
    for (let t = now; t > sec - VOLLEY_AT.over - VOLLEY_AT.late - 2; t -= VOLLEY) if (this.shot(p, t)) return t;
    if (now + VOLLEY - sec < before && this.shot(p, now + VOLLEY)) return now + VOLLEY;
    return this.next(p, sec);
  }
  /* the start of the attack it is about to make */
  private next(p: Part, sec: number): number | undefined { const soon = (q: { at: number }): boolean => q.at > sec && q.at - sec < 1 - VOLLEY_AT.ready; return this.waves.get(p)?.find(soon)?.at ?? this.strikes.get(p)?.find(soon)?.at; }
  /* L-111: the fire by files a battalion is at, about to begin or just done with (shared/filefire.ts): from when, and for how long till the drum. It lasts as long as the
     volleys of a bout would, while the battalion stands on its place under the enemy's eyes; none has less than FILES_LEAST s of it */
  private readonly bouts = new Map<Part, { from: number; to: number }>();
  private fileFire(a: ArmyUnit, p: Part, stays: { from: number; to: number }, sec: number): { at: number; span: number } | undefined {
    let run = this.bouts.get(p);
    if (!run || sec < run.from + 1 - VOLLEY || sec > run.to + VOLLEY) {
      const now = this.beat(p, sec); let from = [now, now - VOLLEY, now + VOLLEY, now - 2 * VOLLEY].find((t) => this.shot(p, t));
      if (from === undefined) return undefined;
      let to = from;
      while (this.shot(p, from - VOLLEY)) from -= VOLLEY;
      while (this.shot(p, to + VOLLEY)) to += VOLLEY;
      this.bouts.set(p, (run = { from, to }));
    }
    const g = this.index.get(a) ?? -1, grid = this.engagedGrid[g]!, near = this.nearGrid[g]!, shut = this.shut.get(p), hot = (m: number): boolean => (p.wall ? p.wall.hot?.[m] === 1 && p.wall.hot[m + 1] === 1 : grid[m] === 1 && !shut?.[m] && near[m]! < VOLLEY_RANGE && (near[m + 1] ?? 9999) < VOLLEY_RANGE);
    let first = Math.floor(sec / 60) - this.gridFrom, last = first;
    if (!hot(first)) return undefined;
    const lead = 2 - VOLLEY_AT.ready, minute = (m: number): number => (m + this.gridFrom) * 60;
    while (minute(first) + lead > run.from && hot(first - 1)) first--;
    while (minute(last + 1) - FILES_AFTER < run.to && hot(last + 1)) last++;
    const at = Math.max(run.from, stays.from + lead, minute(first) + lead + p.seed * 20), span = Math.min(run.to - 5, stays.to - FILES_AFTER, minute(last + 1) - FILES_AFTER) - at;
    return span >= FILES_LEAST && sec > at - lead && sec < at + span + FILES.rest + 13 ? { at, span } : undefined;
  }
  /* the battalion's volleys whose smoke still hangs: one cloud along its front for each, where it stood then */
  private volleys(p: Part, home: NonNullable<PartPose['home']>, files: { at: number; span: number } | undefined, sec: number, out: Emission[]): void {
    const life = 48, cloud = (t: number, x: number, z: number, yaw: number): void => {
      const fx = Math.sin(yaw), fz = -Math.cos(yaw);
      out.push({ t, x: x + fx * 1.5, y: this.height(x, z) + 1.5, z: z + fz * 1.5, yaw, width: p.front * this.whole(p, t), count: 14, size: 4.5, life, push: 2.5 });
    };
    if (p.wall) { this.wallSmoke(p, p.wall, files, sec, out); return; }
    if (home.stays) this.fileSmoke(p, home, files, sec, out);
    else for (let t = this.beat(p, sec); t > sec - life; t -= VOLLEY) if (this.shot(p, t)) cloud(t, home.x, home.z, home.yaw);
    for (const q of this.waves.get(p) ?? []) {
      if (sec < q.at || sec > q.to + life) continue;
      let from = q.at;
      for (const e of q.steps) { if (e.do === 'fire') for (let t = from + 4; t < from + e.t && t <= sec; t += VOLLEY) if (t > sec - life) cloud(t, home.x + Math.sin(home.yaw) * e.from, home.z - Math.cos(home.yaw) * e.from, home.yaw); from += e.t; }
    }
  }

  /* the ranks close up on those who are left, and so does their smoke */
  private whole(p: Part, t: number): number { return Math.max(0.1, 1 - countBy(p.falls, t) / Math.max(1, p.men)); }
  /* L-111: the smoke of the fire by files: at first a puff of every platoon where its fire has run to, from the right to the left; then here and there along the front. The last of it is gone
     by the time the battalion may leave its place: nothing of it vanishes at once */
  private fileSmoke(p: Part, home: { x: number; z: number; yaw: number }, q: { at: number; span: number } | undefined, sec: number, out: Emission[]): void {
    if (!q) return;
    const life = 44, s = p.spec, platoon = Math.max(4, Math.floor(s.columnFiles / 2)), fx = Math.sin(home.yaw), fz = -Math.cos(home.yaw), y = this.height(home.x, home.z) + 1.5;
    const run = platoon * FILES.step;
    for (let n = Math.max(0, Math.ceil((sec - life - q.at) / PUFF)); q.at + n * PUFF <= sec && n * PUFF < q.span + 3; n++) {
      const t = n * PUFF, h = hash11(p.seed * 61.3 + n * 0.731), front = p.front * this.whole(p, q.at + t), many = Math.max(1, Math.round((s.files * front) / p.front / platoon)), wide = front / many, aside = t < run ? (0.5 - (t + 0.5 * PUFF) / run) * wide : (h - 0.5) * wide;
      out.push({ t: q.at + t + 1.2 + h, x: home.x + fx * 1.5 - fz * aside, y, z: home.z + fz * 1.5 + fx * aside, yaw: home.yaw, width: front - wide, count: many, size: 2.9, life: Math.min(life, q.span + FILES_AFTER - 1.2 - h - t), push: 2.2 });
    }
  }

  /* L-117: the smoke of the fire from a wall, out of one gap and another, where their fire has run to */
  private wallSmoke(p: Part, w: NonNullable<Part['wall']>, q: { at: number; span: number } | undefined, sec: number, out: Emission[]): void {
    if (!q) return;
    const life = 40, every = 1.1, platoon = Math.max(4, Math.floor(p.spec.columnFiles / 2)), run = platoon * FILES.step, line = this.ways.lines[w.way]!, many = w.gaps.length;
    for (let n = Math.max(0, Math.ceil((sec - life - q.at) / every)); q.at + n * every <= sec && n * every < q.span + 3; n++) {
      const t = n * every, h = hash11(p.seed * 47.3 + n * 0.831), k = hash11(p.seed * 29.9 + n * 0.577);
      /* at first it runs from the right of every platoon to its left; then here and there */
      const at = Math.min(many - 1, Math.floor(t < run ? (Math.floor((k * many) / platoon) + 1 - Math.min(0.99, (t + h) / run)) * platoon : k * many)), m = line.at(FIRST + at * GAP);
      out.push({ t: q.at + t + 1.2 + h, x: m.x + Math.sin(m.yaw) * 1.6, y: m.y + 1.5, z: m.z - Math.cos(m.yaw) * 1.6, yaw: m.yaw, width: 0.8, count: 1, size: 2.4, life, push: 2.6 });
    }
  }

  /* ───────── L-105: what a battery fires at (shared/laying.ts) ───────── */
  /* the bodies on the field at every SEEN-th second, as a battery at x, z sees them: a unit is looked over once somebody has it within reach; the last few of these are kept */
  private readonly seen = new Map<number, { now: UnitAt[]; pts: { x: number; z: number }[]; got: Map<number, Mark[]> }>();
  private readonly wide = new Map<ArmyUnit, number>();
  private marks(j: number, x: number, z: number): Mark[] {
    let field = this.seen.get(j);
    if (!field) {
      const now = unitsAt(this.b, (j * SEEN) / 60), pts = now.map((q) => this.g.toLocal(q.lat, q.lng));
      if (this.seen.size > 12) this.seen.delete(this.seen.keys().next().value!);
      this.seen.set(j, (field = { now, pts, got: new Map() }));
    }
    const { now, pts, got } = field, out: Mark[] = [];
    now.forEach((q, i) => {
      const a = this.byId.get(q.u.id), c = pts[i]!;
      if (!a) return;
      let wide = this.wide.get(a);
      if (wide === undefined) this.wide.set(a, (wide = Math.max(0, ...a.parts.map((p) => Math.hypot(p.ox, p.oz) + p.front / 2))));
      if (Math.hypot(c.x - x, c.z - z) > LAY.far + wide + ASTRAY) return;
      let its = got.get(i);
      if (!its) {
        its = [];
        let enemy = Infinity;
        now.forEach((o, m) => { if (o.u.side !== q.u.side) enemy = Math.min(enemy, Math.hypot(pts[m]!.x - c.x, pts[m]!.z - c.z)); });
        for (const [k, { pose }] of this.posesOf(a, q, j * SEEN, enemy).entries()) {
          const p = a.parts[k]!;
          if (p.kind === 'crew' || p.kind === 'team' || !(pose.alive > 0)) continue;
          const l = (pose.blend ?? 0) > 0.5 && pose.formTo ? pose.formTo : pose.form;
          its.push({ id: p.row, x: pose.x, z: pose.z, half: p.kind === 'foot' && l !== 'line' && l !== 'posts' ? 15 : p.front / 2, side: a.u.side, worth: p.kind === 'skirm' ? 2.5 : p.kind === 'gun' ? 0.9 : 1 });
        }
        got.set(i, its);
      }
      out.push(...its);
    });
    return out;
  }
  private readonly aims = new Map<string, Aim | null>();
  /* its aim at its round `k` from where it stands now */
  private aimAt(a: ArmyUnit, p: Part, pose: UnitPose, k: number, most: number): Aim | null {
    const key = `${p.seed}:${k}:${Math.round(pose.x)}:${Math.round(pose.z)}:${pose.yaw.toFixed(2)}`;
    let q = this.aims.get(key);
    if (q === undefined) {
      if (this.aims.size > 2400) this.aims.clear();
      q = markOf(pose.x, pose.z, pose.yaw, a.u.side, p.seed, k, most, this.marks(Math.round(((k + p.seed) * SHOT) / SEEN), pose.x, pose.z));
      this.aims.set(key, q);
    }
    return q;
  }
  /* how its guns lie at a second of its stand, and how far its mark is: laid when it has been unlimbered, straight again before it is limbered up, and only while
     the enemy is in reach; behind the parapet of a work a gun turns less */
  private lies(a: ArmyUnit, p: Part, pose: UnitPose, sec: number): Lies {
    const k = Math.floor(sec / SHOT - p.seed), since = sec - (k + p.seed) * SHOT, most = this.laid.get(a)!.some((l) => { const q = l[a.parts.indexOf(p)]!; return !!q.seat && Math.hypot(q.x - pose.x, q.z - pose.z) < 1; }) ? LAY.work : LAY.open;
    const was = this.aimAt(a, p, pose, k, most), q = laying(was, since > LAY.from ? this.aimAt(a, p, pose, k + 1, most) : was, since), s = (v: number): number => { const u = Math.min(1, Math.max(0, v)); return u * u * (3 - 2 * u); };
    const up = s((sec - (pose.stood?.from ?? -Infinity)) / 14) * s(((pose.stood?.to ?? Infinity) - sec) / 14) * s((GUN_RANGE - 10 - this.enemyNear(a, sec)) / 90);
    return { turn: q.turn * up, meet: q.meet * up, range: was ? was.range : null, masked: !!was?.masked };
  }

  private readonly shot_ = new Map<string, boolean>();
  private readonly alone = new Map<ArmyUnit, TacticalBattle>();
  /* L-110: does the battery `k` of a unit fire at this beat of its own: the enemy is in reach, its own people are not in the way, and it stands here, its men about
     the guns (they come up later than the guns are unlimbered), long enough before the beat to have loaded and after it to run the guns up and load again.
     `stood` — from when to when they stand where they stand now */
  private shoots(a: ArmyUnit, k: number, beat: number, stood: { from: number; to: number }): boolean {
    if (stood.from > beat - 6 || stood.to < beat + SHOT + LATE) return false;
    const p = a.parts[k]!, near = this.nearestAt(a, beat);
    if (near >= GUN_RANGE) return false;
    const key = `${p.row}:${Math.round(beat)}`;
    let q = this.shot_.get(key);
    if (q === undefined) {
      if (this.shot_.size > 4000) this.shot_.clear();
      let one = this.alone.get(a); if (!one) this.alone.set(a, (one = { ...this.b, units: [a.u] }));
      const u = unitsAt(one, beat / 60)[0], gun = u ? this.posesOf(a, u, beat, near)[k] : null;
      q = !!gun?.engaged && !!gun.pose.stood && !this.lies(a, p, gun.pose, beat + 0.01).masked;
      this.shot_.set(key, q);
    }
    return q;
  }
  private roundsAt(a: ArmyUnit, k: number, sec: number, stood: { from: number; to: number }): Rounds | undefined {
    /* the round before matters to the guns that have not fired yet, the next one to men who are ready for it: neither is asked for sooner */
    const beat = this.beat(a.parts[k]!, sec), since = sec - beat, before = since < LATE + 0.01 && this.shoots(a, k, beat - SHOT, stood), now = this.shoots(a, k, beat, stood), next = since > READY - 1 && this.shoots(a, k, beat + SHOT, stood);
    return before || now || next ? { before, now, next } : undefined;
  }

  /* the last volley or shot: on this part's own beat (whole beats since the battle's midnight) */
  private beat(p: Part, sec: number): number {
    const every = p.kind === 'gun' || p.kind === 'crew' ? SHOT : VOLLEY;
    return Math.floor((sec - p.seed * every) / every) * every + p.seed * every;
  }

  /* each skirmisher's last shot, as the shader times it: a small cloud at his musket */
  private skirmSmoke(p: Part, pose: UnitPose, sec: number, out: Emission[]): void {
    const P = pose.cycle ?? 40, alive = Math.round(pose.alive * p.men), c = Math.cos(pose.yaw), s = Math.sin(pose.yaw), y0 = this.height(pose.x, pose.z) + 1.45;
    for (let m = 0; m < alive; m++) {
      const sd = Math.fround(seedOf(p.row, m));
      const t = sec + hash11(sd * 4.7) * P, k = Math.floor(t / P), shot = sec - (t - k * P) + 1.2;
      const when = shot <= sec ? shot : shot - P;
      if (sec - when > 22) continue;
      const own = pose.post && postAt(pose.post, m);
      if (own && own.kind > 4.5) continue;
      const sl = own ?? slotOf('open', m, sd, alive, { ...p.spec, crewPerGun: 8 }), turn = pose.yaw + (own ? own.turn : 0);
      const sp = [hash11(sd * 13.7 + k * 7.31) - 0.5, hash11(sd * 5.9 + k * 3.17) - 0.5];
      const roams = !own || own.kind < 0.5 ? 1 : 0, lx = sl.x + sp[0]! * 7 * roams, lz = sl.z + sp[1]! * 6 * roams;
      /* L-128: he does not fire while he goes over with his chain; and the smoke of a shot stays where he fired it */
      const g = pose.over ? 1 - gone(sd, hash11, when - pose.volley!, Math.hypot(pose.toX!, pose.toZ!)) : 0; if (g > 0 && g < 1) continue;
      const x = pose.x + c * lx - s * lz + (g && pose.toX! * g), z = pose.z + s * lx + c * lz + (g && pose.toZ! * g);
      out.push({ t: when, x: x + Math.sin(turn) * 1.2, y: own ? this.height(x, z) + 1.45 : y0, z: z - Math.cos(turn) * 1.2, yaw: turn, width: 0.8, count: 1, size: 2.2, life: 22, push: 3 });
    }
  }

  /** A battery's guns one by one: each fires on the battery's beat and 0–3 s after it (the very offset its flash takes in the
   *  crowd's shader), from its own muzzle, with its own cloud of smoke; the shots still in the air go to field3d/fire.ts. */
  private guns(p: Part, x: number, z: number, yaw: number, side: number, volley: number, sec: number, range: number, out: Emission[], lies: (t: number) => Lies): void {
    const beats = [0, 1, 2].map((q) => lies(volley - q * SHOT));   // L-105: how the guns lay at each of the rounds whose smoke is still there
    const n = p.men, sp = p.spacing ?? 18, c = Math.cos(yaw), s = Math.sin(yaw), life = 85;
    for (let m = 0; m < n; m++) {
      /* the gun's own numbers, as the GPU reads them (shared/gunners.ts) */
      const sd = gunSeed(p.row, m), off = lateOf(sd), j1 = hash11(sd * 91.7) - 0.5, j2 = hash11(sd * 37.3) - 0.5;
      const F = n, ox = side * (m - (F - 1) / 2) * sp + j1 * 0.14, oz = j2 * 0.13;
      const gx = x + c * ox - s * oz, gz = z + s * ox + c * oz;
      let t = volley + off, q = 0;
      if (t > sec) { t -= SHOT; q++; }
      for (; t > sec - life; t -= SHOT, q++) {
        const lay = beats[Math.min(q, 2)]!;
        if (lay.masked) continue;
        const yw = yaw + (hash11(sd * 13.1) - 0.5) * 0.05 + lay.turn + lay.meet * side * (m - (F - 1) / 2) * sp;
        const mx = gx + Math.sin(yw) * 1.55, mz = gz - Math.cos(yw) * 1.55, my = this.height(gx, gz) + 1.05;
        out.push({ t, x: mx, y: my, z: mz, yaw: yw, width: 1.5, count: 2, size: 8, life, push: 22 });
        if (sec - t <= SHOT_LIFE) {
          /* no two balls of one gun go the same way: windage, the lay of the hand (ours) */
          const n = ((Math.round((t - off) / SHOT) % 64) + 64) % 64, own = hash11(sd * 57.1 + n * 0.377), far = hash11(sd * 81.3 + n * 0.377);
          this.shots.push({ t, x: mx, y: my, z: mz, yaw: yw + (own - 0.5) * 0.024, range: (lay.range ?? range) * (0.92 + 0.16 * far), seed: sd + t * 0.001 });
        }
      }
    }
  }

  /** The men of a unit fallen by a second (for its card and the tests). */
  fallenBy(id: string, sec: number): number {
    const a = this.byId.get(id);
    return a ? a.parts.reduce((n, p) => n + countBy(p.falls, sec), 0) : 0;
  }

  /** The card's lines on the losses drawn: per side, the figure, its ceiling for the men drawn, and how many lie at nightfall. */
  ledgerNotes(): string[] {
    const name = (s: FactionId): string => (s === 'russia' ? 'русских' : s === 'coalition' ? 'войск Наполеона' : s);
    return [...(this.exodus ? [WOUNDED_NOTE] : []), ...(this.wades.length ? [FORD_NOTE] : []), ...this.ledger.map((l) => `Павших ${name(l.side)} к ночи на земле ${l.fallen.toLocaleString('ru-RU')}: потолок ${l.ceiling.toLocaleString('ru-RU')} — ${l.figure.toLocaleString('ru-RU')} («${l.what}») в доле нарисованных ${l.drawn.toLocaleString('ru-RU')} из ${l.strength.toLocaleString('ru-RU')} по наибольшей записи численности.`)];
  }

  of(id: string): ArmyUnit | undefined { return this.byId.get(id); }

  /** The man of a unit who keeps a thing (field3d/things.ts; task F-33, the author's word of 24 Dec 2026: a thing is on the man
   *  it belonged to, not on the grass): of the unit's parts of the kind asked for, the one that stands nearest to `near` — the
   *  thing's recorded place — and in it the flank man of the front rank (man № 0), where the crowd draws him now, the ground
   *  under him and his facing. `gun`: the gun of the unit's batteries nearest to that place. A unit of horse asked for a man on
   *  foot gives its rider, and the other way round. Null when the unit has no such part or none of its men stands (before it
   *  comes, after it has gone). A function of the battle's second alone; it reads what `inspect` reads and moves no one. */
  keeper(unitId: string, kind: 'foot' | 'horse' | 'gun', near?: { x: number; z: number }): { x: number; y: number; z: number; yaw: number; mounted: boolean } | null {
    return this.wearer(unitId, kind, near);
  }
  /** Where the men of a part stand at this second: one rule for the card, the thing taken from a man and the ball (hit.ts) — the unit's pose, the
   *  formation's slots, the way given to friends (drill.ts aside), the road under a column (crossing.ts), the houses of a town (shared/around.ts). */
  menOf(part: Pick<Part, 'row' | 'men' | 'spec'>): { form: Formation; alive: number; lines: Lines; pose: UnitPose; at: (m: number) => { x: number; z: number; y: number; yaw: number; rank: number } } | null {
    const pose = this.crowd.pose(part.row), spec = part.spec;
    if (!pose || !(pose.alive > 0)) return null;
    const alive = Math.max(1, Math.round(pose.alive * part.men)), late = (pose.blend ?? 0) > 0.5 && !!pose.formTo;
    const form = late ? pose.formTo! : pose.form, yaw = late && pose.yawTo !== undefined ? pose.yawTo : pose.yaw;
    const ox = pose.x + (late ? pose.toX ?? 0 : 0), oz = pose.z + (late ? pose.toZ ?? 0 : 0), c = Math.cos(yaw), sn = Math.sin(yaw);
    const lines = { ...spec, crewPerGun: spec.crewPerGun ?? 8 }, road = this.onRoad(pose) ? this.ways.lines[pose.way!]! : null, gun = form === 'line' && spec.kind === 'gun', party = partyOf(spec.colours);
    const at = (m: number): { x: number; z: number; y: number; yaw: number; rank: number } => {
      const served = spec.crewPerGun ? this.crowd.serving(part.row, m, this.lastSec) : null; if (served) return { ...served, y: -Infinity, rank: 0 };
      const own = form === 'posts' ? this.crowd.atPost(part.row, late, m, Math.fround(seedOf(part.row, m)), this.lastSec) : null;
      if (own) return this.crowd.byTrunk(part.row, form, { x: ox + c * own.x - sn * own.z, z: oz + sn * own.x + c * own.z, y: -Infinity, yaw: yaw + own.turn, rank: 0 });
      const seed = seedOf(part.row, m), sl = gun ? { x: (m - (alive - 1) / 2) * spec.fileSpacing, z: 0, rank: 0, turn: 0 } : slotOf(form, m, seed, (form === 'square' && pose.square?.count) || alive, lines);
      if (road) { const on = onWay(road, pose.s!, spec, form, m, sl); if (road.across) return { x: on.x, z: on.z, y: on.y, yaw: on.yaw, rank: sl.rank }; return this.crowd.byTrunk(part.row, form, { x: on.x, z: on.z, y: on.y, yaw: on.yaw, rank: sl.rank }); }
      const sx0 = madeWay(form, (late ? pose.flipTo : pose.flip) ? mirror(form, m, sl.x, lines) : sl.x, sl.z, alive, lines, party, pose.colours?.z ?? 0), torn = this.crowd.torn(part.row, form, sx0, sl.z, seed, this.lastSec), pressed = this.crowd.pressed(part.row, seed, sl.rank, this.lastSec), sx = sx0 + torn.x + (pressed?.x ?? 0), sz = sl.z + torn.z + (pressed?.z ?? 0);
      const w = aside(pose.formTo ? undefined : pose.gate, form, alive, lines, sx, sz, seed, spec.kind === 'horse');
      const ax = sx + w.x, az = sz + w.z + this.crowd.behind(part.row, late, form, sx, sz);
      const go = pose.over ? 1 - gone(seed, hash11, this.lastSec - pose.volley!, Math.hypot(pose.toX!, pose.toZ!)) : 0;   // L-128: on his way with his chain
      if (go > 0) return this.crowd.byTrunk(part.row, form, { x: ox + c * ax - sn * az + pose.toX! * go, z: oz + sn * ax + c * az + pose.toZ! * go, y: -Infinity, yaw: go < 1 ? Math.atan2(-pose.toX!, pose.toZ!) : yaw, rank: sl.rank });
      const x = ox + c * ax - sn * az, z = oz + sn * ax + c * az, laid = pose.aim ? this.crowd.aimed(part.row, m, x, z, this.crowd.behind(part.row, late, form, sx, sz)) : null;
      return this.crowd.byTrunk(part.row, form, { x: laid?.x ?? x, z: laid?.z ?? z, y: -Infinity, yaw: yaw + (laid?.by ?? 0) + torn.turn + (form === 'square' ? sl.turn : 0), rank: sl.rank });
    };
    return { form, alive, lines, pose, at };
  }
  /** The same man, and the crowd's own name for him — his unit's row and his number in it: the one drawn without the thing while the viewer has it
   *  in hand (crowd.ts `take`). */
  wearer(unitId: string, kind: 'foot' | 'horse' | 'gun', near?: { x: number; z: number }): { x: number; y: number; z: number; yaw: number; mounted: boolean; row: number; man: number } | null {
    const a = this.byId.get(unitId);
    if (!a) return null;
    const has = (k: Kind): boolean => a.parts.some((p) => p.kind === k);
    const want: Kind = has(kind) ? kind : kind === 'foot' && has('horse') ? 'horse' : kind === 'horse' && has('foot') ? 'foot' : kind;
    let best: { d: number; x: number; z: number; yaw: number; row: number; man: number; y: number } | null = null;
    for (const part of a.parts) {
      if (part.kind !== want) continue;
      const st = this.menOf(part);
      if (!st) continue;
      const { form, alive, lines, pose } = st, late = (pose.blend ?? 0) > 0.5 && !!pose.formTo, yaw = late ? pose.yawTo ?? pose.yaw : pose.yaw;
      /* every gun of a battery is looked at; of a battalion or a squadron — the men of its front rank who stand by the place, not
         its flank man: the flank company's skirmishers stand loose about him, and one must be able to walk up to the man (F-36) */
      const lx = near ? Math.cos(yaw) * (near.x - pose.x - (late ? pose.toX ?? 0 : 0)) + Math.sin(yaw) * (near.z - pose.z - (late ? pose.toZ ?? 0 : 0)) : 0;
      const men = want === 'gun' ? Array.from({ length: alive }, (_, k) => k) : near ? frontMen(form, alive, lines, lx) : [0];
      for (const k of men) {
        /* L-90: one who has lost his headgear has none to lend: the man after him */
        let m = k; if (want !== 'gun') while (m + 1 < alive && (marksOf(seedOf(part.row, m), pose.fought ?? 0).hatless || this.crowd.emptySaddle(part.row, m))) m++;
        const { x, z, y, yaw: to } = st.at(m);
        const d: number = near ? Math.hypot(x - near.x, z - near.z) : best ? Infinity : 0;
        if (!best || d < best.d) best = { d, x, z, yaw: to, row: part.row, man: m, y };
      }
      if (!near && best) break;
    }
    return best ? { x: best.x, y: Math.max(this.height(best.x, best.z), best.y), z: best.z, yaw: best.yaw, mounted: want === 'horse', row: best.row, man: best.man } : null;
  }

  /** L-122: one of the wounded who go through the town, touched: what he does, whence and whither */
  private hurtAt(origin: THREE.Vector3, dir: THREE.Vector3, sec: number, before: number): FigureCard | null {
    const w = this.wounded; if (!w) return null;
    const d2 = dir.x * dir.x + dir.z * dir.z; let best: { t: number; row: number; role: number; sat: number } | null = null;
    for (let r = 0; r < w.of.rows; r++) for (let m = 0; m < w.of.men; m++) {
      const q = w.of.goes(r, m, sec); if (!q) continue;
      const t = ((q.x - origin.x) * dir.x + (q.z - origin.z) * dir.z) / d2; if (t <= 0 || t >= Math.min(before, best?.t ?? Infinity)) continue;
      const y = Math.max(this.height(q.x, q.z), q.y), py = origin.y + dir.y * t, lies = q.role === ROLE.carried, h = lies ? 1.15 : 1.85 - 0.8 * q.sat;
      if (Math.hypot(origin.x + dir.x * t - q.x, origin.z + dir.z * t - q.z) < (lies ? 0.6 : 0.35) && py > y + (lies ? 0.6 : -0.1) && py < y + h) best = { t, row: r, role: q.role, sat: q.sat };
    }
    if (!best) return null;
    const who = best.sat > 0.5 ? 'раненый, сел у стены отдохнуть' : best.role === ROLE.held ? 'раненый, его ведёт товарищ' : best.role === ROLE.holds ? 'ведёт раненого товарища' : best.role === ROLE.carried ? 'раненый, его несут на двух ружьях' : best.role >= ROLE.first ? 'несёт раненого' : 'раненый, идёт сам';
    return { title: 'Раненые Смоленска', lines: [
      { label: 'Кто', text: who }, { label: 'Откуда', text: w.whose[best.row]!.u.name }, { label: 'Путь', text: 'от Малаховских ворот через город и мост в дома за Днепром' },
      { label: 'Очевидец', text: '«…такая густая масса раненых» — принц Евгений Вюртембергский, «Мемуары»' },
    ], provenance: [], note: WOUNDED_NOTE };
  }
  /** The figure a ray from the eye meets first (men within 250 m of the eye), and what the paused field's card says of it: the
   *  unit, its strength and the source, the plate its dress is drawn from (a sample of its arm, not the unit's own) with the
   *  edition, the weapon's record, the men it has lost by this second (a reconstruction under the documented losses). */
  inspect(origin: THREE.Vector3, dir: THREE.Vector3, sec: number): FigureCard | null {
    const d2 = dir.x * dir.x + dir.z * dir.z;
    if (d2 < 1e-9) return null;
    let best: { t: number; a: ArmyUnit; part: Part; man: number; x: number; z: number } | null = null;
    for (const a of this.units) for (const part of a.parts) {
      const pose = this.crowd.pose(part.row), spec = part.spec;
      if (!(pose.alive > 0) || Math.hypot(pose.x - origin.x, pose.z - origin.z) > 250 + part.front) continue;
      const st = this.menOf(part)!;
      const r = spec.kind === 'horse' ? 0.75 : spec.kind === 'gun' ? 1.2 : 0.35, h = spec.kind === 'horse' ? 2.6 : spec.kind === 'gun' ? 1.6 : 1.85;
      for (let m = 0; m < st.alive; m++) {
        const { x, z, y: deck } = st.at(m);
        const t = ((x - origin.x) * dir.x + (z - origin.z) * dir.z) / d2;
        if (t <= 0 || (best && t >= best.t)) continue;
        const px = origin.x + dir.x * t, pz = origin.z + dir.z * t, py = origin.y + dir.y * t, y = Math.max(this.height(x, z), deck);
        if (Math.hypot(px - x, pz - z) < r && py > y - 0.1 && py < y + h) best = { t, a, part, man: m, x, z };
      }
    }
    const hurt = this.hurtAt(origin, dir, sec, best?.t ?? Infinity); if (hurt) return hurt;
    if (!best) return null;
    const { a, part } = best, u = a.u, ix = this.ix;
    /* the card says the story in short lines; the editions, pages and marks, and what of it is ours, are behind «Источник»
       (решение автора проекта 8 декабря 2026 г.) */
    const empty = part.kind === 'horse' && this.crowd.emptySaddle(part.row, best.man);
    const what = part.kind === 'gun' ? 'орудие батареи' : part.kind === 'crew' ? 'прислуга батареи' : part.kind === 'team' ? 'упряжка орудия' : part.kind === 'skirm' ? 'стрелок' : empty ? 'лошадь без всадника' : part.kind === 'horse' ? (part.loose || part.wears?.plate.arm === 'cossacks' ? 'казак' : 'всадник') : u.arm === 'militia' ? 'ратник ополчения' : 'пехотинец';
    const lines: { label: string; text: string }[] = [], provenance: Provenance[] = [], notes: string[] = [];
    lines.push({ label: 'Кто', text: `${what} · ${a.parts.indexOf(part) + 1}-я из ${a.parts.length} частей на земле` });
    if (empty) {
      lines.push({ label: 'Седло пусто', text: 'всадник выбыл, а лошадь держит своё место в строю' });
      notes.push('Лошадь без всадника — реконструкция по свидетельству очевидца Бородина: лошади «ещё долго проделывали в строю все движения, когда их всадники были убиты» (L. Roth von Schreckenstein. Die Kavallerie in der Schlacht an der Moskwa. Münster, 1855, с. 101, прим. 71, перевод редакции).');
    }
    if (part.kind === 'team') notes.push('Упряжка: четыре лошади, ездовой на левой лошади каждой пары — реконструкция.');
    if (a.source) { lines.push({ label: 'Численность', text: `${a.source.men.toLocaleString('ru-RU')} — ${a.source.what}` }); provenance.push(a.source.provenance); }
    else { lines.push({ label: 'Численность', text: `около ${a.men.toLocaleString('ru-RU')} — по уровню части` }); notes.push('Численность: записи этой части в пакете нет — условная схема по уровню части (корпус — 16 батальонов по 500, дивизия — 8…).'); }
    if (a.whole) { lines.push({ label: 'В составе', text: `${a.whole.name}: ${a.whole.men.toLocaleString('ru-RU')} — ${a.whole.what}` }); provenance.push(a.whole.provenance); }
    if (part.wall) { const o = part.wall.leaves, off = !!o && this.lastSec > o.off; lines.push({ label: 'Место', text: off ? (this.lastSec < o.came ? 'сошёл со стены, идёт за Днепр' : 'за Днепром, на дороге') : 'на стене, у промежутка между зубцами' }); notes.push(off ? DOWN_NOTE : WALL_NOTE); }
    if (this.wades.some((w) => w.mesh.visible && Math.hypot(best.x - w.middle.x, best.z - w.middle.z) < 70) && this.g.waterAt(best.x, best.z) > EDGE) { lines.push({ label: 'Место', text: 'в реке: идёт вброд, вода по пояс' }); notes.push(FORD_NOTE); }
    /* L-124: in a work */
    const inWork = part.seat && !part.seat.open && part.kind !== 'team' && this.crowd.over(best.x, best.z) > 0.4, mans = part.kind === 'foot' && [...this.manned.keys()].some((k) => k.startsWith(`${a.u.id}:`) && k.endsWith(`:${a.parts.indexOf(part)}`)) && this.crowd.pose(part.row)?.form === 'posts';
    if (inWork) lines.push({ label: 'Место', text: 'в укреплении, на площадке за бруствером: перед стволом он срезан ниже' });
    else if (mans) lines.push({ label: 'Место', text: this.crowd.over(best.x, best.z) > 0.4 ? 'на ступени за бруствером: отсюда стреляют поверх него' : 'в резерве укрепления, за его спиной' });
    if (inWork || mans) notes.push(WORK_NOTE);
    const before = part.kind === 'foot' && best && this.crowd.pose(part.row)?.form === 'line' && this.enemyNear(a, this.lastSec) < VOLLEY_RANGE ? this.shut.get(part)?.[Math.floor(this.lastSec / 60) - this.gridFrom] : 0;
    if (before) lines.push({ label: 'Огонь', text: `ждёт приказа: впереди ${OWN_WORDS[before - 1]}, стрелять некуда` });
    /* L-132 */
    const held = part.kind === 'skirm' ? part.bat && this.crowd.pose(part.bat.row) : this.crowd.pose(part.row), square = !!held && (held.form === 'square' && !held.formTo), round = held?.bout?.round;
    if (part.kind === 'foot' && square) lines.push({ label: 'Строй', text: 'каре: четыре стороны лицом наружу, внутри знамя и офицеры — против конницы' });
    else if (part.kind === 'foot' && held?.formTo === 'square') lines.push({ label: 'Строй', text: 'строится в каре: идёт конница' });
    else if (part.kind === 'skirm' && square) lines.push({ label: 'Строй', text: 'рота стрелков укрылась внутри каре своего батальона' });
    else if (part.kind === 'horse' && round) lines.push({ label: 'Атака', text: 'на каре: лошади не идут на штыки, эскадрон обтекает его справа и слева' });
    if (part.kind === 'horse' ? round : square || held?.formTo === 'square') notes.push(SQUARE_NOTE);
    if (part.kind === 'foot' && part.spec.officers) {
      lines.push({ label: 'Офицеры', text: `по ${part.spec.officers / 6 * 3} офицеров и унтер-офицеров при батальоне: капитан — на правом фланге роты, поручики и сержанты — за третьей шеренгой` });
      notes.push(`Офицеры и унтер-офицеры: места в строю — по французскому уставу 1 августа 1791 г., с. 8–9 (поручик и подпоручик — в двух шагах за третьей шеренгой, фельдфебель — за правым флангом второго отделения, сержанты держат ружьё в правой руке). Реконструкция: одна рота на ${COMPANY} человек; шпага, шарф и эполеты офицера; цвет шарфа таблицы мундиров не называют — он дан нейтральным тоном.`);
    }
    if (part.spec.kind === 'foot') {
      const s = part.spec, cm = Math.round(statureOf(best.man, Math.fround(seedOf(part.row, best.man)), s, (s.officers ?? 0) > 5, s.lip?.right && onRight(best.man, s) ? HEIGHTS.frGrenadiers : s.height) * FIGURE);
      lines.push({ label: 'Рост', text: `${cm} см без сапог` });
      if (s.lip?.right && onRight(best.man, s)) lines.push({ label: 'Рота', text: 'гренадерская, на правом фланге батальона' });
      notes.push(HEIGHT_NOTE, LIP_NOTE);
      const now = this.crowd.pose(part.row);
      if (now?.gait === 'order' && !now.formTo && hotOf(now.loose ?? 0) > 0.5) {
        lines.push({ label: 'Под огнём', text: 'строй ждёт приказа. «Почти каждый солдат провожает ядро глазами» — И. Т. Радожицкий, «Походные записки артиллериста»' });
        notes.push(WAIT_NOTE);
      }
    }
    if (part.kind === 'foot') { const told = coloursTold(part.spec.colours, a.u, Number(this.b.date.start.slice(0, 4))); if (told) { lines.push({ label: 'Знамёна', text: told.text }); notes.push(told.note); } }
    const served = part.kind === 'gun' || part.kind === 'crew' || part.kind === 'team', plate = served ? a.crew : part.wears?.plate ?? a.plate;
    if (plate) {
      const dress = plate.parts.filter((x) => ['coat', 'collar', 'cuffs', 'lapels', 'trousers', 'headgear'].includes(x.part)).map((x) => x.text).slice(0, 4).join('; ');
      /* on the card the plate's name and the first of what it says, in one breath; the whole reading under «Источник» */
      const short = dress.length > 110 ? `${dress.slice(0, dress.lastIndexOf(' ', 108))}…` : dress;
      lines.push({ label: 'Мундир', text: `по листу «${workName(plate.name)}»${short ? `: ${short}` : ''}` });
      if (dress.length > 110) notes.push(`Мундир по листу: ${dress}.`);
      provenance.push(plate.provenance);
      notes.push(`Мундир: лист «${plate.name}» (${plate.army}, ${plate.year}) — ${part.wears?.own && !served ? 'форма этого полка' : 'образец рода войск, не форма именно этой части'}. Чего лист не называет (ранец, чепрак, этишкет, шарф офицера), — нейтральный тон: реконструкция.`);
      if (!served && part.wears?.instead === 'dragoon') notes.push('Листа драгун в альбоме этой стороны нет: покрой взят с листа кирасир, кирасы на драгуне нет — реконструкция.');
      if (!served && part.wears?.hat) notes.push(`О каске этот лист молчит: она взята с листа «${workName(part.wears.hat.name)}», гребень тёмный — реконструкция. Красным гребнем карабинеры и отличались от кирасир (Музей армии, Париж, инв. 5077 I).`);
      if (plate.drawing.body === 'kaftan') notes.push(`Бороды у большей части людей${part.spec.pike ? ', длина пики и цвета кушаков' : ''} — реконструкция: лист их не описывает.`);
    } else notes.push('Мундир: образца для этой части в альбоме пакета нет — сукно, кожа и металл даны нейтральными тонами (реконструкция).');
    const kinds = served ? ['cannon', 'unicorn'] : part.kind === 'foot' && plate?.drawing.weapon === 'lance' ? [] : part.kind === 'horse' ? (plate?.drawing.weapon === 'lance' ? ['lance'] : ['sword', 'sabre']) : ['musket'];
    const arm = [...ix.equipment.values()].find((e) => kinds.includes(e.kind) && e.sides.includes(u.side));
    if (arm) { lines.push({ label: 'Оружие', text: `«${arm.name}»${arm.year ? `, ${arm.year}` : ''}` }); provenance.push(arm.provenance); }
    lines.push({ label: 'Выбыло к этой минуте', text: `${this.fallenBy(u.id, sec).toLocaleString('ru-RU')} из ${(a.men + a.gunners).toLocaleString('ru-RU')}` });
    notes.push('Выбывшие — реконструкция под документированными потерями стороны: не больше нижней из цифр потерь за сражение.');
    return { title: u.name, lines, provenance, note: notes.join(' ') };
  }

  /* ── board F-40 (lane F's addition; nothing above is changed by it): the viewer's own shot ── */
  /** the fallen of the day as they were given to the crowd, and the falls the viewer's shots have brought forward */
  private fallen: Fallen[] = [];
  private readonly brought: { part: Part; j: number; t: number; rec: Fallen; was: Fallen | null }[] = [];
  /** A man of the ranks (the part's `row`) is hit at the battle's second `sec` and falls at `at`. One of the falls his part was
   *  still to have this day is brought forward to this second and this place: the part loses its man now, not later, and the
   *  day's losses are what they were. False when the part has no fall left to give — then nothing is changed. */
  strike(row: number, at: { x: number; z: number; yaw: number }, sec: number): boolean {
    let part: Part | undefined;
    for (const a of this.units) { part = a.parts.find((p) => p.row === row); if (part) break; }
    if (!part) return false;
    const j = countBy(part.falls, sec);
    if (j >= part.falls.length) return false;
    const t = part.falls[j]!, found = this.fallen.find((f) => f.row === row && f.t === t);
    const rec: Fallen = found ?? { x: at.x, z: at.z, yaw: at.yaw, t: sec, row, variant: 1, seed: hash11(row * 1.37 + j * 0.917 + 0.7) };
    this.brought.push({ part, j, t, rec, was: found ? { ...found } : null });
    part.falls[j] = sec;
    if (found) Object.assign(found, { x: at.x, z: at.z, yaw: at.yaw, t: sec });
    else this.fallen.push(rec);
    if (found?.from) found.from = 0;   // he falls where he was hit, not on his way from another place (L-96)
    this.crowd.setFallen(this.fallen);
    return true;
  }
  /** The viewer's hits undone, the last first: the day runs as its records have it. True when there was something to undo. */
  unstrike(): boolean {
    if (!this.brought.length) return false;
    for (let b = this.brought.pop(); b; b = this.brought.pop()) {
      b.part.falls[b.j] = b.t;
      if (b.was) Object.assign(b.rec, b.was);
      else { const i = this.fallen.indexOf(b.rec); if (i >= 0) this.fallen.splice(i, 1); }
    }
    this.crowd.setFallen(this.fallen);
    return true;
  }
}
