import { lessonDate, locateStop, type Language, type ReadingLesson, type ReadingStop } from '../core/lesson';
import type { EraIndex } from '../core/era';
import './styles/lesson.css';

interface LessonMap {
  visit(stop: ReadingStop): void;
  project(stop: ReadingStop): { x: number; y: number } | null;
  inset(right: number, bottom: number): void;
  leave(): string;
}

const copy = {
  en: { open: 'Guided map lesson', close: 'Close', prev: 'Previous', next: 'Next', play: 'Play tour', pause: 'Pause', check: 'Check the evidence', evidence: 'Read the source', thenNow: 'Then and now', guide: 'Illustrated site guide', map: 'Map location', review: 'Return to the sources', done: 'Lesson complete', quiz: 'Source challenge', source: 'Open edition' },
  ru: { open: 'Урок на карте', close: 'Закрыть', prev: 'Назад', next: 'Далее', play: 'Показ', pause: 'Пауза', check: 'Проверить вывод', evidence: 'Читать источник', thenNow: 'Тогда и теперь', guide: 'Иллюстрированный путеводитель', map: 'Место на карте', review: 'Вернуться к источникам', done: 'Урок пройден', quiz: 'Работа с источником', source: 'Открыть издание' },
};

function element<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function button(text: string, fn: () => void, cls = 'cg-study-button'): HTMLButtonElement {
  const b = element('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
function external(label: string, url: string): HTMLAnchorElement {
  const a = element('a', 'cg-study-source', label);
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
}

export type ReadingInserts = Readonly<Record<string, ((lang: Language) => HTMLElement) | undefined>>;

export class GuidedReading {
  private readonly dialog = element('dialog', 'cg-study');
  private readonly scale = button('', () => { this.localMap = !this.localMap; this.stop(); this.showOnMap(); }, 'cg-study-scale cg-study-button');
  private localMap = false;
  private readonly caption = element('div', 'cg-study-caption');
  private readonly plate = element('div', 'cg-study-plate');
  private readonly marker = element('span', 'cg-study-globe-marker');
  private readonly announcement = element('span', 'cg-study-announcement');
  private readonly pin = element('i', 'cg-study-pin');
  private readonly sidebar = element('section', 'cg-study-page');
  private readonly header = element('header', 'cg-study-top');
  private readonly body = element('article', 'cg-study-body');
  private readonly footer = element('footer', 'cg-study-footer');
  private readonly motion = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly stops: ReadingStop[];
  private lang: Language = 'ru';
  private index = 0;
  private playing = false;
  private timer = 0;
  private map: LessonMap | null = null;
  private returnHash = '';
  private chosen: number | null = null;

  constructor(private readonly host: HTMLElement, private readonly ix: EraIndex, private readonly lesson: ReadingLesson, relief: string, private readonly inserts: ReadingInserts = {}) {
    this.stops = lesson.stops.map((s) => locateStop(ix, s));
    this.dialog.setAttribute('aria-labelledby', 'cg-study-title');
    this.plate.style.backgroundImage = 'url(' + JSON.stringify(relief) + ')';
    this.plate.setAttribute('aria-hidden', 'true');
    this.plate.append(this.pin);
    this.caption.setAttribute('aria-hidden', 'true');
    this.marker.setAttribute('aria-hidden', 'true');
    this.marker.hidden = true;
    this.announcement.setAttribute('role', 'status');
    this.announcement.setAttribute('aria-live', 'polite');
    this.sidebar.append(this.header, this.body, this.footer);
    this.dialog.append(this.plate, this.scale, this.caption, this.marker, this.sidebar, this.announcement);
    this.host.append(this.dialog);
    this.dialog.addEventListener('cancel', (e) => { e.preventDefault(); this.close(); });
    this.dialog.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.metaKey || e.altKey || e.ctrlKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault();
      this.step(e.key === 'ArrowRight' ? 1 : -1);
    });
    this.dialog.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    this.body.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('details, a, button')) this.stop();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stop(); });
    this.motion.addEventListener('change', () => { this.stop(); if (this.open) this.showOnMap(); });
    new ResizeObserver(() => { if (this.open) this.inset(); }).observe(this.sidebar);
    addEventListener('hashchange', () => {
      if (location.hash === this.hash) this.show();
      else if (this.open) this.close(false);
    });
  }

  get hash(): string { return '#lesson-' + this.lesson.id; }
  get open(): boolean { return this.dialog.open; }

  launcher(): HTMLButtonElement {
    const b = button(copy.ru.open, () => this.show(), 'cg-link cg-study-launch');
    b.setAttribute('aria-haspopup', 'dialog');
    return b;
  }
  connect(map: LessonMap | null): void {
    this.map = map;
    if (this.open) this.showOnMap();
  }
  show(): void {
    if (this.open) return;
    this.returnHash = location.hash === this.hash ? '' : location.hash;
    this.host.classList.add('cg-studying');
    this.dialog.showModal();
    this.render();
    this.showOnMap();
    this.setHash(this.hash);
    this.focusTitle();
  }
  private close(restore = true): void {
    this.stop();
    this.dialog.close();
    this.host.classList.remove('cg-studying');
    const chapter = this.map?.leave();
    if (restore) this.setHash(chapter ? '#' + chapter : this.returnHash);
  }
  private setHash(hash: string): void {
    try { history.replaceState(null, '', hash || location.pathname + location.search); } catch { /* sandboxed artifact */ }
  }
  private inset(): void {
    const r = this.sidebar.getBoundingClientRect();
    const below = getComputedStyle(this.dialog).flexDirection === 'column';
    this.map?.inset(below ? 0 : r.width, below ? r.height : 0);
  }
  private showOnMap(): void {
    const stop = this.stops[Math.min(this.index, this.stops.length - 1)]!;
    const flat = !this.map || this.motion.matches;
    this.dialog.classList.toggle('cg-study-flat', flat);
    if (this.map) {
      this.inset();
      this.map.visit(stop);
    }
    // Both relief and pin use equirectangular coordinates. No route is inferred between records.
    if (flat) this.projectPlate(stop);
    this.marker.textContent = stop.place[this.lang];
    this.positionMarker();
    this.caption.replaceChildren(element('small', '', copy[this.lang].map), element('strong', '', stop.place[this.lang]),
      element('span', '', stop.lat.toFixed(2) + '°, ' + stop.lng.toFixed(2) + '°'));
  }
  private projectPlate(stop: ReadingStop): void {
    // Fit other nearby stops as context. At world scale two neighbouring towns can occupy one pixel.
    const nearby = this.stops.filter((s) => Math.abs(s.lng - stop.lng) < 3 && Math.abs(s.lat - stop.lat) < 2);
    const west = Math.min(...nearby.map((s) => s.lng)), east = Math.max(...nearby.map((s) => s.lng));
    const south = Math.min(...nearby.map((s) => s.lat)), north = Math.max(...nearby.map((s) => s.lat));
    const zoom = this.localMap ? Math.min(72, 360 / Math.max(4, (east - west) * 1.8, (north - south) * 3.6)) : 1;
    const cx = (180 + (west + east) / 2) / 360, cy = (90 - (south + north) / 2) / 180;
    this.plate.style.backgroundSize = zoom * 100 + '% ' + zoom * 100 + '%';
    this.plate.style.backgroundPosition = zoom === 1 ? 'center' :
      ((cx * zoom - .5) / (zoom - 1) * 100) + '% ' + ((cy * zoom - .5) / (zoom - 1) * 100) + '%';
    const projection = (s: ReadingStop) => ({
      x: zoom === 1 ? (180 + s.lng) / 360 : .5 + ((180 + s.lng) / 360 - cx) * zoom,
      y: zoom === 1 ? (90 - s.lat) / 180 : .5 + ((90 - s.lat) / 180 - cy) * zoom,
    });
    const place = (marker: HTMLElement, s: ReadingStop): void => {
      const p = projection(s);
      marker.style.left = p.x * 100 + '%'; marker.style.top = p.y * 100 + '%';
    };
    this.plate.querySelectorAll('.cg-study-neighbour').forEach((n) => n.remove());
    if (this.localMap) {
      const seen = new Set([stop.lat + ',' + stop.lng]);
      for (const s of nearby) {
        const key = s.lat + ',' + s.lng;
        if (seen.has(key)) continue;
        seen.add(key);
        const dot = element('i', 'cg-study-neighbour');
        place(dot, s); this.plate.prepend(dot);
      }
    }
    place(this.pin, stop);
    this.scale.textContent = this.localMap ? (this.lang === 'en' ? 'Show world map' : 'Карта мира') : (this.lang === 'en' ? 'Zoom to region' : 'Приблизить регион');
    this.scale.setAttribute('aria-pressed', String(this.localMap));
  }
  positionMarker(): void {
    if (!this.open || !this.map || this.motion.matches) return;
    const stop = this.stops[Math.min(this.index, this.stops.length - 1)]!;
    const at = this.map.project(stop);
    this.marker.hidden = !at;
    if (at) this.marker.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px)';
  }
  private focusTitle(): void { this.body.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); }
  private step(dir: number): void {
    this.stop();
    this.move(Math.min(this.stops.length, Math.max(0, this.index + dir)));
    this.focusTitle();
  }
  private move(index: number): void {
    this.index = index;
    this.render();
    this.showOnMap();
    this.body.scrollTop = 0;
    if (this.playing) this.announcement.textContent = this.body.querySelector('h2')?.textContent ?? '';
  }
  private stop(): void {
    clearTimeout(this.timer);
    if (!this.playing) return;
    this.playing = false;
    this.controls();
  }
  private advance(): void {
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      if (!this.open || !this.playing) return;
      if (this.index + 1 >= this.stops.length) this.stop();
      else { this.move(this.index + 1); this.advance(); }
    }, 14000);
  }
  private controls(): void {
    const c = copy[this.lang];
    this.footer.replaceChildren();
    if (this.index === this.stops.length) {
      this.footer.append(button(c.review, () => { this.move(0); this.focusTitle(); }));
      return;
    }
    const prev = button('← ' + c.prev, () => this.step(-1));
    prev.disabled = this.index === 0;
    const play = button(this.playing ? c.pause : c.play, () => {
      if (this.playing) this.stop();
      else {
        this.playing = true;
        if (this.index === this.stops.length - 1) this.move(0);
        else this.controls();
        this.advance();
      }
      this.footer.querySelector<HTMLButtonElement>('[aria-pressed]')?.focus();
    });
    play.setAttribute('aria-pressed', String(this.playing));
    const next = this.index === this.stops.length - 1 ? c.check : c.next + ' →';
    this.footer.append(prev, play, button(next, () => this.step(1), 'cg-study-button cg-study-next'));
  }
  private render(): void {
    const lang = this.lang, c = copy[lang];
    this.dialog.lang = lang;
    const switchLang = button(lang === 'ru' ? 'English' : 'Русский', () => {
      this.stop(); this.lang = lang === 'ru' ? 'en' : 'ru'; this.render(); this.showOnMap(); this.focusTitle();
    });
    switchLang.lang = lang === 'ru' ? 'en' : 'ru';
    this.header.replaceChildren(element('span', '', c.open), switchLang, button(c.close + ' ×', () => this.close()));
    this.body.replaceChildren();
    const title = element('h1', '', this.lesson.title[lang]);
    title.id = 'cg-study-title';
    this.body.append(title);
    const rail = element('nav', 'cg-study-rail');
    rail.setAttribute('aria-label', c.map);
    this.stops.forEach((s, i) => {
      const b = button(String(i + 1), () => { this.stop(); this.move(i); this.focusTitle(); });
      b.setAttribute('aria-label', (i + 1) + '. ' + s.place[lang] + ' · ' + s.voice[lang]);
      if (i === this.index) b.setAttribute('aria-current', 'step');
      rail.append(b);
    });
    this.body.append(rail);
    if (this.index === this.stops.length) this.exercise();
    else this.read(this.stops[this.index]!);
    this.controls();
  }

  private read(stop: ReadingStop): void {
    const lang = this.lang, c = copy[lang];
    const title = element('h2', '', stop.place[lang] + ' · ' + stop.voice[lang]);
    title.tabIndex = -1;
    this.body.append(element('p', 'cg-study-date', lessonDate(stop.date, lang, stop.dual)), title,
      element('p', 'cg-study-narrative', stop.text[lang]), element('p', 'cg-study-reading', stop.reading[lang]));
    const details = element('details', 'cg-study-details');
    details.append(element('summary', '', c.evidence));
    if (stop.node?.excerpt) {
      const q = element('blockquote', '', stop.node.excerpt.text);
      q.lang = stop.node.excerpt.lang;
      details.append(q);
    }
    for (const p of stop.citations) {
      const s = this.ix.source(p.sourceId);
      if (!s) continue;
      const marks = lang === 'ru'
        ? { V: 'сверено по изданию', S: 'по надёжному изданию', U: 'не проверено' }
        : { V: 'checked against the edition', S: 'secondary verification', U: 'unverified' };
      const citation = element('p', '', s.authorOrInstitution + ' · ' + s.title + '. ' + p.citationDetail);
      citation.append(' · ' + p.certainty + ' (' + marks[p.certainty] + ').');
      if (s.url) citation.append(' ', external(c.source + ' ↗', s.url));
      details.append(citation);
    }
    this.body.append(details);
    if (stop.thenNow) {
      const s = this.ix.source(stop.thenNow.sourceId);
      const panel = element('section', 'cg-study-now');
      panel.append(element('h3', '', c.thenNow), element('p', '', stop.thenNow.text[lang]));
      if (s?.url) panel.append(external(c.guide + ' ↗', s.url));
      this.body.append(panel);
    }
    const extra = stop.nodeId && this.inserts[stop.nodeId];
    if (extra) this.body.append(extra(lang));
  }

  private exercise(): void {
    const lang = this.lang, c = copy[lang];
    const title = element('h2', '', this.lesson.question[lang]);
    title.tabIndex = -1;
    this.body.append(element('p', 'cg-study-date', c.quiz), title);
    const result = element('p', 'cg-study-result');
    result.setAttribute('role', 'status');
    const choices = element('div', 'cg-study-answers');
    const choose = (index: number): void => {
      this.chosen = index;
      const answer = this.lesson.answers[index]!;
      Array.from(choices.children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      result.textContent = (answer.correct ? c.done + '. ' : '') + answer.feedback[lang];
    };
    this.lesson.answers.forEach((a, i) => {
      const b = button(a.text[lang], () => choose(i));
      b.setAttribute('aria-pressed', 'false');
      choices.append(b);
    });
    this.body.append(choices, result);
    if (this.chosen !== null) choose(this.chosen);
  }
}
