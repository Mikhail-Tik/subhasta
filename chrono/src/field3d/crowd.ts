/* field3d/crowd.ts — every soldier on the field, drawn and moved by the GPU.

   A unit (a battalion, a squadron, a battery, a company of skirmishers) is one row of a small float texture: where it stands,
   which way it faces, its formation and the one it is changing into, its gait, how far it has walked, how many of its men still
   stand, when it last fired. Each figure on the screen is an instance that knows only its unit and its place in the ranks; the
   vertex shader reads the unit's row and works out the rest. So the CPU writes a few numbers per unit per frame, and a hundred
   thousand men walk in a handful of draw calls.

   What the shader does with a man, all of it a function of the battle's time:
     · his place: in line (by files, so that when men fall the files close towards the centre), in the attack column (ranks of a
       division, a gap of three paces after every three ranks), in the column of route (eight abreast, the ranks opened), in
       open order (pairs, staggered), round a gun; a small error of his own in every place;
     · a change of formation: every man walks from his old place to his new one at about the ordinary step, turning to where he
       goes and back to the front, setting off a moment after his neighbour;
     · the legs: each foot is set on the ground and stays there while the body passes over it, then swings forward — the hip
       and the knee are found for it (two bones, solved per vertex); the step's phase is the distance walked over the length of
       the step, so the feet never slide. In close order the men keep step; on the road («pas de route») each walks his own;
     · the horse: the walk in four beats, the trot in diagonal pairs, the gallop and the charge with the hind pair leading,
       each hoof planted while it bears and the knee or the hock bent to reach the ground;
     · the musket at the shoulder, levelled for the charge, raised to fire, rammed; a skirmisher's own rhythm of firing,
       loading and moving to a new spot;
     · the fallen: a separate set of figures, each where a man fell and when (field3d/losses.ts), going down in under a second
       and lying there for the rest of the day.

   Detail by distance: near units get the full figure, farther ones a simpler figure, farther still a flat figure drawn by the
   fragment shader, the farthest an upright block of files. Colours come from the unit's palette row; a colour the source does
   not name is drawn as an uncoloured engraving, hatched, never guessed. */
import * as THREE from 'three';
import { AIR_GLSL, airUniforms, NEUTRAL } from './common';
import { napGlsl, napMain } from './shared/nap';
import { B, BEARD, BEARDED, MOUSTACHE, OWN_SASH, WORN, type Worn, type Cut, cutKey, type Headgear, GUN, HORSE, JOINT, LIMBER, P, PARTS, PLAIN, TEAM, Builder, gun, horseAndRider, horseBody, infantryman, officer, teamHorse } from './geometry';
import { Around, AROUND_GLSL, type Rest, stepOf } from './shared/around';
import type { Block } from './shared/elbowroom';
import { Rise, RISE_GLSL } from './shared/banquette';
import { BEND, HIDE, hidden, POST_FROM, POST_KIND, postAt, type Posted, PostRows, POSTS_GLSL } from './shared/posts';
import { gone, NOMAN_GLSL } from './shared/noman';
import { EACH_GLSL, type Wounded } from './shared/wounded';
import { type Fray, frayed, frayGlsl, FRAY_MOST, FRAY_WIDE, packFray, tornLeft } from './shared/fray';
import { packShade, type Shade, TORN, TORN_BACK, TORN_GLSL, TORN_MOST, tornOf } from './shared/torn';
import { type TreeList, Woods, WOODS_GLSL } from './shared/woods';
import { type Height, HEIGHTS, packHeight, STATURE_GLSL } from './shared/stature';
import { type Lip, packLip, WHISKERS_GLSL } from './shared/whiskers';
import { HAIR_GLSL, ROAD, WORN_GLSL, wornMain } from './shared/worn';
import { DRESS_GLSL } from './shared/dressing';
import { FILES_GLSL } from './shared/filefire';
import { HOLD_GLSL, VOLLEY_AT } from './shared/hold';
import { ROUND, SQUARE_GLSL } from './shared/square';
import { type Banner, madeWay, packColours, partyOf, PARTY_GLSL } from './shared/colours';
import { bearer, BEARER_VS, blankSheet, CLOTH_FS, clothSheet } from './shared/banner';
import { ROOM } from './shared/lying';
import { ASTRIDE, DOWNED_GLSL, LAIN_GLSL, packSaddles, riderless, RIDER_GLSL, RIDERLESS_GLSL, saddles, type Saddles } from './shared/riderless';
import { HIND, STANDING_GLSL } from './shared/standing';
import { type Down, LOOKS, NEIGHBOUR, PASSES, STARTLE_GLSL } from './shared/startle';
import { aboutGun } from './shared/laying';
import { SIT_GLSL } from './shared/sitting';
import { UNDERFIRE_GLSL, WAITS_GLSL } from './shared/underfire';
import { easeOf, gunnerAt, GUNNERS_GLSL, crewSheet, gunSeed, packRounds, POSTS, readyAt, roundAt, type Rounds, SERVE_GLSL, withTrail } from './shared/gunners';
import { type Bout, bouted, extentOf, GATE, gateOf, hash11, mirror, packGate, type Gate, LED, led, MIX, OPEN, oslotOf, packStray, press, slotOf, stray, unpackStray, type Lines } from './drill';
import { GUN_STEP, gunOnWay, lengthOnWay, onWay, WAY_GLSL, FILING_GLSL, Ways } from './crossing';
import { LIMB_GLSL } from './shared/walk';
/** The shader's hash, on the CPU (field3d/drill.ts): so the smoke of a gun leaves its muzzle at the instant the shader fires it. */
export { hash11 };

export type Formation = 'line' | 'column' | 'square' | 'open' | 'posts' | 'march' | 'crew' | 'team' | 'escort';
export type Gait = 'halt' | 'march' | 'quick' | 'charge' | 'fire' | 'crew' | 'order' | 'skirmish' | 'melee' | 'back';
export const FORM: Record<Formation, number> = { line: 0, column: 1, square: 2, open: 3, /* L-118: each at his post among the houses, in open order for the figures */ posts: 3, march: 4, crew: 5, team: 6, escort: 7 };
/** L-78: how long the way back from a hand-to-hand is walked, s; then the men turn to the front again */
export const BACK_FOR = 130;
/** and how long the lines stand point to point, s */
export const CLASH = 65;
export const GAIT: Record<Gait, number> = { halt: 0, march: 1, quick: 2, charge: 3, fire: 4, crew: 5, order: 6, skirmish: 7, /* L-78: hand to hand; and back from it, every man turned for himself (between the quick step and the charge: he walks) */ melee: 8, back: 2.25 };

export interface UnitSpec {
  id: string;
  name: string;
  kind: 'foot' | 'horse' | 'gun';
  /** men (or horses, or guns) drawn — the unit's strength, one figure a man */
  men: number;
  /** the line: files across and ranks deep, the spacing of files and ranks in metres (by the army's regulation) */
  files: number;
  ranks: number;
  fileSpacing: number;
  rankSpacing: number;
  /** the attack column's frontage in files */
  columnFiles: number;
  /** crew per gun (a crew unit: its `files` is the number of guns) */
  crewPerGun?: number;
  palette: number;
  headgear: Headgear;
  cuirass?: boolean;
  lance?: boolean;
  /** a pike in a foot soldier's hands instead of the musket */
  pike?: boolean;
  calibre?: 'heavy' | 'light';
  /** the cut of the coat by the plate (lapels, epaulettes, a plume): drawn by the hero figure */
  cut?: Cut;
  /** a gun's team: four horses to a gun in two pairs behind its limber, a driver on each near horse (`files` the guns) */
  team?: boolean;
  /** officers on foot drawn with the unit in close order (three to a company: its captain and two file closers); they are
   *  figures over the count of `men` and are shown near the eye only */
  officers?: number;
  /** L-99: the battalion's colours (shared/colours.ts): their bearers and guards are counted after the officers, over `men` */
  colours?: readonly Banner[];
  /** L-101: how tall its men are (shared/stature.ts) */
  height?: Height;
  /** L-102: who of them wears a moustache (shared/whiskers.ts) */
  lip?: Lip;
  /** a man's step in metres (a horse's: its whole stride, all four feet) */
  stride: number;
}

export interface UnitPose {
  x: number;
  z: number;
  /** facing, radians clockwise from north */
  yaw: number;
  form: Formation;
  formTo?: Formation;
  /** 0 = `form`, 1 = `formTo` */
  blend?: number;
  /** the new formation's facing and where its centre stands, relative to (x, z) — when they are not the old ones */
  yawTo?: number;
  toX?: number;
  toZ?: number;
  /** how long the change of formation takes, s (the men walk to their new places within it) */
  span?: number;
  /** the files counted from the left, not from the right (before and after a change): a battery or a squadron that turns about
   *  keeps every gun and every horse on its own side of the field */
  flip?: boolean;
  flipTo?: boolean;
  gait: Gait;
  /** metres walked so far: the legs keep step with it */
  odometer: number;
  /** the share of the men still standing, 0..1 */
  alive: number;
  /** the time (s) the last volley or shot began */
  volley?: number;
  /** L-111: from `volley` on the battalion fires by files, each man for himself, for so many seconds (shared/filefire.ts); none — it fires by volleys */
  files?: number;
  /** the length of a step at this gait, when it is not the unit's usual pace (a horse at the trot, at the gallop) */
  stride?: number;
  /** L-110: a crew's rounds about the beat `volley` (shared/gunners.ts) */
  rounds?: Rounds;
  /** L-116: it waits in a wood, and its men sit down: for how long it has waited and until when all must be up, s (shared/sitting.ts) */
  sits?: { since: number; till: number };
  /** L-90: how much of the day's fire it has behind it, 0…1 (shared/worn.ts powderAfter()) */
  fought?: number;
  /** L-75: where it stands at rest, in `form` and in `formTo`: among the houses of a town its files go round them (shared/around.ts) */
  rest?: Rest; restTo?: Rest;
  /** L-118: in the form 'posts': the post of each man among the houses (shared/posts.ts), in `form` and in `formTo` */
  post?: Posted; postTo?: Posted;
  /** L-122: each of its men goes by himself (shared/wounded.ts): whose hours they are, and which of its rows; the crowd must have been told of them (follow()) */
  each?: { of: Wounded; row: number };
  /** L-115: how much wood there is about it, at the left end of its front and at the right, 0…1 (shared/torn.ts) */
  wood?: Shade;
  /** L-132: in square, or on its way into it or out of it: how many stood in the ranks when it was formed; while it stands — from when to when its first rank has the bayonets down, and the
   *  second its third rank fires (the second rank fires at `volley`) */
  square?: { count: number; from: number; till: number; second: number };
  /** L-129: it is hand to hand, or on its way to it or from it: how the fight moves its men (shared/fray.ts) */
  fray?: Fray;
  /** each man in his own step (the route step), not in the cadence of the ranks */
  free?: boolean;
  /** L-77: how far the ranks have lost their dressing, and how far the body has come apart, 0…1 (drill.ts stray()) */
  loose?: number;
  scatter?: number;
  /** L-77: how far the wounded may be from their line, 0…1 (drill.ts led()), and whether the body is about to move */
  leave?: number;
  last?: boolean;
  /** a skirmisher's own round of firing, loading and moving on, s */
  cycle?: number;
  /** L-128: the chain goes over to this place from another one, `toX`, `toZ` m off, from the second `volley` on (shared/noman.ts) */
  over?: boolean;
  /** L-69: in a column on its way over a bridge (crossing.ts): which way (a row of Crowd.ways), how far along it the column's head
   *  is, m, and which of the two formations goes on it (`form`, `formTo`); that one's place is the way's, not x, z and yaw */
  way?: number;
  s?: number;
  /** L-119: how far those who stand along a way side by side have turned to go down it, 0 to 1 */
  turned?: number;
  on?: boolean;
  onTo?: boolean;
  /** L-87: a way open through the body for its own side (drill.ts gateOf()); a standing body only */
  gate?: Gate;
  /** L-95: a squadron in its fight (drill.ts bouted()): `volley` is the second of its halt; never with a gate or a change of formation */
  bout?: Bout;
  /** L-96: how many of its horses in the ranks have lost their riders (they are counted in `alive`: shared/riderless.ts) */
  riderless?: number;
  /** L-99: how far behind the front the colours stand (before it below zero), m, how fast they change their place, m/s, and at what pace the whole body goes */
  colours?: { z: number; v: number; air: number };
  /** L-97: a squadron or a team that stands: the second it came and the second it goes on (shared/standing.ts) */
  stood?: { from: number; to: number };
  /** L-105: a battery's guns lie on their mark: turned from its front, rad (+ to the right), and by so much more to a metre to the right of its middle */
  aim?: { turn: number; meet: number };
}

/** A man (or a horse with its rider) where he fell: when, and which unit's dress and figure he wears. */
export interface Fallen {
  x: number; z: number; yaw: number; t: number; row: number; variant: number; seed: number;
  /** L-96: a rider who falls alone, his horse unhurt; and where he or his horse comes from (shared/riderless.ts packFrom()) */
  alone?: boolean; from?: number;
}

/** no deck under a man: he stands on the ground (crossing.ts gives such a height where a way has none) */
const NONE_UP = -9000;
/** how far a point (from a formation's own point, m) stands from the ground it covers; 0 inside */
const outside = (x: number, z: number, yaw: number, e: readonly number[]): number => {
  const c = Math.cos(yaw), s = Math.sin(yaw), lx = x * c + z * s, lz = z * c - x * s;
  return Math.hypot(Math.max(e[0]! - lx, 0, lx - e[1]!), Math.max(e[2]! - lz, 0, lz - e[3]!));
};
/* L-96: what of the rider is fixed to the horse gets a bone of its own: a horse can lose him. He is laid after the horse (geometry.ts horseAndRider()) */
const horseLaid = new Map<string, number>();
export function parted(g: THREE.InstancedBufferGeometry, d: 'hero' | 'near' | 'far'): THREE.InstancedBufferGeometry {
  let n = horseLaid.get(d);
  if (n === undefined) { const b = new Builder(); b.takes = true; horseBody(b, d); horseLaid.set(d, (n = b.bone.length)); }
  const bone = g.getAttribute('bone');
  for (let i = n; i < bone.count; i++) if (bone.getX(i) === B.body) bone.setX(i, ASTRIDE);
  return g;
}
/* a gun with its limber, and its team: each turns as one body */
const rigid = (s: UnitSpec): boolean => s.kind === 'gun' || !!s.team;

/* L-99: over `men` — the officers and sergeants, six to a company, then who stands with the colours */
/** L-122: the number that stands in the place of a formation where each goes by himself */
const EACH_FORM = 8;
const extrasOf = (s: UnitSpec): number => (s.officers ?? 0) + partyOf(s.colours);
const extraKind = (s: UnitSpec, k: number): number => { const j = k - (s.officers ?? 0); return j < 0 ? (k % 6 < 3 ? 3 : 4) : j < s.colours!.length ? 5 : 4; };
const FLAGS = 'colours';

const NOT_TORN = { x: 0, z: 0, turn: 0 };
const COLS = 10;
/** within this of the eye a part's place among the houses is reckoned at once, m (L-75) */
const AROUND_NEAR = 400;
/* four kinds of detail by distance: the full figure, the simplified one, a flat figure turned to the eye (a sprite: one quad,
   drawn in the fragment shader, never smaller than about a pixel and a half), and the unit's block. Each has a budget of figures
   a frame, nearest units first; a unit over budget drops to the next kind. */
const NEAR = 110, MID = 260, FAR = 2800;
/* a battery nearer than this has its guns in full; beyond it, to MID, in fewer faces */
const GUN_NEAR = 90;
/* near the eye the detail is chosen man by man, not unit by unit: the nearest men in the hero's detail (within HERO_MAX m, as
   many as the hero's budget allows), the next in the full figure (within NEAR_MAX m and the near budget), the rest of a near unit
   simplified. At each boundary a man is drawn by both figures for a few metres, each keeping its share of the screen's pixels
   by an ordered dither (BAND_* metres either side): the detail dissolves into the next instead of jumping. SLACK covers the
   difference between where the CPU reckons a man and where the shader puts him. */
const HERO_MAX = 26, NEAR_MAX = 95, BAND_H = 3, BAND_N = 8, SLACK = 2.5, SPLIT = NEAR_MAX + BAND_N + SLACK;
/* the fallen are drawn near the eye only: in full to NEAR, simplified to FALLEN_FAR */
const FALLEN_FAR = 300;

/** what of a man's the viewer may have in hand, as the shaders number it: the marks of the figures' own vertices (geometry.ts) */
export const TAKEN = WORN;
export type Taken = Worn;
const BARE = /* glsl */ `
/* what a man is without while the viewer holds it (geometry.ts WORN): the unit's row, his number, the thing, 1 when anything is taken */
attribute float worn;
uniform vec4 uBare;
bool isBare(vec4 s) { return uBare.w > 0.5 && abs(s.x - uBare.x) < 0.5 && abs(s.y - uBare.y) < 0.5; }
bool goneFrom(bool bare, bool lost) { return worn < -0.5 ? !(lost || bare && uBare.z < 1.5) : lost && abs(worn - ${WORN.headgear.toFixed(1)}) < 0.5 || bare && worn > 0.5 && (abs(worn - uBare.z) < 0.5 || (abs(uBare.z - ${WORN.carried.toFixed(1)}) < 0.5 && abs(worn - ${WORN.bayonet.toFixed(1)}) < 0.5)); }
`;

