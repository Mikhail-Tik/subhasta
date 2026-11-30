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
