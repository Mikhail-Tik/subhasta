/* «Сетка» (src/setka): связь ведёт к существующему узлу и говорит, чем связаны; от узла не больше пяти дорог; клетки стоят как в ящике. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { faults, groupOf, isGroup, lights, members, MOST, NET, type Net, node, roads } from '../src/setka/net';
import { CELLS, cellBy, kin, nearest, outer, ROWS } from '../src/setka/table';
import { TRENDS } from '../src/setka/trend';
import { KNOTS } from '../src/setka/knots';
import { lowBy, TIER } from '../src/setka/yarus';
import { litiy } from '../src/znat/litiy';
import { natriy } from '../src/znat/natriy';
import { byId } from '../src/klass/lessons';
import { setkaAt } from '../src/open/places';
import seats from '../src/setka/case.json';

describe('сетка связей', () => {
  it('каждая связь ведёт к узлу, у каждой есть причина и источник', () => { expect(faults(NET)).toEqual([]); });
  it('проверка видит связь в никуда, связь без причины и без источника', () => {
    const bad: Net = { ...NET, links: [{ from: 'natriy', to: 'nigde', kind: 'семья', why: 'x', src: 'rsc' }, { from: 'natriy', to: 'hlor', kind: 'семья', why: ' ', src: '' }] };
    expect(faults(bad)).toHaveLength(3);
  });
  it('от любого узла видно от одной до пяти дорог, сам на себя никто не ссылается', () => {
    for (const n of NET.nodes) { const r = roads(n); expect(r.length, n.id).toBeLessThanOrEqual(MOST); if (!isGroup(n) && NET.links.some((l) => l.from === n.id || l.to === n.id)) expect(r.length, n.id).toBeGreaterThan(0); for (const x of r) { expect(x.to.id).not.toBe(n.id); expect(x.why.length, `${n.id} → ${x.to.id}: ${x.why}`).toBeGreaterThan(3); expect(x.why.length, x.why).toBeLessThanOrEqual(80); } }
  });
  it('от натрия первой идёт семья, второй готовый урок; сосед снизу не назван сверху', () => {
    const r = roads(node('natriy')!); expect(r[0]!.to.id).toBe('gr1'); expect(r[1]!.to.id).toBe('gallij');
    const k = roads(node('kalij')!, 99).find((x) => x.to.id === 'natriy')!; expect(k.why).toBe('сосед сверху');
  });
  it('готовая сцена узла есть среди уроков', () => { for (const n of NET.nodes) if (n.scene && !n.budet) expect(byId(n.scene), n.id).toBeTruthy(); });
  it('тексты короткие и без длинных тире', () => { for (const n of NET.nodes) { expect(n.one.length, n.id).toBeLessThanOrEqual(120); expect(/[—–]/.test(n.one + n.name), n.id).toBe(false); } for (const l of NET.links) expect(/[—–]/.test(l.why), l.why).toBe(false); });
});
describe('таблица', () => {
  it('клетки стоят так же, как в нарисованном ящике', () => {
    const py = readFileSync('tools/setka/case.py', 'utf8'), drawn = [...py.slice(py.indexOf('ROWS = ['), py.indexOf(']\nORDER')).matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(drawn).toEqual([...ROWS]); for (const s of [seats.l, seats.p]) expect(s.dx * s.aspect).toBeCloseTo(s.dy, 3);
  });
  it('номера идут подряд и сходятся с узлами', () => {
    const line = CELLS.map((c) => c.number); expect([...line].sort((a, b) => a - b)).toEqual(line); expect(cellBy('Hf')!.number).toBe(72); expect(cellBy('Og')!.number).toBe(118); expect(new Set(CELLS.map((c) => c.sign)).size).toBe(90);
    for (const n of NET.nodes) if (n.cell) { const c = cellBy(n.cell.sign); expect(c?.number, n.id).toBe(n.cell.number); expect(c?.name, n.id).toBe(n.name); }
  });
  it('семья в ящике и семья в сетке одна и та же', () => {
    expect(lights('Na')).toEqual(['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr']); expect(lights('Cu')).toEqual(['Cu', 'Ag', 'Au', 'Rg']); expect(lights('H')).toEqual(['H']); expect(lights('Ga')).toEqual(['B', 'Al', 'Ga', 'In', 'Tl', 'Nh']);
    for (const n of NET.nodes) { const g = groupOf(n), c = n.cell && cellBy(n.cell.sign); if (g && c?.main) { expect(g.id).toBe(`gr${c.group}`); const all = kin(c).map((x) => x.sign); for (const m of members(g)) expect(all).toContain(m.cell!.sign); } }
    expect(outer(cellBy('He')!)).toBe(2); expect(outer(cellBy('Cl')!)).toBe(7); expect(outer(cellBy('Na')!)).toBe(natriy.cell!.shells.at(-1)); expect(cellBy('Na')!.period).toBe(natriy.cell!.shells.length);
  });
  it('в нижнем ярусе недостающие двадцать восемь: вместе с таблицей 118, без повторов', () => {
    const low = TIER.flatMap((t) => t.cells); expect(TIER.map((t) => [t.cells[0]!.number - 1, t.cells.length])).toEqual(TIER.map((t) => [cellBy(t.after)!.number, 14]));
    expect([...CELLS, ...low].map((c) => c.number).sort((a, b) => a - b)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1)); expect(new Set([...CELLS, ...low].map((c) => c.sign)).size).toBe(118);
    for (const c of low) { expect(c.one.length, c.name).toBeLessThanOrEqual(64); expect(/[—–]/.test(c.one)).toBe(false); if (c.to) expect(node(c.to), c.to).toBeTruthy(); }
    expect(lowBy('Md')!.number).toBe(101); for (const s of [seats.l, seats.p]) expect(s.low).toBeGreaterThan(s.case[3]!);
  });
  it('палец находит ближайшую клетку', () => { expect(nearest(.5, 2.5)!.sign).toBe('Na'); expect(nearest(2.4, 4.7)!.sign).toBe('Ga'); expect(nearest(3.5, .4)).toBeUndefined(); });
  it('числа семьи те же, что в карточке натрия, и у каждой семьи есть источник', () => {
    const table = natriy.more.find((c) => c.table)!.table!; for (const [sign, t, , say] of table.rows) { const n = NET.nodes.find((x) => x.cell?.sign === sign)!, r = TRENDS.gr1!.rows[n.id]!; expect([r.t, r.say], sign).toEqual([t, say]); }
    for (const [g, t] of Object.entries(TRENDS)) { expect(Object.keys(t.rows).sort()).toEqual(members(node(g)!).map((n) => n.id).sort()); for (const s of t.src.split(' ')) expect(NET.sources[s], s).toBeTruthy(); for (const r of Object.values(t.rows)) { expect(r.say.length, r.say).toBeLessThanOrEqual(36); if (r.t) expect(r.t, g).toMatch(/^−?\d+(,\d)?$/); } }
    const all = [1, 2, 3, 4, 5, 6, 7, 8].map((g) => `gr${g}`); expect(Object.keys(TRENDS).sort()).toEqual(all);
    const boil = members(node('gr8')!).map((n) => +TRENDS.gr8!.rows[n.id]!.t!.replace('−', '-').replace(',', '.')); expect([...boil].sort((a, b) => a - b)).toEqual(boil);
  });
});
it('соседи из карточек натрия и лития ведут к узлам с тем же именем', () => { for (const t of [natriy, litiy]) { expect(node(KNOTS[t.id]!)!.name).toBe(t.name); for (const n of t.near) expect(node(KNOTS[n.id]!)!.name, n.id).toBe(n.name); } });
it('адрес сетки свой, похожие не подходят', () => { expect(setkaAt('#setka')).toBe(true); expect(setkaAt('#setka/natriy')).toBe(true); expect(setkaAt('#setkas')).toBe(false); });