/* ───────── the shared GLSL: a unit's row, a man's place in it, the ground under him ───────── */
const COMMON = /* glsl */ `
uniform sampler2D uUnits;
uniform sampler2D uHeight;
uniform vec4 uHRect;
uniform float uCurve;
uniform float uTime;
vec4 U(int col, int row) { return texelFetch(uUnits, ivec2(col, row), 0); }
/* an instance's fourth number: its kind (0 a man, 1 a horse, 2 a gun, 3 an officer, 4 a sergeant) and, in tens, its share in a
   change of detail (0 none; 1 the hero fading out, 2 the near figure fading in; 3 the near fading out, 4 the simplified in) */
/* … 5: who carries a colour (L-99) */
float slotKind(vec4 s) { return mod(s.w + 0.01, 10.0) - 0.01; }
float slotCode(vec4 s) { return floor(s.w / 10.0 + 0.01); }
/* a horse's own colour: bay, dark bay, chestnut, black, a few greys — which horses stood in which regiment the sources here do not say, so the
   coat goes by the horse (its seed) alone and is one at every distance, alive and fallen; w — how dark its legs are */
vec4 coatOf(float seed);
float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
/* L-90: how long the unit has been in the fire, 0…1 (it shares a number with the free step); what the road and the fight have left on a man (shared/worn.ts) */
float foughtOf(int row) { float w = U(4, row).w; return (w > 0.5 ? w - 1.0 : w) * 2.5; }
${HAIR_GLSL}${WORN_GLSL}vec4 coatOf(float seed) {
  float h = hash11(seed * 43.1), t = 0.88 + 0.24 * hash11(seed * 17.9);
  if (h < 0.4) return vec4(vec3(0.3, 0.185, 0.12) * t, 0.92);
  if (h < 0.62) return vec4(vec3(0.19, 0.13, 0.095) * t, 0.9);
  if (h < 0.83) return vec4(vec3(0.39, 0.235, 0.14) * t, 0.2);
  if (h < 0.94) return vec4(vec3(0.115, 0.1, 0.095) * t, 0.6);
  return vec4(vec3(0.62, 0.6, 0.57) * t, 0.7);
}
/* what a vertex of a horse shows: its hide with the dark legs, its hair, or leather in place of the part's own colour */
vec4 hideOf(float seed, float part, vec2 tint) {
  if (tint.y > 1.5) return vec4(0.1, 0.082, 0.07, 1.0);
  bool hair = part > ${P.boots - 0.5} && part < ${P.boots + 0.5} && tint.y > 0.5;
  if (!hair && (part < ${P.hide - 0.5} || part > ${P.hide + 0.5})) return vec4(0.0);
  vec4 c = coatOf(seed);
  if (hair) return vec4(c.w > 0.5 && c.w < 0.95 ? (c.w > 0.65 && c.w < 0.75 ? c.rgb * 0.6 : vec3(0.075, 0.065, 0.06)) : c.rgb * 0.85, 1.0);
  return vec4(mix(c.rgb, vec3(0.085, 0.072, 0.065), tint.y * c.w), 1.0);
}
/* a man's own colour: his skin, weathered from man to man and redder where the blood shows (tint.y: lips, nose, cheeks, ears), and his hair, brows and
   whiskers — dark, brown, fair or grey by the man (his seed) alone, one at every distance */
vec4 manOf(float seed, float part, vec2 tint) {
  if (part > ${P.skin - 0.5} && part < ${P.skin + 0.5}) {
    float sunburnt = hash11(seed * 61.3);
    vec3 c = vec3(0.78, 0.624, 0.51) * mix(vec3(1.05, 1.03, 1.02), vec3(0.87, 0.8, 0.74), sunburnt * sunburnt);
    return vec4(mix(c, vec3(0.62, 0.33, 0.28), tint.y * 0.62), 1.0);
  }
  if (tint.y > ${(OWN_SASH - 0.5).toFixed(1)} && tint.y < ${(OWN_SASH + 0.5).toFixed(1)}) { float h = hash11(seed * 43.7); return vec4((h < 0.3 ? vec3(0.36, 0.13, 0.1) : h < 0.46 ? vec3(0.17, 0.2, 0.27) : h < 0.68 ? vec3(0.31, 0.24, 0.17) : h < 0.78 ? vec3(0.2, 0.25, 0.18) : vec3(0.52, 0.47, 0.39)) * (0.85 + 0.3 * hash11(seed * 11.9)), 1.0); }
  if (part < ${P.hide - 0.5} || part > ${P.hide + 0.5}) return vec4(0.0);
  float h = hash11(seed * 73.7), t = 0.85 + 0.3 * hash11(seed * 11.9);
  return vec4(hairOf(h) * t, 1.0);
}
/* the beard's sheet, sunk under the skin of a man who has none */
vec3 shaven(vec3 p, vec3 n, float mark, float seed) { return abs(mark - ${BEARD.toFixed(1)}) < 0.5 && hash11(seed * 19.7) > ${BEARDED.toFixed(2)} ? p - n * 0.05 : p; }
vec3 rx(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); }
vec3 ry(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z); }
vec3 rz(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z); }
vec2 r2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
const float PI = 3.14159265;
float wrapA(float a) { return a - 6.2831853 * floor((a + PI) / 6.2831853); }
float mixA(float a, float b, float t) { return a + wrapA(b - a) * t; }
/* the ground under a point: the heights stand on a grid (uHRect: the first point, the spacing), and between four points the
   ground is the same two triangles the terrain's mesh is cut into, so a man's feet rest exactly on the surface drawn; the
   earth's curve drops it by d²/2R from the field's centre */
${RISE_GLSL}float hAt(ivec2 c) { return texelFetch(uHeight, c, 0).r; }
float ground(vec2 xz) {
  vec2 size = vec2(textureSize(uHeight, 0));
  vec2 g = clamp((xz - uHRect.xy) / uHRect.zw, vec2(0.0), size - 1.001);
  vec2 i = floor(g), f = g - i;
  ivec2 c = ivec2(i);
  float h00 = hAt(c), h10 = hAt(c + ivec2(1, 0)), h01 = hAt(c + ivec2(0, 1)), h11 = hAt(c + ivec2(1, 1));
  float h = f.x + f.y < 1.0 ? h00 + (h10 - h00) * f.x + (h01 - h00) * f.y : h11 + (h01 - h11) * (1.0 - f.x) + (h10 - h11) * (1.0 - f.y);
  return h - uCurve * dot(xz, xz) + rise(xz);
}

/* men on foot, their shadows and their far pictures: the only ones who can serve a gun */
#if !defined(NAP_HORSE) && !defined(NAP_GUN) && !defined(COLOURS)
#define ON_FOOT
#endif
${GUNNERS_GLSL}${SQUARE_GLSL}/* a man's place in his unit: x to the right of the unit's centre, z behind its front; z = his own turn; w = his rank.
   n: his number in the unit (the last numbers are the first places to empty), alive: how many stand */
float pairStep(float men) { return min(${OPEN.pair.toFixed(1)}, ${OPEN.front.toFixed(1)} / max(1.0, ceil(men / 2.0) - 1.0)); }
vec4 slot(float form, float n, float seed, float alive, vec4 g, vec4 h) {
  float R = max(g.y, 1.0), sf = g.z, sr = g.w;
  float j1 = hash11(seed * 91.7) - 0.5, j2 = hash11(seed * 37.3) - 0.5;
  if (form < 0.5) {
    /* the line, file by file from the right: the files close towards the centre as the line thins */
    float F = ceil(alive / R), f = floor(n / R), r = mod(n, R);
    return vec4((f - (F - 1.0) * 0.5) * sf + j1 * 0.14, r * sr + j2 * 0.13, 0.0, r);
  }
  if (form < 1.5) {
    /* the attack column: ranks as wide as a division, three ranks to a division and three paces between divisions; a division is the same men as in
       the line, each in his own file and rank (L-101, drill.ts slotOf()) */
    float cf = max(h.x, 1.0);
    if (R < 2.5 || cf < 11.5) { float f = mod(n, cf), r = floor(n / cf); return vec4((f - (cf - 1.0) * 0.5) * sf + j1 * 0.15, r * sr + floor(r / R) * 1.95 + j2 * 0.14, 0.0, mod(r, R)); }
    float d = floor(n / (cf * R) + 0.0001), m = n - d * cf * R, F = min(cf, max(1.0, ceil((alive - d * cf * R) / R))), f = floor(m / R + 0.0001), r = m - f * R;
    return vec4((f - (F - 1.0) * 0.5) * sf + j1 * 0.15, (d * R + r) * sr + d * 1.95 + j2 * 0.14, 0.0, r);
  }
  /* L-132: the square (shared/square.ts): alive is here how many stood in the ranks when it was formed */
  if (form < 2.5) return squareAt(n, alive, g, j1, j2);
  if (form < 3.5) {
    /* open order: pairs, on the front of their own battalion, scattered in depth (drill.ts OPEN) */
    float k = sf / 0.62, pr = floor(n / 2.0), m = mod(n, 2.0), Pn = ceil(alive / 2.0);
    return vec4((pr - (Pn - 1.0) * 0.5) * pairStep(h.z) * k + (m - 0.5) * 1.3 * k + j1 * 2.5 * k, fract(pr * 0.618034) * ${OPEN.deep.toFixed(1)} * k + j2 * 3.0 * k, j1 * 0.4, m);
  }
  if (form < 4.5) {
    /* the column of route: eight abreast, the ranks opened to three pieds (Règlement 1791, p. 129) */
    float f = mod(n, 8.0), r = floor(n / 8.0);
    return vec4((f - 3.5) * max(sf, 0.7) + j1 * 0.22, r * max(sr * 2.0, 1.3) + j2 * 0.3, j1 * 0.12, r);
  }
  if (form > 5.5 && form < 6.5) {
    /* a gun's team: four horses to a gun, two pairs behind the limber, turned away from the gun (the near horse, with the
       driver, on the pair's left) */
    float gi = floor(n / 4.0), k = mod(n, 4.0), pr = floor(k / 2.0), sd = mod(k, 2.0);
    float gx = (gi - (g.x - 1.0) * 0.5) * sf;
    return vec4(gx + (sd < 0.5 ? 0.62 : -0.62) + j1 * 0.04, (pr < 0.5 ? ${TEAM[0].toFixed(2)} : ${TEAM[1].toFixed(2)}) + j2 * 0.06, PI + j1 * 0.04, 0.0);
  }
#ifdef ON_FOOT
  float crew = max(h.y, 1.0);
  float gi = floor(n / crew), m = mod(n, crew);
  float gx = (gi - (g.x - 1.0) * 0.5) * sf;
  if (form > 6.5) {
    /* the crew walking with its limbered gun: on both sides of the gun and the limber */
    return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.55 : 1.55) + j1 * 0.25, -0.6 - floor(m / 2.0) * 1.5 + j2 * 0.3, j1 * 0.1, 0.0);
  }
  /* a gun's crew by their posts about it (shared/gunners.ts, drill.ts slotOf()); the ninth man and after by the limber */
  if (m < ${POSTS - 0.5}) { vec3 o = CREW_REST[int(m + 0.5)] + easeOf(seed); return vec4(gx + o.x, o.yz, 0.0); }
  return vec4(gx + (mod(m, 2.0) < 0.5 ? -1.45 : 1.45) + j1 * 0.2, ${LIMBER.toFixed(2)} - 0.6 + floor((m - 7.0) / 2.0) * 0.9 + j2 * 0.2, 0.0, 0.0);
#else
  return vec4(0.0);
#endif
}

${PARTY_GLSL}/* the places of a company's officers and sergeants (k of K, six to a company, the first company on the right), by the
   Règlement of 1791, p. 8: 0 the captain at the right of his company by the front rank (drawn a short step before it, not in a
   soldier's place); in the rank of file closers, two paces behind the third rank: 1 the lieutenant behind the middle of the
   second section, 2 the sub-lieutenant behind the middle of the first, 3 the sergeant-major behind the right of the second,
   4 the second sergeant behind its left, 5 the third sergeant behind the left of the first. In the attack column the file
   closers one pace behind their division (p. 168); on the road beside the column (ours). w < 0: not shown in this formation */
vec4 oslot(float form, float k, float K, float alive, vec4 g, vec4 h, float lead) {
  float R = max(g.y, 1.0), sf = g.z, sr = g.w;
  float C = max(1.0, floor(K / 6.0 + 0.01));
  if (k > 6.0 * C - 0.5) return partyPlace(form, k - 6.0 * C, K - 6.0 * C, C, alive, g, h, lead);
  float c = min(floor(k / 6.0), C - 1.0), role = k - 6.0 * floor(k / 6.0);
  /* along the company from its right edge, in its widths */
  float along = role < 0.5 ? 0.0 : role < 1.5 ? 0.75 : role < 2.5 ? 0.25 : role < 3.5 ? 0.5 : role < 4.5 ? 1.0 : 0.5;
  float inward = role < 2.5 ? 0.0 : role < 3.5 ? 0.5 : -0.5;
  if (form < 0.5) {
    float W = ceil(alive / R) * sf, Wc = W / C, xr = W * 0.5 - c * Wc;
    return role < 0.5 ? vec4(xr - 0.5 * sf, -0.62, 0.0, 0.0) : vec4(xr - along * Wc - inward * sf, (R - 1.0) * sr + 1.3, 0.0, R);
  }
  if (form < 1.5) {
    float cf = max(h.x, 1.0), W = cf * sf, rows = ceil(alive / cf), divs = max(1.0, ceil(rows / R));
    float dv = min(floor(c / 2.0), divs - 1.0), halfc = c - 2.0 * floor(c / 2.0);
    float z0 = dv * (R * sr + 1.95), xr = W * 0.5 - halfc * W * 0.5;
    return role < 0.5 ? vec4(xr + (halfc < 0.5 ? 0.75 : -0.5 * sf), halfc < 0.5 ? z0 : z0 - 0.62, 0.0, 0.0) : vec4(xr - along * W * 0.5 - inward * sf, z0 + (R - 1.0) * sr + 0.65, 0.0, R);
  }
  if (form < 2.5) return squareOfficer((c + along) / C, inward, role, alive, g);
  if (form > 3.5 && form < 4.5) {
    float rows = ceil(alive / 8.0), dz = max(sr * 2.0, 1.3), len = rows * dz / C;
    return vec4((role < 0.5 || role > 2.5 && role < 3.5 ? 1.0 : -1.0) * (3.5 * max(sf, 0.7) + 1.1), c * len + (role < 0.5 ? 0.4 : (role / 6.0) * len), 0.0, 0.0);
  }
  return vec4(0.0, 0.0, 0.0, -1.0);
}

${DRESS_GLSL}/* living ranks (drill.ts stray(), the same reckoning): how far a man has strayed from his place, to his right and back, and his turn; w — how far
   he is for himself. The row's last number holds the hundredths of loose and, in its fraction, scatter */
vec4 stray(float form, float n, float alive, float seed, float row, vec2 a, float both) {
  float lost = floor(abs(both)) * 0.01, loose = min(1.0, lost), k = lost - loose, scatter = both > 0.0 ? fract(both) / 0.99 : 0.0;
  float h1 = hash11(seed * 53.9) - 0.5, h2 = hash11(seed * 67.3), h3 = hash11(seed * 79.1);
  vec4 q = vec4(0.0);
  if (form < 1.5) {
    q.y = loose * (0.42 * sin(a.x * 0.09 + row * 1.7 + uTime * 0.011) + 0.2 * sin(a.x * 0.27 + row * 0.9)) + (h2 - 0.5) * 0.42 * loose;
    q.x = loose * (h1 * 0.24 + 0.05 * sin(uTime * (0.15 + 0.2 * h3) + seed * 9.0));
    q.z = loose * h1 * 0.22;
  } else if (form < 2.5) {
    q.y = loose * (h2 - 0.5) * 0.3; q.x = loose * h1 * 0.16; q.z = loose * h1 * 0.18;
  } else if (form > 3.5 && form < 4.5) {
    float last = max(0.0, (n + 1.0) / max(alive, 1.0) - 0.88) / 0.12;
    q.y = loose * (last * last * (6.0 + 34.0 * h2) + (h2 - 0.5) * 0.5); q.x = loose * h1 * 0.5;
  }
  if (k > 0.0) q.xy += form < 0.5 ? bentLine(a.x, row, k) : form < 1.5 || form > 3.5 && form < 4.5 ? woundColumn(a.y, row, k) : vec2(0.0);
  if (scatter > 0.0 && (form < 1.5 || form > 3.5 && form < 4.5)) {
    q.w = clamp(scatter * 1.5 - h3 * 0.75, 0.0, 1.0);
    q.x += q.w * h1 * 30.0; q.y += q.w * (h2 * h2 * 40.0 - 7.0); q.z += q.w * h1 * 0.5;
  }
  return q;
}
/* how far this man is for himself, and whether he is one of two who go to the rear: 1 the wounded man, 2 the one who leads him,
   3 either of them on the way back */
float gAlone = 0.0, gLed = 0.0;

/* the horse in the fight (drill.ts bouted(), the same reckoning; p — how many rode out, when the clash ends, when they turn about, when they face again): how far a rider is
   from his place, to his right and back, how far he has turned, and how far he has ridden for himself. gPace — his horse's own gait in the mêlée; gFight — how far he
   is in it; gHome — −1 while he rides with his back to the enemy */
float gPace = 0.0, gFight = 0.0, gHome = 1.0;
vec4 bouted(vec4 p, float row, float n, bool flip, float seed, vec2 at, float t, float around) {
  float f = floor(n / 2.0) - floor(ceil(p.x / 2.0) / 2.0), i = 2.0 * (flip ? -f : f) + mod(n, 2.0), col = floor((i + 0.5) / ${MIX.rows}.0), q = i - col * ${MIX.rows}.0, rw = q - ${((MIX.rows - 1) / 2).toFixed(1)};
  float u = 2.0 * col + 1.0, s = u < 0.0 ? -1.0 : 1.0, key = abs(u) * 11.0 + rw * s + 5.0, ka = hash11(key * 3.7), kb = hash11(key * 5.3), odd = mod(col, 2.0);
  vec2 c0 = vec2((col + 0.5) * ${MIX.wide} + s * (ka - 0.5) * 0.9, rw * ${MIX.deep} + (odd > 0.5 ? -0.8 : 0.8) + s * (kb - 0.5) * 0.5);
  vec2 c = c0 + vec2(2.6 * cos(p.y * 5.0) * sin(c0.y * 0.17), 3.2 * cos(p.y * 7.0) * sin(c0.x * 0.12) + 2.0 * sin(p.y * 9.0) * sin(c0.x * 0.23) - ${MIX.gap.toFixed(1)});
  float h = hash11(seed * 83.9), late = 1.6 * h, side = u > 0.0 ? 1.0 : -1.0;
  bool met = p.y > 0.0, flees = met && p.z <= p.y;
  float leaves = p.y + (flees ? (${MIX.rows - 1}.0 - q) * 0.3 : 3.0 + q * 0.3), from = flees ? leaves : p.z + late, w = ${MIX.wheel}, R = ${MIX.radius}, out_ = flees ? ${MIX.out.toFixed(1)} : ${MIX.after.toFixed(1)};
  float A = PI * smoothstep(from, from + w, t), B = PI * smoothstep(p.w + late, p.w + late + w, t);
  vec2 d = vec2(side * R * (cos(B) - cos(A)), R * (sin(B) - sin(A)));
  float turn = side * (flees ? B : A + B), o1 = p.y < -500.0 ? t > 0.0 ? 1.0 : 1.0 - smoothstep(${(ROUND.opens / 2).toFixed(1)}, ${ROUND.opens.toFixed(1)}, -1000.0 - p.y) : smoothstep(-13.0, -3.0, t), o2 = smoothstep(p.w + 6.0, p.w + 16.0, t), open_ = o1 * (1.0 - o2), gone = met ? smoothstep(leaves, leaves + out_, t) : 1.0;
  float zo = q * (${MIX.open} + 0.8 * hash11(u * 5.9 + row * 3.3 + 300.0)) + 6.0 * (hash11(u * 3.1 + row * 7.7 + 300.0) - 0.5) + 0.3 * (h - 0.5) + 3.4 * sin(at.x * 0.13 + row * 2.3) + 1.9 * sin(at.x * 0.31 + row * 4.1);
  vec2 o = open_ * vec2(3.0 * (hash11(seed * 71.3) - 0.5) * (1.0 - 0.6 * smoothstep(-6.0, 0.0, t) * (1.0 - gone)), zo - at.y);
  d += o;
  float own = R * (A + B) + (zo - at.y) * (o2 - o1);
  gHome = A > 1.5708 && B < 1.5708 ? -1.0 : 1.0;
  if (met) {
    float since = max(0.0, min(t, flees ? leaves : p.y + q * 0.3) - ${(MIX.into - 2).toFixed(1)}), in_ = smoothstep(-${MIX.before.toFixed(1)}, ${MIX.into.toFixed(1)}, t);
    float ez = in_ * (1.0 - gone), ex = (q < 3.5 ? smoothstep(3.0, ${MIX.into.toFixed(1)}, t) : smoothstep(-${MIX.before.toFixed(1)}, 2.0, t)) * (1.0 - gone);
    float on = since * since / (since + 2.0), round_ = (0.2 + 0.4 * ka) * (on + 1.45 * (sin(on * 0.55 + 6.2832 * kb) - sin(6.2832 * kb)));
    float ring = ${MIX.ring} + 0.14 * sin(on * 0.4 + 6.2832 * ka) * min(1.0, since / 4.0), a = PI + round_, way = round_ - 2.0 * PI * floor((round_ + PI) / (2.0 * PI));
    vec2 far = c + ring * vec2(cos(a), sin(a)) - at - o;
    d += far * vec2(ex, ez);
    turn += flees ? way - (way > 0.5 * PI ? way - PI : way + PI) * (A / PI) : way * (1.0 - smoothstep(leaves, leaves + 3.0, t));
    own += ring * round_ + abs(far.y) * (in_ + (flees ? gone : -gone));
    gFight = smoothstep(1.0, 5.0, t) * (1.0 - smoothstep(leaves - 1.0, leaves + 1.0, t));
    gPace = t < ${(MIX.into - 2).toFixed(1)} ? 3.0 : 1.0;
  }
  /* L-132: past a square to the right and to the left, out and home (shared/square.ts) */
  if (p.y < -500.0) { vec2 q = rounded(at.x + d.x, p.y + 1000.0 - at.y - d.y, around, at.x >= 0.0 ? 1.0 : -1.0); d.x += q.x; turn += q.y; }
  return vec4(d, turn, own);
}

/* a skirmisher's round: where he stands in cycle k (a few metres round his place), and when he moves to the next spot */
vec2 spot(float seed, float k) { return vec2(hash11(seed * 13.7 + k * 7.31) - 0.5, hash11(seed * 5.9 + k * 3.17) - 0.5) * vec2(7.0, 6.0); }

/* the same place with the files counted from the left (drill.ts mirror()) */
float mirrored(float form, float n, float x, vec4 g, vec4 h) {
  float per = form > 5.5 && form < 6.5 ? 4.0 : form > 4.5 ? max(h.y, 1.0) : 0.0;
  return per > 0.5 ? x - (2.0 * floor(n / per) - (g.x - 1.0)) * g.z : -x;
}

/* the passage of lines (drill.ts gateOf(), behind(), the same reckoning): how far he goes to his right and back, the whole of it, and how much of it he has gone;
   gTurn — how he stands there */
float gTurn = 0.0;
vec4 gateOf(vec4 w, float code, vec2 a, float form, float alive, float seed, bool horse, vec4 g, vec4 h) {
  float c = code - 2.0, every = floor(c / 60.0), r = c - every * 60.0, split = floor(r / 3.0 + 0.01) * 0.125 - 1.0, mode = r - 3.0 * floor(r / 3.0 + 0.01);
  every *= 0.25;
  float C = cos(w.z), S = sin(w.z), u = a.x * C - a.y * S - w.x, R = max(g.y, 1.0), k = split * w.y;
  if (every > 0.0) u -= every * floor(u / every + 0.5);
  float m = u < k ? -(k + w.y) : w.y - k;
  vec2 d;
  if (mode < 0.5) {
    if (abs(u) >= w.y) return vec4(0.0);
    float Q = R > 2.5 && h.x > 11.5 ? R : 1.0, last = ceil(alive / (max(h.x, 1.0) * Q)) * Q - 1.0;
    d.y = form > 0.5 && form < 1.5 ? last * g.w + floor(last / R) * 1.95 + 1.6 : R * g.w + 1.0; d.x = (m + d.y * S) / C;
  } else if (mode < 1.5) d = vec2(m * C, -m * S);
  else { float X = (ceil(alive / R) - 1.0) * 0.5 * g.z, side = a.x < split * X ? -1.0 : 1.0; d = vec2(side * (X + a.y) - a.x, X - side * a.x - a.y); gTurn = -side * PI * 0.5; }
  float far = length(d);
  return vec4(d, far, clamp((abs(w.w) - hash11(seed * 23.7) * ${GATE.late.toFixed(2)}) * (horse ? ${GATE.horse.toFixed(2)} : ${GATE.foot.toFixed(2)}) / max(far, 0.05), 0.0, 1.0));
}

${WAY_GLSL}${FILING_GLSL}
/* his place in a column on its way (crossing.ts onWay(), the same reckoning): on the ground, and his facing; u7 — the way's row and one,
   how far along it the column's head is */
vec3 onWay(vec4 u7, float form, float n, vec4 a, vec4 g, vec4 h, bool rigid, out float y) {
  if (u7.z > 3.5) { vec4 w = wayAt(u7.x - 1.0, u7.y + a.x, y); return vec3(w.xy + r2(vec2(0.0, max(a.y, 0.0)), w.z), w.z + a.z + filing(n, fract(u7.z) * 2.5)); }   // L-117: along a wall, side by side; L-119: and down it by threes
  float per = form > 5.5 && form < 6.5 ? 4.0 : form > 6.5 ? max(h.y, 1.0) : rigid ? 1.0 : 0.0, s = u7.y - a.y, side = a.x, turn = a.z;
  if (per > 0.5) {
    float gi = floor(n / per), dir = form > 6.5 ? 1.0 : -1.0;
    s = u7.y - gi * ${GUN_STEP.toFixed(1)} - dir * a.y; side = dir * (a.x - (gi - (g.x - 1.0) * 0.5) * g.z); if (dir < 0.0) turn += PI;
  }
  vec4 w = wayAt(u7.x - 1.0, s, y);
  if (per < 0.5) side *= w.w;
  return vec3(w.xy + vec2(cos(w.z), sin(w.z)) * side, w.z + turn);
}
/* The man's place on the ground and his facing, read from his unit; false when he has fallen out.
   own: metres he has walked by himself (to a new place in the ranks, a skirmisher to a new spot), moving: 1 while he does */
/* H-38: where people of the field's small scenes stand, the men of the ranks leave them room (x, z, how wide; 0: nowhere) */
uniform vec3 uAway;
${AROUND_GLSL}${POSTS_GLSL}${NOMAN_GLSL}${EACH_GLSL}${WOODS_GLSL}${TORN_GLSL}${frayGlsl(CLASH)}${STATURE_GLSL}${WHISKERS_GLSL}
/* L-75: how much farther back this man stands than his place in the ranks, for a house across his file */
float gBack = 0.0;
/* L-115: how much wood there is about his body: nobody keeps step there */
float gWild = 0.0;
/* L-105: how far the gun is turned from the front of its battery (its limber is not) */
float gAim = 0.0;
/* L-128: while a skirmisher goes over with his chain to another distance from its line, how fast, m/s: bent, most of them at a run, his musket in his hand */
float gOver = 0.0;
/* L-129: hand to hand: how much daylight there is before him, and how far he steps rather than stands */
float gDay = 0.0, gStep = 0.0;
bool place(vec4 aSlot, out vec3 at, out float yaw, out float rank, out float own, out float moving) {
  int row = int(aSlot.x + 0.5);
  vec4 u0 = U(0, row), u1 = U(1, row), u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u5 = U(5, row), u6 = U(6, row);
  float n = aSlot.y, seed = aSlot.z;
  own = 0.0; moving = 0.0;
  bool off = slotKind(aSlot) > 2.5;
  /* L-99: how many stand with the colours, and where */
  vec4 u9 = U(9, row); float party = u6.y - 6.0 * floor(u6.y / 6.0 + 0.01);
  bool withColours = off && -n - 1.0 > u6.y - party - 0.5;
  if (off ? -n - 1.0 > u6.y - 0.5 || u3.z < 0.5 : n > u3.z - 0.5) return false;
  /* L-122: he goes by himself, and the page has reckoned where he is (shared/wounded.ts) */
  if (u0.w > 7.5) {
    vec4 e0 = eachAt(u2.y, n, 0), e1 = eachAt(u2.y, n, 1);
    if (e1.y < 0.5) return false;
    vec2 q = e0.xy;
    at = vec3(q.x, e0.w > -9000.0 ? max(ground(q), e0.w - uCurve * dot(q, q)) : ground(q), q.y);
    yaw = e0.z; own = e1.x; moving = e1.w; rank = 0.0; gLed = e1.y; gSat = e1.z; gShort = e1.y > 6.5 ? 0.85 : 0.68;
    return true;
  }
  /* L-118: among the houses he has a post of his own (shared/posts.ts) */
  vec4 u8 = U(8, row); bool postA = posted(floor(u8.x)), postB = u3.y > 0.0 && posted(floor(u8.y)); vec4 pA_ = postA ? postOf(floor(u8.x), n) : vec4(0.0), pB_ = postB ? postOf(floor(u8.y), n) : vec4(0.0);
  if (pA_.y > 5e4 || pB_.y > 5e4) return false;
  /* L-132: a square keeps the places it was formed with: who falls leaves a gap. It stands and closes up where the line stood: the change has no way of its own */
  bool inSquare = u0.w > 1.5 && u0.w < 2.5, toSquare = u3.y > 0.0 && u3.x > 1.5 && u3.x < 2.5; float held = u3.y > 0.0 ? u5.y : u5.x, countA = inSquare ? held : u3.z;
  if (inSquare || toSquare) u5.y = 0.0;
  vec4 a = postA ? vec4(pA_.xyz, 0.0) : off ? oslot(u0.w, -n - 1.0, u6.y, countA, u1, u4, u9.z) : slot(u0.w, n, seed, countA, u1, u4);
  if (a.w < -0.5) return false;
  float both = U(7, row).w;
  vec4 st = both != 0.0 && !postA ? stray(u0.w, off ? 0.0 : n, u3.z, seed, float(row), a.xy, both) : vec4(0.0);
  gAlone = st.w;
  bool flipA = mod(u6.z, 2.0) > 0.5, flipB = u6.w > 0.5, rigid = mod(floor(u6.z * 0.5), 2.0) > 0.5;
  vec4 u7 = U(7, row);
  bool onA = mod(u7.z, 2.0) > 0.5, onB = mod(u7.z, 4.0) > 1.5;
  float deck = -1e4, none;
  if (onA) a.xyz += st.xyz;
  vec3 wa = onA ? onWay(u7, u0.w, n, a, u1, u4, rigid, deck) : vec3(0.0);
  if (flipA && !off && !postA) a.x = mirrored(u0.w, n, a.x, u1, u4);
  if (!withColours && party > 0.5 && !onA && !postA) a.x = madeWay(u0.w, a.xy, u3.z, u1, u4, party, u9.z);
  vec2 shade = fract(u8.xy) / 0.98; bool torn = shade.x + shade.y > 0.004; gWild = min(1.0, shade.x + shade.y);
  /* L-129: hand to hand the fight moves him (shared/fray.ts); a file walks to its place in it and back. The disorder of a wood is smoothed out for that while */
  bool frays = u7.z > 7.5 && u0.w < 0.5 && !onA;
  float ahead = 0.0, going = 0.0;
  if (frays) {
    float since = uTime - u7.x, v, left_ = tornLeft(since); vec4 q = frayed(u7.y, a.xy, u1.z, max(u1.w, 0.1), since, v);
    if (torn) { vec3 w = tornOf(a.xy, float(row), seed, shade, u1.x * u1.z * 0.5, u1.z); a.xyz += w * left_; ahead = w.y * (1.0 - left_); v -= w.y * (tornLeft(since + 0.5) - left_) * 2.0; }
    a.xyz += q.xyz; ahead -= q.y; going = abs(v); gDay = q.w;
  } else if (torn && u0.w < 1.5 && !onA) a.xyz += tornOf(a.xy, float(row), seed, shade, u1.x * u1.z * 0.5, u1.z);
  /* the passage of lines: where he goes while a way is open through his body (drill.ts gateOf(), the same reckoning) */
  vec4 gate = u3.y <= 0.0 && u6.w > 1.5 && !onA ? gateOf(u5, u6.w, a.xy, u0.w, u3.z, seed, u6.z > 3.5, u1, u4) : vec4(0.0);
  /* by his steady place: a man who sways in his rank does not change his file at the corner of a house */
  vec2 ra = onA ? vec2(0.0, 1.0) : postA ? vec2(0.0, pA_.w < 0.5 ? 1.0 : 0.0) : aroundOf(floor(u8.x), u0.w, a.xy), rb = vec2(0.0, 1.0);
  if (postA) gNook = pA_.w;
  if (!onA) a.xyz += st.xyz;
  a.y += ra.x; gBack = ra.x;
  if (u6.w < -0.5) {
    float t = uTime - u3.w;
    vec4 b = bouted(u5, aSlot.x, n, flipA, seed, a.xy, t, -1.0 - u6.w);
    a.xyz += b.xyz; own = b.w; moving = u2.x > 0.5 || t < u5.w + 5.0 || t > u5.w + 6.0 && t < u5.w + 16.0 ? 1.0 : 0.0;
  }
  vec2 pa = onA ? wa.xy - u0.xy : r2(a.xy, u0.z);
  float ya = onA ? wa.z : u0.z + a.z;
  vec2 p = pa, sway = r2(st.xy, onA ? wa.z : u0.z);   // L-100: how far off his steady place he is
  yaw = ya; rank = a.w;
  if (gate.w > 0.0) {
    vec2 d = r2(gate.xy, u0.z);
    p += d * gate.w; yaw += gTurn * gate.w;
    if (gate.w < 1.0 && gate.z > 0.3) {
      /* he turns and walks there, and walks back when it closes */
      float gone = gate.w * gate.z, left = gate.z - gone, wheel = u6.z > 3.5 ? min(4.0, gate.z * 0.4) : min(0.7, gate.z * 0.4), way = u5.w < 0.0 ? atan(-d.x, d.y) : atan(d.x, -d.y);
      own = u5.w < 0.0 ? left : gone; moving = 1.0;
      yaw = gone < wheel ? mixA(ya, way, gone / wheel) : left < wheel ? mixA(ya + gTurn, way, left / wheel) : way;
    }
  }
  if (u3.y > 0.0) {
    float countB = toSquare ? held : u3.z;
    vec4 b = postB ? vec4(pB_.xyz, 0.0) : off ? oslot(u3.x, -n - 1.0, u6.y, countB, u1, u4, u9.z) : slot(u3.x, n, seed, countB, u1, u4);
    if (b.w < -0.5) return false;
    vec4 sb = both != 0.0 && !postB ? stray(u3.x, off ? 0.0 : n, u3.z, seed, float(row), b.xy, both) : vec4(0.0);
    gAlone = mix(gAlone, sb.w, u3.y);
    if (onB) b.xyz += sb.xyz;
    vec3 wb = onB ? onWay(u7, u3.x, n, b, u1, u4, rigid, none) : vec3(0.0);
    if (flipB && !off && !postB) b.x = mirrored(u3.x, n, b.x, u1, u4);
    if (!withColours && party > 0.5 && !onB && !postB) b.x = madeWay(u3.x, b.xy, u3.z, u1, u4, party, u9.z);
    if (torn && u3.x < 1.5 && !onB) b.xyz += tornOf(b.xy, float(row), seed, shade, u1.x * u1.z * 0.5, u1.z);
    if (postB) rb = vec2(0.0, pB_.w < 0.5 ? 1.0 : 0.0); else if (!onB) { rb = aroundOf(floor(u8.y), u3.x, b.xy); b.xyz += sb.xyz; b.y += rb.x; }
    gBack = mix(ra.x, rb.x, u3.y);
    vec2 pb = onB ? wb.xy - u0.xy : u5.yz + r2(b.xy, u5.x);
    float yb = onB ? wb.z : u5.x + b.z;
    if (rigid) {
      /* a gun, its limber and its team turn as one: the gun rolls straight to its new place, and the horses go round it */
      float gi = floor(n / (u0.w > 5.5 ? 4.0 : 1.0)), gx = (gi - (u1.x - 1.0) * 0.5) * u1.z, xa = flipA ? -gx : gx, xb = flipB ? -gx : gx;
      vec2 ca = r2(vec2(xa, ra.x), u0.z), cb = u5.yz + r2(vec2(xb, rb.x), u5.x), la = a.xy - vec2(xa, ra.x);
      float ga = u0.z, gb = u5.x;
      if (onA || onB) { vec4 w = wayAt(u7.x - 1.0, u7.y - gi * ${GUN_STEP.toFixed(1)}, none); if (onA) { ca = w.xy - u0.xy; ga = w.z + PI; } else { cb = w.xy - u0.xy; gb = w.z + PI; } }
      float e = u3.y * u3.y * (3.0 - 2.0 * u3.y), way = length(cb - ca) + abs(mod(gb - ga + PI, 2.0 * PI) - PI) * length(la);
      float yg = mixA(ga, gb, e);
      vec2 q = u0.xy + mix(ca, cb, e) + r2(la, yg);
      /* on a bend of the way the horses follow their road: the part of it not yet turned */
      if (onA) q += (pa - ca - r2(la, ga)) * (1.0 - e); else if (onB) q += (pb - cb - r2(la, gb)) * e;
      at = vec3(q.x, ground(q), q.y); yaw = yg + a.z; own = e * way; moving = way > 0.3 ? 1.0 : 0.0;
      yaw += (hash11(seed * 13.1) - 0.5) * 0.05;
      return true;
    }
    vec2 d = pb - pa;
    float L = length(d), T = max(u5.w, 1.0), tau = u3.y * T;
    float delay = hash11(seed * 19.3) * min(20.0, 0.25 * T);
    float v = max(0.85, L / max(1.0, T - delay - 4.0));
    float pr = L < 0.05 ? u3.y : clamp((tau - delay) * v / L, 0.0, 1.0);
    p = mix(pa, pb, pr); sway = mix(sway, r2(sb.xy, onB ? wb.z : u5.x), pr);
    own = pr * L;
    moving = pr > 0.0 && pr < 1.0 && L > 0.3 ? 1.0 : 0.0;
    if (L > 1.4) {
      float yd = atan(d.x, -d.y);
      /* a man turns within a step, a horse within its own length and more */
      float wheel = u6.z > 3.5 ? min(4.0, L * 0.4) : 0.7;
      yaw = own < wheel ? mixA(ya, yd, own / wheel) : L - own < wheel ? mixA(yd, yb, 1.0 - (L - own) / wheel) : yd;
    } else yaw = mixA(ya, yb, smoothstep(delay, delay + (u6.z > 3.5 ? 7.0 : 1.6), tau));
    if (pr > 0.5) rank = b.w;
  }
  /* L-100: the way he goes, or his body fronts: by it he passes a trunk (one who only turns about where he stands does not change sides) */
  float along = yaw;
  /* the wounded are led to the rear and come back (drill.ts led(), the same reckoning; the lot is drawn in whole numbers) */
  if (!off && both < 0.0 && u3.y <= 0.0 && u0.w < 0.5 && u1.y > 2.5 && a.w > 0.5 && a.w < 2.5) {
    float file = floor(n / u1.y), lot = mod(file * file * 7.0 + file * 73.0 + float(row) * 151.0, ${LED.of}.0);
    if (lot < ${LED.lots}.0) {
      const float GO = ${LED.go}.0, HOME = ${LED.go + LED.rest}.0, BACK = ${LED.back}.0, FAR = ${LED.far}.0;
      float c = mod(uTime + lot * ${(LED.every / LED.lots).toFixed(6)}, ${LED.every}.0);
      if (c < HOME + BACK) {
        float fr = fract(-both); bool last = fr > 0.4999, goesOut = c < GO;
        float leave = (last ? fr - 0.5 : fr) / 0.49, w = goesOut ? c / GO : clamp((c - HOME) / BACK, 0.0, 1.0), e = w * w * (3.0 - 2.0 * w);
        float v = 6.0 * w * (1.0 - w) * FAR / (goesOut ? GO : -BACK);
        e = (goesOut ? e : 1.0 - e) * leave;
        float by = min(1.0, e * 14.0), tr = PI * smoothstep(0.05, 0.3, v) * (last ? smoothstep(0.8, 1.0, leave) : 1.0);
        p += r2(vec2((a.w < 1.5 ? -0.2 : 0.2) * by, FAR * e - (a.w - 1.0) * u1.w * by), u0.z);
        yaw += tr; own += (tr > 1.6 ? 1.0 : -1.0) * FAR * e; moving = abs(v) > 0.08 && e > 0.001 ? 1.0 : 0.0;
        if (by > 0.3) gLed = goesOut && !last ? (a.w < 1.5 ? 1.0 : 2.0) : 3.0;
      }
    }
  }
  if (frays && u3.y <= 0.0) { own += u2.x > 2.1 && u2.x < 2.4 ? -ahead : ahead; if (u2.x > 7.5) gStep = smoothstep(0.06, 0.2, going); else if (going > 0.12) moving = 1.0; }
  /* hand to hand nobody keeps his place (drill.ts press(), the same reckoning) */
  if (!off && u2.x > 7.5 && u6.w > -0.5) {
    float h1 = hash11(seed * 83.9), h2 = hash11(seed * 97.1), t = uTime - u3.w;   // from the second they met: over the whole day the page and the figures would part
    vec2 shoved = r2(vec2(0.34 * sin(t * (0.22 + 0.3 * h1) + h2 * 40.0), 0.4 + 0.42 * sin(t * (0.3 + 0.35 * h2) + h1 * 40.0) + a.w * (0.25 + 1.5 * h1 * h2)) * smoothstep(0.0, 6.0, uTime - u3.w) * (1.0 - smoothstep(${(CLASH - 8).toFixed(1)}, ${CLASH.toFixed(1)}, uTime - u3.w)), u0.z); p += shoved; sway += shoved;
  }
  /* back from the hand-to-hand (L-78): each man turns about in his own second, and to the front again when he is in his place */
  if (u2.x > 2.1 && u2.x < 2.4) {
    float since = uTime - u3.w - hash11(seed * 61.7) * 2.5;
    yaw += (hash11(seed * 47.9) < 0.5 ? 1.0 : -1.0) * PI * (smoothstep(0.0, 1.4, since) - smoothstep(${BACK_FOR.toFixed(1)}, ${(BACK_FOR + 1.4).toFixed(1)}, since));
    moving = since > ${BACK_FOR.toFixed(1)} ? 0.0 : 1.0;
  }
  /* a skirmisher moves from spot to spot: he stands most of his round, and walks to the next spot in its last six seconds */
  if (u6.x > 1.0) {
    /* on his way out he spreads to his round, on his way back he leaves it */
    bool out_ = u2.x > 6.5 && u2.x < 7.5;
    bool openA = abs(u0.w - 3.0) < 0.5, openB = u3.y > 0.0 && abs(u3.x - 3.0) < 0.5;
    float amp = (openA ? (1.0 - u3.y) * ra.y : 0.0) + (openB ? u3.y * rb.y : 0.0);
    float P = u6.x, t = uTime + hash11(seed * 4.7) * P, k = floor(t / P), c = t - k * P;
    vec2 s0 = spot(seed, k), s1 = spot(seed, k + 1.0);
    float w = clamp((c - (P - 6.0)) / 5.0, 0.0, 1.0), e = w * w * (3.0 - 2.0 * w);
    vec2 sd = r2(s1 - s0, yaw);
    p += r2(mix(s0, s1, e), out_ ? yaw : abs(u0.w - 3.0) < 0.5 ? ya : u5.x) * amp;
    float L = length(s1 - s0);
    if (out_ && amp > 0.5) {
      own += e * L + k * 4.6;
      if (w > 0.0 && w < 1.0) { moving = 1.0; float yd = atan(sd.x, -sd.y); yaw = mixA(yaw, yd, min(1.0, min(w, 1.0 - w) * 8.0)); }
    }
    /* L-128: the chain gives ground, or follows: each goes over in his own second (shared/noman.ts) */
    if (out_ && openA && u3.y <= 0.0 && u5.w > -0.5) {
      float way = length(u5.yz);
      if (way > 0.5) {
        float g = goneOver(seed, uTime - u3.w, way);
        p += u5.yz * (1.0 - g); own += g * way;
        if (g > 0.0 && g < 1.0) { moving = 1.0; gOver = paceOver(way); yaw = mixA(yaw, atan(-u5.y, u5.z), min(1.0, min(g, 1.0 - g) * way)); }
      }
    }
    /* L-118: he has fired: back behind the corner to load, or down behind the fence; and out again */
    if (out_ && gNook > 1.5 && gNook < 4.5) {
      gHide = hiddenAt(c, P);
      if (gNook < 3.5) { p += r2(vec2(gNook > 2.5 ? ${HIDE.side.toFixed(2)} : -${HIDE.side.toFixed(2)}, ${HIDE.back.toFixed(2)}) * gHide, yaw); own += gHide * ${Math.hypot(HIDE.side, HIDE.back).toFixed(3)}; if (gHide > 0.01 && gHide < 0.99) moving = 1.0; }
    }
  }
  /* L-105: a gun lies on its mark, and the men who serve it stand about it as it lies; those by the limber stay (shared/laying.ts, manAt() the same) */
  if (u3.y <= 0.0 && !onA && !off && (rigid && u0.w < 0.5 || u0.w > 4.5 && u0.w < 5.5)) {
    float crew = u0.w > 4.5 ? max(u4.y, 1.0) : 1.0, gi = floor(n / crew + 0.001), gx = (gi - (u1.x - 1.0) * 0.5) * u1.z * (flipA ? -1.0 : 1.0), m = n - gi * crew;
    vec2 c = r2(vec2(gx, rigid ? ra.x : 0.0), u0.z);
    gAim = u9.z + u9.w * gx;
    if (rigid) { p = c + r2(p - c, gAim); yaw += gAim; }
#ifdef ON_FOOT
    else if (m < ${POSTS - 0.5}) {
      /* L-110: where he is at this second of his gun's round (shared/gunners.ts; serving() the same), from the gun as it stands and lies */
      float gs = gunSeed(floor(u4.x), gi); roundOf(uTime - u3.w, fract(u4.x), gs);
      int post = int(m + 0.5); vec4 goes = crewAt(post, 0, gServe);
      gPost = m; gMan = goes.xyz; gGoes = crewAt(post, 2, gServe).w;
      vec2 gun_ = c + r2(vec2((hash11(gs * 91.7) - 0.5) * 0.14, (hash11(gs * 37.3) - 0.5) * 0.13), u0.z + gAim);
      float lies = u0.z + (hash11(gs * 13.1) - 0.5) * 0.05 + gAim * (abs(m - 6.0) > 0.5 && m > 4.5 ? 1.0 - smoothstep(0.8, 6.2, gMan.y) : 1.0); vec3 e = easeOf(seed) * (1.0 - gReady);
      p = gun_ + r2(gMan.xy + e.xy, lies); yaw = lies + gMan.z + e.z; own = goes.w; moving = gGoes > 0.01 ? 1.0 : 0.0;
      /* what he does at the gun is as high as the gun stands; away from it he carries his things at his own height (L-124: down behind the platform of a work) */
      gLift = (ground(u0.xy + gun_) - ground(u0.xy + p)) * (1.0 - smoothstep(2.5, 3.8, gMan.y));
    }
#endif
  }
  /* the colours go to another place in the battalion: they walk there, whatever it does */
  if (withColours) { own -= u9.z; if (abs(u9.w) > 0.04) moving = 1.0; }
  vec2 xz = u0.xy + p;
  if (u0.w < 4.5 && deck < -9000.0) xz = roundTrunks(xz, sway, along, u6.z > 3.5);
  if (uAway.z > 0.0 && slotKind(aSlot) < 0.5 && distance(xz, uAway.xy) < uAway.z) return false;
  at = vec3(xz.x, ground(xz), xz.y);
  /* on the deck of the bridge, not on the river's bed under it */
  if (onA && u3.y <= 0.0 && deck > -9000.0) at.y = max(at.y, deck - uCurve * dot(xz, xz));
  if (gPost < 0.0) yaw += (hash11(seed * 13.1) - 0.5) * 0.05;
  return true;
}

${LIMB_GLSL}
`;

