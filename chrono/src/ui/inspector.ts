/* ui/inspector.ts — Track B of the dual scroll: the synchrony inspector.

   The film shows one place at a time. The inspector answers the other question — what was written, said and made at the same
   moment elsewhere: in the capital, in the old capital, in the army, in the provinces, abroad. Its three coordinates are the
   grid's own: the time (the chapter on the screen), the region and the lens. Every card carries its provenance unfolded: the
   kind of source, who stands behind it, the edition, the page. Nothing is typed here that is not read from the cartridge.
   The panel scrolls by itself; the film behind it stays on its scene. */
import { formatDual, formatMonths, isoToJdn } from '../core/calendar';
import type { EraIndex } from '../core/era';
import type { Frame } from '../core/frame';
import type { PinSpec } from '../globe/pins';
import type { Certainty, EvidenceForm, EvidenceKind, Lens, Provenance, SourceType, SynchronyNode } from '../types/chronoglobe';

const LENSES: readonly Lens[] = ['geopolitics', 'literature', 'arts', 'everyday', 'exam'];
const LENS_NAME: Record<Lens, string> = { geopolitics: 'Власть и война', literature: 'Слово', arts: 'Образ', everyday: 'Быт', exam: 'Экзамен' };
const KIND_NAME: Record<EvidenceKind, string> = { official: 'Документ', witness: 'Свидетель', reflection: 'Отклик', context: 'Справка' };
const FORM_NAME: Record<EvidenceForm, string> = {
  order: 'приказ', report: 'донесение', letter: 'письмо', diary: 'дневник', memoir: 'воспоминания', bulletin: 'бюллетень', manifesto: 'манифест',
  broadsheet: 'афиша', newspaper: 'газета', record: 'запись', poem: 'стихи', fable: 'басня', song: 'песня', prose: 'проза', print: 'гравюра',
  painting: 'картина', drawing: 'рисунок', portrait: 'портрет', medal: 'медальон', object: 'вещь', building: 'зал',
};
/** Parts of a citation set as sentences: each begins with a capital and ends with one full stop. */
export function sentences(...parts: string[]): string {
  return parts.map((p) => p.trim()).filter(Boolean).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).map((p) => (/[.!?…]$/.test(p) ? p : `${p}.`)).join(' ');
}
export const SOURCE_NAME: Record<SourceType, string> = {
  memoir: 'Воспоминания и письма', archival_doc: 'Документ эпохи', academic_monograph: 'Исследование, справочник', fipi_codifier: 'ФИПИ',
  museum_catalog: 'Музей', literary_work: 'Академическое издание', state_standard: 'Программа и стандарт', map_dataset: 'Карта и данные',
};
export const MARK_NAME: Record<Certainty, string> = { V: 'сверено по изданию', S: 'по надёжному изданию', U: 'ещё не сверено' };

export interface InspectorActions {
  /** Turn the camera to a place of the same moment. */
  glance(lat: number, lng: number): void;
  /** The panel covers this much of the picture, in pixels. */
  inset(right: number, bottom: number): void;
  /** The regions that speak in this chapter, for the pins on the globe. */
  pins(specs: PinSpec[], active: string | null): void;
  touched(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class Inspector {
  private readonly panel = el('aside', 'cg-panel cg-inspector');
  private readonly when = el('p', 'cg-ins-when');
  private readonly lenses = el('div', 'cg-ins-lenses');
  private readonly regions = el('div', 'cg-ins-regions');
  private readonly list = el('div', 'cg-ins-list');
  private readonly close = el('button', 'cg-link cg-close', 'Закрыть');
  private readonly count = el('b', '');
  private lens: Lens = 'geopolitics';
  private region: string | null = null;      // null: every region
  private chapter = -1;
  private key = -1;
  private opener: HTMLElement | null = null;
  private focusNode: string | null = null;
  private readonly narrow = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');

  constructor(private readonly host: HTMLElement, private readonly button: HTMLButtonElement, private readonly ix: EraIndex, private readonly act: InspectorActions) {
    this.panel.hidden = true;
    this.panel.setAttribute('role', 'complementary'); this.panel.setAttribute('aria-label', 'В это же время');
    this.close.type = 'button';
    const head = el('header', 'cg-ins-head');
    const titles = el('div', '');
    titles.append(el('div', 'cg-kick', 'В это же время'), this.when);
    head.append(titles, this.close);
    this.lenses.setAttribute('role', 'tablist');
    this.list.tabIndex = 0;
    this.panel.append(head, this.lenses, this.regions, this.list);
    host.append(this.panel);
    button.append(this.count);
    button.setAttribute('aria-expanded', 'false');

    button.addEventListener('click', () => this.toggle(undefined, button));
    this.close.addEventListener('click', () => this.toggle(false));
    addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape' && this.open) { this.toggle(false); e.preventDefault(); }
      else if ((e.key === 's' || e.key === 'S' || e.key === 'ы' || e.key === 'Ы') && !(e.target instanceof HTMLInputElement)) { this.toggle(undefined, button); e.preventDefault(); }
    });
    addEventListener('resize', () => this.sizeChanged());
  }

