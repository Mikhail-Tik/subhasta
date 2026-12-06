/* ui/fieldbar.ts — the hours of a battle, at the foot of the battlefield.

   The film stands still on the battle's day; this bar runs the battle's own hours. The phases the sources describe are marked on
   it and can be jumped to; between them the hour can be drawn by hand or played. What the bar shows is a function of the battle
   and the hour: the plate above it draws every unit where the sources put it at that hour. */
import { formatDual, isoToJdn, jdnToIso } from '../core/calendar';
import type { TacticalBattle } from '../types/chronoglobe';
import { foldable, type Fold } from './fold';

export interface FieldBarActions {
  minutes(m: number): void;
  leave(): void;
  details(battleId: string): void;
  touched(): void;
  /** the picture over the same hours: the plan on the globe, or the ground at 1:1 (where the battle has one) */
  view?(mode: 'plan' | 'ground'): void;
  /** the panel was put away or brought back: the picture takes or gives back its room */
  folded?(): void;
}

const clock = (m: number): string => { const d = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(Math.round(d % 60)).padStart(2, '0')}`; };

export class FieldBar {
  readonly element = document.createElement('section');
  private readonly title = document.createElement('h2');
  private readonly date = document.createElement('p');
  private readonly time = document.createElement('p');
  private readonly range = document.createElement('input');
  private readonly ticks = document.createElement('div');
  private readonly phase = document.createElement('p');
  private readonly play = document.createElement('button');
  private readonly views = document.createElement('div');
  private battle: TacticalBattle | null = null;
  private stamps: { m: number; label: string; title: string; text: string }[] = [];
  private timer = 0;
  private readonly fold: Fold;
  value = 0;

  /** `key`: the sides as the plan colours them. */
  constructor(host: HTMLElement, private readonly dual: boolean, key: { name: string; colour: string }[], private readonly act: FieldBarActions) {
    const e = this.element;
    e.className = 'cg-fb'; e.hidden = true;
    e.setAttribute('aria-label', 'Часы сражения');
    const head = document.createElement('header');
    const kick = document.createElement('p');
    kick.className = 'cg-fb-kick'; kick.textContent = 'Поле боя · схема по описаниям источников';
    head.append(kick, this.title, this.date);
    /* the plan or the ground: one bar of hours for both */
    this.views.className = 'cg-fb-views'; this.views.hidden = true;
    this.views.setAttribute('role', 'group'); this.views.setAttribute('aria-label', 'Вид поля');
    for (const [mode, name] of [['plan', 'План'], ['ground', 'Земля 1:1']] as const) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.view = mode; b.textContent = name; b.setAttribute('aria-pressed', String(mode === 'plan'));
      b.addEventListener('click', () => { this.setView(mode); this.act.view?.(mode); this.act.touched(); });
      this.views.append(b);
    }
    this.time.className = 'cg-fb-time';
    this.range.type = 'range'; this.range.className = 'cg-fb-range'; this.range.step = '5';
    this.range.setAttribute('aria-label', 'Час сражения');
    this.range.addEventListener('input', () => { this.stop(); this.setMinutes(Number(this.range.value)); this.act.touched(); });
    this.ticks.className = 'cg-fb-ticks';
    this.phase.className = 'cg-fb-phase';
    const row = document.createElement('div');
    row.className = 'cg-fb-row';
    this.play.type = 'button'; this.play.className = 'cg-play cg-fb-play'; this.play.setAttribute('aria-label', 'Пустить часы сражения');
    this.play.append(document.createElement('i'));
    this.play.addEventListener('click', () => { if (this.timer) this.stop(); else this.start(); this.act.touched(); });
    const more = document.createElement('button');
    more.type = 'button'; more.className = 'cg-link'; more.textContent = 'Части, ставки, потери';
    more.addEventListener('click', () => { if (this.battle) this.act.details(this.battle.id); });
    const up = document.createElement('button');
    up.type = 'button'; up.className = 'cg-link cg-fb-up'; up.textContent = 'Подняться к карте';
    up.addEventListener('click', () => { this.stop(); this.act.leave(); });
    const track = document.createElement('div');
    track.className = 'cg-fb-track';
    track.append(this.range, this.ticks);
    row.append(this.play, this.time, track);
    /* the key of the plan: the sides' colours, the signs of the arms, and how the plan was made */
    const legend = document.createElement('div');
    legend.className = 'cg-fb-key';
    for (const k of key) { const s = document.createElement('span'), i = document.createElement('i'); i.style.background = k.colour; s.append(i, k.name); legend.append(s); }
    const sign = (d: string, name: string, dot = false): void => {
      const s = document.createElement('span');
      s.innerHTML = `<svg viewBox="0 0 22 13" aria-hidden="true"><rect x=".5" y=".5" width="21" height="12" fill="none" stroke="currentColor"/>${d ? `<path d="${d}" stroke="currentColor" fill="none"/>` : ''}${dot ? '<circle cx="11" cy="6.5" r="2.4" fill="currentColor"/>' : ''}</svg>`;
      s.append(name);
      legend.append(s);
    };
    sign('M.5 .5L21.5 12.5M21.5 .5L.5 12.5', 'пехота'); sign('M.5 12.5L21.5 .5', 'конница'); sign('', 'артиллерия', true);
    const note = document.createElement('p');
    note.className = 'cg-fb-note';
    note.textContent = 'Схема по описаниям источников, а не съёмка местности: места частей и укреплений приблизительны. Пунктир — путь части, стрелка — её следующее движение.';
    const links = document.createElement('div');
    links.className = 'cg-fb-links';
    links.append(more, up);
    e.append(head, this.views, row, this.phase, legend, note, links);
    host.append(e);
    this.fold = foldable(e, { key: 'fb', label: 'Часы боя', host, edge: 'left', chipClass: 'cg-chip-fb', onChange: () => { this.act.folded?.(); this.act.touched(); } });
  }

  /** On the screen and taking room: shown for a battle and not put away. */
  get open(): boolean { return !this.element.hidden && !this.fold.folded; }
  /** The hours of the phases the sources name, in order: for «next» and «back» from the keys or a presenter's remote. */
  get phaseMinutes(): number[] { return this.stamps.map((s) => s.m); }
  /** The phase in force at this minute: its hour as the source says it, its title and its text. */
  phaseAt(m: number): { label: string; title: string; text: string } | null {
    let cur: (typeof this.stamps)[number] | null = null;
    for (const s of this.stamps) if (s.m <= m) cur = s;
    return cur;
  }
  /** Plays or stops the hours, as the ▶ does. */
  toggle(): void { if (this.timer) this.stop(); else this.start(); }

  /** Which picture the buttons show as chosen. */
  setView(mode: 'plan' | 'ground'): void { for (const b of this.views.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.view === mode)); }

  show(b: TacticalBattle, minutes?: number, ground = false): number {
    this.battle = b;
    this.views.hidden = !ground;
    this.setView('plan');
    const first = isoToJdn(b.date.start);
    const at = (time: string, date?: string): number => (date ? isoToJdn(date) - first : 0) * 1440 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
    const times = [...b.phases.map((p) => at(p.time, p.date)), ...b.units.flatMap((u) => u.positions.map((p) => at(p.time, p.date)))];
    const lo = Math.min(...times), hi = Math.max(...times);
    this.range.min = String(lo); this.range.max = String(hi);
    this.stamps = b.phases.map((p) => ({ m: at(p.time, p.date), label: p.timeLabel ?? p.time, title: p.title, text: p.text })).sort((x, y) => x.m - y.m);
    this.title.textContent = b.name;
    this.date.textContent = formatDual(b.date.start, b.date.end, ' г.', this.dual);
    this.ticks.replaceChildren();
    for (const s of this.stamps) {
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'cg-fb-tick';
      t.style.left = `${(((s.m - lo) / Math.max(1, hi - lo)) * 100).toFixed(2)}%`;
      t.title = `${s.label} — ${s.title}`; t.setAttribute('aria-label', t.title);
      t.addEventListener('click', () => { this.stop(); this.setMinutes(s.m); this.act.touched(); });
      this.ticks.append(t);
    }
    this.element.hidden = false;
    /* the battle's own day first: a fight on the days before it (Shevardino before Borodino) is reached by the scale */
    const start = minutes ?? this.stamps.find((s) => s.m >= 0)?.m ?? this.stamps[0]?.m ?? lo;
    this.setMinutes(start);
    return start;
  }
  hide(): void { this.stop(); this.element.hidden = true; this.battle = null; }

  setMinutes(m: number): void {
    const lo = Number(this.range.min), hi = Number(this.range.max);
    this.value = Math.min(hi, Math.max(lo, m));
    this.range.value = String(this.value);
    const b = this.battle;
    const day = b ? jdnToIso(isoToJdn(b.date.start) + Math.floor(this.value / 1440)) : null;
    this.time.textContent = `${day && b && day !== b.date.start ? `${formatDual(day, undefined, '', this.dual)} · ` : ''}${clock(this.value)}`;
    let cur: (typeof this.stamps)[number] | null = null;
    for (const s of this.stamps) if (s.m <= this.value) cur = s;
    this.phase.replaceChildren();
    if (cur) { const t = document.createElement('b'); t.textContent = `${cur.label} · ${cur.title}. `; this.phase.append(t, document.createTextNode(cur.text)); }
    for (const [i, t] of [...this.ticks.children].entries()) t.classList.toggle('cg-fb-tick-on', this.stamps[i] === cur);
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
  private stop(): void { if (this.timer) { clearInterval(this.timer); this.timer = 0; } this.play.classList.remove('cg-playing'); }
}