/* the share of a figure in a change of detail: f rises from 0 to 1 across the band about the boundary; mode 1 keeps the pixels
   whose dither is at or over f (the nearer figure, fading out), mode 2 those under it (the farther, fading in) */
const FADE = /* glsl */ `
uniform vec3 uEye;
/* the point the detail is counted from: the eye — or, with a glass at the eye (F-37), a point as near to what the glass is laid on
   as the glass brings it */
uniform vec3 uLod;
uniform vec4 uCuts;
varying float vFade;
varying float vFadeMode;
void fadeOf(vec4 s, vec3 at) {
  float code = slotCode(s);
  vFade = 0.0; vFadeMode = 0.0;
  /* a figure the eye stands in (a camera walking through the ranks) dissolves instead of filling the screen */
  float close = length(at + vec3(0.0, 1.0, 0.0) - uEye);
  if (close < 1.6 && code < 0.5) { vFade = 1.0 - smoothstep(0.7, 1.6, close); vFadeMode = 1.0; return; }
  if (code < 0.5) return;
  bool hero = code < 2.5;
  float T = hero ? uCuts.x : uCuts.z, W = hero ? uCuts.y : uCuts.w;
  vFade = smoothstep(T - W, T + W, length(at - uLod));
  vFadeMode = mod(code, 2.0) > 0.5 ? 1.0 : 2.0;
}
`;

/* ───────── the foot soldier and the gunner ───────── */
const JOINT_GLSL = /* glsl */ `void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void limbZ(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rz(p - pivot, a) + pivot; n = rz(n, a); }
void limbY(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = ry(p - pivot, a) + pivot; n = ry(n, a); }`;

