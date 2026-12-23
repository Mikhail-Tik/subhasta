/* The scene's stamp (C-19, 23 Dec 2026, the author's rule «впечатляем картиной и повествованием»): a caption that opens with
   its own day and place — «18 (30) марта 1814 года, Бельвиль. Русские взяли…» — reads like a register. The film sets that
   opening apart as a small line over the words, the way a film writes its place and date, and the words begin with what
   happens. Nothing is dropped: the stamp is the editor's own words, in the editor's own style of the date. */
const MONTH = '(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)';
const DAY = '\\d{1,2}(?:–\\d{1,2})?';
const OPENING = new RegExp(
  `^((?:${DAY} )?(?:${MONTH} )?(?:\\(${DAY}(?: ${MONTH})?\\) )?(?:${MONTH} )?\\d{4} года?)(?:, ([^.«»]{2,60}?))?\\. (?=[А-ЯЁ«])`,
);

export interface Stamped { stamp: string; text: string }

/** «18 (30) марта 1814 года, Бельвиль. Русские…» → stamp «Бельвиль · 18 (30) марта 1814 года», text «Русские…». */
export function splitStamp(caption: string): Stamped {
  const m = OPENING.exec(caption);
  if (!m) return { stamp: '', text: caption };
  const when = m[1]!, where = m[2]?.trim();
  return { stamp: where ? `${where[0]!.toUpperCase()}${where.slice(1)} · ${when}` : when, text: caption.slice(m[0].length) };
}
