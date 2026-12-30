/* Первый экран и единственный список открытых мест (src/open/places.ts): посетитель видит только то, что в списке; старые ссылки ведут
   на первый экран; `?all` открывает прежнюю страницу целиком; ничего спрятанного посетитель не загружает. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { placeAt, PLACES, serviceAt, underCheck, wantsAll, type Place } from '../src/open/places';

const read = (p: string): string => readFileSync(join(__dirname, '..', p), 'utf8');
const calls = { main: 0, courier: 0 };
vi.mock('../src/main', () => { calls.main++; return {}; });
vi.mock('../src/field3d/courier', () => ({ startCourier: async () => { calls.courier++; } }));

/* страница ровно настолько, насколько её трогает вход */
class El {
  className = ''; innerHTML = ''; textContent = ''; href = ''; dataset: Record<string, string> = {}; kids: El[] = []; isConnected = true;
  parts = new Map<string, El>();
  append(...x: El[]): void { this.kids.push(...x); }
  remove(): void { this.isConnected = false; }
  querySelector(q: string): El { if (!this.parts.has(q)) this.parts.set(q, new El()); return this.parts.get(q)!; }
}
async function visit(search: string, hash: string, frame: Record<string, unknown> = {}) {
  const host = new El(), body = new El(), on: Record<string, () => void> = {};
  const location = { search, hash, pathname: '/chrono/', reload: vi.fn() };
  const history = { replaceState: vi.fn((_s: unknown, _t: string, to: string) => { location.hash = to.includes('#') ? to.slice(to.indexOf('#')) : ''; }) };
  vi.stubGlobal('document', { title: '', body, getElementById: () => host, createElement: () => new El() });
  vi.stubGlobal('location', location); vi.stubGlobal('history', history);
  vi.stubGlobal('window', { frameElement: null, ...frame, setTimeout: () => 0, addEventListener: (k: string, f: () => void) => { on[k] = f; } });
  vi.resetModules();
  await import('../src/open/index');
  await vi.dynamicImportSettled();
  const go = async (to: string): Promise<void> => { location.hash = to; on.hashchange!(); await vi.dynamicImportSettled(); };
  return { host, body, location, go };
}

describe('первый экран', () => {
  beforeEach(() => { calls.main = calls.courier = 0; });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('показывает места из списка и ничего больше', async () => {
    const { host } = await visit('', '');
    const html = host.kids[0]!.innerHTML;
    expect([...html.matchAll(/data-place="([^"]+)"/g)].map((m) => m[1])).toEqual(PLACES.map((p) => p.id));
    expect([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])).toEqual(PLACES.filter((p) => p.open).map((p) => p.hash));
    expect(calls).toEqual({ main: 0, courier: 0 });
  });

  for (const old of ['#ground-borodino', '#film-borodino', '#plan-borodino-1230', '#lomonosov', '#stol-himika', '#physics', '#geography', '#gagarin', '#spusk', '#day-moscow', '#lesson-1', '#chemistry'])
    it(`старая ссылка ${old} ведёт на первый экран с чистым адресом`, async () => {
      const { host, location } = await visit('', old);
      expect(host.kids[0]!.className).toBe('op');
      expect(location.hash).toBe('');
      expect(calls).toEqual({ main: 0, courier: 0 });
    });

  it('?all открывает прежнюю страницу целиком, адрес не трогает', async () => {
    const { host, location } = await visit('?all', '#ground-borodino');
    expect(calls).toEqual({ main: 1, courier: 0 });
    expect(host.kids).toEqual([]);
    expect(location.hash).toBe('#ground-borodino');
  });

  it('рамка внутри #proverka открывает прежнюю страницу и для спрятанного места, другая рамка нет', async () => {
    const inside = (hash: string) => ({ frameElement: {}, parent: { location: { hash } } });
    const checked = await visit('?mesto=lomonosov', '#lomonosov', inside('#proverka'));
    expect(checked.host.kids).toEqual([]);   // первого экрана нет: рамкой владеет main.ts (его заглушка считается один раз на файл)
    expect(checked.location.hash).toBe('#lomonosov');
    const other = await visit('', '#lomonosov', inside('#ground-moscow'));
    expect(other.host.kids[0]!.className).toBe('op');
  });

  it('гонец открывается по нажатию и по прямому адресу, с дорогой назад; «Назад» браузера возвращает первый экран', async () => {
    const straight = await visit('', '#courier');
    expect(calls).toEqual({ main: 0, courier: 1 });
    expect(straight.body.kids.map((k) => [k.className, k.href])).toEqual([['op-home', '/chrono/']]);
    const pressed = await visit('', '');
    await pressed.go('#courier');
    expect(calls).toEqual({ main: 0, courier: 2 });
    expect(pressed.location.reload).not.toHaveBeenCalled();
    await pressed.go('');
    expect(pressed.location.reload).toHaveBeenCalledOnce();
  });
});

describe('список открытых мест', () => {
  it('вернуть место = одна строка: оно сразу находится по адресу', () => {
    const physics: Place = { ...PLACES[0]!, id: 'fizika', hash: 'physics' };
    expect(placeAt('#physics')).toBeUndefined();
    expect(placeAt('#physics', [...PLACES, physics])).toBe(physics);
  });
  it('место, которого ещё нет в сборке, видно, но не открывается', () => {
    const { open: _open, ...shut } = PLACES[0]!;
    expect(placeAt('#courier', [shut])).toBeUndefined();
  });
  it('служебная страница открывается по адресу и не стоит на экране', () => {
    const open = async () => async () => undefined;
    expect(serviceAt('#proverka', { '#proverka': open })).toBe(open);
    expect(serviceAt('#proverka', { '#proverka': undefined })).toBeUndefined();
    expect(serviceAt('#ground-borodino')).toBeUndefined();
    expect(PLACES.some((p) => p.hash === 'proverka')).toBe(false);
  });
  it('чужая рамка, адреса которой не видно, проверкой не считается', () => {
    const shut = { frameElement: null, get parent(): never { throw new Error('cross-origin'); } } as unknown as Window;
    expect(underCheck(shut)).toBe(false);
  });
  it('?all узнаётся среди других параметров', () => {
    expect(['?all', '?all=1', '?lang=ru&all'].every(wantsAll)).toBe(true);
    expect(['', '?small', '?ball=1'].some(wantsAll)).toBe(false);
  });
  it('вход не тянет за собой ни прежнюю страницу, ни движок, и сам кадров не рисует', () => {
    const entry = read('src/open/index.ts'), list = read('src/open/places.ts'), css = read('src/open/first.css');
    const taken = [...(entry + list).matchAll(/^import (?:[^'"\n]* from )?['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    expect(taken.sort()).toEqual(['../brand', '../ui/styles/film.css', '../ui/styles/fonts.css', './first.css', './gallij.webp', './gonets.webp', './places']);
    expect(entry).not.toMatch(/requestAnimationFrame|setInterval/);
    expect(css).not.toMatch(/@keyframes|animation:|infinite/);
    expect(read('index.html')).toContain('/src/open/index.ts');
  });
  it('упакованная страница спрашивает эпоху, реки и глобус только для ?all', () => {
    const pack = read('tools/pack.mjs');
    expect(pack).toContain("const ALL = `new URLSearchParams(location.search).has('all')`");
    expect(pack).not.toMatch(/<link rel="preload"/);
  });
});
