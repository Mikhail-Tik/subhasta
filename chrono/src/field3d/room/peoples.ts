/* field3d/room/peoples.ts — P-17 (Z-8): the people of the two armies of 1812, one man drawn from their shares by a figure's id.
   The shares are peoples.generated.json (tools/gen_peoples.py from data/research/armies-1812/demography.json): for the Russian
   privates the descriptions of the service lists of 1812 counted by Tselorungo (2017: the ages, the heights, the face, the eyes, the
   hair, the nose, read on the pages' images); for the French the decrees and Bardin (1813) where they speak, else our reconstruction,
   as the table marks each. A man is drawn once and is the same at every visit: his years, his height, his skin, his eyes, his hair, his
   nose, whether he wears a moustache, whether the campaign has made him lean, and his stubble. Only the dresses below have shares; any
   other figure keeps the traits of people.ts and figure.ts. The shares are a people's, not a type: no feature is drawn from where a man
   was born (Z-8: «Доли внешности не выводятся из народности»). */
import P from './peoples.generated.json';
import { habit } from './gait';
import type { Dress } from '../../types/sandbox';

export type Side = 'russia' | 'france';
export type Arm = 'grenadier' | 'gunner' | 'guard-grenadier';
/** the dresses the shares are for: the Russian grenadier (in his coat or his greatcoat) and the gunner of the Guard horse artillery;
 *  the grenadier of the Old Guard */
export const ARMY: Partial<Record<Dress, { side: Side; arm: Arm }>> = {
  'grenadier-1812': { side: 'russia', arm: 'grenadier' }, 'grenadier-coat-1812': { side: 'russia', arm: 'grenadier' },
  'guard-horse-gunner-1812': { side: 'russia', arm: 'gunner' }, 'fr-guard-grenadier': { side: 'france', arm: 'guard-grenadier' },
};
export interface Soldier {
  /** years of age, and the height in metres */
  years: number; height: number;
  /** the clerk's word for the face (fair_clear, swarthy, pockmarked, round_face, long_face, other), the eyes, the hair, the nose */
  complexion: string; eyes: string; hair: string; nose: string;
  /** a moustache; lean from the campaign; a day's to three days' stubble (0: shaven) */
  moustache: boolean; lean: boolean; stubble: number;
  /** [Р] the body: the chest broader (+) or narrower (−), −0.6 … 0.8; a belly, 0 … 0.5, on the older only; the shoulders let down
   *  (metres, negative: lower); a stoop of the back, 0 … 0.07; how the hat sits, tipped to a side and forward (radians) */
  chest: number; belly: number; shoulders: number; stoop: number; tilt: [number, number];
}

type Shares = Record<string, number>;
/** a key by its share (the shares need not add to 100) */
export function pick(shares: Shares | readonly number[], u: number): string {
  const all = Object.entries(shares).filter(([, x]) => x > 0), sum = all.reduce((s, [, x]) => s + x, 0);
  let at = u * sum;
  for (const [k, x] of all) { if (at < x) return k; at -= x; }
  return all[all.length - 1]![0];
}
/** a normal draw from two uniform ones */
const normal = (u: number, v: number): number => Math.sqrt(-2 * Math.log(Math.max(1e-6, u))) * Math.cos(2 * Math.PI * v);

const R = P.russia, F = P.france;
/* [Р] grenadiers were picked from the privates «не взирая на рост», for their conduct and bravery (Finland regiment, 1906, p. 158):
   none of them under 19; the French Old Guard asked five years' service and two campaigns, so 24 and older */
const RU_AGE = { bands: R.age.bands.slice(1), privates: R.age.privates.slice(1) };
const FR_GUARD_AGE = { bands: [[24, 28], [29, 33], [34, 38], [39, 45]], shares: [30, 35, 25, 10] };
/* [Р] the French have no counted complexion: the same scale as the Russians', the pockmarked at their 12 % */
const FR_COMPLEXION: Shares = { fair_clear: 73, swarthy: 15, pockmarked: 12 };

