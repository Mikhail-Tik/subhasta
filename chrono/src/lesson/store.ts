/* lesson/store.ts — «Мои маршруты»: the teacher's own routes, kept in this browser (localStorage), each read back through
   `readRoute` like any file. A browser that keeps nothing (a private window, a school's locked profile) keeps them for the visit;
   the file is the way to keep them for good (LESSONS.md §4). */
import { readRoute, slug, type LessonRoute } from './route';

export const STORE_KEY = 'cg-lesson-routes-v1';

export interface RouteStore {
  list(): LessonRoute[];
  get(id: string): LessonRoute | null;
  /** keeps a route (replacing the one of its id); returns it as kept */
  put(route: LessonRoute): LessonRoute;
  remove(id: string): void;
  /** an id no route of the store, and none of `taken`, has */
  freeId(title: string, taken?: Iterable<string>): string;
}

/** The store over a key–value storage (the browser's, or a map in the tests). */
export function routeStore(storage: Pick<Storage, 'getItem' | 'setItem'> | null): RouteStore {
  let memory: LessonRoute[] = [], refused = false;
  const read = (): LessonRoute[] => {
    /* a storage that refused a write (full, or a private window) is behind: this visit's list is the one in memory */
    if (!storage || refused) return memory;
    try {
      const raw = JSON.parse(storage.getItem(STORE_KEY) ?? '[]') as unknown;
      return Array.isArray(raw) ? raw.map((r) => readRoute(r).route).filter((r): r is LessonRoute => !!r) : [];
    } catch { return memory; }
  };
  const write = (list: LessonRoute[]): void => {
    memory = list;
    try { storage?.setItem(STORE_KEY, JSON.stringify(list)); } catch { refused = true; /* full or refused: kept for this visit */ }
  };
  return {
    list: read,
    get: (id) => read().find((r) => r.id === id) ?? null,
    put: (route) => {
      const list = read(), i = list.findIndex((r) => r.id === route.id);
      if (i >= 0) list[i] = route; else list.unshift(route);
      write(list);
      return route;
    },
    remove: (id) => write(read().filter((r) => r.id !== id)),
    freeId: (title, taken = []) => {
      const used = new Set([...read().map((r) => r.id), ...taken]);
      /* «my-» marks a teacher's own route apart from ours; a title with no letters at all gives «my-route-1» */
      const own = slug(title, 'route').replace(/^my-/, '');
      const base = `my-${own}`.slice(0, 40).replace(/-$/, '');
      let id = base === 'my-route' ? 'my-route-1' : base, n = 1;
      while (used.has(id)) id = `${base}-${++n}`;
      return id;
    },
  };
}
