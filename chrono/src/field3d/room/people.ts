/* field3d/room/people.ts — people of the time in a 1:1 scene: figures of rounded pieces in the dress of their age (a toga, a kaftan
   with its skirts and a powdered wig, a frock coat, a crinoline, a soldier's greatcoat), each at its work. Not portraits: no named
   face is drawn (types/sandbox.ts Figure).

   Proportions: the head is 1/7.5 of the height, shoulders at .82, the hip joint at .52, the knee at .285 (the academic canon the
   army figures of field3d use as well). Movement is a function of the scene's clock only (CLAUDE.md §10): the footfalls along the
   figure's loop (gait.ts), the breath, the weight passing from foot to foot, the head turning, the hands at their work — so a figure
   is never a mannequin and a frame at a second is the same however it was reached. Every figure of a scene is one mesh and one draw:
   the vertex shader finds the knees from the planted feet and turns the other limbs about their joints (uniform arrays carry each
   figure's place, pose and feet). */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WET_FRAGMENT, WET_SLOTS, WET_VERTEX } from './wet';
import { SKIN_FRAGMENT, SKIN_VERTEX, skinUniforms } from './skin';
import type { Act, Dress, Figure, Holds, Pose, RoomScene, Wears } from '../../types/sandbox';
import { MAX_PEOPLE } from '../../types/sandbox';
import { bareAt, drawnAs, gaitAt, habit, LEG, beatAt, lowAt, risesOf, shownAt } from './gait';
import { kneels, personOf, SHAFT, SITS, stanceOf, type Arms, type Person, type Sit } from './poses';
import { answer, bared, createGreetings, doffOf, TO_CAP } from './greetings';
import { regards } from './regard';
import { buildShade } from './shade';
import { busy, type Now } from './acts';
import { singing } from './song';
import { handThing, propOf } from './handthings';
import { BONES, BONES_GLSL, bonesOf, CURL, gripOf, GROUND, hatOf, JOINT, jointsOf, KIND, KNEEL, layOut, leaning, led, ROW, SHOULDER, skinCode, type Seat } from './skeleton';
import { CLOTH_EDGE, CLOTH_METAL, CLOTH_ROUGH, CLOTH_VERTEX, clothColor, clothNormal, clothPars, FOLD, STUFF, stuffOf, faceCode, type Fold, type Stuff } from './cloth';
import { ARMY, soldierOf, HAIR, FAIR as PEOPLE_FAIR, eyeOf } from './peoples';
import { hairLine, openCoat, bareFoot, armOf, atDetail, detailNow, band, bandage, bowler, wideHat, topHat, beardOf, type BeardStyle, type Face, type HairStyle, type TashStyle, bicorne, brows, bootTop, ear, eyes, frontAt, furCap, hairOf, hand, head, lambCap, legOf, lids, limbOf, mantle, moustacheOf, mouth, LIP_DROP, neckband, panel, peaked, pinceNez, shoe, skirt, softBox, strapOn, shoulderStrap, strip, toga, traitsOf, trunk, veilOf, kerchief, wimple, clothCap, wraps , type Feeling } from './figure';
import { detailedHead, hasDetailedHead, headSourceFor } from './heads';
import { ageOf, likenessOf, type Likeness } from './likeness';
import { cutOf } from './tailor';

export { placeAt } from './gait';

/** bones: a vertex follows one of these; limbs turn about their joints */
const ROOT = 0, HEAD = 1, ARM_L = 2, FORE_L = 3, ARM_R = 4, FORE_R = 5, THIGH_L = 6, SHIN_L = 7, THIGH_R = 8, SHIN_R = 9, SKIRT = 10, FOOT_L = 11, FOOT_R = 12;
/** figures in one scene: one draw, their places, poses and feet in uniform arrays of this length (four vectors a figure at the most: 160 of WebGL’s 256) */
export const MAX_FIGURES = MAX_PEOPLE;
export const POSES: Record<Pose, number> = { stand: 0, walk: 1, talk: 2, work: 3, read: 4, sit: 5, carry: 6, pray: 7, row: 8, write: 9 };

export type Hat = 'none' | 'wig' | 'tricorne' | 'tophat' | 'cap' | 'peakcap' | 'papakha' | 'helmet' | 'bonnet' | 'kerchief' | 'hood' | 'bescozyrka' | 'band'
  | 'furcap' | 'skufia' | 'bicorne' | 'kiver' | 'bearskin'
  /* 2.12: the cloth cap of the militia of 1812 with its brass cross in front */
  | 'militiacap'
  /* 2.13: the kiver of 1812, flaring to its top, with the eagle on crossed guns, cords and a tall plume */
  | 'kiver1812'
  /* a likeness's own (likeness.ts): the forage cap without a peak */
  | 'forage'
  /* 2.19: a low cap of curled lamb, a bowler; a woman's large shawl over the head and the shoulders */
  | 'lamb' | 'bowler' | 'bigshawl' | 'wide';
type Hem = 'hip' | 'knee' | 'calf' | 'ankle' | 'none';
export interface DressSpec {
  palette: [number, number, number];
  hem: Hem; flare: number;            // the skirt of a coat or a dress and how far it opens at its hem
  thigh: 'outer' | 'under' | 'accent' | 'skin' | 'dark';
  shin: 'outer' | 'under' | 'accent' | 'skin' | 'dark' | 'light';
  sleeve: 'outer' | 'under' | 'skin' | 'light';
  forearm: 'outer' | 'under' | 'skin' | 'light';
  hat: Hat; hair: number; beard?: boolean;
  extras: ('toga' | 'sash' | 'belt' | 'shawl' | 'apron' | 'shield' | 'spear' | 'armband' | 'collar' | 'cravat' | 'fringe' | 'boots'
    | 'cloak' | 'stole' | 'epaulettes' | 'tails'
    /* 1812: a row of buttons down the front, the standing collar, the bullion of a general's epaulettes, his silver sash and sword,
       jackboots over the knee; a soldier's shoulder straps, crossed white belts, knapsack and pouch, his musket, a moustache */
    | 'buttons' | 'standcollar' | 'bullion' | 'scarf' | 'sword' | 'jackboots' | 'straps' | 'crossbelts' | 'knapsack' | 'musket'
    | 'moustache'
    /* H-41: flat shoulder boards of 1907–1917 */ | 'boards'
    /* H-41: the cartridge tubes of a cherkeska, its belt and dagger */ | 'gazyri'
    /* the Grande Armée: white lapels on a coat's breast, gold oak leaves on a collar and cuffs, an epaulette's fringe in the dress's
       own accent (the red wool of a grenadier, the gold of an officer) */
    | 'lapels' | 'embroidery' | 'fringe-epaulettes'
    /* 2.12: the militia's sheepskin rolled on top of a canvas bag on the back */
    | 'roll'
    /* 2.13: a coat buttoned in two rows; braid loops on the collar and cuffs (in the dress's accent); red stripes down the trousers;
       one white belt over the left shoulder to the pouch behind the right hip; the waist belt and the sabre */
    | 'doublebreast' | 'loops' | 'lampas' | 'pouchbelt' | 'sabre')[];
  /** the colour of the collar and the cuffs (the regiment's facings), where it differs from the coat */
  facing?: number;
  /** how far round a tailed coat's skirt goes, as a part of the full turn (the front is open between its ends); default .7 */
  tailSpan?: number;
  /** a coat whose skirts stand open in front over a waistcoat as long as the thigh */
  open?: boolean;
  /** the legs wrapped in linen, in bast shoes */
  bast?: boolean;
  /** H-16: with `bast`: the leg wraps of undyed wool and shoes of leather with their thongs, as in the towns of old Rus: [the wraps, the leather] */
  thongs?: readonly [number, number];
  /** the colour of the shoulder straps, where it differs from the facings */
  strap?: number;
}
/** The years of those who wear a dress, a part of a life from … to … (0 — twenty, 1 — seventy): the hair greys and goes back from the
 *  brow with them, the face folds, some grow stout. A dress not named here is worn by people as they were: their hair is the dress's. */
const YEARS: Partial<Record<Dress, readonly [number, number]>> = {
  'general-1812': [0.14, 1], 'fr-general': [0.3, 0.95], 'guard-horse-officer-1812': [0.05, 0.4], 'grenadier-1812': [0.04, 0.64], 'grenadier-coat-1812': [0.04, 0.64], 'guard-horse-gunner-1812': [0, 0.3],
  'fr-guard-grenadier': [0.2, 0.5], 'militia-1812': [0, 0.62], 'peasant-18c': [0, 0.8], 'peasant-19c': [0, 0.85], 'worker-19c': [0, 0.7], 'worker-1917': [0, 0.7],
  'greatcoat-1917': [0, 0.4], 'tunic-1914': [0.03, 0.6], 'cherkeska-1917': [0.1, 0.6], 'suit-1917': [0.05, 0.75], 'rus-man': [0, 0.8], 'novgorod-merchant': [0.15, 0.95], 'hanse-merchant': [0.15, 0.95],
  'roman-toga': [0.15, 0.95], 'roman-tunic': [0, 0.7], 'urartian-court': [0.15, 0.85], 'urartian-worker': [0, 0.6],
};
const MANY: Partial<Record<Dress, readonly [number, number]>> = { 'frockcoat-19c': [0.05, 0.75], 'dress-1917': [0, 0.6] };
/** the salts of a person's own looks: such that in the council at Fili the elders are the grey ones (years, not likenesses; tested) */
const SALT = { years: 5988023, stout: 211700, bald: 1340698, hair: 41, burn: 42 };
export interface Looks { old: number; grey: number; bald: number; burn: number; stout: number; hair: number;
  /** P-17: fair or red hair, whose skin freckles the more (0..1) */
  fair?: number }
/** what a person looks like beside others of the same dress: from the figure's name, so the same one is met in every scene */
export function looksOf(fig: Pick<Figure, 'id' | 'dress' | 'height' | 'years'>): Looks | null {
  /* the gentlemen and the women of a crowd have their years too; one with a name and no likeness keeps the hair of the dress, unless a source tells the years */
  const told = fig.years ? (fig.years - 20) / 50 : undefined;
  const y = childOf(fig) > 0.15 ? [0, 0] as const : told !== undefined ? [told, told] as const : YEARS[fig.dress] ?? (fig.id.includes('/throng-') ? MANY[fig.dress] : undefined), d = DRESSES[fig.dress];
  if (!y) return null;
  /* P-17 (Z-8): a man of the armies of 1812 his years and his hair as the shares give them; grey hair in the field army is all but none
     (Tselorungo, p. 183): a little at fifty */
  const man = soldierOf(fig as { id: string; dress: Dress });
  const old = man ? (man.years - 20) / 50 : y[0] + (y[1] - y[0]) * habit(fig.id, SALT.years), grey = man ? 0.6 * THREE.MathUtils.smoothstep(old, 0.55, 0.9) : THREE.MathUtils.smoothstep(old, 0.4, 0.86), h = habit(fig.id, SALT.hair);
  /* P-17: the men of a dress with years (an army's) each their own hair, and the brows and the moustache with it: black, dark and
     middle brown, light brown, fair, red; most of them brown */
  const tone = Math.floor(h * TONES.length), pick = man ? HAIR[man.hair] ?? TONES[tone]! : YEARS[fig.dress] ? TONES[tone]! : null;
  /* (and within a tone each his own shade: of eight tones, two men of eleven at Fili came out one hair) */
  const hair = (YEARS[fig.dress] ? new THREE.Color(d.hair) : new THREE.Color(hairTone(fig, d.hair))).lerp(new THREE.Color(pick ?? 0), pick ? 0.72 + 0.2 * habit(fig.id, 43) : 0).multiplyScalar(pick ? 0.93 + 0.14 * habit(fig.id, 44) : 1).lerp(new THREE.Color(0xb9b4ab), 0.9 * grey).getHex();
  return { old, grey, bald: THREE.MathUtils.smoothstep(old, 0.35, 0.9) * (0.3 + 0.7 * habit(fig.id, SALT.bald)), hair, fair: man ? PEOPLE_FAIR[man.hair] ?? 0 : pick ? FAIR[tone]! : 0,
    burn: fig.dress.endsWith('1812') || fig.dress.startsWith('fr-') ? 0.25 + 0.75 * habit(fig.id, SALT.burn) : 0.35 * habit(fig.id, SALT.burn),
    stout: d.extras.includes('musket') ? 0 : habit(fig.id, SALT.stout) ** 1.4 * (0.3 + 0.7 * old) };
}
/** The looks of a person with a record (likeness.ts): years from the age at the scene's year, the hair and the build as the portraits give them. */
function looksOfPerson(l: Likeness, year?: number): Looks {
  const old = THREE.MathUtils.clamp((ageOf(l, year) - 20) / 50, 0, 1);
  return { old, grey: l.hair.grey ?? 0, bald: l.hair.bald ?? 0, burn: l.hair.burn ?? 0, stout: l.stout, hair: l.hair.colour };
}
/** The face of a figure: a person's from the portraits over a neutral one (likeness.ts); anyone else's own traits from the name (P-3).
 *  The same figure has the same face in every scene and at every visit. */
/** P-17: what a face shows by what its person does in the scene (the first of its doings, as the head is made once): prayer at prayer,
 *  pain in tears, a laugh, anger in a shout or a quarrel, weariness asleep or dozing, waiting on the look-out, at a post or listening,
 *  boredom sitting idle; else nothing, and the face keeps its own look. Fear, which no doing says, waits for a scene's word for it. */
export function feelingOf(fig: Pick<Figure, 'does'>): Feeling | undefined {
  const act = fig.does?.[0]?.act;
  return act === 'pray' || act === 'cross-self' || act === 'kneel' ? 'prayer' : act === 'weep' ? 'pain' : act === 'laugh' ? 'laugh'
    : act === 'shout' || act === 'argue' ? 'anger' : act === 'sleep' || act === 'doze' ? 'tired' : act === 'look-out' || act === 'stand-guard' || act === 'listen' ? 'wait'
    : act === 'sit-idle' ? 'bored' : undefined;
}
export function faceFor(fig: Pick<Figure, 'id' | 'dress' | 'height' | 'years'> & Partial<Pick<Figure, 'does'>>, twin = 0, year?: number): Face {
  const like = likenessOf(fig.id), kid = like ? 0 : childOf(fig), looks = like ? looksOfPerson(like, year) : looksOf(fig), seed = habit(fig.id, 21) * 60 + twin * 1.37 + 0.4;
  const f = like ? { ...traitsOf(seed, looks!.old, 0), jowl: 0, chin2: 0, cheek: 0, hook: 0, bulb: 0, chin: 0, browH: 0, squint: [0, 0] as const, browSlant: 0, browAsym: 0, stubble: 0, rough: 1, nick: 0, browArch: 1, browLen: 1, browTail: 1, browHead: 0, gaze: [0, 0] as const, full: like.stout * 0.6, ...like.face }
    : traitsOf(seed, kid > 0.15 ? 0 : looks?.old ?? 0.3 * habit(fig.id, 23), kid > 0.15 ? 0 : looks?.stout ?? 0);
  /* P-17: stubble shows the less the fairer the hair, and a fair or red man's skin freckles the more */
  const pale = like || !looks ? 0 : THREE.MathUtils.smoothstep(new THREE.Color(looks.hair).getHSL({ h: 0, s: 0, l: 0 }).l, 0.08, 0.3);
  const feel = like ? undefined : feelingOf(fig);
  /* (at prayer the eyes are lowered) */
  if (feel === 'prayer') f.gaze = [0, -0.32];
  /* (P-17, Z-8: a man of the shares: his stubble, his pocks (the clerks' «рябое», 12.6 % of the Russian privates: the skin's pits drawn
     deep), his face round or long where the clerk wrote so, lean from the campaign, and his nose) */
  const man = like ? null : soldierOf(fig as { id: string; dress: Dress });
  const drawn: Partial<Face> = man ? { stubble: man.stubble, ...(man.complexion === 'pockmarked' ? { rough: 1.6, pocks: true } : {}), ...(man.complexion === 'round_face' ? { build: 2 } : man.complexion === 'long_face' ? { build: 0 } : {}),
    lean: man.lean ? 0.55 + 0.45 * habit(fig.id, 58) : 0, noseKind: man.nose } : {};
  const g0 = { ...f, ...drawn };
  const own = like || !looks ? { ...g0, ...(feel ? { feel } : {}) } : { ...g0, stubble: (g0.stubble ?? 0) * (1 - 0.7 * pale), rough: Math.min(1.95, (g0.rough ?? 1) * (g0.pocks ? 1 : 1 + 0.45 * (looks.fair ?? 0))), ...(feel ? { feel } : {}) };
  return childish(WOMEN.has(fig.dress) ? feminine(own) : own, kid);
}
/** H-15: how much of a child a figure is, by its height: 0 from 1.58 m up, 1 at 1.1 m (about seven years). A child is no small grown-up: the head is
 *  larger for the body, the face short and round, the nose small, the eyes wide, no beard and no grey hair. */
export const TALLEST = 1.9, SMALLEST = 1.0;
export const childOf = (fig: Pick<Figure, 'height'>): number => 1 - THREE.MathUtils.smoothstep(fig.height ?? 1.68, 1.1, 1.58);
const childish = (f: Face, k: number): Face => k <= 0 ? f : ({ ...f, jaw: f.jaw * (1 - 0.3 * k), nose: f.nose * (1 - 0.5 * k), noseLen: (f.noseLen ?? 1) * (1 - 0.22 * k), brow: f.brow * (1 - 0.9 * k), long: f.long * (1 - 0.07 * k), eyeSize: (f.eyeSize ?? 1) * (1 + 0.13 * k),
  hook: (f.hook ?? 0) * (1 - k), bulb: (f.bulb ?? 0) * (1 - 0.6 * k), cheek: (f.cheek ?? 0) * (1 - k), chin: Math.min(f.chin ?? 0, 0.1), chin2: 0, jowl: 0, full: Math.max(f.full ?? 0, 0.55 * k), browThick: (f.browThick ?? 1) * (1 - 0.45 * k), browH: Math.min(1, (f.browH ?? 0) + 0.3 * k) });
/** a woman's face from the same traits: a narrower jaw, a smaller nose, fuller lips, a smooth brow, finer brows set higher */
const feminine = (f: Face): Face => ({ ...f, jaw: f.jaw * 0.9, nose: f.nose * 0.75, brow: f.brow * 0.4, wide: (f.wide ?? 1) * 0.97, noseLen: (f.noseLen ?? 1) * 0.93,
  noseW: (f.noseW ?? 1) * 0.9, hook: (f.hook ?? 0) * 0.5, bulb: (f.bulb ?? 0) * 0.4, lips: (f.lips ?? 1) * 1.05 + 0.08, browThick: (f.browThick ?? 1) * 0.55,
  browH: Math.min(1, (f.browH ?? 0) + 0.3), eyeSize: (f.eyeSize ?? 1) * 1.04, cheek: (f.cheek ?? 0) * 0.75, chin: Math.min(f.chin ?? 0, 0.15), jowl: (f.jowl ?? 0) * 0.5,
  /* P-8: a softer face: a little fuller in the cheek, the frown of a man's brows eased */
  full: Math.max(f.full ?? 0, 0.18), browSlant: (f.browSlant ?? 0) * 0.5 });
/** What tells a nameless figure from its neighbours at a glance: its hair (colour and way) and its face's traits, as numbers (P-3, tested). */
export function signatureOf(fig: Pick<Figure, 'id' | 'dress'>): number[] {
  const f = faceFor(fig), st = styleOf(fig, false), c = new THREE.Color(looksOf(fig)?.hair ?? hairTone(fig, DRESSES[fig.dress].hair));
  return [f.wide ?? 1, f.jaw, f.long, f.nose, f.noseLen ?? 1, f.hook ?? 0, f.noseW ?? 1, f.lips ?? 1, f.chin ?? 0, f.cheek ?? 0, f.browH ?? 0, f.browThick ?? 1, f.eyeGap ?? 1,
    c.r * 3, c.g * 3, c.b * 3, st.fringe ?? 0, st.curl ?? 0, st.volume ?? 0, st.part ?? 0];
}
/* ———— someone without a record: a cut, a beard and a moustache of their own, from the figure's name (P-3) ———— */
const h = (fig: Pick<Figure, 'id'>, k: number): number => habit(fig.id, 300 + k);
/** P-17: how much lower than the rest a dress's stand collar is (the infantry's in the kiver of 1812: Висковатов, ч. 10, с. 218; the
 *  centimetre is ours), for its own collar and for the detailed head laid into it (heads.ts) */
const collarLowOf = (d: { hat: string }): number => (d.hat === 'kiver' ? 0.01 : 0);
/** the way a nameless man wears his hair: a lock forward, curls, a full head, a parting, broad whiskers — or none of these */
function styleOf(fig: Pick<Figure, 'id'>, plainHead: boolean): HairStyle {
  if (plainHead) return {};
  return { fringe: h(fig, 1) < 0.35 ? 0.15 + 0.55 * h(fig, 2) : 0, curl: h(fig, 3) < 0.3 ? 0.3 + 0.6 * h(fig, 4) : 0.12 * h(fig, 4), volume: 0.45 * h(fig, 5) ** 1.5,
    temple: 0.6 * h(fig, 6) ** 2, part: h(fig, 7) < 0.4 ? (h(fig, 8) < 0.5 ? 0.8 : -0.8) : 0, burnW: 0.45 * h(fig, 9),
    /* (P-17: and down the nape to a man's own hairline, about the earlobes' foot or a little under it: ended at the ear's middle, the skull's
       lower back showed bare over the collar, a round roll of skin in profile) */
    nape: 0.22 + 0.25 * h(fig, 10) };
}
/** S-9: how a woman wears it: before, one way for all, parted in the middle with a knot at the nape. In the town dress of 1880–1920 there are
 *  five, by the name: the knot low, a coil, a plait round the head, after 1895 the hair brushed up into a knot on the crown; a girl's plait */
function putUp(fig: Pick<Figure, 'id' | 'dress'>, year: number | undefined, kid: number): HairStyle {
  if (fig.dress !== 'dress-1917') return { ears: 1, centre: 1, volume: 0.25 * h(fig, 5) };
  const k = h(fig, 25), full = 0.15 + 0.6 * h(fig, 5), knotK = 0.85 + 0.4 * h(fig, 26);
  if (kid > 0.3) return { ears: 1, centre: 1, volume: 0.2 * h(fig, 5), knot: 'plait' };
  if (k < 0.32 && (year ?? 1900) >= 1895) return { ears: 0.55, centre: 0, volume: 0.45 + 0.5 * full, curl: 0.25 * h(fig, 4), knot: 'high', knotK };
  return { ears: 1, centre: h(fig, 27) < 0.6 ? 1 : 0.2, volume: full, curl: h(fig, 3) < 0.35 ? 0.4 : 0, knot: k < 0.52 ? 'nape' : k < 0.8 ? 'coil' : 'coronet', knotK };
}
/** S-9: in a crowd (throng.ts) some of the men are bald to the crown and some wear the hair to the collar, as students and painters did */
const oneOfMany = (fig: Pick<Figure, 'id' | 'dress'>, looks: Looks | null): HairStyle => {
  if (!/throng-(frockcoat-19c|suit-1917)/.test(fig.id)) return {};
  const k = h(fig, 28), old = looks?.old ?? 0;
  return old > 0.45 && k < 0.55 ? { crown: 0.45 + 0.5 * k, fringe: 0 } : old < 0.5 && k < 0.45 ? { nape: 0.45 + 1.2 * k, volume: 0.35 + k } : { nape: 0.3 * h(fig, 29) };
};
const beardStyleOf = (fig: Pick<Figure, 'id'>): BeardStyle => ({ span: 0.82 + 0.18 * h(fig, 11), thick: 0.65 + 0.8 * h(fig, 12), point: h(fig, 13) < 0.25 ? 0.6 : 0, spread: 0.5 * h(fig, 14) });
/* (P-17: sparse or bushy, clipped or hanging over the corners, each man's own) */
/* (P-17: and how far its ends fall at the sides, each man's own, from nearly level to the old fall of 12 mm: all of them falling so far,
   six moustaches made six sad mouths) */
