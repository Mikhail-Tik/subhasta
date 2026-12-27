/* ui/fieldbar.ts — the hours of a battle.

   The film stands still on the battle's day; the battle's own hours run on one strip at the foot of the screen: play and pause,
   the hour, the phases the sources name as marks on the line, and — on the ground — the clock's speed and the way down to a man's
   height and back up. One row, on a phone too. The sheet «Часы боя» holds the rest: the phase in force, every phase by its hour,
   the key of the plan and how the plan was made. Both are a function of the battle and the hour: the plate (or the ground) above
   them draws every unit where the sources put it at that hour. */
import { formatDual, isoToJdn, jdnToIso } from '../core/calendar';
import { type Known, knownOf, monthText } from '../field3d/when';
import type { TacticalBattle } from '../types/chronoglobe';

export interface FieldBarActions {
  minutes(m: number): void;
  details(battleId: string): void;
  touched(): void;
  /** the hour on the strip was pressed: the sheet with every phase */
  phases?(): void;
}

/** The ground's own clock, played in real time: while the ground is open, ▶ plays it instead of stepping the plan's hours. */
export interface LiveClock { toggle(): void }

const clock = (m: number): string => { const d = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(Math.round(d % 60)).padStart(2, '0')}`; };
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

/** a phase on the line: its minute, its hour as the source says it, and what the record knows of its time (field3d/when.ts) */
interface Stamp { m: number; real: number; label: string; title: string; text: string; day: number; known: Known; month: string }

/** All days on a multi-day strip need a date, including the opening morning.
 * A stand on the eve (negative minutes) also makes a second day visible. */
export function showStripDay(lo: number, hi: number, minute: number, precision: Known): boolean {
  return precision !== 'hour' || Math.floor(minute / 1440) !== 0 || Math.floor(lo / 1440) !== Math.floor(hi / 1440);
}

export class FieldBar {
  /** the sheet «Часы боя» */
  readonly element = el('section', 'cg-fb');
  /** the strip of time at the foot of the screen */
  readonly strip = el('section', 'cg-ts');
  /** where the ground puts its own controls: the clock's speed, the way down and up */
  readonly slot = el('div', 'cg-ts-slot');
  /** the seconds of the ground's live clock (written by the ground; empty on the plan) */
  readonly seconds = el('small', 'cg-ts-sec');
  private readonly title = el('h2');
  private readonly date = el('p');
  private readonly phase = el('p', 'cg-fb-phase');
  private readonly list = el('ol', 'cg-fb-list');
  private readonly play = el('button', 'cg-play cg-ts-play');
  private readonly time = el('button', 'cg-ts-time');
  private readonly day = el('span', 'cg-ts-day');
  private readonly hhmm = el('b');
  private readonly range = el('input', 'cg-fb-range');
  private readonly ticks = el('div', 'cg-fb-ticks');
  private battle: TacticalBattle | null = null;
  private stamps: Stamp[] = [];
  private timer = 0;
  private live: LiveClock | null = null;
  value = 0;

  /** `key`: the sides as the plan colours them. */
  constructor(host: HTMLElement, private readonly dual: boolean, key: { name: string; colour: string }[], private readonly act: FieldBarActions) {
    /* the strip */
    const s = this.strip;
    s.hidden = true;
    s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Время сражения');
    this.play.type = 'button'; this.play.setAttribute('aria-label', 'Пустить часы сражения (пробел)'); this.play.title = 'Пуск и пауза (пробел)';
    this.play.append(el('i'));
    this.play.addEventListener('click', () => { this.toggle(); this.act.touched(); });
    const step = (dir: 1 | -1): HTMLButtonElement => {
      const b = el('button', 'cg-ts-step', dir > 0 ? '›' : '‹');
      b.type = 'button';
      b.setAttribute('aria-label', dir > 0 ? 'Следующая фаза (PageDown)' : 'Предыдущая фаза (PageUp)'); b.title = b.getAttribute('aria-label')!;
      b.addEventListener('click', () => { this.step(dir); this.act.touched(); });
      return b;
    };
    this.time.type = 'button';
    this.time.title = 'Ход сражения: все фазы по часам';
    this.time.append(this.day, this.hhmm, this.seconds);
    this.time.addEventListener('click', () => { this.act.phases?.(); this.act.touched(); });
    this.range.type = 'range'; this.range.step = '5';
    this.range.setAttribute('aria-label', 'Час сражения');
    this.range.addEventListener('input', () => { this.stop(); this.setMinutes(Number(this.range.value)); this.act.touched(); });
    const track = el('div', 'cg-fb-track cg-ts-track');
    track.append(this.range, this.ticks);
    this.ticks.className = 'cg-fb-ticks';
    s.append(this.play, step(-1), this.time, step(1), track, this.slot);
    host.append(s);

    /* the sheet */
    const e = this.element;
    e.hidden = true;
    e.setAttribute('aria-label', 'Часы сражения');
    const head = el('header');
    head.append(el('p', 'cg-fb-kick', 'Поле боя · схема по описаниям источников'), this.title, this.date);
    /* the key of the plan: the sides' colours, the signs of the arms, and how the plan was made */
    const legend = el('div', 'cg-fb-key');
    for (const k of key) { const sp = el('span'), i = el('i'); i.style.background = k.colour; sp.append(i, k.name); legend.append(sp); }
    const sign = (d: string, name: string, dot = false): void => {
      const sp = el('span');
      sp.innerHTML = `<svg viewBox="0 0 22 13" aria-hidden="true"><rect x=".5" y=".5" width="21" height="12" fill="none" stroke="currentColor"/>${d ? `<path d="${d}" stroke="currentColor" fill="none"/>` : ''}${dot ? '<circle cx="11" cy="6.5" r="2.4" fill="currentColor"/>' : ''}</svg>`;
      sp.append(name);
      legend.append(sp);
    };
    sign('M.5 .5L21.5 12.5M21.5 .5L.5 12.5', 'пехота'); sign('M.5 12.5L21.5 .5', 'конница'); sign('', 'артиллерия', true);
    const note = el('p', 'cg-fb-note', 'Схема по описаниям источников, а не съёмка местности: места частей и укреплений приблизительны. Пунктир — путь части, стрелка — её следующее движение.');
    const more = el('button', 'cg-link', 'Части, ставки, потери');
    more.type = 'button';
    more.addEventListener('click', () => { if (this.battle) this.act.details(this.battle.id); });
    const links = el('div', 'cg-fb-links');
    links.append(more);
    const listHead = el('h3', 'cg-fb-h', 'Ход сражения по часам');
    e.append(head, this.phase, listHead, this.list, legend, note, links);
  }

  /** In a battle: the strip is on the screen. */
  get active(): boolean { return !this.strip.hidden; }
  /** The hours of the phases the sources name, in order: for «next» and «back» from the keys or a presenter's remote. */
  get phaseMinutes(): number[] { return this.stamps.map((s) => s.m); }
  /** The phase in force at this minute: its hour as the source says it, its title and its text. */
  phaseAt(m: number): { label: string; title: string; text: string } | null {
    let cur: Stamp | null = null;
    for (const s of this.stamps) if (s.m <= m) cur = s;
    return cur;
  }
  /** Plays or stops the hours, as ▶ does: the ground's live clock while the ground is open, else the plan's steps. */
  toggle(): void {
    if (this.live) { this.live.toggle(); return; }
    if (this.timer) this.stop(); else this.start();
  }
  /** The ground opens (its clock plays in real time) or closes (▶ steps the plan again). */
  setLive(live: LiveClock | null): void {
    this.stop();
    this.live = live;
    this.seconds.textContent = '';
    this.strip.classList.toggle('cg-ts-live', !!live);
  }
  /** The ground's clock runs or holds: ▶ shows which. */
  showPlaying(on: boolean): void {
    this.play.classList.toggle('cg-playing', on);
    this.play.setAttribute('aria-label', on ? 'Пауза (пробел)' : 'Пустить часы сражения (пробел)');
  }
  /** The sheet opened: the phase in force is brought into its middle. */
  reveal(): void {
    const now = this.list.querySelector<HTMLElement>('.cg-fb-now'), sc = this.element.closest<HTMLElement>('.cg-sheet-body');
    if (now && sc) sc.scrollTop = Math.max(0, now.offsetTop - sc.offsetTop - sc.clientHeight / 2 + now.offsetHeight / 2);
  }
  /** To the next or the previous phase the sources name. */
  step(dir: 1 | -1): void {
    const now = this.value, ms = this.phaseMinutes;
    const to = dir > 0 ? ms.find((m) => m > now) : [...ms].reverse().find((m) => m < now);
    if (to !== undefined) { this.stop(); this.setMinutes(to); }
  }

  show(b: TacticalBattle, minutes?: number): number {
    this.battle = b;
    const first = isoToJdn(b.date.start);
    const at = (time: string, date?: string): number => (date ? isoToJdn(date) - first : 0) * 1440 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
    const ph = b.phases.map((p) => at(p.time, p.date)), pos = b.units.flatMap((u) => u.positions.map((p) => at(p.time, p.date)));
    const times = [...ph, ...pos];
    let lo = Math.min(...times);
    const hi = Math.max(...times);
    /* a phase told days before anyone stands on the field (Chichagov takes Borisov five days before the crossing at Studyanka)
       stands at the line's start and under its own date in the list: the line keeps the days of the fight itself. A fight on the
       day before (Shevardino) has its units on the field and keeps its place on the line. */
    if (pos.length) { const onField = Math.min(...pos); lo = Math.min(onField, ...ph.filter((m) => m >= onField - 720)); }
    this.range.min = String(lo); this.range.max = String(hi);
    const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
    this.stamps = b.phases.map((p) => {
      const real = at(p.time, p.date), m = Math.max(lo, real), iso = jdnToIso(first + Math.floor(real / 1440));
      return { m, real, label: p.timeLabel ?? p.time, title: p.title, text: p.text, day: Math.floor(real / 1440), known: knownOf(p), month: monthText(p, `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)} г.`) };
    })
      .sort((x, y) => x.real - y.real);
    this.title.textContent = b.name;
    this.date.textContent = formatDual(b.date.start, b.date.end, ' г.', this.dual);
    this.ticks.replaceChildren();
    this.list.replaceChildren();
    const days = new Set(this.stamps.map((s) => s.day));
    let shownDay: number | null = null;
    for (const s of this.stamps) {
      const t = el('button', 'cg-fb-tick');
      t.type = 'button';
      t.style.left = `${(((s.m - lo) / Math.max(1, hi - lo)) * 100).toFixed(2)}%`;
      t.title = `${s.label} — ${s.title}`; t.setAttribute('aria-label', t.title);
      t.addEventListener('click', () => { this.stop(); this.setMinutes(s.m); this.act.touched(); });
      this.ticks.append(t);
      /* the list: where the phases run over more than one day, each day under its own date */
      if (days.size > 1 && s.day !== shownDay) {
        shownDay = s.day;
        this.list.append(el('li', 'cg-fb-day', formatDual(jdnToIso(first + s.day), undefined, ' г.', this.dual)));
      }
      const li = el('li'), go = el('button', 'cg-fb-stop');
      go.type = 'button';
      go.append(el('span', 'cg-fb-at', s.label), el('span', 'cg-fb-what', s.title));
      go.addEventListener('click', () => { this.stop(); this.setMinutes(s.m); this.act.touched(); });
      li.append(go);
      this.list.append(li);
    }
    this.element.hidden = false;
    this.strip.hidden = false;
    /* the battle's own day first: a fight on the days before it (Shevardino before Borodino) is reached by the line of time */
    const start = minutes ?? this.stamps.find((s) => s.m >= 0)?.m ?? this.stamps[0]?.m ?? lo;
    this.setMinutes(start);
    return start;
  }
  hide(): void { this.stop(); this.element.hidden = true; this.strip.hidden = true; this.battle = null; }

  setMinutes(m: number): void {
    const lo = Number(this.range.min), hi = Number(this.range.max);
    this.value = Math.min(hi, Math.max(lo, m));
    this.range.value = String(this.value);
    const b = this.battle;
    let cur: Stamp | null = null;
    for (const s of this.stamps) if (s.m <= this.value) cur = s;
    /* only what the record knows, as the film's titles say it (field3d/when.ts): no day named — the month and the year without a
       number or a clock; a day without its hour — the day without a clock; else the day on a multi-day strip and the hour */
    const known: Known = cur?.known ?? 'hour';
    const day = b ? jdnToIso(isoToJdn(b.date.start) + Math.floor(this.value / 1440)) : null;
    const dated = showStripDay(lo, hi, this.value, known);
    this.day.textContent = known === 'month' ? cur!.month : dated && day ? formatDual(day, undefined, '', this.dual) : '';
    this.day.hidden = !dated;
    this.hhmm.textContent = known === 'hour' ? clock(this.value) : '';
    this.hhmm.hidden = known !== 'hour';
    this.time.classList.toggle('cg-ts-noclock', known !== 'hour');
    this.phase.replaceChildren();
    if (cur) { const t = el('b', '', `${cur.label} · ${cur.title}. `); this.phase.append(t, document.createTextNode(cur.text)); }
    this.time.setAttribute('aria-label', `${[dated ? this.day.textContent : '', known === 'hour' ? clock(this.value) : ''].filter(Boolean).join(', ')}${cur ? ` — ${cur.title}` : ''}. Все фазы по часам`);
    for (const [i, t] of [...this.ticks.children].entries()) t.classList.toggle('cg-fb-tick-on', this.stamps[i] === cur);
    let k = 0;
    for (const li of this.list.children) {
      if (li.classList.contains('cg-fb-day')) continue;
      const on = this.stamps[k++] === cur;
      li.classList.toggle('cg-fb-now', on);
      if (on) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    }
    this.act.minutes(this.value);
  }
  private start(): void {
    this.play.classList.add('cg-playing');
    if (Number(this.range.value) >= Number(this.range.max)) this.setMinutes(Number(this.range.min));
    this.timer = window.setInterval(() => {
      const next = this.value + 5;
      if (next > Number(this.range.max)) { this.stop(); return; }
      this.setMinutes(next);
    }, 180);
  }
  private stop(): void {
    if (this.timer) { clearInterval(this.timer); this.timer = 0; }
    if (!this.live) this.play.classList.remove('cg-playing');
  }
}
