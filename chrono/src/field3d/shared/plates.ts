/* field3d/shared/plates.ts — BOARD L-65: which plate of the album a body of horse wears. The record calls all of it «cavalry» and names the kind in the
   unit's own words («… драгунский и … уланский полки, 4 казачьих полка»): the kind is read from there, and the plate from the plates of that side whose own
   name says the same. The carabiniers are a kind apart (L-133): «La feuille de laiton qui recouvre le plastron distingue» them from the cuirassiers (Musée de l'Armée, inv. 5077 I). A regiment that has a plate of its own wears it; the others wear their kind's as a sample, and the card says so. */
import type { UniformPlate } from '../../types/chronoglobe';

export type HorseKind = 'cuirassier' | 'carabinier' | 'dragoon' | 'hussar' | 'uhlan' | 'chasseur' | 'light';
const WORDS: readonly (readonly [HorseKind, RegExp])[] = [
  ['cuirassier', /кирасир/i], ['carabinier', /карабинер/i], ['dragoon', /драгун/i], ['hussar', /гусар/i], ['uhlan', /улан|шволежер|шеволежер/i], ['chasseur', /конно-?егер|конны[ехй]+ егер/i], ['light', /л[её]гк[а-яё]+ (?:кавалери|конниц)/i],
];
/** The kinds of horse a name speaks of, in its order; the first of them, or null. */
export const horseKinds = (name: string): HorseKind[] => WORDS.map(([kind, word]) => ({ kind, at: name.search(word) })).filter((q) => q.at >= 0).sort((a, b) => a.at - b.at).map((q) => q.kind);
export const horseKind = (name: string): HorseKind | null => horseKinds(name)[0] ?? null;
/* what may stand for a kind of which the album has no plate */
const NEAREST: Record<HorseKind, readonly HorseKind[]> = {
  cuirassier: ['cuirassier', 'carabinier'], carabinier: ['carabinier', 'cuirassier'], dragoon: ['dragoon', 'cuirassier', 'carabinier'], hussar: ['hussar', 'chasseur', 'uhlan'], uhlan: ['uhlan', 'hussar', 'chasseur'], chasseur: ['chasseur', 'hussar', 'uhlan'], light: ['chasseur', 'hussar', 'uhlan'],
};
const guards = (name: string): boolean => /гвард|лейб/i.test(name);
/** the word that names the regiment («Сумской» → «сумск»), where it is not merely the kind's own */
const stem = (name: string): string | null => { const w = /^[А-ЯЁа-яё]+/.exec(name)?.[0]?.toLowerCase().replace(/(?:ой|ый|ий|ая|ое|ие|ые)$/, '') ?? ''; return (w.length >= 5 || w === 'лейб') && !horseKind(w) ? w : null; };

export interface Dress { plate: UniformPlate; own: boolean; /** L-132: the album has no plate of this kind of horse on this side, and the nearest stands for it */ instead?: HorseKind; /** L-133: its plate says nothing of the headdress: whose is worn */ hat?: UniformPlate }
/** The plates of a body of horse by its name, one for each kind it speaks of, in its order: a detachment of dragoons, uhlans and cossacks stands on the
 *  field as dragoons, uhlans and cossacks. `own` — the plate is this very regiment's. */
export function platesOfHorse(unit: { side: string; name: string }, plates: readonly UniformPlate[]): Dress[] {
  const mine = plates.filter((p) => p.side === unit.side && p.drawing.weapon !== 'none' && (/cavalry/.test(p.arm) || horseKind(p.name)));
  const guard = guards(unit.name), name = unit.name.toLowerCase(), out: Dress[] = [];
  const add = (plate: UniformPlate | undefined, own = false, instead?: HorseKind): void => { if (plate && !out.some((d) => d.plate === plate && d.instead === instead)) { const hat = plate.drawing.headgear === 'none' ? NEAREST[horseKind(plate.name) ?? 'light'].map((k) => mine.find((p) => horseKind(p.name) === k && p.drawing.headgear !== 'none')).find(Boolean) : undefined; out.push({ plate, own, ...(instead ? { instead } : {}), ...(hat ? { hat } : {}) }); } };
  const said = horseKinds(unit.name);
  /* the record does not say what horse: the guard's own, else the horse of the line in general, else the heavy */
  if (!said.length) add((guard ? mine.find((p) => guards(p.name)) : undefined) ?? mine.find((p) => p.arm === 'cavalry') ?? mine.find((p) => p.arm === 'heavy-cavalry' && horseKind(p.name) !== 'carabinier') ?? mine.find((p) => p.arm === 'heavy-cavalry') ?? mine[0]);
  for (const kind of said) for (const near of NEAREST[kind]) {
    const list = mine.filter((p) => horseKind(p.name) === near); if (!list.length) continue;
    const own = near !== kind ? undefined : list.find((p) => { const w = stem(p.name); return w ? (guards(p.name) ? guard : name.includes(w)) : false; });
    add(own ?? list.find((p) => guards(p.name) === guard) ?? list[0], !!own, near === kind ? undefined : kind); break;
  }
  if (/каза(?:к|ч)/i.test(unit.name)) add(plates.find((p) => p.side === unit.side && p.arm === 'cossacks'));
  return out;
}
/** Of the plates that name a cuirass only the heavy horse wears it (BOARD C-33: a dragoon's helmet «as the cuirassiers'» is no cuirass). */
export const cuirassed = (p: UniformPlate | null | undefined): boolean => !!p?.drawing.armour && p.arm === 'heavy-cavalry';
/** …and a dragoon dressed after the cuirassiers' plate has their helmet and cut, not their cuirass (L-132). */
export const armoured = (d: Dress): boolean => cuirassed(d.plate) && (!d.instead || d.instead === 'cuirassier' || d.instead === 'carabinier');