const tashOf = (fig: Pick<Figure, 'id'>): TashStyle => ({ droop: h(fig, 15) < 0.2 ? 0.3 + 0.6 * h(fig, 16) : 0, thick: 0.55 + 1.05 * h(fig, 17) ** 0.9, fall: 0.002 + 0.01 * h(fig, 19) ** 1.3 });
/** hair of someone whose dress gives one colour to all: black, dark and light brown, chestnut, fair, now and then red, about the dress's */
function hairTone(fig: Pick<Figure, 'id'>, base: number): number {
  const tones = [0x1c1612, 0x2e221a, 0x4a3626, 0x5e4430, 0x7a5a3a, 0x9a7a52, 0x6e3a22], k = h(fig, 21);
  return new THREE.Color(base).lerp(new THREE.Color(tones[Math.floor(k * tones.length)]!), 0.75).getHex();
}
const SKIN = 0xc99b7c, DARK = 0x24211f, LIGHT = 0xe6e0d2;
/** P-17: hair of a dress with years (looksOf), and how fair each is, for its freckles */
const TONES = [0x1c1510, 0x2e2118, 0x45301f, 0x5e4430, 0x7d5d3b, 0xa3834f, 0x8a4a28, 0x3a2a1e] as const, FAIR = [0, 0, 0, 0, 0.2, 0.8, 1, 0] as const;
/** P-17: one's own skin under the light of the place: fair and pink, as most are, ruddy, weathered by sun and wind, sallow (a soldier's
 *  of a campaign weathered the more often: people.ts) */
const SKINS = [0xc99b7c, 0xd4a68c, 0xcd9277, 0xbb8a66, 0xc4997a, 0xd2aa8e] as const;
const SILVER = 0xcfd0cc, STEEL = 0x8c8f94, WALNUT = 0x5a3a22, BRASS = 0xb89a4c, BLACK = 0x1c1a18;
export const DRESSES: Record<Dress, DressSpec> = {
  /* Urartu: short tunics, the conical crested helmet, round shield and spear of the bronze belts and the Karmir-Blur finds */
  'urartian-warrior': { palette: [0x8a4b2e, 0x6b5a40, 0xb08a4a], hem: 'knee', flare: 0.05, thigh: 'skin', shin: 'skin', sleeve: 'outer', forearm: 'skin', hat: 'helmet', hair: 0x2a2018, beard: true, extras: ['belt', 'shield', 'spear', 'boots'] },
  'urartian-court': { palette: [0x34466e, 0x8a6a3a, 0xc9a04a], hem: 'ankle', flare: 0.06, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'band', hair: 0x231a14, beard: true, extras: ['fringe', 'belt'] },
  'urartian-worker': { palette: [0xbfa77f, 0x8d7656, 0x6a4a30], hem: 'knee', flare: 0.04, thigh: 'skin', shin: 'skin', sleeve: 'skin', forearm: 'skin', hat: 'none', hair: 0x2a2018, beard: true, extras: ['belt'] },
  /* Rome: the toga over the tunic, the belted tunic of a working man, the stola under the palla */
  'roman-toga': { palette: [0xe9e3d3, 0xd9d0bd, 0x6a2c46], hem: 'ankle', flare: 0.08, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'skin', hat: 'none', hair: 0x2b211a, extras: ['toga'] },
  'roman-tunic': { palette: [0xa45c3c, 0x8a6a48, 0x5a4030], hem: 'knee', flare: 0.04, thigh: 'skin', shin: 'skin', sleeve: 'skin', forearm: 'skin', hat: 'none', hair: 0x2b211a, extras: ['belt'] },
  'roman-stola': { palette: [0x6f7d9a, 0xd8cdb8, 0x9a6a3a], hem: 'ankle', flare: 0.1, thigh: 'outer', shin: 'outer', sleeve: 'under', forearm: 'skin', hat: 'hood', hair: 0x2b211a, extras: [] },
  /* Russia, the 1750s: kaftan with its skirts, camisole, breeches, stockings, buckled shoes, a powdered wig; a student; a peasant */
  'kaftan-18c': { open: true, palette: [0x5a3b2e, 0x8a6d3b, 0xeae6dc], hem: 'knee', flare: 0.13, thigh: 'under', shin: 'accent', sleeve: 'outer', forearm: 'outer', hat: 'wig', hair: 0xe4e0d6, extras: ['cravat'] },
  'student-18c': { open: true, palette: [0x3d4b3a, 0x6b5a3a, 0xd8d2c4], hem: 'knee', flare: 0.11, thigh: 'under', shin: 'accent', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x4a3626, extras: ['cravat'] },
  'peasant-18c': { bast: true, palette: [0x6b5d4c, 0x8b7f6a, 0x9a3a2a], hem: 'calf', flare: 0.08, thigh: 'under', shin: 'light', sleeve: 'outer', forearm: 'outer', hat: 'cap', hair: 0x5a4030, beard: true, extras: ['sash'] },
  /* the 1860s: frock coat, the crinoline, a workman in his shirtsleeves and apron */
  'frockcoat-19c': { palette: [0x23252a, 0x3a3a3e, 0xe8e4da], hem: 'knee', flare: 0.07, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x3a2a20, beard: true, extras: ['collar'] },
  'gown-19c': { palette: [0x4a2f4a, 0x2a2228, 0xd9cfc0], hem: 'ankle', flare: 0.42, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'bonnet', hair: 0x3a2a20, extras: ['shawl', 'collar'] },
  'worker-19c': { palette: [0x3a3330, 0x4a4440, 0xd8d0c0], hem: 'none', flare: 0, thigh: 'under', shin: 'under', sleeve: 'light', forearm: 'light', hat: 'cap', hair: 0x3a2a20, beard: true, extras: ['apron'] },
  /* Petrograd, 1917: a soldier's greatcoat, a workman with his armband, a sailor, a clerk's suit, a woman in a long skirt */
  'greatcoat-1917': { palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], hem: 'calf', flare: 0.1, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'peakcap', hair: 0x3a2a20, extras: ['belt', 'boots'] },
  'worker-1917': { palette: [0x2e2b28, 0x3e3a36, 0xa82a22], hem: 'hip', flare: 0.04, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'cap', hair: 0x3a2a20, extras: ['armband', 'boots'] },
  'sailor-1917': { palette: [0x1c1f26, 0x1c1f26, 0xe8e4da], hem: 'hip', flare: 0.05, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'bescozyrka', hair: 0x3a2a20, extras: ['belt', 'collar'] },
  'suit-1917': { palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], hem: 'hip', flare: 0.03, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x3a2a20, extras: ['collar', 'cravat'] },
  'dress-1917': { palette: [0x2c2a30, 0xd8d0c0, 0x6a3a3a], hem: 'ankle', flare: 0.12, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'kerchief', hair: 0x3a2a20, extras: ['collar'] },
  /* H-41: the field dress of the Russian army, 1907–1918: a khaki tunic hooked at a stand collar, two breast pockets with flaps, shoulder boards (the accent's colour), a leather belt
     with a strap over the shoulder, trousers in tall boots; bareheaded in a room, the peaked cap by `wears.hat` */
  'tunic-1914': { palette: [0x726d52, 0x4e4f46, 0x8a8562], hem: 'hip', flare: 0.045, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x3a2a20, extras: ['standcollar', 'boards', 'belt', 'boots', 'moustache'] },
  /* the cherkeska: grey cloth to the calf, open at the throat over a dark beshmet with its stand collar, nine cartridge tubes in silver heads on either breast, a strap belt, the dagger */
  'cherkeska-1917': { palette: [0x86857a, 0x2c2a28, 0x2c2a28], hem: 'calf', flare: 0.09, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x3a2a20, extras: ['standcollar', 'gazyri', 'boots', 'moustache'] },
  /* Rus, the 980s: a prince's long kaftan and his cloak (корзно) pinned at the right shoulder, the fur-trimmed cap; a warrior of
     the druzhina with the conical helmet, round shield and spear (the finds of Gnezdovo and the Kyiv burials); a man's belted shirt
     over trousers and leg wraps; a woman's long shirt and head-cloth; a Byzantine priest in phelonion with the stole */
  'rus-prince': { palette: [0x7a1f22, 0x3a3d52, 0xc9a24a], hem: 'calf', flare: 0.08, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'furcap', hair: 0x6a4a2a, beard: true, extras: ['cloak', 'belt', 'boots'] },
  'rus-warrior': { palette: [0x5a5a5e, 0x6a5a40, 0xa0392c], hem: 'knee', flare: 0.06, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'helmet', hair: 0x5a4028, beard: true, extras: ['belt', 'shield', 'spear', 'boots'] },
  'rus-man': { bast: true, thongs: [0x877a63, 0x553a26], palette: [0xd8ccb0, 0x7a6a52, 0x9a3a2a], hem: 'knee', flare: 0.05, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x6a4a2a, beard: true, extras: ['belt'] },
  'rus-woman': { palette: [0xe2d8c0, 0x8a3a2a, 0xd8cfb8], hem: 'ankle', flare: 0.12, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'outer', hat: 'kerchief', hair: 0x6a4a2a, extras: ['belt'] },
  'byzantine-clergy': { palette: [0xd9c79a, 0xe8e2d2, 0xa8862e], hem: 'ankle', flare: 0.1, thigh: 'outer', shin: 'outer', sleeve: 'under', forearm: 'under', hat: 'skufia', hair: 0x2a2420, beard: true, extras: ['stole'] },
  /* Novgorod, 13th–14th c.: a merchant's long coat and cap; a merchant of the Hanse in his tabard */
  'novgorod-merchant': { palette: [0x3e4f6a, 0x7a6a52, 0xb08a3a], hem: 'calf', flare: 0.1, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'furcap', hair: 0x5a4028, beard: true, extras: ['belt', 'boots'] },
  'hanse-merchant': { palette: [0x5a2a2a, 0x3a3530, 0x2a2a2a], hem: 'calf', flare: 0.1, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'hood', hair: 0x6a5030, beard: true, extras: ['belt', 'boots'] },
  /* the 1820s: a tailcoat over a waistcoat, the top hat; an empire gown */
  'tailcoat-1820s': { palette: [0x2a2c34, 0x6a6458, 0xeae6dc], hem: 'knee', flare: 0.04, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x2a2018, extras: ['cravat', 'collar', 'boots', 'tails'] },
  'gown-1820s': { palette: [0xe0d8c8, 0xd0c4ae, 0x5a6a8a], hem: 'ankle', flare: 0.18, thigh: 'outer', shin: 'outer', sleeve: 'outer', forearm: 'skin', hat: 'none', hair: 0x3a2a20, extras: ['shawl'] },
  /* the 19th c. countryside: a peasant's shirt and belt, bast shoes' leg wraps; the 1880s: the long belted blouse of the country gentleman */
  'peasant-19c': { bast: true, palette: [0xd8ccb0, 0x5a5048, 0xa03a2a], hem: 'hip', flare: 0.04, thigh: 'under', shin: 'light', sleeve: 'outer', forearm: 'outer', hat: 'cap', hair: 0x6a4a2a, beard: true, extras: ['sash'] },
  'blouse-1880s': { palette: [0xd6d0c2, 0x4a4640, 0x3a3028], hem: 'knee', flare: 0.07, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0xb8b0a4, beard: true, extras: ['belt', 'boots'] },
  /* the navy, 1800–1820s: an officer's dark-green coat with epaulettes and the bicorne; a sailor's jacket and round hat */
  'navy-officer-19c': { palette: [0x1f2e2a, 0xe6e0d2, 0xc9a24a], hem: 'knee', flare: 0.06, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'bicorne', hair: 0x3a2a20, extras: ['epaulettes', 'collar', 'boots'] },
  'sailor-19c': { palette: [0x232a36, 0xd8d0c0, 0x8a2a22], hem: 'hip', flare: 0.04, thigh: 'under', shin: 'under', sleeve: 'outer', forearm: 'outer', hat: 'peakcap', hair: 0x3a2a20, extras: ['belt'] },
  /* the army of 1812 (Viskovatov, part 10): a general — the dark-green coat buttoned to the waist and cut away below it, the red
     standing collar and cuffs with gold, epaulettes with heavy bullion, the silver sash, white breeches, jackboots, the sword
     (plate 1307, generals of the grenadier regiments, 1807–1811); a grenadier — the grey greatcoat to the calf, red collar and
     straps, the white crossed belts, the black knapsack and pouch, the kiver with its brass grenade and black plume, the musket
     with its bayonet (plate 1314, 1809; the decree of 1 Nov 1807 on the red collars, p. 209) */
  'general-1812': { palette: [0x1b2c23, 0xe9e5db, 0xc9a24a], facing: 0xa3302a, tailSpan: 0.5, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'none', hair: 0x4a3a2e, extras: ['tails', 'buttons', 'standcollar', 'epaulettes', 'bullion', 'scarf', 'sword', 'jackboots'] },
  'grenadier-1812': { palette: [0x8e897c, 0xe6e0d2, 0xb89a4c], facing: 0xa3302a, hem: 'calf', flare: 0.07, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'kiver', hair: 0x4a3626, extras: ['buttons', 'standcollar', 'straps', 'crossbelts', 'knapsack', 'musket', 'boots', 'moustache'] },
  /* 2.32: the same man without the greatcoat (the 1812 cartridge's record ru-grenadier-1807: Viskovatov, part 10, pp. 196, 209): the dark-green double-breasted coat
     with brass buttons, red collar, cuffs and straps, red turnbacks; white trousers of the summer */
  'grenadier-coat-1812': { palette: [0x1f3a2a, 0xe6e0d2, 0xb89a4c], facing: 0xa3302a, strap: 0xa3302a, tailSpan: 0.24, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'kiver', hair: 0x4a3626, extras: ['tails', 'doublebreast', 'standcollar', 'straps', 'crossbelts', 'knapsack', 'musket', 'boots', 'moustache'] },
  /* 2.12: a warrior of the Moscow militia, 1812 (Viskovatov, part 18, «Временное внутреннее ополчение 1812 года»; the Statute of the
     Moscow military force of 15 July 1812; plates 2527–2528): the grey kaftan of peasant cloth to the knee, wide enough for a sheepskin
     under it, a sash, long trousers into Russian boots, the cloth cap with the brass cross «во знамение: „За Веру и Царя“», the sheepskin
     rolled on top of the bag on the back; a pike (the foot Cossacks of the militia had pikes; Viskovatov). The pike is left out when
     the warrior sits or works with his hands */
  'militia-1812': { palette: [0x7d786a, 0x6e695e, 0x8a3a2a], hem: 'knee', flare: 0.09, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'militiacap', hair: 0x5a4030, beard: true, extras: ['sash', 'boots', 'roll', 'spear'] },
  /* 2.13: the Guard horse artillery of 1812 (Viskovatov, part 16, «Гвардейская Конная Артиллерия»). Since 2 Feb 1811 the kiver of the
     Guard foot artillery with a white hair plume, black and orange at its root, dark-green trousers (chakchiry) with red stripes and
     the uhlans' boots, the uhlans' sabre; from January 1812 the low collar hooked in front with red piping round it and the cuffs,
     the new braid of the lower ranks (p. 19). The coat dark green and double-breasted (single-breasted only from June 1814, p. 20), its
     collar and cuffs black (1801: «съ воротникомъ и обшлагами изъ чернаго трипа или чернаго плиса», p. 5), red straps on both
     shoulders (1808–1809, p. 18). A gunner — plate 2189 «Канониръ Гвардейской Конной Артиллерiи, 1812–1814»: the white pouch belt
     over the left shoulder, the white waist belt and the sabre. An officer — plate 2190 «Оберъ-офицеръ …, 1812–1824»: the gold
     epaulettes and embroidery, the silver sash, the sabre */
  'guard-horse-gunner-1812': { palette: [0x1e3126, 0x1b2b22, 0xc19a45], facing: 0x18181a, strap: 0xa3302a, tailSpan: 0.32, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'kiver1812', hair: 0x4a3626, extras: ['tails', 'doublebreast', 'standcollar', 'straps', 'loops', 'pouchbelt', 'sabre', 'lampas', 'boots', 'moustache'] },
  'guard-horse-officer-1812': { palette: [0x1e3126, 0x1b2b22, 0xc9a24a], facing: 0x18181a, tailSpan: 0.32, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'kiver1812', hair: 0x4a3a2e, extras: ['tails', 'doublebreast', 'standcollar', 'loops', 'epaulettes', 'scarf', 'sabre', 'lampas', 'boots'] },
  /* the Grande Armée of 1812 (the 1812 cartridge's uniform records): a foot grenadier of the Old Guard — the blue coat with white
     lapels, red epaulettes, the bearskin, white breeches and gaiters to the knee, crossed white belts, the musket of 1777 (Musée de
     l'Armée; J.-F. Brun); the green coat of a colonel of the Guard's mounted chasseurs with gold epaulettes and the plain hat without
     braid, worn across (Musée de l'Armée, Inv. 4893 DEP and 2809 PO); a general's «national» blue coat cut away over the thighs,
     the white waistcoat, the scarlet collar and cuffs with gold oak leaves (Musée de l'Armée, Inv. Ca 14 — the coat of 1800) */
  'fr-guard-grenadier': { palette: [0x232f5c, 0xe9e6de, 0xb3262a], facing: 0x232f5c, tailSpan: 0.55, hem: 'knee', flare: 0.04, thigh: 'under', shin: 'light', sleeve: 'outer', forearm: 'outer', hat: 'bearskin', hair: 0x3a2a1e, extras: ['tails', 'lapels', 'standcollar', 'epaulettes', 'fringe-epaulettes', 'crossbelts', 'knapsack', 'musket', 'moustache'] },
  'fr-guard-chasseur': { palette: [0x1f3a2a, 0xe9e5db, 0xc9a24a], facing: 0x1f3a2a, tailSpan: 0.5, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'bicorne', hair: 0x2e241c, extras: ['tails', 'buttons', 'standcollar', 'epaulettes', 'bullion', 'jackboots'] },
  'fr-general': { palette: [0x26386e, 0xe9e5db, 0xc9a24a], facing: 0xb02a20, tailSpan: 0.5, hem: 'knee', flare: 0.03, thigh: 'under', shin: 'dark', sleeve: 'outer', forearm: 'outer', hat: 'bicorne', hair: 0x4a3a2e, extras: ['tails', 'buttons', 'standcollar', 'embroidery', 'sword', 'jackboots'] },
};

/** the dresses cut for a woman: narrower shoulders, the bodice, a drawn waist */
export const WOMEN: ReadonlySet<Dress> = new Set<Dress>(['roman-stola', 'gown-19c', 'dress-1917', 'rus-woman', 'gown-1820s']);

/* ———— 2.19: what is worn over a dress in the cold ———— */
const COAT_COLOR: Record<NonNullable<Wears['coat']>, number> = { overcoat: 0x2b2a2c, poddyovka: 0x23252c, tulup: 0x8c6b48, shuba: 0x2c2422, salop: 0x3a3036 };
const HATS: Record<NonNullable<Wears['hat']>, Hat> = { bare: 'none', cap: 'cap', peakcap: 'peakcap', lamb: 'lamb', furcap: 'furcap', bowler: 'bowler', tophat: 'tophat', shawl: 'bigshawl', kerchief: 'kerchief', forage: 'forage', bicorne: 'bicorne', wide: 'wide' };
/** H-22: a gentleman of the first half of the century, by his coat or the sabre at his side, goes shaven */
export const goesShaven = (f: Pick<Figure, 'dress' | 'wears'>, year: number): boolean => year > 1700 && year < 1850 && (f.dress === 'frockcoat-19c' || !!f.wears?.sabre);
/** the hat a figure has on, the one put on over its dress included */
export const hatWorn = (f: Pick<Figure, 'dress' | 'wears'>): Hat => (f.wears?.hat ? HATS[f.wears.hat] : DRESSES[f.dress].hat);
/** what a soldier off duty has laid by */
const KIT: ReadonlySet<string> = new Set(['musket', 'spear', 'knapsack', 'crossbelts', 'pouchbelt', 'roll', 'boards']);
/** A dress with a coat over it: the coat's skirt, sleeves and colour take the place of the dress's own; the trousers and the boots stay. */
export function overDress(d: DressSpec, w: Wears | undefined, woman: boolean): DressSpec {
  if (!w) return d;
  if (w.kit === 'off') d = { ...d, extras: d.extras.filter((e) => !KIT.has(e)) };
  if (w.sabre && !d.extras.includes('sabre')) d = { ...d, extras: [...d.extras, 'sabre'] };
  const hat = w.hat ? HATS[w.hat] : d.hat;
  if (!w.coat) return { ...d, hat };
  /* H-42: what shows of a uniform — its epaulettes, lapels, lace, buttons and sash — is under the coat too */
  const drop = new Set(['collar', 'cravat', 'apron', 'tails', 'belt', 'shawl', 'epaulettes', 'bullion', 'fringe-epaulettes', 'embroidery', 'lapels', 'loops', 'scarf', 'straps', 'armband', 'sash', 'buttons', 'doublebreast', 'fringe']);
  return { ...d, hat, open: false, hem: woman ? 'calf' : w.coat === 'poddyovka' || w.coat === 'overcoat' ? 'calf' : 'calf', flare: { overcoat: 0.07, poddyovka: 0.12, tulup: 0.13, shuba: 0.11, salop: 0.2 }[w.coat],
    sleeve: 'outer', forearm: 'outer', facing: undefined, extras: [...d.extras.filter((e) => !drop.has(e)), ...(w.sash !== undefined ? (['sash'] as const) : [])] };
}

/* ———— the figure's geometry, in its own axes: feet at y = 0, facing −z ———— */

interface Tools {
  add: (g: THREE.BufferGeometry, color: number, bone: number, on?: On) => void;
  ball: (r: number, at: THREE.Vector3, sx?: number, sy?: number, sz?: number, seg?: number) => THREE.BufferGeometry;
  limb: (r0: number, r1: number, from: THREE.Vector3, to: THREE.Vector3, seg?: number) => THREE.BufferGeometry;
  V: (x: number, y: number, z: number) => THREE.Vector3;
  s: number; outer: number; under: number; accent: number;
  hip: number; knee: number; waist: number; shoulder: number; neck: number; headY: number; hipX: number;
}

