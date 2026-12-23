/* The first paragraph of a page in the reading room (C-19, the author's rule of 23 Dec 2026): a sentence or two that read at a
   glance, and the rest one press deeper, under «Подробнее». Nothing is cut: the whole text is there, only in two steps. */

/** Splits a text after its first sentences: about one line and a half of reading, never inside an initial («Н. Н. Раевский»),
    an abbreviation («ст. ст.», «г.», «т. е.») or a quote. */
export function leadOf(text: string, want = 140, most = 280): { lead: string; rest: string } {
  const t = text.trim();
  if (t.length <= most) return { lead: t, rest: '' };
  const ends: number[] = [];
  const re = /[.!?…]»?(?=\s+[«(„"]?[А-ЯЁA-Z0-9])/g;
  let m: RegExpExecArray | null, open = 0, last = 0;
  while ((m = re.exec(t))) {
    const before = t.slice(last, m.index);
    for (const ch of before) { if (ch === '«') open++; else if (ch === '»') open = Math.max(0, open - 1); }
    last = m.index;
    const word = /(\S+)$/.exec(t.slice(0, m.index + 1))?.[1] ?? '';
    if (open > 0) continue;
    if (/^[А-ЯЁA-Z]\.$/.test(word)) continue;                                   // an initial
    if (/^(?:г|гг|ст|т|е|см|с|ок|им|кн|гр|ген|св|н|вв|тыс|млн|руб|коп|№)\.$/i.test(word)) continue;   // an abbreviation
    ends.push(m.index + m[0].length);
  }
  const cut = ends.find((e) => e >= want && e <= most) ?? ends.filter((e) => e <= most).pop();
  if (!cut || t.length - cut < 60) return { lead: t, rest: '' };
  return { lead: t.slice(0, cut).trim(), rest: t.slice(cut).trim() };
}
