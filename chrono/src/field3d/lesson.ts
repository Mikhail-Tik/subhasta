/* field3d/lesson.ts — a lesson on the ground: whose eyes, what he could see from there at this hour, what the land hid from
   him and what he could know only from a report; an archive sheet beside the reconstruction; two teams and their evidence; a
   personal collection kept in this browser.

   The ground view (view.ts) owns the camera and the clock; this panel only asks it to stand somewhere and tells it nothing else.
   Changing eyes keeps the hour. The lists are recomputed from the relief and the records for the minute shown, so they are a
   function of the place and the time, like the picture. */
import type { ArchiveSheet, Lesson, LessonPerspective } from '../types/chronoglobe';
import { where, type Sight } from './sight';

export interface Seen { name: string; sight: Sight; kind: 'place' | 'unit'; engaged?: boolean }
export interface LessonHost {
  /** stand at this perspective; returns how its place was got, or null where the records give none */
  stand(p: LessonPerspective): string | null;
  /** what is seen and hidden from the eye now */
  look(eye: number): Seen[];
  hhmm(): string;
  /** go to the place an archive sheet shows */
  visit(sheet: ArchiveSheet): void;
  texture(path: string): string;
  /** the permanent link to this moment and these eyes changed */
  link(perspectiveId: string): void;
}