/** what a figure carries (2.8). In the pose `carry` both hands meet at the chest, 0.41 m in front and 0.56 m apart (the pose's
 *  angles in the shader: the shoulder .65 forward and .28 out, the elbow 1.15): the thing sits there on the body's own bone, so it
 *  breathes and leans with the figure and stays between the hands. The yoke with its buckets lies on the shoulders whatever the pose. */
function carried(fig: Figure, k: Tools): void {
  const what: Holds | undefined = fig.holds ?? (fig.pose === 'carry' ? 'bundle' : undefined);
  if (!what) return;
  const { add, ball, limb, V, s, shoulder } = k;
  if (what === 'buckets') {
    /* the yoke (коромысло) across the shoulders, a bucket on a rope at each end */
    const yoke = new THREE.TorusGeometry(0.9 * s, 0.017 * s, 6, 24, 1.62).rotateZ(Math.PI / 2 - 0.81).scale(1, 0.32, 1).translate(0, (shoulder - 0.25) * s, 0.06 * s);
    add(yoke, 0x7a5a36, ROOT, 'chest');
    for (const side of [-1, 1]) {
      const x = side * 0.66;
      // L-86. One continuous section through the bottom, wall, lip and inside. The water sits 25 mm below the lip.
      const section = [[0, 0.535], [0.11, 0.535], [0.13, 0.785], [0.118, 0.785], [0.102, 0.551], [0, 0.551]];
      add(new THREE.LatheGeometry(section.map(([r, y]) => new THREE.Vector2(r! * s, y! * s)), 16)
        .translate(x * s, 0, 0.06 * s), 0x8a6a42, ROOT, 'chest');
      add(new THREE.CylinderGeometry(0.117 * s, 0.116 * s, 0.01 * s, 16)
        .translate(x * s, 0.755 * s, 0.06 * s), 0x47696f, ROOT, 'chest');
      for (const y of [0.57, 0.755]) {
        const r = 0.11 + (y - 0.535) * 0.08;
        add(new THREE.CylinderGeometry((r + 0.003) * s, (r + 0.002) * s, 0.014 * s, 16, 1, true)
          .translate(x * s, y * s, 0.06 * s), 0x493e32, ROOT, 'chest');
      }
      // Both ends of the bail meet the rim. The rope stops at its crown.
      add(new THREE.TorusGeometry(0.125 * s, 0.006 * s, 5, 14, Math.PI)
        .translate(x * s, 0.782 * s, 0.06 * s), 0x413a31, ROOT, 'chest');
      const knot = V(x, 0.907, 0.06);
      add(ball(0.011, knot, 1.1, 1.2, 1, 6), 0x786447, ROOT, 'chest');
      add(limb(0.005, 0.005, V(side * 0.652, shoulder - 0.052, 0.06), knot, 4), 0x8a7a5a, ROOT, 'chest');
    }
    return;
  }
  const c = V(0, 1.2, -0.39);
  const box = (w: number, h: number, d: number, at: THREE.Vector3, color: number, turn = 0) =>
    add(new THREE.BoxGeometry(w * s, h * s, d * s).rotateY(turn).translate(at.x, at.y, at.z), color, ROOT, 'chest');
  switch (what) {
    case 'sack': add(ball(0.2, c.clone().add(V(0, 0.04, 0)), 1.35, 1.1, 0.9, 12), 0xcbb88e, ROOT, 'chest');
      add(ball(0.06, c.clone().add(V(0.2, 0.22, 0.02)), 1, 0.7, 1, 8), 0xb8a47a, ROOT, 'chest'); break;
    case 'infant': {
      /* H-29: a swaddled child of a few months held to the breast, the head in the crook of the left elbow (acts.ts lays both arms about it): the
         linen wound tight, two bands crosswise, a cap, a face with closed eyes; it was two balls held out at arms' length */
      const head = V(-0.185, 1.235, -0.165), feet = V(0.215, 1.1, -0.235), axis = head.clone().sub(feet), len = axis.length() / s, turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize());
      const lay = (g: THREE.BufferGeometry, color: number): void => add(g.scale(s, s, s).applyQuaternion(turn).translate(feet.x, feet.y, feet.z), color, ROOT, 'chest');
      const ring = (rows: number[][], seg = 18): THREE.BufferGeometry => new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r!, y! * len)), seg);
      lay(ring([[0.001, -0.02], [0.036, -0.01], [0.05, 0.05], [0.058, 0.2], [0.069, 0.45], [0.078, 0.66], [0.074, 0.8], [0.055, 0.88], [0.04, 0.9]]), 0xe6decb);
      for (const [y, tilt] of [[0.16, 0.3], [0.33, -0.32], [0.5, 0.3], [0.66, -0.28]] as const) lay(new THREE.TorusGeometry(0.0555 + 0.027 * y, 0.0065, 5, 22).rotateX(Math.PI / 2 + tilt).translate(0, y * len, 0), 0xb9a988);
      /* the head: the cap of linen about it, open at the face; the face looks up and a little outward */
      const y = 1.0 * len;
      lay(new THREE.SphereGeometry(0.0575, 18, 14).translate(0, y, 0), 0xf0c4a6);
      lay(new THREE.SphereGeometry(0.0635, 18, 14, 0, Math.PI * 2, 0, 1.25).rotateX(0.62).translate(0, y + 0.002, 0.004), 0xf0eadc);
      lay(new THREE.SphereGeometry(0.0085, 8, 6).translate(0, y - 0.006, -0.0585), 0xecb999);
      for (const e of [-1, 1]) { lay(new THREE.SphereGeometry(0.019, 8, 6).translate(e * 0.026, y - 0.017, -0.041), 0xf2bfa2); lay(new THREE.SphereGeometry(0.0075, 8, 4).scale(1, 0.28, 0.6).translate(e * 0.02, y + 0.006, -0.053), 0x7a4a38); }
      lay(new THREE.SphereGeometry(0.0085, 8, 4).scale(1, 0.35, 0.6).translate(0, y - 0.025, -0.051), 0xb8665a);
      break;
    }
    case 'bricks': for (let i = 0; i < 4; i++) box(0.36, 0.075, 0.2, c.clone().add(V(0, -0.06 + i * 0.078, 0)), [0xb07c52, 0xa87450, 0xb88660, 0xa06c48][i]!, (i % 2 ? 0.05 : -0.04)); break;
    case 'jar': add(new THREE.LatheGeometry([[0.001, 0], [0.09, 0.02], [0.15, 0.14], [0.14, 0.25], [0.07, 0.33], [0.06, 0.38], [0.075, 0.4], [0.001, 0.4]].map(([r, y]) => new THREE.Vector2(r! * s, y! * s)), 14).translate(c.x, c.y - 0.2 * s, c.z), 0xa8643e, ROOT, 'chest'); break;
    case 'books': {
      /* 2.17: a stack of five books, the largest under, each turned a little; the pages' edges pale between the boards */
      const sizes = [[0.34, 0.06, 0.25], [0.3, 0.05, 0.22], [0.28, 0.045, 0.21], [0.25, 0.05, 0.18], [0.22, 0.04, 0.16]] as const;
      const covers = [0x5a2a22, 0x2e3a2c, 0x6a4a2e, 0x2a3048, 0x7a3a2a];
      let y = -0.08;
      sizes.forEach(([w, h, d], i) => {
        const turn = (i % 2 ? 1 : -1) * 0.06 * (i + 1);
        box(w, h, d, c.clone().add(V(0, y + h / 2, 0)), covers[i]!, turn);
        box(w - 0.02, h - 0.012, d - 0.012, c.clone().add(V(0.012, y + h / 2, 0)), 0xe8dfc8, turn);
        y += h;
      });
      break;
    }
    case 'ballot-box': {
      const at = (g: THREE.BufferGeometry, y: number): THREE.BufferGeometry => g.scale(s, s, s).translate(c.x, c.y + y * s, c.z);
      add(at(softBox(0.34, 0.2, 0.24), 0), 0x4a2616, ROOT, 'chest'); add(at(softBox(0.37, 0.024, 0.27), 0.108), 0x5a3020, ROOT, 'chest'); add(at(softBox(0.36, 0.02, 0.26), -0.1), 0x3a1e12, ROOT, 'chest');
      add(at(new THREE.BoxGeometry(0.15, 0.003, 0.014), 0.1205), 0x0c0806, ROOT, 'chest'); add(at(softBox(0.05, 0.036, 0.008).translate(0, 0, -0.122), 0.052), BRASS, ROOT, 'chest'); break;
    }
    case 'basket': add(new THREE.CylinderGeometry(0.2 * s, 0.15 * s, 0.2 * s, 16, 1, true).translate(c.x, c.y, c.z), 0xb08a52, ROOT, 'chest');
      add(new THREE.CylinderGeometry(0.15 * s, 0.15 * s, 0.01 * s, 16).translate(c.x, c.y - 0.1 * s, c.z), 0x9a7442, ROOT, 'chest');
      add(new THREE.TorusGeometry(0.17 * s, 0.01 * s, 5, 16, Math.PI).translate(c.x, c.y + 0.1 * s, c.z), 0x8a6a3a, ROOT, 'chest'); break;
    case 'firewood': for (let i = 0; i < 5; i++) add(limb(0.045, 0.04, c.clone().add(V(-0.3, -0.05 + (i % 3) * 0.07, -0.05 + Math.floor(i / 3) * 0.08)), c.clone().add(V(0.3, -0.03 + (i % 3) * 0.07, -0.04 + Math.floor(i / 3) * 0.08)), 7), [0x7a5a3a, 0x8a6a44, 0x6a4e32][i % 3]!, ROOT, 'chest'); break;
    default: {
      /* a bundle: a kerchief drawn together by its corners over the things in it, the knot and four ends */
      const cloth = [0xd8ccb0, 0xb8a47c, 0x9a4a3a, 0x5a6a7c][Math.floor(h(fig, 46) * 4)]!, r = (q: number): number => 1 + 0.06 * Math.sin(q * 5 + 1) + 0.035 * Math.sin(q * 9);
      const g = new THREE.LatheGeometry([[0.001, -0.125], [0.1, -0.115], [0.152, -0.06], [0.165, 0.0], [0.14, 0.06], [0.085, 0.105], [0.04, 0.132], [0.026, 0.146], [0.03, 0.156], [0.001, 0.164]].map(([x, y]) => new THREE.Vector2(x!, y!)), 28), at = g.getAttribute('position');
      for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i), k = r(Math.atan2(z, x)); at.setXYZ(i, x * k * 1.12, at.getY(i), z * k * 0.92); }
      g.computeVertexNormals(); add(g.scale(s, s, s).translate(c.x, c.y - 0.02 * s, c.z), cloth, ROOT, 'chest');
      for (let i = 0; i < 4; i++) { const a = 0.5 + i * 1.57; add(limb(0.017, 0.004, c.clone().add(V(0, 0.135, 0)), c.clone().add(V(0.085 * Math.cos(a), 0.145 + 0.03 * (i % 2), 0.075 * Math.sin(a))), 6), cloth, ROOT, 'chest'); }
    }
  }
}

/** the pieces of the dresses of 1812 (each only where the dress names it) */
function dress1812(d: DressSpec, fig: Figure, k: Tools): void {
  const { add, ball, limb, V, s, outer, under, accent, waist, shoulder, neck } = k;
  const facing = d.facing ?? outer, has = (e: DressSpec['extras'][number]) => d.extras.includes(e);
  const front = (y: number, off = 0.004) => -(frontAt(y) + off), put = (g: THREE.BufferGeometry) => g.scale(s, s, s);
  if (has('buttons')) {
    /* the general's coat buttons to the waist; the greatcoat a little lower, under the belts */
    const [y0, y1, n] = has('tails') ? [waist + 0.02, shoulder - 0.06, 9] : [waist - 0.04, shoulder - 0.07, 6];
    for (let i = 0; i < n; i++) { const y = y0 + ((y1 - y0) * i) / (n - 1); add(ball(0.0085, V(0, y, front(y, 0.002)), 1, 1, 0.6, 6), accent, ROOT); }
  }
  if (has('standcollar')) {
    /* the standing collar, closed in front; a general's with its gold */
    /* (P-17: the infantry's in the kiver of 1812 a centimetre lower: from 1 January 1812 «прежніе, высокіе и косые, воротники перемѣнены на
       низкіе, застегнутые, напереди, крючками и петельками», Висковатов, ч. 10, с. 218 (V); how much lower is not given, the centimetre is
       ours; its foot where it was) */
    const low = collarLowOf(d);
    add(new THREE.CylinderGeometry(0.066 * s, 0.071 * s, (0.078 - low) * s, 16, 1, true).scale(1, 1, 0.92).translate(0, (neck - 0.035 - low / 2) * s, 0.004 * s), has('gazyri') ? accent : facing, ROOT);
    add(new THREE.CylinderGeometry(0.0655 * s, 0.0655 * s, 0.004 * s, 16, 1, true).scale(1, 1, 0.92).translate(0, (neck + 0.003 - low) * s, 0.004 * s), 0x111111, ROOT);
    if (has('bullion')) add(new THREE.TorusGeometry(0.068 * s, 0.006 * s, 5, 18).rotateX(Math.PI / 2).scale(1, 1, 0.92).translate(0, (neck - 0.02) * s, 0.004 * s), accent, ROOT);
  }
  if (has('straps')) for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.11 * s, 0.012 * s, 0.05 * s).rotateZ(-side * 0.38).translate(side * 0.128 * s, (shoulder + 0.034) * s, 0), d.strap ?? facing, ROOT);
  if (has('gazyri')) {
    /* the tubes in their row of loops, a little higher at the arm; the narrow belt with its silver, the dagger hung across the belly */
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
      const x = side * (0.052 + 0.0105 * i), y = 1.272 + 0.0022 * i, z = -(frontAt(y) + 0.0075) * Math.sqrt(1 - Math.min(0.9, (x / 0.205) ** 2));
      add(new THREE.CylinderGeometry(0.0046 * s, 0.0046 * s, 0.062 * s, 7).translate(x * s, y * s, z * s), 0x3a342c, ROOT);
      add(new THREE.CylinderGeometry(0.0054 * s, 0.0054 * s, 0.014 * s, 7).translate(x * s, (y + 0.034) * s, z * s), SILVER, ROOT);
    }
    for (const side of [-1, 1]) { const x = side * 0.094, y = 1.272, z = -(frontAt(y) + 0.003) * Math.sqrt(1 - Math.min(0.9, (x / 0.205) ** 2)); add(softBox(0.104, 0.05, 0.006).rotateY(-side * 0.27).scale(s, s, s).translate(x * s, y * s, z * s), outer, ROOT); }
    add(put(band(waist, 0.021, 0.0125, 3)), 0x1c1a18, ROOT);
    for (const x of [-0.07, -0.035, 0, 0.035, 0.07]) add(put(softBox(0.013, 0.023, 0.006).translate(x, waist, front(waist, 0.015) * Math.sqrt(1 - (x / 0.21) ** 2))), SILVER, ROOT);
    const hang = V(0.02, waist - 0.02, front(waist, 0.026)), tip = V(-0.085, waist - 0.3, front(waist, 0.055)), grip = V(0.055, waist + 0.08, front(waist, 0.026));
    add(limb(0.017, 0.011, hang, tip, 8), 0x1c1a18, ROOT); add(limb(0.018, 0.018, hang, hang.clone().lerp(tip, 0.12), 8), SILVER, ROOT);
    add(limb(0.011, 0.013, grip, hang, 8), 0x2a221c, ROOT); add(ball(0.016, grip, 1, 1.1, 0.7, 8), SILVER, ROOT); add(ball(0.013, tip, 1, 1, 1, 8), SILVER, ROOT);
  }
  if (has('boards')) for (const side of [-1, 1]) {
    /* shoulder boards: flat, stiff, from the neck to the seam of the sleeve, a stripe down the middle and a button by the collar */
    const lay = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateZ(-side * 0.38).translate(side * 0.132 * s, (shoulder + 0.036 + (side > 0 && fig.wears?.ribbon !== undefined ? 0.02 : 0)) * s, 0.002 * s);
    add(lay(new THREE.BoxGeometry(0.112 * s, 0.007 * s, 0.052 * s)), accent, ROOT);
    add(lay(new THREE.BoxGeometry(0.108 * s, 0.0085 * s, 0.006 * s)), 0x5e2c28, ROOT);
    add(lay(new THREE.SphereGeometry(0.0065 * s, 6, 4).scale(1, 0.6, 1).translate(-side * 0.046 * s, 0.006 * s, 0)), BRASS, ROOT);
  }
  if (has('doublebreast')) {
    /* the coat buttoned in two rows from the waist to the breast, the rows a little wider apart at the top */
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
      const y = waist + 0.04 + i * 0.057, x = side * (0.047 + 0.006 * i);
      add(ball(0.0085, V(x, y, front(y, -0.006)), 1, 1, 0.6, 6), accent, ROOT);
    }
  }
  if (has('loops') && has('standcollar')) for (const side of [-1, 1]) {
    /* two loops of braid on each side of the collar's front (gold embroidery on an officer's) */
    for (const dy of [-0.024, -0.05]) add(new THREE.BoxGeometry(0.03 * s, 0.008 * s, 0.006 * s).rotateY(side * 0.62).translate(side * 0.038 * s, (neck + dy) * s, -0.05 * s), accent, ROOT);
  }
  if (has('lapels')) {
    /* white lapels on the breast of the coat, from the collar to the waist, their edge buttoned */
    const g = new THREE.CylinderGeometry(0.17 * s, 0.14 * s, (shoulder - 0.06 - (waist + 0.04)) * s, 12, 1, true, Math.PI - 0.42, 0.84)
      .scale(1, 1, 0.645).translate(0, ((shoulder - 0.06 + waist + 0.04) / 2) * s, 0);
    add(g, under, ROOT);
    for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
      const y = waist + 0.07 + i * 0.055;
      add(ball(0.007, V(side * 0.055, y, front(y, 0.004)), 1, 1, 0.6, 6), 0xc9a24a, ROOT);
    }
  }
  if (has('embroidery')) {
    /* gold oak leaves on the scarlet collar and cuffs */
    add(new THREE.TorusGeometry(0.068 * s, 0.007 * s, 5, 18).rotateX(Math.PI / 2).scale(1, 1, 0.92).translate(0, (neck - 0.02) * s, 0.004 * s), accent, ROOT);
    add(new THREE.TorusGeometry(0.068 * s, 0.005 * s, 5, 18).rotateX(Math.PI / 2).scale(1, 1, 0.92).translate(0, (neck - 0.055) * s, 0.004 * s), accent, ROOT);
    for (let i = 0; i < 5; i++) { const y = waist + 0.05 + i * 0.07; add(new THREE.BoxGeometry(0.05 * s, 0.012 * s, 0.006 * s).translate(-0.055 * s, y * s, front(y, 0.003) * s), accent, ROOT); }
  }
  if (has('fringe-epaulettes')) for (const side of [-1, 1]) {
    /* a soldier's epaulettes of red wool: the strap and a fringe over the shoulder */
    add(shoulderStrap(side, 0.078, 0.168, 0.045).scale(s, s, s), accent, ROOT);
    add(new THREE.CylinderGeometry(0.062 * s, 0.068 * s, 0.055 * s, 16, 1, true).translate(side * 0.2 * s, (shoulder - 0.008) * s, 0), accent, ROOT);
  }
  if (has('bullion')) for (const side of [-1, 1]) {
    /* the epaulette: the strap from the collar, the crescent and the heavy gold fringe over the shoulder */
    add(shoulderStrap(side, 0.078, 0.168, 0.045).scale(s, s, s), accent, ROOT);
    add(of(STUFF.braid, new THREE.CylinderGeometry(0.062 * s, 0.067 * s, 0.06 * s, 18, 1, true).rotateZ(-side * 0.2).translate(side * 0.194 * s, (shoulder - 0.014) * s, 0)), accent, ROOT);
    add(new THREE.TorusGeometry(0.06 * s, 0.009 * s, 5, 18).rotateX(Math.PI / 2).rotateZ(-side * 0.2).translate(side * 0.2 * s, (shoulder + 0.015) * s, 0), accent, ROOT);
  }
  if (has('scarf')) {
    /* the silver sash with its two tassels at the left hip */
    add(put(band(waist + 0.01, 0.062, 0.014, 3, false, 1)), SILVER, ROOT);
    for (const dz of [-0.025, 0.02]) {
      add(limb(0.006, 0.006, V(-0.13, waist - 0.005, dz), V(-0.14, waist - 0.16, dz - 0.01), 5), SILVER, ROOT);
      add(ball(0.018, V(-0.141, waist - 0.18, dz - 0.01), 1, 1.6, 1, 8), SILVER, ROOT);
    }
  }
  if (has('sword') && fig.pose !== 'sit' && fig.pose !== 'write') {
    /* the sword on the left hip, hanging back; laid aside by one who sits */
    add(limb(0.013, 0.01, V(-0.165, waist - 0.07, 0.01), V(-0.205, 0.33, 0.2), 6), BLACK, ROOT, 'pelvis');
    add(limb(0.014, 0.014, V(-0.168, waist - 0.11, 0.02), V(-0.17, waist - 0.07, 0.01), 6), accent, ROOT, 'pelvis');
    add(limb(0.008, 0.006, V(-0.163, waist - 0.07, 0.01), V(-0.155, waist + 0.04, -0.035), 5), accent, ROOT, 'pelvis');
  }
  if (has('crossbelts')) {
    /* two white belts crossed on the chest and the back: the pouch belt over the left shoulder, the side-arm belt over the right */
    for (const side of [-1, 1]) add(of(STUFF.plain, put(strapOn(side, 0.052))), 0xe9e6de, ROOT);
    add(new THREE.CylinderGeometry(0.02 * s, 0.02 * s, 0.006 * s, 12).rotateX(Math.PI / 2).translate(0, 1.15 * s, front(1.15, 0.018) * s), BRASS, ROOT);
  }
  if (has('knapsack')) {
    /* the black calfskin knapsack high on the back, its straps; the cartridge pouch at the right hip; the side-arm at the left */
    const zb = 0.105 + 0.058, seed = fig.at[0] * 3 + fig.at[1];
    add(put(softBox(0.31, 0.33, 0.11, 0.012, seed).translate(0, 1.2, zb)), 0x2b211b, ROOT, 'chest');
    /* its flap with the two straps that close it */
    add(put(softBox(0.318, 0.15, 0.124, 0.012, seed + 2).translate(0, 1.305, zb + 0.002)), 0x32271f, ROOT, 'chest');
    for (const x of [-0.085, 0.085]) add(put(softBox(0.022, 0.24, 0.128).translate(x, 1.265, zb + 0.003)), 0xe0dccf, ROOT, 'chest');
    add(put(softBox(0.2, 0.135, 0.062).rotateY(0.5).translate(0.17, waist - 0.05, 0.09)), BLACK, ROOT, 'pelvis');
    add(ball(0.016, V(0.17, waist - 0.035, 0.055), 1, 1, 0.4, 8), BRASS, ROOT, 'pelvis');
    add(limb(0.014, 0.012, V(-0.19, waist - 0.04, 0.05), V(-0.21, 0.5, 0.15), 6), 0x2a1f18, ROOT, 'pelvis');
    add(limb(0.012, 0.012, V(-0.188, waist - 0.04, 0.05), V(-0.185, waist + 0.02, 0.035), 5), BRASS, ROOT, 'pelvis');
  }
  if (has('pouchbelt')) {
    /* the white pouch belt over the left shoulder to the black pouch behind the right hip, its brass plate */
    add(of(STUFF.plain, put(strapOn(-1, 0.05))), 0xe9e6de, ROOT);
    add(put(softBox(0.17, 0.12, 0.055).rotateY(-0.5).translate(0.16, waist - 0.035, 0.1)), BLACK, ROOT, 'pelvis');
    add(ball(0.018, V(0.192, waist - 0.03, 0.135), 1, 1, 0.4, 8), BRASS, ROOT, 'pelvis');
  }
  if (has('sabre')) {
    /* the white waist belt with its brass clasp; the curved sabre in its steel scabbard at the left hip, hanging back (laid aside by
       one who sits) */
    add(put(band(waist + 0.005, 0.038, 0.012, fig.at[0] + fig.at[1])), 0xe9e6de, ROOT);
    add(ball(0.016, V(0, waist + 0.005, front(waist, 0.012)), 1.3, 0.8, 0.5, 8), BRASS, ROOT, 'pelvis');
    if (fig.pose !== 'sit' && fig.pose !== 'write') {
      /* over a long coat it hangs clear of the skirt (H-22) */
      const o = fig.wears?.sabre ? 0.06 : 0;
      add(limb(0.012, 0.011, V(-0.168 - o, waist - 0.07, 0.02), V(-0.19 - 1.5 * o, 0.62, 0.1 + o), 6), STEEL, ROOT, 'pelvis');
      add(limb(0.011, 0.008, V(-0.19 - 1.5 * o, 0.62, 0.1 + o), V(-0.2 - 1.6 * o, 0.3, 0.24 + 1.3 * o), 6), STEEL, ROOT, 'pelvis');
      add(limb(0.008, 0.006, V(-0.163 - o, waist - 0.07, 0.01), V(-0.15 - o, waist + 0.05, -0.045), 5), BRASS, ROOT, 'pelvis');
      add(limb(0.006, 0.006, V(-0.152 - o, waist + 0.03, -0.04), V(-0.168 - o, waist - 0.075, -0.005), 4), BRASS, ROOT, 'pelvis');
    }
  }
  if (has('roll')) {
    /* a canvas bag high on the back, the sheepskin rolled across its top: «полушубки овчинные носить скатанные сверху ранца» */
    const zb = 0.105 + 0.035, seed = fig.at[0] * 3 + fig.at[1];
    add(put(softBox(0.22, 0.2, 0.075, 0.014, seed).translate(0, 1.18, zb)), 0x5e5648, ROOT, 'chest');
    add(new THREE.CylinderGeometry(0.048 * s, 0.048 * s, 0.34 * s, 12).rotateZ(Math.PI / 2).translate(0, 1.31 * s, (zb + 0.005) * s), 0x7a5c40, ROOT, 'chest');
    for (const side of [-1, 1]) add(new THREE.CylinderGeometry(0.041 * s, 0.041 * s, 0.01 * s, 12).rotateZ(Math.PI / 2).translate(side * 0.175 * s, 1.31 * s, (zb + 0.005) * s), 0xb8ab90, ROOT, 'chest');
  }
  if (has('musket') || hasRifle(fig)) {
    const bolt = hasRifle(fig) && !has('musket');
    /* a rifle of the end of the century (its sling and its bolt), or the infantry musket of 1808 with its bayonet: at the order beside the right foot, or on the left shoulder on the march */
    const walk = fig.pose === 'walk' || !!fig.path?.length;
    const [b, m] = SHAFT[walk ? 'shouldered' : 'order'].map(([x, y, z]) => V(x, y, z)) as [THREE.Vector3, THREE.Vector3], on: On = walk ? 'chest' : 'ground';
    const dir = m.clone().sub(b).normalize(), along = (t: number) => b.clone().addScaledVector(dir, t * s);
    const at = (t: number) => { const p = along(t); return V(p.x / s, p.y / s, p.z / s); };
    add(new THREE.BoxGeometry(0.04 * s, 0.24 * s, 0.1 * s).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(along(0.12).x, along(0.12).y, along(0.12).z), WALNUT, ROOT, on);
    add(limb(0.018, 0.014, at(0.22), at(1.32), 8), WALNUT, ROOT, on);
    add(limb(0.0095, 0.009, at(0.45), at(1.46), 8), STEEL, ROOT, on);
    for (const t of [0.78, 1.04, 1.28]) add(limb(0.02, 0.02, at(t), at(t + 0.018), 8), bolt ? STEEL : BRASS, ROOT, on);
    if (bolt) { add(limb(0.007, 0.007, at(0.36).add(V(0.01, 0, 0)), at(0.35).add(V(0.055, 0, 0.01)), 6), STEEL, ROOT, on); add(limb(0.004, 0.004, at(0.2).add(V(0, 0, 0.05)), at(1.0).add(V(0, 0, 0.028)), 5), 0x5a3a22, ROOT, on); }
    add(limb(0.006, 0.0015, at(1.44).add(V(0, 0, -0.018)), at(1.88).add(V(0, 0, -0.022)), 5), STEEL, ROOT, on);
  }
}