  get open(): boolean { return !this.panel.hidden; }
  /** The panel's box, for the names on the globe to keep clear of. */
  get rect(): DOMRect | null { return this.open ? this.panel.getBoundingClientRect() : null; }

  toggle(on: boolean = !this.open, opener?: HTMLElement): void {
    if (opener) this.opener = opener;
    if (on === this.open) return;
    this.panel.hidden = !on;
    this.button.setAttribute('aria-expanded', String(on));
    this.button.classList.toggle('cg-link-on', on);
    this.host.classList.toggle('cg-open-panel', on && !this.narrow.matches);
    this.host.classList.toggle('cg-open-sheet', on && this.narrow.matches);
    this.act.touched();
    if (on) { this.render(); this.close.focus({ preventScroll: true }); } else { this.region = null; this.focusNode = null; this.opener?.focus({ preventScroll: true }); }
    this.sizeChanged();
    this.sendPins();
  }
  /** From a pin on the globe: the panel opens at that region. */
  openAt(regionId: string): void {
    this.region = regionId;
    const has = (l: Lens): boolean => l !== 'exam' && this.nodes().some((n) => n.regionId === regionId && n.lens === l);
    if (!has(this.lens)) this.lens = LENSES.find(has) ?? this.lens;
    if (this.open) { this.render(); this.sendPins(); } else this.toggle(true);
  }
  /** From the words on the main stage: the panel opens at the card they come from. */
  openNode(nodeId: string): void {
    const n = this.ix.nodes.get(nodeId);
    if (!n) return;
    this.lens = n.lens; this.region = null; this.focusNode = nodeId;
    if (this.open) this.render(); else this.toggle(true);
  }

  /** Follows the film: another chapter brings another grid; another scene moves the mark of "now". */
  update(frame: Frame): void {
    if (frame.chapterIndex !== this.chapter) {
      this.chapter = frame.chapterIndex; this.key = -1;
      this.region = null;
      const n = this.nodes().length;
      this.count.textContent = n ? String(n) : '';
      this.button.classList.toggle('cg-link-empty', n === 0);
      this.sendPins();
      if (this.open) this.render();
    }
    if (frame.key.index !== this.key) {
      this.key = frame.key.index;
      this.when.textContent = `${frame.when} · ${frame.what}`;
      if (this.open) this.markNow(frame.day);
    }
  }

  private nodes(): SynchronyNode[] { return this.ix.nodesOf(this.chapter); }

  private sendPins(): void {
    const by = new Map<string, number>();
    for (const n of this.nodes()) by.set(n.regionId, (by.get(n.regionId) ?? 0) + 1);
    const specs: PinSpec[] = [];
    for (const r of this.ix.regions) {
      const count = by.get(r.id), place = this.ix.regionPlace(r.id, this.chapter);
      if (count && place) specs.push({ id: r.id, name: r.name, count, lat: place.coord.lat, lng: place.coord.lng });
    }
    this.act.pins(specs, this.open ? this.region : null);
  }

  private sizeChanged(): void {
    if (!this.open) { this.host.style.removeProperty('--panel'); this.act.inset(0, 0); return; }
    this.host.classList.toggle('cg-open-panel', !this.narrow.matches);
    this.host.classList.toggle('cg-open-sheet', this.narrow.matches);
    const r = this.panel.getBoundingClientRect();
    this.host.style.setProperty('--panel', this.narrow.matches ? '0px' : `${r.width.toFixed(0)}px`);
    if (this.narrow.matches) this.act.inset(0, r.height); else this.act.inset(r.width, 0);
  }

