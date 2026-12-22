/* ui/contents.ts — «Что посмотреть»: what the cartridge lets the viewer see, in one sheet.

   The film's chapters in order, each to be flown to; the battles the sources allow to be drawn by the hour, and which of them can
   be walked on at 1:1; the lessons; and how the hand moves the camera on the globe and on the ground. Nothing is typed here that
   the cartridge does not hold: a battle without its measured ground says so. */
import { formatDual, formatDualDay } from '../core/calendar';
import type { EraIndex } from '../core/era';
import { roman } from './format';
import { loadScenes } from '../core/scenes';

export interface ContentsActions {
  /** the film to the start of a chapter */
  chapter(index: number): void;
  /** down onto a battle's plan, at its hours */
  plan(battleId: string): void;
  /** onto its ground at 1:1 — through a lesson's eyes, at the lesson's hour, when a lesson is named */
  ground(battleId: string, eyes?: string, time?: string): void;
  /** the lessons' shelf in the library */
  lessons(): void;
  /** the camera follows a person through the film's days, by the stops the package records for him */
  follow(personId: string): void;
  /** a person's page in the library */
  person(personId: string): void;
  /** the free camera flies to a place of the map */
  place(lat: number, lng: number): void;
  /** a scene after a painting (core/scenes.ts): the flight there and the scene set up — optional, a page without scenes leaves it out */
  scene?(id: string): void;
}
export interface ContentsAt { chapter: number; battle: string | null; ground: boolean; following?: string | null }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
/** «7 глав», «1 сражение», «5 сражений» */
const plural = (n: number, one: string, few: string, many: string): string => {
  const a = n % 100, b = n % 10;
  return `${n} ${a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many}`;
};

export class Contents {
  readonly element = el('section', 'cg-contents');

  constructor(private readonly ix: EraIndex, private readonly grounds: readonly { battleId: string; name: string }[], private readonly act: ContentsActions) {
    this.element.setAttribute('aria-label', 'Что посмотреть');
  }

