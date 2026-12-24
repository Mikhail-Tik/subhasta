/* ui/timeline.ts — the one control: a line of time with the chapters as its spans.
   A hand on it scrubs; a tap flies there; the arrows step from scene to scene; the space bar plays. */
import type { EraIndex } from '../core/era';
import type { Frame } from '../core/frame';
import { roman } from './format';
import { scenesRead } from '../core/scenes';
import { formatDualDay, isoToJdn } from '../core/calendar';

export interface TimelineActions {
  scrub(t: number): void; fly(t: number): void; step(dir: 1 | -1): void; toggle(): void; touched(): void;
  /** a scene after a painting (core/scenes.ts): its diamond on the line opens it — optional */
  scene?(id: string): void;
}

export class Timeline {
  private readonly track = document.createElement('div');
  private readonly done = document.createElement('i');
  private readonly head = document.createElement('i');
  private readonly play = document.createElement('button');
  private readonly now = document.createElement('div');
  private readonly spans: HTMLElement[] = [];
  private chapter = -1; private playing: boolean | null = null; private lastT = -1;
  private names: HTMLElement | null = null;
  private readonly labels: { full: string; short: string; long: string; year: string }[] = [];
  private fitW = -1; private fitCh = -2; private oneYear = false;
  /** the names' widths as laid out, by their font and text: measured once, not again at every change of chapter (each measure
   *  lays the page out again, ≈ 45 ms a change on the plan's way down, D-46); forgotten when a font comes in or changes */
  private readonly widths = new Map<string, number>(); private fontKey = '';

