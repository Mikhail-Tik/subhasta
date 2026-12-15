/* ui/scene.ts — the sheet of a scene after a painting: what it shows, the way to see it, the painting itself, and what in it is
   true.

   On the screen: the title, the day, two lines of the scene, the people of the package in it, and four doors — «С точки
   художника», «Обойти сцену», «Открыть картину», «Что верно, а что — нет». The layer of knowledge (the owner's decision of 8
   December 2026) is one touch away under «Источник»: the edition and the page, the call number and the terms of the copy, the
   marks V/S. A scene whose ground is not built yet opens with its painting. */
import { formatDualDay } from '../core/calendar';
import { VERDICT, type SceneRecord, type SceneRef } from '../core/scenes';
import './styles/scene.css';

/** `sheet()` lays the painting over the scene in the camera's frame (field3d/sceneshot.ts) and says whether it could */
export interface ScenePanelActions { artist(): void; orbit(): void; sheet(): boolean; close(): void; person(id: string): void }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const button = (cls: string, text: string, go: () => void): HTMLButtonElement => {
  const b = el('button', cls, text); b.type = 'button';
  b.addEventListener('click', (e) => { e.stopPropagation(); go(); });
  return b;
};
/** «Источник»: a fold of the layer of knowledge under a line of the screen. */
const source = (lines: (string | HTMLElement)[]): HTMLElement => {
  const d = el('details', 'cg-sc-src'), s = el('summary', '', 'Источник');
  d.append(s);
  for (const l of lines) d.append(typeof l === 'string' ? el('p', '', l) : l);
  return d;
};
const who = (r: SceneRef): string => `${r.who}, «${r.work}»`;

export class ScenePanel {
  readonly element = el('section', 'cg-scene');
  private readonly painting = el('figure', 'cg-sc-painting');
  private readonly truth = el('section', 'cg-sc-truth');
  /** the painting's credit while it lies over the scene: author, year, collection, terms; the rest under «Источник» */
  private readonly credit = el('div', 'cg-sc-credit');
  private sheetButton: HTMLButtonElement | null = null;
  private sheetOn = false;

