import { describe, expect, test } from 'vitest';
import { browser, flat, load, pace, verdict, type Seen } from '../src/proverka/judge';
import { half, PROGRAMS, SHADERS } from '../src/proverka/probes';

const even = (ms: number, n = 200): number[] => Array.from({ length: n }, () => ms);
const place = (o: Partial<Seen> = {}): Seen => ({ name: 'Лаборатория', bad: null, gaps: even(16.7), card: 6, size: [1800, 1100], ...o });
const ok = [{ name: 'а', bad: null }];

describe('the check on the author\'s own machine', () => {
  test('all well is said only when a scene was seen to run', () => {
    expect(verdict(ok, ok, [place()]).title).toBe('Всё хорошо');
    expect(verdict(ok, ok, [place({ bad: 'на сайте пока нет', absent: true, gaps: [] })]).good).toBe(false);
    expect(verdict(ok, ok, []).good).toBe(false);
  });
  test('a sealed file, a failed trick and a scene that broke are breakages; a scene not yet on the site is not', () => {
    expect(verdict([{ name: 'свет', bad: 'пришёл зашифрованным' }], ok, [place()]).title).toBe('Есть поломка');
    expect(verdict(ok, [{ name: 'формы', bad: 'x' }], [place()]).title).toBe('Есть поломка');
    expect(verdict(ok, ok, [place(), place({ bad: 'не рисует' })]).why[0]).toContain('не рисует');
    expect(verdict(ok, ok, [place(), place({ bad: 'нет', absent: true, gaps: [] })]).good).toBe(true);
  });
  test('slow, uneven and hot are told apart', () => {
    expect(pace(even(16.7))).toBe('плавно'); expect(pace(even(33.3))).toBe('медленно'); expect(pace(even(33.3), 33.3)).toBe('плавно');
    expect(pace([...even(16.7, 180), ...even(50, 20)])).toBe('с рывками');
    expect(load(place({ card: 14 }))).toBe(84);
    expect(verdict(ok, ok, [place({ card: 14 })]).title).toBe('Картинка цела, но идёт тяжело');
  });
  test('a flat or black picture is no picture', () => {
    const p = (f: (i: number) => number[]): number[] => Array.from({ length: 400 }, (_, i) => f(i)).flat();
    expect(flat(p(() => [0, 0, 0, 255]))).toBe('чёрный экран'); expect(flat(p(() => [120, 100, 90, 255]))).toContain('ровный цвет');
    expect(flat(p((i) => [i % 256, (i * 7) % 256, 40, 255]))).toBeNull();
  });
  test('the browser is named', () => {
    expect(browser('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15')).toBe('Safari 26.1');
    expect(browser('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36')).toBe('Chrome 143');
  });
  test('the probes: every program has its shaders, and the half-floats are right', () => {
    for (const pair of Object.values(PROGRAMS)) for (const k of pair) expect(SHADERS[k]).toContain('void main()');
    expect([0, 1, 2, .5, 1.5].map(half)).toEqual([0, 0x3c00, 0x4000, 0x3800, 0x3e00]);
  });
});
