/* klass/html.ts — маленькие помощники разметки: неразрывные пробелы и формы слов. */
const NB = '\u00a0';
/** Короткое слово держится следующего, число — своей единицы, тире — предыдущего слова. */
export function nb(s: string): string {
  const glue = (x: string): string => x.replace(/(^|[\s(«])([А-Яа-яЁё]{1,2}) (?=\S)/g, `$1$2${NB}`);
  return glue(glue(s)).replace(/ ([—–])/g, `${NB}$1`).replace(/(\d) (?=[а-яё%°×:+·=])/g, `$1${NB}`).replace(/([×:+·=№]) (?=\d)/g, `$1${NB}`).replace(/([А-Я]\.) (?=[А-Я])/g, `$1${NB}`)
    .replace(/\) (?=[:=] ?\d|[:=]\u00a0)/g, `)${NB}`).replace(/(\d) (?=\(\d)/g, `$1${NB}`).replace(/ (же|ли|бы)(?=[\s?.,])/g, `${NB}$1`).replace(/(всего) (?=\d)/g, `$1${NB}`);
}
export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Текст на экран. */
export const t = (s: string): string => esc(nb(s));
export const plural = (n: number, one: string, few: string, many: string): string =>
  n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many;
export const count = (n: number, one: string, few: string, many: string): string => `${n}${NB}${plural(n, one, few, many)}`;