  /** A text written after the events: its own date when it lies past the chapter, else the day it tells of and a word that it was written later. */
  private whenOf(n: SynchronyNode): string {
    if (!n.later) return this.dateOf(n);
    const c = this.ix.chapters.find((x) => x.id === n.chapterId), end = c ? (c.date.end ?? c.date.start) : n.date.start;
    return n.date.start > end ? `позже: ${this.dateOf(n)}` : `${this.dateOf(n)} · записано позже`;
  }

  private dateOf(n: SynchronyNode): string {
    const d = n.date;
    if (d.precision === 'year') return `${d.start.slice(0, 4)} г.`;
    if (d.precision === 'month' || d.precision === 'season') return formatMonths(d.start, d.end, ' г.', this.ix.dual);
    return formatDual(d.start, d.end, ' г.', this.ix.dual);
  }

  private source(p: Provenance): HTMLElement {
    const s = this.ix.provenance(p), line = el('p', 'cg-card-src');
    const mark = el('i', `cg-mark cg-mark-${s.certainty}`, s.certainty);
    mark.title = MARK_NAME[s.certainty];
    mark.setAttribute('aria-label', MARK_NAME[s.certainty]);
    line.append(el('b', '', SOURCE_NAME[s.source_type]), document.createTextNode(sentences(s.author_or_institution, s.title, s.citation_detail)), mark);
    return line;
  }

  private render(): void {
    const all = this.nodes(), chapter = this.ix.chapters[this.chapter];
    if (!chapter) return;
    /* the lenses, each with the number of its cards */
    this.lenses.replaceChildren();
    for (const lens of LENSES) {
      const n = lens === 'exam' ? 1 : all.filter((x) => x.lens === lens).length;
      const tab = el('button', 'cg-tab', this.ix.pkg.lensLabels?.[lens] ?? LENS_NAME[lens]);
      tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.setAttribute('aria-selected', String(lens === this.lens));
      if (lens !== 'exam') tab.append(el('b', '', String(n)));
      if (!n) tab.classList.add('cg-tab-empty');
      tab.addEventListener('click', () => { this.lens = lens; this.focusNode = null; this.render(); });
      this.lenses.append(tab);
    }
    this.regions.replaceChildren();
    this.list.replaceChildren();
    this.list.scrollTop = 0;
    if (this.lens === 'exam') { this.regions.hidden = true; this.renderExam(); return; }

    /* the regions that speak through this lens */
    const here = all.filter((n) => n.lens === this.lens);
    const speaking = this.ix.regions.filter((r) => here.some((n) => n.regionId === r.id));
    if (this.region && !speaking.some((r) => r.id === this.region)) this.region = null;
    this.regions.hidden = speaking.length < 2;
    const chip = (label: string, id: string | null): void => {
      const b = el('button', 'cg-chip', label);
      b.type = 'button'; b.setAttribute('aria-pressed', String(this.region === id));
      b.addEventListener('click', () => { this.region = id; this.focusNode = null; this.render(); this.sendPins(); });
      this.regions.append(b);
    };
    chip('Все места', null);
    for (const r of speaking) chip(r.name, r.id);

    const shown = here.filter((n) => !this.region || n.regionId === this.region);
    if (!shown.length) {
      this.list.append(el('p', 'cg-ins-empty', 'В этой главе через эту линзу пока ничего нет. В сетку попадает только то, что сверено по изданию: пустое место честнее пересказа.'));
      return;
    }
    let focus: HTMLElement | null = null;
    for (const n of shown) {
      const card = this.card(n);
      if (n.id === this.focusNode) { card.classList.add('cg-card-focus'); focus = card; }
      this.list.append(card);
    }
    this.markNow(this.ix.dayOfT(this.ix.beats[Math.max(0, this.key)]?.t ?? 0));
    if (focus) focus.scrollIntoView({ block: 'start' });
  }

