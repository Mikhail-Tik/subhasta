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

export interface Lessons {
  /** the sheet «Урок» */
  readonly panel: HTMLElement;
  readonly playing: LessonPlayer | null;
  start(route: LessonRoute, index?: number): void;
  /** reads the page's address: a lesson's link starts its route (true) */
  fromAddress(hash: string): Promise<boolean>;
  /** a lesson this tab was in before a reload goes on from its stop, its clock and its «Свободно» kept (true) */
  resume(): boolean;
}

export function mountLessons(host: LessonHost): Lessons {
  const ours = LESSON_ROUTES[host.era] ?? [];
  let player: LessonPlayer | null = null;
  const home = new LessonHome(ours, {
    start: (r) => { host.closeSheet(); start(r); },
    shortLessons: () => host.shortLessons(),
  });

  function start(route: LessonRoute, index = 0, started?: number, free = false): void {
    if (route.era !== host.era) { home.say(`Маршрут «${route.title}» — для другой эпохи этой страницы; здесь его места не откроются.`); return; }
    player?.end();
    const p = new LessonPlayer(host, route);
    p.onEnd = () => { if (player === p) player = null; };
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

  /* a lesson's link pasted into the address bar while the page is open */
  addEventListener('hashchange', () => { void fromAddress(location.hash); });

  return {
    panel: home.element,
    get playing() { return player; },
    start: (r, i = 0) => start(r, i),
    fromAddress,
    resume: () => { const now = savedNow(); if (!now) return false; start(now.route, now.index, now.started, now.free); return true; },
  };
}
