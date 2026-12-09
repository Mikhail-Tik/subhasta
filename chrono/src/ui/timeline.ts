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

  constructor(host: HTMLElement, private readonly ix: EraIndex, private readonly act: TimelineActions) {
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
          line.append(b);
        }
      });
    }
    const names = document.createElement('div'); names.className = 'cg-spans';
    /* a cartridge that runs through several years names the year where it changes: «1807 · 2–25 июня (14 июня — 7 июля)» */
    const years = ix.chapters.map((c) => [c.date.start.slice(0, 4), (c.date.end ?? c.date.start).slice(0, 4)] as const);
    const oneYear = new Set(years.flat()).size === 1;
    ix.chapters.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cg-span'; b.style.flex = `${(c.timelineEnd - c.timelineStart).toFixed(4)} 1 0`;
      const name = document.createElement('b'); name.textContent = c.title;
      const date = document.createElement('small'); const bare = c.dateDisplay.replace(/\s*\d{4}\s*г\.$/, '');
      date.textContent = oneYear || (i > 0 && years[i - 1]![1] === years[i]![0]) || bare === c.dateDisplay ? bare : `${years[i]![0]} · ${bare}`;
      b.append(name, date);
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.addEventListener('click', () => { act.touched(); act.fly(c.timelineStart); });
      names.append(b); this.spans.push(b);
    });
    this.track.append(line, names);
    this.now.className = 'cg-now';
    host.append(this.play, this.track, this.now);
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

  update(frame: Frame, playing: boolean): void {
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
    }
    if (playing !== this.playing) {
      this.playing = playing;
      this.play.classList.toggle('cg-playing', playing);
      this.play.setAttribute('aria-label', playing ? 'Пауза' : 'Пуск');
    }
  }
}