/* ———— the ways to sit ———— */

const sitOf = (pose: number): Sit => SITS.find((q) => q.pose === pose)!;
/** neighbours on a bench never sit alike: an officer's ways, a woman's, a working man's, in turn */
const officer = (f: Figure): boolean => f.dress === 'general-1812' || f.dress === 'fr-general' || f.dress === 'guard-horse-officer-1812';
const WAYS = { officer: [5, 14, 13, 12], woman: [12, 5], man: [15, 5, 12, 13] } as const;
function sitsOf(list: Figure[]): (Sit | null)[] {
  const seen = new Map<string, number>();
  return list.map((f) => {
    if (f.pose !== 'sit' && !f.part?.beats.some((b) => b.low === 'sit')) return null;
    const n = seen.get(f.space) ?? 0; seen.set(f.space, n + 1);
    const ways = officer(f) ? WAYS.officer : WOMEN.has(f.dress) ? WAYS.woman : WAYS.man;
    return sitOf(ways[n % ways.length]!);
  });
}
/** say what a piece is made of */
const of = (stuff: Stuff, g: THREE.BufferGeometry, fold?: Fold): THREE.BufferGeometry => { g.userData.stuff = stuff; g.userData.fold = fold; return g; };
const foldOf = (bone: number): Fold => bone === HEAD ? FOLD.hat : bone === ROOT ? FOLD.body : bone === SKIRT ? FOLD.skirt : bone <= FORE_R ? FOLD.sleeve : FOLD.leg;
/** what a piece hangs on, where it is not the cloth of its limb: the chest, the pelvis, a forearm, a hand, the ground */
type On = 'chest' | 'pelvis' | 'fore' | 'hand' | 'ground' | 'mantle';
/* `face` (P-13): 1 for a piece of our own face of one who also has a detailed head (it gives way to that head when the head is drawn),
   2 for a piece of the detailed head itself; 0 for everything else */
interface Piece { g: THREE.BufferGeometry; color: number; bone: number; on?: On; stuff: Stuff; fold: Fold; face?: number }
const ease = THREE.MathUtils.smoothstep;
const own01 = (x: number): number => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** How a point of the figure at rest (m, 1.7 m tall) follows the bones (skeleton.ts): the code of its bones, the share of the second, and
 *  the part of the arm's twist it lets off. Cloth bends softly at every joint; a buckle, a sword, a knapsack keep their form. */
export function skinOf(bone: number, x: number, y: number, on?: On): [number, number, number] {
  const L = x < 0, arm = L ? 3 : 6, leg = L ? 9 : 12;
  /* a shawl lies on the arms and is lifted by them */
  if (on === 'mantle') { const w = 0.66 * ease(Math.abs(x), 0.09, 0.235) * (1 - ease(1.06 - y, 0, 0.5)); return y > 0.98 || w > 0 ? [skinCode(1, arm), w, 1] : [skinCode(1, 0), 0, 0]; }
  if (on) return [skinCode(on === 'chest' ? 1 : on === 'pelvis' ? 0 : on === 'fore' ? arm + 1 : on === 'hand' ? arm + 2 : GROUND, 0), 0, 0];
  if (bone === HEAD) return y > 1.5 ? [skinCode(2, 0), 0, 0] : [skinCode(1, 2), ease(y, 1.405, 1.5), 0];
  if (bone === ROOT || bone === SKIRT) {
    /* the shoulders of a coat rise with the arm */
    const w = bone === ROOT ? 0.38 * ease(Math.abs(x), 0.1, 0.2) * ease(y, 1.26, 1.36) : 0, kind = bone === SKIRT ? KIND.skirt : 0;
    return w > 0 ? [skinCode(1, arm, kind), w, 0] : y >= 1.27 ? [skinCode(1, 0, kind), 0, 0] : [skinCode(0, 1, kind), bone === SKIRT && y < 0.92 ? 0 : ease(y, 0.92, 1.27), 0];
  }
  if (bone <= FORE_R) {
    if (y >= 1.3) {
      const down = THREE.MathUtils.clamp((1.4 - y) / 0.1, 0, 1), out = THREE.MathUtils.clamp((Math.abs(x) - 0.105) / 0.1, 0, 1);
      return [skinCode(1, arm), ease(1 - (1 - down) * (1 - 0.72 * out), 0, 1), 0];
    }
    const half = 0.062;
    if (y > JOINT.elbow + half) return [skinCode(arm, 0), 0, ease(y, JOINT.elbow + half, 1.3)];
    if (y > JOINT.elbow - half) return [skinCode(arm, arm + 1), ease(JOINT.elbow - y, -half, half), 0];
    return [skinCode(arm + 1, 0), 0, ease(JOINT.elbow - half - y, 0, 0.13)];
  }
  if (bone >= FOOT_L) return [skinCode(leg + 2, 0), 0, 0];
  if (y > 0.93) return [skinCode(0, 0), 0, 0];
  if (y > 0.79) return [skinCode(0, leg), ease(0.93 - y, 0, 0.14), 0];
  if (y > 0.565) return [skinCode(leg, 0), 0, 0];
  if (y > 0.405) return [skinCode(leg, leg + 1), ease(0.565 - y, 0, 0.16), 0];
  if (y > 0.15) return [skinCode(leg + 1, 0), 0, 0];
  return [skinCode(leg + 1, leg + 2), 0.8 * ease(0.15 - y, 0, 0.075), 0];
}
/** the bone a point of a limb belongs to, by its height: above the elbow or below, above the knee or below */
const boneOfPoint = (bone: number, y: number): number => bone === ARM_L || bone === FORE_L ? (y < JOINT.elbow ? FORE_L : ARM_L) : bone === ARM_R || bone === FORE_R ? (y < JOINT.elbow ? FORE_R : ARM_R)
  : bone === THIGH_L || bone === SHIN_L ? (y < LEG.knee ? SHIN_L : THIGH_L) : bone === THIGH_R || bone === SHIN_R ? (y < LEG.knee ? SHIN_R : THIGH_R) : bone;

/** a stout man: all that lies on the trunk — the cloth, its buttons, the sash — goes out over the waist, most in front */
function stouten(g: THREE.BufferGeometry, k: number, s: number, chest = 0, belly = 0): void {
  const at = g.getAttribute('position') as THREE.BufferAttribute, nm = g.getAttribute('normal') as THREE.BufferAttribute, n = new THREE.Vector3(), step = THREE.MathUtils.smoothstep;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i) / s, y = at.getY(i) / s, z = at.getZ(i) / s, near = 1 - step(Math.abs(x), 0.17, 0.25);
    if (!near) continue;
    const u = (y - 1.055) / 0.135, front = 1 - step(z, -0.075, 0.03), swell = (0.074 * k + 0.045 * belly) * Math.exp(-u * u) * near * front,
      wide = 1 + (0.2 * k + 0.08 * belly) * Math.exp(-(((y - 1.03) / 0.17) ** 2)) * near;
    /* a broad chest (P-9): the front over the breastbone stands out, and the trunk fills a little to the sides, not out to the shoulders */
    const v = (y - 1.27) / 0.085, deep = 0.026 * chest * Math.exp(-v * v) * front * (1 - step(Math.abs(x), 0.1, 0.19)), side = 1 + 0.045 * chest * Math.exp(-v * v) * (1 - step(Math.abs(x), 0.14, 0.21));
    n.fromBufferAttribute(nm, i); n.y -= swell * (2 * u / 0.135) * n.z + deep * (2 * v / 0.085) * n.z; n.normalize();
    at.setXYZ(i, x * wide * side * s, y * s, (z - swell - deep) * s); nm.setXYZ(i, n.x, n.y, n.z);
  }
}

/** P-10: the stripes of black and orange silk along a silver officer's scarf, across its width (v from edge to edge) */
const scarfStripes = (v: number): number | [number, number, number] => {
  const d = Math.min(v, 1 - v);
  return d > 0.14 && d < 0.24 ? [0.2, 0.2, 0.2] : d > 0.26 && d < 0.36 ? [1.08, 0.6, 0.16] : 1;
};
/** P-10: a flat star of `n` rays, `r` across to its points and `inner` of that between them, a little thick, facing +z */
function starOf(r: number, n: number, inner: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i <= 2 * n; i++) { const a = (i / (2 * n)) * Math.PI * 2 + Math.PI / 2, k = i % 2 ? r * inner : r; if (i) shape.lineTo(k * Math.cos(a), k * Math.sin(a)); else shape.moveTo(k * Math.cos(a), k * Math.sin(a)); }
  const g = new THREE.ExtrudeGeometry(shape, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.001, bevelSegments: 1, curveSegments: 1 });
  g.deleteAttribute('uv');
  return g.translate(0, 0, -0.0015);
}

/** P-9: a stout man's thighs are fuller too, from above the knee up into the hips; about the thigh's own middle, so the knee stays */
function fuller(g: THREE.BufferGeometry, k: number, s: number): void {
  const at = g.getAttribute('position') as THREE.BufferAttribute, step = THREE.MathUtils.smoothstep;
  let cx = 0, cz = 0, n = 0;
  for (let i = 0; i < at.count; i++) { const y = at.getY(i) / s; if (y > 0.6 && y < 0.85) { cx += at.getX(i); cz += at.getZ(i); n++; } }
  if (!n) return;
  cx /= n; cz /= n;
  for (let i = 0; i < at.count; i++) {
    const f = 1 + k * step(at.getY(i) / s, 0.56, 0.8);
    at.setX(i, cx + (at.getX(i) - cx) * f); at.setZ(i, cz + (at.getZ(i) - cz) * f);
  }
}

/** What a figure is under: a musket at the order beside its foot, or on the shoulder on the march; a pike standing, or borne. The militia
 *  lay their pikes down to sit, to talk or to work. */
