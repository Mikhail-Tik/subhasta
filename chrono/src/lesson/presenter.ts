/* lesson/presenter.ts — the teacher's window (U-4, chrono/LESSONS.md §1): a second window of the same page, on the teacher's
   laptop, while the first, on the projector, shows the picture alone. It holds what the class does not see — the teacher's notes,
   the next stop, the lesson's clock — and the buttons that lead the lesson; the projector's window follows it.

   The window is the page's own (opened empty from it, no address, no request): the lesson writes into it and listens to its
   buttons and keys, so one lesson runs in two windows and nothing goes between them over a network. Closing it gives the projector's
   window its band back. */
import { lessonAct, LESSON_KEYS, type LessonAct } from './keys';
import type { LessonRoute, LessonStop, StopLook } from './route';

/** What the teacher's window asks of the lesson: the player itself, seen through a few calls. */
export interface PresenterControl {
  readonly route: LessonRoute;
  readonly stop: number;
  go(i: number): void;
  act(a: LessonAct): boolean;
  look(l: StopLook): void;
  /** the stop's day as the strip writes it */
  when(s: LessonStop): string;
  /** the world: true held, false running, null a place with no clock of its own */
  held(): boolean | null;
  tool(t: 'pointer' | 'spotlight' | 'blank'): boolean;
  /** the lesson's clock: «12:40 · 45 мин» */
  clock(): string;
  /** the teacher closed the window: the projector's band comes back */
  closed(): void;
  /** U-18: the class's eye has left the stop's view (walked off, gone through a door); `back` brings it to the stop again */
  away(): boolean;
  back(): void;
}

// The two windows share the page thread. A WebGL draw on the projector can
// block the popup's first layout. Yield through its first paint, not through a
// timer on the projector. A hidden or closed popup may never get a frame.
export function afterTeacherPaint(win: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>, ready: () => void): () => void {
  let finished = false, frame = 0;
  const cancel = () => {
    finished = true;
    clearTimeout(limit);
    win.cancelAnimationFrame(frame);
  };
  const done = () => {
    if (finished) return;
    cancel();
    ready();
  };
  const limit = setTimeout(done, 1000);
  frame = win.requestAnimationFrame(() => { if (!finished) frame = win.requestAnimationFrame(done); });
  return cancel;
}

const CSS = `
:root{color-scheme:dark;--gold:#d4af37;--parchment:#f2ece1;--hair:rgba(242,236,225,.16)}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:#0b0e14;color:var(--parchment);font:400 16px/1.45 Inter,"Segoe UI",Roboto,system-ui,sans-serif;
  display:grid;grid-template-rows:auto 1fr auto;gap:0}
button{font:inherit;color:inherit}
header{display:flex;align-items:baseline;gap:1rem;padding:.9rem 1.2rem;border-bottom:1px solid var(--hair)}
header h1{margin:0;font:500 1rem/1.2 Georgia,"Times New Roman",serif;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pr-clock{font:500 1.6rem/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;color:var(--gold)}
main{display:grid;grid-template-columns:minmax(0,3fr) minmax(16rem,2fr);gap:1.2rem;padding:1.1rem 1.2rem;min-height:0}
.pr-now{display:grid;align-content:start;gap:.5rem;min-width:0}
.pr-kick{margin:0;font:500 .72rem/1.3 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}
.pr-title{margin:0;font:500 2.1rem/1.08 Georgia,"Times New Roman",serif}
.pr-say{margin:.2rem 0 0;font-size:1.15rem;color:rgba(242,236,225,.92)}
.pr-note{margin:.4rem 0 0;padding:.8rem 1rem;border-left:3px solid var(--gold);background:rgba(212,175,55,.08);white-space:pre-line;font-size:1.05rem}
.pr-none{color:rgba(242,236,225,.45);font-style:italic}
.pr-looks{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.4rem}
.pr-side{display:grid;align-content:start;gap:.8rem;min-width:0}
.pr-next{padding:.8rem 1rem;border:1px solid var(--hair);background:rgba(255,255,255,.03)}
.pr-next b{display:block;font:500 1.2rem/1.2 Georgia,"Times New Roman",serif;margin-top:.2rem}
.pr-next p{margin:.35rem 0 0;color:rgba(242,236,225,.72);font-size:.95rem}
.pr-list{margin:0;padding:0;list-style:none;display:grid;gap:.25rem;max-height:46vh;overflow:auto}
.pr-list button{width:100%;text-align:left;display:flex;gap:.6rem;align-items:baseline;padding:.4rem .6rem;border:1px solid transparent;background:none;cursor:pointer;border-radius:2px}
.pr-list button:hover{border-color:var(--hair)}
.pr-list button[aria-current="step"]{border-color:var(--gold);background:rgba(212,175,55,.12)}
.pr-list i{font:500 .8rem/1 ui-monospace,Menlo,Consolas,monospace;color:var(--gold);font-style:normal;min-width:1.4rem}
.pr-sub{margin:0;font:500 .66rem/1.3 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.18em;text-transform:uppercase;color:rgba(242,236,225,.55)}
footer{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.8rem 1.2rem;border-top:1px solid var(--hair)}
.pr-b{appearance:none;margin:0;min-height:44px;padding:.5rem 1rem;border:1px solid var(--hair);border-radius:999px;background:rgba(255,255,255,.04);cursor:pointer}
.pr-b[aria-pressed="true"]{background:var(--gold);border-color:var(--gold);color:#0b0e14}
.pr-b:disabled{opacity:.4;cursor:default}
.pr-go{min-width:7rem;font-weight:600}
.pr-keys{margin-left:auto;color:rgba(242,236,225,.5);font-size:.82rem}
@media (max-width:760px){main{grid-template-columns:minmax(0,1fr)}.pr-title{font-size:1.6rem}}
`;

