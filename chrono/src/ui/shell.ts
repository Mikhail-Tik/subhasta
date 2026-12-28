/* ui/shell.ts — the titles over the globe. The globe is the screen; the interface is a film's titling: a kicker, a title,
   one line of story, the three answers every second of the film can give — what, where, when — and, where a scene has them,
   the words of someone who was there, coming up word by word while the scene is held. */
import { PRODUCT_NAME } from '../brand';
import { formatDual, formatMonths } from '../core/calendar';
import type { EraIndex } from '../core/era';
import type { Frame } from '../core/frame';
import { clamp } from '../core/math';
import { splitStamp } from '../core/stamp';
import type { Box } from '../globe/labels';
import type { SynchronyNode } from '../types/chronoglobe';
import { coords, men, roman, tie } from './format';
import { workOf } from './source';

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
  /** The main window's strip (ui/dock.ts): where the eye is, the tabs of the sheets, and the switches that clear the screen. */
  readonly top = h('nav', 'cg-top');
  readonly path = h('div', 'cg-path');
  readonly tabs = h('div', 'cg-dtabs');
  readonly tools = h('div', 'cg-tools');
  /** On the site, the way back to the terminal and its atlas; a single-page preview has no site to go back to. */
  readonly home: HTMLAnchorElement | null;
  /** The projector (H): only the picture, the date, one line of story and the line of time — what the back rows can read. */
  readonly lessonButton = h('button', 'cg-tool cg-link-lesson', 'Проектор');
  readonly lessonExit = h('button', 'cg-lesson-exit', 'Проектор · H — выйти');
  /** «Источники»: the third step of depth — the moment's documents. */
  onSources: () => void = () => {};
  /** The scene's own picture of the epoch (board A-8): a touch opens «Картины» on it. */
  onSceneArt: () => void = () => {};
  private readonly art = h('button', 'cg-depth-btn cg-depth-art');
  /** The words on the main stage were touched: the reading room opens at their document. */
  onQuote: (nodeId: string) => void = () => {};
  /** Other boxes the names on the globe must keep clear of (an open panel). */
  extraKeep: () => Box[] = () => [];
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
  private readonly waitLine = h('p', 'cg-wait');
  private readonly hint = h('p', 'cg-hint');
  private readonly quote = h('button', 'cg-quote');
  private readonly quoteText = h('span', 'cg-quote-text');
  private readonly quoteBy = h('span', 'cg-quote-by');
  private words: HTMLElement[] = [];
  private shownWords = -1; private quoteNode: SynchronyNode | null = null;
  private shownKey = -1; private shownChapter = -1;
  private readonly narrow = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  private cache = new Map<HTMLElement, string>();
  private rects: Box[] = [];
  private rectsStale = true;

  constructor(host: HTMLElement, private readonly ix: EraIndex) {
    this.root = h('div', 'cg');
    this.canvas.setAttribute('aria-label', 'Глобус: ход кампании на карте');
    this.title.append(this.kick, this.h1, this.sub);
    const top = this.top;
    top.setAttribute('aria-label', 'Главное окно');
    const onSite = /\/chrono\/(?:index\.html)?$/.test(location.pathname);
    if (onSite) {
      const home = h('a', 'cg-crumb cg-home', 'Subhasta') as HTMLAnchorElement;
      home.href = '../'; home.title = 'Терминал и атлас Subhasta';
      this.home = home;
    } else this.home = null;
    this.tools.append(this.lessonButton);
    top.append(this.path, this.tabs, this.tools);
    this.lessonButton.type = 'button'; this.lessonButton.title = 'Проектор: крупно и без вкладок — только картина, время и одна строка (клавиша H)'; this.lessonButton.setAttribute('aria-pressed', 'false');
    this.lessonExit.type = 'button';
    this.quote.type = 'button'; this.quote.hidden = true;
    this.quote.append(this.quoteText, this.quoteBy);
    this.quote.addEventListener('click', () => { if (this.quoteNode) this.onQuote(this.quoteNode.id); });

    const triad = h('dl', 'cg-triad');
    const cell = (label: string, value: HTMLElement, cls = 'cg-cell'): HTMLElement => { const d = h('div', cls); d.append(h('dt', '', label), value); return d; };
    const whereDd = h('dd', ''); whereDd.append(this.whereName, this.whereAt);
    const whenDd = h('dd', ''); whenDd.append(this.when, this.hour);
    this.armyCell.append(h('dt', ''), this.army);
    triad.append(cell('Что', this.what), cell('Где', whereDd), cell('Когда', whenDd), this.armyCell);
    /* depth by steps: the scene and one line first; «Подробнее» adds the three answers, the weather and the scene's own words;
       «Источники» opens the moment's documents */
    const depth = h('div', 'cg-depth');
    const more = h('button', 'cg-depth-btn', 'Подробнее'), src = h('button', 'cg-depth-btn', 'Источники');
    more.type = 'button'; src.type = 'button'; more.setAttribute('aria-expanded', 'false');
    more.addEventListener('click', () => {
      const brief = this.root.classList.toggle('cg-brief');
      more.textContent = brief ? 'Подробнее' : 'Кратко'; more.setAttribute('aria-expanded', String(!brief));
      this.rectsStale = true; this.touched();
    });
    src.addEventListener('click', () => this.onSources());
    this.art.type = 'button'; this.art.hidden = true;
    this.art.addEventListener('click', (e) => { e.stopPropagation(); this.onSceneArt(); this.touched(); });
    depth.append(more, src, this.art);
    this.root.classList.add('cg-brief');
    this.film.append(this.cap, depth, this.air, triad);

    const loadTitle = h('div', 'cg-load-in');
    const track = h('div', 'cg-load-bar'); track.append(this.bar);
    loadTitle.append(h('div', 'cg-kick', PRODUCT_NAME), h('div', 'cg-load-name', ix.pkg.title), track, this.loadNote);
    this.loader.append(loadTitle);
    /* the hand on the globe: a turn of the camera (it comes back to the film when let go) and the film itself */
    /* the hint is a first-minute courtesy: it goes after the first touch, or by itself after a quarter of a minute */
    setTimeout(() => this.touched(), 15000);
    this.hint.textContent = matchMedia('(pointer: coarse)').matches ? 'Вбок — облёт · вверх — по фильму' : 'Тяните глобус — облёт · колесо — по фильму · пробел — пуск';

    this.waitLine.hidden = true; this.waitLine.setAttribute('role', 'status');
    this.root.append(this.canvas, h('div', 'cg-grade'), h('div', 'cg-grain'), this.labels, this.title, top, this.quote, this.film, this.hint, this.timeline, this.lessonExit, this.waitLine, this.loader);
    host.append(this.root);
    addEventListener('resize', () => { this.rectsStale = true; });
  }

  get element(): HTMLElement { return this.root; }
  /** The room the titles take has changed (a panel opened or closed). */
  stale(): void { this.rectsStale = true; }

  progress(done: number): void { this.bar.style.transform = `scaleX(${Math.min(1, Math.max(0.04, done)).toFixed(3)})`; }
  ready(): void { this.root.classList.add('cg-ready'); setTimeout(() => this.loader.remove(), 900); this.rectsStale = true; }
  /** A failure the viewer must see. Before the first frame it is written under the loading bar; after it the loader is gone (and
   *  a 1:1 scene hides the shell's root), so it becomes one sheet over the whole page, with a button that reloads it when asked. */
  fail(message: string, reload = false): void {
    let note: HTMLElement = this.loadNote, at: HTMLElement = this.loader;
    if (!this.loader.isConnected || this.root.classList.contains('cg-ready')) {
      at = document.querySelector<HTMLElement>('.cg-fatal') ?? h('div', 'cg-load cg-fatal');
      note = at.querySelector('p') ?? at.appendChild(h('p', ''));
      if (!at.isConnected) document.body.append(at);
    }
    at.classList.add('cg-failed');
    note.textContent = message;
    if (reload && !at.querySelector('.cg-reload')) {
      const b = h('button', 'cg-reload', 'Обновить страницу');
      b.type = 'button';
      b.addEventListener('click', () => location.reload());
      note.after(b);
    }
  }
  /** The failure has passed (a retry succeeded): the note under the bar is cleared. */
  recovered(): void {
    this.loader.classList.remove('cg-failed'); this.loadNote.textContent = 'Загрузка рельефа';
    document.querySelector('.cg-fatal')?.remove();
  }
  /** One line over the scene while a part of the world is read (a shelf of the cartridge, the engine of the ground); null clears it. */
  wait(text: string | null): void {
    this.waitLine.textContent = text ?? '';
    this.waitLine.hidden = !text;
  }
  /** The scene's picture beside «Подробнее» and «Источники»: its thumbnail and «Картина сцены»; none where the scene has none. */
  sceneArt(pic: { thumb: string; title: string } | null): void {
    const key = pic ? pic.thumb : '';
    if (this.art.dataset.key === key) return;
    this.art.dataset.key = key;
    this.art.hidden = !pic;
    if (!pic) { this.art.replaceChildren(); return; }
    const im = document.createElement('img'); im.src = pic.thumb; im.alt = ''; im.decoding = 'async'; im.loading = 'lazy';
    this.art.replaceChildren(im, document.createTextNode('Картина к сцене'));
    this.art.title = `${pic.title} — открыть крупно`;
    this.art.setAttribute('aria-label', `Картина к сцене: ${pic.title}`);
    this.rectsStale = true;
  }

  touched(): void { this.hint.classList.add('cg-off'); }

  /** the scene's words: its day and place, where the caption opens with them, as a small stamp over what happens (core/stamp.ts) */
  private caption(text: string): void {
    if (this.cache.get(this.cap) === text) return;
    this.cache.set(this.cap, text);
    const { stamp, text: words } = splitStamp(text);
    if (!stamp) { this.cap.textContent = tie(text); return; }
    const s = h('span', 'cg-stamp', tie(stamp));
    this.cap.replaceChildren(s, document.createTextNode(tie(words)));
  }
  private set(el: HTMLElement, text: string): void {
    if (this.cache.get(el) === text) return;
    this.cache.set(el, text); el.textContent = tie(text);
  }

  update(frame: Frame): void {
    const key = frame.key, chapter = key.chapter;
    if (frame.chapterIndex !== this.shownChapter) {
      this.shownChapter = frame.chapterIndex;
      this.set(this.kick, `Глава ${roman(chapter.order)} из ${roman(this.ix.chapters.length)} · ${chapter.subtitle}`);
      this.set(this.h1, chapter.title);
      /* a phone sets the title beside the cities' chip: the longest word decides the size (ui/styles/film.css) */
      this.h1.style.setProperty('--h1-len', String(Math.max(...chapter.title.split(/\s+/).map((w) => w.length))));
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
      this.caption(frame.caption ?? '');   /* a scene whose words are still on their shelf (story) waits with an empty caption */
      this.set(this.what, frame.what);
      this.set(this.whereName, frame.where.modernName ? `${frame.where.name} · ныне ${frame.where.modernName}` : frame.where.name);
      this.setQuote(frame.quote);
      this.rectsStale = true;
    }
    this.revealQuote(frame);
    /* the titles come up calmly: slow at first, a few pixels' rise as they settle (a function of the frame, like the rest) */
    const calm = (v: number): string => (v * v * (3 - 2 * v)).toFixed(3);
    this.title.style.opacity = calm(frame.chapterTitles);
    this.title.style.setProperty('--cg-in', calm(frame.chapterTitles));
    this.cap.style.opacity = this.what.style.opacity = this.whereName.style.opacity = calm(frame.titles);
    this.cap.style.setProperty('--cg-in', calm(frame.titles));
    this.air.style.opacity = calm(frame.titles);
    this.set(this.whereAt, coords(frame.at.lat, frame.at.lng));
    this.set(this.when, frame.when);
    this.set(this.hour, frame.hour ?? '');
    this.hour.hidden = !frame.hour;
    const s = frame.strength;
    this.armyCell.hidden = !s;
    if (s) {
      const dt = this.armyCell.firstElementChild as HTMLElement, counter = this.ix.pkg.strengthCounter;
      this.set(dt, counter?.label ?? '');
      const total = men(s.total), text = `${total}|${s.main}`;
      if (this.cache.get(this.army) !== text) {
        this.cache.set(this.army, text);
        const small = document.createElement('small'); small.textContent = `${counter?.mainLabel ?? ''} ${men(s.main)}`;
        this.army.replaceChildren(total, small);
      }
    }
  }

  /** The scene's own words: an excerpt of the synchrony grid, set as one word per span so that it can come up word by word. */
  private setQuote(node: SynchronyNode | null): void {
    this.quoteNode = node?.excerpt ? node : null;
    this.quote.hidden = !this.quoteNode;
    /* the hint stands where the scene's words come: it gives way to them */
    this.hint.classList.toggle('cg-yield', !!this.quoteNode);
    this.words = []; this.shownWords = -1;
    if (!this.quoteNode) return;
    const x = this.quoteNode.excerpt!, d = this.quoteNode.date;
    this.quoteText.replaceChildren();
    this.quoteText.lang = x.translation ? 'ru' : x.lang;
    /* verse keeps its lines */
    (x.translation?.text ?? x.text).split('\n').forEach((line, i) => {
      if (i) this.quoteText.append(document.createElement('br'));
      for (const word of line.split(/\s+/).filter(Boolean)) {
        const span = document.createElement('span');
        span.textContent = word;
        this.words.push(span);
        this.quoteText.append(span, ' ');
      }
    });
    const when = d.precision === 'year' ? `${d.start.slice(0, 4)} г.`
      : d.precision === 'day' || d.precision === 'hour' ? formatDual(d.start, d.end, ' г.', this.ix.dual) : formatMonths(d.start, d.end, ' г.', this.ix.dual);
    /* the words are signed by who said them and, for a memoir or a literary text, by the work; the edition is the room's */
    const s = this.ix.provenance(this.quoteNode.provenance);
    const work = s.source_type === 'memoir' || s.source_type === 'literary_work' ? workOf(s.title) : '';
    this.quoteBy.textContent = [[x.speaker, x.addressee].filter(Boolean).join(' — '), work ? `«${work}»` : '', when].filter(Boolean).join(' · ');
    this.quote.setAttribute('aria-label', `${x.translation?.text ?? x.text} — ${this.quoteBy.textContent}. Открыть источник`);
  }
  /** The words come up one after another through the first half of the hold and stay until the camera leaves. */
  private revealQuote(frame: Frame): void {
    if (!this.quoteNode) return;
    this.quote.style.opacity = frame.titles.toFixed(3);
    const n = this.words.length, up = frame.flight > 0 ? n : Math.round(clamp((frame.held - 0.06) / 0.5) * n);
    if (up === this.shownWords) return;
    this.shownWords = up;
    this.words.forEach((w, i) => w.classList.toggle('cg-up', i < up));
    this.quoteBy.classList.toggle('cg-up', up >= n);
  }

  /** The room the titles take: no name on the globe is ever set under them. */
  keep(): Box[] {
    if (!this.rectsStale) return this.rects;
    this.rectsStale = false;
    /* on a narrow screen the scene's words stand under the chapter's title, however many lines the title takes */
    this.quote.style.top = this.narrow.matches ? `${Math.round(this.title.getBoundingClientRect().bottom + 12)}px` : '';
    const out: Box[] = [];
    for (const el of [this.kick, this.h1, this.sub, this.cap, this.air, this.film.lastElementChild as HTMLElement, this.timeline, this.top, this.quote, this.lessonExit]) {
      /* a block the open room has put away keeps nothing: the globe has that room back */
      if (!el || (el as HTMLElement).hidden || getComputedStyle(el).visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.height) out.push({ x: r.left - 8, y: r.top - 6, w: r.width + 16, h: r.height + 12 });
    }
    /* nor in the strip's row at the top, from edge to edge: a town's name level with the tabs reads as one more tab */
    if (getComputedStyle(this.top).visibility !== 'hidden') {
      const t = this.top.getBoundingClientRect();
      if (t.height) out.push({ x: 0, y: 0, w: innerWidth, h: t.bottom + 8 });
    }
    /* and nothing below the line of time */
    if (getComputedStyle(this.timeline).visibility !== 'hidden') {
      const tl = this.timeline.getBoundingClientRect();
      out.push({ x: 0, y: tl.top - 10, w: innerWidth, h: innerHeight - tl.top + 10 });
    }
    /* the cities' switch at the strip's left (ui/groundSwitcher.ts) stands outside the shell, but names keep clear of it too */
    const sw = document.querySelector('.cg-switch[data-mode=globe] .cg-switch-toggle');
    if (sw && getComputedStyle(sw).display !== 'none') { const r = sw.getBoundingClientRect(); if (r.width && r.height) out.push({ x: r.left - 8, y: r.top - 6, w: r.width + 16, h: r.height + 12 }); }
    out.push(...this.extraKeep());
    return (this.rects = out);
  }
}
