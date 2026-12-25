/* ui/storyfilm.ts — «Пройти по глобусу» as a film (C-32): the day's pictures one by one over the whole screen.

   The sheet folds away; on the left stand the picture's place, its hour and its sentence, large, where the film's caption stood
   (the film's own titles step back while the story runs); the globe turns to the place. A real link is drawn: a line from where
   it came, with its time on the road beside it; a picture of «the same day» has no line, only its hour. Forward and back by the
   buttons, the space bar and the arrows, and by the wheel; Escape leaves and opens the sheet again on the picture it stood at.
   Where «Картины» holds an image that honestly shows the place or the day, it stands under the sentence with what it is; where a
   ground or a 1:1 scene is near, a way in. Nothing is added to the story here: it shows data/eras/1812/daystory.ts. */
import type { DayStory, StoryStop } from '../data/eras/1812/daystory';
import type { PinSpec } from '../globe/pins';
import type { MuseumPicture } from '../core/pictures';
import './styles/storyfilm.css';

export interface StoryFilmActs {
  glance(lat: number, lng: number): void;
  /** the story's own pins, or null to give the globe its pins back */
  pins(specs: PinSpec[] | null, active: string | null): void;
  /** the lines of a real link, or none */
  arcs(from: { lat: number; lng: number } | null, to: { lat: number; lng: number }[]): void;
  picture(key: string): Promise<{ pic: MuseumPicture; url: string } | null>;
  enter(e: NonNullable<StoryStop['enter']>): void;
  /** the story ends: the sheet opens again on this picture */
  left(stopId: string | null): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class StoryFilm {
  private readonly box = el('section', 'cg-sf');
  private story: DayStory | null = null;
  private i = 0;
  private wheel = 0;
  private wheelAt = 0;
  private readonly onKey = (e: KeyboardEvent): void => {
    if (!this.story) return;
    const k = e.key;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'ArrowDown') this.go(this.i + 1);
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp') this.go(this.i - 1);
    else if (k === 'Escape') this.stop();
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  };
  private readonly onWheel = (e: WheelEvent): void => {
    if (!this.story) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const now = performance.now();
    if (now - this.wheelAt > 400) this.wheel = 0;
    this.wheelAt = now; this.wheel += e.deltaY;
    if (Math.abs(this.wheel) < 80) return;
    const dir = Math.sign(this.wheel); this.wheel = -dir * 400;   // one step a gesture: what follows of the same flick is spent
    this.go(this.i + dir);
  };

  constructor(private readonly host: HTMLElement, private readonly act: StoryFilmActs) {
    this.box.hidden = true;
    this.box.setAttribute('role', 'region'); this.box.setAttribute('aria-label', 'Рассказ дня');
    host.append(this.box);
  }

  get running(): boolean { return !!this.story; }

  start(story: DayStory, from = 0): void {
    this.story = story;
    this.host.classList.add('cg-story-film');
    this.box.hidden = false;
    window.addEventListener('keydown', this.onKey, true);
    window.addEventListener('wheel', this.onWheel, { capture: true, passive: false });
    this.go(from, true);
  }

  stop(): void {
    if (!this.story) return;
    const at = this.story.stops[this.i]?.id ?? null;
    this.story = null;
    this.host.classList.remove('cg-story-film');
    this.box.hidden = true; this.box.replaceChildren();
    window.removeEventListener('keydown', this.onKey, true);
    window.removeEventListener('wheel', this.onWheel, true);
    this.act.arcs(null, []); this.act.pins(null, null);
    this.act.left(at);
  }

  private go(i: number, first = false): void {
    const s = this.story;
    if (!s) return;
    if (i < 0 || i >= s.stops.length) { if (!first && i >= s.stops.length) this.end(); return; }
    this.i = i;
    const stop = s.stops[i]!;
    /* the story's places and the ends of its lines: numbered pins of their own kind, the one on the screen lit */
    const pins: PinSpec[] = s.stops.map((x, j) => ({ id: `story-${x.id}`, name: x.place.split(',')[0]!, count: 0, badge: String(j + 1), lat: x.lat, lng: x.lng, kind: 'story' as const }));
    for (const p of stop.paths ?? []) pins.push({ id: `story-from-${p.from.name}`, name: `${p.from.name} · ${p.label}`, count: 0, lat: p.from.lat, lng: p.from.lng, kind: 'path' as const });
    this.act.pins(pins, `story-${stop.id}`);
    const paths = stop.paths ?? [];
    /* a line runs from where the thing came to where it arrived: one origin draws, two origins draw from the place to each */
    if (paths.length === 1) this.act.arcs(paths[0]!.from, [{ lat: stop.lat, lng: stop.lng }]);
    else if (paths.length) this.act.arcs({ lat: stop.lat, lng: stop.lng }, paths.map((p) => ({ lat: p.from.lat, lng: p.from.lng })));
    else this.act.arcs(null, []);
    this.act.glance(stop.lat, stop.lng);
    this.render(s, stop, i);
  }

