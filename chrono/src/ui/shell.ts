/* ui/shell.ts — the titles over the globe. The globe is the screen; the interface is a film's titling: a kicker, a title,
   one line of story, and the three answers every second of the film can give — what, where, when. */
import { PRODUCT_NAME } from '../brand';
import type { EraIndex } from '../core/era';
import type { Frame } from '../core/frame';
import type { Box } from '../globe/labels';
import { coords, men, roman } from './format';

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};

export class Shell {
  readonly canvas = h('canvas', 'cg-gl');
  readonly labels = h('div', 'cg-labels');
  readonly timeline = h('footer', 'cg-tl');
  readonly sourcesButton = h('button', 'cg-link', 'Источники');
  private readonly root: HTMLElement;
  private readonly title = h('header', 'cg-title');
  private readonly kick = h('div', 'cg-kick');
  private readonly h1 = h('h1', 'cg-h1');
  private readonly sub = h('p', 'cg-sub');
  private readonly film = h('section', 'cg-film');
  private readonly cap = h('p', 'cg-cap');
  private readonly air = h('p', 'cg-air');
  private readonly what = h('dd', '');
  private readonly whereName = h('span', 'cg-where-name');
  private readonly whereAt = h('em', '');
  private readonly when = h('span', '');
  private readonly hour = h('em', '');
  private readonly army = h('dd', '');
  private readonly armyCell = h('div', 'cg-cell cg-army');
  private readonly loader = h('div', 'cg-load');
  private readonly bar = h('i', '');
  private readonly loadNote = h('p', '', 'Загрузка рельефа');
  private readonly hint = h('p', 'cg-hint');
  private shownKey = -1; private shownChapter = -1;
  private cache = new Map<HTMLElement, string>();
  private rects: Box[] = [];
  private rectsStale = true;

  constructor(host: HTMLElement, private readonly ix: EraIndex) {
    this.root = h('div', 'cg');
    this.canvas.setAttribute('aria-label', 'Глобус: ход кампании на карте');
    this.title.append(this.kick, this.h1, this.sub);
    const top = h('nav', 'cg-top');
    top.append(h('span', 'cg-era', `Эпоха · ${ix.pkg.title}`), h('i', ''), this.sourcesButton);
    this.sourcesButton.type = 'button';

    const triad = h('dl', 'cg-triad');
    const cell = (label: string, value: HTMLElement, cls = 'cg-cell'): HTMLElement => { const d = h('div', cls); d.append(h('dt', '', label), value); return d; };
    const whereDd = h('dd', ''); whereDd.append(this.whereName, this.whereAt);
    const whenDd = h('dd', ''); whenDd.append(this.when, this.hour);
    this.armyCell.append(h('dt', ''), this.army);
    triad.append(cell('Что', this.what), cell('Где', whereDd), cell('Когда', whenDd), this.armyCell);
    this.film.append(this.cap, this.air, triad);

    const loadTitle = h('div', 'cg-load-in');
    const track = h('div', 'cg-load-bar'); track.append(this.bar);
    loadTitle.append(h('div', 'cg-kick', PRODUCT_NAME), h('div', 'cg-load-name', ix.pkg.title), track, this.loadNote);
    this.loader.append(loadTitle);
    this.hint.textContent = matchMedia('(pointer: coarse)').matches ? 'Проведите по линии времени' : 'Тяните линию времени · пробел — пуск';

    this.root.append(this.canvas, h('div', 'cg-grade'), h('div', 'cg-grain'), this.labels, this.title, top, this.film, this.hint, this.timeline, this.loader);
    host.append(this.root);
    addEventListener('resize', () => { this.rectsStale = true; });
  }

  get element(): HTMLElement { return this.root; }

  progress(done: number): void { this.bar.style.transform = `scaleX(${Math.min(1, Math.max(0.04, done)).toFixed(3)})`; }
  ready(): void { this.root.classList.add('cg-ready'); setTimeout(() => this.loader.remove(), 900); this.rectsStale = true; }
  fail(message: string): void { this.loader.classList.add('cg-failed'); this.loadNote.textContent = message; }
  touched(): void { this.hint.classList.add('cg-off'); }

  private set(el: HTMLElement, text: string): void {
    if (this.cache.get(el) === text) return;
    this.cache.set(el, text); el.textContent = text;
  }

  update(frame: Frame): void {
    const key = frame.key, chapter = key.chapter;
    if (frame.chapterIndex !== this.shownChapter) {
      this.shownChapter = frame.chapterIndex;
      this.set(this.kick, `Глава ${roman(chapter.order)} из ${roman(this.ix.chapters.length)} · ${chapter.subtitle}`);
      this.set(this.h1, chapter.title);
      this.set(this.sub, chapter.dateDisplay);
      const weather = chapter.sensorySummary.weather;
      this.air.replaceChildren();
      if (weather) { const b = document.createElement('b'); b.textContent = 'Погода'; this.air.append(b, weather); }
      this.rectsStale = true;
    }
    if (key.index !== this.shownKey) {
      this.shownKey = key.index;
      /* the chapter's weather is the weather of its own place: a scene elsewhere does not carry it */
      this.air.hidden = !chapter.sensorySummary.weather || frame.where.name !== chapter.place.name;
      this.set(this.cap, frame.caption);
      this.set(this.what, frame.what);
      this.set(this.whereName, frame.where.modernName ? `${frame.where.name} · ныне ${frame.where.modernName}` : frame.where.name);
      this.rectsStale = true;
    }
    this.title.style.opacity = frame.chapterTitles.toFixed(3);
    this.cap.style.opacity = this.what.style.opacity = this.whereName.style.opacity = frame.titles.toFixed(3);
    this.air.style.opacity = frame.titles.toFixed(3);
    this.set(this.whereAt, coords(frame.at.lat, frame.at.lng));
    this.set(this.when, frame.when);
    this.set(this.hour, frame.hour ?? '');
    this.hour.hidden = !frame.hour;
    const s = frame.strength;
    this.armyCell.hidden = !s;
    if (s) {
      const dt = this.armyCell.firstElementChild as HTMLElement;
      this.set(dt, 'Великая армия · по Минару');
      const total = men(s.total), text = `${total}|${s.main}`;
      if (this.cache.get(this.army) !== text) {
        this.cache.set(this.army, text);
        const small = document.createElement('small'); small.textContent = `главные силы ${men(s.main)}`;
        this.army.replaceChildren(total, small);
      }
    }
  }

  /** The room the titles take: no name on the globe is ever set under them. */
  keep(): Box[] {
    if (!this.rectsStale) return this.rects;
    this.rectsStale = false;
    const out: Box[] = [];
    for (const el of [this.kick, this.h1, this.sub, this.cap, this.air, this.film.lastElementChild as HTMLElement, this.timeline, this.sourcesButton.parentElement as HTMLElement]) {
      if (!el || (el as HTMLElement).hidden) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.height) out.push({ x: r.left - 8, y: r.top - 6, w: r.width + 16, h: r.height + 12 });
    }
    /* and nothing below the line of time */
    const tl = this.timeline.getBoundingClientRect();
    out.push({ x: 0, y: tl.top - 10, w: innerWidth, h: innerHeight - tl.top + 10 });
    return (this.rects = out);
  }
}