const FOOT_VS = /* glsl */ `
${COMMON}
${FADE}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${BARE}
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;

${JOINT_GLSL}
/* the arm that brings a hand to a point (from the shoulder): the swing forward, the bend of the elbow, which stays behind, and the turn of the
   whole arm — about the line of sight while it hangs (low), about the upright when it reaches forward */
vec3 armTo(vec3 d, float side, bool low) {
  const float U = 0.291, F = 0.286;
  float x0 = 0.012 * side, q = low ? d.y : d.z, h = sqrt(max(1e-4, d.x * d.x + q * q - x0 * x0));
  vec2 to = low ? vec2(-h, d.z) : vec2(d.y, -h);
  float D = clamp(length(to), 0.09, U + F - 0.004);
  float bend = PI - acos(clamp((U * U + F * F - D * D) / (2.0 * U * F), -1.0, 1.0));
  return vec3(atan(-to.y, -to.x) - acos(clamp((U * U + D * D - F * F) / (2.0 * U * D), -1.0, 1.0)), bend, atan(q, d.x) - atan(-h, x0));
}
${HOLD_GLSL}${FILES_GLSL}
/* where the butt is, how the musket leans forward, aside, and is turned about its barrel, how the chest turns; how far up the hands hold it */
void holdOf(float m, float seed, out vec3 mt, out vec4 q, out vec2 g) {
  q = vec4(0.0); g = vec2(0.0);
  float a = hash11(seed * 7.7) - 0.5, b = hash11(seed * 8.8) - 0.5;
  if (m < 0.5) { mt = vec3(-0.25, 0.8, -0.04); q = vec4(0.16 + a * 0.07, -0.08 + b * 0.05, 0.0, 0.0); }
  else if (m < 1.5) { mt = vec3(0.13, 1.0, 0.2); q = vec4(-1.33, 0.0, PI, 0.4); g = vec2(0.72, 0.39); }
  else if (m < 2.5) { mt = vec3(0.115, 1.41, 0.0); q = vec4(-1.53, 0.0, PI, 0.62); g = vec2(0.66, 0.39); }
  else if (m < 3.5) { mt = vec3(0.0, 0.02, -0.26); q.x = -0.07; g.x = 1.02; }
  else if (m < 4.5) { mt = vec3(0.275 + 0.03 * b, 0.02, -0.06 + 0.05 * a); q.x = 0.04 + (hash11(seed * 6.6) - 0.5) * 0.08; g.y = 0.92 + 0.12 * a; }
  else if (m < 6.5) { mt = vec3(0.21, 0.98, -0.22); q.xy = vec2(0.62 + 0.12 * a, 0.1); g.y = 0.05; }
  else if (m < 8.5) { mt = vec3(0.3, 0.5, 0.06); q.xy = vec2(0.08, -0.06); g.y = m < 7.5 ? 0.42 : 0.0; }
  else if (m < 9.5) { mt = vec3(0.03 + 0.08 * b, 0.02, -0.3 + 0.04 * a); q.xy = vec2(-0.02, 0.05 * a); g = vec2(1.17, 1.24) + 0.04 * a; }
  else if (m < 10.5) { mt = vec3(-0.165, 0.74, -0.13); q.xy = vec2(0.1 + 0.05 * a, -0.05 + 0.04 * b); }
  else if (m < 11.5) { mt = vec3(0.19, 0.93, 0.14); q = vec4(-1.12 + 0.12 * a, 0.12, PI, 0.45); g = vec2(0.72, 0.0); }
  /* L-111: from the second rank to the third and back, right hand to left, one musket beside the other half-way between the two men */
  else if (m < 12.5) { mt = vec3(0.24, 0.47, 0.31); q.xy = vec2(-0.05, 0.03); g.y = 0.6; }
  else { mt = vec3(0.3, 0.45, -0.33); q.xy = vec2(0.05, 0.02); g = vec2(0.9, 0.62); }
}
/* what the arms do in a hold m, the musket being where it is: the swing, the bend, the turn aside of each */
void armsOf(float m, vec2 g, vec3 mt, float ma, float mr, float ram, float swing, float work, vec3 toL, vec3 toR, out vec3 aL, out vec3 aR, out bool lowL, out bool lowR) {
  aL = vec3(-swing * 0.4, 0.15, 0.0); aR = vec3(-swing * 0.45, 0.2 + abs(swing) * 0.2, 0.0); lowL = lowR = true;
  if (m < 0.5) aL = armTo(vec3(-0.262, 0.835, -0.045) - toL, -1.0, true);
  else if (m > 4.5 && m < 5.5) { aL.xy = vec2(0.75 + work * 0.25, 0.6); aR.xy = vec2(0.75 - work * 0.25, 0.6); }
  else if (m > 9.5 && m < 10.5) { lowL = false; aL = armTo(vec3(0.0, 1.14, -0.215) - toL, -1.0, false); }
  if (g.x > 0.0) { lowL = false; aL = armTo(rz(rx(vec3(0.0, g.x, 0.0), ma), mr) + mt + (m > 2.5 && m < 10.5 ? vec3(-0.03, 0.0, 0.01) : vec3(-0.012, -0.034, 0.0)) - toL, -1.0, false); }
  if (g.y > 0.0) { lowR = m > 3.5 && m < 8.5; aR = armTo(rz(rx(vec3(0.0, g.y, 0.0), ma), mr) + mt + vec3(0.028, -0.008, 0.0) - toR, 1.0, lowR); }
  /* loading: the powder goes in, the right hand drives the charge down the barrel and comes up again */
  if (m > 2.5 && m < 3.5) {
    float r = 0.03 + smoothstep(9.0, 9.6, ram) * (1.0 - smoothstep(14.6, 15.2, ram)) * (0.1 * sin(ram * 3.4) + 0.03);
    lowR = false; aR = armTo(rz(rx(vec3(0.0, 1.47 + r, 0.0), ma), mr) + mt + vec3(0.026, 0.0, 0.0) - toR, 1.0, false);
  }
  /* the cartridge from the pouch behind the right hip, to the teeth, to the pan */
  if (m > 10.5 && m < 11.5) {
    vec3 h = mix(vec3(0.27, 0.98, 0.1), vec3(0.03, 1.55, -0.13), smoothstep(3.9, 4.5, ram));
    h = mix(h, rz(rx(vec3(0.0, 0.4, 0.0), ma), mr) + mt + vec3(0.03, 0.05, 0.0), smoothstep(5.0, 5.6, ram));
    lowR = false; aR = armTo(h - toR, 1.0, false);
  }
}
/* the place along the musket (from — its butt as the shoulder sees it) nearest to the wanted one that the hand reaches */
float within(vec3 from, vec3 dir, float want) {
  float b = dot(from, dir), c = dot(from, from) - 0.3, q = sqrt(max(0.0, b * b - c));
  return clamp(want, max(0.08, -b - q), max(0.08, -b + q));
}
/* a vertex of the arm: bent at the elbow, swung from the shoulder, turned aside (hanging) or about the upright (reaching), carried with the chest */
void arm(inout vec3 p, inout vec3 n, bool fore, bool left, vec3 from, vec3 to, vec3 turn, bool low) {
  if (fore) limb(p, n, left ? vec3(${JOINT.elbowL[0]}, ${JOINT.elbowL[1]}, 0.0) : vec3(${JOINT.elbowR[0]}, ${JOINT.elbowR[1]}, 0.0), turn.y);
  limb(p, n, from, turn.x);
  if (low) limbZ(p, n, from, turn.z); else limbY(p, n, from, turn.z);
  p += to - from;
}

${SERVE_GLSL(B)}${STARTLE_GLSL}${UNDERFIRE_GLSL}${WAITS_GLSL}${SIT_GLSL}${BEARER_VS.own}void main() {
  vec3 at; float yaw; float rank; float own; float walking;
  bool bare = isBare(aSlot);
  vec4 marks = marksOf(aSlot.z, foughtOf(int(aSlot.x + 0.5)));
  /* L-122: who goes away hurt has a bandage, on the head or on an arm; who is carried has lost his shako */
  { vec4 u0 = U(0, int(aSlot.x + 0.5)); if (u0.w > 7.5) { float what = eachAt(U(2, int(aSlot.x + 0.5)).y, aSlot.y, 1).y, h = hash11(aSlot.z * 23.9); if (what < 1.5 || what > 3.5 && what < 6.5) marks.w = what > 4.5 && what < 5.5 ? (h < 0.6 ? 2.0 : 3.0) + (h > 0.8 ? 10.0 : 0.0) : h < 0.42 ? 11.0 : (h < 0.7 ? 3.0 : h < 0.9 ? 2.0 : 0.0) + (what > 5.5 || h > 0.8 ? 10.0 : 0.0); } }
  if (goneFrom(bare, marks.w > 9.5) || !place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row), u3 = U(3, row), u4 = U(4, row), u6 = U(6, row);
  float gait = u2.x, seed = aSlot.z;
  if (gBack > 1.5 && gait > 3.5 && gait < 4.5) gait = 6.0;   // L-75: with a house before him he does not fire
  if (gNook > 4.5 && gait > 6.5 && gait < 7.5) gait = 6.0;   // L-118: he waits behind the house, or in his rank in the street
  /* L-110: he serves a gun: which of the eight he is, how he bends at his work */
#ifdef ON_FOOT
  bool serving = gPost > -0.5;
#else
  const bool serving = false;
#endif
  int post = int(gPost + 0.5);
  if (serving) gait = 5.0;
  vec4 bent = serving ? crewAt(post, 1, gServe) : vec4(0.0); bent.xy *= gReady;
  int b = int(bone + 0.5);
  float build = hash11(seed * 23.7);
  vec3 n = normal, p = shaven(position, n, tint.y, seed);
  /* L-102: his place in the ranks (none — an officer, a sergeant), and whether his lip is shaved */
  float nth = slotKind(aSlot) < 0.5 ? aSlot.y : -1.0;
  vec4 u9 = U(9, row);
  if (abs(tint.y - ${MOUSTACHE.toFixed(1)}) < 0.1 && !moustached(seed, lipOf(nth, slotKind(aSlot), U(1, row), u4, u9.y))) p -= n * 0.05;
${BEARER_VS.start}
  /* the gait: whether he walks (with his unit, or by himself to a new place), and how */
  bool unitWalks = gait > 0.5 && gait < 3.5;
  bool hastes = gOver > 0.5 && (gOver > 2.4 || hash11(seed * 23.7) < 0.7), run = gait > 2.5 && gait < 3.5 || hastes;
  bool goes = unitWalks || walking > 0.5;
  float step = (serving ? 0.55 : gOver > 0.5 ? (run ? 0.95 : 0.8) : max(u2.z, 0.3)) * gShort, pace_ = serving ? smoothstep(0.0, 0.7, gGoes) : 1.0;
  float dist = (unitWalks ? (gait > 2.1 && gait < 2.4 ? -u2.y : u2.y) : 0.0) + own;
  /* in close order the ranks keep step; on the road and by himself each man walks his own */
  float lag = u4.w > 0.5 || !unitWalks ? hash11(seed * 5.3) : hash11(seed * 5.3) * max(0.03, gWild);
  float ph = dist / (2.0 * step) + lag;
  float beta = run ? 0.38 : 0.62, lift = run ? 0.2 : 0.09;
  float d = beta * 2.0 * step * pace_; lift *= pace_;
  vec2 fL = goes ? foot(fract(ph), beta, d, lift) : vec2(0.0);
  vec2 fR = goes ? foot(fract(ph + 0.5), beta, d, lift) : vec2(0.0);
  /* standing at ease: the weight on one foot, the other a little forward */
  float idle = serving ? 1.0 - gReady : gait > 5.5 && gait < 6.5 ? 1.0 : 0.0;
  float shift = idle * (hash11(seed * 8.1) - 0.5) * 0.16;
  if (!goes) { fL = vec2(-max(0.0, shift), 0.0); fR = vec2(-max(0.0, -shift), 0.0); if (serving) { float set = 0.1 * gReady + 0.32 * min(1.0, bent.x * 2.0); fL.x -= set * 0.55; fR.x += set * 0.45; } }
  /* hand to hand (L-78): the left foot forward, the thrust from the right one, each in his own second; who stands behind waits his turn */
  bool melee = gait > 7.5 && gait < 8.5 && walking < 0.5;
  float turnOf = fract(uTime / (1.7 + 1.1 * hash11(seed * 33.1)) + hash11(seed * 71.3));
  float thrust = melee ? smoothstep(0.0, 0.16, turnOf) * (1.0 - smoothstep(0.3, 0.62, turnOf)) * (rank < 0.5 ? 1.0 : 0.3) * (1.0 - 0.8 * gDay) : 0.0;
  /* L-129: here and there in the front rank a man strikes with the butt: the musket goes up past his left shoulder, the butt comes round */
  float club = melee && rank < 0.5 && gDay < 0.35 && hash11(seed * 91.3) < 0.17 ? smoothstep(0.02, 0.2, turnOf) * (1.0 - smoothstep(0.42, 0.85, turnOf)) : 0.0;
  if (melee && rank < 0.5 && hash11(seed * 91.3) < 0.17) thrust = 0.6 * club;
  if (melee) { vec2 s1 = vec2(-0.24 - 0.14 * thrust, 0.0), s2 = vec2(0.26, 0.0); fL = mix(s1, foot(fract(ph), beta, d, lift), gStep); fR = mix(s2, foot(fract(ph + 0.5), beta, d, lift), gStep); }
  /* the hips sink as far as the legs on the ground need */
  float L1 = ${JOINT.hipL[1] - JOINT.kneeL[1]}, L2 = ${JOINT.kneeL[1] - JOINT.ankleL[1]}, reach = (L1 + L2) * 0.985;
  float hipY = ${JOINT.hipL[1]};
  if (goes || melee || serving) {
    float hL = fL.y < 1e-4 ? sqrt(max(0.0, reach * reach - fL.x * fL.x)) : 9.0, hR = fR.y < 1e-4 ? sqrt(max(0.0, reach * reach - fR.x * fR.x)) : 9.0;
    float h = min(hL, hR);
    hipY = ${JOINT.ankleL[1]} + (h > 8.0 ? reach * 0.995 : h);
  } else hipY = ${JOINT.ankleL[1]} + reach;
  /* L-116: his battalion waits in a wood, and he has sat down (shared/sitting.ts): the feet go forward, the hips to the ground, the knees come up */
  float sit = 0.0;
  if (idle > 0.5 && !goes && nth > -0.5 && u6.w > -0.5 && u6.w < 1.5 && u3.y <= 0.0) { vec4 rests = U(5, row); if (rests.w < 0.0) sit = sitsAt(uTime, rests.y, rests.z, seed); }
  if (sit > 0.0) {
    float far_ = 0.36 + (rank < 0.5 ? 0.3 : 0.1) * hash11(seed * 19.9), tuck = 0.03 + 0.1 * hash11(seed * 21.7), up = 0.05 * sin(PI * sit);
    fL = mix(fL, vec2(-far_, up), sit); fR = mix(fR, vec2(-far_ + tuck, up), sit); hipY = mix(hipY, 0.17, sit);
  }
  /* L-122: he has sat down by the wall */
  if (gSat > 0.0) { sit = gSat; fL = mix(fL, vec2(-0.62 - 0.12 * hash11(seed * 19.9), 0.05 * sin(PI * sit)), sit); fR = mix(fR, vec2(-0.36 - 0.2 * hash11(seed * 21.7), 0.05 * sin(PI * sit)), sit); hipY = mix(hipY, 0.17, sit); }
  bool hurt = gLed > 3.5 && gLed < 5.5, borne = gLed > 5.5 && gLed < 6.5, bears = gLed > 6.5;
  /* L-98: a ball has gone close by, a man has fallen near (shared/startle.ts): the knees give, the trunk and the head go down, the head turns; the feet stay */
  vec3 st = startled(at.xz, yaw, seed);
  float low = gNook > 3.5 && gNook < 4.5 ? gHide * (0.55 + 0.6 * hash11(seed * 61.3)) : 0.0;   // L-118: he loads bent down behind the fence, each as low as he cares to
  hipY -= 0.085 * st.x * (1.0 - sit) + bent.y + ${BEND.toFixed(2)} * low;
  float bob = hipY - ${JOINT.hipL[1]};
  /* the living rank: standing, no man is quite square to the front nor quite upright, and each breathes in his own rhythm */
  float lean = gLed > 0.5 && gLed < 1.5 ? 0.24 : hurt ? (gLed < 4.5 ? 0.2 + 0.26 * hash11(seed * 7.7) : 0.1 + 0.12 * hash11(seed * 7.7)) * (goes ? 1.0 : 0.7) + (goes ? 0.05 * sin(6.2831853 * ph) : 0.0) : bears ? 0.07 : borne ? 0.0 : run ? 0.28 : melee ? 0.02 + 0.16 * hash11(seed * 47.9) + 0.22 * thrust : goes ? 0.05 : (hash11(seed * 29.1) - 0.5) * 0.06;
  if (melee) yaw += (0.8 - 0.4 * gDay) * (hash11(seed * 55.7) - 0.5) + 0.12 * sin(uTime * 0.9 + seed * 40.0);
  if (!goes && !serving) yaw += (hash11(seed * 41.3) - 0.5) * 0.1;
  if (gOver > 0.5) lean += (run ? 0.0 : 0.12) + 0.16 * hash11(seed * 63.1);
  lean += bent.x + st.x * (0.14 + 0.36 * hash11(seed * 87.1));
  lean = mix(lean, 0.16 + 0.26 * hash11(seed * 47.9), sit) + 0.2 * low;
  float breath = sin(uTime * (1.25 + 0.5 * hash11(seed * 17.7)) + seed * 31.0) * (goes ? 0.4 : 1.0);

  /* what the musket does (shared/hold.ts): from which hold he brings it to which, and how far along he is — 0 shoulder, 1 levelled for the charge,
     2 raised to fire, 3 loading, 4 ordered (butt on the ground), 5 none (a gunner), 6 on the right shoulder (the route step), 7 slung at the trail,
     8 none (the viewer has it), 9 both hands on the muzzle, 10 in the crook of the arm, 11 at the hip, priming; ram — the second of the drill he is at */
  float carry = hash11(seed * 2.9), flash = 0.0, ram = 0.0, calm = gait < 2.45 || idle > 0.5 ? 1.0 : 0.0;
  vec3 hd = vec3(run || melee ? 1.0 : gait > 4.5 && gait < 5.5 ? 5.0 : 0.0); hd.z = 1.0;
  if (gait > 5.5 && gait < 6.5) hd = restAt(uTime, seed, false);
  else if (u4.w > 0.5 && unitWalks && !run) hd = restAt(uTime, seed, true);
  else if (gait > 3.5 && gait < 4.5) {
    float tau = uTime - u3.w - hash11(seed * 3.1) * 0.35 - rank * 0.08, over = 0.0;
    if (U(0, row).w > 1.5 && U(0, row).w < 2.5) {
      /* L-132: a square under horse. Its first rank has the bayonets down as long as the riders are near, the second fires at them as they come, the third at their backs */
      vec4 u5 = U(5, row); float h = hash11(seed * 3.7), down = smoothstep(u5.y + 1.4 * h, u5.y + 1.4 * h + 1.1, uTime) * (1.0 - smoothstep(u5.z + 2.0 * h, u5.z + 2.0 * h + 1.4, uTime));
      tau = rank < 0.5 ? -1.0 : uTime - (rank < 1.5 ? u3.w : u5.w) - faceLate(faceOf(max(nth, 0.0), u5.x, U(1, row)), rank > 1.5) - hash11(seed * 3.1) * 0.9;
      hd = rank < 0.5 ? vec3(0.0, 1.0, down) : tau < 0.0 ? vec3(0.0, 0.0, 1.0) : volleyAt(min(tau, ${VOLLEY_AT.over.toFixed(1)}), seed); calm = 1.0 - down;
    } else if (u4.y > 0.5 && nth > -0.5) {
      /* L-111: the fire of two ranks, each file by itself (shared/filefire.ts): his file from the right of its platoon, his rank, a number of the file's own */
      vec4 u1 = U(1, row); float file = floor(nth / max(u1.y, 1.0)), right = mod(u6.z, 2.0) > 0.5 ? file : u1.x - 1.0 - file, since = uTime - u3.w;
      vec4 q = fileAt(since, u4.y, mod(right, max(4.0, floor(u4.x * 0.5))), nth - file * u1.y, seed, hash11(file * 0.317 + float(row) * 0.0719 + 0.13));
      hd = q.xyz; tau = q.w; over = u4.y; calm = 1.0 - smoothstep(-16.0, -12.5, since) + smoothstep(over + 37.0, over + 40.0, since);
    } else { hd = volleyAt(tau, seed); calm = 1.0 - smoothstep(-16.0, -12.5, tau) + smoothstep(51.0, 54.0, tau); }
    flash = smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.36, tau)); ram = paceOf(tau, seed);
  } else if (gait > 6.5 && gait < 7.5) {
    /* a skirmisher's round: aim and fire, load, stand ready, move on */
    float P = max(u6.x, 10.0), c = mod(uTime + hash11(seed * 4.7) * P, P);
    hd = roundAt(c, P, seed);
    flash = smoothstep(1.2, 1.24, c) * (1.0 - smoothstep(1.24, 1.36, c)) * (gOver > 0.5 ? 0.0 : 1.0); ram = c;
  }
  /* who runs for himself does not level his musket: he has it in his hand (L-77); a wounded man trails his, who leads him has it on his shoulder */
  float one = -1.0;
  if (gAlone > 0.35 && unitWalks && run) one = 7.0;
  if (gait > 2.1 && gait < 2.4) one = carry < 0.7 ? 7.0 : 6.0;
  if (gOver > 0.5) one = 7.0;
  if (gLed > 0.5) one = gLed < 1.5 ? 7.0 : gLed < 2.5 ? 0.0 : gLed < 3.5 ? 7.0 : gLed < 4.5 ? 4.0 : gLed < 5.5 ? (hash11(seed * 77.1) < 0.45 ? 5.0 : 7.0) : borne ? 5.0 : 4.0;
  /* a sergeant in the rank of file closers carries his musket in the right arm and does not fire (1791, p. 9) */
  if (slotKind(aSlot) > 3.5 && !run) one = 6.0;
  /* his musket is in the viewer's hand: his own hang free */
  if (bare && abs(uBare.z - ${WORN.carried.toFixed(1)}) < 0.5) one = 8.0;
  if (one >= 0.0) { hd = vec3(one, one, 1.0); flash = 0.0; ram = 0.0; }
  float mp = hd.y;
  /* a gunner at work: arms forward, swinging with the loading */
  float work = gait > 4.5 && gait < 5.5 && !serving ? sin((uTime - u3.w) * 2.2 + seed * 6.0) : 0.0;

  /* legs: hip and knee for each foot's place; the foot itself kept flat while it bears */
  for (int side = 0; side < 2; side++) {
    bool left = side == 0;
    if (!(b == (left ? ${B.thighL} : ${B.thighR}) || b == (left ? ${B.shinL} : ${B.shinR}) || b == (left ? ${B.footL} : ${B.footR}))) continue;
    vec2 f = left ? fL : fR;
    vec2 a = ik2(vec2(hipY, 0.0), vec2(${JOINT.ankleL[1]} + f.y, f.x), L1, L2, false);
    float x = left ? ${JOINT.hipL[0]} : ${JOINT.hipR[0]};
    vec3 hip = vec3(x, ${JOINT.hipL[1]}, 0.0), knee = vec3(x, ${JOINT.kneeL[1]}, 0.0), ankle = vec3(x, ${JOINT.ankleL[1]}, 0.0);
    if (b == (left ? ${B.footL} : ${B.footR})) {
      /* flat while it bears; toes down as it leaves the ground */
      float s = fract(left ? ph : ph + 0.5), u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
      limb(p, n, ankle, -a.y + (goes ? -0.5 * sin(PI * u) * (1.0 - u) : 0.0));
    }
    if (b != (left ? ${B.thighL} : ${B.thighR})) limb(p, n, knee, a.y - a.x);
    limb(p, n, hip, a.x);
    p.y += bob;
  }
  /* The musket, modelled upright with its butt at the origin: where the butt is (mt), how it leans forward (ma) and aside (mr); the hands go
     to it, at gL and gR along it. The chest turns half right (twist) where the drill has a man bring his left hand far forward. */
  bool off = slotKind(aSlot) > 2.5 && slotKind(aSlot) < 3.5;
  vec3 mt; vec4 mq; vec2 grip; holdOf(hd.y, seed, mt, mq, grip);
  /* L-122: a musket for a staff goes before him with every other step; under the man who is carried go two poles, one in the right hand of him who goes first, one in the left of the second */
  if (gOver > 0.5 || run && one > 6.5 && one < 7.5) mq.x -= 0.45 + 0.4 * hash11(seed * 67.9);
  if (hurt && gLed < 4.5 && goes) { float c_ = cos(6.2831853 * ph); mt += vec3(0.05, 0.07 * max(0.0, -sin(6.2831853 * ph)), -0.2 - 0.17 * c_); mq.x += 0.1 * c_; }
  if (bears) { float x_ = gLed < 7.5 ? 0.2 : -0.2; mt = vec3(x_, 0.76 - bob, gLed < 7.5 ? -0.2 : 0.2); mq = vec4(gLed < 7.5 ? 0.5 * PI : -0.5 * PI, 0.0, 0.0, 0.0); }
  bool turns = hd.z < 1.0 && hd.x != hd.y && !off; vec2 gripA = grip;
  if (turns) { vec3 t0; vec4 q0; holdOf(hd.x, seed, t0, q0, gripA); mt = mix(t0, mt, hd.z); mq = mix(q0, mq, hd.z); }
  if (melee && mp > 0.5 && mp < 1.5) {
    mt += vec3(0.0, 0.1 * thrust, -0.38 * thrust); mq.x += 0.12 * thrust; mq.y = 0.22 * sin(uTime * 2.3 + seed * 50.0) * (1.0 - thrust);
    /* L-129: one holds it low, another high, a third across him; who has daylight before him stands on his guard */
    mq.x += (hash11(seed * 63.7) - 0.4) * (0.5 + 0.4 * gDay) * (1.0 - thrust); mq.y += (hash11(seed * 27.1) - 0.5) * 0.5 * (1.0 - thrust);
    if (club > 0.0) { mt = mix(mt, vec3(0.04, 1.34, -0.7), club); mq = mix(mq, vec4(1.05, 0.72, PI, -0.3), club); grip = mix(grip, vec2(0.74, 0.36), club); }
    if (rank > 0.5) { mq.x += 0.5; mt.y += 0.06; }   // who stands behind holds it up, over his comrades
  }
  /* Z-7. Rest and the shoulder carry while dressing a halted line. One stable attitude per man in all three meshes.
     The arm and the stock keep their common grip. Never change a drill,
     a shot, the pace or the position of either foot. */
  bool waiting = !goes && (gait < .5 || idle > .5) && !off && gLed < .5;
  bool carrying = goes && gait < .5 && mp < .5 && !off && gLed < .5;
  float tired = 0., list = 0.;
  if (waiting || carrying) {
    tired = smoothstep(.21, .90, hash11(seed * 32.17));
    list = (hash11(seed * 39.73)-.5) * .135;
    if (mp < .5 && !turns) {
      mq.x += .185*(carry-.5) + .09*tired;
      mq.y += .115*(build-.5) + .04*list;
    }
    if (b == ${B.head}) {
      vec3 pivot = vec3(0., ${JOINT.neck[1]}, 0.);
      limb(p,n,pivot,.043 - .226*tired);
      limbY(p,n,pivot,(hash11(seed * 13.6)-.5)*.41);
      limbZ(p,n,pivot,(carry-.5)*.17);
    }
    lean += .118*tired*(1.-sit);
  }
  /* he who sits has the musket upright between his knees, its butt on the ground; both hands are on it, or the left lies low, by his knee */
  if (sit > 0.0) {
    float ka = hash11(seed * 7.7) - 0.5, kb = hash11(seed * 57.3); vec3 o = vec3(0.0, 0.95, 0.0), m1 = rx(vec3(0.05 * kb, 0.02 - bob, -0.33 + 0.05 * ka) - o, lean) + o;
    vec4 q1 = vec4(0.16 + 0.12 * ka + lean, -0.06 - 0.08 * kb, 0.0, 0.0); vec2 g1 = vec2(kb < 0.5 ? 0.42 : 0.62, 0.53 + 0.05 * ka);
    if (mp < 7.5 || mp > 8.5) {
      if (hd.y > 3.5 && hd.y < 4.5 || hd.y > 8.5 && hd.y < 9.5) mt.y -= bob;
      mt = mix(mt, m1, sit); mq = mix(mq, q1, sit); gripA = grip; grip = g1; turns = true; hd = vec3(hd.y, 14.0, sit);
    }
    if (b == ${B.head}) limb(p, n, vec3(0.0, ${JOINT.neck[1]}, 0.0), sit * (0.7 * lean - 0.34 * hash11(seed * 63.1)));
  }
  float ma = mq.x, mr = mq.y, twist = mq.w;
  /* L-104: he stands under fire and waits (shared/underfire.ts): looks after the ball that has gone by, prays, crosses himself, turns to his neighbour; going
     back step by step he looks over his shoulder. Only who is near enough to be seen at it, and whose hands and eyes are not at the drill */
  vec3 wait = vec3(0.0, 0.0, -1.0); vec2 after = vec2(0.0); float hot = 0.0;
  if (calm > 0.0 && gLed < 0.5 && distance(at, uEye) < 70.0) {
    hot = hotOf(floor(abs(U(7, row).w)) * 0.01) * calm;
    after = seesOff(at.xz, yaw, seed) * calm;
    if (gait > 2.1 && gait < 2.4) wait.x = overShoulder(seed) * hot;
    else if (!goes && nth > -0.5 && hot > 0.0) {
      float ranks = max(U(1, row).y, 1.0), file = floor(nth / ranks);
      wait = waits(seed, hash11(floor(file * 0.5) * 0.317 + (nth - file * ranks) * 7.13 + float(row) * 0.0719), mod(file, 2.0) < 0.5, gait > 3.5 && gait < 6.5 && waxOf(u9.y) > 0.5);
      wait.xy *= hot;
    }
  }
  /* arms, by what the hands are doing: the swing, the bend, the turn aside */
  float swing = goes ? (fR.x - fL.x) / max(d, 0.1) : 0.0;
  vec3 aL, aR, aL0, aR0;
  vec3 sL = vec3(${JOINT.shoulderL[0]}, ${JOINT.shoulderL[1]}, 0.0), sR = vec3(${JOINT.shoulderR[0]}, ${JOINT.shoulderR[1]}, 0.0);
  /* (as if the shoulders had turned already) */
  vec3 toL = ry(sL, twist), toR = ry(sR, twist);
  bool lowL = true, lowR = true, lowL0 = true, lowR0 = true;
  /* L-129: however he turns it in the fight, both hands stay on the musket: each takes it as near its usual place as the arm reaches */
  if (melee && mp > 0.5 && mp < 1.5) {
    vec3 dir = rz(rx(vec3(0.0, 1.0, 0.0), ma), mr);
    grip.x = within(mt + vec3(-0.012, -0.034, 0.0) - toL, dir, grip.x); grip.y = within(mt + vec3(0.028, -0.008, 0.0) - toR, dir, grip.y);
  }
  armsOf(hd.y, grip, mt, ma, mr, ram, swing, work, toL, toR, aL, aR, lowL, lowR);
  if (turns) armsOf(hd.x, gripA, mt, ma, mr, ram, swing, work, toL, toR, aL0, aR0, lowL0, lowR0);
  /* L-83, L-110. At the gun a handhold drives both the tool and the two arms. The tools are laid in the gun's own frame, so that the sponge goes into the bore and the
     match comes to the vent; the hands go to them from the shoulder of a man who stands, bends and is as tall as he is (shared/gunners.ts) */
  float stout = hash11(seed * 45.3) - 0.5, tall = statureOf(nth, seed, U(1, row), u4, u6.y > 5.5, tallOf(nth, U(1, row), u4, u9));
  if (serving) {
    vec3 hR, hL; vec2 on; serveHands(post, bent.zw, hR, hL, on);
    vec3 pv = vec3(0.0, 0.95, 0.0), k = vec3(1.0 + 0.1 * stout, 1.0, 1.0 + 0.09 * stout) * tall;
    hR = rx(hR / k - vec3(0.0, bob, 0.0) - pv, lean) + pv; hL = rx(hL / k - vec3(0.0, bob, 0.0) - pv, lean) + pv;
    vec3 rR = vec3(0.285, 0.86 + 0.03 * carry, -0.07 + 0.15 * swing), rL = vec3(-0.285, 0.86 + 0.03 * build, -0.07 - 0.15 * swing);
    lowL = lowR = false;
    aR = armTo(mix(rR, hR, on.x) - toR, 1.0, false); aL = armTo(mix(rL, hL, on.y) - toL, -1.0, false);
  }
  /* what is in his hands goes with the gun, not with the body; the pouch hangs at his belt */
  bool implement = b == ${B.rammer} || b == ${B.pouch} || b == ${B.linstock} || b == ${B.charge}, handed = false;
  if (implement) {
    if (serving && b == ${B.pouch} && (post == 1 || post == 3)) p = post == 1 ? ry(p, 1.35) + vec3(-0.225, 0.93, 0.02) : p * 0.71 + vec3(0.04, 1.03, -0.2);
    else if (serving && toolAt(post, b, p, n)) handed = true;
    else { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    if (post == 1 && !handed) n = ry(n, 1.35);
  }
  /* an officer: the sword at the carry, its blade against the right shoulder; raised and pointed forward at the charge; the left
     hand by the scabbard (the carriage is ours: the plates and the regulation's pages we hold do not draw it) */
  float sw = 0.36;
  if (off) {
    aL = vec3(0.06 - swing * 0.15, 0.4, 0.0); lowL = lowR = true; twist = 0.0; toL = sL; toR = sR;
    if (run) { aR = vec3(2.05 + 0.12 * sin(ph * 6.2831853), 0.25, 0.0); sw = aR.x + aR.y - PI; } else aR = vec3(0.2, 1.25, 0.0);
    flash = 0.0;
  }
${BEARER_VS.hold}  /* the wounded man's arm is over the shoulders of the man who leads him, that man's right arm behind his back */
  if (gLed > 0.5 && gLed < 1.5) { lowL = false; aL = armTo(vec3(-0.42, 1.47, 0.05) - toL, -1.0, false); }
  else if (gLed > 1.5 && gLed < 2.5) { lowR = true; aR = armTo(vec3(0.34, 1.05, 0.12) - toR, 1.0, true); }
  /* L-122: a hand pressed to his side; the hurt arm held against the breast; both hands on the poles; a hand on his breast, the other hanging */
  else if (hurt && sit < 0.5) {
    float h_ = hash11(seed * 7.7); lowL = true;
    aL = armTo(gLed < 4.5 ? vec3(-0.13 - 0.05 * h_, 1.02 + 0.22 * h_, -0.15) - toL : vec3(0.09, 1.16 + 0.1 * h_, -0.19) - toL, -1.0, true);
    if (mp < 5.5 && gLed > 4.5) { lowR = true; aR = armTo(vec3(-0.05, 1.1 + 0.1 * h_, -0.22) - toR, 1.0, true); }
  }
  else if (bears) { float z_ = gLed < 7.5 ? 0.07 : -0.09; lowL = lowR = true; aL = armTo(vec3(-0.21, 0.79, z_) - toL, -1.0, true); aR = armTo(vec3(0.21, 0.79, z_) - toR, 1.0, true); }
  else if (borne) { lowL = true; aL = armTo(vec3(0.05, 1.12, -0.17) - toL, -1.0, true); aR = hash11(seed * 7.7) < 0.5 ? vec3(0.05, 0.25, 0.0) : aR; }
  if (wait.z >= 0.0 && !off) { vec4 sign_ = crossing(wait.z); aR = mix(aR, armTo(sign_.xyz - toR, 1.0, false), sign_.w * hot); lowR = false; }
  bool armL = b == ${B.upperArmL} || b == ${B.foreArmL}, armR = b == ${B.upperArmR} || b == ${B.foreArmR};
  if (armL || armR) {
    vec3 from = armL ? sL : sR, to = armL ? toL : toR, p0 = p, n0 = n; bool fore = b == ${B.foreArmL} || b == ${B.foreArmR};
    arm(p, n, fore, armL, from, to, armL ? aL : aR, armL ? lowL : lowR);
    /* between two holds the arm goes from the one to the other, both on the musket where it is now */
    if (turns) { arm(p0, n0, fore, armL, from, to, armL ? aL0 : aR0, armL ? lowL0 : lowR0); p = mix(p0, p, hd.z); n = normalize(mix(n0, n, hd.z) + 1e-5); }
  }
  /* the chest turns, the waist stays with the hips: the coat's hem does not cut into the trousers */
  if (b == ${B.torso}) { float turn = twist * smoothstep(0.96, 1.12, p.y); p = ry(p, turn); n = ry(n, turn); }
  if (b == ${B.musket} && off) {
    vec3 e = vec3(${JOINT.elbowR[0]}, ${JOINT.elbowR[1]}, 0.0), sh = vec3(${JOINT.shoulderR[0]}, ${JOINT.shoulderR[1]}, 0.0);
    vec3 hand = rx(rx(vec3(${JOINT.elbowR[0]}, 0.83, -0.035) - e, aR.y) + e - sh, aR.x) + sh;
    p = rx(p, sw) + hand; n = rx(n, sw);
  } else if (b == ${B.musket}) {
    if (mp > 4.5 && mp < 5.5) { p *= 0.0; }
    else {
      bool fl = part > ${P.flash - 0.5} && part < ${P.flash + 0.5};
      if (fl) {
        /* the flame: narrow at the muzzle, torn open at the end, no two alike (the fragment thins it out) */
        vec3 q = (p - vec3(0.0, 1.5, -0.036)) / 0.08; float far_ = q.y * 0.5 + 0.5, torn = hash11(dot(sign(q.xz), vec2(3.7, 7.9)) + seed * 90.0);
        q.xz = r2(q.xz, seed * 40.0) * mix(0.022, 0.05 + 0.07 * torn, far_);
        p = vec3(0.0, 1.5, -0.036) + vec3(q.x, far_ * (0.24 + 0.26 * torn), q.z) * flash;
      }
      if (bears) p.y *= 1.5;
      /* levelled, the barrel lies above the stock */
      if (mq.z != 0.0) { p = ry(p, mq.z); n = ry(n, mq.z); }
      p = rz(rx(p, ma), mr) + mt; n = rz(rx(n, ma), mr);
    }
  }
  /* the coat's tails swing with the stride */
  if (b == ${B.tails}) limb(p, n, vec3(0.0, 0.98, 0.1), 0.1 * swing + (run ? 0.25 : 0.0) - (0.98 - lean) * sit);
  /* A glance settles for a moment before the eyes return to the front.
     Only standing figures close enough to see a face need this motion. */
  if (b == ${B.head} && !goes && (gait < .5 || idle > .5) && distance(at, uEye) < 60.) {
    float pace = hash11(seed * 3.3);
    float look = sin(uTime * (.26 + .19 * pace) + seed * 40.);
    float turn = look * smoothstep(.76, .94, abs(look));
    vec3 neck = vec3(0., 1.47, 0.);
    turn *= 1. - .85 * hot;
    limbY(p, n, neck, turn * (.17 + .22 * idle));
    limb(p, n, neck, .009 * breath - .045 * abs(turn));
  }
  if (b == ${B.head} && st.x + st.z + after.y + abs(wait.x) + wait.y > 0.0) {
    vec3 neck = vec3(0.0, 1.47, 0.0); float else_ = (1.0 - st.z) * (1.0 - after.y);
    limb(p, n, neck, -0.55 * st.x - 0.2 * st.z - wait.y * else_); limbY(p, n, neck, st.y + (1.0 - st.z) * after.x + wait.x * else_);
  }
  /* some of those who run look back */
  if (b == ${B.head} && gAlone > 0.35 && goes) limbY(p, n, vec3(0., 1.47, 0.), (hash11(seed * 9.1) < 0.5 ? 1.0 : -1.0) * smoothstep(0.55, 0.85, sin(uTime * 0.5 + seed * 50.0)) * 1.1);
  if (b == ${B.head} && gLed > 0.5 && gLed < 1.5) limb(p, n, vec3(0., 1.47, 0.), -0.3);
  if (b == ${B.head} && hurt) { limb(p, n, vec3(0., 1.47, 0.), -0.12 - 0.34 * hash11(seed * 9.1)); limbZ(p, n, vec3(0., 1.47, 0.), 0.4 * (hash11(seed * 5.9) - 0.5)); }
  if (b == ${B.head} && borne) limbY(p, n, vec3(0., 1.47, 0.), 1.5 * (hash11(seed * 9.1) - 0.5));
  /* the upper body leans over the hips: forward at the run; it rides on the hips */
  bool upper = implement && !handed || b == ${B.torso} || b == ${B.head} || b == ${B.tails} || (b >= ${B.upperArmL} && b <= ${B.musket});
  if (upper || b == ${B.root}) {
    if (upper) {
      if (waiting || carrying) limbZ(p,n,vec3(0.,.95,0.),list);
      /* the breath: the chest fills and the shoulders rise a few millimetres */
      if (b == ${B.torso} && p.y > 1.05) p.z *= 1.0 + 0.018 * breath * smoothstep(1.05, 1.3, p.y);
      p.y += 0.0035 * breath * smoothstep(1.0, 1.4, p.y);
      p = rx(p - vec3(0.0, 0.95, 0.0), -lean) + vec3(0.0, 0.95, 0.0); n = rx(n, -lean);
    }
    p.y += bob;
    p.x += shift * 0.25 * (p.y > 0.8 ? 1.0 : 0.0);
  }
  /* L-98: nor do two men shrink from a ball alike: to one side or the other, with this or that shoulder first */
  if (upper && st.x > 0.0) {
    vec3 o = vec3(0.0, 0.95, 0.0); float aside = st.x * 0.5 * (hash11(seed * 83.9) - 0.5), about = st.x * 0.7 * (hash11(seed * 91.3) - 0.5);
    p = ry(rz(p - o, aside), about) + o; n = ry(rz(n, aside), about);
  }
  /* nor of one build: lean and stout, across the shoulders and through the body */
  if (!handed) p.x *= 1.0 + 0.1 * stout;
  if (upper || b == ${B.root}) p.z *= 1.0 + 0.09 * stout;
  /* L-101: his own height, by the lists of 1812 and by his place in the company (shared/stature.ts) */
  if (!handed) p *= tall;
  p.z += 0.08 * sit;
  if (borne) { p = vec3(p.x, 0.9 - p.z, p.y - 0.95 * tall); n = vec3(n.x, -n.z, n.y); }   // L-122: on his back, feet first
  vec3 w = ry(p, yaw) + at;
  vN = ry(n, yaw);
  vW = w;
  vPart = part; vOpen = tint.x; vOwn = manOf(seed, part, tint);
  if (abs(tint.y - ${MOUSTACHE.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, waxOf(u9.y));
  vRow = u2.w;
  vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
  vFlash = flash;
  vTone = 0.9 + 0.2 * hash11(seed * 31.7);
  vWorn = marks; if (gLed > 0.5 && gLed < 1.5 && marks.w < 0.5) vWorn.w = 3.0;
  if (bare && uBare.z < 1.5 && marks.w < 9.5) vWorn.w += 10.0;
  if (vWorn.w > 9.5 && b == ${B.head}) vWorn.z = hash11(seed * 73.7);   // on a bare head: which hair is his
${BEARER_VS.hang}  fadeOf(aSlot, at);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

/* ───────── the horse and its rider ───────── */
const HORSE_VS = /* glsl */ `
${COMMON}
${FADE}
${RIDERLESS_GLSL}
${RIDER_GLSL({ ...B, belts: P.belts, steel: P.steel })}
${STANDING_GLSL}
${STARTLE_GLSL}${UNDERFIRE_GLSL}
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
${BARE}
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
void limb(inout vec3 p, inout vec3 n, vec3 pivot, float a) { p = rx(p - pivot, a) + pivot; n = rx(n, a); }
void main() {
  vec3 at; float yaw; float rank; float own; float walking;
  vec4 marks = marksOf(aSlot.z, foughtOf(int(aSlot.x + 0.5)));
  if (goneFrom(isBare(aSlot), marks.w > 9.5) || !place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row);
  float gait = u2.x, seed = aSlot.z;
  int b = int(bone + 0.5);
  vec3 n = normal, p = shaven(position, n, tint.y, seed);
  /* a team's off horse (the right of a pair) carries no driver and no saddle */
  bool team = abs(U(0, row).w - 6.0) < 0.5;
  bool offside = team && mod(aSlot.y, 2.0) > 0.5, single = !team && riderless(U(8, row).zw, aSlot.y, U(4, row).z);
  if (offside || single) {
    /* L-96: nor a horse of the ranks whose rider has been shot; its saddle stays, the reins lie on it */
    if (reinEnd(b, part)) { p += POMMEL; b = ${B.body}; }
    else if (ofRider(b) || b == ${B.seat}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  }
  if (b == ${ASTRIDE}) b = ${B.body};
  /* the gait: walk (four beats), trot (diagonal pairs), gallop and charge (the hind pair, then the fore pair) — the share of
     the stride each hoof bears, the lift, and the order of the feet: fore left, fore right, hind left, hind right */
  bool goes = (gait > 0.5 && gait < 3.5) || walking > 0.5;
  float g = walking > 0.5 && gait < 0.5 ? 1.0 : gait > 7.5 ? gPace : gait;
  float beta = g < 1.5 ? 0.62 : g < 2.5 ? 0.45 : g < 3.5 ? 0.3 : 0.6;
  float lift = g < 1.5 ? 0.12 : g < 2.5 ? 0.2 : 0.3;
  vec4 off = g < 1.5 ? vec4(0.25, 0.75, 0.0, 0.5) : g < 2.5 ? vec4(0.0, 0.5, 0.5, 0.0) : vec4(0.4, 0.52, 0.0, 0.12);
  float stride = max(u2.z, 0.8);
  float ph = ((gait > 0.5 && gait < 3.5 || gPace > 0.5 && gait > 7.5 ? gHome * u2.y : 0.0) + own) / stride + hash11(seed * 7.7) * (g > 2.5 ? 0.18 : 0.08);
  float d = beta * stride;
  /* the body: the gallop rocks it, the trot bounces it twice a stride; the neck nods with the walk and the gallop */
  float pitch = (goes && g > 2.5 ? 0.055 * sin(6.2831853 * (ph - 0.15)) : 0.0) + 0.1 * gFight * max(0.0, sin(uTime * (0.9 + 0.6 * hash11(seed * 23.3)) + seed * 40.0));
  float bob = goes ? (g > 2.5 ? 0.05 * sin(6.2831853 * (ph - 0.35)) : g > 1.5 ? 0.03 * abs(sin(6.2831853 * ph)) : 0.012 * sin(12.566 * ph)) : 0.0;
  float nod = goes ? (g < 1.5 ? 0.06 * sin(12.566 * ph) : g > 2.5 ? 0.09 * sin(6.2831853 * (ph + 0.1)) : 0.02 * sin(12.566 * ph)) : 0.04 * sin(uTime * 0.3 + seed * 20.0) - 0.03;
  /* nobody holds its head up */
  if (single) nod -= (goes ? 0.08 : 0.24 + 0.2 * sin(uTime * 0.11 + seed * 31.0)) * (1.0 - gFight);
  vec3 piv = vec3(0.0, 1.25, 0.0);
  /* L-97: at rest between the second it came and the second it goes on (shared/standing.ts): a hind leg slack, the croup down on that side, the body over to the other */
  vec4 stood = U(9, row);
  float rest = goes || gFight > 0.0 ? 0.0 : settled(stood.x, stood.y, seed);
  vec2 slack = rest > 0.0 ? slackAt(seed, rest) : vec2(0.0), look = rest > 0.0 ? neckAt(seed, rest) : vec2(0.0);
  float over = (slack.x - slack.y) * ${HIND.over.toFixed(3)} + 0.007 * rest * sin(uTime * 0.37 + seed * 50.0);
  if (rest > 0.0) nod = max(nod + look.x, -0.52);
  /* L-98: a ball close by: the horse throws up its head, the rider bends to its neck; he looks round at him who falls beside him */
  vec3 st = startled(at.xz, yaw, seed);
  nod += (0.12 - min(nod, 0.0) * 0.6) * st.x;
  /* legs */
  if (b >= ${B.legFL} && b <= ${B.legHRlow} || b >= ${B.hoofFL} && b <= ${B.hoofHR}) {
    int leg = b >= ${B.hoofFL} ? b - ${B.hoofFL} : (b - ${B.legFL}) / 2;
    bool low = b < ${B.hoofFL} && ((b - ${B.legFL}) - leg * 2) == 1, hoof = b >= ${B.hoofFL};
    bool fore = leg < 2;
    float o = leg == 0 ? off.x : leg == 1 ? off.y : leg == 2 ? off.z : off.w;
    float s = fract(ph - o);
    vec2 f = goes ? foot(s, beta, d, lift) : vec2(0.0);
    vec4 set = rest > 0.0 ? hoofAt(leg, seed, rest, slack) : vec4(0.0);
    f += vec2(-set.x, set.z);
    float zr = fore ? ${HORSE.fore.z.toFixed(3)} : ${HORSE.hind.z.toFixed(3)}, top = fore ? ${HORSE.fore.top.toFixed(3)} : ${HORSE.hind.top.toFixed(3)}, knee = fore ? ${HORSE.fore.knee.toFixed(3)} : ${HORSE.hind.knee.toFixed(3)};
    /* the knee stands a little behind the line of the leg: an angle taken from an exact nought came out as a half turn in some drivers,
       and the forelegs stood up inside the horse */
    float kz = zr + (fore ? ${HORSE.fore.kneeBack.toFixed(3)} : ${HORSE.hind.hockBack.toFixed(3)});
    vec3 P0 = vec3(0.0, top, zr), K0 = vec3(0.0, knee, kz), F0 = vec3(0.0, 0.0, zr - 0.02);
    /* the joint where the leg leaves the body, carried by the body's rock and bounce */
    vec3 P1 = rx(P0 - piv, pitch) + piv + vec3(0.0, bob - (leg == 2 ? slack.x : leg == 3 ? slack.y : 0.0) * ${HIND.croup.toFixed(3)}, 0.0);
    float L1 = length(K0.yz - P0.yz), L2 = length(F0.yz - K0.yz);
    vec2 a = ik2(P1.yz, vec2(f.y, zr - 0.02 + f.x), L1, L2, !fore);
    float restU = atan(-(K0.z - P0.z), -(K0.y - P0.y)), restL = atan(-(F0.z - K0.z), -(F0.y - K0.y));
    float tu = a.x - restU, tl = a.y - restL;
    if (hoof) {
      /* the hoof flat on the ground while it bears; the toe flicks back as it leaves */
      float u = goes && s >= beta ? (s - beta) / (1.0 - beta) : 0.0;
      limb(p, n, vec3(0.0, ${HORSE.fore.fetlock}, zr), -tl + (fore ? -1.0 : 0.6) * sin(PI * u) * 0.9 - set.w * (fore ? 0.95 : ${HIND.toe.toFixed(2)}));
    }
    if (low || hoof) limb(p, n, K0, tl - tu);
    limb(p, n, P0, tu);
    p += P1 - P0;
    if (rest > 0.0) p.x += mix(set.y, over, clamp(p.y / top, 0.0, 1.0));
  } else {
    if (b == ${B.hhead}) limb(p, n, vec3(0.0, 1.8, -1.0), nod * 0.6);
    /* at rest the neck bends along its length, from the withers to the poll; an ear goes back for a moment */
    if (rest > 0.0 && b == ${B.hhead} && position.y > 1.9 && part > ${P.hide - 0.5} && part < ${P.hide + 0.5}) limb(p, n, vec3(0.0, 1.9, -1.03), 0.5 * rest * smoothstep(0.75, 0.95, sin(uTime * 0.83 + seed * 90.0 + step(0.0, position.x) * 2.1)));
    if (b == ${B.neck} || b == ${B.hhead}) {
      vec3 w0 = vec3(0.0, 1.36, -0.58); float k = b == ${B.hhead} ? 1.0 : mix(1.0, stSmooth(dot(position - w0, vec3(0.0, 1.19, -1.136)) / 0.75), rest);
      limb(p, n, w0, nod * k);
      if (look.y != 0.0) { p = ry(p - w0, look.y * k) + w0; n = ry(n, look.y * k); }
    }
    if (b == ${B.body} && rest > 0.0) p.y -= ${HIND.croup.toFixed(3)} * smoothstep(-0.1, 0.6, position.z) * (slack.x * smoothstep(0.0, 0.2, -position.x) + slack.y * smoothstep(0.0, 0.2, position.x));
    if (b == ${B.tail} && rest > 0.0) { vec3 o = vec3(0.0, 1.36, 0.86); float a = whisk(seed, max(0.0, o.y - position.y), rest); p = rz(p - o, a) + o; n = rz(n, a); }
    if (b == ${B.tail}) limb(p, n, vec3(0.0, 1.36, 0.86), -0.35 * (g > 1.5 && goes ? 1.0 : 0.2) + 0.08 * sin(uTime * 0.8 + seed * 9.0));
    /* the rider: the sabre at the shoulder, forward at the charge; he leans into it */
    float charge = goes && g > 2.5 && gHome > 0.0 && gFight < 0.5 ? 1.0 : 0.0, ua = 0.3 + charge, fa = 0.9 + charge * 0.4, wa = charge > 0.5 ? -1.4 : -0.1, twist = 0.0;
    if (gFight > 0.0) {
      /* in the mêlée (L-95): he turns in the saddle to the adversary at his right hand, raises the sabre, cuts, and comes back to the guard, each in a time of his own; a lance thrusts */
      float c = fract(uTime / (2.3 + 1.5 * hash11(seed * 41.3)) + hash11(seed * 59.9)), up = smoothstep(0.0, 0.3, c) * (1.0 - smoothstep(0.36, 0.46, c)), cut = smoothstep(0.36, 0.46, c) * (1.0 - smoothstep(0.55, 0.85, c));
      vec3 to = U(6, row).z > 7.5 ? vec3(0.95 + 0.4 * cut - 0.3 * up, 1.4 - 1.0 * cut + 0.5 * up, -1.45) : vec3(1.35 + 1.3 * up - 0.3 * cut, 0.8 - 0.55 * cut, -0.35 + 1.3 * up - 1.5 * cut);
      ua = mix(ua, to.x, gFight); fa = mix(fa, to.y, gFight); wa = mix(wa, to.z, gFight); twist = gFight * (0.75 - 0.25 * up + 0.2 * cut);
    }
    /* at rest: he looks about, sits forward or back, takes the hand with the sabre down on his thigh, bends to the horse's neck */
    vec4 man = rest > 0.0 && b != ${B.body} ? riderAt(seed, rest) : vec4(0.0);
    /* L-104: he looks after the ball that has gone by; not at the charge, nor sabre in hand among the enemy */
    vec2 after = b == ${B.torso} || b == ${B.head} ? seesOff(at.xz, yaw, seed) * (1.0 - charge) * (1.0 - gFight) : vec2(0.0);
    man.x *= 1.0 - after.y;
    if (U(6, row).z > 7.5) man.z = 0.0;
    ua = mix(ua, 0.05, man.z); fa = mix(fa, 0.62, man.z); wa = mix(wa, 0.34, man.z);
    if (b == ${B.foreArmR}) limb(p, n, vec3(0.22, 1.88, 0.05), fa);
    if (b == ${B.upperArmR} || b == ${B.foreArmR}) limb(p, n, vec3(0.2, 2.15, 0.05), ua);
    if (b == ${B.foreArmL}) limb(p, n, vec3(-0.22, 1.88, 0.05), mix(1.25 + charge * 0.2, 0.45, man.w));
    if (b == ${B.upperArmL} || b == ${B.foreArmL}) limb(p, n, vec3(-0.2, 2.15, 0.05), mix(0.12 + charge * 0.3, 1.0 + 0.12 * sin(uTime * 7.0), man.w));
    if (b == ${B.musket}) {
      /* the grip stays in the hand, wherever the arm has taken it */
      vec3 e = vec3(0.22, 1.88, 0.05), sh = vec3(0.2, 2.15, 0.05), t = rx(rx(vec3(0.225, 1.6, 0.03) - e, fa) + e - sh, ua) + sh;
      p = rx(rz(p, -0.15 * man.z), wa) + t; n = rx(rz(n, -0.15 * man.z), wa);
    }
    if (b == ${B.torso} || b == ${B.head} || (b >= ${B.upperArmL} && b <= ${B.musket})) {
      if (twist > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); float a = b == ${B.head} ? twist * 1.25 : b == ${B.upperArmL} || b == ${B.foreArmL} ? twist * 0.5 : twist; p = ry(p - o, a) + o; n = ry(n, a); }
      if (rest > 0.0) {
        /* the trunk goes a little way with the head; the head stays upright over a bent back */
        vec3 o = vec3(0.0, 0.0, 0.05); float a = man.x * 0.25;
        if (b == ${B.head}) { limb(p, n, vec3(0.0, 2.2, 0.05), -0.6 * man.y); a = man.x; }
        p = ry(p - o, a) + o; n = ry(n, a);
      }
      if (b == ${B.head} && st.x + st.z + after.y > 0.0) { vec3 o = vec3(0.0, 0.0, 0.05); limb(p, n, vec3(0.0, 2.2, 0.05), -0.4 * st.x - 0.18 * st.z); float a = st.y + (1.0 - st.z) * after.x; p = ry(p - o, a) + o; n = ry(n, a); }
      float bent = -0.16 * charge + man.y - 0.42 * st.x;
      p = rx(p - vec3(0.0, 1.7, 0.05), bent) + vec3(0.0, 1.7, 0.05); n = rx(n, bent);
    }
    p = rx(p - piv, pitch) + piv; n = rx(n, pitch);
    p.y += bob; p.x += over;
  }
  vec3 w = ry(p, yaw) + at;
  vN = ry(n, yaw);
  vW = w;
  vPart = part; vOpen = tint.x; vOwn = b == ${B.head} || (part > ${P.skin - 0.5} && part < ${P.skin + 0.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
  vRow = u2.w;
  /* the rider's coat, sleeves and head as those of a man on foot: he sits higher than he stands */
  vNap = b == ${B.torso} || b == ${B.head} || b >= ${B.upperArmL} && b <= ${B.foreArmR} ? vec4(position - vec3(0.0, 0.76, 0.05), float(b)) : vec4(position, float(b));
  vFlash = 0.0;
  vTone = 0.85 + 0.3 * hash11(seed * 31.7);
  vWorn = marks; if (marks.w > 9.5 && b == ${B.head}) vWorn.z = hash11(seed * 73.7);
  fadeOf(aSlot, at);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

/* ───────── the gun ───────── */
const GUN_VS = /* glsl */ `
${COMMON}
varying float vFade;
varying float vFadeMode;
attribute float bone;
attribute float part;
attribute vec2 tint;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aSlot;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
void main() {
  vec3 at; float yaw; float rank; float own; float walking;
  if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row), u3 = U(3, row);
  int b = int(bone + 0.5);
  vec3 p = position, n = normal;
  /* the shot: a flash, the recoil back along the trail, then the crew runs the gun up again */
  float tau = uTime - u3.w - hash11(aSlot.z * 2.3) * 3.0;
  float firing = u2.x > 3.5 && u2.x < 4.5 && tau >= 0.0 ? 1.0 : 0.0;
  float flash = firing * (1.0 - smoothstep(0.0, 0.16, tau));
  float back = firing * (tau < 0.5 ? 1.15 * (1.0 - exp(-tau * 14.0)) : 1.15 * (1.0 - smoothstep(6.0, 11.0, tau)));
  if (part > ${P.flash - 0.5} && part < ${P.flash + 0.5}) {
    /* the blast: as narrow as the bore at the muzzle, torn open a metre and more ahead, no two alike */
    vec3 m = vec3(0.0, ${GUN.axis.toFixed(2)}, ${GUN.flash.toFixed(2)}), q = (p - m) / vec3(0.35, 0.35, 0.9); float ahead = -q.z, torn = hash11(dot(sign(q.xy), vec2(3.7, 7.9)) + aSlot.z * 90.0);
    q.xy = r2(q.xy, aSlot.z * 40.0) * mix(0.07, 0.24 + 0.3 * torn, ahead);
    p = m + vec3(q.xy, -ahead * (1.0 + 0.7 * torn)) * flash;
  }
  /* the wheels roll with the way the gun has gone, and back with the recoil */
  /* limbered (trail first, the row's free flag): the wheels roll the other way */
  float dir = U(4, row).w > 0.5 ? -1.0 : 1.0, went = (u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own;
  bool low = b == ${B.lwheel};
  if (low || b == ${B.wheel}) {
    float r = low ? ${GUN.low.toFixed(3)} : ${GUN.wheel.toFixed(3)}, a = ((low ? 0.0 : back) - dir * went) / r;
    vec3 c = vec3(0.0, r, low ? ${LIMBER.toFixed(2)} : 0.0);
    p = rx(p - c, a) + c; n = rx(n, a);
  }
  /* The axle behind the gun rests on a different slope. Fit one rigid frame to
     the two contact patches and the ground along the pole, after wheel spin. */
  if (position.z < 4.5) {
    p.z += back;
  } else {
    yaw -= gAim;   // L-105: the trail is heaved over, the limber behind it stays
    const float axle = ${LIMBER.toFixed(2)}, track = ${GUN.track.toFixed(3)};
    vec2 side = vec2(cos(yaw), sin(yaw)), behind = vec2(-side.y, side.x);
    vec2 base = at.xz + axle * behind;
    float left = ground(base - track * side), right = ground(base + track * side);
    at.y = (left + right) * 0.5;
    float roll = (right - left) / (2.0 * track);
    float slope = (ground(base + 3.9 * behind) - at.y) / 3.9;
    vec3 across = normalize(vec3(1.0, roll, 0.0));
    vec3 up = normalize(vec3(-roll, 1.0, -slope));
    mat3 frame = mat3(across, up, cross(across, up));
    vec3 pivot = vec3(0.0, 0.0, axle);
    p = pivot + frame * (p - pivot);
    n = frame * n;
  }
  vec3 w = ry(p, yaw) + at;
  vN = ry(n, yaw);
  vW = w;
  vPart = part; vOpen = tint.x;
  /* the barrel is of bronze whatever the unit's buttons are (Nilus; the pieces of the Kremlin and of the Musée de l'Armée) */
  vOwn = b == ${B.barrel} && part > ${P.metal - 0.5} && part < ${P.metal + 0.5} ? vec4(0.62, 0.44, 0.2, 0.75) : vec4(0.0);
  vRow = u2.w;
  vNap = vec4(position, float(b));
  vFlash = flash;
  vTone = 1.0; vWorn = vec4(0.0);
  vFade = 0.0; vFadeMode = 0.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

/* ───────── the fallen: where each man went down, falling in under a second, then lying there ───────── */
const FALLEN_VS = /* glsl */ `
${COMMON}
${JOINT_GLSL}
varying float vFade;
varying float vFadeMode;
attribute float bone;
attribute float part;
attribute vec2 tint;
attribute float worn;
varying float vOpen;
varying vec4 vOwn;
attribute vec4 aBody;   // x, z, his facing as he fell, the second he fell
attribute vec4 aWho;    // palette row, how he lies (0 on his back, 1 face down), his seed, 1 for a horse
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vRow;
varying float vFlash;
varying float vTone;
varying vec4 vWorn;
varying vec4 vNap;
${DOWNED_GLSL({ ...B, belts: P.belts, steel: P.steel }, HORSE)}
/* L-109: a wounded man going out of the ranks: bent, one hand to his side, the other on his musket; short uneven steps. gone: how far he has still to go, m */
void outOfRanks(inout vec3 p, inout vec3 n, int b, float seed, float gone, float much) {
  float ph = -gone * 5.4 + seed * 20.0, h = hash11(seed * 7.7);
  bool legL = b == ${B.thighL} || b == ${B.shinL} || b == ${B.footL}, legR = b == ${B.thighR} || b == ${B.shinR} || b == ${B.footR};
  if (legL || legR) {
    float x = legL ? -1.0 : 1.0, s = sin(ph + (legL ? 0.0 : PI)), c = cos(ph + (legL ? 0.0 : PI)), drag = (x > 0.0) == (h > 0.5) ? 0.55 : 1.0;
    if (b != ${B.thighL} && b != ${B.thighR}) limb(p, n, vec3(x * ${JOINT.kneeR[0]}, ${JOINT.kneeR[1]}, 0.0), -(0.22 + 0.55 * drag * max(0.0, c)) * much);
    limb(p, n, vec3(x * ${JOINT.hipR[0]}, ${JOINT.hipR[1]}, 0.0), (0.12 + 0.34 * drag * s) * much);
    p.y -= 0.02 * much;
    return;
  }
  if (b == ${B.musket}) {
    /* the musket goes forward with every other step, its butt on the ground */
    p = vec3(0.25 + p.x, p.y, p.z - 0.46 - 0.16 * sin(ph)); return;
  }
  if (b == ${B.upperArmR} || b == ${B.foreArmR}) {
    if (b == ${B.foreArmR}) limb(p, n, vec3(${JOINT.elbowR[0]}, ${JOINT.elbowR[1]}, 0.0), (1.2 + 0.12 * sin(ph)) * much);
    limb(p, n, vec3(${JOINT.shoulderR[0]}, ${JOINT.shoulderR[1]}, 0.0), (0.42 + 0.25 * sin(ph)) * much);
  } else if (b == ${B.upperArmL} || b == ${B.foreArmL}) {
    if (b == ${B.foreArmL}) { limbZ(p, n, vec3(${JOINT.elbowL[0]}, ${JOINT.elbowL[1]}, 0.0), (0.95 + 0.5 * h) * much); limb(p, n, vec3(${JOINT.elbowL[0]}, ${JOINT.elbowL[1]}, 0.0), 0.75 * much); }
    limb(p, n, vec3(${JOINT.shoulderL[0]}, ${JOINT.shoulderL[1]}, 0.0), 0.12 * much);
  } else if (b == ${B.head}) limb(p, n, vec3(0.0, ${JOINT.neck[1]}, 0.0), -(0.2 + 0.25 * h) * much);
  /* and all above the belt bends forward, more at one step than at the other */
  float lean = (0.36 + 0.24 * h + 0.05 * sin(ph)) * much * (b == ${B.body} ? smoothstep(0.82, 1.06, p.y) : 1.0);
  limb(p, n, vec3(0.0, ${JOINT.waist[1]}, 0.0), -lean); limbZ(p, n, vec3(0.0, ${JOINT.waist[1]}, 0.0), 0.05 * sin(ph) * much);
}
void main() {
  if (worn < -0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }   // what the hat hides
  float age = uTime - aBody.w;
  /* L-109: a man hit in the ranks who falls some steps from them has come there on his feet (shared/lying.ts) */
  float outOf = 0.0, outTo = 0.0, onFeet = 0.0;
  if (aWho.w < 0.5) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; outOf = 0.1 * (o - 100.0 * floor(o / 100.0)); outTo = atan(-cos(a), sin(a)); }
  if (age < -outOf / ${ROOM.pace}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int b = int(bone + 0.5);
  vec3 n = normal, p = shaven(position, n, tint.y, aWho.z);
  /* L-102: of a man on foot w says who of his unit wears a moustache, and whether it is waxed (gatherFallen()) */
  float wax = step(0.21, aWho.w) * step(aWho.w, 0.5);
  if (abs(tint.y - ${MOUSTACHE.toFixed(1)}) < 0.1 && !moustached(aWho.z, (aWho.w - 0.22 * wax) * 5.0)) p -= n * 0.05;
  float seed = aWho.z, k = clamp(age / 0.75, 0.0, 1.0);
  float fall = k * k, air = 0.0;
  if (aWho.w > 0.5) {
    /* a horse goes over on its side, its rider is thrown clear of it; or he alone falls (L-96) */
    if (!downed(p, n, b, part, position, seed, age, aWho.w, mod(aWho.y, 2.0), air)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    if (b == ${ASTRIDE} || reinEnd(b, part)) b = ${B.body};
  } else {
    if (outOf > 0.0 && k < 1.0) { onFeet = 1.0 - fall; outOfRanks(p, n, b, seed, -${ROOM.pace} * min(age, 0.0), onFeet); }
    /* No working hands here. Lay the existing staff beside the fallen gunner. */
    if (b == ${B.pouch} || b == ${B.charge} || b == ${B.linstock}) { gl_Position = vec4(2.,2.,2.,1.); return; }
    if (b == ${B.rammer}) { p = vec3(-.43+p.x, .045-p.z, p.y-.65); n = vec3(n.x,-n.z,n.y); }
    /* the musket falls from his hands and lies beside him */
    else if (part > ${P.flash - 0.5} && part < ${P.flash + 0.5}) p *= 0.0;
    else if (b == ${B.musket}) {
      float dir = mod(aWho.y, 2.0) > 0.5 ? -1.0 : 1.0; float slip = .09 + .16*hash11(seed*14.);
      vec3 staff = p, staffN = n;
      p = vec3(.53, .024, 0.) + ry(vec3(p.x, p.z*.4, dir * (p.y - .25)), -dir*slip);
      n = ry(vec3(n.x, n.z, n.y), -dir*slip);
      if (onFeet > 0.0) { p = mix(p, staff, onFeet); n = normalize(mix(n, staffN, onFeet) + 1e-4); }
    }
    else {
      /* Z-7. Settle on one side, independently of the direction of the fall.
         Rotate the child at the knee/elbow before moving the whole chain.
         Never re-seed on a change of distance or on a replay. */
      bool prone = mod(aWho.y, 2.0) > .5;
      float side = hash11(seed*7.1) < .5 ? -1. : 1.;
      float give = .38 + .32*hash11(seed*3.3);
      bool legL = b == ${B.thighL} || b == ${B.shinL} || b == ${B.footL};
      bool legR = b == ${B.thighR} || b == ${B.shinR} || b == ${B.footR};
      bool armL = b == ${B.upperArmL} || b == ${B.foreArmL};
      bool armR = b == ${B.upperArmR} || b == ${B.foreArmR};
      if (legL || legR) {
        float signX = legL ? -1. : 1.;
        float bend = (signX == side ? give : .09)*fall;
        vec3 hip = vec3(signX*${JOINT.hipR[0]}, ${JOINT.hipR[1]},0.);
        vec3 knee = vec3(hip.x, ${JOINT.kneeR[1]},0.);
        if (b == ${B.footL} || b == ${B.footR})
          limbY(p,n,vec3(hip.x,${JOINT.ankleR[1]},0.),signX*(prone ? 1.13 : .56)*fall);
        if (b != ${B.thighL} && b != ${B.thighR}) {
          limb(p,n,knee,prone ? 0. : -1.96*bend);
          limbZ(p,n,knee,-signX*bend*(prone ? 1.65 : .75));
        }
        limb(p,n,hip,prone ? 0. : bend);
        limbZ(p,n,hip,signX*(.07*fall + bend*(prone ? 1.19 : .62)));
      } else if (armL || armR) {
        float signX = armL ? -1. : 1.;
        if (b == ${B.foreArmL} || b == ${B.foreArmR}) {
          vec3 elbow = vec3(signX*${JOINT.elbowR[0]},${JOINT.elbowR[1]},0.);
          limbZ(p,n,elbow,signX*(signX == side ? .82 : -.35)*fall);
        }
        vec3 shoulder = vec3(signX*${JOINT.shoulderR[0]},${JOINT.shoulderR[1]},0.);
        limbZ(p,n,shoulder,signX*(signX == side ? give : .49)*fall);
      } else if (b == ${B.head}) {
        limbY(p,n,vec3(0.,${JOINT.neck[1]},0.),-side*(prone ? 1.19 : .77)*fall);
      }
      float lie = (prone ? -1. : 1.) * 1.5707963 * fall;
      float support = mix(.051,prone ? .12 : .15,smoothstep(.13,.96,p.y));
      if (armL || armR) support = mix(.065,support,smoothstep(.88,1.41,position.y));
      p = rx(p,lie); n = rx(n,lie);
      p.y += support*fall;
    }
  }
  float build = hash11(seed * 23.7);
  p *= aWho.w > .5 ? 0.95 + 0.09 * build : statureOf(-1.0, seed, vec4(1.0), vec4(1.0), false, ${packHeight(HEIGHTS.privates).toFixed(3)});
  vec3 w = ry(p, outOf > 0.0 ? mixA(outTo, aBody.z, smoothstep(-0.5, 0.75, age)) : aBody.z);
  vec2 stood = aBody.xy;
  if (age < 0.0) stood += vec2(-sin(outTo), cos(outTo)) * -age * ${ROOM.pace} + vec2(cos(outTo), sin(outTo)) * 0.09 * sin(age * 1.9 + seed * 40.0) * min(1.0, -age);
  if (air > 0.0) { float o = floor(aWho.y * 0.5), a = floor(o / 100.0) * 0.09817477; w.xz += vec2(cos(a), sin(a)) * (o - 100.0 * floor(o / 100.0)) * 0.1 * air; }
  if (aWho.w > 0.5) w.y += ground(aBody.xy + w.xz) - ground(aBody.xy);
  vec2 xz = stood + w.xz;
  // The raised knee keeps its height, heel and sleeve follow the slope.
  vec2 contact = aWho.w > .5 ? aBody.xy : mix(stood, xz, fall);
  w = vec3(xz.x, ground(contact) + w.y, xz.y);
  vN = ry(n, aBody.z);
  vW = w;
  vPart = part; vOpen = tint.x; vOwn = aWho.w < 0.5 || b == ${B.head} || (part > ${P.skin - 0.5} && part < ${P.skin + 0.5}) ? manOf(seed, part, tint) : hideOf(seed, part, tint);
  if (abs(tint.y - ${MOUSTACHE.toFixed(1)}) < 0.1) vOwn.rgb = waxed(vOwn.rgb, wax);
  vRow = aWho.x;
  vNap = vec4(position, float(b) + (tint.y > 4.5 ? floor(tint.y + 0.5) * 100.0 : 0.0));
  vFlash = 0.0;
  vTone = 0.82 + 0.15 * hash11(seed * 31.7);
  vWorn = vec4(marksOf(seed, 0.5).xyz, 0.0);
  vFade = 0.0; vFadeMode = 0.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

/* ───────── one surface for all of them ───────── */
const FIGURE_FS = /* glsl */ `
uniform sampler2D uPalette;
uniform vec4 uRoad;
varying vec4 vWorn;
${HAIR_GLSL}uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
${AIR_GLSL}
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
varying vec3 vN;
varying vec3 vW;
varying float vPart;
varying float vOpen;
varying vec4 vOwn;
varying float vRow;
varying float vFlash;
varying float vTone;
varying float vFade;
varying float vFadeMode;
${CLOTH_FS.own}${napGlsl(B, P)}/* an ordered dither, 4 × 4 */
float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0)), i = x + y * 4;
  float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[i] + 0.5) / 16.0;
}
/* the sun on this spot: 1 in the open, 0 where the land between it and the sun hides it (the terrain's shadow map) */
float sunlit(vec2 xz) {
  if (uShadeOn < 0.5) return 1.0;
  vec2 size = vec2(textureSize(uShade, 0));
  return texture(uShade, ((xz - uHRect.xy) / uHRect.zw + 0.5) / size).r;
}
void main() {
  if (vFadeMode > 0.5) { float th = bayer4(gl_FragCoord.xy); if (vFadeMode < 1.5 ? th < vFade : th >= vFade) discard; }
  vec4 pc = texelFetch(uPalette, ivec2(int(vPart + 0.5), int(vRow + 0.5)), 0);
  vec3 base = pc.rgb;
  /* a colour the source does not name came in as a neutral tone of its material (alpha 128): drawn as it is */
  if (pc.a < 0.25) base = vec3(0.44, 0.42, 0.39);
  if (vOwn.w > 0.5) base = vOwn.rgb;
  /* the iron of a gun is dark from the forge, a musket's barrel is scoured bright */
  if (vNap.w > ${B.barrel - 0.5} && vNap.w < ${B.wheel + 0.5} && vPart > ${P.steel - 0.5} && vPart < ${P.steel + 0.5}) base *= 0.55;
  /* cloth is not new: a little wear and dust from man to man */
  base *= vTone;
  vec3 n = normalize(vN);
${napMain(B, P)}${wornMain(B, P)}${CLOTH_FS.dye}  float sun = max(dot(n, uSun), 0.0);
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
  /* sky light all round, the low sun on one side, a little light back from the ground on the shaded side; a soft dark at the
     feet, where the ground and the man's own body shade him */
  float open = 0.3 + 0.7 * vOpen, d = length(vW - uEye);
  vec3 v = (uEye - vW) / max(d, 1e-3), light = uSunColour * sunShadow(vW + vN * 0.08) * sunlit(vW.xz);
  vec3 col = base * (amb * 1.12 * open + light * sun * 0.95 * (0.55 + 0.45 * vOpen) + edgeLight(n, vW) * sunlit(vW.xz));
  /* what the sun and the sky draw on a surface: a blade, a barrel, a cuirass and brass mirror the sky over the ground; the coat of a horse
     and blacked leather shine; cloth only pales at its edge. Near the eye alone: farther off it would be a glitter of single points */
  float near = 1.0 - smoothstep(45.0, 90.0, d);
  if (near > 0.0) {
    int part = int(vPart + 0.5);
    float h = max(dot(n, normalize(v + uSun)), 0.0), edge = pow(1.0 - max(dot(n, v), 0.0), 4.0);
    bool worsted = part == ${P.epaulettes} && vNap.w < 100.0;
    if (brass > 0.01 || vOwn.w < 0.9 && (part == ${P.steel} || part == ${P.metal} || part == ${P.armour} || worsted)) {
      vec3 r = reflect(-v, n);
      vec3 sky = mix(uGround * 0.4, uSky * (0.85 + 0.6 * max(r.y, 0.0)), smoothstep(-0.12, 0.22, r.y));
      vec3 bright = base * (0.25 * amb + 1.15 * sky) * open + light * (pow(h, 60.0) * (0.35 + base) * 1.4 + 0.25 * sun * base);
      col = mix(col, bright, (worsted ? 0.35 : brass > 0.01 ? 0.85 * brass : part == ${P.steel} && vNap.w > ${B.barrel - 0.5} && vNap.w < ${B.wheel + 0.5} ? 0.4 : 0.85) * near);   // (a gun's iron is forged, not polished)
    } else {
      bool hide = vOwn.w > 0.5, leather = part == ${P.boots} && !hide;
      col += near * open * (light * (hide ? 0.13 * pow(h, 18.0) : leather ? 0.2 * pow(h, 34.0) : 0.0) + uSky * edge * (hide ? 0.12 : leather ? 0.14 : 0.07));
      col += wet * open * (light * pow(h, 120.0) * 0.9 + uSky * 0.35 * smoothstep(0.35, 0.9, reflect(-v, n).y));
    }
  }
  if (vPart > ${P.flash - 0.5} && vPart < ${P.flash + 0.5}) {
#ifdef NAP_GUN
    float along = clamp((${GUN.flash.toFixed(2)} - vNap.z) / 0.9, 0.0, 1.0), grain = 5.0;
#else
    float along = clamp((vNap.y - 1.42) / 0.16, 0.0, 1.0), grain = 26.0;
#endif
    if (bayer4(gl_FragCoord.xy) > (1.25 - 1.15 * along) * (0.35 + 1.1 * npNoise(vW * grain))) discard;
    col = mix(vec3(1.0, 0.92, 0.72) * 2.0, vec3(1.0, 0.5, 0.16) * 1.5, smoothstep(0.1, 0.8, along));
  }
${CLOTH_FS.glow}  col = inAir(col, vW, d);
  gl_FragColor = vec4(col, 1.0);
}`;

/* ───────── a soft shadow under each figure ───────── */
const BLOB_VS = /* glsl */ `
${COMMON}
attribute vec4 aSlot;
uniform float uSize;
uniform vec4 uFord;          // L-123: a ford people are in now: its middle (x, z), the water's surface there; w — somebody is in it
varying vec2 vUv;
varying vec3 vW;
varying float vRing;         // the ring's time about a man in the water, 0…1; −1: he is on dry land, the blot is his shadow
void main() {
  vec3 at; float yaw; float rank; float own; float walking;
  vRing = -1.0;
  if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float cd = slotCode(aSlot);
  if (cd > 1.5 && cd < 2.5 || cd > 3.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  bool horse = slotKind(aSlot) > 0.5 && slotKind(aSlot) < 2.5;
  float k = horse ? 2.4 : 1.0;
  vec3 p = vec3(position.x * uSize * (horse ? 1.1 : 1.0), 0.0, position.y * uSize * 1.4 * k);
  float deep = uFord.w > 0.5 && distance(at.xz, uFord.xy) < 90.0 ? uFord.z - at.y : 0.0;
  if (deep > 0.06) { p = vec3(position.x, 0.0, position.y) * mix(0.5, 1.25, smoothstep(0.1, 0.8, deep)); at.y = uFord.z + 0.01; vRing = fract(uTime * 0.8 + hash11(aSlot.x * 0.7391 + aSlot.y * 3.17)); }
  vec3 w = ry(p, yaw) + at + vec3(0.0, 0.04, 0.0);
  vUv = position.xy;
  vW = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const LAIN_VS = /* glsl */ `
${COMMON}
${LAIN_GLSL}
attribute vec4 aBody;
attribute vec4 aWho;
varying vec2 vUv;
varying vec3 vW;
varying float vRing;
void main() {
  vRing = -1.0;
  vec2 p; float age = uTime - aBody.w;
  if (age < 0.35 || !lain(position, aWho, age, p)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 xz = aBody.xy + r2(p, aBody.z);
  vUv = position.xy;
  vW = vec3(xz.x, ground(xz) + 0.04, xz.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
}`;
const BLOB_FS = /* glsl */ `
varying vec2 vUv;
varying vec3 vW;
uniform float uOpacity;
uniform sampler2D uShade;
uniform vec4 uHRect;
uniform float uShadeOn;
uniform vec3 uSky; uniform vec3 uSunColour;
varying float vRing;
void main() {
  float lit = 1.0;
  if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
  float r = length(vUv);
  if (vRing > -0.5) {
    /* L-123: two rings go out over the water from a man who wades, light on the side of the crest and dark behind it, and a broken collar of foam at his waist */
    float a = atan(vUv.y, vUv.x), crest = 0.0;
    for (int i = 0; i < 2; i++) { float t = fract(vRing + 0.5 * float(i)), e = (r - 0.16 - 0.8 * t) / (0.05 + 0.05 * t); crest += (exp(-e * e) - 0.8 * exp(-(e + 1.7) * (e + 1.7))) * (1.0 - t) * smoothstep(0.0, 0.2, t) * (0.75 + 0.25 * sin(a * 3.0 + vRing * 6.283)); }
    float collar = exp(-pow((r - 0.2) / 0.06, 2.0)) * (0.5 + 0.5 * sin(a * 5.0 + vRing * 12.566)) * (0.6 + 0.4 * sin(a * 11.0 - vRing * 6.283)), up = max(0.0, crest) + 0.7 * collar, down = max(0.0, -crest);
    float cover = min(0.8, 0.62 * up + 0.5 * down) * (1.0 - smoothstep(0.85, 1.0, r));
    gl_FragColor = vec4(mix(vec3(0.05, 0.09, 0.11), uSky * 0.85 + uSunColour * 0.16 * lit, up / (up + down + 0.001)), cover);
    return;
  }
  gl_FragColor = vec4(0.05, 0.05, 0.04, uOpacity * (0.35 + 0.65 * lit) * (1.0 - smoothstep(0.35, 1.0, r)));
}`;

/* ───────── the far figure: one quad turned to the eye, the man (horse, gun) drawn by the fragment shader ───────── */
const SPRITE_VS = /* glsl */ `
${COMMON}
attribute vec4 aSlot;
uniform vec3 uEye;
uniform vec4 uView;          // x: pixels per unit of tan (the screen's height over 2·tan(fov/2))
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash; varying float vTone; varying float vPx; varying vec3 vCoat;
void main() {
  vec3 at; float yaw; float rank; float own; float walking;
  if (!place(aSlot, at, yaw, rank, own, walking)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  int row = int(aSlot.x + 0.5);
  vec4 u2 = U(2, row), u3 = U(3, row);
  float kind = slotKind(aSlot);
  vec2 size = kind < 0.5 ? vec2(0.72, 1.9) : kind < 1.5 ? vec2(2.7, 2.6) : vec2(3.2, 1.5);
  size *= kind < 0.5 ? statureOf(aSlot.y, aSlot.z, U(1, row), U(4, row), U(6, row).y > 5.5, tallOf(aSlot.y, U(1, row), U(4, row), U(9, row))) : 0.95 + 0.09 * hash11(aSlot.z * 23.7);
  vec3 to = uEye - at; float d = max(length(to), 1.0);
  vec3 f = to / d;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-5, 0.0, 0.0));
  /* never under ~1.5 pixels tall nor a pixel wide: the quad grows, and covers less of itself in step with its height (the
     samples a pixel takes keep the share the men really fill: a rank's men stand closer than a pixel, so the widened quads
     overlap and the same samples would be dropped by each — the width is not taken off the coverage) */
  float px = size.y * uView.x / d, pw = size.x * uView.x / d;
  float grow = max(1.0, 1.5 / max(px, 1e-3)), growW = max(grow, 1.1 / max(pw, 1e-3));
  vec3 p = at + right * position.x * size.x * growW + vec3(0.0, 1.0, 0.0) * position.y * size.y * grow;
  vCov = 1.0 / grow;
  vPx = px;
  vSide = abs(sin(atan(-f.x, f.z) - yaw));
  bool goes = (u2.x > 0.5 && u2.x < 3.5) || walking > 0.5;
  vGait = goes ? max(u2.x, 1.0) : u2.x;
  vPhase = ((u2.x > 0.5 && u2.x < 3.5 ? u2.y : 0.0) + own) / (kind > 0.5 ? max(u2.z, 0.8) : 2.0 * max(u2.z, 0.3)) + hash11(aSlot.z * 5.3) * (U(4, row).w > 0.5 ? 1.0 : 0.03);
  float tau = uTime - u3.w - hash11(aSlot.z * 3.1) * 0.35;
  vFlash = u2.x > 3.5 && u2.x < 4.5 && gBack < 1.5 ? smoothstep(1.2, 1.24, tau) * (1.0 - smoothstep(1.24, 1.5, tau)) : 0.0;
  vTone = 0.88 + 0.24 * hash11(aSlot.z * 31.7);
  vCoat = coatOf(aSlot.z).rgb * 0.7;
  vUv = position.xy; vKind = kind; vRow = u2.w; vW = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const SPRITE_FS = /* glsl */ `
uniform sampler2D uPalette;
uniform vec4 uRoad;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${AIR_GLSL}
uniform sampler2D uShade; uniform vec4 uHRect; uniform float uShadeOn;
varying vec2 vUv; varying float vKind; varying float vRow; varying vec3 vW; varying float vCov; varying float vSide; varying float vPhase; varying float vGait; varying float vFlash; varying float vTone; varying float vPx; varying vec3 vCoat;
vec3 pal(int part, vec3 none) { vec4 c = texelFetch(uPalette, ivec2(part, int(vRow + 0.5)), 0); return c.a < 0.25 ? none : c.rgb; }
float box(vec2 p, vec2 c, vec2 h) { vec2 q = abs(p - c) - h; return max(q.x, q.y); }
float seg(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
void main() {
  vec2 p = vec2(vUv.x, vUv.y);
  float d = 1.0; vec3 col = vec3(0.0);
  vec3 grey = vec3(0.62, 0.6, 0.57);
  if (vKind < 0.5 && vPx < 7.0) {
    /* a man a few pixels tall: the silhouette filled — coat over legs, the head and the headgear a narrower top — so a pixel
       that holds him is not missed between thin limbs */
    float body = box(p, vec2(0.0, 0.5), vec2(0.42, 0.36)), top = box(p, vec2(0.0, 0.92), vec2(0.2, 0.08));
    d = min(body, top);
    col = p.y < 0.3 ? pal(4, grey) : p.y > 0.84 ? pal(5, vec3(0.14)) : pal(0, grey * 0.8);
  } else if (vKind < 0.5) {
    /* a man, 1.9 m to the top of his headgear: legs (apart as he strides), coat tapering to the waist, head, headgear, musket */
    float walk = vGait > 0.5 && vGait < 3.5 ? sin(6.2831853 * vPhase) * 0.07 : 0.0;
    float legL = seg(p, vec2(-0.06, 0.47), vec2(-0.07 - walk, 0.02), 0.045), legR = seg(p, vec2(0.06, 0.47), vec2(0.07 + walk, 0.02), 0.045);
    float body = box(p, vec2(0.0, 0.62), vec2(0.15 + (p.y - 0.5) * 0.12, 0.17));
    float arms = min(seg(p, vec2(-0.2, 0.74), vec2(-0.22, 0.46), 0.04), seg(p, vec2(0.2, 0.74), vec2(0.22, 0.46), 0.04));
    float head = length((p - vec2(0.0, 0.835)) * vec2(1.0, 0.85)) - 0.058;
    float hat = box(p, vec2(0.0, 0.93), vec2(0.06, 0.055));
    float musket = seg(p, vec2(-0.22, 0.45), vec2(-0.26, 1.0), 0.016);
    d = min(min(min(legL, legR), min(body, arms)), min(min(head, hat), musket));
    col = pal(4, grey);                                     /* trousers */
    if (p.y < 0.07) col = pal(10, vec3(0.1));               /* boots */
    if (min(body, arms) < 0.0) col = pal(0, grey * 0.8);    /* coat */
    if (abs(abs(p.x) - (0.62 - p.y) * 0.45) < 0.03 && body < 0.0) col = pal(8, vec3(0.85, 0.83, 0.78)); /* crossbelts */
    if (head < 0.0) col = pal(7, vec3(0.78, 0.62, 0.51));
    if (hat < 0.0) col = pal(5, vec3(0.12));
    if (musket < 0.0) col = p.y > 0.95 ? pal(13, vec3(0.6)) : pal(12, vec3(0.4, 0.29, 0.18));
    if (vFlash > 0.0 && length(p - vec2(-0.24, 1.03)) < 0.15) col = vec3(1.0, 0.8, 0.4) * 2.0;
  } else if (vKind < 1.5) {
    /* a horse and its rider: the horse long when seen from the side, narrow from the front; four legs that stride */
    float w = mix(0.11, 0.36, vSide);
    float gallop = vGait > 2.5 && vGait < 3.5 ? 0.04 * sin(6.2831853 * vPhase) : 0.0;
    float st = vGait > 0.5 && vGait < 3.5 ? sin(6.2831853 * vPhase) * 0.06 * vSide : 0.0;
    float horse = length((p - vec2(0.0, 0.49 + gallop)) / vec2(w, 0.11)) - 1.0;
    float neck = seg(p, vec2(w * 0.8, 0.52 + gallop), vec2(w * 1.05, 0.7 + gallop), 0.045);
    float legs = min(min(seg(p, vec2(-w * 0.7, 0.42), vec2(-w * 0.7 - st, 0.0), 0.022), seg(p, vec2(-w * 0.55, 0.42), vec2(-w * 0.55 + st, 0.0), 0.022)),
                     min(seg(p, vec2(w * 0.7, 0.42), vec2(w * 0.7 + st, 0.0), 0.022), seg(p, vec2(w * 0.55, 0.42), vec2(w * 0.55 - st, 0.0), 0.022)));
    float rider = box(p, vec2(0.0, 0.7 + gallop), vec2(0.06, 0.12));
    float rhead = length(p - vec2(0.0, 0.88 + gallop)) - 0.04;
    d = min(min(horse * 0.1, neck), min(min(legs, rider), rhead));
    col = vCoat;                                            /* the same coat as near the eye (coatOf) */
    if (rider < 0.0) col = pal(0, grey * 0.8);
    if (rhead < 0.0) col = pal(5, vec3(0.15));
  } else {
    /* a gun: the barrel on its carriage, two wheels */
    float wheel = length(p - vec2(0.0, 0.42)) - 0.38 * mix(0.3, 1.0, vSide) - 0.02;
    float barrel = box(p, vec2(0.0, 0.55), vec2(mix(0.06, 0.45, vSide), 0.07));
    d = min(wheel * 0.5, barrel);
    col = barrel < 0.0 ? vec3(0.42, 0.36, 0.22) : pal(12, vec3(0.38, 0.32, 0.22));
    if (vFlash > 0.0 && length(p - vec2(0.5 * vSide, 0.55)) < 0.3) col = vec3(1.0, 0.8, 0.4) * 2.2;
  }
  if (d > 0.0) discard;
  col *= vTone;
  /* the dust of the road on him, as near the eye (shared/worn.ts): most below the knee, a little on the whole man */
  if (vFlash <= 0.0) {
    if (vKind < 0.5 && p.y < 0.47) col *= mix(1.0, 0.9, fract(vTone * 53.1));
    col = mix(col, uRoad.rgb, uRoad.a * (0.3 + 0.7 * fract(vTone * 91.7)) * (0.08 + (vKind < 0.5 ? 0.6 * (1.0 - smoothstep(0.05, 0.36, p.y)) : 0.25 * (1.0 - smoothstep(0.05, 0.4, p.y)))));
  }
  float lit = 1.0;
  if (uShadeOn > 0.5) { vec2 size = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / size).r; }
  vec3 amb = mix(uGround, uSky, 0.6);
  vec3 n = normalize(uEye - vW);
  float sun = 0.45 + 0.55 * max(dot(n, uSun), 0.0);
  vec3 c = col * (amb * 0.95 + uSunColour * sun * 0.8 * lit);
  c = inAir(c, vW, length(vW - uEye));
  gl_FragColor = vec4(c, clamp(vCov, 0.0, 1.0));
}`;

/* ───────── the far block: the unit as an upright body of files, not a strip on the ground ───────── */
const BLOCK_VS = /* glsl */ `
${COMMON}
attribute float aRow;
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
void main() {
  int row = int(aRow + 0.5);
  vec4 u0 = U(0, row), u1 = U(1, row), u3 = U(3, row), u4 = U(4, row);
  float form = u3.y > 0.5 ? u3.x : u0.w;
  float alive = u3.z;
  float files = form > 0.5 && form < 1.5 ? max(u4.x, 1.0) : form > 3.5 && form < 4.5 ? 8.0 : ceil(alive / max(u1.y, 1.0));
  float rows = form > 0.5 && form < 1.5 ? ceil(alive / files) : form > 3.5 && form < 4.5 ? ceil(alive / 8.0) : max(u1.y, 1.0);
  float sf = form > 3.5 && form < 4.5 ? 0.7 : u1.z, sr = form > 3.5 && form < 4.5 ? 1.3 : u1.w;
  float w = files * sf, dd = max(rows * sr, 1.0), h = u1.z > 0.9 ? 2.5 : 1.85;
  if (form > 2.5 && form < 3.5) { w = ceil(alive / 2.0) * min(${OPEN.pair.toFixed(1)}, ${OPEN.front.toFixed(1)} / max(1.0, ceil(u4.z / 2.0) - 1.0)) * u1.z / 0.62; dd = ${OPEN.deep.toFixed(1)}; }
  if (form > 1.5 && form < 2.5) { w = 2.0 * halfSquare(alive, u1); dd = w; }
  /* a battery on its way over a bridge: one gun after another */
  if (U(7, row).x > 0.5 && !(form > 3.5 && form < 4.5)) { w = 2.4; dd = u1.x * ${GUN_STEP.toFixed(1)}; }
  /* a box of the formation's front and depth, as tall as a man (a horseman) */
  vec3 p = vec3(position.x * w, (position.y + 0.5) * h, (position.z + 0.5) * dd);
  vec3 q = ry(p, u0.z) + vec3(u0.x, 0.0, u0.y);
  q.y += ground(q.xz);
  vLocal = p;
  vDims = vec4(w, dd, sf, h);
  vRowId = U(2, row).w;
  vW = q;
  vN = ry(normal, u0.z);
  vNl = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`;
const BLOCK_FS = /* glsl */ `
uniform sampler2D uPalette;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround;
${AIR_GLSL}
varying vec3 vLocal;
varying vec4 vDims;
varying float vRowId;
varying vec3 vW;
varying vec3 vN;
varying vec3 vNl;
float h1(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
  vec4 pc = texelFetch(uPalette, ivec2(${P.coat}, int(vRowId + 0.5)), 0);
  vec3 c = pc.a < 0.25 ? vec3(0.5, 0.48, 0.45) : pc.rgb;
  /* the files: each a column with a head on top, a little apart, not all of one height — a body of men, not a ribbon */
  float along = abs(vNl.x) > 0.5 ? vLocal.z : vLocal.x;
  float pitch = max(vDims.z, 0.5), f = floor(along / pitch), u = fract(along / pitch);
  float top = vDims.w * (0.9 + 0.1 * h1(f * 7.3));
  float y = vLocal.y;
  if (vNl.y < 0.5) {
    if (y > top) discard;
    if (y > top - vDims.w * 0.12 && abs(u - 0.5) > 0.32) discard;
    if (abs(u - 0.5) > 0.46 && h1(f * 3.1) > 0.4) discard;
  }
  float shade = vNl.y > 0.5 ? 0.85 : 0.55 + 0.45 * max(dot(normalize(vN), uSun), 0.0);
  vec3 col = c * (mix(uGround, uSky, 0.6) * 0.9 + uSunColour * shade * 0.6) * (0.85 + 0.3 * h1(f * 1.7));
  float dd = length(vW - uEye);
  col = inAir(col, vW, dd);
  gl_FragColor = vec4(col, 1.0);
}`;

type Model = 'foot' | 'horse' | 'gun' | 'sprite';
/* −2: the unit is drawn man by man (split); 0 near (guns), 1 simplified, 2 flat, 3 a block */
type Lod = -2 | 0 | 1 | 2 | 3;
interface Bucket { key: string; model: Model; lod: -1 | 0 | 1 | 2; dyn: boolean; geometry: THREE.InstancedBufferGeometry; slots: THREE.InstancedBufferAttribute; mesh: THREE.Mesh; blob?: THREE.Mesh; blobSlots?: THREE.InstancedBufferAttribute }
interface FallenBucket { key: string; geometry: THREE.InstancedBufferGeometry; body: THREE.InstancedBufferAttribute; who: THREE.InstancedBufferAttribute; mesh: THREE.Mesh }

const hex = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

export class Crowd {
  readonly group = new THREE.Group();
  readonly units: UnitSpec[] = [];
  private readonly poses: UnitPose[] = [];
  private readonly lines: Lines[] = [];
  private readonly data: Float32Array;
  private readonly tex: THREE.DataTexture;
  /** The field can replace both air samplers with borrowed textures. Keep ownership of their initial texel. */
  /** L-110: what the men at the guns do, a tenth of a second at a time */
  private readonly crews = (() => { const { data, width, height } = crewSheet(), t = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })();
  private readonly noHouses = (() => { const t = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })();
  private readonly emptyAir: THREE.DataTexture;
  private readonly pal: Uint8Array;
  private readonly palTex: THREE.DataTexture;
  private readonly buckets = new Map<string, Bucket>();
  private readonly lodOf: Lod[] = [];
  private readonly shown: boolean[] = [];
  private readonly alive: number[] = [];
  /* L-75: the houses the men stand among; by a unit's row, the rows of its files in `form` and in `formTo` */
  private around: Around | null = null;
  private aroundRow = new Float64Array(0);
  /** how many places a frame may reckon (the nearest units to the eye are always reckoned at once) */
  aroundPerFrame = 4;
  /** the fallen as the army gave them: in a town they are laid clear of the houses */
  private given: Fallen[] = [];
  private readonly dist: number[] = [];
  private readonly order: number[] = [];
  private readonly splitRows: number[] = [];
  private readonly fill = new Map<Bucket, number>();
  private readonly byDistance = (a: number, b: number) => this.dist[a]! - this.dist[b]! || a - b;
  private readonly materials: Record<Model, THREE.ShaderMaterial>;
  private readonly fallenMaterial: THREE.ShaderMaterial;
  private readonly flagMaterial: THREE.ShaderMaterial;
  private readonly spriteGeometry: THREE.InstancedBufferGeometry;
  private readonly blobMaterial: THREE.ShaderMaterial;
  private readonly lainMaterial: THREE.ShaderMaterial;
  private readonly lain: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly blockMesh: THREE.Mesh;
  private readonly blockRows: THREE.InstancedBufferAttribute;
  private dirty = true;
  /* the fallen: all of them, by cells of 64 m, and the buckets they are drawn from near the eye */
  private fallen: Fallen[] = [];
  private readonly cells = new Map<number, number[]>();
  private readonly fallenBuckets = new Map<string, FallenBucket>();
  private fallenKey = '';
  readonly uniforms: Record<string, THREE.IUniform>;
  /** figures drawn in the last frame, by detail: the nearest in most detail, near, simplified, as blocks; and the fallen near the eye */
  readonly drawn = { hero: 0, near: 0, mid: 0, far: 0, blocks: 0, fallen: 0 };
  /** the most figures a frame in the hero's, full, simplified and flat detail */
  readonly budget = { hero: 450, near: 1600, mid: 6000, far: 160000 };
  private readonly drawnStatic = { near: 0, mid: 0, far: 0 };
  private readonly drawnSplit = { hero: 0, near: 0, mid: 0, far: 0 };
  private hadSplit = false;
  private sRow = new Int32Array(0);
  private sNum = new Int32Array(0);
  private sKind = new Int8Array(0);
  private sDist = new Float32Array(0);
  private readonly xz = new Float64Array(2);
  /** the ways of the columns that go over a bridge (L-69), set once by the army that goes them */
  private ways = new Ways();
  setWays(w: Ways): void { (this.uniforms.uWays!.value as THREE.Texture).dispose(); this.ways = w; this.uniforms.uWays!.value = w.texture(); }
  /* men by distance, half a metre a bin, out to SPLIT */
  private readonly bins = new Uint32Array(Math.ceil(SPLIT * 2) + 1);

  /** `height`: a float texture of heights (red), read point by point; `heightRect`: x, z of its first point and the spacing of
   *  its points in metres (columns run east, rows south). */
  constructor(height: THREE.Texture, heightRect: THREE.Vector4, readonly capacity = 512, paletteRows = 64) {
    this.data = new Float32Array(capacity * COLS * 4);
    this.tex = new THREE.DataTexture(this.data, COLS, capacity, THREE.RGBAFormat, THREE.FloatType);
    this.tex.needsUpdate = true;
    this.pal = new Uint8Array(PARTS * paletteRows * 4);
    this.palTex = new THREE.DataTexture(this.pal, PARTS, paletteRows, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.palTex.needsUpdate = true;
    this.uniforms = {
      uUnits: { value: this.tex }, uCrew: { value: this.crews }, uAround: { value: this.noHouses }, uPosts: { value: this.posts.texture }, uEach: { value: this.noHouses }, uWoods: { value: this.noHouses }, uWoodsAt: { value: new THREE.Vector4() }, uWoodsEye: { value: new THREE.Vector2() }, uWays: { value: this.ways.texture() }, uHeight: { value: height }, uHRect: { value: heightRect }, uRise: { value: this.noHouses }, uRiseAt: { value: new THREE.Vector4() }, uRiseRow: { value: 0 }, uCurve: { value: 0 }, uTime: { value: 0 },
      uRoad: { value: new THREE.Vector4(...ROAD.dust) }, uFord: { value: new THREE.Vector4(0, 0, 0, 0) }, uBare: { value: new THREE.Vector4(0, 0, 0, 0) }, uShade: { value: null }, uShadeOn: { value: 0 },
      uPalette: { value: this.palTex }, uSun: { value: new THREE.Vector3(0.6, 0.4, 0.5).normalize() }, uSunColour: { value: new THREE.Color(1.0, 0.93, 0.82) },
      uSky: { value: new THREE.Color(0.62, 0.68, 0.78) }, uGround: { value: new THREE.Color(0.36, 0.32, 0.25) }, uSkyHour: { value: new THREE.Color() }, uGroundHour: { value: new THREE.Color() }, uFog: { value: new THREE.Color(0.72, 0.75, 0.78) },
      uFogDensity: { value: 0.00022 }, uEye: { value: new THREE.Vector3() }, uLod: { value: new THREE.Vector3() }, uCuts: { value: new THREE.Vector4(0, BAND_H, 0, BAND_N) }, uSize: { value: 0.55 }, uCloths: { value: blankSheet() }, uAway: { value: new THREE.Vector3() },
      uPass: { value: Array.from({ length: PASSES.count }, () => new THREE.Vector4()) }, uPassWay: { value: Array.from({ length: PASSES.count }, () => new THREE.Vector3()) }, uDown: { value: Array.from({ length: NEIGHBOUR.count }, () => new THREE.Vector3(0, 0, -1)) }, uOpacity: { value: 0.32 }, uView: { value: new THREE.Vector4(800, 0, 0, 0) },
      ...airUniforms(),
    };
    this.emptyAir = this.uniforms.uPool!.value;
    const mat = (vs: string, defines: Record<string, string> = {}): THREE.ShaderMaterial => new THREE.ShaderMaterial({ defines, vertexShader: vs, fragmentShader: FIGURE_FS, uniforms: this.uniforms, side: THREE.DoubleSide });
    this.materials = { foot: mat(FOOT_VS), horse: mat(HORSE_VS, { NAP_HORSE: '' }), gun: mat(GUN_VS, { NAP_GUN: '' }),
      sprite: new THREE.ShaderMaterial({ vertexShader: SPRITE_VS, fragmentShader: SPRITE_FS, uniforms: this.uniforms, side: THREE.DoubleSide, alphaToCoverage: true }) };
    this.fallenMaterial = mat(FALLEN_VS, { NAP_HORSE: '' });
    this.flagMaterial = mat(FOOT_VS, { COLOURS: '' });
    this.spriteGeometry = new THREE.InstancedBufferGeometry();
    this.spriteGeometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    this.spriteGeometry.setIndex([0, 1, 2, 0, 2, 3]);
    this.blobMaterial = new THREE.ShaderMaterial({ vertexShader: BLOB_VS, fragmentShader: BLOB_FS, uniforms: this.uniforms, transparent: true, depthWrite: false });
    this.lainMaterial = new THREE.ShaderMaterial({ vertexShader: LAIN_VS, fragmentShader: BLOB_FS, uniforms: this.uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.lain = new THREE.Mesh(new THREE.InstancedBufferGeometry(), this.lainMaterial);
    this.lain.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 1].flatMap((k) => [-1, -1, k, 1, -1, k, 1, 1, k, -1, 1, k]), 3));
    this.lain.geometry.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6]);
    this.lain.geometry.instanceCount = 0; this.lain.frustumCulled = false; this.lain.renderOrder = -1; this.lain.visible = false;
    this.group.add(this.lain);
    /* the far blocks: a box without its floor */
    const box = new THREE.BoxGeometry(1, 1, 1);
    const quad = new THREE.InstancedBufferGeometry();
    quad.setAttribute('position', box.getAttribute('position'));
    quad.setAttribute('normal', box.getAttribute('normal'));
    quad.setIndex(box.getIndex());
    box.dispose();
    this.blockRows = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1);
    quad.setAttribute('aRow', this.blockRows);
    quad.instanceCount = 0;
    this.blockMesh = new THREE.Mesh(quad, new THREE.ShaderMaterial({ vertexShader: BLOCK_VS, fragmentShader: BLOCK_FS, uniforms: this.uniforms, side: THREE.DoubleSide }));
    this.blockMesh.frustumCulled = false;
    this.group.add(this.blockMesh);
  }

  /** D-72: one empty draw of each kind the crowd's buckets are made of later (feet, horses, guns, the far figures, their shadows on the
   *  ground, the fallen), for the field to make their programs with its own before its first frame: a bucket is made when a unit
   *  first comes into that detail, and its program was made in that frame (Moscow without a GPU: about a second at the first step).
   *  The meshes draw nothing (no instances) and are taken away again; the caller disposes of their geometries. */
  warmables(): THREE.Group {
    const out = new THREE.Group();
    /* a program is told whether its geometry has normals (three.js `vertexNormals`): the bodies have them, a sprite and a blob not */
    const add = (m: THREE.Material, attrs: string[], normals: boolean): void => {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
      if (normals) g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
      for (const a of attrs) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
      g.instanceCount = 0;
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; out.add(mesh);
    };
    for (const [model, m] of Object.entries(this.materials)) add(m, ['aSlot'], model !== 'sprite');
    add(this.blobMaterial, ['aSlot'], false);
    add(this.fallenMaterial, ['aBody', 'aWho'], true);
    add(this.flagMaterial, ['aSlot'], true);
    add(this.lainMaterial, ['aBody', 'aWho'], false);
    return out;
  }

  /** A palette row: one colour a part (P), or null where the source names no colour — then the part takes a neutral tone of its
   *  material (common.ts NEUTRAL; alpha 128 marks it a reconstruction). */
  palette(row: number, colours: Partial<Record<keyof typeof P, string | null>>): void {
    for (const [name, at] of Object.entries(P)) {
      const c = colours[name as keyof typeof P];
      const i = (row * PARTS + at) * 4;
      const n = NEUTRAL[name as keyof typeof P] ?? '#6f6b64';
      if (c) { const [r, g, b] = hex(c); this.pal.set([r, g, b, 255], i); }
      else { const [r, g, b] = hex(n); this.pal.set([r, g, b, 128], i); }
    }
    this.palTex.needsUpdate = true;
  }

  add(spec: UnitSpec): number {
    const row = this.units.length;
    if (row >= this.capacity) throw new Error('crowd: no room for another unit');
    /* L-99: the sheet of what is painted on the colours, for the first who carries one */
    if (spec.colours?.length && !this.units.some((u) => u.colours?.length)) { (this.uniforms.uCloths!.value as THREE.Texture).dispose(); this.uniforms.uCloths!.value = clothSheet(); }
    this.units.push(spec);
    this.lines.push({ ...spec, crewPerGun: spec.crewPerGun ?? 8 });
    let guns = -1; if (spec.kind === 'foot' && spec.crewPerGun) for (guns = row - 1; guns >= 0 && this.units[guns]!.kind !== 'gun';) guns--;
    this.gunsOf.push(guns);
    this.poses.push({ x: 0, z: 0, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 1 });
    this.lodOf.push(3);
    this.shown.push(true);
    this.alive.push(spec.men);
    this.dist.push(0);
    this.dirty = true;
    return row;
  }

  set(row: number, pose: UnitPose): void { this.poses[row] = pose; }
  pose(row: number): UnitPose { return this.poses[row]!; }

  /** The point the level of detail is counted from instead of the eye (board F-37: a spyglass looked through — field3d/view.ts
   *  sets it each frame while the glass is up, and null when it is lowered). Null: the eye. */
  lodFrom: THREE.Vector3 | null = null;
  /** While the viewer has a man's thing in hand he is without it: the unit's row, his number in it, the thing (null — it is back on him). One
   *  thing at a time, as the hand holds one; his neighbours keep theirs, nothing more is drawn for it. */
take(from: { row: number; man: number; what: Taken } | null): void { (this.uniforms.uBare!.value as THREE.Vector4).set(from?.row ?? 0, from?.man ?? 0, from ? WORN[from.what] : 0, from ? 1 : 0); }

  /** The fallen of the whole day, each where and when he fell: drawn near the eye, from his second on. */
  setFallen(given: Fallen[]): void {
    this.given = given;
    const w = this.around, list = this.fallen = w ? given.map((f) => { const at = w.lying(f); return at ? { ...f, ...at } : f; }) : given;
    this.cells.clear();
    list.forEach((f, i) => { const k = cellOf(f.x, f.z); let c = this.cells.get(k); if (!c) this.cells.set(k, (c = [])); c.push(i); });
    this.fallenKey = '';
  }

  private model(spec: UnitSpec): string {
    const cut = cutKey(spec.cut ?? PLAIN);
    if (spec.team) return `team:${spec.headgear}`;
    return spec.kind === 'gun' ? `gun:${spec.calibre ?? 'heavy'}` : spec.kind === 'horse' ? `horse:${spec.headgear}:${spec.cuirass ? 1 : 0}:${spec.lance ? 1 : 0}:${cut}` : `foot:${spec.headgear}:${cut}:${spec.crewPerGun ? 1 : 0}${spec.pike ? 1 : 0}`;
  }
  private geometryOf(spec: UnitSpec, lod: -1 | 0 | 1, officers = false): THREE.InstancedBufferGeometry {
    const d = lod === -1 ? 'hero' : lod === 0 ? 'near' : 'far', cut = spec.cut ?? PLAIN;
    if (officers) return officer(d, spec.headgear, { cut });
    if (spec.team) return teamHorse(d, spec.headgear);
    return spec.kind === 'gun' ? gun(spec.calibre ?? 'heavy', lod === 1) : spec.kind === 'horse' ? parted(horseAndRider(d, spec.headgear, { cuirass: spec.cuirass, lance: spec.lance, cut }), d)
      : infantryman(d, spec.headgear, { cut, crew: !!spec.crewPerGun, pike: spec.pike });
  }

  /* a bucket: one model in one detail; `dyn` for the man-by-man figures near the eye (refilled every frame), else the units
     drawn whole (refilled when their detail changes) */
  private bucket(key: string, lod: -1 | 0 | 1 | 2, spec: UnitSpec, dyn = false): Bucket {
    const k = lod === 2 ? (dyn ? 'sprite|d' : 'sprite') : `${key}|${lod}${dyn ? '|d' : ''}`;
    let bk = this.buckets.get(k);
    if (bk) return bk;
    const model: Model = lod === 2 ? 'sprite' : spec.kind === 'gun' ? 'gun' : spec.kind === 'horse' ? 'horse' : 'foot';
    const geometry = model === 'sprite' ? this.spriteGeometry.clone() as THREE.InstancedBufferGeometry : key.startsWith(FLAGS) ? bearer(key === FLAGS ? 'mark' : lod === -1 ? 'hero' : lod === 0 ? 'near' : 'far', spec.headgear, lod === 1 ? PLAIN : spec.cut ?? PLAIN) : this.geometryOf(spec, lod as -1 | 0 | 1, key.startsWith('officer:'));
    const slots = new THREE.InstancedBufferAttribute(new Float32Array(4 * 1024), 4);
    slots.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aSlot', slots);
    geometry.instanceCount = 0;
    const mesh = new THREE.Mesh(geometry, key.startsWith(FLAGS) ? this.flagMaterial : this.materials[model]);
    mesh.frustumCulled = false;
    this.group.add(mesh);
    bk = { key: k, model, lod, dyn, geometry, slots, mesh };
    if (model === 'foot' || model === 'horse') {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
      g.setIndex([0, 2, 1, 0, 3, 2]);
      const bs = new THREE.InstancedBufferAttribute(new Float32Array(4 * 1024), 4);
      g.setAttribute('aSlot', bs);
      g.instanceCount = 0;
      const blob = new THREE.Mesh(g, this.blobMaterial);
      blob.frustumCulled = false;
      blob.renderOrder = -1;
      this.group.add(blob);
      bk.blob = blob; bk.blobSlots = bs;
    }
    this.buckets.set(k, bk);
    return bk;
  }

  private fallenBucket(key: string, spec: UnitSpec, lod: 0 | 1): FallenBucket {
    const k = `${key}|${lod}`;
    let fb = this.fallenBuckets.get(k);
    if (fb) return fb;
    const geometry = this.geometryOf(spec, lod);
    const body = new THREE.InstancedBufferAttribute(new Float32Array(4 * 256), 4), who = new THREE.InstancedBufferAttribute(new Float32Array(4 * 256), 4);
    body.setUsage(THREE.DynamicDrawUsage); who.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aBody', body); geometry.setAttribute('aWho', who);
    geometry.instanceCount = 0;
    const mesh = new THREE.Mesh(geometry, this.fallenMaterial);
    mesh.frustumCulled = false;
    this.group.add(mesh);
    fb = { key: k, geometry, body, who, mesh };
    this.fallenBuckets.set(k, fb);
    return fb;
  }

  /** The ground's height under a point, as the shaders' ground() finds it (the same two triangles a grid cell is cut into). */
  private groundAt(x: number, z: number): number {
    const tex = this.uniforms.uHeight!.value as THREE.DataTexture | null, rect = this.uniforms.uHRect!.value as THREE.Vector4;
    const img = tex?.image as { data?: ArrayLike<number>; width: number; height: number } | undefined;
    const curve = (this.uniforms.uCurve!.value as number) * (x * x + z * z);
    if (!img?.data || !img.width) return -curve;
    const W = img.width, H = img.height, h = img.data;
    const gx = Math.min(Math.max((x - rect.x) / rect.z, 0), W - 1.001), gz = Math.min(Math.max((z - rect.y) / rect.w, 0), H - 1.001);
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * W + i;
    const h00 = h[o]!, h10 = h[o + 1]!, h01 = h[o + W]!, h11 = h[o + W + 1]!;
    const y = fx + fz < 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
    return y - curve + this.over(x, z);
  }
  /* L-124: the banks of the earthworks over the ground (shared/banquette.ts) */
  private bank: Rise | null = null;
  banks(rise: Rise): void { this.bank?.dispose(); this.bank = rise; this.uniforms.uRise!.value = rise.texture; (this.uniforms.uRiseAt!.value as THREE.Vector4).copy(rise.at); this.uniforms.uRiseRow!.value = rise.row; }
  /** how high one stands over the ground here, on the bank of a work, m */
  over(x: number, z: number): number { return this.bank ? this.bank.over(x, z) : 0; }

  /* L-117: the height of the deck or of the wall the man last asked for stands on, m; NONE_UP — he stands on the ground */
  private deckAt = NONE_UP;
  /** Where a man of a unit stands now, on the CPU: the shader's place() without the skirmisher's round (n < 0: an officer or a
   *  sergeant). False when the formation does not show him. */
  private manAt(r: number, n: number, out: Float64Array): boolean {
    this.deckAt = NONE_UP;
    const served = this.serving(r, n); if (served) { out[0] = served.x; out[1] = served.z; return true; }
    const s = this.units[r]!, p = this.poses[r]!, alive = this.alive[r]!;
    if (p.each) { const y = p.each.of.man(p.each.row, n, out); if (y === null) return false; if (y > NONE_UP) this.deckAt = y; return true; }
    const g = this.lines[r]!;
    const seed = Math.fround(n < 0 ? seedOf(r, 7001 + (-1 - n)) : slotSeed(s, r, n)), lead = p.colours?.z ?? 0, party = -1 - n >= (s.officers ?? 0) ? 0 : partyOf(s.colours);
    const at = (form: Formation): { x: number; z: number } | null => { const of = form === 'square' ? p.square?.count ?? alive : alive; return n < 0 ? oslotOf(form, -1 - n, extrasOf(s), of, g, lead) : slotOf(form, n, seed, of, g); };
    const a = p.post ? this.atPost(r, false, n, seed) : at(p.form);
    if (!a || a.z > 5e4) return false;
    const w31 = Math.fround(packStray(p.loose ?? 0, p.scatter ?? 0, p.leave, p.last)), { loose, scatter, leave, last } = unpackStray(w31), time = this.uniforms.uTime!.value as number;
    const off = (form: Formation, q: { x: number; z: number }): { x: number; z: number } => (w31 !== 0 && form !== 'posts' ? stray(form, n < 0 ? 0 : n, alive, seed, r, q.x, q.z, loose, scatter, time) : NOWHERE);
    const way = p.way !== undefined ? this.ways.lines[p.way] : undefined, oa = off(p.form, a), wa = way && p.on ? onWay(way, p.s!, s, p.form, n, { x: a.x + oa.x, z: a.z + oa.z }, p.turned) : null;
    if (wa && !(p.formTo && (p.blend ?? 0) > 0)) this.deckAt = wa.y;
    const ca = Math.cos(p.yaw), sa = Math.sin(p.yaw);
    const ax0 = madeWay(p.form, p.flip && n >= 0 && !p.post ? mirror(p.form, n, a.x, g) : a.x, a.z, alive, g, wa ? 0 : party, lead);
    let swayX = ca * oa.x - sa * oa.z, swayZ = sa * oa.x + ca * oa.z;
    const ta = wa ? NOT_TORN : this.torn(r, p.form, ax0, a.z, seed), ax = ax0 + ta.x, az = a.z + ta.z;
    const blend = p.formTo ? p.blend ?? 0 : 0, gate = p.gate && !p.formTo && !wa ? gateOf(p.gate, p.form, alive, g, ax, az, seed, s.kind === 'horse') : null;
    const rowA = this.around ? this.aroundRow[r * 2]! : 0, rowB = this.around ? this.aroundRow[r * 2 + 1]! : 0, ra = rowA > 0 && !wa ? this.around!.back(rowA, stepOf(p.form), ax, az) : 0;
    const lx0 = ax + oa.x + (gate ? gate.x * gate.gone : 0), lz0 = az + oa.z + ra + (gate ? gate.z * gate.gone : 0);
    const f = p.bout && !p.formTo && !p.gate ? bouted(p.bout, r, n, !!p.flip, seed, lx0, lz0, time - (p.volley ?? 0)) : null, lx = lx0 + (f ? f.x : 0), lz = lz0 + (f ? f.z : 0);
    let x = wa ? wa.x : p.x + ca * lx - sa * lz, z = wa ? wa.z : p.z + sa * lx + ca * lz, along = wa ? wa.yaw : p.yaw;
    if (blend > 0) {
      const b = p.postTo ? this.atPost(r, true, n, seed) : at(p.formTo!);
      if (!b || b.z > 5e4) return false;
      const yb = p.yawTo ?? p.yaw, cb = Math.cos(yb), sb = Math.sin(yb);
      if (rigid(s)) {
        const gx = (Math.floor(n / (p.form === 'team' ? 4 : 1)) - (s.files - 1) * 0.5) * s.fileSpacing, xa = p.flip ? -gx : gx, xb = p.flipTo ? -gx : gx;
        const gw = way && (p.on || p.onTo) ? gunOnWay(way, p.s!, s, p.form, n) : null, ga = gw && p.on ? gw.yaw : p.yaw, gb = gw && !p.on ? gw.yaw : yb;
        const rb = rowB > 0 && !(way && p.onTo) ? this.around!.back(rowB, stepOf(p.formTo!), p.flipTo && n >= 0 ? mirror(p.formTo!, n, b.x, g) : b.x, b.z) : 0;
        const Ax = gw && p.on ? gw.x : p.x + ca * xa - sa * ra, Az = gw && p.on ? gw.z : p.z + sa * xa + ca * ra, Bx = gw && !p.on ? gw.x : p.x + (p.toX ?? 0) + cb * xb - sb * rb, Bz = gw && !p.on ? gw.z : p.z + (p.toZ ?? 0) + sb * xb + cb * rb;
        const e = blend * blend * (3 - 2 * blend), d = gb - ga, yg = ga + (d - 2 * Math.PI * Math.floor((d + Math.PI) / (2 * Math.PI))) * e, c = Math.cos(yg), sn = Math.sin(yg), lx = ax - xa;
        out[0] = Ax * (1 - e) + Bx * e + c * lx - sn * a.z;
        out[1] = Az * (1 - e) + Bz * e + sn * lx + c * a.z;
        if (gw) {
          /* on a bend of the way the horses follow their road (the shader's place()) */
          const w = p.on ? wa! : onWay(way!, p.s!, s, p.formTo!, n, b), k = p.on ? 1 - e : e, cg = Math.cos(gw.yaw), sg = Math.sin(gw.yaw);
          out[0] += (w.x - gw.x - cg * lx + sg * a.z) * k; out[1] += (w.z - gw.z - sg * lx - cg * a.z) * k;
        }
        return true;
      }
      const bX0 = madeWay(p.formTo!, p.flipTo && n >= 0 && !p.postTo ? mirror(p.formTo!, n, b.x, g) : b.x, b.z, alive, g, way && p.onTo ? 0 : party, lead), tb = way && p.onTo ? NOT_TORN : this.torn(r, p.formTo!, bX0, b.z, seed), bX = bX0 + tb.x, bZ = b.z + tb.z, ob = off(p.formTo!, b), wb = way && p.onTo ? onWay(way, p.s!, s, p.formTo!, n, { x: b.x + ob.x, z: b.z + ob.z }) : null;
      const rb = rowB > 0 && !wb ? this.around!.back(rowB, stepOf(p.formTo!), bX, bZ) : 0;
      const bx = wb ? wb.x : p.x + (p.toX ?? 0) + cb * (bX + ob.x) - sb * (bZ + ob.z + rb), bz = wb ? wb.z : p.z + (p.toZ ?? 0) + sb * (bX + ob.x) + cb * (bZ + ob.z + rb);
      const L = Math.hypot(bx - x, bz - z), T = Math.max(p.span ?? 6, 1), tau = blend * T;
      const delay = hash11(seed * 19.3) * Math.min(20, 0.25 * T), v = Math.max(0.85, L / Math.max(1, T - delay - 4));
      const pr = L < 0.05 ? blend : Math.min(1, Math.max(0, ((tau - delay) * v) / L));
      if (L > 1.4) {
        const yd = Math.atan2(bx - x, z - bz), wheel = s.kind === 'horse' ? Math.min(4, L * 0.4) : 0.7, own = pr * L, ya = along, end = wb ? wb.yaw : yb;
        along = own < wheel ? turnTo(ya, yd, own / wheel) : L - own < wheel ? turnTo(yd, end, 1 - (L - own) / wheel) : yd;
      } else along = turnTo(along, wb ? wb.yaw : yb, pr);
      x += (bx - x) * pr; z += (bz - z) * pr; swayX += (cb * ob.x - sb * ob.z - swayX) * pr; swayZ += (sb * ob.x + cb * ob.z - swayZ) * pr;
    }
    if (p.over && p.gait === 'skirmish' && !p.formTo) { const g = 1 - gone(seed, hash11, time - p.volley!, Math.hypot(p.toX!, p.toZ!)); x += p.toX! * g; z += p.toZ! * g; }
    if (leave > 0 && n >= 0 && blend <= 0 && p.form === 'line') {
      const w = led(n, s.ranks, n % s.ranks, r, time, leave, last, s.rankSpacing);
      if (w) { x += ca * w.x - sa * w.z; z += sa * w.x + ca * w.z; }
    }
    const pressed = n >= 0 ? this.pressed(r, seed, n % s.ranks, time) : null;
    if (pressed) { const u = ca * pressed.x - sa * pressed.z, v = sa * pressed.x + ca * pressed.z; x += u; z += v; swayX += u; swayZ += v; }
    const laid = blend <= 0 && !wa ? this.aimed(r, n, x, z, ra) : null;
    if (laid) { x = laid.x; z = laid.z; }
    if (this.woods && FORM[p.form] < 4.5 && !(wa && wa.y > NONE_UP)) this.woods.round(x, z, along, s.kind === 'horse', out, false, swayX, swayZ); else { out[0] = x; out[1] = z; }
    return true;
  }

  /* the row of the battery a crew serves; −1 — no crew */
  private readonly gunsOf: number[] = [];
  /** L-110: where a man who serves a gun is at this second, and the way he faces (place(), the same reckoning); null — he serves none. */
  serving(r: number, n: number, sec = this.uniforms.uTime!.value as number): { x: number; z: number; yaw: number } | null {
    if (n < 0 || this.gunsOf[r]! < 0) return null;
    const p = this.poses[r]!, s = this.units[r]!, crew = s.crewPerGun!, m = n % crew;
    if (p.form !== 'crew' || p.formTo || m >= POSTS) return null;
    const gi = Math.floor(n / crew), gx = (gi - (s.files - 1) * 0.5) * s.fileSpacing * (p.flip ? -1 : 1), aim = p.aim ? p.aim.turn + p.aim.meet * gx : 0, gs = gunSeed(this.gunsOf[r]!, gi), since = sec - (p.volley ?? -1e6);
    const M = gunnerAt(m, roundAt(since, p.rounds, gs)), rest = 1 - readyAt(since, p.rounds, gs), jx = (hash11(gs * 91.7) - 0.5) * 0.14, jz = (hash11(gs * 37.3) - 0.5) * 0.13;
    const lies = p.yaw + (hash11(gs * 13.1) - 0.5) * 0.05 + aim * withTrail(m, M.z), c0 = Math.cos(p.yaw), s0 = Math.sin(p.yaw), c1 = Math.cos(p.yaw + aim), s1 = Math.sin(p.yaw + aim), c2 = Math.cos(lies), s2 = Math.sin(lies);
    let { x, z, face } = M;
    if (rest > 0) { const e = easeOf(Math.fround(seedOf(r, n))); x += e.x * rest; z += e.z * rest; face += e.turn * rest; }
    return { x: p.x + c0 * gx + c1 * jx - s1 * jz + c2 * x - s2 * z, z: p.z + s0 * gx + s1 * jx + c1 * jz + s2 * x + c2 * z, yaw: lies + face };
  }

  /** L-105: where a gun that lies on its mark is, and how far it is turned; null — it lies straight (place(), the same reckoning). `x`, `z` — where he would be if the gun lay straight, `back` — how far the battery stands back from a house. */
  aimed(r: number, n: number, x: number, z: number, back = 0): { x: number; z: number; by: number } | null {
    const p = this.poses[r]!, s = this.units[r]!, q = p.aim;
    if (!q || n < 0 || p.formTo || s.kind !== 'gun' || p.form !== 'line') return null;
    const gx = (n - (s.files - 1) * 0.5) * s.fileSpacing * (p.flip ? -1 : 1), by = q.turn + q.meet * gx, c = Math.cos(p.yaw), sn = Math.sin(p.yaw);
    return { ...aboutGun(x, z, p.x + c * gx - sn * back, p.z + sn * gx + c * back, by), by };
  }

  /** L-96: the horse of number `n` in a unit's ranks has lost its rider by this second. */
  emptySaddle(r: number, n: number): boolean {
    const c = this.poses[r]?.riderless ?? 0;
    return c > 0 && riderless(this.saddlesOf(r), n, c);
  }
  private readonly saddled = new Map<number, Saddles>();
  private saddlesOf(r: number): Saddles {
    let q = this.saddled.get(r);
    if (!q) this.saddled.set(r, (q = saddles(r, this.units[r]!.men)));
    return q;
  }

  /* L-100: the trunks near the eye */
  private woods: Woods | null = null;
  /** L-107: the ground where a body of troops stands or passes at some hour (army.ts says it) */
  trodden: ((b: Block) => boolean) | null = null;
  /** L-135: and the ground where one stands */
  taken: ((b: Block) => boolean) | null = null;
  /** L-100: trees stand on the field (field3d/trees.ts): near the eye the men go round their trunks. */
  underTrees(trees: TreeList): void {
    this.woods?.dispose();
    const w = this.woods = new Woods(trees); trees.trodden = this.trodden; trees.taken = this.taken;
    this.uniforms.uWoods!.value = w.texture; this.uniforms.uWoodsAt!.value = w.at; this.uniforms.uWoodsEye!.value = w.eye;
    this.fallenKey = '';
  }
  /** Where a man of a unit whose place is `at` stands because of a trunk: the shader's own rule. */
  byTrunk<P extends { x: number; z: number; yaw: number }>(row: number, form: Formation, at: P): P {
    if (this.woods && FORM[form] < 4.5) { this.woods.round(at.x, at.z, at.yaw, this.units[row]!.kind === 'horse', this.xz); at.x = this.xz[0]!; at.z = this.xz[1]!; }
    return at;
  }
  /** L-118: the posts of the bodies that fight among houses, as the figures read them */
  private readonly posts = new PostRows();
  /** Where a man of a body in its posts stands at this second, in its own frame: behind his corner while he loads (place(), the same reckoning); n < 0 — an officer or a sergeant. */
  atPost(row: number, to: boolean, n: number, seed: number, sec = this.uniforms.uTime!.value as number): { x: number; z: number; turn: number; kind: number } | null {
    const p = this.poses[row]!, of = to ? p.postTo : p.post; if (!of) return null;
    const q = postAt(of, n), P = p.cycle ?? 0;
    if (!p.formTo && p.gait === 'skirmish' && P > 1 && (q.kind === POST_KIND.left || q.kind === POST_KIND.right)) {
      const t = sec + hash11(seed * 4.7) * P, h = hidden(t - Math.floor(t / P) * P, P), e = (q.kind === POST_KIND.left ? -HIDE.side : HIDE.side) * h, b = HIDE.back * h, c = Math.cos(q.turn), s = Math.sin(q.turn);
      q.x += c * e - s * b; q.z += s * e + c * b;
    }
    return q;
  }
  /** L-122: people who go each by himself: their places are read by the figures' shader from now on */
  follow(w: Wounded): void { this.uniforms.uEach!.value = w.texture; }
  /** what is built on the field, once it is known */
  built: ((x: number, z: number) => boolean) | null = null;
  /** L-75: a town stands on the field: nobody at rest stands inside what is built (a predicate: a point, m, is built over). */
  among(built: (x: number, z: number) => boolean): void {
    this.built = built; this.around?.dispose();
    this.around = new Around(built); this.uniforms.uAround!.value = this.around.texture;
    this.setFallen(this.given);
  }
  /** L-78: hand to hand nobody keeps his place: how far he is from it at this second, to his right and back, m; null — his unit does not fight so. */
  pressed(row: number, seed: number, rank: number, sec = this.uniforms.uTime!.value as number): { x: number; z: number } | null {
    const p = this.poses[row]!; if (p.gait !== 'melee' || p.bout) return null;
    const t = sec - (p.volley ?? 0), ease = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); }, e = ease(t / 6) * (1 - ease((t - CLASH + 8) / 8)), q = press(seed, rank, t);
    return { x: q.x * e, z: q.z * e };
  }
  /** L-115: how far a man strays from this place in the ranks where a wood tears them. */
  torn(row: number, form: Formation, x: number, z: number, seed: number, sec = this.uniforms.uTime!.value as number): { x: number; z: number; turn: number } {
    const { wood: q, fray } = this.poses[row]!, s = this.units[row]!;
    const w = q && FORM[form] < 1.5 && q[0] + q[1] > 0.004 ? tornOf(x, z, row, seed, q[0], q[1], s.files * s.fileSpacing * 0.5, s.fileSpacing) : NOT_TORN;
    if (!fray || form !== 'line') return w;
    /* L-129: and how far the fight moves him */
    const since = sec - fray.at, f = frayed(packFray(fray), x, z, s.fileSpacing, Math.max(s.rankSpacing, 0.1), since, CLASH), left = tornLeft(since, CLASH);
    return { x: w.x * left + f.x, z: w.z * left + f.z, turn: w.turn * left + f.turn };
  }
  /** L-75: how much farther back a man at rest has his place because a house stands across his file, m: `x`, `z` — his place in the formation's own
   *  measure; `to` — of the formation his unit is taking up. The same rule as place() and manAt(), for the card, the thing in hand and the ball. */
  behind(row: number, to: boolean, form: Formation, x: number, z: number): number {
    if (form === 'posts') return 0;
    const at = this.around ? this.aroundRow[row * 2 + (to ? 1 : 0)] ?? 0 : 0;
    return at > 0 ? this.around!.back(at, stepOf(form), x, z) : 0;
  }
  private roundHouses(s: UnitSpec, rest: Rest | undefined, form: Formation, alive: number, box: [number, number, number, number], near: number): number {
    const w = this.around!, kind = s.kind === 'horse' ? 'horse' : s.kind === 'gun' ? 'gun' : 'foot';
    if (!rest || !alive || (kind === 'gun' && form !== 'team')) return 0;
    const row = w.rowOf(rest, form, kind, box, w.made < (near < AROUND_NEAR ? 3 : 1) * this.aroundPerFrame, form === 'team' ? { files: s.files, spacing: s.fileSpacing } : null);
    if (row > 0) box[3] += w.most(row);
    return Math.max(0, row);
  }

  /** The frame: writes every unit's row, sorts units by distance into the kinds of detail, refills what changed. */
  update(camera: THREE.Camera, time: number): void {
    this.uniforms.uTime!.value = time;
    (this.uniforms.uEye!.value as THREE.Vector3).copy(camera.position);
    this.woods?.update(camera.position, camera.position.y - this.groundAt(camera.position.x, camera.position.z));
    /* the detail of each man goes by his distance from the eye — or from `lodFrom`, when a glass brings a far place near: the
       men in its round are then drawn as the eye would see them from there. The light, the air, the dissolve of a figure the eye
       stands in and the fallen about the eye stay the eye's own */
    const d = this.data, eye = this.lodFrom ?? camera.position;
    (this.uniforms.uLod!.value as THREE.Vector3).copy(eye);
    this.posts.frame();
    if (this.around) { this.around.frame(); this.around.made = 0; if (this.aroundRow.length < this.units.length * 2) this.aroundRow = new Float64Array(this.units.length * 2); }
    for (let r = 0; r < this.units.length; r++) {
      const s = this.units[r]!, p = this.poses[r]!, o = r * COLS * 4;
      const alive = Math.max(0, Math.min(s.men, Math.round(p.alive * s.men)));
      d[o] = p.x; d[o + 1] = p.z; d[o + 2] = p.yaw; d[o + 3] = p.each ? EACH_FORM : FORM[p.form];
      d[o + 4] = s.files; d[o + 5] = s.ranks; d[o + 6] = s.fileSpacing; d[o + 7] = s.rankSpacing;
      d[o + 8] = GAIT[p.gait]; d[o + 9] = p.odometer; d[o + 10] = p.stride ?? s.stride; d[o + 11] = s.palette;
      d[o + 12] = FORM[p.formTo ?? p.form]; d[o + 13] = p.formTo ? p.blend ?? 0 : 0; d[o + 14] = alive; d[o + 15] = p.volley ?? -1e6;
      d[o + 16] = this.gunsOf[r]! < 0 ? s.columnFiles : this.gunsOf[r]! + packRounds(p.rounds); d[o + 17] = s.crewPerGun ?? p.files ?? 0; d[o + 18] = s.men; d[o + 19] = (p.free ? 1 : 0) + 0.4 * Math.min(1, Math.max(0, p.fought ?? 0));
      d[o + 20] = p.yawTo ?? p.yaw; d[o + 21] = p.toX ?? 0; d[o + 22] = p.toZ ?? 0; d[o + 23] = p.span ?? 6;
      d[o + 24] = p.cycle ?? 0; d[o + 25] = extrasOf(s); d[o + 26] = (p.flip ? 1 : 0) + (rigid(s) ? 2 : 0) + (s.kind === 'horse' ? 4 : 0) + (s.lance ? 8 : 0); d[o + 27] = p.flipTo ? 1 : 0;
      const goes = p.way !== undefined && (p.on || p.onTo) ? this.ways.lines[p.way] : undefined;
      d[o + 28] = goes ? p.way! + 1 : 0; d[o + 29] = p.s ?? 0; d[o + 30] = goes ? (p.on ? 1 : 0) + (p.onTo ? 2 : 0) + (goes.across ? 4 + 0.4 * (p.turned ?? 0) : 0) : 0; d[o + 31] = packStray(p.loose ?? 0, p.scatter ?? 0, p.leave, p.last);
      if (p.fray && !goes) { d[o + 28] = p.fray.at; d[o + 29] = packFray(p.fray); d[o + 30] = 8; }
      if (p.sits && !p.formTo && !p.gate && !p.bout) { d[o + 21] = p.sits.since; d[o + 22] = p.sits.till; d[o + 23] = -1; }
      if (p.bout && !p.formTo && !p.gate) { const q = p.bout; d[o + 20] = q.count; d[o + 21] = q.round ? -1000 - q.round.ahead : q.clash; d[o + 22] = q.turn; d[o + 23] = q.face; d[o + 27] = -1 - (q.round?.r ?? 0); }
      if (p.square) { const q = p.square; if (p.formTo) { d[o + 21] = q.count; d[o + 22] = 0; } else { d[o + 20] = q.count; d[o + 21] = q.from; d[o + 22] = q.till; d[o + 23] = q.second; } }
      if (p.gate && !p.formTo) { const q = p.gate; d[o + 20] = q.off; d[o + 21] = q.half; d[o + 22] = q.lean; d[o + 23] = q.closing ? -Math.max(q.t, 1e-3) : q.t; d[o + 27] = packGate(q); }
      if (s.colours) { d[o + 34] = packColours(s.colours); d[o + 35] = p.colours?.air ?? 0; d[o + 38] = p.colours?.z ?? 0; d[o + 39] = p.colours?.v ?? 0; }
      if (s.kind === 'gun' || s.crewPerGun) { d[o + 38] = p.aim?.turn ?? 0; d[o + 39] = p.aim?.meet ?? 0; }
      if (s.kind === 'foot') { d[o + 36] = packHeight(s.height ?? HEIGHTS.privates); d[o + 37] = s.lip ? packLip(s.lip) : 0; }
      if (s.kind === 'horse') { d[o + 34] = p.riderless ?? 0; if (p.riderless) d[o + 35] = packSaddles(this.saddlesOf(r)); d[o + 36] = Math.max(-1e6, p.stood?.from ?? 1e6); d[o + 37] = Math.min(1e6, p.stood?.to ?? 1e6); }
      /* the distance to the unit's nearest man, not to its middle: the eye at the flank of a battalion, or among the last pairs of an
         open order half a kilometre wide, is as near as the eye at its centre (the ground a formation covers is its own, so it depends
         on the second and on nothing else); the height over the ground under the unit, not over the sea. While a unit changes its
         formation its men are between the two: the nearest of the grounds on the way */
      const a = p.post ? [...p.post.box] as [number, number, number, number] : extentOf(p.form, p.form === 'square' ? p.square?.count ?? alive : alive, this.lines[r]!), postA = p.post ? POST_FROM + this.posts.rowOf(p.post) : 0; let postB = 0, up = eye.y - this.groundAt(p.x, p.z);
      if (this.around) this.aroundRow[r * 2] = p.post ? 0 : this.roundHouses(s, p.on ? undefined : p.rest, p.form, alive, a, Math.hypot(eye.x - p.x, eye.z - p.z));
      /* a squadron in its fight covers the ground of the mêlée before its front and that of its open ranks behind it */
      if (p.bout && !p.formTo && !p.gate) { a[0] -= 4; a[1] += 4; if (p.bout.clash > 0) a[2] -= MIX.gap + MIX.rows * MIX.deep * 0.5 + 6; a[3] += MIX.rows * MIX.open; if (p.bout.round) { a[0] -= p.bout.round.r; a[1] += p.bout.round.r; } }
      if (p.over) { const w = Math.hypot(p.toX!, p.toZ!); a[0] -= w; a[1] += w; a[2] -= w; a[3] += w; }
      if (p.wood) { const w = Math.max(p.wood[0], p.wood[1]) * TORN_MOST; const deep = a[3]; a[0] -= w; a[1] += w; a[2] -= w; a[3] += w + (TORN_BACK - TORN_MOST) + TORN.tail * Math.max(0, deep); }
      if (p.fray) { a[0] -= FRAY_WIDE; a[1] += FRAY_WIDE; a[2] -= FRAY_MOST; a[3] += FRAY_MOST; }
      let near = outside(eye.x - p.x, eye.z - p.z, p.yaw, a);
      if (p.formTo) {
        const b = p.postTo ? p.postTo.box : extentOf(p.formTo, p.formTo === 'square' ? p.square?.count ?? alive : alive, this.lines[r]!); if (p.postTo) postB = POST_FROM + this.posts.rowOf(p.postTo);
        if (this.around) this.aroundRow[r * 2 + 1] = p.postTo ? 0 : this.roundHouses(s, p.onTo ? undefined : p.restTo, p.formTo, alive, b, Math.hypot(eye.x - p.x, eye.z - p.z));
        const turn = (p.yawTo ?? p.yaw) - p.yaw, dy = turn - 2 * Math.PI * Math.floor((turn + Math.PI) / (2 * Math.PI));
        for (let i = 1; i <= 4; i++) { const e = i / 4; near = Math.min(near, outside(eye.x - p.x - (p.toX ?? 0) * e, eye.z - p.z - (p.toZ ?? 0) * e, p.yaw + dy * e, a.map((v, k) => v + (b[k]! - v) * e))); }
      }
      d[o + 32] = packShade(postA || (this.around ? this.aroundRow[r * 2]! : 0), p.wood?.[0] ?? 0); d[o + 33] = packShade(postB || (this.around ? this.aroundRow[r * 2 + 1]! : 0), p.wood?.[1] ?? 0);
      if (goes) {
        /* a column on its way: the nearest of the road it covers */
        if (p.on && !p.formTo) near = Infinity;
        const long = goes.across ? a[1] - a[0] : lengthOnWay(s, p.on ? p.form : p.formTo!, a[3] - a[2]), head = (p.s ?? 0) + (goes.across ? a[1] : 0);
        if (goes.across) up = eye.y - Math.max(this.groundAt(p.x, p.z), goes.at(p.s ?? 0).y);
        for (let q = 0, n = Math.max(1, Math.ceil(long / 10)); q <= n; q++) { const w = goes.at(head - (long * q) / n); near = Math.min(near, Math.max(0, Math.hypot(eye.x - w.x, eye.z - w.z) - 8)); }
      }
      if (p.each) { d[o + 9] = p.each.row; near = alive ? p.each.of.near(p.each.row, eye.x, eye.z) : Infinity; }
      this.dist[r] = Math.hypot(near, up);
      const on = alive > 0;
      if (on !== this.shown[r]) { this.shown[r] = on; this.dirty = true; }
      this.alive[r] = alive;
    }
    /* detail by distance within the budgets, nearest first — from this frame's distances alone (no memory of the last frame's
       choice: the same eye at the same second draws the same figures, however the clock got there). Men and horses near the eye
       are chosen man by man (split, below); guns by their unit */
    const order = this.order;
    order.length = 0;
    for (let r = 0; r < this.units.length; r++) if (this.shown[r]) order.push(r);
    order.sort(this.byDistance);
    let mid = 0, far = 0;
    for (const r of order) {
      const was = this.lodOf[r]!, dist = this.dist[r]!, s = this.units[r]!, men = s.men;
      let lod: Lod = s.kind === 'gun' ? (dist < GUN_NEAR ? 0 : dist < MID ? 1 : dist < FAR ? 2 : 3) : dist < SPLIT ? -2 : dist < MID ? 1 : dist < FAR ? 2 : 3;
      if (lod === 1 && s.kind !== 'gun' && mid + men > this.budget.mid) lod = 2;
      if (lod === 2 && far + men > this.budget.far) lod = 3;
      if (lod === 3 && this.poses[r]!.each) lod = 2;   // L-122: no box stands for people who go one by one
      if (lod === 1) mid += men; else if (lod === 2) far += men;
      if (lod !== was) { this.lodOf[r] = lod; this.dirty = true; }
    }
    this.tex.needsUpdate = true;
    if (this.dirty) this.refill();
    this.split(eye);
    this.drawn.hero = this.drawnSplit.hero; this.drawn.near = this.drawnSplit.near + this.drawnStatic.near;
    this.drawn.mid = this.drawnSplit.mid + this.drawnStatic.mid; this.drawn.far = this.drawnStatic.far + this.drawnSplit.far;
    this.gatherFallen(camera.position, time);
    this.tellFallen(camera.position, time);
  }

  /* Dispose while the old attributes are still attached. The next draw then uploads the
     resized bucket with a fresh instance limit, without leaving the old GPU buffers behind. */
  private room(bk: Bucket, n: number): Float32Array {
    let arr = bk.slots.array as Float32Array;
    if (arr.length < n * 4) {
      const old = arr;
      arr = new Float32Array(Math.ceil(n * 1.5 + 16) * 4);
      arr.set(old);
      bk.slots = new THREE.InstancedBufferAttribute(arr, 4);
      bk.slots.setUsage(THREE.DynamicDrawUsage);
      bk.geometry.dispose();
      bk.geometry.setAttribute('aSlot', bk.slots);
      if (bk.blob) {
        bk.blobSlots = new THREE.InstancedBufferAttribute(new Float32Array(arr.length), 4);
        bk.blobSlots.setUsage(THREE.DynamicDrawUsage);
        bk.blob.geometry.dispose();
        bk.blob.geometry.setAttribute('aSlot', bk.blobSlots);
      }
    }
    return arr;
  }
  private close(bk: Bucket, i: number): void {
    bk.geometry.instanceCount = i;
    bk.slots.needsUpdate = true;
    if (bk.blob && bk.blobSlots) {
      (bk.blobSlots.array as Float32Array).set((bk.slots.array as Float32Array).subarray(0, i * 4));
      bk.blobSlots.needsUpdate = true;
      bk.blob.renderOrder = (this.uniforms.uFord!.value as THREE.Vector4).w > 0.5 ? 3 : -1;   // the rings lie on the water, the river's sheet is drawn at 1
      (bk.blob.geometry as THREE.InstancedBufferGeometry).instanceCount = bk.lod <= 0 ? i : 0;
    }
  }

  /* the units drawn whole: simplified figures (with their officers and sergeants), flat figures, guns, blocks */
  private refill(): void {
    this.dirty = false;
    const lists = new Map<Bucket, number[]>();
    const blocks: number[] = [];
    const flags = new Set<Bucket>();
    for (let r = 0; r < this.units.length; r++) {
      const s = this.units[r]!, lod = this.lodOf[r]!;
      if (!this.shown[r] || lod === -2) continue;
      /* L-99: the colours are drawn as far as the army is; far off, without the man, who is a point of his rank there */
      if (s.colours?.length && lod > 0) { const q = this.bucket(lod === 1 ? `${FLAGS}:${s.headgear}` : FLAGS, 1, s); flags.add(q); let l = lists.get(q); if (!l) lists.set(q, (l = [])); l.push(r); }
      if (lod === 3) { blocks.push(r); continue; }
      const bk = this.bucket(this.model(s), lod as 0 | 1 | 2, s);
      let l = lists.get(bk); if (!l) lists.set(bk, (l = [])); l.push(r);
    }
    this.drawnStatic.near = 0; this.drawnStatic.mid = 0; this.drawnStatic.far = 0;
    for (const bk of this.buckets.values()) {
      if (bk.dyn) continue;
      const rows = lists.get(bk) ?? [];
      const company = bk.lod === 1 && bk.model === 'foot';
      const arr = this.room(bk, rows.reduce((n, r) => n + (flags.has(bk) ? 2 : this.units[r]!.men + (company ? extrasOf(this.units[r]!) : 0)), 0));
      let i = 0;
      for (const r of rows) {
        const sp = this.units[r]!, kind = sp.kind === 'horse' ? 1 : sp.kind === 'gun' ? 2 : 0;
        if (flags.has(bk)) { sp.colours!.forEach((_, j) => { const k = (sp.officers ?? 0) + j; arr[i * 4] = r; arr[i * 4 + 1] = -1 - k; arr[i * 4 + 2] = seedOf(r, 7001 + k); arr[i * 4 + 3] = 5; i++; }); continue; }
        /* each man's number and seed: the last numbers are the first places to empty as the unit loses men */
        for (let m = 0; m < sp.men; m++) { arr[i * 4] = r; arr[i * 4 + 1] = m; arr[i * 4 + 2] = slotSeed(sp, r, m); arr[i * 4 + 3] = kind; i++; }
        /* the company's officers and sergeants (numbered −1 − k): in the simplified figure, a man's */
        if (company) for (let k = 0; k < extrasOf(sp); k++) { const what = extraKind(sp, k); if (what === 5) continue; arr[i * 4] = r; arr[i * 4 + 1] = -1 - k; arr[i * 4 + 2] = seedOf(r, 7001 + k); arr[i * 4 + 3] = what; i++; }
      }
      this.close(bk, i);
      if (bk.lod === 0) this.drawnStatic.near += i; else if (bk.lod === 1) this.drawnStatic.mid += i; else this.drawnStatic.far += i;
    }
    const br = this.blockRows.array as Float32Array;
    blocks.forEach((r, k) => { br[k] = r; });
    this.blockRows.needsUpdate = true;
    (this.blockMesh.geometry as THREE.InstancedBufferGeometry).instanceCount = blocks.length;
    this.drawn.blocks = blocks.reduce((n, r) => n + this.units[r]!.men, 0);
  }

  /* the units near the eye, man by man: each man's distance, the boundaries the budgets allow, and each man in his detail (in two
     at a boundary, each copy dithered by its share). Every frame, from this frame's eye and second alone. */
  private split(eye: THREE.Vector3): void {
    const rows = this.splitRows;
    rows.length = 0;
    for (let r = 0; r < this.units.length; r++) if (this.shown[r] && this.lodOf[r] === -2) rows.push(r);
    if (!rows.length && !this.hadSplit) return;
    this.hadSplit = rows.length > 0;
    /* who: row, number (negative: an officer or sergeant), kind; and how far */
    let n = 0;
    for (const r of rows) n += this.alive[r]! + (this.units[r]!.kind === 'foot' ? extrasOf(this.units[r]!) : 0);
    if (this.sRow.length < n) { const m = Math.ceil(n * 1.5); this.sRow = new Int32Array(m); this.sNum = new Int32Array(m); this.sKind = new Int8Array(m); this.sDist = new Float32Array(m); }
    const xz = this.xz, bins = this.bins;
    bins.fill(0);
    let c = 0;
    for (const r of rows) {
      const s = this.units[r]!, kind = s.kind === 'horse' ? 1 : 0, alive = this.alive[r]!, K = s.kind === 'foot' ? extrasOf(s) : 0;
      for (let q = -K; q < alive; q++) {
        const num = q < 0 ? -1 - (K + q) : q;
        if (!this.manAt(r, num, xz)) continue;
        const dd = Math.hypot(xz[0]! - eye.x, Math.max(this.groundAt(xz[0]!, xz[1]!), this.deckAt) - eye.y, xz[1]! - eye.z);
        this.sRow[c] = r; this.sNum[c] = num; this.sKind[c] = num < 0 ? extraKind(s, -1 - num) : kind; this.sDist[c] = dd;
        const bi = Math.floor(dd * 2); if (bi < bins.length) bins[bi]!++;
        c++;
      }
    }
    /* the boundaries: as far out as the budgets allow, never past HERO_MAX and NEAR_MAX */
    const heroBudget = Math.min(this.budget.hero, Math.round(this.budget.near * 0.3));
    let acc = 0, heroCut = 0;
    for (let i = 0; i < bins.length; i++) { const edge = (i + 1) / 2; if (edge > HERO_MAX || acc + bins[i]! > heroBudget) break; acc += bins[i]!; heroCut = edge; }
    if (heroCut < 2 * BAND_H + 1) heroCut = 0;
    let nacc = 0, nearCut = heroCut;
    for (let i = Math.floor(heroCut * 2); i < bins.length; i++) { const edge = (i + 1) / 2; if (edge > NEAR_MAX || nacc + bins[i]! > this.budget.near) break; nacc += bins[i]!; nearCut = edge; }
    const nearLimit = nearCut;
    if (nearCut - heroCut < 2 * BAND_N + 1) nearCut = heroCut;
    // A dense row inside the transition band used to submit hundreds of
    // full meshes on top of the profile budget. Include the overlap in
    // the count, and use the same animated sprites as distant groups beyond it.
    let midCut = Infinity;
    if (c > this.budget.mid) {
      let count = 0;
      for (let i = 0; i < bins.length; i++) {
        count += bins[i]!;
        if (count > this.budget.mid) { midCut = i / 2; break; }
      }
      // Figures beyond the histogram are at least SPLIT metres away.
      midCut = Math.min(midCut, SPLIT);
      nearCut = Math.min(nearCut, midCut) - BAND_N - SLACK;
      if (nearCut < heroCut + BAND_N * 2 + 1) nearCut = heroCut;
    }
    // In a dense line a small profile cannot fit a 16 m transition. If both
    // detailed tiers collapsed, use a short dissolve just around the eye.
    // The overlap, including the pose allowance, stays inside the counted bins.
    let nearBand = BAND_N;
    if (heroCut === 0 && nearCut === 0 && nacc > 0) {
      nearBand = 1;
      const available = Math.min(nearLimit, midCut) - SLACK - nearBand;
      if (available > 2 * nearBand) nearCut = Math.min(6, available);
    }
    (this.uniforms.uCuts!.value as THREE.Vector4).set(heroCut, BAND_H, nearCut, nearBand);
    const h0 = heroCut - BAND_H - SLACK, h1 = heroCut + BAND_H + SLACK, n0 = nearCut - nearBand - SLACK, n1 = nearCut + nearBand + SLACK;
    /* each man to his bucket(s) */
    const fill = this.fill;
    for (const bk of this.buckets.values()) if (bk.dyn) fill.set(bk, 0);
    const put = (bk: Bucket, i: number, code: number): void => {
      const at = fill.get(bk) ?? 0, arr = this.room(bk, at + 1);
      const r = this.sRow[i]!, num = this.sNum[i]!;
      arr[at * 4] = r; arr[at * 4 + 1] = num; arr[at * 4 + 2] = num < 0 ? seedOf(r, 7001 + (-1 - num)) : slotSeed(this.units[r]!, r, num); arr[at * 4 + 3] = this.sKind[i]! + 10 * code;
      fill.set(bk, at + 1);
    };
    const keyOf = (r: number, kind: number, lod: -1 | 0 | 1): Bucket => {
      const s = this.units[r]!;
      if (kind === 5) return this.bucket(lod < 1 ? `${FLAGS}:${s.headgear}:${cutKey(s.cut ?? PLAIN)}` : `${FLAGS}:${s.headgear}`, lod, s, true);
      if (kind === 3 && lod < 1) return this.bucket(`officer:${s.headgear}:${cutKey(s.cut ?? PLAIN)}`, lod, s, true);
      return this.bucket(this.model(s), lod, s, true);
    };
    for (let i = 0; i < c; i++) {
      const r = this.sRow[i]!, kind = this.sKind[i]!, dd = this.sDist[i]!;
      if (heroCut > 0 && dd < h0) put(keyOf(r, kind, -1), i, 0);
      else if (heroCut > 0 && dd <= h1) { put(keyOf(r, kind, -1), i, 1); put(keyOf(r, kind, 0), i, nearCut > heroCut ? 2 : 0); }
      else if (nearCut > heroCut && dd < n0) put(keyOf(r, kind, 0), i, 0);
      else if (nearCut > heroCut && dd <= n1 && (nearBand === BAND_N || dd < nearLimit)) { put(keyOf(r, kind, 0), i, 3); put(keyOf(r, kind, 1), i, 4); }
      else if (dd < midCut || kind >= 3) put(keyOf(r, kind, 1), i, 0);
      else put(this.bucket('sprite', 2, this.units[r]!, true), i, 0);
    }
    this.drawnSplit.hero = 0; this.drawnSplit.near = 0; this.drawnSplit.mid = 0; this.drawnSplit.far = 0;
    for (const [bk, k] of fill) {
      this.close(bk, k);
      if (bk.lod === -1) this.drawnSplit.hero += k; else if (bk.lod === 0) this.drawnSplit.near += k; else if (bk.lod === 1) this.drawnSplit.mid += k; else this.drawnSplit.far += k;
    }
  }

  /* L-98: those who have just fallen near the eye: their neighbours look round */
  private near: Fallen[] = [];
  private tellFallen(eye: THREE.Vector3, time: number): void {
    const now: { f: Down; d: number }[] = [];
    for (const f of this.near) if (f.t <= time && f.t > time - LOOKS) { const d = Math.hypot(f.x - eye.x, f.z - eye.z); if (d < NEIGHBOUR.reach) now.push({ f, d }); }
    now.sort((a, b) => a.d - b.d || a.f.t - b.f.t);
    (this.uniforms.uDown!.value as THREE.Vector3[]).forEach((q, i) => { const n = now[i]; if (n) q.set(n.f.x, n.f.z, n.f.t); else q.z = -1; });
  }

  /* the fallen near the eye, by detail; refilled when the eye has moved or the half-minute has turned (the shader shows each
     from his own second) */
  private gatherFallen(eye: THREE.Vector3, time: number): void {
    if (!this.fallen.length) { this.near = []; return; }
    const half = Math.floor(time / 30);
    const key = `${Math.round(eye.x / 12)},${Math.round(eye.z / 12)},${half}`;
    if (key === this.fallenKey) return;
    this.fallenKey = key;
    const lists = new Map<string, { spec: UnitSpec; lod: 0 | 1; items: Fallen[] }>();
    const until = (half + 1) * 30;
    const reach = FALLEN_FAR, c0 = Math.floor((eye.x - reach) / CELL), c1 = Math.floor((eye.x + reach) / CELL), r0 = Math.floor((eye.z - reach) / CELL), r1 = Math.floor((eye.z + reach) / CELL);
    let count = 0;
    for (let cx = c0; cx <= c1; cx++) for (let cz = r0; cz <= r1; cz++) {
      for (const i of this.cells.get(key2(cx, cz)) ?? []) {
        const f = this.fallen[i]!;
        if (f.t > until + (f.from ? 12 : 0)) continue;   // a man on his way out of the ranks is on his feet before he falls (L-109)
        const dd = Math.hypot(f.x - eye.x, f.z - eye.z);
        if (dd > reach) continue;
        const spec = this.units[f.row]!;
        const lod: 0 | 1 = dd < NEAR ? 0 : 1;
        const k = `${this.model(spec)}|${lod}`;
        let l = lists.get(k);
        if (!l) lists.set(k, (l = { spec, lod, items: [] }));
        /* a body does not lie through a trunk (L-100) */
        if (this.woods) { this.woods.round(f.x, f.z, f.yaw, spec.kind === 'horse', this.xz, true); l.items.push(this.xz[0] === f.x && this.xz[1] === f.z ? f : { ...f, x: this.xz[0]!, z: this.xz[1]! }); }
        else l.items.push(f);
        count++;
      }
    }
    for (const fb of this.fallenBuckets.values()) fb.geometry.instanceCount = 0;
    for (const [k, l] of lists) {
      const fb = this.fallenBucket(k.slice(0, k.lastIndexOf('|')), l.spec, l.lod);
      if ((fb.body.array as Float32Array).length < l.items.length * 4) {
        const n = Math.ceil(l.items.length * 1.5) * 4;
        fb.body = new THREE.InstancedBufferAttribute(new Float32Array(n), 4); fb.who = new THREE.InstancedBufferAttribute(new Float32Array(n), 4);
        fb.body.setUsage(THREE.DynamicDrawUsage); fb.who.setUsage(THREE.DynamicDrawUsage);
        fb.geometry.dispose();
        fb.geometry.setAttribute('aBody', fb.body); fb.geometry.setAttribute('aWho', fb.who);
      }
      const b = fb.body.array as Float32Array, w = fb.who.array as Float32Array;
      l.items.forEach((f, j) => {
        b.set([f.x, f.z, f.yaw, f.t], j * 4);
        w.set([this.units[f.row]!.palette, (f.variant & 1) + 2 * (f.from ?? 0), f.seed, l.spec.kind === 'horse' ? (f.alone ? 2 : 1) : ((q) => (q ? q.share * 0.2 + (q.waxed ? 0.22 : 0) : 0))(this.units[f.row]!.lip)], j * 4);
      });
      fb.body.needsUpdate = true; fb.who.needsUpdate = true;
      fb.geometry.instanceCount = l.items.length;
    }
    this.drawn.fallen = count;
    /* the ground under them: of those in full detail, in one call */
    const near = [...lists.values()].filter((l) => l.lod === 0).flatMap((l) => l.items), g = this.lain.geometry;
    this.near = near;
    this.lain.visible = near.length > 0;
    if (((g.getAttribute('aBody') as THREE.InstancedBufferAttribute | undefined)?.count ?? 0) < near.length) {
      const n = Math.ceil(near.length * 1.5);
      g.dispose();
      for (const a of ['aBody', 'aWho']) { const q = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, q); }
    }
    let at = 0;
    for (const fb of this.fallenBuckets.values()) {
      const n = fb.geometry.instanceCount;
      if (!n || !fb.key.endsWith('|0')) continue;
      for (const a of ['aBody', 'aWho'] as const) ((g.getAttribute(a) as THREE.InstancedBufferAttribute).array as Float32Array).set(((a === 'aBody' ? fb.body : fb.who).array as Float32Array).subarray(0, n * 4), at * 4);
      at += n;
    }
    g.instanceCount = at;
    if (at) for (const a of ['aBody', 'aWho']) g.getAttribute(a).needsUpdate = true;
  }

  /** The terrain's shadow map (one texel per height point; red = sunlit), and the earth's curve (1 / 2R; 0 on a flat ground). */
  terrain(shade: THREE.Texture | null, curve: number): void {
    this.uniforms.uShade!.value = shade;
    this.uniforms.uShadeOn!.value = shade ? 1 : 0;
    this.uniforms.uCurve!.value = curve;
  }

  /** Sun and sky for the figures' light, and the haze over distance. */
  light(sun: THREE.Vector3, sky: THREE.Color, ground: THREE.Color, fog: THREE.Color, density: number): void {
    (this.uniforms.uSun!.value as THREE.Vector3).copy(sun).normalize();
    /* a clear night is not black to an eye used to it: the starlight, cold and even, from the sky and back from the land */
    const t = Math.min(1, Math.max(0, (-0.03 - this.uniforms.uSun!.value.y) / 0.2)), dark = t * t * (3 - 2 * t);
    const up = this.uniforms.uSky!.value as THREE.Color, low = this.uniforms.uGround!.value as THREE.Color;
    up.copy(sky); up.r *= 1 + 1.75 * dark; up.g *= 1 + 1.85 * dark; up.b *= 1 + 1.15 * dark;
    low.copy(ground); low.r *= 1 + 1.75 * dark; low.g *= 1 + 1.85 * dark; low.b *= 1 + 1.15 * dark;
    /* the hour's own light kept: the moon's is added to it each frame (night.ts) */
    (this.uniforms.uSkyHour!.value as THREE.Color).copy(up); (this.uniforms.uGroundHour!.value as THREE.Color).copy(low);
    (this.uniforms.uFog!.value as THREE.Color).copy(fog);
    this.uniforms.uFogDensity!.value = density;
  }

  /** L-123: something of the men's own that lies on the field with them (the water about those who wade), drawn with the crowd and gone with it */
  own(q: { mesh: THREE.Object3D; dispose(): void }): void { this.owned.push(q); this.group.add(q.mesh); }
  private readonly owned: { dispose(): void }[] = [];
  dispose(): void {
    for (const q of this.owned) q.dispose();
    this.bank?.dispose();
    for (const bk of this.buckets.values()) { bk.geometry.dispose(); bk.blob?.geometry.dispose(); }
    for (const fb of this.fallenBuckets.values()) fb.geometry.dispose();
    this.posts.dispose(); this.around?.dispose(); this.woods?.dispose(); this.noHouses.dispose(); this.crews.dispose();
    for (const m of Object.values(this.materials)) m.dispose();
    this.fallenMaterial.dispose(); this.flagMaterial.dispose(); (this.uniforms.uCloths!.value as THREE.Texture).dispose(); this.lainMaterial.dispose(); this.lain.geometry.dispose();
    this.blobMaterial.dispose(); this.blockMesh.geometry.dispose(); this.spriteGeometry.dispose(); (this.blockMesh.material as THREE.Material).dispose();
    this.tex.dispose(); this.palTex.dispose(); this.emptyAir.dispose(); (this.uniforms.uWays!.value as THREE.Texture).dispose();
  }
}

const CELL = 64;
const key2 = (cx: number, cz: number): number => (cx + 4096) * 8192 + (cz + 4096);
const cellOf = (x: number, z: number): number => key2(Math.floor(x / CELL), Math.floor(z / CELL));

const frac = (x: number): number => x - Math.floor(x);
/** A man's seed, as the crowd gives it (the shader's own random numbers start from it). */
const NOWHERE = { x: 0, z: 0 };
const turnTo = (a: number, b: number, w: number): number => { const d = b - a; return a + (d - 2 * Math.PI * Math.floor((d + Math.PI) / (2 * Math.PI))) * w; };
/** L-110: a gun has a number the shader of its crew can reckon too */
export const slotSeed = (s: { kind: string }, row: number, m: number): number => (s.kind === 'gun' ? gunSeed(row, m) : seedOf(row, m));
export const seedOf = (row: number, man: number): number => frac(Math.sin((row * 7919 + man * 104729) * 0.0001) * 43758.5453);