interface Kept { id: string; title: string; source: string; phrase: string; at: string }
const STORE = 'cg-collection-v1';
const readKept = (): Kept[] => { try { const v = JSON.parse(localStorage.getItem(STORE) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const writeKept = (k: Kept[]): void => { try { localStorage.setItem(STORE, JSON.stringify(k)); } catch { /* nothing kept: it lasts this visit */ } };
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e;
};

export class GroundLesson {
  readonly element = el('section', 'cg-gls');
  /* the panel's own content, redrawn whole */
  private readonly body = el('div', 'cg-gls-body');
  private who: LessonPerspective;
  private key = '';
  private level: 'middle' | 'senior' = 'senior';
  private readonly teams: { picks: string[]; text: string }[] = [{ picks: [], text: '' }, { picks: [], text: '' }];
  private seen: Seen[] = [];
  private placed = '';
  private revealed = false;
  private kept: Kept[] = readKept();
  private showKept = false;

  /** `parent`: where the panel waits; none when the page frames it as a sheet of its own (ui/dock.ts). */
  constructor(private readonly lesson: Lesson, private readonly sheets: ArchiveSheet[], private readonly host: LessonHost, parent: HTMLElement | null, start?: string) {
    const ps = lesson.perspectives ?? [];
    this.who = ps.find((p) => p.id === start) ?? ps[0]!;
    this.element.setAttribute('aria-label', `Урок: ${lesson.title}`);
    this.element.append(this.body);
    parent?.append(this.element);
  }

  get perspective(): string { return this.who.id; }

  /** Stand where the chosen eyes stood (keeps the hour). */
  choose(id: string): void {
    const p = (this.lesson.perspectives ?? []).find((x) => x.id === id);
    if (!p) return;
    this.who = p;
    this.placed = this.host.stand(p) ?? 'место по записи не найдено';
    this.revealed = false;
    this.key = '';
    this.host.link(p.id);
  }

  /** Called by the view a few times a second: redraws only when the hour, the eyes or the place changed. */
  update(eyeKey: string): void {
    const key = `${this.host.hhmm()}|${this.who.id}|${eyeKey}|${this.revealed}|${this.level}|${this.showKept}|${this.kept.length}`;
    if (key === this.key) return;
    this.key = key;
    this.seen = this.host.look(this.who.eye);
    this.draw();
  }

  private draw(): void {
    const root = this.body;
    /* the sheet scrolls, not the panel: a redraw on the minute keeps the reader where he was */
    const scroller = (this.element.closest('.cg-sheet-body') as HTMLElement | null) ?? this.element;
    const keepScroll = scroller.scrollTop;
    root.replaceChildren();
    root.append(el('p', 'cg-gls-kick', `Урок на земле · ${this.host.hhmm()}`), el('h3', '', this.lesson.title));
    /* whose eyes: the hour stays when they change */
    const eyes = el('div', 'cg-gls-eyes'); eyes.setAttribute('role', 'group'); eyes.setAttribute('aria-label', 'Чьими глазами');
    for (const p of this.lesson.perspectives ?? []) {
      const b = el('button', p.id === this.who.id ? 'cg-gls-on' : '', p.label) as HTMLButtonElement;
      b.type = 'button'; b.setAttribute('aria-pressed', String(p.id === this.who.id));
      b.addEventListener('click', () => this.choose(p.id));
      eyes.append(b);
    }
    root.append(eyes, el('p', 'cg-gls-placed', `${this.placed} · глаз ${this.who.eye.toFixed(1).replace('.', ',')} м над землёй · ${EV[this.who.evidence]}`));

    if (!this.seen.length) {
      /* the camera is up in the air (the view's own presets, a drag): nothing is seen «from here» — say so, offer the ground */
      const back = el('button', 'cg-gls-on', `Встать на землю: ${this.who.label}`) as HTMLButtonElement; back.type = 'button';
      back.addEventListener('click', () => this.choose(this.who.id));
      root.append(el('p', 'cg-gls-empty', 'Сейчас камера над полем, а не на земле: видимость считается с высоты глаз человека.'), back);
      for (const s of this.lesson.archive ?? []) { const sheet = this.sheets.find((x) => x.id === s); if (sheet) root.append(this.sheet(sheet)); }
      root.append(this.collection());
      scroller.scrollTop = keepScroll;
      return;
    }
    const places = this.seen.filter((s) => s.kind === 'place');
    const shown = places.filter((s) => s.sight.visible).sort((a, b) => a.sight.distance - b.sight.distance).slice(0, 6);
    const hidden = places.filter((s) => !s.sight.visible).sort((a, b) => a.sight.distance - b.sight.distance).slice(0, 5);
    const reports = this.seen.filter((s) => s.kind === 'unit' && s.engaged && !s.sight.visible).sort((a, b) => a.sight.distance - b.sight.distance).slice(0, 5);
    const seenUnits = this.seen.filter((s) => s.kind === 'unit' && s.engaged && s.sight.visible).length;
    root.append(this.list('Видно отсюда', shown, (s) => where(s.sight)),
      this.list('Скрыто', hidden, (s) => `${where(s.sight)} — ${s.sight.blocker === 'wood' ? 'лесом' : 'рельефом'} в ${fmt(s.sight.at)} от глаза`),
      this.list(`Только из донесения${seenUnits ? ` (в бою и на виду: ${seenUnits})` : ''}`, reports, (s) => `${where(s.sight)}, в бою — отсюда не видно`, 'Сейчас все части в бою видны отсюда или боя нет.'));
    root.append(el('p', 'cg-gls-note', 'Видимость — по измеренному рельефу и лесам по двум планам (Неелов 1839, французская съёмка 1812); где планы расходятся, лес вид не закрывает. Высота деревьев 18 м; дым и туман не учтены — допущения.'));

    /* the archive beside the reconstruction */
    for (const s of this.lesson.archive ?? []) {
      const sheet = this.sheets.find((x) => x.id === s);
      if (sheet) root.append(this.sheet(sheet));
    }
    root.append(this.game(shown, hidden, reports), this.collection());
    scroller.scrollTop = keepScroll;
  }

  private list(title: string, items: Seen[], line: (s: Seen) => string, empty = '—'): HTMLElement {
    const box = el('div', 'cg-gls-list');
    box.append(el('h4', '', title));
    if (!items.length) { box.append(el('p', 'cg-gls-empty', empty)); return box; }
    const ul = el('ul');
    for (const s of items) { const li = el('li'); li.append(el('b', '', s.name), el('span', '', line(s))); ul.append(li); }
    box.append(ul);
    return box;
  }

  private sheet(a: ArchiveSheet): HTMLElement {
    const fig = el('figure', 'cg-gls-sheet');
    const img = el('img') as HTMLImageElement;
    img.src = this.host.texture(a.file); img.alt = `${a.title}. ${a.creator}, ${a.date}`; img.loading = 'lazy'; img.decoding = 'async';
    const cap = el('figcaption');
    cap.append(el('b', '', a.title), el('span', 'cg-gls-date', a.shot),
      el('small', '', `${a.creator}, ${a.date} · ${a.institution} · ${a.callNumber} · ${a.rights}`));
    const act = el('div', 'cg-gls-act');
    const card = el('a', '', 'Карточка предмета') as HTMLAnchorElement; card.href = a.itemUrl; card.target = '_blank'; card.rel = 'noopener';
    act.append(card);
    if (a.featureId) { const go = el('button', '', 'Встать у этого места') as HTMLButtonElement; go.type = 'button'; go.addEventListener('click', () => this.host.visit(a)); act.append(go); }
    act.append(this.keepButton(a.id, `${a.title} (${a.date})`, `${a.institution}, ${a.callNumber}`));
    cap.append(act);
    fig.append(img, cap);
    return fig;
  }

  /** «В коллекцию»: the item, its source and one sentence of what it helped to understand, kept in this browser */
  private keepButton(id: string, title: string, source: string): HTMLElement {
    const wrap = el('div', 'cg-gls-keep');
    const done = this.kept.some((k) => k.id === id);
    const b = el('button', '', done ? 'В коллекции ✓' : 'В коллекцию') as HTMLButtonElement; b.type = 'button'; b.disabled = done;
    b.addEventListener('click', () => {
      const input = el('input') as HTMLInputElement; input.placeholder = 'Что этот лист помог понять? Одна фраза'; input.maxLength = 160;
      const save = el('button', '', 'Сохранить') as HTMLButtonElement; save.type = 'button';
      save.addEventListener('click', () => {
        const phrase = input.value.trim();
        if (!phrase) { input.focus(); return; }
        this.kept = [...readKept().filter((k) => k.id !== id), { id, title, source, phrase, at: new Date().toISOString().slice(0, 10) }];
        writeKept(this.kept); this.key = '';
      });
      input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') save.click(); });
      wrap.replaceChildren(input, save); input.focus();
    });
    wrap.append(b);
    return wrap;
  }

  private collection(): HTMLElement {
    const box = el('div', 'cg-gls-coll');
    const t = el('button', '', `Моя коллекция (${this.kept.length})`) as HTMLButtonElement; t.type = 'button'; t.setAttribute('aria-expanded', String(this.showKept));
    t.addEventListener('click', () => { this.showKept = !this.showKept; this.key = ''; });
    box.append(t);
    if (this.showKept) {
      if (!this.kept.length) box.append(el('p', 'cg-gls-empty', 'Пока пусто: сохраните архивный лист с одной фразой о том, что он помог понять. Коллекция хранится только в этом браузере.'));
      const ul = el('ul');
      for (const k of this.kept) {
        const li = el('li'); li.append(el('b', '', k.title), el('span', '', `«${k.phrase}»`), el('small', '', `${k.source} · ${k.at}`));
        const rm = el('button', 'cg-gls-rm', 'Убрать') as HTMLButtonElement; rm.type = 'button';
        rm.addEventListener('click', () => { this.kept = readKept().filter((x) => x.id !== k.id); writeKept(this.kept); this.key = ''; });
        li.append(rm); ul.append(li);
      }
      box.append(ul);
    }
    return box;
  }

  /** Two teams at one screen: each picks up to two pieces of evidence and writes its conclusion; the teacher opens the reading. */
  private game(shown: Seen[], hidden: Seen[], reports: Seen[]): HTMLElement {
    const box = el('div', 'cg-gls-game');
    const head = el('div', 'cg-gls-qhead');
    head.append(el('h4', '', 'Вопрос командам'));
    for (const [lv, name] of [['middle', 'Средняя школа'], ['senior', 'Старшие']] as const) {
      const b = el('button', lv === this.level ? 'cg-gls-on' : '', name) as HTMLButtonElement; b.type = 'button'; b.setAttribute('aria-pressed', String(lv === this.level));
      b.addEventListener('click', () => { this.level = lv; this.key = ''; });
      head.append(b);
    }
    box.append(head, el('p', 'cg-gls-q', this.lesson.questions[this.level]));
    const evidence = [...shown.slice(0, 3).map((s) => `Видно: ${s.name}`), ...hidden.slice(0, 2).map((s) => `Скрыто: ${s.name}`),
      ...reports.slice(0, 3).map((s) => `Из донесения: ${s.name}`), ...(this.lesson.archive ?? []).map((a) => `Лист: ${this.sheets.find((x) => x.id === a)?.title ?? a}`)];
    const cols = el('div', 'cg-gls-teams');
    this.teams.forEach((team, i) => {
      const col = el('div', 'cg-gls-team');
      col.append(el('h5', '', `Команда ${i ? 'Б' : 'А'}`));
      const chips = el('div', 'cg-gls-chips');
      for (const e of evidence) {
        const on = team.picks.includes(e);
        const c = el('button', on ? 'cg-gls-on' : '', e) as HTMLButtonElement; c.type = 'button'; c.setAttribute('aria-pressed', String(on));
        c.addEventListener('click', () => {
          team.picks = on ? team.picks.filter((x) => x !== e) : [...team.picks, e].slice(-2);
          this.key = '';
        });
        chips.append(c);
      }
      const say = el('textarea') as HTMLTextAreaElement; say.rows = 2; say.placeholder = 'Наш вывод — одной фразой'; say.value = team.text;
      say.addEventListener('input', () => { team.text = say.value; });
      say.addEventListener('keydown', (e) => e.stopPropagation());
      col.append(chips, say);
      cols.append(col);
    });
    box.append(el('p', 'cg-gls-note', 'Каждая команда выбирает до двух свидетельств и объясняет вывод.'), cols);
    const open = el('button', 'cg-gls-reveal', this.revealed ? 'Скрыть разбор' : 'Разбор учителя') as HTMLButtonElement; open.type = 'button';
    open.addEventListener('click', () => { this.revealed = !this.revealed; this.key = ''; });
    box.append(open);
    if (this.revealed) {
      const r = el('div', 'cg-gls-answer');
      r.append(el('p', '', `Отсюда в ${this.host.hhmm()} видно: ${shown.map((s) => s.name).join(', ') || 'ни одного из мест плана'}.`),
        el('p', '', hidden.length ? `Скрыто: ${hidden.map((s) => `${s.name} (${s.sight.blocker === 'wood' ? 'лес' : 'рельеф'})`).join(', ')}.` : 'Ни одно из мест плана рельеф не скрывает.'),
        el('p', '', reports.length ? `О бое у ${reports.map((s) => s.name).join(', ')} отсюда можно было узнать только из донесения.` : 'Бой, который идёт сейчас, виден отсюда целиком.'));
      box.append(r);
    }
    return box;
  }
}

const EV: Record<string, string> = { documented: 'место подтверждено', mentioned: 'место упоминается', reconstruction: 'место — реконструкция' };
const fmt = (m: number): string => (m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} км` : `${Math.round(m / 10) * 10} м`);
