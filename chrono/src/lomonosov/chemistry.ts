/* The sum on the scales. School atomic masses (as the exam's table rounds them); copper burnt through: 2Cu + O₂ = 2CuO. */
export const AR = { Cu: 64, O: 16 } as const;

/** the oxygen that so much copper takes up when it burns through to copper(II) oxide, in whatever unit the copper is given */
export const oxygenFor = (copper: number): number => copper / AR.Cu * AR.O;
/** what lies in the dish when the share `burnt` (0 to 1) of the copper has turned to oxide */
export const massOf = (copper: number, burnt: number): number => copper + oxygenFor(copper) * burnt;

/* His own journal of 1751 weighs in grains and drachms (Полн. собр. соч., т. 2, с. 392–393, 402–403): «пурпура минерального 1 гран,
   фритты 3 драхмы 20 гран». The apothecary's grain is 62.209 mg: 20 grains a scruple, 60 a drachm, 480 an ounce. */
export const GRAIN = .062209;
export const DRACHM = 60;

const de = (n: number, one: string, few: string, many: string): string => {
  const a = n % 100, b = n % 10;
  return a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many;
};
/** 100 → «1 драхма 40 гран» */
export function drachms(grains: number): string {
  const g = Math.round(grains), d = Math.floor(g / DRACHM), r = g - d * DRACHM;
  const a = d ? `${d} ${de(d, 'драхма', 'драхмы', 'драхм')}` : '', b = r || !d ? `${r} ${de(r, 'гран', 'грана', 'гран')}` : '';
  return [a, b].filter(Boolean).join(' ');
}
export const grains = (g: number): string => { const n = Math.round(g); return `${n}\u00a0${de(n, 'гран', 'грана', 'гран')}`; };
/** today's translation, for the sum */
export const grams = (g: number): string => (g * GRAIN).toFixed(2).replace('.', ',') + '\u00a0г';
