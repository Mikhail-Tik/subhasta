/* lesson/player.ts — a route played in class (LESSONS.md §1).

   At the foot of the screen, over every place, one band: on the left the stop — where and when, its title, what the class is
   asked, the details to turn to, the teacher's notes folded; on the right the route's stops (the lesson's own line of time) and the
   teacher's tools: the world held or running, the pointer, the spotlight, the blank screen, the film's line, «Свободно», the
   lesson's clock, the way out. The page's own strips (the film's line, a battle's hours, a scene's buttons) stand above the band:
   nothing of a place is taken away (the author's word of 23 December: things, points and details are only ever added).

   The player never draws a place and never moves a camera: it asks the host (lesson/host.ts) to go, to hold, to show. */
import { Attention, type Tool } from './attention';
import type { LessonHost } from './host';
import { goStop, placeOfAddress, showLook, stopWhen } from './host';
import { lessonAct, LESSON_KEYS, type LessonAct } from './keys';
import { plannedMinutes, readRoute, stopsWord, type LessonRoute, type StopLook } from './route';

import { NOW_KEY } from './wake';
import { readHand, readView, viewsApart, type StopView } from './view';
import { afterTeacherPaint, Presenter, type PresenterControl } from './presenter';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e;
};
const button = (cls: string, text: string, title = ''): HTMLButtonElement => {
  const b = el('button', cls, text); b.type = 'button'; if (title) { b.title = title; b.setAttribute('aria-label', title); } return b;
};
const mmss = (ms: number): string => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** What a session of the browser keeps of the lesson that is on: a reload goes on from the same stop. */
interface Now { route: LessonRoute; index: number; started: number; free: boolean }
export function savedNow(): Now | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(NOW_KEY) ?? 'null') as Partial<Now> | null;
    if (!v) return null;
    const { route } = readRoute(v.route);
    if (!route) return null;
    return { route, index: Math.max(0, Math.min(route.stops.length - 1, Number(v.index) || 0)), started: Number(v.started) || Date.now(), free: !!v.free };
  } catch { return null; }
}

export class LessonPlayer {
  readonly element = el('section', 'cg-ls');
  private readonly card = el('div', 'cg-ls-card');
  private readonly foldB = button('cg-ls-fold', '▾');
  private readonly presentB = button('cg-ls-tool', 'Окно учителя', 'Второе окно для ноутбука учителя: заметки, следующая остановка, время, кнопки. На проекторе остаётся одна картина');
  private presenter: Presenter | null = null;
  private cancelPaint: (() => void) | null = null;
  get teacherOpen(): boolean { return !!this.presenter?.open; }
  get openingTeacher(): boolean { return this.cancelPaint !== null; }
  private readonly kick = el('p', 'cg-ls-kick');
  private readonly title = el('h2', 'cg-ls-title');
  private readonly say = el('p', 'cg-ls-say');
  private readonly looks = el('div', 'cg-ls-looks');
  private readonly note = el('details', 'cg-ls-note');
  /* U-18: by the eye — the door one can walk through, and the way back to the stop once the eye has left it */
  private readonly here = el('div', 'cg-ls-here');
  private readonly doorLine = el('span', 'cg-ls-door');
  private readonly enterB = button('cg-ls-tool cg-ls-enter', 'Войти', 'Пройти в дверь шагом, как пешком; «К остановке» вернёт сюда');
  private readonly backB = button('cg-ls-tool cg-ls-back', '↩ К остановке', 'Вернуться туда, откуда остановка смотрит');
  private home: StopView | null = null;   // the stop's view as it came in and held still: where «К остановке» brings the eye
  private homeKey = '';
  private last: StopView | null = null;
  private readySince = 0;
  private prepared = false;
  private readonly noteText = el('p', 'cg-ls-note-text');
  private readonly strip = el('nav', 'cg-ls-strip');
  private readonly stops = el('ol', 'cg-ls-stops');
  private readonly prevB = button('cg-ls-step', '‹', 'Предыдущая остановка (PageUp)');
  private readonly nextB = button('cg-ls-step', '›', 'Следующая остановка (PageDown)');
  private readonly routeB = button('cg-ls-route', '');
  private readonly list = el('div', 'cg-ls-list');
  private readonly worldB = button('cg-ls-tool cg-ls-world', '');
  private readonly tools = new Map<Tool, HTMLButtonElement>();
  private readonly filmB = button('cg-ls-tool', 'Лента фильма', 'Показать ленту фильма над лентой урока');
  private readonly freeB = button('cg-ls-tool', 'Свободно', 'Свернуть урок: ходить по месту самим, значок вернёт к остановке');
  private readonly clock = el('span', 'cg-ls-clock');
  private readonly exitB = button('cg-ls-exit', '×', 'Закончить урок');
  private readonly pill = button('cg-ls-pill', '');
  private readonly attention: Attention;
  private index = -1;
  private started = Date.now();
  private free = false;
  private want = true;              // the world held (true) or running, as the stop or the teacher last asked
  private applied = false;          // that wish is given to the place now on the screen
  private viewWant = '';            // the stop's recorded view, until the place on the screen has gone to it
  private handWant = '';            // the stop's thing in hand, after the view
  private placeKey = '';
  private tick = 0;
  private sized: ResizeObserver | null = null;
  /** the route was put away (× or a new route): the page takes its strips back */
  onEnd: () => void = () => {};