const hasRifle = (f: Figure): boolean => f.does?.[0]?.holds === 'rifle' && f.pose !== 'sit';
function armsOf(f: Figure): Arms | null {
  if (f.wears?.kit === 'off') return null;
  const has = DRESSES[f.dress].extras, goes = f.pose === 'walk' || !!f.path?.length;
  if (has.includes('musket') || hasRifle(f)) return goes ? 'shouldered' : 'order';
  if (!has.includes('spear') || f.dress === 'militia-1812' && (f.pose !== 'stand' && f.pose !== 'walk' || !!f.holds)) return null;
  return goes ? 'borne' : 'pike';
}
/** One figure at rest, its colours, bones and stuffs in attributes; `over` changes its dress a little (a winter hat: throng.ts). */
export function buildFigure(fig: Figure, index: number, twin: number, sits: Sit | null, year?: number, over?: Partial<DressSpec>): THREE.BufferGeometry {
  /* H-16: before the 18th century a grown woman of Rus covers her head and shoulders with a long linen cloth (убрус), not with a printed kerchief */
  if (fig.dress === 'rus-woman' && year !== undefined && year < 1700 && !fig.wears?.hat && childOf(fig) < 0.1) fig = { ...fig, wears: { ...fig.wears, hat: 'shawl', hatColor: [0xd9d0ba, 0xcfc4a6, 0xe0d8c6, 0xc6b896][Math.floor(h(fig, 44) * 4)]! } };
  /* a historical person wears the dress of the scene as the record says (a frock coat without epaulettes); others the dress's own */
  const like = likenessOf(fig.id), plain = like?.wear?.plain, own = over ? { ...DRESSES[fig.dress], ...over } : DRESSES[fig.dress];
  /* H-22: a gentleman of the first half of the century goes shaven, with whiskers at the most */
  const base = own.beard && year !== undefined && goesShaven(fig, year) ? { ...own, beard: false } : own;
  const d0: DressSpec = like ? { ...base, beard: !!like.beard, extras: base.extras.filter((e) => !(plain && (e === 'bullion' || e === 'epaulettes')) && !(like.wear?.sashOver && e === 'scarf') && e !== 'moustache') } : base;
  /* P-10: a frock coat closed to the knee has no tails and no epaulettes; a coat worn open shows the waistcoat, not its own buttons */
  const d: DressSpec = like?.wear?.surtout ? { ...d0, flare: 0.06, extras: d0.extras.filter((e) => e !== 'tails' && e !== 'bullion' && e !== 'epaulettes') }
    : like?.wear?.open ? { ...d0, extras: d0.extras.filter((e) => e !== 'buttons') } : d0;
  return figureIn(fig, index, twin, sits, year, like, !like && childOf(fig) > 0.1 ? { ...d, beard: false, extras: d.extras.filter((e) => e !== 'moustache') } : d);
}
function figureIn(fig: Figure, index: number, twin: number, sits: Sit | null, year: number | undefined, like: Likeness | undefined, own: DressSpec): THREE.BufferGeometry {
  const wears = fig.wears, d = overDress(own, wears, WOMEN.has(fig.dress)), coated = wears?.coat, pad = coated ? { overcoat: 0.011, poddyovka: 0.008, tulup: 0.021, shuba: 0.02, salop: 0.015 }[coated] : 0;
  const H = THREE.MathUtils.clamp(fig.height ?? 1.68, SMALLEST, TALLEST), s = H / 1.7, bigger = like ? (like.build?.head ?? 1) - 1 : 0.24 * childOf(fig);
  /* P-9: a short neck — the head sits lower in the collar, the neck below it shorter; the shoulders stay where they are */
  const drop = like?.build?.neck ?? 0;
  /* H-15: a child's head grows about the top of the neck */
  const grown = (y: number): number => 1 + bigger * THREE.MathUtils.smoothstep(y, 1.43, 1.51), NECK_TOP = 1.47;
  const [inner, under, trim] = fig.palette ?? d.palette, outer = coated ? wears.color ?? COAT_COLOR[coated] : inner, accent = coated && wears.sash !== undefined ? wears.sash : trim;
  const tone = (k: string) => k === 'outer' ? outer : k === 'under' ? under : k === 'accent' ? accent : k === 'skin' ? SKIN : k === 'light' ? LIGHT : DARK;
  /* a little variety between people of one dress: the skin, the hair, a lean */
  const looks = like ? looksOfPerson(like, year) : looksOf(fig), man = habit(fig.id, 21) * 60 + twin * 1.37;
  const vary = (c: number, k: number) => new THREE.Color(c).multiplyScalar(0.98 + 0.24 * (((Math.sin(man * 12.9898 + k) * 43758.5453) % 1 + 1) % 1)).getHex();
  const campaign = fig.dress.endsWith('1812') || fig.dress.startsWith('fr-'), toneK = habit(fig.id, 25), soldier = like ? null : soldierOf(fig);
  /* (P-17, Z-8: a man of the shares swarthy as the clerk wrote him, or of the fair tones; all of them weathered by the march, «лица и руки
     наши были черны от пыли и пота», Radozhitsky, p. 125) */
  const skin = like?.skin ?? vary(soldier ? (soldier.complexion === 'swarthy' ? [0xc39572, 0xbd9070][Math.floor(toneK * 2)]! : [SKINS[0], 0xc89a7c, SKINS[3], SKINS[4], SKINS[5]][Math.floor(toneK * 5)]!)
    : SKINS[campaign && toneK > 0.55 && toneK < 0.8 ? 3 : Math.floor(toneK * SKINS.length)]!, 3);
  const pieces: Piece[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x * s, y * s, z * s);
  /* what the pieces being added are made of, where their colour does not tell it (cloth.ts) */
  let now: Stuff | null = null;
  const made = (stuff: Stuff | null, make: () => void): void => { now = stuff; make(); now = null; };
  /* P-13: which face the pieces being added belong to (Piece.face), and where they go: the figure, or its detailed head built apart */
  let faceMark = 0, into0: Piece[] = pieces;
  const add = (g: THREE.BufferGeometry, color: number, bone: number, on?: On): void => {
    const where = bone === HEAD ? 'head' : bone >= SHIN_L && bone !== THIGH_R && bone !== SKIRT || bone === ROOT ? 'low' : 'body';
    into0.push({ g, color, bone, on, stuff: now ?? (g.userData.stuff as Stuff | undefined) ?? stuffOf(color, where, skin), fold: (g.userData.fold as Fold | undefined) ?? foldOf(bone), face: faceMark });
  };
  const woman = WOMEN.has(fig.dress);
  /* key heights for a 1.7 m figure, scaled */
  const { hip, knee, hipX } = LEG, waist = 1.0, shoulder = 1.395, neck = 1.47, headY = 1.585;
  const shoulderX = woman ? 0.168 : 0.185;
  const limb = (r0: number, r1: number, from: THREE.Vector3, to: THREE.Vector3, seg = 10) => {
    const len = from.distanceTo(to), g = new THREE.CylinderGeometry(r1 * s, r0 * s, len, seg, 1);
    g.translate(0, len / 2, 0);
    const dir = new THREE.Vector3().subVectors(to, from).normalize();
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    g.translate(from.x, from.y, from.z);
    return g;
  };
  const ball = (r: number, at: THREE.Vector3, sx = 1, sy = 1, sz = 1, seg = 12) =>
    new THREE.SphereGeometry(r * s, seg, Math.max(6, seg * 0.6)).scale(sx, sy, sz).translate(at.x, at.y, at.z);

  const has = (e: DressSpec['extras'][number]): boolean => d.extras.includes(e), seed = man + 0.4;
  /* the face: a person's from the portraits over a neutral one; anyone else's own traits from the seed (P-3) */
  const face = faceFor(fig, twin, year);
  /* L-62: what the skin of the face is drawn by near at hand (cloth.ts): where the eyes are, the years, the shaven jaw of a man, bluer the darker his hair */
  const years = Math.max(0.12, looks?.old ?? 0, face.old ?? 0), eyesAt = NECK_TOP + (headY + 0.003 * face.long * (woman ? 0.95 : 1) - NECK_TOP) * (1 + bigger) - drop;
  const pale = new THREE.Color(looks?.hair ?? d.hair).getHSL({ h: 0, s: 0, l: 0 }).l, bearded = like ? !!like.beard : !!d.beard;
  const ofFace = detailNow() < 1 ? FOLD.hat : faceCode(eyesAt, childOf(fig) ? 0 : years, woman || childOf(fig) ? 0 : bearded && pale < 0.3 ? 1 : face.stubble ? Math.min(0.94, 0.62 + 0.36 * face.stubble) * (1 - 0.6 * pale) : 0.85 * (0.45 + 0.55 * habit(fig.id, 52)) * (1 - 0.75 * pale));
  const put = (g: THREE.BufferGeometry, off = 0): THREE.BufferGeometry => { if (off) g.userData.off = off; return g.scale(s, s, s); };
  /* legs: thigh from the hip joint to the knee, shin from the knee to the ankle, the shoe */
  const boots = has('boots') || has('jackboots') || wears?.feet === 'boots', close = d.shin === 'skin' || d.shin === 'light' || d.shin === 'accent';
  for (const side of [-1, 1]) {
    const L = side < 0, th = L ? THIGH_L : THIGH_R, sh = L ? SHIN_L : SHIN_R, foot = L ? FOOT_L : FOOT_R, lower = seed + 2 * side;
    const bareUp = d.thigh === 'skin', legC = d.shin === 'skin' ? skin : tone(d.shin), upC = bareUp ? skin : tone(d.thigh);
    if (d.bast && !wears?.feet) {
      /* onuchi and lapti: the trousers go into the leg wraps, the cords of the bast shoes hold them */
      add(put(legOf(side, 'trousers', 0.935, 0.33, { k: 1.03, seed: lower })), upC, th);
      wraps(side, lower).forEach((g, i) => add(put(g), d.thongs ? d.thongs[i ? 1 : 0] : i ? 0x8a6f45 : 0xcfc4a8, sh));
      add(of(d.thongs ? STUFF.leather : STUFF.plain, put(shoe(side * LEG.ankleX, side))), d.thongs?.[1] ?? 0xa98a55, foot);
      continue;
    }
    if (wears?.feet === 'bare') {
      /* barefoot: the trousers end in rags at mid-shin, the leg and the foot bare */
      add(put(legOf(side, 'trousers', 0.935, 0.2 + 0.05 * h(fig, 44 + side), { k: 1.03, seed: lower })), upC, th);
      add(of(STUFF.skin, put(legOf(side, 'bare', 0.36, 0.055, { seed: lower }))), skin, sh);
      for (const g of bareFoot(side * LEG.ankleX, side)) add(of(STUFF.skin, put(g)), skin, foot);
      continue;
    }
    if (wears?.feet === 'valenki') {
      /* felt boots to under the knee, without a heel, the trousers in them */
      const felt = [0x6f6a62, 0x4a4642, 0x8a8478][Math.floor(h(fig, 43) * 3)]!;
      add(put(legOf(side, 'trousers', 0.935, 0.36, { k: 1.03, seed: lower })), upC, th);
      add(of(STUFF.wool, put(legOf(side, 'boots', 0.42, 0.07, { k: 1.24, seed: lower, crease: 1 }))), felt, sh);
      const g = shoe(side * LEG.ankleX, side), at = g.getAttribute('position') as THREE.BufferAttribute, nm = g.getAttribute('normal') as THREE.BufferAttribute;
      for (let q = 0; q < at.count; q++) at.setXYZ(q, at.getX(q) + nm.getX(q) * 0.011, Math.max(0, at.getY(q) + nm.getY(q) * 0.011), at.getZ(q) + nm.getZ(q) * 0.008);
      add(of(STUFF.wool, put(g)), felt, foot);
      continue;
    }
    /* one piece of cloth from the hip to the shoe where trousers are worn; breeches end below the knee over the stocking or in the boot */
    if (!boots && !close && legC === upC) add(put(legOf(side, 'trousers', 0.935, 0.07, { k: d.hem === 'none' ? 1.05 : 1, seed: lower })), upC, th);
    else {
      add(put(legOf(side, bareUp ? 'bare' : 'trousers', 0.935, bareUp && d.shin === 'skin' ? 0.07 : 0.425, { k: d.hem === 'none' ? 1.05 : 1, seed: lower })), upC, th);
      if (!(bareUp && d.shin === 'skin')) add(put(legOf(side, boots ? 'boots' : close ? 'stockings' : 'trousers', bareUp ? 0.49 : 0.52, 0.07, { k: !boots && !close ? 0.97 : 1, seed: lower })), boots ? DARK : legC, sh);
    }
    add(put(shoe(side * LEG.ankleX, side)), d.shin === 'skin' && !boots ? 0x6a4a30 : DARK, foot);
    /* the top of a boot stands off the leg */
    if (has('boots') || (boots && !has('jackboots'))) add(put(limbOf([side * hipX * 0.9, 0.4, 0.009], [side * hipX * 0.88, 0.33, 0.012], [[0, 0.0685, 0.0745, 0.002], [1, 0.0605, 0.0675, 0.004]], { rings: 3 })), DARK, sh);
    if (has('jackboots')) add(put(bootTop(side * hipX * 0.93, 0.004, knee, !!sits)), DARK, sh);
    /* the red stripe down the outer seam of the trousers, to the top of the boot */
    if (has('lampas')) add(put(limbOf([side * (hipX + 0.071), hip - 0.04, 0.004], [side * (hipX * 0.92 + 0.05), knee - 0.02, 0.005], [[0, 0.011, 0.012, 0], [1, 0.0095, 0.011, 0]], { rings: 10, seg: 6 })), 0xa3302a, th);
    /* breeches are buttoned below the knee, over the stocking */
    else if (close && d.shin !== 'skin' && !boots) add(put(limbOf([side * hipX * 0.92, knee + 0.012, 0.005], [side * hipX * 0.91, knee - 0.062, 0.007], [[0, 0.0585, 0.062, 0], [0.7, 0.058, 0.063, 0.003], [1, 0.0565, 0.062, 0.004]], { rings: 6 })), tone(d.thigh), sh);
  }
  /* the body: pelvis, waist, chest, shoulders; the neck */
  const coat = d.hem === 'none' ? under : outer;
  if (has('tails')) {
    /* a coat cut away at the waist: the breeches show below it in front */
    add(put(trunk(0.8, waist + 0.005, seed)), under, ROOT);
    add(put(trunk(waist - 0.012, 1.465, seed)), coat, ROOT);
    add(put(band(waist, 0.02, 0.006, seed)), coat, ROOT);
  } else add(put(trunk(0.8, 1.465, seed, woman, pad)), coat, ROOT);
  /* P-11: a detailed head brings its own neck down into the collar; ours gives way to it where it is drawn (P-13) */
  /* P-14: a man with no record of his own, grown, has one too, mixed from his own face (two faces are never the same); P-15: a woman too
     (MakeHuman's female head), and a beard or a moustache is laid on the detailed head (heads.ts onJaw); a child keeps our own head */
  /* (a person of record by their age in the scene's year: the tsarevich at thirteen keeps our own, a child's head) */
  const adult = like ? year === undefined || !like.born || year - like.born >= 16 : childOf(fig) < 0.1, woman0 = WOMEN.has(fig.dress);
  const canFine = detailNow() >= 1 && (like ? hasDetailedHead(fig.id, true) : adult && hasDetailedHead(fig.id, true));
  /* P-11: a detailed head brings its own neck down to our neck's foot (P-15: its skirt, heads.ts); ours gives way to it where it is drawn */
  faceMark = canFine ? 1 : 0;
  add(of(STUFF.skin, put(limbOf([0, 1.545, 0.018], [0, 1.4, 0.004], (woman ? [[0, 0.036, 0.04, 0], [0.3, 0.041, 0.045, 0], [0.55, 0.04, 0.044, 0], [0.8, 0.045, 0.046, 0], [1, 0.06, 0.052, 0]] : [[0, 0.042, 0.046, 0], [0.3, 0.05, 0.053, 0], [0.55, 0.047, 0.05, 0], [0.8, 0.053, 0.052, 0], [1, 0.068, 0.058, 0]]), { rings: 8 }))), new THREE.Color(skin).multiplyScalar(0.9).getHex(), HEAD);
  faceMark = 0;
  if (has('apron')) add(put(panel(0.3, 1.2, 0.46, (y) => (y > 0.93 ? frontAt(y) + 0.012 : frontAt(0.93) + 0.012 + 0.05 * (0.93 - y)), seed, 0.25)), LIGHT, SKIRT);
  if (has('apron')) add(put(band(waist, 0.018, 0.0145, seed)), LIGHT, ROOT);
  /* the skirt of the coat or the dress: an open cone from the waist to its hem */
  const hemY = { hip: 0.78, knee: 0.5, calf: 0.34, ankle: 0.07, none: 0 }[d.hem], draped = has('toga'), deep = draped ? 0.68 : d.flare > 0.3 ? 0.9 : 0.78;
  const rTop = (woman ? 0.137 : 0.148) + pad * 0.9, rBot = draped ? 0.185 : 0.15 + d.flare + (d.hem === 'ankle' ? 0.06 : 0.03);
  /* a woman's own skirt shows below her winter coat */
  if (coated && woman && own.hem === 'ankle') add(put(skirt(0.62, 0.07, 0.17 + own.flare * 0.5, 0.21 + own.flare, 0.86, 1, seed + 2, 13)), inner, SKIRT);
  if (d.hem !== 'none') {
    /* a tailcoat's skirt is cut away in front: only its sides and tails hang (the breeches show between them) */
    const span = has('tails') ? d.tailSpan ?? 0.7 : d.open ? 0.86 : 1;
    if (d.open) add(put(skirt(waist + 0.003, 0.68, rTop - 0.006, rTop + 0.034, deep, 1, seed + 1, 5)), under, SKIRT);
    add(put(skirt(waist + 0.004, hemY, rTop, rBot, deep, span, seed, d.hem === 'ankle' || d.flare > 0.09 ? 13 : 8)), outer, SKIRT);
    if (has('fringe')) add(new THREE.CylinderGeometry(rBot * 1.03 * s, rBot * 1.05 * s, 0.05 * s, 28, 1, true).scale(1, 1, deep).translate(0, hemY * s + 0.02 * s, 0.005 * s), accent, SKIRT);
  }
  if (has('belt')) add(put(band(waist, 0.04, 0.011, seed, woman)), fig.dress === 'tunic-1914' ? 0x4a2e1c : DARK, ROOT);
  if (fig.dress === 'tunic-1914') { if (wears?.kit !== 'off' && wears?.ribbon === undefined) add(of(STUFF.leather, put(strapOn(1, 0.024))), 0x4a2e1c, ROOT); add(put(softBox(0.042, 0.044, 0.01).translate(0, waist, -(frontAt(waist) + 0.014))), BRASS, ROOT); }
  if (has('sash')) {
    /* the kushak wound about the waist, its two ends at the left side */
    add(put(band(waist, 0.085, 0.016 + pad, seed, woman, 1)), accent, ROOT);
    const face = (y: number): number => -(rTop + (rBot - rTop) * (THREE.MathUtils.clamp((waist - y) / (waist - (hemY || 0.5)), 0, 1)) ** 0.85) * 0.86 - 0.016;
    for (const k of [0, 1]) add(put(strip(-0.085 + 0.032 * k, waist - 0.02, waist - 0.27 + 0.06 * k, 0.044, d.hem === 'none' ? () => frontAt(0.93) - 0.12 : face, -0.012 + 0.03 * k, seed + k), 0.012), accent, SKIRT);
  }
  /* how it is cut: the collar, the lapels, the edge that laps over, the buttons, the cuffs (tailor.ts) */
  for (const c of cutOf(fig.dress, { over: coated, pad, fur: wears?.fur, coat, under, accent, woman, skirt: d.hem === 'none' || has('tails') ? null : { waist: waist + 0.004, hem: hemY, rTop, rBot, deep, open: d.open }, wrist: [shoulderX + JOINT.wristOut, JOINT.wrist, JOINT.wristZ], seed })) {
    if (c.metal) c.g.userData.stuff = STUFF.metal;
    if (c.fur) c.g.userData.stuff = STUFF.fur;
    c.g.userData.off = c.off;
    add(put(c.g), c.color, c.on === 'trunk' ? ROOT : c.on === 'skirt' ? SKIRT : c.on === 'left' ? FORE_L : FORE_R);
  }
  if (has('toga')) add(of(STUFF.wool, put(toga(seed)), FOLD.toga), outer, SKIRT);
  if (has('cloak')) {
    /* the korzno: over the left arm and the back, pinned at the right shoulder, the right side open */
    add(of(STUFF.wool, put(mantle((a) => 0.36 + 0.05 * Math.cos(a), -0.35, -0.35 - Math.PI * 1.62, 0.09, seed, -1.75)), FOLD.cloak), accent, ROOT, 'mantle');
    add(ball(0.02, V(0.075, 1.405, -0.078), 1, 1, 0.5, 10), 0xc9a24a, ROOT);
  }
  if (has('stole')) add(put(panel(0.085, 1.42, 0.24, (y) => (y > 1 ? frontAt(y) : (rTop + (rBot - rTop) * ((1 - y) / (1 - hemY)) ** 0.85) * (0.6 + (deep - 0.6) * ((1 - y) / (1 - hemY)) ** 0.6)) + 0.02, seed)), accent, SKIRT);
  if (has('epaulettes')) for (const side of [-1, 1]) add(put(new THREE.SphereGeometry(0.045, 10, 6).scale(1.28, 0.35, 1.2).rotateZ(-side * 0.2).translate(side * 0.192, shoulder + 0.02, 0)), accent, ROOT);
  if (has('shawl')) add(of(STUFF.wool, put(mantle((a) => 1.1 - 0.17 * Math.max(0, Math.sin(a)) - 0.05 * Math.max(0, -Math.sin(a)), -Math.PI / 2 + 0.1, Math.PI * 1.5 - 0.1, 0.05, seed)), FOLD.cloak), accent, ROOT, 'mantle');
  /* the garment's own neck, where no collar covers it */
  if (!has('collar') && !has('cravat') && d.hat !== 'hood' && !fig.dress.includes('1812') && !fig.dress.startsWith('fr-') && !fig.dress.startsWith('roman')) add(put(neckband(1.436, fig.dress.startsWith('greatcoat') || fig.dress.startsWith('kaftan') ? 0.04 : 0.018, woman ? 0.052 : 0.0575, 0.004)), coat, ROOT);
  /* under a kerchief the white edge lies low and close, or it would come through the cloth as the head turns */
  if (has('collar')) add(put(d.hat === 'kerchief' ? neckband(1.424, 0.022, 0.05) : neckband(1.438, 0.032, 0.056)), woman || accent === LIGHT ? 0xeeeae2 : LIGHT, ROOT);
  if (has('cravat') && fig.dress === 'suit-1917') {
    /* H-21: with the jacket of about 1900–1925 a white starched collar and a dark tie, long or a bow, not the white neckcloth of the grandfathers */
    const tie = [0x1b1b22, 0x3a2024, 0x22303e, 0x2c2c2c, 0x46382a, 0x26382e][Math.floor(h(fig, 48) * 6)]!;
    add(put(neckband(1.435, 0.04, 0.054, 0.006)), 0xeeeae2, ROOT);
    if (!like && h(fig, 49) < 0.28) { for (const side of [-1, 1]) add(put(softBox(0.042, 0.03, 0.012).rotateZ(side * 0.12).translate(side * 0.027, 1.425, -0.081)), tie, ROOT); add(ball(0.01, V(0, 1.425, -0.086), 1, 1, 0.8, 8), tie, ROOT); }
    else { add(put(softBox(0.026, 0.027, 0.018).translate(0, 1.424, -0.08)), tie, ROOT); add(put(softBox(0.036, 0.15, 0.008).rotateX(0.1).translate(0, 1.342, -0.098)), tie, ROOT); }
  } else if (has('cravat')) {
    add(put(neckband(1.43, 0.052, 0.055, 0.01)), 0xeeeae2, ROOT);
    add(ball(0.022, V(0, 1.437, -0.072), 1.25, 0.9, 0.7, 10), 0xeeeae2, ROOT);
    for (const side of [-1, 1]) add(put(softBox(0.026, 0.075, 0.012).rotateZ(side * 0.18).translate(side * 0.012, 1.392, -0.092)), 0xe6e2d8, ROOT);
  }
  dress1812(d, fig, { add, ball, limb, V, s, outer, under, accent, hip, knee, waist, shoulder, neck, headY, hipX });
  /* H-41: the ribbon of an order: watered silk over the right shoulder, the ends in a bow at the left hip */
  if (wears?.ribbon !== undefined) {
    const silk = wears.ribbon;
    made(STUFF.linen, () => {
      add(put(strapOn(1, 0.08, undefined, undefined, undefined, 3, 0.005)), silk, ROOT);
      for (const k of [-1, 1]) add(put(softBox(0.045, 0.034, 0.014).rotateZ(k * 0.35).translate(-0.158 + k * 0.004, waist - 0.02 + k * 0.016, -0.03 + k * 0.014)), silk, ROOT);
    });
  }
  if (like?.wear?.sashOver) {
    /* the sash over the right shoulder to the left hip, its tassels hanging there (Toll on Kutuzov, 17 (29) Aug 1812). P-10: an officer's
       scarf of silver with stripes of black and orange silk, and the same silk in its tassels (Viskovatov, pt. 7, p. 70; pt. 10, pp. 205–206) */
    made(STUFF.braid, () => add(put(strapOn(1, 0.072, undefined, undefined, scarfStripes, 9, 0, true)), SILVER, ROOT));
    for (const dz of [-0.022, 0.018]) {
      const top = V(-0.158, waist - 0.035, dz - 0.02), knot = V(-0.163, waist - 0.1, dz - 0.024);
      add(limb(0.0055, 0.0055, top, knot, 5), SILVER, ROOT);
      add(ball(0.014, knot, 1, 1.2, 1, 8), SILVER, ROOT);
      /* the tassel's fringe, silver with the black and orange silk in it */
      made(STUFF.braid, () => add(new THREE.CylinderGeometry(0.014 * s, 0.022 * s, 0.075 * s, 12, 1, true).translate(knot.x, knot.y - 0.045 * s, knot.z), SILVER, ROOT));
      add(new THREE.CylinderGeometry(0.0145 * s, 0.0175 * s, 0.02 * s, 12, 1, true).translate(knot.x, knot.y - 0.022 * s, knot.z), 0x9a5a1e, ROOT);
    }
  }
  if (like?.wear?.open) {
    /* P-10: the coat open on the breast over the white waistcoat, narrow under the collar and wider to the waist (Adam's lithograph; David,
       1812), the waistcoat's small buttons down it; Constant, vol. 2, p. 92: «les vestes et les culottes de l'empereur étaient toujours de casimir blanc» */
    /* H-31: the breast turned back in two lapels with their piping, the edges falling away to the hips (figure.ts openCoat) */
    const c = openCoat(1);
    made(STUFF.wool, () => { add(put(c.waistcoat), under, ROOT); for (const g of c.edges) add(put(g), outer, ROOT); for (const g of c.piping) add(put(g), 0xa3302a, ROOT); });
    for (const b of c.buttons) if (!like.wear.orders || b[0] > -0.05 || Math.abs(b[1] - 1.25) > 0.05) add(ball(Math.abs(b[0]) < 0.05 ? 0.0055 : 0.0075, V(...b), 1, 1, 0.6, 6), Math.abs(b[0]) < 0.05 ? 0xd9d4c6 : accent, ROOT);
  }
  if (like?.wear?.orders) {
    /* P-10: the orders on the coat's left breast: a star, and the crosses each on its ribbon above it */
    const o = like.wear.orders, lapel = !!like.wear.open, at = (x: number, y: number, out = 0.009) => -(frontAt(y) + out) * Math.sqrt(1 - Math.min(0.9, (x / 0.205) ** 2));
    for (let i = 0; i < o.stars; i++) {
      const x = lapel ? -0.12 : -0.118, y = 1.19 - i * 0.075;
      made(STUFF.metal, () => add(starOf(0.038, 8, 0.5).scale(s, s, s).rotateY(Math.PI + 0.42).translate(x * s, y * s, at(x, y, lapel ? 0.017 : 0.009) * s), SILVER, ROOT));
    }
    o.crosses.forEach((c, i) => {
      const x = lapel ? -0.1 - 0.026 * i : -0.058 - 0.03 * i, y = lapel ? 1.262 : 1.272, up = lapel ? 0.012 : 0;
      add(new THREE.BoxGeometry(0.019 * s, 0.026 * s, 0.003 * s).rotateY(0.3).translate(x * s, (y + 0.016) * s, at(x, y + 0.016, 0.007 + up) * s), c.ribbon[0]!, ROOT);
      if (c.ribbon[1] !== undefined) for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.004 * s, 0.026 * s, 0.0035 * s).rotateY(0.3).translate((x + side * 0.0075) * s, (y + 0.016) * s, at(x, y + 0.016, 0.0075 + up) * s), c.ribbon[1], ROOT);
      made(STUFF.metal, () => add(starOf(0.016, 5, 0.42).scale(s, s, s).rotateY(Math.PI + 0.3).translate(x * s, (y - 0.008) * s, at(x, y - 0.008, 0.009 + up) * s), c.cross, ROOT));
    });
  }
  made(fig.holds && /sack|infant|bundle/.test(fig.holds) || !fig.holds ? STUFF.linen : STUFF.plain, () => carried(fig, { add, ball, limb, V, s, outer, under, accent, hip, knee, waist, shoulder, neck, headY, hipX }));
  /* arms: the sleeve in one piece from the shoulder to the wrist, or a short one over the bare arm; the hand */
  const out = shoulderX, arms = armsOf(fig), pike = arms === 'pike' || arms === 'borne', girth = (woman ? 0.87 : 1) * (coated ? { overcoat: 1.1, poddyovka: 1.05, tulup: 1.24, shuba: 1.2, salop: 1.18 }[coated] : 1), mitts = wears?.hands;
  for (const side of [-1, 1]) {
    const L = side < 0, up = L ? ARM_L : ARM_R, fo = L ? FORE_L : FORE_R;
    const w: [number, number, number] = [side * (out + JOINT.wristOut), JOINT.wrist, JOINT.wristZ], bareUp = d.sleeve === 'skin', bareFo = d.forearm === 'skin', at = { k: girth, seed: seed + 3 * side };
    if (bareFo) add(put(armOf(side, out, { ...at, bare: true, from: bareUp ? 0 : 3 })), skin, fo);
    if (!bareUp) {
      const one = bareFo || tone(d.forearm) === tone(d.sleeve);
      /* a short sleeve is wide and ends above the elbow; a sleeve of two cloths shows the under one from the elbow down */
      add(put(armOf(side, out, { ...at, to: bareFo ? 3.62 : one ? 5 : 4.1, flare: bareFo ? 0.16 : one ? 0.04 : 0.24 })), tone(d.sleeve), up);
      if (!one) add(put(armOf(side, out, { ...at, k: girth * 0.96, from: 3.4 })), tone(d.forearm), fo);
    }
    hand([w[0], w[1] + 0.008, w[2]], side, CURL).forEach((g, i) => {
      if (woman) g.translate(-w[0], -w[1], -w[2]).scale(0.88, 0.94, 0.88).translate(w[0], w[1], w[2]);
      /* a wadded mitten is thick and has one thumb; a glove fits */
      if (mitts) { const at = g.getAttribute('position') as THREE.BufferAttribute, nm = g.getAttribute('normal') as THREE.BufferAttribute, by = mitts === 'mittens' ? 0.0085 : 0.0015; for (let q = 0; q < at.count; q++) at.setXYZ(q, at.getX(q) + nm.getX(q) * by, at.getY(q) + nm.getY(q) * by, at.getZ(q) + nm.getZ(q) * by); }
      g.userData.kind = i === 0 ? KIND.flesh : i === 5 ? KIND.thumb : KIND.finger;
      add(mitts ? of(mitts === 'mittens' ? STUFF.wool : STUFF.leather, put(g)) : put(g), mitts ? (mitts === 'mittens' ? [0x5a4632, 0x3a3a3e, 0x7a2f28, 0x4a4a3a][Math.floor(h(fig, 41) * 4)]! : 0x2a2320) : skin, fo, 'hand');
    });
    if (d.forearm !== 'skin' && d.forearm !== 'outer' && d.hem !== 'none') add(put(new THREE.TorusGeometry(0.04, 0.01, 6, 14).rotateX(Math.PI / 2).translate(w[0], w[1] + 0.03, w[2])), accent, fo);
    if (d.facing !== undefined) add(put(limbOf([w[0] * 0.995, w[1] + 0.088, w[2] + 0.002], [w[0], w[1] - 0.002, w[2]], [[0, 0.0485, 0.051, 0], [0.12, 0.0495, 0.052, 0], [1, 0.0445, 0.0465, 0]], { rings: 5 })), d.facing, fo);
    /* two loops of braid on the outer side of each cuff */
    if (d.facing !== undefined && has('loops')) for (const dz of [-0.016, 0.016]) add(put(new THREE.BoxGeometry(0.006, 0.05, 0.009).translate(w[0] + side * 0.047, w[1] + 0.047, w[2] + dz)), accent, fo);
    if (L && has('armband')) add(put(limbOf([side * (out + 0.0245), 1.262, 0.003], [side * (out + 0.0295), 1.176, 0.006], [[0, 0.0565, 0.065, 0], [1, 0.0535, 0.06, 0]], { rings: 5 })), accent, up);
    if (L && wears?.bound?.includes('arm')) for (const k of [0, 1]) add(of(STUFF.linen, put(limbOf([side * (out + 0.026), 1.245 - 0.034 * k, 0.003], [side * (out + 0.029), 1.2 - 0.034 * k, 0.005], [[0, 0.054 * girth, 0.061 * girth, 0], [0.5, 0.0585 * girth, 0.0655 * girth, 0], [1, 0.053 * girth, 0.0605 * girth, 0]], { rings: 6 }))), 0xddd6c6, up);
    if (L && has('shield')) {
      /* a round shield, a little domed, its rim and its boss */
      const boss = fig.dress === 'rus-warrior' ? STEEL : 0x8a6a34, on = (g: THREE.BufferGeometry, c: number): void => add(of(c === boss ? STUFF.metal : STUFF.plain, put(g.rotateZ(Math.PI / 2).translate(w[0] - 0.055, 1.005, 0.01))), c, fo, 'fore');
      on(new THREE.LatheGeometry([[0.33, 0], [0.33, 0.012], [0.22, 0.03], [0.07, 0.042]].map(([r, y]) => new THREE.Vector2(r!, y!)), 30), accent);
      on(new THREE.TorusGeometry(0.33, 0.009, 6, 34).rotateX(Math.PI / 2), 0x4a3524);
      on(new THREE.SphereGeometry(0.075, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 1).translate(0, 0.036, 0), boss);
    }
    if (!L && pike) {
      /* the pike stands on the ground by itself and the hand is on it; on the march it leans on the shoulder */
      const [foot, tip] = SHAFT[arms], a = V(foot[0], foot[1], foot[2]), b = V(tip[0], tip[1], tip[2]), way = b.clone().sub(a).normalize(), on: On = arms === 'pike' ? 'ground' : 'chest';
      add(limb(0.014, 0.012, a, b, 8), 0x6a4a2e, fo, on);
      add(new THREE.ConeGeometry(0.026 * s, 0.26 * s, 6).scale(1, 1, 0.4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way)).translate(b.x + way.x * 0.12 * s, b.y + way.y * 0.12 * s, b.z + way.z * 0.12 * s),
        fig.dress === 'rus-warrior' || fig.dress === 'militia-1812' ? STEEL : accent, fo, on);
    }
  }
  /* what the hands have in them while something is done (acts.ts): each thing for its own doing */
  fig.does?.forEach((doing, n) => {
    const what = propOf(doing.act, doing.holds);
    if (!what || fig.holds) return;
    for (const h of handThing(what, [out + JOINT.wristOut, JOINT.wrist, JOINT.wristZ], trim, doing.act === 'hand' || doing.act === 'hold')) {
      h.g.userData.slot = n + 1;
      add(of(h.stuff, put(h.g)), h.color, h.on === 'chest' ? ROOT : h.on === 'left' ? FORE_L : FORE_R, h.on === 'chest' ? 'chest' : 'hand');
    }
  });
  /* the head: the skull and the face, the eyes, the ears; the hair; the hat */
  const hair = looks ? looks.hair : d.hat === 'wig' ? vary(d.hair, 7) : vary(hairTone(fig, d.hair), 7), hc = V(0, headY, -0.005), white = 0xffffff;
  const on = (g: THREE.BufferGeometry, color: number, lid = 0): void => { g.userData.lid = lid; add(put(g).translate(hc.x, hc.y, hc.z), color, HEAD); };
  const small = woman ? 0.95 : 1, top = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.scale(small, small, small);
  /* P-11: near by, a key person has the detailed head of their own (heads.ts): its lids, sockets, nose, lips and folds; far off our own */
  /* P-12: a known face without a head of its own baked has one mixed from its card's traits (faces.ts) */
  /* (not yet for a beard or a moustache, which are laid on our own face: they would sink under the new one) */
  /* P-13: the detailed head is not part of the figure: it is made apart, when the viewer first comes near (`fineLater`), and drawn for the
     few nearest to the eye only (buildPeople); our own face is always made, and gives way to it while it is drawn (Piece.face) */
  const mixable = canFine;
  /* (where a hat's foot lies on the head, over its middle: the hats drawn below are made on our skull from about 2.5 cm over it) */
  /* (P-20: no hat is no hat: 'none' counted as one, and every bare head's brow below 2.2 cm over the eyes was laid back onto our skull as
     under a hat's foot; Kutuzov's skin over his large upper lids went in there by 2 to 6 mm and the eye's white came through it) */
  const hatFoot = (): number | undefined => { const k = like?.wear?.cap && !(like.wear.cap.except ?? []).includes(fig.space) ? 'forage' : d.hat; return k && k !== 'none' && k !== 'wig' && k !== 'band' && !HOODS.has(k) ? (k === 'kiver' ? 0.027 : 0.022) : undefined; };
  const irisOf = like?.eyes ?? (soldier ? eyeOf(soldier.eyes, habit(fig.id, 22)) : [0x2e2018, 0x33404a, 0x2a2a22, 0x3a2a1c, 0x4a5a3a, 0x50606e][Math.floor(habit(fig.id, 22) * 6)]!);
  const browTone = like?.browColour ?? new THREE.Color(hair).multiplyScalar(looks && looks.grey > 0.5 ? 0.78 : 0.95).getHex();
  faceMark = canFine ? 1 : 0;
  made(STUFF.skin, () => on(top(head(face, new THREE.Color(skin), new THREE.Color(hair).multiplyScalar(0.8), !!like)), white));
  const look = eyes(face);
  now = STUFF.eye;
  /* the lids close over the middle of the eye (deform) */
  const lid = (headY + 0.003 * face.long * small) * s;
  look.white.forEach((g) => on(top(g), 0xb9ada0, lid));
  look.iris.forEach((g) => on(top(g), irisOf, lid));
  /* the upper lids over them (they stay when the eyes close under them in a blink) */
  now = STUFF.skin;
  lids(face).forEach((g) => on(top(g), new THREE.Color(skin).multiplyScalar(0.9).getHex()));
  /* the mouth: the parting of the lips and their red, drawn over the painted skin (figure.ts) */
  const lipRed = new THREE.Color(skin).multiply(new THREE.Color(0.9, 0.6, 0.58)).getHex(), parting = new THREE.Color(skin).multiply(new THREE.Color(0.3, 0.2, 0.2)).getHex();
  mouth(face).forEach((g, i) => on(top(g), i === 0 ? parting : lipRed));
  /* the brows: grey hair keeps its brows a little darker */
  now = STUFF.hair;
  brows(face, seed).forEach((g) => on(top(g), browTone));
  faceMark = 0;
  /* the detailed head, to be made when it is first wanted: its skin and lower lip, the eyes in its sockets, the shut lids, our brows laid
     on its front; one geometry of its own, laid out as the figure is (formOf) */
  const mixedOf = mixable ? { seed, old: looks?.old ?? face.old ?? 0, heavy: looks?.stout ?? 0, woman: woman0, mood: like ? undefined : Math.floor(habit(fig.id, 57) * 8) } : undefined;
  /* P-15: made in two halves (its source, then the rest), each in a spare moment of its own (buildPeople) */
  let sourced: ReturnType<typeof headSourceFor> | undefined;
  /* P-16: the line of our hair, known below once the cut is: the detailed head's skin under it lies on our skull (heads.ts) */
  let hairAt: ((c: number, s: number) => number) | undefined;
  /* P-20: the combed hair, made with the detailed head (figure.ts hairOf `combed`) */
  let combedHair: (() => THREE.BufferGeometry[]) | undefined;
  const fineLater = canFine ? Object.assign((): THREE.BufferGeometry | null => atDetail(1, () => {
    const fine = atDetail(1, () => detailedHead(fig.id, face, drop, mixedOf, HOODS.has(d.hat) || HOODS.has(fig.wears?.hat ?? ''), s, hatFoot(), sourced, /* (the head's ears go under the hair exactly where our hair is laid over them, as below) */ ((like ? like.hair.ears : woman && d.hat !== 'wig' ? putUp(fig, year, childOf(fig)).ears : 0) ?? 0) >= 0.5, hairAt, collarLowOf(d)));
    if (!fine) return null;
    const list: Piece[] = [], was = [into0, faceMark, now] as const;
    into0 = list; faceMark = 2;
    fine.jaw.userData.lip = fine.lip; fine.jaw.userData.lipZ = fine.lipZ;
    made(STUFF.skin, () => { on(top(fine.skin), skin); on(top(fine.jaw), skin); });
    now = STUFF.eye;
    const lid2 = (headY + fine.lidY * small) * s;
    /* (P-20: the white warmer, a little lighter: grey-green, it read dull and the gaze empty) */
    fine.white.forEach((g) => on(top(g), 0xc4b5a2, lid2));
    fine.iris.forEach((g) => on(top(g), irisOf, lid2));
    fine.glint.forEach((g) => on(top(g), 0xf4f2ec, lid2));
    now = STUFF.skin;
    fine.shut.forEach((g) => on(top(g), skin));
    now = STUFF.hair;
    brows(face, seed).forEach((g) => on(top(fine.onFace(g)), browTone));
    /* P-20: a key person's combed hair, with the detailed head (its plain hair gives way to it while it is drawn) */
    if (combedHair) combedHair().forEach((g) => on(top(g), hair));
    beards(fine.onJaw);
    [into0, faceMark, now] = was;
    return formOf(list);
  }), { prepare: (): void => { if (sourced === undefined) sourced = atDetail(1, () => headSourceFor(fig.id, face, mixedOf)); }, prepared: (): boolean => sourced !== undefined }) : null;
  if (like?.pinceNez) { now = STUFF.metal; pinceNez(face).forEach((g) => on(top(g), 0x8a8478)); }
  now = STUFF.hair;
  if (d.hat !== 'hood' && d.hat !== 'kerchief' && d.hat !== 'bonnet' && d.hat !== 'bigshawl') {
    /* a woman's hair is parted in the middle and laid smooth over the ears (P-3) */
    const style: HairStyle = like ? like.hair : woman && d.hat !== 'wig' ? putUp(fig, year, childOf(fig)) : { burn: looks?.burn, bald: looks?.bald, ...styleOf(fig, d.hat === 'wig'), ...(d.hat === 'wig' ? {} : oneOfMany(fig, looks)), ...(d.beard && !woman ? { burn: Math.max(looks?.burn ?? 0, 1), burnW: 0.5 } : {}) };
    if ((style.ears ?? 0) < 0.5) { faceMark = canFine ? 1 : 0; for (const side of [-1, 1]) made(STUFF.skin, () => on(top(ear(side, face)), skin)); faceMark = 0; }
    now = STUFF.hair;
    const cut = like?.hair.cut ?? (d.hat === 'wig' ? 'wig' : woman ? 'bun' : d.beard && d.hem !== 'hip' && fig.dress !== 'frockcoat-19c' ? 'long' : 'short');
    const hc3 = new THREE.Color(hair), sc = new THREE.Color(skin), over = (a: number, b: number): number => Math.min(30, a / Math.max(0.004, b));
    const toHairSkin: [number, number, number] = [over(sc.r, hc3.r), over(sc.g, hc3.g), over(sc.b, hc3.b)];
    /* (P-20: where the detailed head brings its combed hair, this plain hair gives way to it, as our face does) */
    const combs = canFine && !!like && (style.strands ?? 0) > 0;
    if (combs) { faceMark = 1; combedHair = () => hairOf(cut, face, seed, style, true, toHairSkin, true); }
    hairOf(cut, face, seed, style, !!like, toHairSkin).forEach((g) => on(top(g), hair));
    faceMark = 0;
    hairAt = hairLine(cut, seed, style);
  }
  /* the beard and the moustache, laid on our face; P-15: on the detailed head too (laid by `lay`), and ours give way to it there */
  function beards(lay: (g: THREE.BufferGeometry) => THREE.BufferGeometry): void {
    now = STUFF.hair;
    if (like?.beard) beardOf(face, like.beard.len, seed, like.beard, like.moustache).forEach((g) => on(lay(g), like.beard!.colour ?? hair));
    else if (like?.moustache) on(lay(moustacheOf(face, like.moustache.k ?? 1, seed, like.moustache)), like.moustache.colour ?? hair);
    else if (!like && d.beard) beardOf(face, (fig.dress === 'frockcoat-19c' || fig.dress === 'worker-19c' ? 0.012 : 0.045) * (0.55 + 0.9 * h(fig, 18)), seed, beardStyleOf(fig), tashOf(fig)).forEach((g) => on(lay(g), hair));
    else if (!like && (soldier ? soldier.moustache : has('moustache'))) on(lay(moustacheOf(face, 0.82 + 0.4 * habit(fig.id, 41), seed, tashOf(fig))), hair);
  }
  faceMark = canFine ? 1 : 0;
  beards((g) => g);
  faceMark = 0;
  now = d.hat === 'papakha' || d.hat === 'bearskin' || d.hat === 'furcap' ? STUFF.fur : d.hat === 'wig' ? STUFF.hair : d.hat === 'helmet' ? STUFF.metal : null;
  const hat = (g: THREE.BufferGeometry, c: number) => { g.userData.hat = true; add(g, c, HEAD); };
  const cap = like?.wear?.cap && !(like.wear.cap.except ?? []).includes(fig.space) ? like.wear.cap : null;
  if (wears?.bound?.includes('head')) { const was = now; now = STUFF.linen; bandage(seed).forEach((g, i) => add(put(g.translate(0, headY, 0)), i === 3 ? 0x7a3a2e : 0xddd6c6, HEAD)); now = was; }
  switch (cap ? 'forage' : d.hat) {
    case 'forage': {
      /* the forage cap without a peak: a band about the brow and a soft crown a little wider than it */
      now = STUFF.wool;
      peaked(0.045, 0.018, seed, false).forEach((g) => hat(put(g.translate(0, headY - 0.004, 0)), cap?.colour ?? wears?.hatColor ?? 0x26352b));
      break;
    }
    case 'wig': for (const side of [-1, 1]) for (const k of [0, 1]) hat(new THREE.CapsuleGeometry(0.0135 * s, 0.045 * s, 4, 10).rotateX(Math.PI / 2).translate(side * 0.088 * s, (headY - 0.004 - 0.029 * k) * s, (0.02 + 0.006 * k) * s), hair);
      hat(put(softBox(0.062, 0.1, 0.026).translate(0, headY - 0.1, 0.103)), 0x1c1a18); hat(ball(0.018, V(0, headY - 0.05, 0.112), 2, 0.8, 0.7, 8), 0x1c1a18); break;
    case 'tricorne': hat(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.07 * s, 3).translate(hc.x, (headY + 0.09) * s, hc.z), DARK); break;
    case 'lamb': now = STUFF.fur; hat(put(lambCap(0.095, seed).translate(0, headY + 0.028, 0)), wears?.hatColor ?? 0x1f1c1a); break;
    case 'bowler': { now = STUFF.wool; const c = wears?.hatColor ?? 0x1c1a1a; bowler().forEach((g, i) => hat(put(g.translate(0, headY + 0.042, 0)), i === 2 ? 0x0f0e0e : c)); break; }
    /* H-41: a lady's wide hat of the 1900s: straw or felt, a band and a trimming of the dress's own tone */
    case 'wide': { now = STUFF.wool; const c = wears?.hatColor ?? 0xe6ddc8, plume = h(fig, 48) < 0.5, dark = new THREE.Color(accent).lerp(new THREE.Color(c), 0.25).getHex(), leaf = [0xf0e8dc, 0xc9808a, 0xe2c27a, 0x9a4a56][Math.floor(h(fig, 49) * 4)]!;
      wideHat(seed, plume).forEach((g, i) => { now = i > 2 ? STUFF.fur : STUFF.wool; hat(put(g.translate(0, headY + 0.05, 0.006)), i < 2 ? c : i === 2 ? dark : plume ? new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.35).getHex() : i % 3 ? leaf : 0x5a6a44); }); break; }
    case 'bigshawl': {
      /* a wadded or a knitted shawl over the head, crossed on the breast, its point down the back */
      const c = wears?.hatColor ?? [0x6a5a4a, 0x7a3a30, 0x4a4a55, 0x8a7a62, 0x3a4a44][Math.floor(h(fig, 42) * 5)]!;
      now = STUFF.wool;
      hat(put(veilOf(face, 0.016, 0.06, -0.1, -0.135, seed).translate(0, headY, -0.004)), c);
      hat(put(wimple(seed).translate(0, headY, 0)), c);
      add(of(STUFF.wool, put(mantle((a) => 1.16 - 0.2 * Math.max(0, Math.sin(a)) - 0.05 * Math.max(0, -Math.sin(a)), -Math.PI / 2 + 0.03, Math.PI * 1.5 - 0.03, 0.03 + pad, seed)), FOLD.cloak), c, ROOT, 'mantle');
      break;
    }
    /* H-22: broad at the top under Alexander I, a tall straight pipe in the 1860s, lower and drawn in at the waist by 1900; beaver felt, then silk plush */
    case 'tophat': {
      const y = year ?? 1860, c = wears?.hatColor ?? 0x1a1819, old = wears?.hatColor === undefined ? 0 : 0.35 * h(fig, 47); now = y < 1840 ? STUFF.wool : STUFF.leather;
      topHat(y < 1840 ? 0.15 : y < 1880 ? 0.172 : 0.146, y < 1840 ? 0.16 : y < 1880 ? 0.03 : 0.08, old, seed).forEach((g, i) => hat(put(g.translate(0, headY + 0.042, 0)), i === 2 ? 0x0e0d0d : c)); break;
    }
    case 'cap': peaked(0.052, 0.022, seed).forEach((g, i) => hat(put(g.translate(0, headY, 0)), i ? DARK : wears?.hatColor ?? (d.hem === 'calf' ? 0x4a3a2a : 0x2b2725))); break;
    case 'peakcap': peaked(0.056, 0.03, seed).forEach((g, i) => hat(put(g.translate(0, headY, 0)), i ? DARK : wears?.hatColor ?? outer)); break;
    /* a low papakha of curled fur, its crown pressed in a little */
    case 'papakha': hat(put(furCap(0.135, 0.108, 0.114, seed).translate(0, headY + 0.036, 0.004)), 0x3a3028); break;
    case 'helmet': {
      /* a tall cone drawn up to its point, with the rim about the brow; the Urartian one of bronze with its crest */
      const urartu = fig.dress === 'urartian-warrior', metal = urartu ? accent : 0x8d9196;
      const cone = [[0.117, 0], [0.119, 0.012], [0.112, 0.05], [0.09, 0.105], [0.056, 0.165], [0.024, 0.215], [0.008, 0.25], [0.001, 0.285]];
      hat(put(new THREE.LatheGeometry(cone.map(([r, y]) => new THREE.Vector2(r!, y!)), 22).scale(0.92, 1, 1.04).translate(0, headY + 0.032, 0)), metal);
      hat(put(new THREE.TorusGeometry(0.118, 0.007, 6, 26).rotateX(Math.PI / 2).scale(0.92, 1, 1.04).translate(0, headY + 0.038, 0)), new THREE.Color(metal).multiplyScalar(0.7).getHex());
      if (urartu) hat(new THREE.BoxGeometry(0.012 * s, 0.1 * s, 0.2 * s).translate(0, (headY + 0.2) * s, 0), accent);
      break;
    }
    case 'bonnet': hat(put(veilOf(face, 0.022, 0.066, -0.05, -0.075, seed).translate(0, headY, 0)), accent); break;
    case 'kerchief': for (const g of kerchief(face, seed, pad + (woman ? 0.004 : 0.034))) hat(put(g.translate(0, headY, -0.005)), accent); break;
    case 'hood': hat(put(veilOf(face, 0.017, 0.058, -0.095, -0.13, seed).translate(0, headY, -0.003)), outer);
      add(of(STUFF.wool, put(mantle((a) => 1.24 - 0.05 * Math.sin(a), -Math.PI / 2 + 0.1, Math.PI * 1.5 - 0.1, 0.03, seed)), FOLD.cloak), outer, ROOT, 'mantle'); break;
    case 'bescozyrka':
      /* the sailor's cap: a band about the brow, a soft low crown a little wider than it, two ribbons down the nape */
      peaked(0.042, 0.02, seed, false).forEach((g) => hat(put(g.translate(0, headY, 0)), DARK));
      for (const side of [-1, 1]) hat(put(new THREE.BoxGeometry(0.021, 0.2, 0.003).rotateZ(side * 0.09).rotateX(-0.1).translate(side * 0.02, headY - 0.045, 0.122)), DARK); break;
    case 'furcap': hat(new THREE.SphereGeometry(0.11 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 1.15, 1).translate(0, (headY + 0.03) * s, 0), outer);
      hat(new THREE.TorusGeometry(0.099 * s, 0.025 * s, 8, 24).rotateX(Math.PI / 2).translate(0, (headY + 0.03) * s, 0), 0x4a3a2a); break;
    case 'skufia': hat(new THREE.CylinderGeometry(0.1 * s, 0.105 * s, 0.06 * s, 16).translate(0, (headY + 0.06) * s, 0), DARK); break;
    case 'bicorne': for (const g of bicorne(0)) hat(put(g.translate(0, headY + 0.045, 0)), DARK); break;
    case 'band': hat(new THREE.TorusGeometry(0.098 * s, 0.014 * s, 6, 18).rotateX(Math.PI / 2).translate(0, (headY + 0.04) * s, 0), accent); break;
    case 'kiver': {
      /* the kiver of 1809 (Viskovatov, plate 1314): a tall black felt drum, a little wider at the top, the peak, the brass
         grenade «о трёх огнях» in front (1808, p. 211) and the black hair plume of a grenadier company; P-17: its foot over the brows,
         not on them (the plates show the brows whole under the peak): 5 mm lower, it cut the brows' outer ends off and left two pale
         tabs of forehead over their inner ends */
      /* (and 3 mm wider at its foot: the drum's flat faces cut into a high forehead, which stood out before them as a pale strip) */
      const y0 = headY + 0.03;
      /* (P-17: each man's a little tipped, to a side and forward, about its foot: all upright, a rank of them read as one mould) */
      const [tz, tx] = soldier?.tilt ?? [0, 0], tip = (g: THREE.BufferGeometry): THREE.BufferGeometry => (tz || tx ? g.translate(0, -y0 * s, 0).rotateX(-tx).rotateZ(tz).translate(0, y0 * s, 0) : g);
      hat(tip(new THREE.CylinderGeometry(0.112 * s, 0.106 * s, 0.205 * s, 18).scale(1, 1, 1.06).translate(0, (y0 + 0.1025) * s, 0.008 * s)), BLACK);
      hat(tip(new THREE.CylinderGeometry(0.113 * s, 0.113 * s, 0.012 * s, 18).scale(1, 1, 1.06).translate(0, (y0 + 0.2) * s, 0.008 * s)), 0x2a2622);
      hat(tip(new THREE.CylinderGeometry(0.105 * s, 0.105 * s, 0.01 * s, 14, 1, false, Math.PI * 0.62, Math.PI * 0.76).scale(1, 1, 1.2).rotateX(0.32).translate(0, (y0 + 0.012) * s, -0.02 * s)), BLACK);
      hat(tip(ball(0.022, V(0, y0 + 0.085, -0.118), 1, 1, 0.5, 10)), BRASS);
      for (const k of [-1, 0, 1]) hat(tip(new THREE.ConeGeometry(0.009 * s, 0.05 * s, 6).rotateZ(-k * 0.45).translate(k * 0.016 * s, (y0 + 0.125) * s, -0.117 * s)), BRASS);
      made(STUFF.fur, () => hat(tip(ball(0.042, V(0, y0 + 0.37, -0.03), 0.75, 4.2, 0.75, 10)), 0x141210));
      hat(tip(limb(0.012, 0.01, V(0, y0 + 0.19, -0.04), V(0, y0 + 0.24, -0.035), 6)), 0x141210);
      break;
    }
    case 'kiver1812': {
      /* the kiver of 1812 (Viskovatov, part 16, p. 11: «съ большимъ разваломъ или расширенiемъ къ верху»; plate 2189): a black drum
         flaring to its flat top, the peak, the brass eagle on crossed guns in front, the cords across it, the brass chin scales; the
         white hair plume of the Guard horse artillery, black and orange at its root (2 Feb 1811, p. 19) */
      const y0 = headY + 0.025, H = 0.19;
      const prof = [0, 0.25, 0.5, 0.75, 1].map((u) => new THREE.Vector2((0.103 + 0.026 * u ** 1.7) * s, u * H * s));
      hat(new THREE.LatheGeometry(prof, 20).scale(1, 1, 1.06).translate(0, y0 * s, 0.008 * s), BLACK);
      hat(new THREE.CylinderGeometry(0.129 * s, 0.129 * s, 0.01 * s, 20).scale(1, 1, 1.06).translate(0, (y0 + H) * s, 0.008 * s), 0x2a2622);
      hat(new THREE.CylinderGeometry(0.105 * s, 0.105 * s, 0.01 * s, 14, 1, false, Math.PI * 0.62, Math.PI * 0.76).scale(1, 1, 1.2).rotateX(0.32).translate(0, (y0 + 0.012) * s, -0.02 * s), BLACK);
      /* the eagle: its body and spread wings above two crossed barrels */
      const fz = -0.118;
      hat(ball(0.017, V(0, y0 + 0.1, fz), 1, 1.2, 0.45, 8), BRASS);
      for (const side of [-1, 1]) hat(new THREE.BoxGeometry(0.034 * s, 0.022 * s, 0.004 * s).rotateZ(side * 0.5).translate(side * 0.024 * s, (y0 + 0.108) * s, (fz + 0.001) * s), BRASS);
      for (const side of [-1, 1]) hat(limb(0.004, 0.004, V(-side * 0.04, y0 + 0.05, fz + 0.004), V(side * 0.04, y0 + 0.088, fz - 0.002), 5), 0x9c8038);
      /* the cords hung across the front (red for the lower ranks, 11 Jun 1809, p. 10; silver for officers, 10 Feb 1810, p. 11), the plume's
         black-and-orange root and the white plume */
      const cords = has('epaulettes') ? SILVER : 0xa3302a;
      hat(limb(0.004, 0.004, V(-0.105, y0 + 0.16, -0.06), V(0.02, y0 + 0.06, -0.118), 4), cords);
      hat(limb(0.004, 0.004, V(0.02, y0 + 0.06, -0.118), V(0.112, y0 + 0.14, -0.05), 4), cords);
      for (const side of [-1, 1]) hat(limb(0.006, 0.005, V(side * 0.104, y0 + 0.03, 0.005), V(side * 0.06, y0 - 0.115, -0.045), 4), BRASS);
      now = STUFF.fur;
      hat(ball(0.026, V(0, y0 + H + 0.035, -0.035), 0.8, 1.6, 0.8, 8), 0x1c1a18);
      hat(ball(0.022, V(0, y0 + H + 0.075, -0.035), 0.85, 0.9, 0.85, 8), 0xc8742a);
      hat(ball(0.03, V(0, y0 + H + 0.285, -0.035), 0.8, 6.7, 0.8, 10), 0xe8e4da);
      break;
    }
    case 'militiacap': {
      /* the militia's tall cap of grey cloth (Viskovatov, part 18, plates 2527–2528), the brass cross high in front, its arms widening at their ends */
      const y0 = headY + 0.028, h = 0.138, fz = -0.121;
      hat(of(STUFF.wool, put(clothCap(h, seed).translate(0, y0, 0))), outer);
      for (const [w, t, x, y] of [[0.011, 0.052, 0, 0.074], [0.044, 0.011, 0, 0.094], [0.019, 0.006, 0, 0.071], [0.019, 0.006, 0, 0.123], [0.006, 0.019, -0.021, 0.09], [0.006, 0.019, 0.021, 0.09]] as const)
        hat(put(new THREE.BoxGeometry(w, t, 0.004).rotateX(0.02).translate(x, y0 + y + t / 2, fz)), BRASS);
      break;
    }
    case 'bearskin': {
      /* the bonnet à poil of a grenadier of the Guard: a tall cap of black fur, fuller towards its rounded crown (J.-F. Brun:
         «théoriquement en poil d'ourson»); the red plume of the grenadiers at its left side (Brun: «grenadiers (rouge)») */
      const y0 = headY + 0.02;
      hat(put(furCap(0.345, 0.108, 0.135, seed).translate(0, y0, 0.006)), 0x1d1814);
      hat(ball(0.026, V(-0.135, y0 + 0.27, -0.015), 0.75, 3.1, 0.85, 10), accent);
      break;
    }
    default: break;
  }

  now = null;
  const whole = formOf(pieces);
  if (fineLater) whole.userData.fineLater = fineLater;
  return whole;
  /* one geometry: the colour, the bone, the joints, the stuff and the figure's index as attributes */
  /* all of it into one form: the places of every point with the bones it follows, its colour and its cloth */
  function formOf(pieces: Piece[]): THREE.BufferGeometry {
  let points = 0, corners = 0;
  for (const { g } of pieces) { const n = g.getAttribute('position').count; points += n; corners += g.index ? g.index.count : n; }
  const into = { position: new Float32Array(3 * points), normal: new Float32Array(3 * points), color: new Float32Array(3 * points), aBone: new Float32Array(points), aFig: new Float32Array(points).fill(index), aSkin: new Float32Array(3 * points), aStuff: new Float32Array(3 * points), aFace: new Uint8Array(points) };
  const idx = new Uint32Array(corners), c = new THREE.Color();
  /* P-16: a detailed head's place on the painted skin's sheet and how much of it each point takes (heads.ts, skin.ts); none elsewhere */
  const sheet = pieces.some((p) => p.g.userData.skinUv) ? { skinUv: new Float32Array(2 * points), skinW: new Float32Array(2 * points) } : null;
  let o = 0, e = 0;
  for (const p of pieces) {
    const g = p.g, tint = g.getAttribute('tint') as THREE.BufferAttribute | undefined, at = g.getAttribute('position') as THREE.BufferAttribute, n = at.count;
    if (sheet && g.userData.skinUv) { sheet.skinUv.set((g.getAttribute('skinUv') as THREE.BufferAttribute).array as Float32Array, 2 * o); sheet.skinW.set((g.getAttribute('skinW') as THREE.BufferAttribute).array as Float32Array, 2 * o); }
    const thin = g.getAttribute('thin') as THREE.BufferAttribute | undefined;
    const kind = (g.userData.kind as number | undefined) ?? 0, lid = (g.userData.lid as number | undefined) ?? 0, slot = (g.userData.slot as number | undefined) ?? 0, hatted = !!g.userData.hat, lip = g.userData.lip as Float32Array | undefined, off = p.bone === SKIRT ? ((g.userData.off as number | undefined) ?? 0) * s : 0;
    c.set(p.color);
    for (let i = 0, k = 3 * o; i < n; i++, k += 3) {
      const y = at.getY(i) / s, back = !!g.userData.falls && y < 1.428, worn = hatted && !back, [code, w, z] = skinOf(back ? ROOT : p.bone, at.getX(i) / s, y, p.on);
      into.color[k] = tint ? c.r * tint.getX(i) : c.r; into.color[k + 1] = tint ? c.g * tint.getY(i) : c.g; into.color[k + 2] = tint ? c.b * tint.getZ(i) : c.b;
      if ((bigger || drop) && p.bone === HEAD && !p.on) { const g0 = grown(y); at.setXYZ(i, at.getX(i) * g0, (NECK_TOP + (y - NECK_TOP) * g0 - drop * THREE.MathUtils.smoothstep(y, 1.43, 1.51)) * s, at.getZ(i) * g0); }
      into.aSkin[k] = lip ? skinCode(2, 0, KIND.lip) : worn ? skinCode(2, 0, KIND.hat) : lid ? skinCode(2, 0, KIND.lid) : slot ? code + 256 * KIND.prop : code + 256 * kind;
      into.aSkin[k + 1] = lip ? lip[i]! : lid || slot || worn ? 0 : w; into.aSkin[k + 2] = lip ? (g.userData.lipZ as Float32Array)[i]! : lid && (bigger || drop) ? (NECK_TOP + (lid / s - NECK_TOP) * (1 + bigger) - drop) * s : lid || slot || z + off;
      into.aBone[o + i] = back ? ROOT : p.on ? p.bone : boneOfPoint(p.bone, y);
      into.aStuff[k] = p.stuff; into.aStuff[k + 1] = p.stuff === STUFF.hair ? thin?.getX(i) ?? 0 : p.stuff === STUFF.skin && p.bone === HEAD && !p.on ? ofFace : p.fold; into.aStuff[k + 2] = s;
    }
    if (p.face) into.aFace.fill(p.face, o, o + n);
    /* (P-17: a soldier of the shares by his own chest and belly, peoples.ts) */
    const chest = like?.build?.chest ?? soldier?.chest ?? 0, belly = like?.build?.belly ?? soldier?.belly ?? 0;
    if ((looks?.stout || chest || belly) && (p.bone === ROOT || p.bone === SKIRT)) stouten(g, looks?.stout ?? 0, s, chest, belly);
    else if ((looks?.stout ?? 0) > 0.3 && (p.bone === THIGH_L || p.bone === THIGH_R) && !p.on) fuller(g, 0.13 * ((looks?.stout ?? 0) - 0.3) + 0.04 * (like?.build?.belly ?? 0), s);
    into.position.set(at.array as Float32Array, 3 * o); into.normal.set((g.getAttribute('normal') as THREE.BufferAttribute).array as Float32Array, 3 * o);
    if (g.index) { const from = g.index.array; for (let i = 0; i < from.length; i++) idx[e + i] = from[i]! + o; e += from.length; } else { for (let i = 0; i < n; i++) idx[e + i] = o + i; e += n; }
    o += n; g.dispose();
  }
  const whole = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(into)) whole.setAttribute(name, new THREE.BufferAttribute(a, a.length / points));
  if (sheet) for (const [name, a] of Object.entries(sheet)) whole.setAttribute(name, new THREE.BufferAttribute(a, a.length / points));
  whole.setIndex(new THREE.BufferAttribute(idx, 1));
  return whole;
  }
}

