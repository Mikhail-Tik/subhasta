/* ui/source.ts — the layer of knowledge under the screen (решение автора проекта 8 декабря 2026 г.).

   On the screen there is only the story: the picture, a title, a short text; a quotation keeps its author and its work. Everything
   a careful reader may want behind a line — the edition and the page, the mark of the reading (V/S/U), the label of how firm the
   fact is, how the hour was read, who translated — is one touch away: a small «Источник» under the line opens the sheet «Источник».
   Any part of the page (the film on the globe or on the ground, a find, a question, a card) puts the button under its line; the
   button sends its note up the page (`cg-source`), and the page opens the sheet. The checks of the cartridge are untouched: only
   what is shown at once changes. */
import type { EraIndex } from '../core/era';
import type { Certainty, Evidence, Provenance, SourceType } from '../types/chronoglobe';

/** What stands behind a line on the screen. */
export interface SourceNote {
  /** what the line is (the sheet's head): a scene's title, a find, a person's stop */
  about?: string;
  provenance: Provenance[];
  /** the hour or the day as the source gives it («до рассвета», «дня Сталь не называет») */
  timing?: string;
  /** how firm the fact is (схема 2.2) */
  evidence?: Evidence;
  /** «упоминается»: where exactly it is mentioned */
  only?: string[];
  /** the line is the editors' translation of a text in another language */
  translated?: boolean;
  /** what else the screen used to say about the line (how a place was set, why a poem stands at this hour) */
  note?: string;
}

export const SOURCE_EVENT = 'cg-source';

export const SOURCE_NAME: Record<SourceType, string> = {
  memoir: 'Воспоминания и письма', archival_doc: 'Документ эпохи', academic_monograph: 'Исследование, справочник', encyclopedia: 'Энциклопедия', web_page: 'Страница музея или портала', fipi_codifier: 'ФИПИ',
  museum_catalog: 'Музей', literary_work: 'Академическое издание', state_standard: 'Программа и стандарт', map_dataset: 'Карта и данные',
};
export const MARK_NAME: Record<Certainty, string> = { V: 'сверено по изданию', S: 'по надёжному изданию', U: 'ещё не сверено' };
const MARK_LONG: Record<Certainty, string> = {
  V: 'сверено по изданию первоисточника',
  S: 'сверено по надёжной вторичной литературе',
  U: 'ещё не сверено (в выпуск такие строки не попадают)',
};
export const EVIDENCE_NAME: Record<Evidence, string> = { documented: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };
const EVIDENCE_LONG: Record<Evidence, string> = {
  documented: 'документ эпохи, два независимых очевидца или вещественное свидетельство',
  mentioned: 'один очевидец, поздний пересказ или художественный текст',
  reconstruction: 'допущение редакции с основанием',
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

/** The work by its own name, without the edition: «Письма русского офицера. М.: Воениздат, 1987» → «Письма русского офицера». */
export function workOf(title: string): string {
  return title.split(' — ')[0]!.split(/\.\s+(?=[А-ЯЁA-Z0-9])/)[0]!.replace(/\s*[(;].*$/, '').replace(/[.,]$/, '').replace(/^[«"„]+|[»"“]+$/g, '').trim();
}
/** Who and what, as a quotation is signed on the screen: «Ф. Н. Глинка · Письма русского офицера». */
export function byline(ix: EraIndex, p: Provenance): string {
  const s = ix.provenance(p);
  return [s.author_or_institution, workOf(s.title)].filter(Boolean).join(' · ');
}
/** A line for the screen without the editors' marks of translation; whether it carried one (the sheet «Источник» says it). */
export function bare(text: string): { text: string; translated: boolean } {
  const re = /\s*\((?:перевод|пер\.) редакции\)/g;
  return re.test(text) ? { text: text.replace(re, '').replace(/\s+([.,;:!?])/g, '$1').trim(), translated: true } : { text, translated: false };
}

/** The containers that are sheets themselves: a «Источник» inside one opens under its line instead of taking the sheet's place. */
const IN_SHEET = '.cg-sheet, .cg-g-inspect, .cg-person-card';

/** The small «Источник» under a line: over the picture it opens the sheet «Источник» (the page hears `cg-source`); inside a sheet
 *  or a card it unfolds under its line, so the sheet stays. */
export function sourceButton(ix: EraIndex, note: SourceNote, text = 'Источник'): HTMLButtonElement {
  const b = el('button', 'cg-src-btn', text);
  b.type = 'button';
  b.title = 'Издание, страница, отметка сверки и метка достоверности';
  b.setAttribute('aria-expanded', 'false');
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!b.closest(IN_SHEET)) { b.dispatchEvent(new CustomEvent<SourceNote>(SOURCE_EVENT, { bubbles: true, detail: note })); return; }
    /* inside a sheet: the note unfolds after the line the button stands in, and folds again */
    const line = b.parentElement ?? b, next = line.nextElementSibling;
    if (next?.classList.contains('cg-src-inline')) { next.remove(); b.setAttribute('aria-expanded', 'false'); return; }
    const box = el('div', 'cg-src cg-src-inline');
    box.append(...noteNodes(ix, note, false));
    line.after(box);
    b.setAttribute('aria-expanded', 'true');
  });
  /* the film's and the ground's hand do not start a drag from it */
  for (const ev of ['pointerdown', 'wheel', 'dblclick'] as const) b.addEventListener(ev, (e) => e.stopPropagation());
  return b;
}

/** Everything behind one line, as the sheet and an unfolded note show it. */
function noteNodes(ix: EraIndex, note: SourceNote, withHead: boolean): HTMLElement[] {
  const out: HTMLElement[] = [];
  const row = (head: string, text: string): HTMLElement => { const r = el('p', 'cg-src-row'); r.append(el('b', '', `${head}: `), text); return r; };
  if (withHead && note.about) out.push(el('h3', 'cg-src-about', note.about));
  for (const p of note.provenance) {
    const s = ix.provenance(p), rec = el('div', 'cg-src-rec');
    rec.append(el('p', 'cg-src-kind', SOURCE_NAME[s.source_type] ?? ''));
    if (s.author_or_institution) rec.append(el('p', 'cg-src-who', s.author_or_institution));
    rec.append(el('p', 'cg-src-title', s.title));
    if (s.citation_detail) rec.append(row('Место в издании', s.citation_detail));
    const mark = row('Сверка', `${s.certainty} — ${MARK_LONG[s.certainty]}`);
    mark.classList.add(`cg-src-mark-${s.certainty}`);
    rec.append(mark);
    if (s.url) {
      const a = el('a', 'cg-src-url', 'Где прочитано') as HTMLAnchorElement;
      a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
      rec.append(a);
    }
    out.push(rec);
  }
  if (note.evidence) {
    out.push(row('Достоверность', `${EVIDENCE_NAME[note.evidence]} — ${EVIDENCE_LONG[note.evidence]}`));
    if (note.evidence !== 'documented' && note.only?.length) out.push(row('Подтверждений нет, кроме', note.only.join('; ')));
  }
  if (note.timing) out.push(row('Час по источнику', note.timing));
  if (note.translated) out.push(row('Перевод', 'перевод редакции; оригинал — в издании'));
  if (note.note) out.push(el('p', 'cg-src-note', note.note));
  return out;
}

/** The sheet «Источник»: everything behind one line on the screen. */
export class SourceSheet {
  readonly element = el('section', 'cg-src');

  constructor(private readonly ix: EraIndex) {
    this.element.setAttribute('aria-label', 'Источник');
  }

  show(note: SourceNote): void { this.element.replaceChildren(...noteNodes(this.ix, note, true)); }
}
