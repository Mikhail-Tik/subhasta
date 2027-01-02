/* open/places.ts — что открыто посетителю. ОДИН список на всю страницу.

   Есть строка в PLACES — место видно на первом экране и открывается по своему адресу. Нет строки — посетитель его не видит нигде:
   ни в меню, ни на глобусе, ни в разделах, ни в дверях между сценами, а его старая ссылка ведёт на первый экран. Из проекта при
   этом ничего не стёрто: фильм, глобус, Физика, География, лаборатория и остальные сцены лежат как лежали и целиком открываются
   адресом с `?all` (например `…/chrono/?all#ground-borodino`).

   Вернуть место = дописать сюда его строку. */
import gonets from './gonets.webp';
import gallij from './gallij.webp';

export interface Place {
  id: string;
  /** адрес места без «#» */
  hash: string;
  name: string;
  when: string;
  /** кем станет зритель, одна строка */
  you: string;
  /** слово на кнопке */
  go: string;
  /** слово, пока место открывается */
  wait: string;
  picture: string;
  /** что держать в кадре, когда картинка обрезана (object-position) */
  focus: string;
  /** у места есть своя страница ожидания: первый экран уступает ей сразу */
  greets?: true;
  /** у места есть своя дорога назад на первый экран */
  returns?: true;
  /** нет — места ещё нет в этой сборке: вход виден, но закрыт */
  open?: () => Promise<(host: HTMLElement) => Promise<unknown>>;
}

/* Галлий живёт на ветке codex/himiya-gallij. Как только его папка src/gallium приходит в main, вход открывается сам. */
const gallium = import.meta.glob<{ gallium: (host: HTMLElement) => Promise<unknown> }>('../gallium/index.ts')['../gallium/index.ts'];

export const PLACES: readonly Place[] = [
  {
    id: 'gonets', hash: 'courier', name: 'Гонец', when: 'Бородино, 27 августа 1812', you: 'Ты везёшь царю весть о битве',
    go: 'В дорогу', wait: 'Седлаем коня', picture: gonets, focus: '52% 0',
    open: () => import('../field3d/courier').then((m) => m.startCourier),
  },
  {
    id: 'gallij', hash: 'gallij', name: 'Галлий', when: 'Франция, 27 августа 1875', you: 'Ты открываешь новый элемент',
    go: 'К опыту', wait: 'Зажигаем лампу', picture: gallij, focus: '50% 0', greets: true, returns: true,
    open: gallium && (() => gallium().then((m) => m.gallium)),
  },
];

/* Служебные страницы: на экране их нет, но по своему адресу они открываются и без `?all`. Пока папки нет в сборке, адрес ведёт на
   первый экран. `#proverka` — минутная проверка на компьютере автора (src/proverka). */
const proverka = import.meta.glob<{ proverka: (host: HTMLElement) => Promise<unknown> }>('../proverka/index.ts')['../proverka/index.ts'];
export const SERVICE: Readonly<Record<string, Place['open']>> = { '#proverka': proverka && (() => proverka().then((m) => m.proverka)) };
export const serviceAt = (hash: string, service = SERVICE): Place['open'] => (Object.hasOwn(service, hash) ? service[hash] : undefined);

/** Страница открыта рамкой внутри `#proverka`: проверка меряет сцены и спрятанных мест, поэтому рамке открыта прежняя страница. */
export function underCheck(w: Window): boolean {
  try { return !!w.frameElement && w.parent.location.hash === '#proverka'; } catch { return false; }   // чужая рамка: её адреса не видно
}

/** `?all`: старый полный вид, для нас. */
export const wantsAll = (search: string): boolean => new URLSearchParams(search).has('all');

/** Раздел «8 класс»: `?all#8-klass` и всё, что под ним. Пока он не открыт на сайте, вход только вместе с `?all`; его страница
    (src/klass) встаёт вместо прежней, поэтому ни глобус, ни фильм, ни их данные ради неё не загружаются. */
export const KLASS = '#8-klass';
export const klassAt = (hash: string): boolean => hash === KLASS || hash.startsWith(`${KLASS}/`);

/** «Сетка»: таблица элементов и связи «8 класса» (src/setka). Вход только вместе с `?all`, как и у раздела. */
export const setkaAt = (hash: string): boolean => hash === '#setka' || hash.startsWith('#setka/');

/** Место по адресу (`#courier`), если оно открыто посетителю и уже есть в сборке. */
export const placeAt = (hash: string, places: readonly Place[] = PLACES): Place | undefined =>
  places.find((p) => p.open && `#${p.hash}` === hash);