  private card(n: SynchronyNode): HTMLElement {
    const region = this.ix.regions.find((r) => r.id === n.regionId);
    const card = el('article', `cg-card cg-card-${n.kind}`);
    card.dataset.from = String(isoToJdn(n.date.start)); card.dataset.to = String(isoToJdn(n.date.end ?? n.date.start));
    const meta = el('p', 'cg-card-meta');
    meta.append(el('span', 'cg-card-region', region?.name ?? n.regionId), el('span', '', this.whenOf(n)), el('span', 'cg-card-kind', `${KIND_NAME[n.kind]} · ${FORM_NAME[n.form]}`));
    card.append(meta, el('h3', '', n.headline));
    if (n.excerpt) {
      const q = el('blockquote', 'cg-card-quote');
      q.lang = n.excerpt.lang;
      q.append(el('p', '', n.excerpt.text));
      if (n.excerpt.translation) { const t = el('p', 'cg-card-tr', n.excerpt.translation.text); t.lang = 'ru'; q.append(t, el('small', '', n.excerpt.translation.translator)); }
      const who = [n.excerpt.speaker, n.excerpt.addressee].filter(Boolean).join(' — ');
      if (who) q.append(el('footer', '', who));
      card.append(q);
    }
    const art = n.artworkId ? this.ix.pkg.artworks.find((a) => a.id === n.artworkId) : undefined;
    if (art) {
      const l = art.label, plate = el('p', 'cg-card-plate');
      plate.append(el('b', '', l.maker), document.createTextNode(` ${sentences(l.title, l.dateLabel, l.medium, l.dimensions ?? '', `${l.collection}${l.inventory ? `, инв. ${l.inventory}` : ''}`)}`));
      card.append(plate);
    }
    card.append(el('p', 'cg-card-context', n.context), this.source(n.provenance));
    const place = n.place ?? this.ix.regionPlace(n.regionId, this.chapter);
    if (place) {
      const go = el('button', 'cg-link cg-card-go', `На глобусе: ${place.name}`);
      go.type = 'button';
      go.addEventListener('click', () => { this.act.glance(place.coord.lat, place.coord.lng); this.act.touched(); });
      card.append(go);
    }
    return card;
  }

  /** The exam lens is the chapter's own: what to remember, in whose words, and where the state's documents say so. */
  private renderExam(): void {
    const g = this.ix.chapters[this.chapter]!.fgosMarker;
    const block = (title: string, items: string[], cls = ''): void => {
      if (!items.length) return;
      const s = el('section', `cg-exam ${cls}`.trim());
      s.append(el('h3', '', title));
      const ul = el('ul', '');
      for (const i of items) ul.append(el('li', '', i));
      s.append(ul); this.list.append(s);
    };
    block('Даты', g.datesToMemorize, 'cg-exam-dates');
    block('Имена', g.keyFigures, 'cg-exam-inline');
    block('Понятия', g.terms, 'cg-exam-inline');
    const out = el('section', 'cg-exam');
    out.append(el('h3', '', 'Вывод'), el('p', 'cg-exam-take', g.examTakeaway));
    for (const p of g.provenance ?? []) out.append(this.source(p));
    this.list.append(out);
    if (g.curriculumRefs?.length) {
      const s = el('section', 'cg-exam');
      s.append(el('h3', '', 'В документах экзамена и программы'));
      for (const r of g.curriculumRefs) {
        const item = el('div', 'cg-exam-ref');
        const tag = [r.exam, r.subject, r.code].filter(Boolean).join(' · ');
        if (tag) item.append(el('span', 'cg-card-kind', tag));
        item.append(el('p', '', r.wording), this.source(r.provenance));
        s.append(item);
      }
      this.list.append(s);
    }
    const t = el('section', 'cg-exam');
    t.append(el('h3', '', 'Учебник'));
    for (const r of g.textbookRefs) {
      const where = [r.paragraph, r.pages].filter(Boolean).join(', ');
      t.append(el('p', 'cg-exam-book', `${r.textbook}${where ? `. ${where}` : ''}.`), el('p', 'cg-card-context', r.verified ? 'Сверено со страницей учебника.' : 'Со страницей учебника ещё не сверено: формулировки учебника здесь не приводятся.'));
    }
    this.list.append(t);
  }

  /** A card written on the day the film now shows carries the mark of "now". */
  private markNow(day: number): void {
    const d = Math.floor(day);
    for (const card of this.list.querySelectorAll<HTMLElement>('.cg-card')) {
      const from = Number(card.dataset.from), to = Number(card.dataset.to);
      card.classList.toggle('cg-card-now', d >= from - 1 && d <= to + 1);
    }
  }
}
