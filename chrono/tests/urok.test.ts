/* Приёмка урока (tools/urok.mjs): суждения, без браузера. */
import { describe, expect, it } from 'vitest';
// @ts-expect-error инструмент на чистом JS
import * as judging from '../tools/urok/judge.mjs';
// @ts-expect-error инструмент на чистом JS
import { judge, sheet, sort } from '../tools/urok/sheet.mjs';

interface Jump { i: number; n: number; times: number; area: number }
const { jumps, group, ending, hollow, flow, strangers, differences } = judging as {
  jumps(d: number[], a?: number[] | null): Jump[]; group(l: Jump[]): Jump[]; ending(r: unknown[], o: { id: string; seconds?: number }): string[];
  hollow(rgb: Uint8Array, clears?: number[][]): string | null; flow(a: unknown, b: unknown): number; strangers(f: string[], n: string[]): string[]; differences(r: Uint8Array, s: number): { diff: number[]; area: number[] };
};
const even = (n: number, v = 5): number[] => Array.from({ length: n }, (_, i) => v + .4 * Math.sin(i));

describe('приёмка урока', () => {
  it('скачок виден на ровном ходу, быстрый поворот и покой скачками не считаются', () => {
    const ride = even(60); ride[30] = 26;
    expect(jumps(ride).map((j) => j.i)).toEqual([30]);
    const turn = even(60); for (let k = -6; k <= 6; k++) turn[30 + k]! += 20 * Math.cos(k * Math.PI / 14);
    expect(jumps(turn)).toEqual([]);
    expect(jumps(even(60, 0).map((x) => Math.abs(x)))).toEqual([]);
  });
  it('два скачка подряд не прячут друг друга', () => {
    const d = even(60); d[30] = 40; d[31] = 34;
    const got = group(jumps(d));
    expect(got).toHaveLength(1); expect(got[0]!.i).toBe(30);
  });
  it('разница кадров и доля сменившейся площади', () => {
    const { diff, area } = differences(Uint8Array.from([0, 0, 0, 0, 0, 0, 40, 40]), 4);
    expect(diff).toEqual([0, 20]); expect(area).toEqual([0, .5]);
  });
  it('объявленная склейка и мелкая смена не красные', () => {
    const j = (t: number, area: number): object => ({ t, area, times: 9, diff: 20 });
    const s = sort([j(10, .7), j(20, .7), j(30, .1)], [{ t: 20.1, what: 'почта' }]);
    expect([s.red.length, s.allowed.length, s.small.length]).toEqual([1, 1, 1]);
  });
  it('запись конца занятия: образец проходит, всё лишнее нет', () => {
    const good = { v: 1, id: 'gonets', done: true, sec: 214, data: { put_min: 4320, poil: true, zagnal: false } }, on = { id: 'gonets', seconds: 215 };
    expect(ending([good], on)).toEqual([]);
    expect(ending([], on)).toEqual(['запись urok-konec не пришла']);
    expect(ending([good, good], on)).toHaveLength(1);
    expect(ending([{ ...good, name: 'Вася' }], on)[0]).toContain('name');
    expect(ending([{ ...good, data: { otvet: 'текст' } }], on)[0]).toContain('data.otvet');
    expect(ending([{ ...good, sec: 4320 }], on)[0]).toContain('4320');
    expect(ending([{ ...good, id: 'courier' }], on)[0]).toContain('courier');
    expect(ending([null], on)[0]).toContain('нет записи');
  });
  it('пустота: чёрный кадр и цвет очистки, обычный кадр проходит', () => {
    const frame = (f: (i: number) => number[]): Uint8Array => Uint8Array.from(Array.from({ length: 100 }, (_, i) => f(i)).flat());
    expect(hollow(frame(() => [0, 0, 0]))).toContain('чёрное 100');
    expect(hollow(frame((i) => (i < 60 ? [135, 151, 184] : [i, 90, 20])), [[135, 151, 184]])).toContain('60 %');
    expect(hollow(frame((i) => [i + 20, 90, 60]), [[135, 151, 184]])).toBeNull();
  });
  it('взгляд: стоит на месте, шагнул, повернулся', () => {
    const proj = [1, 0, 0, 0, 0, 1.78, 0, 0, 0, 0, -1, -1, 0, 0, -.2, 0], at = (x: number, a = 0): object => ({ proj, view: [Math.cos(a), 0, Math.sin(a), 0, 0, 1, 0, 0, -Math.sin(a), 0, Math.cos(a), 0, -x, 0, 0, 1] });
    expect(flow(at(0), at(0))).toBeCloseTo(0, 6);
    expect(flow(at(0), at(.05))).toBeGreaterThan(0); expect(flow(at(0), at(0, .3))).toBeGreaterThan(flow(at(0), at(.05)));
    expect(flow(null, at(0))).toBe(0);
  });
  it('чужие куски узнаются по имени без хеша', () => {
    expect(strangers(['/chrono/assets/lomonosov-Ab_12-xY.js', '/chrono/assets/gallium-12345678.js', '/chrono/x.webp'], ['lomonosov', 'courier'])).toEqual(['lomonosov']);
  });
  it('страница называет причину и то, чего не видит', () => {
    const parts = judge({ id: 'x', film: { frames: 90, seconds: 3, fps: 30, cuts: [], empty: [], found: [{ t: 95.2, area: .7, times: 4, diff: 30 }] } });
    const html = sheet({ id: 'x', title: 'Проба', parts, notes: [], when: '' }) as string;
    expect(html).toContain('не годится'); expect(html).toContain('1:35.2'); expect(html).toContain('Чего команда не видит');
  });
});
