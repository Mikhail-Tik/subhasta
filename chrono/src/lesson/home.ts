/* lesson/home.ts — the sheet «Урок»: the routes a teacher can take a class through (the page's own, his own), the way to make
   one, and the cartridge's short lessons on the ground («Урок за три минуты»), which stay where they were, one touch away.
   Every word here is plain text (textContent): a route from a file or a link never reaches the screen as markup. */
import { plannedMinutes, stopsWord, type LessonRoute } from './route';

export interface HomeActions {
  start(route: LessonRoute): void;
  /** the reading room's shelf of the cartridge's short lessons */
  shortLessons(): void;
  /** a route of the page copied, to change */
  copy(route: LessonRoute): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e;
};
const button = (cls: string, text: string): HTMLButtonElement => { const b = el('button', cls, text); b.type = 'button'; return b; };

export class LessonHome {
  readonly element = el('div', 'cg-lh');
  private readonly ours = el('div', 'cg-lh-list');
  /** a block a later part puts in (the teacher's own routes and the builder: lesson/builder.ts) */
  readonly own = el('div', 'cg-lh-own');
  private readonly note = el('p', 'cg-lh-note');

  constructor(private readonly routes: readonly LessonRoute[], private readonly act: HomeActions) {
    const head = el('header', 'cg-lh-head');
    head.append(el('p', 'cg-lh-kick', 'Урок'), el('h2', 'cg-lh-h', 'Маршруты урока'),
      el('p', 'cg-lh-lead', 'Ведите класс по остановкам: на каждой мир стоит, пока вы говорите; детали — кнопками; указка и прожектор — поверх любого места. PageDown и PageUp пульта ведут по остановкам.'));
    this.note.hidden = true;
    const short = el('section', 'cg-lh-short');
    const go = button('cg-lh-more', 'Открыть уроки за три минуты');
    go.addEventListener('click', () => act.shortLessons());
    short.append(el('h3', 'cg-lh-sub', 'Короткие уроки на земле'),
      el('p', 'cg-lh-lead', 'Вид с земли, другой взгляд в тот же час, оригинал, вывод учеников — по три минуты, с изданием и страницей у каждой строки.'), go);
    const ready = el('section');
    ready.append(el('h3', 'cg-lh-sub', 'Готовые маршруты'), this.ours);
    this.element.append(head, this.note, ready, this.own, short);
    this.draw();
  }

  /** One line over the lists: a route that could not be opened, what was dropped from one that was. */
  say(text: string): void { this.note.textContent = text; this.note.hidden = !text; }

  /** While a route is being made, its editor takes the place of the lists; null gives them back. */
  edit(editor: HTMLElement | null): void {
    for (const c of [...this.element.children]) if (c !== this.note) (c as HTMLElement).hidden = !!editor && c !== editor;
    if (editor && editor.parentElement !== this.element) this.element.append(editor);
  }

  private draw(): void {
    this.ours.replaceChildren(...this.routes.map((r) => routeCard(r, [{ label: 'Начать урок', main: true, run: () => this.act.start(r) },
      { label: 'Изменить копию', run: () => this.act.copy(r) }])));
    if (!this.routes.length) this.ours.append(el('p', 'cg-lh-lead', 'Для этой эпохи готовых маршрутов пока нет — соберите свой.'));
  }
}

export interface CardAction { label: string; run(): void; main?: boolean }
/** A route's card: its title, what the class will see, how long, and the stops to look through before starting. */
export function routeCard(r: LessonRoute, actions: CardAction[]): HTMLElement {
  const card = el('article', 'cg-lh-card');
  const meta = [stopsWord(r.stops.length), plannedMinutes(r) ? `${plannedMinutes(r)}\u00a0мин` : '', r.grade ?? ''].filter(Boolean).join(' · ');
  card.append(el('p', 'cg-lh-meta', meta), el('h4', 'cg-lh-title', r.title));
  if (r.about) card.append(el('p', 'cg-lh-about', r.about));
  const list = el('ol', 'cg-lh-stops');
  for (const s of r.stops) list.append(el('li', '', s.title));
  const fold = el('details', 'cg-lh-fold');
  fold.append(el('summary', '', 'Остановки'), list);
  const acts = el('div', 'cg-lh-acts');
  for (const a of actions) {
    const b = button(a.main ? 'cg-lh-go' : 'cg-lh-btn', a.label);
    b.addEventListener('click', () => a.run());
    acts.append(b);
  }
  card.append(fold, acts);
  return card;
}
