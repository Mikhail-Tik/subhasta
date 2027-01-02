/* klass/scenes.ts — сцены уроков. Урок стоит в каталоге картинкой, только если его сцена есть в этой сборке; иначе он строка «Позже».
   Сцены не переделываются здесь: раздел только открывает их во весь экран, ставит крестик и ловит конец.

   Своей страницы у «Поймай элемент» нет: он встаёт прямо в раздел и умеет уйти (`leave`). «Гонец», «Галлий», «Натрий», «Литий» и «Калий» открываются
   в рамке своим адресом и уходят вместе с ней. */
import { PLACES } from '../open/places';
import type { Lesson, Plan } from './lessons';

type Open = (host: HTMLElement) => Promise<{ leave(): void }>;
export type Scene = { touch: boolean } & ({ hash: string; /** места нет на первом экране: адрес открывается только с `?all` */ all?: true; /** что уступает крестику и дорогам урока внутри рамки */ css?: string } | { open: () => Promise<Open> });

const mendeleev = import.meta.glob<{ mendeleev: Open }>('../mendeleev/index.ts')['../mendeleev/index.ts'];
const place = (hash: string): string | undefined => PLACES.find((p) => p.hash === hash && p.open)?.hash;
const courier = place('courier'), gallij = place('gallij');

/** `touch: false` — сценой нельзя управлять пальцем: на телефоне она не открывается. */
export const SCENES: Readonly<Record<string, Scene | undefined>> = {
  gallij: gallij ? { touch: true, hash: gallij, css: '.ga header{left:max(var(--pad),70px)}.ga .ga-dream{display:none!important}' } : undefined,
  gonets: courier ? { touch: true, hash: courier } : undefined,
  /* сцена живёт своим адресом, на первом экране её нет (main.ts) */
  shchelochnye: { touch: true, hash: 'shchelochnye', all: true, css: '.al header{left:max(var(--pad),70px)}.al.is-over .al-note{display:none}' },
  litiy: { touch: true, hash: 'litiy', all: true, css: '.al header{left:max(var(--pad),70px)}.al.is-over .al-note{display:none}' },
  kalij: { touch: true, hash: 'kalij', all: true, css: '.al header{left:max(var(--pad),70px)}.al.is-over .al-note{display:none}' },
  element: mendeleev && { touch: true, open: () => mendeleev().then((m) => m.mendeleev) },
};
export const sceneOf = (x: { id: string }, scenes = SCENES): Scene | undefined => (Object.hasOwn(scenes, x.id) ? scenes[x.id] : undefined);

/** Картинкой в каталоге — только урок целиком: и задания, и сцена. */
export const onShelf = (x: Lesson | Plan, scenes = SCENES): x is Lesson => 'tasks' in x && !!sceneOf(x, scenes);

/** Телефон или планшет без мыши: клавиатуры, скорее всего, нет. */
export const byFinger = (): boolean => matchMedia('(hover:none) and (pointer:coarse)').matches;
export const playable = (s: Scene | undefined): s is Scene => !!s && (s.touch || !byFinger());