/* ———— the shader: the figure at rest laid over its bones ———— */

/** poses of the shader beyond the scene's own: a man with his musket at the order, and on the march with it on his shoulder */
const AT_ORDER = 10, SHOULDERED = 11;
/** how far one who sits is let down (m of a 1.7 m figure): the soles stand on the floor and the seat is 0.46 m high; a rower's thwart is lower */
export const SEAT = 0.345;
const THWART = 0.43;
/** GLSL over the bones (skeleton.ts): `clothed` — a point of a figure at rest carried by its bones, the lids and the hang of a skirt with it;
 *  the crowd takes it too (throng.ts). `s` its height over 1.7 m, `own` and `sat` its two texels: the lids, the height, the hands; the seat. */
export const CLOTHED_GLSL = /* glsl */ `
/* the cloth of a skirt gives way to the leg inside it: where a leg comes through, the front is carried forward, the back drawn after */
float drape(vec3 p, float z, vec3 H, vec3 K, vec3 A, float s, float off){
  vec3 c = p.y > K.y ? mix(H, K, clamp((H.y - p.y) / max(H.y - K.y, .01), 0., 1.)) : mix(K, A, clamp((K.y - p.y) / max(K.y - A.y, .01), 0., 1.));
  float r = mix(.075, .095, smoothstep(A.y, K.y, p.y)) * s + off, w = (p.x - c.x) / (.115 * s), g = exp(-w * w * w * w) * smoothstep(H.y + .12 * s, H.y - .06 * s, p.y);
  return z < 0. ? mix(p.z, min(p.z, c.z - r), g) : mix(p.z, max(p.z, c.z + r), g);
}
vec3 clothed(vec3 p, int f, vec3 skin, float s, vec4 own, vec4 sat, out vec4 turnQ){
  int kind = int(skin.x + .5) >> 8;
  /* V-8: the mouth of one who speaks or sings: own.y, from 0 to 1 */
  if (kind == ${KIND.lip}) { p.y -= ${LIP_DROP} * s * own.y * skin.y; p.z += s * own.y * skin.z; }
  /* the lids fall for a moment every few seconds, sometimes twice */
  if (kind == ${KIND.lid}) { p.y = mix(p.y, skin.z - .0045, own.x * .94); p.z += .0035 * own.x; }
  if (kind == ${KIND.skirt} && (int(skin.x + .5) & 15) == 0 && (skin.y <= 0. || sat.x > 0. && p.y < (${LEG.hip} + .092) * s)) {
    vec4 qp = boneAt(f, 0); vec3 P = boneAt(f, 1).xyz, J = boneAt(f, 2).xyz, q = p;
    float d = J.y + .092 * s - p.y;
    /* 2.35: while one gets up or sits down the cloth goes from the one way of lying to the other */
    float low = clamp(sat.x / (.345 * s), 0., 1.); low = low * low * (3. - 2. * low);
    vec3 rest = p, laid = p; vec4 laidQ = vec4(0., 0., 0., 1.);
    if (sat.x > 0.) {
      /* sitting: the front of the skirt lies over the thighs and hangs from the knees, its back hangs behind to the floor */
      turnQ = vec4(0., 0., 0., 1.);
      if (d > 0.) {
        float w = smoothstep(-.1, .5, -p.z / max(length(p.xz), .001)), l = .385 * s, a = min(d, l), h = d - a, low0 = sat.x + .015;
        vec3 lap = vec3(p.x, J.y + .092 * s - .17 * a - h + skin.z, max(p.z, -.085 * s) - a - .02 * s * smoothstep(0., .12, h));
        q = mix(vec3(p.x, max(p.y, low0), p.z), vec3(lap.x, max(lap.y, low0), lap.z), w);
        float m = .7 * w * (1. - smoothstep(l - .05 * s, l + .05 * s, d)); turnQ = vec4(sin(m), 0., 0., cos(m));
      }
      p = q + vec3(P.x, -sat.x, P.z); laid = p; laidQ = turnQ;
    }
    if (low < .999) {
      p = rest;
      /* below the hips the cloth hangs straight down, whichever hip bears */
      turnQ = qPart(qp, normalize(vec4(0., qp.y, 0., qp.w)), smoothstep(.95, .62, p.y / s));
      p = P + qTurn(turnQ, p - J);
      /* on the knees the hem lies on the ground about them */
      float under = .012 * s - p.y; if (under > 0.) { p.y = .012 * s + .02 * s * fract(p.x * 23.); p.xz *= 1. + .35 * under / s; }
      float z = p.z;
      p.z = drape(p, z, boneAt(f, 28).xyz, boneAt(f, 31).xyz, boneAt(f, 34).xyz, s, skin.z);
      p.z = drape(p, z, boneAt(f, 37).xyz, boneAt(f, 40).xyz, boneAt(f, 43).xyz, s, skin.z);
      if (low > 0.) { p = mix(p, laid, low); turnQ = qPart(turnQ, laidQ, low); }
    }
  } else p = limbed(p, f, kind == ${KIND.lid} || kind == ${KIND.lip} ? vec3(${skinCode(2, 0)}., 0., 0.) : vec3(kind == ${KIND.skirt} ? skin.x - ${256 * KIND.skirt}. : skin.x, skin.yz), s, own, sat, turnQ);
  return p;
}`;
const POSE_GLSL = /* glsl */ `
uniform vec4 uPlace[${MAX_FIGURES}];   // x, z, heading, depth in water (m)
uniform vec4 uMove[${MAX_FIGURES}];    // pose, phase, walking (0..1), shown (0..1)
attribute float aFig; attribute vec3 aSkin;
${BONES_GLSL}${CLOTHED_GLSL}
vec3 deform(vec3 p, out vec4 turnQ){
  int f = int(aFig + .5);
  vec4 place = uPlace[f], mv = uMove[f], own = boneAt(f, ${3 * BONES}), sat = boneAt(f, ${3 * BONES + 1});
  if (mv.w <= 0.) { turnQ = vec4(0., 0., 0., 1.); return vec3(place.x, -place.w, place.y); }
  /* a hat in the hand that took it off (H-20) */
  if (sat.w > 0. && (int(aSkin.x + .5) >> 8) == ${KIND.hat}) { turnQ = boneAt(f, ${3 * BONES + 2}); p = boneAt(f, ${3 * BONES + 3}).xyz + qTurn(turnQ, p); }
  /* own.y: the height; drawn below zero while the figure's detailed head is drawn (P-13) */
  else p = clothed(p, f, aSkin, abs(own.y), vec4(own.x, boneAt(f, ${3 * BONES + 3}).w, own.zw), sat, turnQ);
  vec4 h = vec4(0., sin(place.z * .5), 0., cos(place.z * .5));
  turnQ = qMul(h, turnQ);
  return qTurn(h, vec3(p.x, p.y - place.w, p.z)) + vec3(place.x, 0., place.y);
}`;