  constructor(host: HTMLElement, private readonly ix: EraIndex, private readonly act: TimelineActions) {
    /* a font that comes in after a measure changes the names' widths: measured again, and laid out again at the next frame */
    globalThis.document?.fonts?.addEventListener?.('loadingdone', () => { this.widths.clear(); this.fitW = -1; });
    this.play.type = 'button'; this.play.className = 'cg-play'; this.play.append(document.createElement('i'));
    this.play.addEventListener('click', () => { act.touched(); act.toggle(); });

    this.track.className = 'cg-track'; this.track.tabIndex = 0;
    this.track.setAttribute('role', 'slider'); this.track.setAttribute('aria-label', 'Линия времени');
    this.track.setAttribute('aria-valuemin', '0'); this.track.setAttribute('aria-valuemax', '100');
    const line = document.createElement('div'); line.className = 'cg-line';
    this.done.className = 'cg-done'; this.head.className = 'cg-head';
    line.append(this.done);
    for (const b of ix.beats) { const tick = document.createElement('i'); tick.className = b.beatInChapter ? 'cg-tick' : 'cg-tick cg-tick-ch'; tick.style.left = `${(b.t * 100).toFixed(3)}%`; line.append(tick); }
    const end = document.createElement('i'); end.className = 'cg-tick cg-tick-ch'; end.style.left = '100%'; line.append(end);
    line.append(this.head);
    /* scenes after paintings: a small diamond at the scene's day, where the film's days reach it */
    /* the scene diamonds are buttons of their own: they stand on a layer over the line, beside the slider and not inside it
       (a slider holds no other control) */
    const marks = document.createElement('div'); marks.className = 'cg-marks';
    if (act.scene) {
      void scenesRead(ix.pkg.eraId).then((f) => {
        for (const sc of f?.scenes ?? []) {
          const d = isoToJdn(sc.date) + 0.5, a = ix.dayOfT(0), z = ix.dayOfT(1);
          /* a scene before the film's first day or after its last stands at that end of the line, its date in its name */
          const out = d < a ? 0 : d > z ? 1 : null;
          const b = document.createElement('button');
          b.type = 'button'; b.className = out === null ? 'cg-scene-tick' : 'cg-scene-tick cg-scene-tick-out'; b.style.left = `${((out ?? ix.tOfDay(d)) * 100).toFixed(3)}%`;
          b.title = `Сцена по картине: ${sc.title}${out === null ? '' : ` — ${formatDualDay(sc.date, ' г.', ix.dual)}, ${out === 0 ? 'до начала' : 'после конца'} фильма`}`; b.setAttribute('aria-label', b.title);
          b.addEventListener('pointerdown', (e) => e.stopPropagation());
          b.addEventListener('click', () => { act.touched(); act.scene?.(sc.id); });
          marks.append(b);
        }
      });
    }
    const names = document.createElement('div'); names.className = 'cg-spans';
    /* A cartridge that runs through several years names the year where it changes. The chapters' names stand at their own
       ticks; where a span is too narrow for its name the name gives way (fit()), and the span shows it on a hover card. */
    const years = ix.chapters.map((c) => [c.date.start.slice(0, 4), (c.date.end ?? c.date.start).slice(0, 4)] as const);
    const oneYear = new Set(years.flat()).size === 1; this.oneYear = oneYear;
    ix.chapters.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = c.timelineStart > 0.78 ? 'cg-span cg-span-end' : 'cg-span';
      b.style.left = `${(c.timelineStart * 100).toFixed(3)}%`; b.style.width = `${((c.timelineEnd - c.timelineStart) * 100).toFixed(3)}%`;
      const name = document.createElement('b'); name.textContent = c.title;
      const bare = c.dateDisplay.replace(/\s*\d{4}\s*г\.$/, '');
      const yearNew = !oneYear && (i === 0 || years[i - 1]![0] !== years[i]![0]);
      const date = document.createElement('small');
      const long = oneYear || bare === c.dateDisplay ? bare : `${years[i]![0]} · ${bare}`;
      date.textContent = long;
      const card = document.createElement('span'); card.className = 'cg-span-card';
      const cn = document.createElement('em'); cn.textContent = `${roman(c.order)} · ${c.title}`;
      const cd = document.createElement('span'); cd.textContent = c.dateDisplay;
      card.append(cn, cd);
      b.append(name, date, card);
      b.setAttribute('aria-label', `Глава ${c.order}. ${c.title}. ${c.dateDisplay}`);
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.addEventListener('click', () => { act.touched(); act.fly(c.timelineStart); });
      names.append(b); this.spans.push(b);
      this.labels.push({ full: c.title, short: c.title.split(/[.:]/)[0]!.trim(), long, year: yearNew ? years[i]![0] : '' });
    });
    this.names = names;
    /* a resize mid-slide can report a width the strip does not keep (a sheet opened while another closes): look once more when
       the slide has had time to end */
    let settle = 0;
    new ResizeObserver(() => { this.fit(); clearTimeout(settle); settle = window.setTimeout(() => this.fit(), 650); }).observe(names);
    host.addEventListener('transitionend', (e) => { if (e.target === host) this.fit(); });
    this.track.append(line);
    const main = document.createElement('div'); main.className = 'cg-tl-main';
    main.append(this.track, marks, names);
    this.now.className = 'cg-now';
    host.append(this.play, main, this.now);
    this.bind(line);
  }

  private bind(line: HTMLElement): void {
    const at = (e: PointerEvent): number => { const r = line.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
    let down: { x: number; time: number; moved: boolean } | null = null;
    this.track.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      this.track.setPointerCapture(e.pointerId);
      down = { x: e.clientX, time: performance.now(), moved: false };
      this.track.classList.add('cg-held');
      this.act.touched();
    });
    this.track.addEventListener('pointermove', (e) => {
      if (!down) return;
      if (Math.abs(e.clientX - down.x) > 3) down.moved = true;
      if (down.moved) this.act.scrub(at(e));
    });
    const up = (e: PointerEvent): void => {
      if (!down) return;
      const tap = !down.moved && performance.now() - down.time < 400;
      down = null; this.track.classList.remove('cg-held');
      if (tap) this.act.fly(at(e));
    };
    this.track.addEventListener('pointerup', up);
    this.track.addEventListener('pointercancel', () => { down = null; this.track.classList.remove('cg-held'); });
    const keys = (e: KeyboardEvent): void => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
      /* a presenter's remote sends PageDown and PageUp for «next» and «back» */
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') this.act.step(1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') this.act.step(-1);
      else if (e.key === 'Home') this.act.fly(0);
      else if (e.key === 'End') this.act.fly(1);
      else if (e.key === ' ' || e.key === 'k' || e.key === 'л') this.act.toggle();
      else return;
      e.preventDefault(); this.act.touched();
    };
    addEventListener('keydown', keys);
  }

  /** Lay the names out along the line: each stands at its chapter's tick, in full where it has the room, in short (the part
      before a full stop: «Фили. Москва» → «Фили») where that fits, else it gives way. The chapter on the screen always shows
      its name; the names it covers give way to it. A date shows under a name where it fits before the next name; otherwise
      only the year where it changes. Pure layout: it reads the widths, never the frame. */
  private fit(): void {
    const host = this.names; if (!host) return;
    const W = host.clientWidth; if (W <= 0) return;
    if (W === this.fitW && this.chapter === this.fitCh) return;
    this.fitW = W; this.fitCh = this.chapter;
    const GAP = 14;
    const probe = document.createElement('b'); probe.className = 'cg-span-probe'; host.append(probe);
    const sprobe = document.createElement('small'); sprobe.className = 'cg-span-probe'; host.append(sprobe);
    const fk = `${getComputedStyle(probe).font}|${getComputedStyle(sprobe).font}`;
    if (fk !== this.fontKey) { this.widths.clear(); this.fontKey = fk; }
    const measure = (el: HTMLElement, k: string, t: string): number => {
      const key = k + t, have = this.widths.get(key);
      if (have !== undefined) return have;
      el.textContent = t;
      const w = el.getBoundingClientRect().width;
      this.widths.set(key, w);
      return w;
    };
    const width = (t: string): number => measure(probe, 'b|', t), swidth = (t: string): number => measure(sprobe, 's|', t);
    const n = this.spans.length;
    const x = this.ix.chapters.map((c) => c.timelineStart * W);
    const pick: (string | null)[] = new Array(n).fill(null);
    const box: [number, number][] = [];
    const free = (a: number, z: number): boolean => box.every(([p, q]) => z + GAP <= p || a >= q + GAP) && z <= W + 2;
    const order = [...Array(n).keys()];
    if (this.chapter >= 0) { order.splice(order.indexOf(this.chapter), 1); order.unshift(this.chapter); }
    /* first every name in short, the chapter on the screen in full; then each name grows to its full form where it has room */
    const at = (i: number, t: string): [number, number] => { const w = width(t), a = Math.min(x[i]!, W - w); return [a, a + w]; };
    const slot: ([number, number] | null)[] = new Array(n).fill(null);
    for (const i of order) {
      const L = this.labels[i]!, t = i === this.chapter ? L.full : L.short, [a, z] = at(i, t);
      if (i === this.chapter || free(a, z)) { pick[i] = t; slot[i] = [a, z]; box.push([a, z]); }
    }
    for (const i of order) {
      const L = this.labels[i]!; if (!pick[i] || pick[i] === L.full) continue;
      const k = box.indexOf(slot[i]!); box.splice(k, 1);
      const [a, z] = at(i, L.full);
      if (free(a, z)) { pick[i] = L.full; slot[i] = [a, z]; }
      box.push(slot[i]!);
    }
    const starts = pick.map((p, i) => (p ? Math.min(x[i]!, W - width(p)) : null));
    this.spans.forEach((s, i) => {
      const L = this.labels[i]!, b = s.firstElementChild as HTMLElement, sm = b.nextElementSibling as HTMLElement;
      s.classList.toggle('cg-mute', !pick[i]);
      if (pick[i]) b.textContent = pick[i];
      const a = starts[i] ?? x[i]!;
      b.style.translate = pick[i] && a < x[i]! ? `${(a - x[i]!).toFixed(1)}px 0` : '';
      /* the room for a date: to the next name that shows */
      let next = W; for (let j = i + 1; j < n; j++) if (starts[j] !== null) { next = starts[j]!; break; }
      const room = next - x[i]! - GAP;
      const t = !pick[i] ? '' : this.oneYear ? (swidth(L.long) <= room ? L.long : '') : L.year && swidth(L.year) <= room ? L.year : '';
      sm.textContent = t; sm.style.translate = b.style.translate;
    });
    probe.remove(); sprobe.remove();
  }

  update(frame: Frame, playing: boolean): void {
    /* a panel sliding in narrows the line: the names are laid out again at the width it settles on */
    if (this.names && this.names.clientWidth !== this.fitW) this.fit();
    if (frame.t !== this.lastT) {
      this.lastT = frame.t;
      const pct = `${(frame.t * 100).toFixed(3)}%`;
      this.done.style.width = pct; this.head.style.left = pct;
      this.track.setAttribute('aria-valuenow', (frame.t * 100).toFixed(1));
    }
    if (frame.chapterIndex !== this.chapter) {
      this.chapter = frame.chapterIndex;
      this.spans.forEach((s, i) => { s.classList.toggle('cg-past', i < this.chapter); s.classList.toggle('cg-here', i === this.chapter); });
      const c = this.ix.chapters[this.chapter]!;
      this.now.textContent = `${roman(c.order)} · ${c.title}`;
      this.track.setAttribute('aria-valuetext', `Глава ${c.order}. ${c.title}. ${c.dateDisplay}`);
      this.fit();
    }
    if (playing !== this.playing) {
      this.playing = playing;
      this.play.classList.toggle('cg-playing', playing);
      this.play.setAttribute('aria-label', playing ? 'Пауза' : 'Пуск');
    }
  }
}