  constructor(host: HTMLElement, private readonly rec: SceneRecord, textures: string, dual: boolean, act: ScenePanelActions, opts: { onGround: boolean; notes: string[]; live: boolean }) {
    const s = this.element;
    s.setAttribute('aria-label', `Сцена по картине: ${rec.title}`);
    for (const t of ['pointerdown', 'wheel', 'click'] as const) s.addEventListener(t, (e) => e.stopPropagation());
    const x = button('cg-sc-x', '×', () => act.close()); x.setAttribute('aria-label', 'Закрыть сцену');
    const when = `${formatDualDay(rec.date, ' г.', dual)}${rec.time ? `, около ${rec.time.replace(/^0/, '')}` : ''}`;
    s.append(x, el('p', 'cg-sc-kick', 'Сцена по картине'), el('h2', 'cg-sc-title', rec.title), el('p', 'cg-sc-when', when), el('p', 'cg-sc-lead', rec.lead));
    const acts = el('div', 'cg-sc-acts');
    if (opts.onGround) acts.append(button('cg-sc-act', 'С точки художника', act.artist), button('cg-sc-act', 'Обойти сцену', act.orbit));
    if (opts.live) {
      /* the painting comes alive: «Открыть картину» lays the sheet over the scene in the same frame, and takes it off again */
      this.sheetButton = button('cg-sc-act cg-sc-main', 'Открыть картину', () => { if (this.sheetOn) act.orbit(); else act.sheet(); });
      acts.append(this.sheetButton);
    } else acts.append(button('cg-sc-act cg-sc-main', 'Открыть картину', () => this.showPainting()));
    acts.append(button('cg-sc-act', 'Что верно, а что — нет', () => this.showTruth()));
    s.append(acts);
    if (!opts.onGround) s.append(el('p', 'cg-sc-note', rec.groundWanted ? 'Объёмная сцена этого места ещё готовится: пока — сама картина и разбор.' : 'Здесь — сама картина и разбор: объёмной сцены для неё нет.'));
    if (rec.people.length) {
      const ul = el('ul', 'cg-sc-people');
      for (const p of rec.people) {
        const li = el('li');
        li.append(button('cg-sc-person', p.name, () => act.person(p.id)), el('span', 'cg-sc-role', p.role));
        li.title = p.text;
        ul.append(li);
      }
      s.append(ul);
    }
    if (opts.notes.length) {
      const d = el('details', 'cg-sc-notes'), sum = el('summary', '', 'Что на листе и что у нас');
      d.append(sum);
      for (const n of opts.notes) d.append(el('p', '', n));
      if (rec.artist) d.append(el('p', 'cg-sc-placed', rec.artist.placed));
      if (rec.anchor) d.append(el('p', 'cg-sc-placed', rec.anchor.placed));
      s.append(d);
    }
    /* the painting: the picture large, its maker, title, year, collection and terms (the owner's decision of 8 December 2026);
       the call number, the original title and the item's card under «Источник» */
    const img = el('img');
    img.src = textures + rec.painting.file; img.alt = `${rec.painting.title}. ${rec.painting.creator}`; img.decoding = 'async';
    const cap = el('figcaption');
    /* the collection by its name; how the copy was made (a scan, its library, its colours) is under «Источник» */
    const coll = rec.painting.institution.replace(/\s*\([^()]*\)/g, '').replace(/:\s*скан.*$/, '').trim();
    cap.append(el('b', '', rec.painting.title), el('span', '', `${rec.painting.creator} · ${rec.painting.date}`), el('span', 'cg-sc-coll', coll),
      el('span', 'cg-sc-rights', rec.painting.rightsLabel ?? rec.painting.rights));
    const card = el('a', '', 'Карточка предмета'); card.href = rec.painting.itemUrl; card.target = '_blank'; card.rel = 'noopener';
    const terms = el('a', '', rec.painting.rights); terms.href = rec.painting.rightsUrl; terms.target = '_blank'; terms.rel = 'noopener';
    const t = el('p'); t.append('Права: ', terms);
    cap.append(source([`${rec.painting.titleOriginal}`, ...(coll !== rec.painting.institution ? [rec.painting.institution] : []), ...(rec.painting.shot ? [rec.painting.shot] : []), `Шифр: ${rec.painting.callNumber}`, t, card]));
    const px = button('cg-sc-x', '×', () => { this.painting.hidden = true; }); px.setAttribute('aria-label', 'Закрыть картину');
    this.painting.append(px, img, cap);
    if (opts.live) {
      /* the credit under the sheet over the scene: one line on the screen, the call number and terms one touch away */
      const p0 = rec.painting;
      this.credit.append(el('b', '', p0.title), el('span', '', `${p0.creator.split(';')[0]!.replace(/\s*\(.*?\)/g, '')} · ${p0.date.split(';')[0]}`), el('span', '', `${p0.institution} · ${p0.rightsLabel ?? p0.rights}`));
      const big = button('cg-sc-link', 'Лист крупно', () => this.showPainting());
      const t2 = el('p'); const terms2 = el('a', '', p0.rights); terms2.href = p0.rightsUrl; terms2.target = '_blank'; terms2.rel = 'noopener'; t2.append('Права: ', terms2);
      const card2 = el('a', '', 'Карточка предмета'); card2.href = p0.itemUrl; card2.target = '_blank'; card2.rel = 'noopener';
      const how = rec.frame ? [`Глаз картины: ${rec.frame.how}`] : [];
      this.credit.append(big, source([p0.creator, p0.titleOriginal, `Шифр: ${p0.callNumber}`, t2, card2, ...how]));
      this.credit.hidden = true;
      s.append(this.credit);
    }
    this.painting.hidden = true;
    for (const ev of ['pointerdown', 'wheel', 'click'] as const) this.painting.addEventListener(ev, (e) => e.stopPropagation());
    /* what is true: each claim of the picture against the package's records — who says so on the screen, where under «Источник» */
    const tx = button('cg-sc-x', '×', () => { this.truth.hidden = true; }); tx.setAttribute('aria-label', 'Закрыть разбор');
    this.truth.append(tx, el('p', 'cg-sc-kick', 'Что верно, а что — нет'), el('h3', '', rec.painting.title));
    const ol = el('ol', 'cg-sc-claims');
    for (const c of rec.claims) {
      const li = el('li', `cg-sc-claim cg-sc-${c.verdict}`);
      li.append(el('span', 'cg-sc-verdict', VERDICT[c.verdict]), el('p', '', c.text));
      if (c.refs.length) {
        li.append(el('p', 'cg-sc-who', c.refs.map(who).join('; ')));
        li.append(source(c.refs.map((r) => `${r.place} · ${r.mark}`)));
      }
      ol.append(li);
    }
    this.truth.append(ol);
    this.truth.hidden = true;
    for (const ev of ['pointerdown', 'wheel', 'click'] as const) this.truth.addEventListener(ev, (e) => e.stopPropagation());
    host.append(s, this.painting, this.truth);
  }

  showPainting(): void { this.truth.hidden = true; this.painting.hidden = false; }
  /** The page says whether the sheet lies over the scene: the button turns into the way back, the credit shows. */
  sheetShown(on: boolean): void {
    if (on === this.sheetOn) return;
    this.sheetOn = on;
    this.credit.hidden = !on;
    this.element.classList.toggle('cg-sc-sheet-on', on);
    if (this.sheetButton) { this.sheetButton.textContent = on ? 'Вернуться в сцену' : 'Открыть картину'; this.sheetButton.setAttribute('aria-pressed', String(on)); }
  }
  showTruth(): void { this.painting.hidden = true; this.truth.hidden = false; }
  get id(): string { return this.rec.id; }
  dispose(): void { this.element.remove(); this.painting.remove(); this.truth.remove(); }
}
