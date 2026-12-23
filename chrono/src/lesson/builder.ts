/* lesson/builder.ts — a teacher's own route (LESSONS.md §1, §4): made by walking — «+ Этот кадр» keeps the place where the page
   stands now, with its hour, its eyes, the room of a scene and what was done in it — or picked from the catalog of everything the
   page has (lesson/catalog.ts). Words for the class and notes for oneself on each stop; details to turn to; the order. Kept in this
   browser as it is typed; passed on as a link (the whole route in the address) or as a file.

   While a route is being made, a small bar stays at the foot of every place («Запись маршрута»): the way to keep a stop from a
   field or a 1:1 scene without opening the sheet. Every word typed is plain text: nothing reaches the screen as markup. */
import { loadScenes } from '../core/scenes';
import { ROOM_SCENES } from '../data/eras/timemachine';
import { describeLook, describePlace, filmGroups, paintingGroup, placeGroup, type CatalogGroup } from './catalog';
import { filmPlace, goStop, placeOfAddress, showLook, type LessonHost } from './host';
import { LINK_MAX, packRoute, packedAddress } from './pack';
import { LIMITS, ROUTE_FORMAT, SHEETS, clip, readRoute, stopsWord, type LessonRoute, type LessonStop, type SheetName, type StopLook } from './route';
import type { RouteStore } from './store';
import { describeView, handCode, readHand, readView, viewCode } from './view';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e;
};
const button = (cls: string, text: string, title = ''): HTMLButtonElement => { const b = el('button', cls, text); b.type = 'button'; if (title) b.title = title; return b; };
const SHEET_NAMES: Record<SheetName, string> = { sync: 'В это же время', links: 'Связи', pictures: 'Картины', hours: 'Часы боя' };

export interface BuilderActions {
  start(route: LessonRoute): void;
  /** back to the list of routes */
  done(): void;
  /** the sheet «Урок» opened (from the bar) */
  openSheet(): void;
}

/** The address a teacher passes on: this page with the route after «#». */
export async function routeLink(route: LessonRoute): Promise<{ url: string; long: boolean }> {
  const code = await packRoute(route);
  const url = location.origin + location.pathname + location.search + packedAddress(code);
  return { url, long: code.length > LINK_MAX };
}
/** The route as a file the browser saves. */
export function saveFile(route: LessonRoute): void {
  const blob = new Blob([JSON.stringify(route, null, 2)], { type: 'application/json' });
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${route.id}.lesson.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/** A route from a file the teacher picks; what was dropped is said. */
export function openFile(done: (route: LessonRoute | null, said: string) => void): void {
  const input = el('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.addEventListener('change', () => {
    const f = input.files?.[0];
    if (!f) return;
    if (f.size > 512 * 1024) { done(null, 'Файл слишком большой для маршрута урока.'); return; }
    void f.text().then((text) => {
      let raw: unknown;
      try { raw = JSON.parse(text); } catch { done(null, 'Это не файл маршрута: он не читается.'); return; }
      const { route, dropped } = readRoute(raw);
      done(route, route ? (dropped.length ? `Открыт не весь: ${dropped.slice(0, 3).join('; ')}.` : '') : `Маршрут не открылся: ${dropped.at(-1) ?? ''}.`);
    }, () => done(null, 'Файл не прочитался.'));
  });
  input.click();
}

export class RouteBuilder {
  readonly element = el('section', 'cg-lb');
  private seeTick = 0;
  private readonly bar = el('div', 'cg-lr');
  private readonly barCount = el('span', 'cg-lr-count');
  private readonly list = el('ol', 'cg-lb-stops');
  private readonly status = el('p', 'cg-lb-status');
  private readonly catalog = el('div', 'cg-lb-catalog');
  private route: LessonRoute;
  private saveLater = 0;

  constructor(private readonly host: LessonHost, private readonly store: RouteStore, route: LessonRoute, private readonly act: BuilderActions) {
    this.route = route;
    this.status.setAttribute('aria-live', 'polite');
    this.catalog.hidden = true;
    this.draw();
    /* the bar of the recording */
    const add = button('cg-lr-add', '+ Этот кадр', 'Записать место, где вы сейчас, следующей остановкой');
    add.addEventListener('click', () => this.addHere());
    const open = button('cg-lr-open', 'Маршрут', 'Открыть маршрут: слова, порядок, детали');
    open.addEventListener('click', () => act.openSheet());
    const head = el('span', 'cg-lr-head');
    head.append(el('b', '', 'Запись маршрута'), this.barCount);
    this.bar.append(head, add, open);
    document.body.append(this.bar);
    this.count();
  }