  constructor(private readonly host: LessonHost, private readonly route: LessonRoute, parent: HTMLElement = document.body) {
    const r = route;
    this.element.setAttribute('role', 'region');
    this.element.setAttribute('aria-label', `Урок: ${r.title}`);
    this.element.dataset.route = r.id;
    this.note.append(el('summary', '', 'Заметки учителя'), this.noteText);
    /* on a tablet or a phone the card folds to its title, so the class sees the place (U-6); the band measures itself again */
    this.foldB.addEventListener('click', () => {
      const on = !this.element.classList.contains('cg-ls-folded');
      this.element.classList.toggle('cg-ls-folded', on);
      this.foldB.setAttribute('aria-expanded', String(!on));
      this.foldB.textContent = on ? '▴' : '▾';
      this.foldB.title = on ? 'Показать вопрос и детали остановки' : 'Свернуть карточку: больше места картине';
    });
    this.foldB.setAttribute('aria-expanded', 'true');
    this.foldB.title = 'Свернуть карточку: больше места картине';
    this.here.hidden = true; this.backB.hidden = true; this.enterB.hidden = true; this.doorLine.hidden = true;
    this.enterB.addEventListener('click', () => { this.host.enter(); });
    this.backB.addEventListener('click', () => this.back());
    this.here.append(this.doorLine, this.enterB, this.backB);
    this.card.append(this.foldB, this.kick, this.title, this.say, this.looks, this.here, this.note);

    this.routeB.append(el('b', '', 'Урок'), el('span', '', r.title));
    this.routeB.title = 'Все остановки маршрута';
    this.routeB.setAttribute('aria-expanded', 'false');
    this.routeB.addEventListener('click', () => this.showList(this.list.hidden !== false));
    this.list.hidden = true;
    this.list.setAttribute('role', 'dialog');
    this.list.setAttribute('aria-label', `Остановки маршрута «${r.title}»`);
    r.stops.forEach((s, i) => {
      const li = el('li');
      const b = button('cg-ls-stop', '');
      b.append(el('i', '', String(i + 1)), el('span', '', s.title));
      b.title = [s.title, stopWhen(s, host.ix, host.routes)].filter(Boolean).join(' · ');
      b.addEventListener('click', () => this.go(i));
      li.append(b);
      this.stops.append(li);
    });
    this.prevB.addEventListener('click', () => this.go(this.index - 1));
    this.nextB.addEventListener('click', () => this.go(this.index + 1));
    this.worldB.addEventListener('click', () => this.world(!this.want));

    const toolbox = el('div', 'cg-ls-tools');
    const tool = (t: Tool, label: string, hint: string): void => {
      const b = button('cg-ls-tool', label, hint);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { this.attention.toggle(t); this.syncTools(); });
      this.tools.set(t, b);
    };
    tool('pointer', 'Указка', 'Указка: светящаяся точка там, где мышь или палец (P)');
    tool('spotlight', 'Прожектор', 'Прожектор: темно всё, кроме круга у указателя; Shift и колесо — шире или уже (O)');
    tool('blank', 'Затемнить', 'Затемнить экран: класс смотрит на учителя (B или точка; любая клавиша — назад)');
    this.filmB.setAttribute('aria-pressed', 'false');
    this.filmB.addEventListener('click', () => this.filmLine(!document.body.classList.contains('cg-ls-film')));
    this.freeB.addEventListener('click', () => this.setFree(true));
    this.presentB.addEventListener('click', () => this.present());
    this.exitB.addEventListener('click', () => this.end());
    this.pill.addEventListener('click', () => this.setFree(false));
    this.pill.hidden = true;
    toolbox.append(this.worldB, ...this.tools.values(), this.filmB, this.presentB, this.freeB, this.clock, this.exitB);
    this.strip.append(this.routeB, this.prevB, this.stops, this.nextB);
    this.element.append(this.list, this.card, this.strip, toolbox);
    parent.append(this.element, this.pill);
    this.attention = new Attention(parent);
    this.attention.onChange = () => this.syncTools();
    addEventListener('keydown', this.key, true);
    addEventListener('keydown', this.anyKey, true);
    this.tick = window.setInterval(() => this.update(), 250);
    document.body.classList.add('cg-ls-on');
    /* the page's strips, sheets and the room's bars stand on the band: its real height (a long task, a narrow screen), not a guess */
    if (typeof ResizeObserver === 'function') {
      this.sized = new ResizeObserver(() => this.measure());
      this.sized.observe(this.element);
    }
    this.update();
  }

  private measure(): void {
    const h = Math.ceil(this.element.getBoundingClientRect().height);
    if (h <= 0 || document.body.classList.contains('cg-ls-free') || document.body.classList.contains('cg-ls-presenting')) return;
    const was = document.documentElement.style.getPropertyValue('--ls-h');
    if (was === `${h}px`) return;
    document.documentElement.style.setProperty('--ls-h', `${h}px`);
    /* the globe and the ground size their pictures to the room left: tell them it changed */
    dispatchEvent(new Event('resize'));
  }

  get stop(): number { return this.index; }
  get routeId(): string { return this.route.id; }

  /** From a stop (the first, or the one a reload left), the lesson's clock from `started`. */
  start(index = 0, started = Date.now(), free = false): void {
    this.started = started;
    this.go(index, true);
    if (free) this.setFree(true);
  }

  go(i: number, force = false): void {
    const n = this.route.stops.length;
    if (i < 0 || i >= n || (i === this.index && !force)) return;
    this.index = i;
    const s = this.route.stops[i]!;
    this.want = !s.run;
    this.applied = false; this.placeKey = '';
    this.viewWant = s.view ?? '';
    this.handWant = s.hand ?? '';
    this.home = null; this.homeKey = ''; this.last = null; this.readySince = 0; this.prepared = false;
    this.showList(false);
    this.draw();
    this.save();
    goStop(this.host, s.at);
    this.update();
  }
  next(): void { this.go(this.index + 1); }
  prev(): void { this.go(this.index - 1); }

  /** The world held or running, by the teacher's hand: the place on the screen at once, and the next place of the same stop too. */
  world(held: boolean): void {
    this.want = held;
    if (this.host.held() !== null) { this.host.hold(held); this.applied = true; }
    this.update();
  }

  end(): void {
    clearInterval(this.tick);
    this.sized?.disconnect(); this.sized = null;
    this.cancelPaint?.(); this.cancelPaint = null;
    const p = this.presenter; this.presenter = null; p?.close();
    document.body.classList.remove('cg-ls-presenting');
    document.documentElement.style.removeProperty('--ls-h');
    removeEventListener('keydown', this.key, true);
    removeEventListener('keydown', this.anyKey, true);
    this.attention.dispose();
    this.element.remove(); this.pill.remove();
    document.body.classList.remove('cg-ls-on', 'cg-ls-free', 'cg-ls-film');
    try { sessionStorage.removeItem(NOW_KEY); } catch { /* nothing kept */ }
    this.onEnd();
  }

  private draw(): void {
    const s = this.route.stops[this.index]!, n = this.route.stops.length;
    const when = stopWhen(s, this.host.ix, this.host.routes);
    this.kick.textContent = [`Остановка ${this.index + 1} из ${n}`, when].filter(Boolean).join(' · ');
    this.title.textContent = s.title;
    this.say.textContent = s.say ?? '';
    this.say.hidden = !s.say;
    this.looks.replaceChildren();
    (s.look ?? []).forEach((l, k) => {
      const b = button('cg-ls-look', '');
      b.append(el('i', '', String(k + 1)), el('span', '', l.label));
      b.title = lookHint(l);
      b.addEventListener('click', () => showLook(this.host, l));
      this.looks.append(b);
    });
    this.looks.hidden = !s.look?.length;
    this.noteText.textContent = s.note ?? '';
    this.note.hidden = !s.note;
    this.note.open = false;
    [...this.stops.children].forEach((li, k) => {
      const b = li.firstElementChild as HTMLElement;
      b.setAttribute('aria-current', k === this.index ? 'step' : 'false');
      b.classList.toggle('cg-ls-done', k < this.index);
    });
    (this.stops.children[this.index]?.firstElementChild as HTMLElement | undefined)?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
    this.prevB.disabled = this.index <= 0;
    this.nextB.disabled = this.index >= n - 1;
    this.pill.replaceChildren(el('b', '', 'Урок'), el('span', '', `${this.index + 1} из ${n}`), el('em', '', 'вернуться к остановке'));
    this.pill.title = `Урок «${this.route.title}»: вернуться к остановке ${this.index + 1} «${s.title}»`;
    this.presenter?.draw();
  }

  /** U-4: the teacher's window. A second press brings it to the front; closing it gives this window its band back. */
  private present(): void {
    if (this.presenter?.open) { this.presenter.focus(); return; }
    let w: Window | null = null;
    try { w = window.open('', 'cg-lesson-teacher', 'popup,width=980,height=700'); } catch { w = null; }
    if (!w) { this.presentB.title = 'Браузер не открыл второе окно: разрешите всплывающие окна для этого сайта и нажмите ещё раз'; this.presentB.textContent = 'Окно не открылось'; return; }
    const self = this;
    const ctl: PresenterControl = {
      route: this.route,
      get stop() { return self.index; },
      go: (i) => this.go(i),
      act: (a) => this.act(a),
      look: (l) => showLook(this.host, l),
      when: (s) => stopWhen(s, this.host.ix, this.host.routes),
      held: () => this.host.held(),
      tool: (t) => this.attention.is(t),
      clock: () => this.clock.textContent ?? '',
      closed: () => { this.presenter = null; this.presenting(false); },
      away: () => !this.backB.hidden,
      back: () => this.back(),
    };
    this.presenter = new Presenter(w, ctl);
    this.presenting(true);
    this.cancelPaint = afterTeacherPaint(w, () => {
      this.cancelPaint = null;
      if (this.presenter?.open) dispatchEvent(new Event('resize'));
    });
  }
  private presenting(on: boolean): void {
    document.body.classList.toggle('cg-ls-presenting', on);
    this.presentB.textContent = on ? 'Окно учителя ↗' : 'Окно учителя';
    this.presentB.setAttribute('aria-pressed', String(on));
    if (on) document.documentElement.style.setProperty('--ls-h', '0px');
    else { this.cancelPaint?.(); this.cancelPaint = null; this.measure(); }
  }

  /** A few times a second: the wish to hold given to a place once it has come, the world's button and the lesson's clock. */
  private update(): void {
    const key = this.host.placeKey();
    if (key !== this.placeKey) { this.placeKey = key; if (key) this.applied = false; }
    const held = this.host.held();
    /* however long the place takes to come (a school's laptop draws a 1:1 scene in seconds, a machine without a graphics card in a
       minute); in «Свободно» the places the class walks into are the class's own */
    if (!this.applied && held !== null && key && !this.free) {
      if (held !== this.want) this.host.hold(this.want);
      this.applied = true;
    }
    /* the view the teacher recorded: once the place can take it (a scene that has drawn its rooms, a ground that has come down);
       a place of another kind than the view's (the stop's place changed since) does not take it, and is left as it opens */
    if (this.viewWant && key && !this.free) { const v = readView(this.viewWant); if (!v || this.host.see(v)) this.viewWant = ''; }
    /* the thing comes after the view: its card brings the eye to it, so a view given after it would take the eye away again */
    if (this.handWant && !this.viewWant && key && !this.free) { const h = readHand(this.handWant); if (!h || this.host.showHand(h)) this.handWant = ''; }
    /* the stop come in full — its place, the world as the teacher wants it, the recorded view and thing: read by the page's walk
       and by the smoothness check (tools/smooth.mjs --lesson); the teacher sees it as the place itself */
    this.element.dataset.stop = String(this.index);
    const ready = !!key && !this.viewWant && !this.handWant && (this.applied || held === null || this.free);
    if (!ready) this.readySince = 0; else if (!this.readySince) this.readySince = Date.now();
    const seen = this.nearby(ready, key);
    /* in full once the camera has come to rest too (a scene's flight in from the sky, a ground's eye to its place), or a while
       after the place came if its camera never rests; the film's camera is the film's, and has no view of its own to wait for */
    const full = ready && (this.free || (!this.host.arriving() && (!!this.home || !seen || Date.now() - this.readySince > 12000)));
    this.element.dataset.ready = full ? '1' : '';
    /* the stop in full: the next stop's place read ahead while the class is here (U-16) */
    if (full && !this.prepared) {
      this.prepared = true;
      const next = this.route.stops[this.index + 1]?.at;
      if (next?.kind === 'address') this.host.prepare(placeOfAddress(next.hash, this.host.ix, this.host.routes));
    }
    const now = held ?? null;
    this.worldB.disabled = now === null;
    this.worldB.textContent = now === null ? 'Мир' : now ? '▶ Пустить мир' : '❚❚ Остановить мир';
    this.worldB.title = now === null ? 'У этого места нет часов, которые можно остановить' : now ? 'Мир стоит: пустить время места (K)' : 'Остановить мир: фильм, часы боя, люди сцены (K)';
    this.worldB.setAttribute('aria-pressed', String(now === true));
    const planned = plannedMinutes(this.route), spent = Date.now() - this.started;
    this.clock.textContent = planned ? `${mmss(spent)} · ${planned}\u00a0мин` : mmss(spent);
    this.clock.title = planned ? `Идёт урока ${mmss(spent)} из ${planned} минут по плану` : `Идёт урока ${mmss(spent)}`;
    this.presenter?.tick();
  }

  /** U-18: the stop's own view, once it has come in and held still for a moment; a door by the eye and the way in; the way back
   *  once the eye has walked or flown off, gone through a door or turned away. A place with no view of its own (a film flying)
   *  offers neither until it has one. */
  private nearby(ready: boolean, key: string): StopView | null {
    const now = ready && !this.free ? this.host.view() : null;
    if (now && !this.home && this.last && !viewsApart(this.last, now) && !this.host.arriving()) { this.home = now; this.homeKey = key; }
    this.last = now;
    const away = !!now && !!this.home && (key !== this.homeKey || viewsApart(this.home, now));
    const door = ready && !this.free ? this.host.door() : null;
    /* a house's door from out of doors: the class may go in on foot itself; a door between two rooms is the scene's own bar's */
    const near = !!door && door.inside && door.far <= 25;   // across a street or a yard: the bakery's door from the queue
    this.doorLine.textContent = near ? `Рядом дверь${door.into ? ` — ${door.into.toLowerCase()}` : `: «${door.label}»`}` : '';
    this.doorLine.hidden = !near;
    this.enterB.hidden = !near;
    this.enterB.title = near ? `Войти самим, шагом: «${door.label}»; «К остановке» вернёт сюда` : '';
    this.backB.hidden = !away;
    const show = near || away;
    if (this.here.hidden === show) { this.here.hidden = !show; this.measure(); }
    return now;
  }
  /** «К остановке»: in the same place the eye flies back to the stop's view; a place left for another opens the stop again */
  private back(): void {
    if (this.home && this.host.placeKey() === this.homeKey && this.host.see(this.home)) return;
    this.go(this.index, true);
  }

  private syncTools(): void {
    for (const [t, b] of this.tools) b.setAttribute('aria-pressed', String(this.attention.is(t)));
  }
  private showList(on: boolean): void {
    this.list.hidden = !on;
    this.routeB.setAttribute('aria-expanded', String(on));
    if (!on) return;
    const r = this.route, ol = el('ol');
    r.stops.forEach((s, i) => {
      const li = el('li'), b = button('cg-ls-list-it', '');
      b.append(el('i', '', String(i + 1)), el('b', '', s.title), el('em', '', stopWhen(s, this.host.ix, this.host.routes)));
      if (s.say) b.append(el('span', '', s.say));
      if (i === this.index) b.setAttribute('aria-current', 'step');
      b.addEventListener('click', () => this.go(i));
      li.append(b); ol.append(li);
    });
    const head = el('header');
    head.append(el('h3', '', r.title), el('p', '', [stopsWord(r.stops.length), plannedMinutes(r) ? `${plannedMinutes(r)}\u00a0мин` : '', r.grade ?? ''].filter(Boolean).join(' · ')));
    const keys = el('p', 'cg-ls-keys', LESSON_KEYS.filter((k) => k.act !== 'back' && k.act !== 'first' && k.act !== 'last').map((k) => `${k.what}: ${k.how}`).join(' · '));
    this.list.replaceChildren(head, ol, keys);
  }
  private filmLine(on: boolean): void {
    document.body.classList.toggle('cg-ls-film', on);
    this.filmB.setAttribute('aria-pressed', String(on));
  }
  /** «Свободно»: the band folds into a small badge; the page is the viewer's as it was; the badge brings the stop back. */
  private setFree(on: boolean): void {
    this.free = on;
    document.body.classList.toggle('cg-ls-free', on);
    this.pill.hidden = !on;
    this.attention.off(); this.syncTools();
    this.save();
    if (on) dispatchEvent(new Event('resize')); else this.measure();
    if (!on) this.go(this.index, true);
  }
  private save(): void {
    try { sessionStorage.setItem(NOW_KEY, JSON.stringify({ route: this.route, index: this.index, started: this.started, free: this.free } satisfies Now)); } catch { /* nothing kept: a reload starts again */ }
  }

  private act(a: LessonAct): boolean {
    switch (a) {
      case 'next': this.next(); return true;
      case 'prev': this.prev(); return true;
      case 'first': this.go(0); return true;
      case 'last': this.go(this.route.stops.length - 1); return true;
      case 'world': if (this.host.held() === null) return false; this.world(!this.want); return true;
      case 'pointer': this.attention.toggle('pointer'); this.syncTools(); return true;
      case 'spotlight': this.attention.toggle('spotlight'); this.syncTools(); return true;
      case 'blank': this.attention.toggle('blank'); this.syncTools(); return true;
      case 'back': { const done = this.attention.back() || (!this.list.hidden && (this.showList(false), true)); this.syncTools(); return done; }
    }
  }
  /* the lesson's keys before the place's own (registered when the lesson starts, so before a ground's): a key the lesson takes
     goes nowhere else; in «Свободно» only the badge's way back is the lesson's, every key is the place's */
  private readonly key = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if ((e.target as HTMLElement | null)?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
    if (this.attention.is('blank')) return;   /* any key lifts the blank screen (anyKey) */
    if (this.free) return;
    const a = lessonAct(e.code);
    if (!a) return;
    if (this.act(a)) { e.preventDefault(); e.stopImmediatePropagation(); }
  };
  private readonly anyKey = (e: KeyboardEvent): void => {
    if (!this.attention.is('blank') || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    this.attention.set('blank', false); this.syncTools();
  };
}

function lookHint(l: StopLook): string {
  switch (l.kind) {
    case 'page': return `${l.label}: страница в читальном зале`;
    case 'point': return `${l.label}: показать на глобусе`;
    case 'follow': return `${l.label}: камера идёт за ним по его дороге`;
    case 'thing': return `${l.label}: взять в руки`;
    case 'hour': return `${l.label}: часы боя на ${l.time}`;
    case 'sheet': return l.label;
    case 'view': return `${l.label}: другой вид того же часа`;
  }
}
