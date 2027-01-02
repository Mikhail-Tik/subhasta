/* open/index.ts — вход на страницу. Посетитель видит первый экран: места из списка (places.ts) и ничего больше. Прежняя страница
   (main.ts: фильм, глобус, все сцены) читается только по `?all`; без него ни её код, ни её данные не загружаются.

   Первый экран — обычная разметка и две картинки. Он ничего не рисует сам: ни WebGL, ни покадрового цикла, ни бесконечных
   анимаций, поэтому неподвижная страница не греет машину. */
import '../ui/styles/fonts.css';
import '../ui/styles/film.css';
import './first.css';
import { PRODUCT_NAME } from '../brand';
import { klassAt, type Place, placeAt, PLACES, serviceAt, setkaAt, underCheck, wantsAll } from './places';

const door = (p: Place): string => {
  const words = `<img src="${p.picture}" alt="" style="object-position:${p.focus}" decoding="async">
    <span class="op-words"><small>${p.when}</small><b>${p.name}</b><span>${p.you}</span><i>${p.open ? p.go : 'Скоро'}</i></span>
    <em aria-live="polite"></em>`;
  return p.open
    ? `<a class="op-door" data-place="${p.id}" href="#${p.hash}" aria-label="${p.name}. ${p.when}. ${p.you}. ${p.go}">${words}</a>`
    : `<div class="op-door op-shut" data-place="${p.id}">${words}</div>`;
};

function firstScreen(host: HTMLElement): HTMLElement {
  document.title = PRODUCT_NAME;
  const page = document.createElement('main');
  page.className = 'op';
  page.innerHTML = `<h1>${PRODUCT_NAME}</h1>${PLACES.map(door).join('')}`;
  host.append(page);
  return page;
}

/** Дорога назад для места, у которого нет своей. Адрес без «#» — новая загрузка: место отдаёт видеокарту целиком. */
function wayHome(): void {
  const a = document.createElement('a');
  a.className = 'op-home';
  a.href = location.pathname + location.search;
  a.textContent = 'На главную';
  document.body.append(a);
}

/** Выбранная картинка раскрывается на весь экран и держит его, пока место не нарисовало свой первый кадр. */
async function enter(host: HTMLElement, page: HTMLElement, p: Place): Promise<void> {
  const chosen = page.querySelector<HTMLElement>(`[data-place="${p.id}"]`)!, line = chosen.querySelector('em')!;
  page.dataset.entering = '';
  chosen.dataset.chosen = '';
  line.textContent = p.wait;
  /* внутри страницы `?all` место открыто в рамке: дорога назад там своя (field3d/courier/door.ts) */
  const framed = !!window.frameElement;
  let gone = 0;
  try {
    const start = await p.open!();
    const started = start(host);
    if (!p.greets) await started;
    page.dataset.gone = '';
    gone = window.setTimeout(() => page.remove(), 900);
    if (!p.returns && !framed) wayHome();
    await started;
  } catch (e) {
    console.error(e);
    clearTimeout(gone);
    if (!page.isConnected) host.append(page);
    delete page.dataset.gone;
    line.textContent = 'Не открылось. Проверьте соединение и обновите страницу.';
    window.frameElement?.dispatchEvent(new Event('failed'));
  }
}

const host = document.getElementById('chrono'), service = serviceAt(location.hash);
if (host && wantsAll(location.search) && klassAt(location.hash)) {
  /* «8 класс», пока только по служебному адресу `?all#8-klass`: своя страница, глобус и фильм ради неё не загружаются */
  void import('../klass').then((m) => m.klass(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Страница не открылась. Обновите её.'; });
} else if (host && wantsAll(location.search) && setkaAt(location.hash)) {
  /* «Сетка», таблица и связи «8 класса»: `?all#setka`, тоже своя страница без глобуса и фильма */
  void import('../setka').then((m) => m.setka(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Страница не открылась. Обновите её.'; });
} else if (host && (wantsAll(location.search) || underCheck(window))) {
  void import('../main').catch((e: unknown) => { console.error(e); host.textContent = 'Страница не загрузилась. Проверьте соединение и обновите её.'; });
  window.addEventListener('hashchange', () => { if (wantsAll(location.search) && klassAt(location.hash)) location.reload(); });
} else if (host && service) {
  void service().then((open) => open(host)).catch((e: unknown) => { console.error(e); host.textContent = 'Страница не открылась. Обновите её.'; });
  window.addEventListener('hashchange', () => location.reload());
} else if (host) {
  const page = firstScreen(host), at = placeAt(location.hash);
  let entered = !!at;
  /* старая ссылка на спрятанное место: первый экран, и адрес снова чистый */
  const clean = (): void => { if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch { /* рамка не даёт менять адрес */ } };
  if (at) void enter(host, page, at); else clean();
  window.addEventListener('hashchange', () => {
    const next = placeAt(location.hash);
    if (!entered && next) { entered = true; void enter(host, page, next); }
    /* «Назад» из места или другой адрес: страница открывается заново */
    else if (entered || serviceAt(location.hash)) location.reload();
    else clean();
  });
}