  /** Drawn on opening: where the viewer is now is marked. */
  render(at: ContentsAt): void {
    const ix = this.ix, root = this.element, battles = [...ix.fields.values()];
    root.replaceChildren();
    const head = el('header', 'cg-c-head');
    const onGround = this.grounds.filter((g) => ix.fields.has(g.battleId)).map((g) => g.name);
    /* the film in three figures, as a catalogue opens: the numbers large, their words small (the grounds themselves are listed below) */
    const figs = el('dl', 'cg-c-figs');
    const fig = (n: number, words: string): void => { const d = el('div', ''); d.append(el('dt', '', String(n)), el('dd', '', words)); figs.append(d); };
    const word = (n: number, one: string, few: string, many: string): string => plural(n, one, few, many).replace(/^\d+\s/, '');
    fig(ix.chapters.length, word(ix.chapters.length, 'глава фильма', 'главы фильма', 'глав фильма'));
    fig(battles.length, word(battles.length, 'сражение по часам', 'сражения по часам', 'сражений по часам'));
    if (onGround.length) fig(onGround.length, word(onGround.length, 'место на земле 1:1', 'места на земле 1:1', 'мест на земле 1:1'));
    head.append(el('h2', '', ix.pkg.title), figs);
    root.append(head);
    /* the navigator: one step to any part of the sheet, and from there one step to the thing itself */
    const nav = el('nav', 'cg-c-nav');
    nav.setAttribute('aria-label', 'Навигатор');
    const jump = (name: string, to: () => HTMLElement | null): void => {
      const b = this.button(name, () => {
        const t = to(), sc = root.closest<HTMLElement>('.cg-sheet-body');
        if (t && sc) sc.scrollTop = Math.max(0, t.offsetTop - sc.offsetTop - 8);
      });
      nav.append(b);
    };
    root.append(nav);

    /* the film */
    const film = this.section('Фильм', 'Главы по порядку: нажмите — фильм перенесёт туда.');
    jump('Главы', () => film);
    const ol = el('ol', 'cg-c-list');
    ix.chapters.forEach((c, i) => {
      const li = el('li'), b = el('button', `cg-c-row${i === at.chapter && !at.battle ? ' cg-c-here' : ''}`);
      b.type = 'button';
      const t = el('span', 'cg-c-t');
      t.append(el('b', '', c.title), el('small', '', `${c.dateDisplay} · ${c.subtitle}`));
      b.append(el('span', 'cg-c-n', roman(c.order)), t);
      if (i === at.chapter && !at.battle) { b.append(el('span', 'cg-c-now', 'сейчас')); b.setAttribute('aria-current', 'true'); }
      b.addEventListener('click', () => this.act.chapter(i));
      li.append(b); ol.append(li);
    });
    film.append(ol);

    /* the battles by the hour */
    if (battles.length) {
      const field = this.section('Поле боя', 'План по часам — части там, где их ставят источники; земля 1:1 — измеренный рельеф, по которому можно пройти.');
      const list = el('ul', 'cg-c-list');
      for (const b of [...battles].sort((x, y) => x.date.start.localeCompare(y.date.start))) {
        const li = el('li', `cg-c-battle${b.id === at.battle ? ' cg-c-here' : ''}`);
        const t = el('span', 'cg-c-t');
        const chapter = ix.chapters.find((c) => c.id === b.chapterId);
        t.append(el('b', '', b.name), el('small', '', `${formatDual(b.date.start, b.date.end, ' г.', ix.dual)}${chapter ? ` · глава «${chapter.title}»` : ''}`));
        const acts = el('span', 'cg-c-acts');
        const has = this.grounds.some((g) => g.battleId === b.id);
        if (has) acts.append(this.button('Земля 1:1', () => this.act.ground(b.id), 'cg-c-go'));
        acts.append(this.button('План по часам', () => this.act.plan(b.id)));
        if (!has) acts.append(el('span', 'cg-c-wip', 'земля 1:1 — в работе'));
        li.append(t, acts);
        list.append(li);
      }
      field.append(list);
      jump('Сражения', () => field);
    }

    /* the people: those whose road the package records day by day can be followed; every one has a page */
    const people = [...ix.people.values()];
    const led = people.filter((p) => (p.stops?.length ?? 0) > 1);
    if (led.length) {
      const s = this.section('Люди', 'Следовать: камера ведёт человека по дням фильма — только по записям о том, где он был. Линия времени работает как всегда.');
      const list = el('ul', 'cg-c-list');
      for (const p of led) {
        const li = el('li', `cg-c-battle${at.following === p.id ? ' cg-c-here' : ''}`);
        const t = el('span', 'cg-c-t');
        t.append(el('b', '', p.short), el('small', '', `${p.rank ? `${p.rank} · ` : ''}записей о пути: ${p.stops!.length}`));
        const acts = el('span', 'cg-c-acts');
        acts.append(this.button(at.following === p.id ? 'Следую' : 'Следовать', () => this.act.follow(p.id), 'cg-c-go'), this.button('Кто это', () => this.act.person(p.id)));
        li.append(t, acts); list.append(li);
      }
      s.append(list);
      const rest = people.filter((p) => !led.includes(p));
      if (rest.length) {
        const more = el('p', 'cg-c-chips');
        for (const p of rest) more.append(this.button(p.short, () => this.act.person(p.id)));
        s.append(el('p', 'cg-c-note', 'Ещё в пакете (страница в библиотеке):'), more);
      }
      jump('Люди', () => s);
    }

    /* the places the film names: the free camera flies there */
    const places = ix.places.filter((p) => p.kind !== 'river' && p.kind !== 'region');
    if (places.length) {
      const s = this.section('Места', 'Нажмите — камера перелетит туда («Облёт»); время остаётся тем же.');
      const chips = el('p', 'cg-c-chips');
      for (const p of places) chips.append(this.button(p.name, () => this.act.place(p.coord.lat, p.coord.lng), p.emphasis ? 'cg-c-go' : ''));
      s.append(chips);
      jump('Места', () => s);
    }

    /* the lessons: their shelf is read on the first opening — the section stands from the start, its list comes in place of one line */
    const lessonBox = this.section('Уроки', 'Урок за три минуты: вид с земли, другой взгляд в тот же час, оригинал, вывод учеников.');
    jump('Уроки', () => lessonBox);
    const fillLessons = (): void => {
      const lessons = ix.pkg.lessons ?? [];
      if (!lessons.length) { lessonBox.remove(); return; }
      const list = el('ul', 'cg-c-list');
      for (const l of lessons) {
        const li = el('li', 'cg-c-battle');
        const t = el('span', 'cg-c-t');
        t.append(el('b', '', l.title), el('small', '', l.kind === 'ground' ? `на земле 1:1${l.minute ? `, с ${l.minute}` : ''} — чьими глазами смотреть:` : 'по документам и на глобусе'));
        const acts = el('span', 'cg-c-acts');
        if (l.kind === 'ground' && l.battleId && this.grounds.some((g) => g.battleId === l.battleId)) {
          for (const p of l.perspectives ?? []) acts.append(this.button(p.label, () => this.act.ground(l.battleId!, p.id, l.minute)));
        } else acts.append(this.button('Открыть урок', () => this.act.lessons()));
        li.append(t, acts);
        list.append(li);
      }
      lessonBox.append(list);
    };
    if (ix.has('lessons')) fillLessons();
    else {
      const wait = el('p', 'cg-c-wait', 'Загружается…');
      lessonBox.append(wait);
      ix.need('lessons').then(() => { wait.remove(); fillLessons(); }, () => { wait.textContent = 'Уроки не загрузились: проверьте соединение и откройте лист снова.'; });
    }

    /* scenes after paintings (core/scenes.ts, the layer beside the page): the section stands while its file is read,
       and goes if the cartridge has none */
    const act = this.act;
    if (act.scene) {
      const sceneBox = this.section('Сцены по картинам', 'Картина или гравюра того времени — сценой, которую можно обойти; рядом сама картина и разбор: где художник следует документам, а где нет.');
      jump('Сцены', () => sceneBox);
      const wait = el('p', 'cg-c-wait', 'Загружается…');
      sceneBox.append(wait);
      void loadScenes(window.__CHRONO_TEX ?? 'tex/', ix.pkg.eraId).then((f) => {
        wait.remove();
        if (!f?.scenes.length) { sceneBox.remove(); return; }
        const list = el('ul', 'cg-c-list');
        for (const sc of f.scenes) {
          const li = el('li', 'cg-c-battle');
          const t = el('span', 'cg-c-t');
          t.append(el('b', '', sc.title), el('small', '', `${formatDualDay(sc.date, ' г.', ix.dual)} · по листу: ${sc.painting.creator}${sc.ground ? ' · на земле 1:1' : ''}`));
          const acts = el('span', 'cg-c-acts');
          acts.append(this.button('Открыть сцену', () => act.scene?.(sc.id), 'cg-c-go'));
          li.append(t, acts); list.append(li);
        }
        sceneBox.append(list);
      });
    }

    /* the hand */
    const how = this.section('Как смотреть');
    jump('Как смотреть', () => how);
    const coarse = matchMedia('(pointer: coarse)').matches;
    how.append(this.keys('На глобусе', [
      ['Осмотреться', coarse ? 'проведите пальцем вбок; отпустите — камера вернётся к фильму' : 'тяните глобус; отпустите — камера вернётся к фильму'],
      ['Ближе, дальше', coarse ? 'щипок двумя пальцами' : 'Ctrl + колесо или щипок на трекпаде'],
      ['По фильму', coarse ? 'проведите пальцем вверх или вниз; линия времени внизу' : 'колесо или линия времени внизу; пробел — пуск и пауза'],
      ['Камера', 'справа: глобус, театр войны или земля; следовать за полководцем или колонной'],
    ]), this.keys('На земле 1:1', [
      /* the shared eye of every place (field3d/shared/eye.ts) and the field's hand (field3d/view.ts): until the shared table of
         keys (board task F-7) these lines are kept by hand — change them with the eye */
      ['Осмотреться', coarse ? 'ведите пальцем по картине' : 'тяните мышью по картине или стрелки ← →'],
      ['Над полем', coarse ? 'щипок — ближе, дальше; двумя пальцами — сдвинуть поле' : 'колесо — ближе, дальше; правой кнопкой или с Shift — сдвинуть поле'],
      ['Встать на землю', `${coarse ? '' : 'F или '}кнопка «Встать на землю» внизу; ${coarse ? 'двойное касание' : 'двойной щелчок'} по земле — подлететь туда по дуге и встать на высоте глаз; «Подняться» — обратно вверх`],
      ['Идти', coarse
        ? 'коснитесь земли — пойдёте туда шагом'
        : 'щелчок по земле — идти туда; W и S или ↑ ↓ — вперёд и назад, A и D — шаг вбок; Shift — бегом (3,2\u00a0м/с вместо 1,4)'],
      ...(coarse ? [] : [['Лететь', 'F — взлететь над местом и сесть обратно; пробел — выше, C — ниже, колесо — высота; на земле колесо меняет объектив'] as [string, string]]),
      ['Взять в руки', `в сценах 1:1 — ${coarse ? 'коснитесь' : 'E или щелчок по'} золотой точке: вещь в руках можно повернуть и прочитать о ней`],
      ['Время', `${coarse ? '' : 'пробел — пуск и пауза; '}×¼ … ×60 — скорость часов боя; ‹ › — фазы боя${coarse ? '' : ' (PageUp, PageDown)'}`],
      ['Экран', `${coarse ? '' : 'Esc — закрыть лист; '}«Только поле» — убрать всё, кроме земли${coarse ? '' : '; H — проектор: крупно, для класса'}`],
    ]));
  }

  private section(title: string, note?: string): HTMLElement {
    const s = el('section', 'cg-c-sect');
    s.append(el('h3', '', title));
    if (note) s.append(el('p', 'cg-c-note', note));
    this.element.append(s);
    return s;
  }
  private button(text: string, fn: () => void, cls = ''): HTMLButtonElement {
    const b = el('button', `cg-c-btn${cls ? ` ${cls}` : ''}`, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  private keys(title: string, rows: [string, string][]): HTMLElement {
    const box = el('div', 'cg-c-keys');
    box.append(el('h4', '', title));
    const dl = el('dl');
    for (const [k, v] of rows) dl.append(el('dt', '', k), el('dd', '', v));
    box.append(dl);
    return box;
  }
}