export interface BuiltPeople {
  mesh: THREE.Mesh;
  /** place the figures at the scene's second `t`, showing only those in the space `space` (and outdoor ones seen from a yard) */
  update(t: number, space: string, visibleSpaces: Set<string>): void;
  /** P-13: makes every detailed head at once, not when the eye first comes near (the stand, the tests) */
  fineNow(): void;
  /** P-15: the cloth of figure `i` is wet up to `line` (m over its soles, of a figure at rest 1.7 m tall; 0: dry), as by a wade or a rain (wet.ts) */
  wet(i: number, line: number): void;
  dispose(): void;
}

/** V-8: how far the mouth is open, 0 … 1: one who sings, by the song; one who speaks, by phrases with a rest between them, syllable after syllable;
 *  each by their own time. The words themselves are not shaped: no source gives their sound. */
const SPEAKS: Partial<Record<Act, number>> = { talk: 0.75, argue: 0.85, shout: 1, laugh: 0.9, 'read-aloud': 0.8, sell: 0.8, sing: 0.95 };
export function mouthAt(f: Figure, t: number, now: Now | null, me: number): number {
  const s = singing(f.id), loud = Math.max(now ? (SPEAKS[now.doing.act] ?? (now.doing.says ? 0.7 : 0)) * now.k : f.pose === 'talk' && !f.part ? 0.75 : 0);
  if (s < 0.01 && !loud) return 0;
  /* a vowel is held longer in a song than in a talk */
  const syllable = (rate: number, salt: number): number => { const x = t * rate + me * salt, n = Math.floor(x), u = x - n; return (0.22 + 0.78 * Math.sin(Math.PI * u) ** 0.8) * (0.4 + 0.6 * own01(me + 0.37 * n + salt)); };
  const sung = s > 0.6 ? (s - 0.6) / 0.4 * (0.35 + 0.65 * syllable(1.9, 1.3)) : 0;
  const phrase = ease(Math.sin(t * (0.8 + 0.3 * own01(me + 5.3)) + me * 2.1), -0.6, -0.15);
  return Math.max(sung, loud * phrase * syllable(3.6 + 0.8 * own01(me + 7.7), 2.7));
}
/** how near a figure is drawn in full (m) */
const NEAR = 9;
/** P-15: head cloths that frame the face (a detailed head's sides go under them) */
/** P-15: a detailed head to be made: in one go, or its source first (`prepare`) and the rest when called */
type Later = (() => THREE.BufferGeometry | null) & { prepare?: () => void; prepared?: () => boolean };
/** the browser's spare time, where it offers it */
const IDLE = (globalThis as { requestIdleCallback?: (f: (d: IdleDeadline) => void, o?: { timeout: number }) => number }).requestIdleCallback?.bind(globalThis);
const HOODS: ReadonlySet<string> = new Set(['hood', 'kerchief', 'bonnet', 'bigshawl', 'shawl', 'ubrus']);
/** P-13: how near (m) the detailed head is drawn, and for how many at most: at 7 m a head is some forty pixels high on a full-HD screen */
export const FINE = 7, FINE_MOST = 6;
/** within this of the eye (m, on the floor plan) a figure thins out, and at 40 % of it is gone from the eye's sight (A-22) */
export const CAM_CLEAR = 0.55;
/** The figures of a scene as the builder draws them: a historical person keeps the id of the record (the same man in every scene, at the
 *  record's height); anyone else is that scene's own, so the «soldier» of Pskov and the «soldier» of the Winter Palace are two men, not one
 *  face met twice (P-5). */
