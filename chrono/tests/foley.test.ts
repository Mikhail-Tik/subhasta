/* The shared kit of recorded sounds (field3d/shared/foley.ts, docs/audio/foley/): every sound is a recording with its rights written
   down, every strike has several takes, and the ear of the viewer decides how it comes. */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { answer, dies, heard, onset } from '../src/field3d/shared/foley';
import { forgeSound, LAB_HALL, thing } from '../src/field3d/shared/forgesound';
import type { sound } from '../src/lomonosov/sound';
import { duelEar, recorded, turns, type Voice } from '../src/field3d/shared/duelsound';

const ROOT = join(__dirname, '..', '..'), DIR = join(ROOT, 'docs', 'audio', 'foley');
const kit = JSON.parse(readFileSync(join(DIR, 'foley.json'), 'utf8')) as { strikes: Record<string, { what: string; at: [number, number][] }>; beds: Record<string, { what: string; at: [number, number] }> };
const duel = JSON.parse(readFileSync(join(DIR, 'duel', 'foley.json'), 'utf8')) as typeof kit;
const river = JSON.parse(readFileSync(join(DIR, 'river', 'foley.json'), 'utf8')) as typeof kit, station = JSON.parse(readFileSync(join(DIR, 'station', 'foley.json'), 'utf8')) as typeof kit;
const cabin = JSON.parse(readFileSync(join(DIR, 'cabin', 'foley.json'), 'utf8')) as typeof kit, table = JSON.parse(readFileSync(join(DIR, 'table', 'foley.json'), 'utf8')) as typeof kit;
const field = JSON.parse(readFileSync(join(DIR, 'field', 'foley.json'), 'utf8')) as typeof kit;
const both = [kit, duel, river, station, cabin, table, field], later = [river, station, cabin, table, field];
const rights = JSON.parse(readFileSync(join(ROOT, 'data', 'research', 'rights', 'sounds.json'), 'utf8')) as { sounds: { item: string; by: string; rights: string; used: string[] }[] };