  get id(): string { return this.route.id; }
  dispose(): void { clearTimeout(this.saveLater); clearInterval(this.seeTick); this.save(); this.bar.remove(); this.element.remove(); }
  /** the bar of the recording hides while a route plays */
  quiet(on: boolean): void { this.bar.hidden = on; }

  private draw(): void {
    const r = this.route;
    const head = el('header', 'cg-lb-head');
    const title = this.input('cg-lb-title', r.title, LIMITS.title, 'Название маршрута', (v) => { r.title = v || 'Мой маршрут'; this.count(); });
    const about = this.input('cg-lb-about', r.about ?? '', LIMITS.about, 'Что увидит класс — одна строка для карточки маршрута', (v) => { if (v) r.about = v; else delete r.about; });
    const meta = el('div', 'cg-lb-meta');
    meta.append(
      this.input('cg-lb-grade', r.grade ?? '', LIMITS.grade, 'Класс', (v) => { if (v) r.grade = v; else delete r.grade; }),
      this.input('cg-lb-minutes', r.minutes ? String(r.minutes) : '', 4, 'Минут', (v) => { const n = Number(v); if (Number.isFinite(n) && n >= 1 && n <= 480) r.minutes = Math.round(n); else delete r.minutes; }),
    );
    head.append(el('p', 'cg-lh-kick', 'Свой маршрут'), title, about, meta);

    const adds = el('div', 'cg-lb-adds');
    const here = button('cg-lh-go', '+ Этот кадр', 'Записать место, где вы сейчас: главу и сцену фильма, поле в этот час и этими глазами, сцену 1:1 с тем, что в ней сделано');
    here.addEventListener('click', () => this.addHere());
    const from = button('cg-lh-btn', '+ Из каталога', 'Выбрать место из всего, что есть на странице');
    from.addEventListener('click', () => this.showCatalog(this.catalog.hidden !== false));
    adds.append(here, from);
    const hint = el('p', 'cg-lh-lead', 'Пройдите по местам, как пойдёте с классом, и на каждом нажмите «+ Этот кадр»: внизу экрана для этого есть полоса «Запись маршрута». Слова классу и заметки себе — здесь.');

    const foot = el('footer', 'cg-lb-foot');
    const play = button('cg-lh-go', 'Начать урок');
    play.addEventListener('click', () => { this.save(); if (this.route.stops.length) this.act.start(this.route); else this.say('Добавьте хотя бы одну остановку.'); });
    const link = button('cg-lh-btn', 'Ссылка', 'Скопировать ссылку: в ней весь маршрут, сервер не нужен');
    link.addEventListener('click', () => void this.copyLink());
    const file = button('cg-lh-btn', 'Файл', 'Сохранить маршрут файлом .json');
    file.addEventListener('click', () => { this.save(); saveFile(this.route); this.say('Файл сохранён в «Загрузки».'); });
    const back = button('cg-lh-btn', 'Готово');
    back.addEventListener('click', () => { this.save(); this.act.done(); });
    foot.append(play, link, file, back);

    this.drawStops();
    this.element.replaceChildren(head, hint, this.list, adds, this.catalog, this.status, foot);
  }

  private drawStops(): void {
    const r = this.route;
    this.list.replaceChildren(...r.stops.map((s, i) => this.stopRow(s, i)));
    if (!r.stops.length) this.list.append(el('li', 'cg-lb-empty', 'Остановок пока нет.'));
  }