export class Presenter {
  private readonly kick: HTMLElement; private readonly title: HTMLElement; private readonly say: HTMLElement;
  private readonly note: HTMLElement; private readonly looks: HTMLElement; private readonly next: HTMLElement;
  private readonly list: HTMLOListElement; private readonly clockEl: HTMLElement;
  private readonly prevB: HTMLButtonElement; private readonly nextB: HTMLButtonElement; private readonly worldB: HTMLButtonElement;
  private readonly backB: HTMLButtonElement;
  private readonly tools = new Map<'pointer' | 'spotlight' | 'blank', HTMLButtonElement>();
  private gone = false;

  constructor(private readonly win: Window, private readonly ctl: PresenterControl) {
    const d = win.document;
    // Use the popup's initial same-origin document. Reopening it would
    // restart its loader and copy the projector URL into the new window.
    d.documentElement.lang = 'ru';
    d.head.replaceChildren();
    d.body.replaceChildren();
    d.title = `Окно учителя · ${ctl.route.title}`;
    const style = d.createElement('style'); style.textContent = CSS; d.head.append(style);
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
      const e = d.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e;
    };
    const btn = (label: string, hint: string, on: () => void, cls = 'pr-b'): HTMLButtonElement => {
      const b = el('button', cls, label); b.type = 'button'; b.title = hint; b.addEventListener('click', on); return b;
    };
    this.el = el; this.btn = btn;
    const head = el('header');
    this.clockEl = el('span', 'pr-clock');
    head.append(el('h1', '', `Урок · ${ctl.route.title}`), this.clockEl);
    const now = el('section', 'pr-now');
    this.kick = el('p', 'pr-kick'); this.title = el('h2', 'pr-title'); this.say = el('p', 'pr-say'); this.note = el('div', 'pr-note'); this.looks = el('div', 'pr-looks');
    now.append(this.kick, this.title, this.say, this.looks, el('p', 'pr-sub', 'Заметки учителя — классу их не видно'), this.note);
    const side = el('aside', 'pr-side');
    this.next = el('div', 'pr-next');
    this.list = el('ol', 'pr-list');
    side.append(this.next, el('p', 'pr-sub', 'Все остановки'), this.list);
    const main = el('main'); main.append(now, side);
    const foot = el('footer');
    this.prevB = btn('‹ Назад', 'Предыдущая остановка (PageUp)', () => this.ctl.act('prev'), 'pr-b pr-go');
    this.nextB = btn('Дальше ›', 'Следующая остановка (PageDown)', () => this.ctl.act('next'), 'pr-b pr-go');
    this.worldB = btn('Мир', 'Мир стоит или идёт (K)', () => this.ctl.act('world'));
    this.backB = btn('↩ К остановке', 'Вернуть взгляд на экране класса туда, откуда остановка смотрит', () => this.ctl.back());
    this.backB.hidden = true;
    foot.append(this.prevB, this.nextB, this.worldB, this.backB);
    for (const [t, label, key] of [['pointer', 'Указка', 'P'], ['spotlight', 'Прожектор', 'O'], ['blank', 'Затемнить', 'B']] as const) {
      const b = btn(label, `${label} на экране класса (${key})`, () => this.ctl.act(t));
      b.setAttribute('aria-pressed', 'false');
      this.tools.set(t, b); foot.append(b);
    }
    foot.append(el('span', 'pr-keys', LESSON_KEYS.filter((k) => k.act === 'next' || k.act === 'world').map((k) => `${k.what}: ${k.how}`).join(' · ')));
    d.body.append(head, main, foot);
    /* the clicker and the keyboard of the laptop lead the lesson from here as from the class's window */
    d.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const a = lessonAct(e.code);
      if (a && this.ctl.act(a)) e.preventDefault();
    });
    win.addEventListener('pagehide', () => this.lost());
    this.draw();
    this.tick();
  }
  private readonly el: <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => HTMLElementTagNameMap[K];
  private readonly btn: (label: string, hint: string, on: () => void, cls?: string) => HTMLButtonElement;

  /** The window is still there for the teacher (not closed, not gone to another page). */
  get open(): boolean { return !this.gone && !this.win.closed; }
  focus(): void { try { this.win.focus(); } catch { /* the browser keeps the focus where it is */ } }
  close(): void { this.gone = true; try { this.win.close(); } catch { /* already gone */ } }

  /** The stop changed: its card, its notes, the next stop, the list. */
  draw(): void {
    const r = this.ctl.route, i = this.ctl.stop, s = r.stops[i], n = r.stops.length;
    if (!s) return;
    const el = this.el;
    this.kick.textContent = [`Остановка ${i + 1} из ${n}`, this.ctl.when(s)].filter(Boolean).join(' · ');
    this.title.textContent = s.title;
    this.say.textContent = s.say ?? '';
    this.say.hidden = !s.say;
    this.note.textContent = s.note ?? 'Заметок к этой остановке нет.';
    this.note.classList.toggle('pr-none', !s.note);
    this.looks.replaceChildren(...(s.look ?? []).map((l, k) => this.btn(`${k + 1} · ${l.label}`, 'Показать классу', () => this.ctl.look(l))));
    const nx = r.stops[i + 1];
    this.next.replaceChildren(el('p', 'pr-sub', nx ? `Дальше · остановка ${i + 2}` : 'Это последняя остановка'));
    if (nx) { this.next.append(el('b', '', nx.title)); if (nx.say) this.next.append(el('p', '', nx.say)); }
    this.list.replaceChildren(...r.stops.map((x, k) => {
      const li = el('li'), b = this.btn('', [x.title, this.ctl.when(x)].filter(Boolean).join(' · '), () => this.ctl.go(k), '');
      b.append(el('i', '', String(k + 1)), el('span', '', x.title));
      if (k === i) b.setAttribute('aria-current', 'step');
      li.append(b); return li;
    }));
    (this.list.children[i] as HTMLElement | undefined)?.scrollIntoView?.({ block: 'nearest' });
    this.prevB.disabled = i <= 0;
    this.nextB.disabled = i >= n - 1;
  }
  /** A few times a second: the clock, the world's button, the tools' marks. */
  tick(): void {
    if (!this.open) { this.lost(); return; }
    this.clockEl.textContent = this.ctl.clock();
    const held = this.ctl.held();
    this.worldB.disabled = held === null;
    this.worldB.textContent = held === null ? 'Мир' : held ? '▶ Пустить мир' : '❚❚ Остановить мир';
    this.worldB.setAttribute('aria-pressed', String(held === true));
    for (const [t, b] of this.tools) b.setAttribute('aria-pressed', String(this.ctl.tool(t)));
    this.backB.hidden = !this.ctl.away();
  }
  private lost(): void {
    if (this.gone) return;
    this.gone = true;
    this.ctl.closed();
  }
}