describe('набор живых звуков', () => {
  it('у каждого звука есть запись, её страница и свободные права', () => {
    const from = new Set(rights.sounds.flatMap((s) => s.used));
    for (const k of both.flatMap((p) => [...Object.keys(p.strikes), ...Object.keys(p.beds)])) expect(from.has(k), k).toBe(true);
    for (const s of rights.sounds) { expect(s.rights).toMatch(/publicdomain\/(mark|zero)\/1\.0/); expect(s.item).toMatch(/^https:\/\/archive\.org\/details\//); expect(s.by).toBeTruthy(); }
    expect(existsSync(join(DIR, 'LICENSE.txt'))).toBe(true);
  });
  it('каждый удар снят не один раз, звуки не налезают друг на друга', () => {
    let end = 0;
    for (const [k, v] of Object.entries(kit.strikes)) { expect(v.at.length, k).toBeGreaterThanOrEqual(3); for (const [a, d] of v.at) { expect(a).toBeGreaterThan(end + .05); end = a + d; } }
  });
  it('у каждого звука сказано, тот ли это предмет, и ни один не сложен из двух записей', () => {
    for (const [k, v] of both.flatMap((p) => [...Object.entries(p.strikes), ...Object.entries(p.beds)])) { expect(['thing', 'like'], k).toContain((v as { true?: string }).true); expect((v as { recorded?: string }).recorded, k).toBeTruthy(); }
  });
  it('каждый набор легче 2,2 мегабайта', () => { for (const p of ['', 'duel', 'river', 'station', 'cabin', 'table', 'field']) expect(readFileSync(join(DIR, p, 'strikes.mp3')).length + readFileSync(join(DIR, p, 'beds.mp3')).length, p).toBeLessThan(2.2e6); });
});

describe('наборы для Крещения, Торжка, «Востока», стола Ломоносова и Бородина', () => {
  // the names a scene may call are written as types: a name without a recording would be silence nobody notices
  const src = readFileSync(join(__dirname, '..', 'src', 'field3d', 'shared', 'foley.ts'), 'utf8');
  const named = (t: string): string[] => [...src.match(new RegExp(`export type ${t} = ([^;]+);`))![1]!.matchAll(/'([^']+)'/g)].map((m) => m[1]!);
  it('каждое имя, которое может позвать сцена, есть в наборе, и наоборот', () => {
    for (const [p, t] of [[river, 'River'], [station, 'Station'], [cabin, 'Cabin'], [table, 'Table'], [field, 'Field']] as const) expect(Object.keys(p.strikes).sort(), t).toEqual(named(t).sort());
    for (const b of later.flatMap((p) => Object.keys(p.beds))) expect(named('Bed'), b).toContain(b);
  });
  it('звуки в файле не налезают друг на друга', () => {
    for (const p of later) { let end = 0; for (const [k, v] of Object.entries(p.strikes)) for (const [a, d] of v.at) { expect(a, k).toBeGreaterThan(end + .05); end = a + d; } }
  });
  it('у каждой замены сказано, что нужно вместо неё', () => {
    for (const p of later) for (const [k, v] of [...Object.entries(p.strikes), ...Object.entries(p.beds)]) if ((v as { true?: string }).true === 'like') expect((v as { recorded?: string }).recorded, k).toMatch(/нуж(ен|на|но|ны)/);
  });
});

describe('кабина «Востока»', () => {
  it('ни один звук кабины не выдан за подлинный: записи 1961 года с правами нет', () => {
    for (const [k, v] of [...Object.entries(cabin.strikes), ...Object.entries(cabin.beds)]) if (!k.startsWith('breath')) expect((v as { true?: string }).true, k).toBe('like');
  });
  it('часы идут ровно и через стык: длина петли равна целому числу ходов', () => {
    for (const k of ['watch', 'watch-2']) { const n = cabin.beds[k]!.at[1] / .3944; expect(Math.abs(n - Math.round(n)), k).toBeLessThan(.02); }
  });
});

describe('как звук приходит к уху', () => {
  const ear = { x: 0, y: 1.6, z: 0 };
  it('ближе громче, за спиной глуше, сбоку слышно сбоку', () => {
    const near = heard({ x: 0, y: 1.6, z: -1 }, ear, 0), far = heard({ x: 0, y: 1.6, z: -6 }, ear, 0), back = heard({ x: 0, y: 1.6, z: 1 }, ear, 0), right = heard({ x: 2, y: 1.6, z: 0 }, ear, 0);
    expect(near.loud).toBeGreaterThan(far.loud * 4); expect(back.cut).toBeLessThan(near.cut / 4); expect(back.loud).toBeLessThan(near.loud); expect(right.pan).toBeGreaterThan(.6); expect(near.pan).toBeCloseTo(0);
    expect(heard({ x: 1, y: 1.6, z: 0 }, ear, -Math.PI / 2).pan).toBeCloseTo(0);           // turned to face it
  });
  it('каменный зал отвечает дольше завешанной комнаты, и хвост гаснет', () => {
    expect(dies(LAB_HALL)).toBeGreaterThan(.9); expect(dies(LAB_HALL)).toBeLessThan(1.8); expect(dies({ ...LAB_HALL, soaks: .35 })).toBeLessThan(dies(LAB_HALL) / 2);
    const [L] = answer(LAB_HALL, 8000), part = (a: number, b: number): number => L.slice(a * 8000, b * 8000).reduce((s, v) => s + v * v, 0);
    expect(L.every(Number.isFinite)).toBe(true); expect(L.slice(0, 8).every((v) => Math.abs(v) < .001)).toBe(true); expect(part(0, .2)).toBeGreaterThan(part(.6, .8) * 20);
  });
  it('начало удара находится по самой записи, а не по часам файла', () => {
    const d = new Float32Array(4800); for (let i = 1500; i < 2500; i++) d[i] = Math.sin(i);
    expect(onset(d, 48000, .02, .05)).toBeCloseTo(1500 / 48000 - .001, 3);
  });
});

describe('звук горна', () => {
  it('подходит на место прежнего одной строкой', () => {
    const as: () => ReturnType<typeof sound> = forgeSound, s = as();
    expect(() => { s.step(1, .5); s.clink(.5, 1700); s.thud(.5); s.draught(.4); s.trickle(.016); s.pour(.016); s.breathe(.5); s.hush(true); s.hush(false); s.stop(); }).not.toThrow();   // before the first touch: silence, no error
  });
  it('каждый звон сцены находит свою вещь', () => {
    for (const [l, f, k] of [[.5, 1700, 'tongs-up'], [.5, 900, 'tongs-down'], [.25, 1200, 'grip'], [.12, 900, 'glass'], [.16, 3400, 'glass'], [.2, 600, 'pot-stone']] as const) { expect(thing(l, f).kind).toBe(k); expect(kit.strikes[k]).toBeTruthy(); }
  });
});

describe('звук дуэли', () => {
  const h = (voice: Voice, loud = .5, rate = 1) => recorded({ t: 0, voice, loud, pan: 0, rate });
  it('шаг, шинель и дыхание находят свою запись, а чего не записано, то молчит', () => {
    for (const v of ['stamp', 'tread', 'cloth', 'fall', 'in', 'out'] as const) expect(duel.strikes[h(v)!.kind], v).toBeTruthy();
    expect(h('stamp')!.kind).toBe('snow'); expect(h('stamp')!.rate).toBeLessThan(h('tread')!.rate);
    expect(h('button')).toBeNull(); expect(h('pull')).toBeNull();
  });
  it('ни один дубль не звучит дважды подряд, и все звучат по кругу', () => {
    const t = turns(), got = Array.from({ length: 60 }, () => t('snow', 12));
    for (let i = 1; i < got.length; i++) expect(got[i]).not.toBe(got[i - 1]);
    for (let i = 0; i < 60; i += 12) expect(new Set(got.slice(i, i + 12)).size).toBe(12);
  });
  it('до первого касания молчит без ошибок', () => {
    const off = new AbortController(), e = duelEar(off.signal, true); expect(() => { e.hear({ t: 0, voice: 'tread', loud: 1, pan: 0, rate: 1 }); e.follow(0, 1, 0, 0); e.stop(); off.abort(); }).not.toThrow();
  });
});
