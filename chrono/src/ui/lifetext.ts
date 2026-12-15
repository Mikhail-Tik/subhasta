/* ui/lifetext.ts — a person's birth and death as the screen says them (the research's notes stay behind «Источник»). */

/* the months of a date read in French or English, as the research copied it from its source, said in Russian */
const MONTHS: Record<string, string> = {
  janvier: 'января', février: 'февраля', mars: 'марта', avril: 'апреля', mai: 'мая', juin: 'июня', juillet: 'июля', août: 'августа', septembre: 'сентября', octobre: 'октября', novembre: 'ноября', décembre: 'декабря',
  January: 'января', February: 'февраля', March: 'марта', April: 'апреля', May: 'мая', June: 'июня', July: 'июля', August: 'августа', September: 'сентября', October: 'октября', November: 'ноября', December: 'декабря',
};
/** A birth or a death for the screen: the date and the place, without the research's notes of where it was read (they are behind
 *  «Источник»); where sources part, the year and the word that they do. */
export function lifeText(raw: string): string {
  let s = raw;
  s = s.replace(/\s*\([^()]*(?:БРЭ|FN|страниц|источник|в тексте|англ\.|франц\.|по дате)[^()]*\)/g, '');
  s = s.replace(/,\s*в тексте не указано/g, '');
  s = s.replace(/\b(\d{1,2})\s+([A-Za-zéû]+),?\s+(1\d{3})\b/g, (m, d: string, mo: string, y: string) => (MONTHS[mo] ? `${d} ${MONTHS[mo]} ${y}` : m));
  const parted = /\s+—\s+источники расходятся/.exec(s);
  if (parted) { const year = /\b(1[5-9]\d\d)\b/.exec(s)?.[1] ?? ''; s = `${year} (источники расходятся)${s.slice(parted.index + parted[0].length)}`; }
  return s.trim();
}
