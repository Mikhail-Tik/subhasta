/* field3d/when.ts — what a film's header may say of a scene's time: only what the record knows. (Cyrillic words: no \b.)

   A phase of the record carries its clock and its day for the film to run on, but where the source names no day (its label
   says so: «август 1812 г., … дня Сталь не называет», «конец 1810 г.; день и час не названы», a day the readings do not agree
   on) the header shows the month and year alone, without a number or a clock; where the day is named but not the hour
   («24 марта (5 апреля) 1812 г.; час не назван», «день», «весь день», «день склонялся к вечеру») it shows the day without a
   clock; otherwise the day and the clock. */
import type { BattlePhase } from '../types/chronoglobe';

export type Known = 'month' | 'day' | 'hour';

const NO_DAY = /(дн[яеь]|день|дат[ауы])[^;]*\sне\s+(назван|называ|указ|совпа)|день и час не назван|по второму прочтению|в прочтениях не совпал/;
const NO_HOUR = /час\S*\s+не\s+(назван|указан)|^\s*(весь\s+)?день(?![а-яё])|день склонялся|^\s*(утро|вечер|ночь)(?![а-яё])/;

/** What the record knows of a phase's time, by its label. */
export function knownOf(p: Pick<BattlePhase, 'timeLabel'>): Known {
  const t = (p.timeLabel ?? '').toLowerCase().trim();
  if (!t) return 'hour';
  if (NO_DAY.test(t)) return 'month';
  if (NO_HOUR.test(t) && !/\d{1,2}[:.]\d{2}|\d{1,2}\s*час/.test(t)) return 'day';
  return 'hour';
}

/** The month and year the header shows when no day is named: the label's own words when they name them («август 1812 г.»,
 *  «конец 1810 г.»), else the month of the film's day. */
export function monthText(p: Pick<BattlePhase, 'timeLabel'>, fallback: string): string {
  const head = (p.timeLabel ?? '').split(/[;,(]/)[0]!.trim();
  return /\d{4}\s*г\./.test(head) ? head : fallback;
}