export const inScene = (scene: string | undefined, figures: readonly Figure[]): Figure[] => figures.map((f) => {
  const l = likenessOf(f.id);
  return l ? { ...f, height: l.height } : scene ? { ...f, id: `${scene}/${f.id}` } : f;
});
/** H-26: the people of a space whose floor is not the scene's zero (a palace's upper storey, a garden's lower parterre) stand on that floor: what
 *  follows a figure reads its `depth`, how far its feet are under the zero. The scene's own data are not changed. H-41: a scene that gives a `depth` has given it from the zero, and it is kept (the floor taken
 *  off it a second time had put the people of sixteen scenes a storey too high or too low). */
export const onTheirFloors = (scene: RoomScene): RoomScene => {
  const floors = new Map(scene.spaces.map((s) => [s.id, s.floor ?? 0]));
  return scene.people?.some((f) => floors.get(f.space)) ? { ...scene, people: scene.people.map((f) => (f.depth === undefined && floors.get(f.space) ? { ...f, depth: -floors.get(f.space)! } : f)) } : scene;
};
/** P-17 (Z-8): a man of the armies' shares (peoples.ts) whose scene gives him no height stands at his own: all at one, a rank of grenadiers
 *  read as cast in one mould (Tselorungo: the privates of 1812 from 144 cm to over 181). The scene's own data are not changed. */
export const atTheirHeights = (scene: RoomScene): RoomScene => {
  const own = (f: Figure): boolean => f.height === undefined && !!ARMY[f.dress] && !likenessOf(f.id);
  return scene.people?.some(own) ? { ...scene, people: scene.people.map((f) => (own(f) ? { ...f, height: soldierOf({ id: `${scene.id}/${f.id}`, dress: f.dress })!.height } : f)) } : scene;
};
/** H-38: the same people on a ground of the field engine (field3d/vignettes.ts): its light and air instead of the room's lamps, and the height of the
 *  land under each. `pars` is the GLSL of that light, `main` turns `base` (the stuff's colour, as shown), the normal and the point into the pixel. */
export interface OutOfDoors { uniforms: Record<string, THREE.IUniform>; pars: string; main: string; heightAt(x: number, z: number): number }
/** H-38: the bodies made one by one with a pause between, so that people met on the way never stop the picture; `buildPeople` takes them ready. */
export async function bodiesInTurn(figures: Figure[], o: { year?: number; scene?: string }, pause: () => Promise<unknown>): Promise<THREE.BufferGeometry[][]> {
  const list = inScene(o.scene, figures.slice(0, MAX_FIGURES)), sits = sitsOf(list), out: THREE.BufferGeometry[][] = [];
  for (const share of [1, 0.5]) { const row: THREE.BufferGeometry[] = []; out.push(row);
    for (let i = 0; i < list.length; i++) { row.push(atDetail(share, () => buildFigure(list[i]!, i, list.slice(0, i).filter((g) => g.id === list[i]!.id).length, sits[i]!, o.year))); await pause(); } }
  return out;
}
export function buildPeople(figures: Figure[], o: { year?: number; scene?: string; cold?: boolean; field?: OutOfDoors; bodies?: THREE.BufferGeometry[][]; wet?: boolean } = {}): BuiltPeople | null {
  /* a historical person stands at the height of the record (likeness.ts), the same in every scene */
  const list = inScene(o.scene, figures.slice(0, MAX_FIGURES));
  list.forEach((f, i) => drawnAs.set(figures[i]!, f));
  if (!list.length) return null;
  const sits = sitsOf(list), twins = list.map((f, i) => list.slice(0, i).filter((g) => g.id === f.id).length);
  /* two of each: the full figure near by, a light one farther off and for the shadows */
  const bodies = [1, 0.5].map((share, k) => o.bodies?.[k] ?? atDetail(share, () => list.map((f, i) => buildFigure(f, i, twins[i]!, sits[i]!, o.year))));
  /* P-13: the detailed heads, each made when first wanted (figureIn `fineLater`) */
  const later = bodies[0]!.map((g) => { const f = (g.userData.fineLater as Later | undefined) ?? null; delete g.userData.fineLater; return f; });
  const [geometry, light] = bodies.map((b) => mergeGeometries(b, false)!) as [THREE.BufferGeometry, THREE.BufferGeometry];
  const place = Array.from({ length: MAX_FIGURES }, () => new THREE.Vector4(0, 0, 0, 0));
  const move = Array.from({ length: MAX_FIGURES }, () => new THREE.Vector4(0, 0, 0, 1));
  const ankle = Array.from({ length: 2 * MAX_FIGURES }, () => new THREE.Vector4());
  /* the bones of everyone: a row each (skeleton.ts); the joints at rest are written once */
  const rows = new Float32Array(4 * ROW * list.length), bones = new THREE.DataTexture(rows, ROW, list.length, THREE.RGBAFormat, THREE.FloatType);
  bones.minFilter = bones.magFilter = THREE.NearestFilter; bones.generateMipmaps = false; bones.needsUpdate = true;
  const tall = list.map((f) => THREE.MathUtils.clamp(f.height ?? 1.68, SMALLEST, TALLEST) / 1.7), wide = list.map((f) => (WOMEN.has(f.dress) ? SHOULDER.woman : SHOULDER.man));
  const winter = !!o.cold, people: Person[] = list.map((f) => { const l = likenessOf(f.id), k = l ? looksOfPerson(l, o.year) : looksOf(f), e = DRESSES[f.dress].extras;
    const man = l ? null : soldierOf(f);
    const bear = l?.build && (l.build.stoop || l.build.shoulders || l.build.slump) ? { stoop: l.build.stoop, shoulders: l.build.shoulders, slump: l.build.slump } : man ? { stoop: man.stoop, shoulders: man.shoulders } : undefined;
    return personOf(f, { old: k?.old, stout: k?.stout, woman: WOMEN.has(f.dress), belted: e.includes('belt') || e.includes('sash'), cold: winter, bearing: bear }); });
  const arms = list.map(armsOf);
  const at = busy(list, people, (f) => 0.93 * (f.height ?? 1.68) - (f.pose === 'sit' ? (SEAT * (f.height ?? 1.68)) / 1.7 : 0));
  list.forEach((_, i) => { jointsOf(wide[i]!).forEach((j, k) => rows.set(j.map((x) => x * tall[i]!), 4 * (ROW * i + 3 * k + 2))); rows[4 * (ROW * i + 3 * BONES) + 1] = tall[i]!; });
  /* P-15: how high each figure's cloth is wet (wet.ts): four to a vector, 0 dry */
  const wetLines = Array.from({ length: WET_SLOTS }, () => new THREE.Vector4(0, 0, 0, 0));
  const uniforms = { uPlace: { value: place }, uMove: { value: move }, uAnkle: { value: ankle }, uBones: { value: bones }, uWet: { value: wetLines } };
  const armed = (f: Figure): boolean => DRESSES[f.dress].extras.includes('musket') || hasRifle(f), regard = regards(list, SEAT, armed);
  /* a pose is the figure's for the whole scene: one who carries holds on at a stop, so no limb ever jumps */
  const pose = list.map((f, i) => sits[i] ? sits[i]!.pose : f.pose === 'walk' || f.pose === 'stand' ? (armed(f) ? (f.pose === 'walk' ? SHOULDERED : AT_ORDER) : POSES.stand) : POSES[f.pose]);
  /* a man in breeches or trousers sits with the knees apart, one foot forward of the other; a skirt or a long coat hides the knees */
  const knees = list.map((f): [number, number, number] => {
    const d = DRESSES[f.dress];
    if ((f.pose !== 'sit' && !f.part?.beats.some((b) => b.low === 'sit')) || !(d.hem === 'none' || d.hem === 'hip' || d.extras.includes('tails'))) return [0, 0, 0];
    const k = habit(f.id, 31), step = (n: number): number => { const h = habit(f.id, n); return h < 0.35 ? 0 : h < 0.7 ? 0.26 * h : -0.2 * h; };
    return [step(32), step(33), 0.03 + 0.1 * k];
  });
  const dress = (near: boolean): THREE.MeshStandardMaterial => {
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.3, alphaToCoverage: near && !o.field });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      if (near) Object.assign(shader.uniforms, skinUniforms());
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\n' + POSE_GLSL + CLOTH_VERTEX.pars + '\nvarying float vCamNear;' + (near ? '\nattribute float aFace;\n' + SKIN_VERTEX.pars : '') + '\n' + (o.wet ? WET_VERTEX.pars : WET_VERTEX.dry))
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          vec4 turnQ = vec4(0., 0., 0., 1.); vec3 posed = vec3(0.);
          vCamNear = distance(cameraPosition.xz, (modelMatrix * vec4(uPlace[int(aFig + .5)].x, 0., uPlace[int(aFig + .5)].y, 1.)).xz);
          ${near ? `/* P-13: our own face (aFace 1) gives way to the detailed head (aFace 2) while that is drawn (own.y below zero, set in update) */
          if (vCamNear < ${NEAR.toFixed(1)} && (aFace < .5 || (aFace > 1.5) == (boneAt(int(aFig + .5), ${3 * BONES}).y < 0.))) posed = deform(wetCling(position, aFig, aStuff.x), turnQ);`
            : `if (vCamNear >= ${NEAR.toFixed(1)}) posed = deform(wetCling(position, aFig, aStuff.x), turnQ);`}
          /* one who goes out of the door thins out as one too near the eye does (2.33) */
          float shownK = uMove[int(aFig + .5)].w; if (shownK < 1.) vCamNear = min(vCamNear, ${CAM_CLEAR.toFixed(2)} * (.4 + .6 * shownK));
          objectNormal = qTurn(turnQ, objectNormal);`)
        .replace('#include <begin_vertex>', 'vec3 transformed = posed; ' + CLOTH_VERTEX.main + (o.wet ? '\n' + WET_VERTEX.main : '') + (near ? '\n' + SKIN_VERTEX.main : ''));
      /* what each piece is made of (cloth.ts): the light figure far off has the shine of its stuff, not its folds */
      /* a figure the eye is about to pass through (a walker crossing the way in, board A-22) thins out in a fine stipple and comes back
         as the eye moves on: nobody is taken out of the scene, the eye just never sees the inside of a head */
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + (near ? '#define CL_RIBBONS\n' : '') + clothPars(near) + '\nvarying float vCamNear;\n' + (o.wet ? WET_FRAGMENT.pars : '') + (near ? '\n' + SKIN_FRAGMENT.pars : ''))
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          if (vCamNear < ${CAM_CLEAR.toFixed(2)}) {
            float keep = smoothstep(${(CAM_CLEAR * 0.4).toFixed(2)}, ${CAM_CLEAR.toFixed(2)}, vCamNear);
            float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (n > keep * 1.1 - 0.1) discard;
          }`)
        /* (the field draws its own last line, whose alpha is not the coverage: there a strand is whole or none) */
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + clothColor(near, NEAR) + (near && o.field ? '\nif (diffuseColor.a < .5) discard;' : '') + (o.wet ? '\n' + WET_FRAGMENT.color(near) : '') + (near ? '\n' + SKIN_FRAGMENT.color : ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + CLOTH_ROUGH + (near ? '\n' + SKIN_FRAGMENT.rough : '') + (o.wet ? '\n' + WET_FRAGMENT.rough : ''))
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + CLOTH_METAL)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + clothNormal(near) + (near ? '\n' + SKIN_FRAGMENT.normal : ''))
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + CLOTH_EDGE);
      if (o.field) {
        Object.assign(shader.uniforms, o.field.uniforms);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOnField;').replace('#include <project_vertex>', '#include <project_vertex>\nvOnField = (modelMatrix * vec4(transformed, 1.)).xyz;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOnField;\n' + o.field.pars)
          .replace('#include <opaque_fragment>', `{ vec3 base = pow(clamp(diffuseColor.rgb, 0., 1.), vec3(1. / 2.2)), n = inverseTransformDirection(normal, viewMatrix), w = vOnField;
            ${o.field.main} }`).replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '');
      }
    };
    material.customProgramCacheKey = () => `room-people-${near ? 'near' : 'far'}${o.field ? '-field' : ''}${o.wet ? '-wet' : ''}`;
    if (o.field) material.fog = false;
    return material;
  };
  const mesh = new THREE.Mesh(geometry, dress(true)), far = new THREE.Mesh(light, dress(false));
  far.name = 'Люди вдали'; far.frustumCulled = false; far.receiveShadow = true; far.renderOrder = -4;
  mesh.add(far);
  mesh.name = 'Люди';
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  /* their shadows: laid into the sun's map before the ground is drawn, so the people are drawn first after the sky */
  const shade = buildShade(light, uniforms, POSE_GLSL, list.length, MAX_FIGURES);
  mesh.add(shade.spots);
  mesh.renderOrder = -4;
  /* P-13 (lane D's advice, board D-62): the detailed heads are drawn for the few nearest to the eye only, each its own small geometry under
     the same material, so that its points cost nothing while it is not drawn; each is made when the eye first comes near, or before in the
     browser's spare time. The eye is read as the people are drawn, and the choice is made at the next update, for every pass of that frame. */
  const finer: (THREE.Mesh | null)[] = list.map(() => null), eye = new THREE.Vector3(), look = new THREE.Vector3(), at0 = new THREE.Vector3();
  let seenEye = false, spare = false, gone = false;
  /* the first half of a head (its source) in one moment, the rest in another; `whole`: both at once */
  const makeFine = (i: number, whole = true): THREE.Mesh | null => {
    const half = later[i] as (Later | null);
    if (!whole && half?.prepare && half.prepared && !half.prepared()) { half.prepare(); return null; }
    const make = later[i]; later[i] = null;
    const g = make ? make() : null;
    if (!g || gone) { g?.dispose(); return null; }
    const m = new THREE.Mesh(g, mesh.material);
    m.name = 'Лицо вблизи'; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = -3; m.visible = false;
    m.layers.mask = mesh.layers.mask;
    mesh.add(m); finer[i] = m;
    return m;
  };
  /* how far (m, on the plan) from the eye one of those with a detailed head is, or Infinity if not to be drawn now */
  const placeOf = (i: number): THREE.Vector3 => at0.set(place[i]!.x, 0, place[i]!.y).applyMatrix4(mesh.matrixWorld);
  const fineDistance = (i: number, held: boolean): number => {
    if (!finer[i] && !later[i] || move[i]!.w <= 0) return Infinity;
    const p = placeOf(i), dx = p.x - eye.x, dz = p.z - eye.z, d = Math.hypot(dx, dz), lx = look.x, lz = look.z, ll = Math.hypot(lx, lz);
    /* behind the eye it needs none; a little farther kept than taken, so that a head never flickers at the edge */
    if (d > 1.5 && ll > 0.2 && (dx * lx + dz * lz) / (d * ll) < -0.15) return Infinity;
    return d < FINE + (held ? 0.6 : 0) ? d : Infinity;
  };
  const chooseFine = (): void => {
    if (!seenEye) return;
    const by = list.map((_, i) => [fineDistance(i, !!finer[i]?.visible), i] as const).filter(([d]) => d < Infinity).sort((a, b) => a[0] - b[0]).slice(0, FINE_MOST);
    const want = new Set(by.map(([, i]) => i));
    /* at most one made in a frame, the nearest first; P-15: in a browser none in a frame at all, all in its spare time (below), each in two
       halves, so that walking up to a group never costs a frame of 50 ms (the plain head is seen for those few frames) */
    const next = by.find(([, i]) => !finer[i]);
    if (next && !IDLE) makeFine(next[1]);
    finer.forEach((m, i) => { const on = !!m && want.has(i), k = 4 * (ROW * i + 3 * BONES) + 1; if (m) m.visible = on; rows[k] = on ? -Math.abs(rows[k]!) : Math.abs(rows[k]!); });
    if (!spare) { spare = true; aheadOfTime(); }
  };
  /* the rest made in the browser's spare time, the nearest to the eye first */
  const aheadOfTime = (): void => {
    const idle = IDLE ? (f: (d?: IdleDeadline) => void) => IDLE(f, { timeout: 160 }) : (f: () => void) => setTimeout(f, 60);
    const one = (deadline?: IdleDeadline): void => {
      if (gone) return;
      /* (a half takes some 12 ms: begun only with that much spare time left, or when the browser has had none for a while) */
      if (deadline && !deadline.didTimeout && deadline.timeRemaining() < 11) { idle(one); return; }
      let best = -1, bd = Infinity;
      later.forEach((f, i) => { if (!f) return; const p = placeOf(i), d = Math.hypot(p.x - eye.x, p.z - eye.z); if (d < bd) { bd = d; best = i; } });
      if (best < 0) return;
      makeFine(best, false);
      idle(one);
    };
    idle(one);
  };
  mesh.onBeforeRender = (renderer, scene, camera) => {
    if (camera) { camera.getWorldPosition(eye); camera.getWorldDirection(look); seenEye = true; }
    if (!o.field) shade.cast(renderer, scene);
  };
  const doffs = list.map((f) => (f.part ? doffOf(f, o.year ?? 0, o.scene) : null)), greet = createGreetings(o.year ?? 0, o.scene), grips = list.map((_, i) => gripOf(TO_CAP.right!, tall[i]!, wide[i]!));
  return {
    mesh,
    update(t, space, visibleSpaces) {
      list.forEach((f, i) => {
        const shown = f.space === space || visibleSpaces.has(f.space) ? shownAt(f, t) : 0, seen = shown > 0, me = (i * 7.31) % 11, s = tall[i]!, row = 4 * ROW * i, own = row + 12 * BONES;
        const p = gaitAt(f, t);
        place[i]!.set(p.x, p.z, p.heading, (f.depth ?? 0) - (o.field?.heightAt(p.x, p.z) ?? 0));
        move[i]!.set(pose[i]!, me, p.walking, shown);
        ankle[2 * i]!.set(...p.ankles[0]); ankle[2 * i + 1]!.set(...p.ankles[1]);
        if (!seen) return;
        /* 2.35: a story lets them sit down, kneel and get up */
        const moves = risesOf(f) ? lowAt(f, t) : null;
        const knee = moves ? moves.kneel > 0 : kneels(f), low = moves ? moves.sit > 0 : f.pose === 'sit' || f.pose === 'write' || f.pose === 'row', down = low ? (f.pose === 'row' ? THWART : SEAT) * s * (moves ? moves.sit : 1) : 0;
        /* H-25: whoever bows in a story takes the hat off for it, as the sources of the scene have it, and puts it on again */
        const does = at(i, t), bare = doffs[i] && doffs[i] !== 'bow' ? bareAt(f, t) : null, hat = f.part && does?.doing.act === 'bow' ? doffs[i]! : null, now = hat || (bare && does?.doing.act === 'bow') ? { ...does!, laid: [] } : does, moment = { t, gait: p, look: regard(i, t), me }, held = !moves ? stanceOf(f, people[i]!, moment, arms[i], sits[i], now) : moves.sit >= 1 ? stanceOf(f, people[i]!, moment, arms[i], sits[i], now, 'sit') : stanceOf(f, people[i]!, moment, arms[i], null, now, 'stand');
        if (moves && moves.sit > 0 && moves.sit < 1) {
          /* half way: the back goes over the feet, the hands leave the lap or come back to it */
          const seated = stanceOf(f, people[i]!, moment, arms[i], sits[i], null, 'sit').stance, k = moves.sit;
          held.stance = leaning(held.stance, seated, k); held.stance.lean += 1.5 * k * (1 - k);
          held.over.unshift({ gesture: { right: seated.right, left: seated.left }, k });
        } else if (moves && moves.kneel > 0 && moves.kneel < 1) held.stance.lean += 0.7 * moves.kneel * (1 - moves.kneel);
        /* F-35: the hand that answers the viewer, over whatever the hands were doing (greetings.ts) */
        const greets = bare ? bared(bare.since, bare.left) : hat ? answer(hat, beatAt(f, t)!.since) : p.walking > 0.5 ? null : greet(f, t); if (greets) held.over.push(...greets.over);
        let st = held.stance;
        /* V-8: the breath drawn in before the line: the shoulders and the chest go up while the voice is coming */
        const comes = singing(f.id); if (comes > 0 && comes < 1) st = { ...st, shrug: st.shrug + 0.05 * comes * (1 - comes), lean: st.lean - 0.12 * comes * (1 - comes) };
        for (const { gesture: g, k } of held.over) if (g.body) st = leaning(st, { ...st, ...Object.fromEntries(Object.entries(g.body).map(([key, v]) => [key, st[key as 'lean'] + v])) }, k);
        const seat: Seat | undefined = knee ? { down: KNEEL * s, feet: [0, 0], apart: 0.05, kneel: true, ...(moves && moves.kneel < 1 ? { k: moves.kneel } : {}) } : low ? { down: moves ? SEAT * s : down, feet: [knees[i]![0], knees[i]![1]], apart: knees[i]![2], ...(moves && moves.sit < 1 ? { k: moves.sit } : {}) } : undefined, b = bonesOf(st, p, s, wide[i]!, seat);
        for (const { gesture: g, k } of held.over) { if (g.left) led(b, -1, g.left, k, s, wide[i]!, st.shrug); if (g.right) led(b, 1, g.right, k, s, wide[i]!, st.shrug); }
        layOut(b, rows, row);
        const off = greets?.off ?? 0;
        if (off > 0) { const h = hatOf(b, grips[i]!, s, off); rows.set(h.q, own + 8); rows.set(h.t, own + 12); }
        rows[own + 7] = off; rows[own + 15] = mouthAt(f, t, now, me);
        /* the lids fall for a moment every few seconds, sometimes twice */
        const c = t * (0.9 + 0.2 * own01(me + 0.3)) + me, r = ((c / (3.1 + 1.7 * own01(me + 0.9))) % 1) * 4, twice = own01(me + Math.floor(c / 9)) >= 0.6 ? 1 - Math.abs(r - 0.27) / 0.06 : 0;
        rows[own] = ease(Math.max(1 - Math.abs(r - 0.07) / 0.06, twice), 0, 0.6); rows[own + 4] = down; rows[own + 5] = now ? now.n + 1 : 0; rows[own + 6] = now ? ease(now.k, 0.45, 0.85) : 0;
      });
      chooseFine();
      bones.needsUpdate = true;
    },
    fineNow() { later.forEach((f, i) => { if (f) makeFine(i); }); },
    wet(i, line) { if (i >= 0 && i < list.length) wetLines[i >> 2]!.setComponent(i & 3, Math.max(0, line)); },
    dispose() { gone = true; shade.dispose(); bones.dispose(); for (const m of finer) m?.geometry.dispose(); for (const m of [mesh, far]) { m.geometry.dispose(); m.material.dispose(); } },
  };
}