/** The man a figure of these dresses is, by its id; null for any other dress. */
export function soldierOf(fig: { id: string; dress: Dress; years?: number }): Soldier | null {
  const army = ARMY[fig.dress];
  if (!army) return null;
  const u = (k: number): number => habit(fig.id, 700 + k), ru = army.side === 'russia';
  const age = ru ? RU_AGE : { bands: FR_GUARD_AGE.bands, privates: FR_GUARD_AGE.shares };
  // Object.entries already yields the string indices of the age bands in order.
  const band = Number(pick(age.privates, u(1))), [a, b] = age.bands[band]!;
  // Figure.years (2.25) takes precedence over a draw from the age bands.
  const years = fig.years ?? (a! + (b! - a! + 1) * u(2));
  /* [Р] heights: the Russian grenadier 170 ± 5, the gunner of the horse artillery 167 ± 3 (the rule 164,5–169), the Old Guard's grenadier
     176 ± 3,5 (the Guard's line infantry was to be of 1,76 m) */
  const g = R.height.generator, [mean, sd] = army.arm === 'grenadier' ? [g.grenadiers.mean, g.grenadiers.sd] : army.arm === 'gunner' ? [167, 3] : [176, 3.5];
  const height = Math.max(1.55, Math.min(1.9, (mean + sd * Math.max(-2.2, Math.min(2.2, normal(u(3), u(4))))) / 100));
  const complexion = pick(ru ? R.complexion.shares : FR_COMPLEXION, u(5));
  const eyes = pick(ru ? R.eyes.shares : F.appearance.eyes, u(6)), hair = pick(ru ? R.hair.shares : F.appearance.hair, u(7));
  const nose = pick(R.nose.shares, u(8));
  /* moustaches: the Russian grenadiers and the non-commissioned 90 %, a private over 22 60 %, a recruit 15 %; the French grenadiers
     95 % (Bardin: «Les seuls grenadiers porteront des moustaches»); all [Р] but Bardin's rule */
  const share = ru ? (army.arm === 'grenadier' ? R.moustache.grenadiers_nco : years > 22 ? R.moustache.privates_over_22 : R.moustache.recruits) : F.moustache.grenadiers;
  /* [Р] by 7 September: lean from hunger and the march, three in ten Russians and five in ten French; a day's to three days' stubble on
     half, the Guards shaven */
  const lean = u(10) < (ru ? 0.3 : 0.5), stubble = army.arm === 'guard-grenadier' ? 0 : u(11) < 0.5 ? 0.35 + 0.6 * u(12) : 0;
  /* [Р] the body by the years and the lean, each its own: men of one height stand in a rank as men of one build only on a print */
  const chest = (lean ? -0.6 : -0.2) + (lean ? 0.6 : 1) * u(13), belly = lean || years < 34 ? 0 : 0.5 * u(14) * Math.min(1, (years - 34) / 12);
  const shoulders = -0.012 * u(15) + 0.004 * u(16), stoop = years > 38 ? 0.07 * u(17) * Math.min(1, (years - 38) / 10) : 0.015 * u(17);
  const tilt: [number, number] = [0.07 * (u(18) - 0.5), 0.05 * (u(19) - 0.4)];
  return { years, height, complexion, eyes, hair, nose, moustache: u(9) < share, lean, stubble, chest, belly, shoulders, stoop, tilt };
}

/** the colours of the clerks' words: the hair (русые, тёмно-русые, светло-русые, чёрные, рыжие, седые; the French chestnut, dark, fair, red) */
export const HAIR: Record<string, number> = {
  rusy: 0x6a5137, dark_rusy: 0x45311f, light_rusy: 0x927553, black: 0x1c1510, red: 0x8a4a28, other: 0x9a948a,
  chestnut: 0x5a3a22, dark: 0x2a1d14, fair: 0x9c7d4f,
};
/** how fair a hair is, for its freckles */
export const FAIR: Record<string, number> = { light_rusy: 0.6, red: 1, fair: 0.8 };
/** the eyes; grey and blue on one smooth scale (Z-8: the clerks named them each their own way), so a grey eye is drawn between the two */
export function eyeOf(key: string, u: number): number {
  const lerp = (a: number, b: number): number => {
    const t = u, ch = (s: number): number => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  };
  return key === 'grey' ? lerp(0x6a6c68, 0x5c6670) : key === 'blue' ? lerp(0x52687c, 0x627c92) : key === 'brown' ? lerp(0x3a2818, 0x4a3420)
    : key === 'yellowish' ? 0x6a5a30 : key === 'black' ? 0x231a12 : 0x58523e;
}
/** where each share comes from, for the card of a man near by: the clerks' counts are read on the pages, the rest is ours */
export const BASIS = {
  russia: `${R.complexion.source}, с. ${R.complexion.pages}, ${R.eyes.pages}, ${R.hair.pages}, ${R.nose.pages}; возраст с. ${R.age.pages}; рост и усы гренадер — реконструкция`,
  france: 'Усы по Bardin (1813), с. 156; рост гвардии по Législation militaire; волосы, глаза и оспины — реконструкция',
};