  private stopRow(s: LessonStop, i: number): HTMLLIElement {
    const r = this.route, li = el('li', 'cg-lb-stop');
    const top = el('div', 'cg-lb-top');
    const title = this.input('cg-lb-stitle', s.title, LIMITS.stopTitle, 'Название остановки', (v) => { s.title = v || `Остановка ${i + 1}`; });
    const show = button('cg-lb-mini', 'Показать', 'Открыть это место');
    show.addEventListener('click', () => { goStop(this.host, s.at); this.seeSoon(s.view); });
    const up = button('cg-lb-mini', '↑', 'Раньше'); up.disabled = i === 0;
    up.addEventListener('click', () => { [r.stops[i - 1], r.stops[i]] = [r.stops[i]!, r.stops[i - 1]!]; this.changed(true); });
    const down = button('cg-lb-mini', '↓', 'Позже'); down.disabled = i === r.stops.length - 1;
    down.addEventListener('click', () => { [r.stops[i + 1], r.stops[i]] = [r.stops[i]!, r.stops[i + 1]!]; this.changed(true); });
    const del = button('cg-lb-mini cg-lb-del', '×', 'Убрать остановку из маршрута');
    del.addEventListener('click', () => { r.stops.splice(i, 1); this.changed(true); });
    top.append(el('i', 'cg-lb-n', String(i + 1)), title, show, up, down, del);
    const place = el('p', 'cg-lb-place', describePlace(s.at, this.host.ix, this.host.routes));
    const say = this.area('cg-lb-say', s.say ?? '', LIMITS.say, 'Классу: вопрос или задание, одна-две строки', (v) => { if (v) s.say = v; else delete s.say; });
    const notes = el('details', 'cg-lb-notes');
    if (s.note) notes.open = true;
    notes.append(el('summary', '', 'Заметки учителя'), this.area('cg-lb-note', s.note ?? '', LIMITS.note, 'Только для вас: что спросить, где ответ, сколько минут', (v) => { if (v) s.note = v; else delete s.note; }, true));
    const looks = el('div', 'cg-lb-looks');
    (s.look ?? []).forEach((l, k) => {
      const chip = el('span', 'cg-lb-chip');
      const go = button('cg-lb-chip-go', l.label, `${describeLook(l)}: показать`);
      go.addEventListener('click', () => showLook(this.host, l));
      const x = button('cg-lb-chip-x', '×', 'Убрать деталь');
      x.addEventListener('click', () => { s.look!.splice(k, 1); if (!s.look!.length) delete s.look; this.changed(true); });
      chip.append(go, el('em', '', describeLook(l)), x);
      looks.append(chip);
    });
    if ((s.look?.length ?? 0) < LIMITS.looks) looks.append(this.lookAdder(s));
    const run = el('label', 'cg-lb-run');
    const box = el('input'); box.type = 'checkbox'; box.checked = !!s.run;
    box.addEventListener('change', () => { if (box.checked) s.run = true; else delete s.run; this.changed(); });
    run.append(box, document.createTextNode(' Мир идёт по приходу (по умолчанию стоит)'));
    li.append(top, place, this.viewRow(s), say, notes, looks, run);
    return li;
  }

