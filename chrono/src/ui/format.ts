/* ui/format.ts — numbers as a Russian page writes them. */
const NBSP = '\u00a0', THIN = '\u202f';

/** 422000 → «422 000», with a space that does not break. */
export const men = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, THIN);
/** «55,53° с. ш. 35,82° в. д.» */
export function coords(lat: number, lng: number): string {
  const f = (v: number): string => Math.abs(v).toFixed(2).replace('.', ',');
  return `${f(lat)}°${NBSP}${lat >= 0 ? 'с.' : 'ю.'}${NBSP}ш. ${f(lng)}°${NBSP}${lng >= 0 ? 'в.' : 'з.'}${NBSP}д.`;
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
export const roman = (n: number): string => ROMAN[n] ?? String(n);

/** A line set as a Russian page sets it: a dash never opens a line («сражение — в» keeps the dash with the word before it),
    a one-letter word («в», «к», «с», «и»…) never ends one, an initial stays with its name. */
export const tie = (s: string): string =>
  s.replace(/ ([—–])/g, `${NBSP}$1`).replace(/(?<=^|[\s(«„"])([вВкКсСуУоОиИаАяЯ]) /g, `$1${NBSP}`)
    /* an initial never parts from the name: «М. И. Кутузов», «М. Ней» */
    .replace(/(?<=(?:^|[\s(«„"])[А-ЯЁA-Z]\.) (?=[А-ЯЁA-Z])/g, NBSP)
    /* A-10: an era's mark is one word, «до н. э.», «н. э.» */
    .replace(/(?<=(?:^|[\s(«„"])до) (?=н\.)/g, NBSP).replace(/(?<=(?:^|[\s(«„"\u00a0])н\.) (?=э\.)/g, NBSP)
    /* a number keeps its unit and its year's mark: «1812 г.», «1812–1814 гг.», «15,1 см», «27 м», «12 км», «3 кг», «XIX в.», «XVIII вв.» */
    .replace(/(?<=\d) (?=(?:гг?|см|мм|м|км|кг|т|л)\.?(?![А-Яа-яЁё]))/g, NBSP).replace(/(?<=(?:^|[\s(«„"\u00a0–—-])[IVXL]+) (?=вв?\.)/g, NBSP)
    /* a sign and its number: «№ 48», «§ 5» */
    .replace(/([№§]) (?=\d)/g, `$1${NBSP}`);
