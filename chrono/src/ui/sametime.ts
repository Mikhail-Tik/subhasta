/* ui/sametime.ts — the ribbon «В это же время» in every scene of a film: on the globe, in a battle's film, in a town's film.

   One to three short lines about other places on the same day (core/sametime.ts): where, what, and the medallion of a head of
   state when the cartridge draws one. It comes up after the scene's own line and stays out of the picture's way: in the titles'
   corner of a film, beside the caption on the globe. A touch on a line sends the globe to its place or opens its page in the
   reading room; paused, the ribbon offers the whole day — the sheet «В это же время». */
import type { SameLine } from '../core/sametime';
import { cameo } from '../globe/personcard';

export interface RibbonActions {
  /** a line was touched */
  go(line: SameLine): void;
  /** «Весь день»: the sheet «В это же время» */
  all(): void;
  /** C-32: «Рассказ дня» — the day told as a film, where the day has one */
  story?(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class SameTimeRibbon {
  readonly element = el('aside', 'cg-st');
  private readonly list = el('ul', 'cg-st-list');
  private readonly all = el('button', 'cg-st-all', 'Весь день');
  /** C-32: the door into the day's story, first under the caption on a day that has one */
  private readonly tale = el('button', 'cg-st-story');
  private key = '';
  private lines: SameLine[] = [];

  constructor(kind: 'globe' | 'film', private readonly act: RibbonActions) {
    const e = this.element;
    e.classList.add(`cg-st-${kind}`);
    e.setAttribute('aria-label', 'В это же время');
    e.hidden = true;
    const head = el('p', 'cg-st-kick');
    head.append(el('span', '', 'В это же время'), this.all);
    this.all.type = 'button'; this.all.hidden = true;
    this.all.title = 'Что ещё происходило в этот день: документы, свидетели, отклики со всех мест';
    this.all.addEventListener('click', (ev) => { ev.stopPropagation(); this.act.all(); });
    this.tale.type = 'button'; this.tale.hidden = true;
    this.tale.addEventListener('click', (ev) => { ev.stopPropagation(); this.act.story?.(); });
    e.append(head, this.tale, this.list);
    /* the hand over a film or the globe does not start a drag from the ribbon */
    for (const ev of ['pointerdown', 'wheel', 'dblclick'] as const) e.addEventListener(ev, (x) => x.stopPropagation());
  }

  /** The lines of a moment; `key` names the moment (a day and a place): the same key keeps the ribbon as it stands. */
  set(lines: SameLine[], key: string): void {
    if (key === this.key) return;
    this.key = key; this.lines = lines;
    this.list.replaceChildren();
    for (const l of lines) {
      const li = el('li'), b = el('button', 'cg-st-line');
      b.type = 'button';
      if (l.person?.figure) { const m = el('span', 'cg-st-medal'); m.innerHTML = cameo(l.person, `st-${l.person.id}`); b.append(m); }
      const words = el('span', 'cg-st-words');
      words.append(el('b', '', l.place));
      if (l.when) words.append(el('i', 'cg-st-when', l.when));
      words.append(el('span', '', l.text));
      b.append(words);
      b.title = `${l.place}${l.when ? `, ${l.when}` : ''}: ${l.text}`;
      b.addEventListener('click', (ev) => { ev.stopPropagation(); this.act.go(l); });
      li.append(b); this.list.append(li);
    }
    this.element.hidden = !lines.length && this.tale.hidden;
    /* a new moment comes up after the scene's own line (the styles hold it back) */
    this.element.classList.remove('cg-st-on');
    void this.element.offsetWidth;
    this.element.classList.add('cg-st-on');
  }
  /** C-32: the day's story, as its first line and the count of its pictures; null: the day has none */
  story(t: { lede: string; count: number } | null): void {
    this.tale.hidden = !t;
    if (!t) return;
    this.tale.replaceChildren(el('b', '', `Рассказ дня · ${t.count} картин ▸`), el('span', '', t.lede));
    this.tale.title = 'Пройти этот день по глобусу, от картины к картине';
    this.element.hidden = false;
  }
  /** The film holds: the whole day is offered. */
  paused(on: boolean): void { this.all.hidden = !on || !this.lines.length; }
  get shown(): boolean { return !this.element.hidden && this.lines.length > 0; }
  clear(): void { this.key = ''; this.lines = []; this.list.replaceChildren(); this.element.hidden = true; this.all.hidden = true; }
}