  /** «+ Деталь»: this view of the page, a person's page, a thing of the scene, a sheet, an hour of the battle. */
  private lookAdder(s: LessonStop): HTMLElement {
    const box = el('span', 'cg-lb-adder');
    const sel = el('select', 'cg-lb-select');
    sel.setAttribute('aria-label', 'Добавить деталь');
    const opt = (value: string, text: string): HTMLOptionElement => { const o = el('option', '', text); o.value = value; return o; };
    sel.append(opt('', '+ Деталь…'), opt('view', 'Этот вид: где страница стоит сейчас'));
    const people = el('optgroup'); people.label = 'Человек: его страница';
    for (const p of [...this.host.ix.roster.values()].sort((a, b) => a.short.localeCompare(b.short, 'ru'))) people.append(opt(`page:${p.id}`, p.short));
    const follow = el('optgroup'); follow.label = 'Камера за человеком';
    for (const p of [...this.host.ix.roster.values()].sort((a, b) => a.short.localeCompare(b.short, 'ru'))) follow.append(opt(`follow:${p.id}`, p.short));
    const sheets = el('optgroup'); sheets.label = 'Лист страницы';
    for (const k of SHEETS) sheets.append(opt(`sheet:${k}`, SHEET_NAMES[k]));
    sel.append(sheets, people, follow);
    /* the things of a 1:1 scene, when the stop is one */
    const p = s.at.kind === 'address' ? placeOfAddress(s.at.hash, this.host.ix, this.host.routes) : null;
    if (p?.what === 'scene' && ROOM_SCENES[p.id]) {
      const things = el('optgroup'); things.label = 'Вещь сцены: в руки';
      sel.insertBefore(things, sheets);
      void ROOM_SCENES[p.id]!().then((scene) => { for (const it of scene.items) things.append(opt(`thing:${it.id}`, it.name)); }, () => things.remove());
    }
    /* the things laid on a field or a town (F-4): taken up on the ground, as in a 1:1 scene (U-7) */
    if (p?.what === 'field') {
      const laid = (this.host.ix.pkg.fieldThings ?? []).filter((x) => x.battleId === p.id);
      if (laid.length) {
        const things = el('optgroup'); things.label = 'Вещь на земле: в руки';
        for (const x of laid) things.append(opt(`thing:${x.id}`, x.name));
        sel.insertBefore(things, sheets);
      }
    }
    if (p?.what === 'field' || p?.what === 'plan') sel.insertBefore(opt('hour', 'Час боя…'), sheets);
    sel.addEventListener('change', () => {
      const v = sel.value; sel.value = '';
      const look = this.lookOf(v, sel.selectedOptions[0]?.textContent ?? '');
      if (!look) return;
      (s.look ??= []).push(look);
      this.changed(true);
    });
    box.append(sel);
    return box;
  }
  private lookOf(v: string, text: string): StopLook | null {
    const [kind, id = ''] = v.split(':');
    const name = (pid: string): string => this.host.ix.roster.get(pid)?.short ?? pid;
    switch (kind) {
      case 'view': {
        const h = this.host.here();
        if (h.beat) { this.say('Вид для детали — место на земле или в сцене 1:1; на глобусе добавьте остановку.'); return null; }
        return { kind: 'view', label: clip(h.title || 'Этот вид', LIMITS.label), hash: h.hash };
      }
      case 'page': return { kind: 'page', label: clip(name(id), LIMITS.label), ref: { kind: 'person', id } };
      case 'follow': return { kind: 'follow', label: clip(`За ${name(id)}`, LIMITS.label), person: id };
      case 'sheet': return { kind: 'sheet', label: SHEET_NAMES[id as SheetName], sheet: id as SheetName };
      case 'thing': return { kind: 'thing', label: clip(text, LIMITS.label), id };
      case 'hour': {
        const t = prompt('Час боя, ЧЧ:ММ', '12:00')?.trim() ?? '';
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) { if (t) this.say('Час пишется так: 10:30.'); return null; }
        return { kind: 'hour', label: t, time: t };
      }
    }
    return null;
  }

  /** The stop's recorded view: what it is, recorded again from where the camera stands now, or taken off (the place's own first
   *  view then). */
  private viewRow(s: LessonStop): HTMLElement {
    const row = el('div', 'cg-lb-view');
    const v = s.view ? readView(s.view) : null;
    const held = s.hand ? readHand(s.hand) : null;
    const thing = held ? (this.host.ix.pkg.fieldThings ?? []).find((x) => x.id === held.id)?.name ?? held.id : '';
    row.append(el('span', '', (v ? `Вид записан: ${describeView(v)}` : 'Вид: как место открывается') + (thing ? ` · ${held!.hand ? 'в руках' : 'открыта'}: ${thing}` : '')));
    const take = button('cg-lb-mini', v ? 'Записать заново' : 'Записать вид', 'Запомнить, откуда и куда смотрит камера сейчас: остановка придёт к этому виду');
    take.addEventListener('click', () => {
      const now = this.host.view();
      if (!now) { this.say('Здесь камера своя (фильм, план боя, читальный зал): вид не записывается. Для вида над глобусом — облёт.'); return; }
      s.view = viewCode(now);
      const hand = this.host.hand();
      if (hand) s.hand = handCode(hand); else delete s.hand;
      this.changed(true);
    });
    row.append(take);
    if (v) {
      const off = button('cg-lb-mini', 'Убрать', 'Остановка откроет место с его собственного вида');
      off.addEventListener('click', () => { delete s.view; delete s.hand; this.changed(true); });
      row.append(off);
    }
    return row;
  }
  /** «Показать»: the place opens, then (if one is recorded) the camera goes to the stop's view once the place can take it. */
  private seeSoon(code: string | undefined): void {
    clearInterval(this.seeTick);
    const v = code ? readView(code) : null;
    if (!v) return;
    const until = Date.now() + 120_000;
    this.seeTick = window.setInterval(() => { if (this.host.see(v) || Date.now() > until) clearInterval(this.seeTick); }, 400);
  }

  private addHere(): void {
    const h = this.host.here();
    const at = h.beat ? filmPlace(h.beat) : { kind: 'address' as const, hash: h.hash };
    if (at.kind === 'address' && !readRoute({ title: 'x', era: this.route.era, stops: [{ at }] }).route) { this.say('Это место нельзя записать остановкой.'); return; }
    if (this.route.stops.length >= LIMITS.stops) { this.say(`В маршруте не больше ${LIMITS.stops} остановок.`); return; }
    const ids = new Set(this.route.stops.map((s) => s.id));
    let n = this.route.stops.length + 1;
    while (ids.has(`s${n}`)) n++;
    const stop: LessonStop = { id: `s${n}`, title: clip(h.title, LIMITS.stopTitle) || `Остановка ${this.route.stops.length + 1}`, at };
    /* the camera's view too, where the place has one of its own: a stop comes back to what the teacher was looking at */
    const view = this.host.view();
    if (view) stop.view = viewCode(view);
    const hand = this.host.hand();
    if (hand) stop.hand = handCode(hand);
    this.route.stops.push(stop);
    this.changed(true);
    this.say(`Остановка ${this.route.stops.length} записана: ${describePlace(at, this.host.ix, this.host.routes)}.`);
    this.bar.classList.remove('cg-lr-flash'); void this.bar.offsetWidth; this.bar.classList.add('cg-lr-flash');
  }

  private showCatalog(on: boolean): void {
    this.catalog.hidden = !on;
    if (!on) return;
    const groups: CatalogGroup[] = [placeGroup(this.host.routes, this.host.ix), ...filmGroups(this.host.ix)];
    const draw = (all: CatalogGroup[]): void => {
      this.catalog.replaceChildren(el('p', 'cg-lh-sub', 'Каталог мест'), ...all.map((g) => {
        const d = el('details', 'cg-lb-group');
        d.append(el('summary', '', `${g.title} · ${g.items.length}`));
        const ul = el('ul');
        for (const it of g.items) {
          const li = el('li'), b = button('cg-lb-pick', '');
          b.append(el('b', '', it.title), el('em', '', it.note));
          b.addEventListener('click', () => {
            if (this.route.stops.length >= LIMITS.stops) return;
            const ids = new Set(this.route.stops.map((s) => s.id));
            let n = this.route.stops.length + 1; while (ids.has(`s${n}`)) n++;
            this.route.stops.push({ id: `s${n}`, title: clip(it.title, LIMITS.stopTitle), at: it.at });
            this.changed(true);
            this.say(`Остановка ${this.route.stops.length}: ${it.title}.`);
          });
          li.append(b); ul.append(li);
        }
        d.append(ul);
        return d;
      }));
    };
    draw(groups);
    /* the scenes after paintings come from a file beside the page */
    void loadScenes(window.__CHRONO_TEX ?? 'tex/', this.host.ix.pkg.eraId).then((f) => { if (f?.scenes.length && !this.catalog.hidden) draw([groups[0]!, paintingGroup(f.scenes), ...groups.slice(1)]); });
  }

  private async copyLink(): Promise<void> {
    this.save();
    if (!this.route.stops.length) { this.say('Добавьте хотя бы одну остановку.'); return; }
    const { url, long } = await routeLink(this.route);
    if (long) { this.say('Маршрут слишком длинный для ссылки — сохраните его файлом.'); return; }
    try { await navigator.clipboard.writeText(url); this.say('Ссылка скопирована: в ней весь маршрут. Откройте её на компьютере класса.'); }
    catch {
      /* no clipboard (an old browser, a frame that refuses): the link itself, selected, to copy by hand */
      const box = el('input', 'cg-lb-linkbox'); box.readOnly = true; box.value = url;
      this.status.replaceChildren(document.createTextNode('Скопируйте ссылку: '), box);
      box.focus(); box.select();
    }
  }

  private input(cls: string, value: string, max: number, placeholder: string, set: (v: string) => void): HTMLInputElement {
    const i = el('input', cls); i.type = 'text'; i.value = value; i.maxLength = max; i.placeholder = placeholder; i.setAttribute('aria-label', placeholder);
    i.addEventListener('input', () => { set(clip(i.value, max)); this.changed(); });
    return i;
  }
  private area(cls: string, value: string, max: number, placeholder: string, set: (v: string) => void, lines = false): HTMLTextAreaElement {
    const a = el('textarea', cls); a.value = value; a.maxLength = max; a.placeholder = placeholder; a.rows = lines ? 4 : 2; a.setAttribute('aria-label', placeholder);
    a.addEventListener('input', () => { set(clip(a.value, max, lines)); this.changed(); });
    return a;
  }
  private changed(redraw = false): void {
    if (redraw) this.drawStops();
    this.count();
    clearTimeout(this.saveLater);
    this.saveLater = window.setTimeout(() => this.save(), 300);
  }
  private save(): void {
    const { route } = readRoute({ ...this.route, format: ROUTE_FORMAT });
    if (route) this.store.put(route);
  }
  private count(): void { this.barCount.textContent = `«${this.route.title}» · ${stopsWord(this.route.stops.length)}`; }
  private say(text: string): void { this.status.textContent = text; }
}