  /** after the last picture: the film stays on it, with the way back to the sheet */
  private end(): void {
    const last = this.box.querySelector('.cg-sf-next');
    if (last) (last as HTMLButtonElement).textContent = 'К листу дня';
    this.stop();
  }

  private render(s: DayStory, stop: StoryStop, i: number): void {
    const n = s.stops.length;
    const top = el('p', 'cg-sf-kick', `Рассказ дня · ${i + 1} из ${n}`);
    const dots = el('ol', 'cg-sf-dots');
    s.stops.forEach((x, j) => {
      const d = el('li', j === i ? 'cg-sf-dot cg-sf-dot-on' : 'cg-sf-dot');
      const b = el('button', '', String(j + 1)); b.type = 'button'; b.title = x.place; b.setAttribute('aria-label', `${j + 1}: ${x.place}`);
      b.addEventListener('click', () => this.go(j));
      d.append(b); dots.append(d);
    });
    const where = el('h2', 'cg-sf-place', stop.place);
    const when = el('p', 'cg-sf-when', stop.when);
    const line = el('p', 'cg-sf-line', stop.line);
    const tie = el('p', `cg-sf-tie cg-sf-tie-${stop.tie.kind}`, stop.tie.text);
    const body: HTMLElement[] = [top, dots, where, when, line, tie];
    for (const p of stop.paths ?? []) body.push(el('p', 'cg-sf-path', `${p.from.name} → ${stop.place.split(',')[0]} · ${p.label}`));
    if (stop.picture) {
      const fig = el('figure', 'cg-sf-pic');
      const cap = el('figcaption', '', stop.picture.caption);
      fig.append(cap);
      body.push(fig);
      void this.act.picture(stop.picture.key).then((got) => {
        if (!got || this.story !== s || this.i !== i) { if (!got) fig.remove(); return; }
        const img = el('img'); img.src = got.url; img.alt = stop.picture!.caption; img.decoding = 'async';
        const credit = el('small', 'cg-sf-credit', [got.pic.inst.ru ?? got.pic.inst.en, got.pic.lic].filter(Boolean).join(' · '));
        fig.prepend(img); fig.append(credit);
      });
    }
    const more = el('details', 'cg-sf-more');
    more.append(el('summary', '', stop.note ? 'Подробнее и слова источника' : 'Слова источника'), ...(stop.note ? [el('p', 'cg-sf-note', stop.note)] : []), el('p', '', stop.words), el('p', 'cg-sf-page', stop.page));
    body.push(more);
    const bar = el('nav', 'cg-sf-bar');
    const prev = el('button', 'cg-sf-prev', '‹ Назад'); prev.type = 'button'; prev.disabled = i === 0;
    prev.addEventListener('click', () => this.go(this.i - 1));
    const next = el('button', 'cg-sf-next', i + 1 < n ? 'Дальше ›' : 'К листу дня'); next.type = 'button';
    next.addEventListener('click', () => (this.i + 1 < n ? this.go(this.i + 1) : this.stop()));
    const out = el('button', 'cg-sf-out', '× Выйти'); out.type = 'button'; out.title = 'Esc';
    out.addEventListener('click', () => this.stop());
    bar.append(prev, next);
    if (stop.enter) {
      const go = el('button', 'cg-sf-enter', stop.enter.label); go.type = 'button';
      const e = stop.enter;
      go.addEventListener('click', () => { this.stop(); this.act.enter(e); });
      bar.append(go);
    }
    bar.append(out);
    const hint = el('p', 'cg-sf-hint', 'Пробел, стрелки или колесо — дальше и назад · Esc — выйти');
    hint.style.flexBasis = '100%';
    bar.append(hint);
    this.box.replaceChildren(...body, bar);
  }
}
