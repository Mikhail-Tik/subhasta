/* lesson/index.ts — the lesson mode put together (LESSONS.md): the sheet «Урок», the player of a route, the links that open one.
   A part of the page read when first asked for (the sheet's tab, a lesson's link, a lesson that a reload left on): it does not
   weigh the first screen. */
import './lesson.css';
import type { LessonHost } from './host';
import { LessonHome } from './home';
import { readLessonAddress, unpackRoute } from './pack';
import { LessonPlayer, savedNow } from './player';
import { readRoute, type LessonRoute } from './route';
import { LESSON_ROUTES } from './routes';
import { openFile, RouteBuilder, routeLink, saveFile } from './builder';
import { routeCard } from './home';
import { routeStore } from './store';

export interface Lessons {
  /** the sheet «Урок» */
  readonly panel: HTMLElement;
  readonly playing: LessonPlayer | null;
  /** a route is being made (its bar is up) */
  readonly editing: boolean;
  start(route: LessonRoute, index?: number): void;
  /** reads the page's address: a lesson's link starts its route (true) */
  fromAddress(hash: string): Promise<boolean>;
  /** a lesson this tab was in before a reload goes on from its stop, its clock and its «Свободно» kept (true) */
  resume(): boolean;
}

const hashOf = (u: string | undefined): string | null => { try { return u ? new URL(u).hash : null; } catch { return null; } };

export function mountLessons(host: LessonHost): Lessons {
  const ours = LESSON_ROUTES[host.era] ?? [];
  let player: LessonPlayer | null = null, builder: RouteBuilder | null = null;
  const store = routeStore((() => { try { return localStorage; } catch { return null; } })());
  const home = new LessonHome(ours, {
    start: (r) => { host.closeSheet(); start(r); },
    shortLessons: () => host.shortLessons(),
    copy: (r) => edit({ ...structuredClone(r), id: store.freeId(r.title, ours.map((x) => x.id)), author: '', title: `${r.title} (моя копия)`.slice(0, 80) }),
  });
  /* «Мои маршруты» and the way to make one */
  const mine = home.own;
  const drawMine = (): void => {
    const list = store.list().filter((r) => r.era === host.era);
    const head = document.createElement('h3'); head.className = 'cg-lh-sub'; head.textContent = 'Мои маршруты';
    const acts = document.createElement('div'); acts.className = 'cg-lh-acts';
    const make = document.createElement('button'); make.type = 'button'; make.className = 'cg-lh-go'; make.textContent = 'Собрать маршрут';
    make.addEventListener('click', () => edit({ format: 1, id: store.freeId('Мой маршрут', ours.map((x) => x.id)), title: 'Мой маршрут', era: host.era, stops: [] }));
    const open = document.createElement('button'); open.type = 'button'; open.className = 'cg-lh-btn'; open.textContent = 'Открыть файл маршрута';
    open.addEventListener('click', () => openFile((r, said) => {
      if (r) { const own = { ...r, id: store.get(r.id) || ours.some((x) => x.id === r.id) ? store.freeId(r.title, ours.map((x) => x.id)) : r.id }; store.put(own); drawMine(); }
      home.say(r ? `Маршрут «${r.title}» добавлен в «Мои маршруты». ${said}` : said);
    }));
    acts.append(make, open);
    const cards = list.map((r) => routeCard(r, [
      { label: 'Начать урок', main: true, run: () => { host.closeSheet(); start(r); } },
      { label: 'Изменить', run: () => edit(r) },
      { label: 'Ссылка', run: () => { void routeLink(r).then(({ url, long }) => long ? home.say('Маршрут слишком длинный для ссылки — сохраните его файлом.')
        : navigator.clipboard.writeText(url).then(() => home.say(`Ссылка на «${r.title}» скопирована.`), () => home.say(url))); } },
      { label: 'Файл', run: () => saveFile(r) },
      { label: 'Удалить', run: () => { if (confirm(`Удалить маршрут «${r.title}» из этого браузера?`)) { store.remove(r.id); drawMine(); } } },
    ]));
    const lead = document.createElement('p'); lead.className = 'cg-lh-lead';
    lead.textContent = list.length ? 'Хранятся в этом браузере; чтобы взять на другой компьютер — «Ссылка» или «Файл».' : 'Пройдите по местам, как пойдёте с классом, и записывайте остановки; маршрут хранится в этом браузере и уходит ссылкой.';
    mine.replaceChildren(head, lead, ...cards, acts);
  };
  function edit(r: LessonRoute): void {
    builder?.dispose();
    const b = new RouteBuilder(host, store, structuredClone(r), {
      start: (route) => { host.closeSheet(); start(route); },
      done: () => { if (builder === b) { b.dispose(); builder = null; } home.edit(null); drawMine(); },
      openSheet: () => host.openSheet(),
    });
    builder = b;
    home.edit(b.element);
  }
  drawMine();

  function start(route: LessonRoute, index = 0, started?: number, free = false): void {
    if (route.era !== host.era) { home.say(`Маршрут «${route.title}» — для другой эпохи этой страницы; здесь его места не откроются.`); return; }
    player?.end();
    const p = new LessonPlayer(host, route);
    builder?.quiet(true);
    p.onEnd = () => { if (player === p) player = null; builder?.quiet(false); };
    player = p;
    p.start(index, started, free);
  }

  async function fromAddress(hash: string): Promise<boolean> {
    const a = readLessonAddress(hash);
    if (!a) return false;
    if ('id' in a) {
      const r = ours.find((x) => x.id === a.id);
      if (!r) { home.say('Такого маршрута у этой страницы нет: возможно, ссылка от другой версии.'); return false; }
      start(r);
      return true;
    }
    try {
      const { route, dropped } = readRoute(await unpackRoute(a.code));
      if (!route) { home.say(`Маршрут из ссылки не открылся: ${dropped.at(-1) ?? 'ссылка обрезана'}.`); return false; }
      start(route);
      if (dropped.length) home.say(`Маршрут открыт не весь: ${dropped.slice(0, 3).join('; ')}${dropped.length > 3 ? '…' : ''}.`);
      return true;
    } catch {
      home.say('Маршрут из ссылки не открылся: ссылка обрезана или испорчена. Попросите её ещё раз или файл маршрута.');
      return false;
    }
  }

  /* a lesson's link pasted into the address bar while the page is open: read from the event, not from the address bar, for the
     page's own answer to the change (leaving a scene for the globe) may already have written the globe's address there */
  addEventListener('hashchange', (e) => { void fromAddress(hashOf(e.newURL) ?? location.hash); });

  return {
    panel: home.element,
    get playing() { return player; },
    get editing() { return !!builder; },
    start: (r, i = 0) => start(r, i),
    fromAddress,
    resume: () => { const now = savedNow(); if (!now) return false; start(now.route, now.index, now.started, now.free); return true; },
  };
}
