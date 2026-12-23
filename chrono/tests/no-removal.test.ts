/* Ничего не убираем, только наращиваем (слово автора проекта, 23 декабря 2026, первое правило AGENTS.md).
   Сторож: в каждой сцене 1:1 остаются все предметы, которые можно взять в руки (по id), и не меньше пасхалок, людей,
   мелочей и голосов «В это же время»; в картридже 1812 года — всё оружие полки (по id) и не меньше сцен, точек на глобусе,
   находок, голосов синхронии, событий хроники, людей и сражений, чем записано в tests/floor/floor.json.
   Рост тест не роняет. Чтобы поднять планку, допишите новые числа и id в floor.json; опускать её нельзя. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { collect, type Floor } from './floor/collect';

const floor = JSON.parse(readFileSync(join(__dirname, 'floor', 'floor.json'), 'utf8')) as Floor;

describe('ничего не убираем', async () => {
  const now = await collect();
  it('каждая сцена 1:1 на месте', () => {
    expect(Object.keys(floor.rooms).filter((id) => !now.rooms[id])).toEqual([]);
  });
  for (const [id, was] of Object.entries(floor.rooms)) {
    it(`сцена «${id}»: предметы и точки не убывают`, () => {
      const is = now.rooms[id];
      if (!is) return;
      expect(was.items.filter((x) => !is.items.includes(x)), 'пропали предметы').toEqual([]);
      for (const k of ['eggs', 'people', 'clutter', 'sametime'] as const) expect(is[k], k).toBeGreaterThanOrEqual(was[k]);
    });
  }
  it('1812: оружие полки на месте, сцен, точек, находок и голосов не меньше', () => {
    const was = floor.era1812, is = now.era1812;
    expect(was.equipment.filter((x) => !is.equipment.includes(x)), 'пропало оружие').toEqual([]);
    for (const k of ['spots', 'uniforms', 'beats', 'finds', 'synchrony', 'chronicle', 'people', 'battles'] as const) expect(is[k], k).toBeGreaterThanOrEqual(was[k]);
  });
});
