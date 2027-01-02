/* «Запаянный сосуд»: весы читают массу, карточка читает те же числа, путь проходится и рукой, и без неё. */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AIR, Balance, METALS, ours, STEP, Vessel } from '../src/sosud/mass';
import { massa } from '../src/sosud/massa';
import { ORDER, Score, type Phase } from '../src/sosud/score';
import { cited } from '../src/znat/thing';

describe('масса', () => {
  it('в закрытом сосуде не меняется ни от какого металла и объёма', () => {
    for (const m of Object.values(METALS)) for (const [g, l] of [[.2, .268], [5, .1], [.01, 1]] as const) { const v = new Vessel(m, g, l); v.seal(); const was = v.total; for (let i = 0; i < 50; i++) v.burn(g / 50); expect(v.total).toBeCloseTo(was, 10); expect(v.oxide).toBeGreaterThan(0); expect(Math.min(v.metal, v.o2)).toBeGreaterThanOrEqual(-1e-12); }
  });
  it('наш сосуд: 0,20 г меди + 0,05 г кислорода = 0,25 г оксида, кислород остаётся', () => {
    const v = ours(), air = v.o2 * AIR.O2; expect(air).toBeCloseTo(.0747, 3); v.seal(); v.burn(1); expect(v.metal).toBeCloseTo(0, 10); expect(v.oxide).toBeCloseTo(.25, 10); expect(air - v.o2 * AIR.O2).toBeCloseTo(.05, 10); expect(1 - v.pressure).toBeCloseTo(.14, 2);
  });
  it('после вскрытия входит ровно недостающее: 0,045 г', () => { const v = ours(), was = v.total; v.seal(); v.burn(1); v.crack(); v.flow(1); expect(v.total - was).toBeCloseTo(.0453, 3); expect(v.pressure).toBeCloseTo(1, 10); expect(v.entered).toBeCloseTo(v.total - was, 6); });
  it('открытый сосуд тяжелеет сразу', () => { const v = ours(), was = v.total; v.burn(1); expect(v.total).toBeGreaterThan(was + .04); });
  it('медь кончается или кончается кислород, другого не бывает', () => { const v = new Vessel(METALS.copper, 5, .268); v.seal(); v.burn(5); expect(v.o2).toBeCloseTo(0, 10); expect(v.metal).toBeGreaterThan(4); });
});
describe('коромысло', () => {
  const settle = (load: number): Balance => { const b = new Balance(30); for (let i = 0; i < 120 * 30; i++) b.step(1 / 120, load); return b; };
  it('одно деление на 0,01 г, ровно при равных', () => { expect(settle(30).angle).toBeCloseTo(0, 5); expect(settle(30 + STEP.g).angle * 180 / Math.PI).toBeCloseTo(STEP.deg, 3); expect(settle(29.9).angle).toBeLessThan(-.1); });
});
describe('ход опыта', () => {
  const live = (s: Score, secs: number, each?: () => void): void => { for (let i = 0; i < secs * 120; i++) { s.step(1 / 120); each?.(); } };
  it('сам проходит все шаги по порядку и кончается', () => { const s = new Score(), met: Phase[] = [s.phase]; live(s, 100, () => { if (met.at(-1) !== s.phase) met.push(s.phase); }); expect(met).toEqual(ORDER); });
  it('стрелка до огня и после на одном месте, после трещины уходит на 4,5 деления', () => {
    const s = new Score(), at: Partial<Record<Phase, number>> = {}; live(s, 100, () => { at[s.phase] = s.balance.angle * 180 / Math.PI / STEP.deg; }); expect(Math.abs(at.even!)).toBeLessThan(.25); expect(Math.abs(at.same!)).toBeLessThan(.25); expect(at.end!).toBeGreaterThan(4.3); expect(at.end!).toBeLessThan(4.8);
  });
  it('рука останавливается, и стекло ждёт', () => { const s = new Score(); live(s, 5); s.grab(); s.move(.4); live(s, 3); expect(s.phase).toBe('seal'); expect(s.seen.pull).toBeCloseTo(.4, 2); });
  it('метку ставит ученик, ответ её не двигает', () => { const s = new Score(); s.go('guess'); s.grab(); s.move(3); s.release(); expect(s.phase).toBe('back'); live(s, 60); expect(s.mark).toBe(3); });
  it('сосуд на крючке не мечется', () => { const s = new Score(); live(s, 90, () => expect(Math.abs(s.swing)).toBeLessThan(.36)); });
});
describe('карточка', () => {
  it('у каждой строки источник, лишних нет, первый слой короткий', () => {
    expect([...new Set(cited(massa))].sort()).toEqual(Object.keys(massa.sources).sort()); for (const s of Object.values(massa.sources)) expect(s.url).toMatch(/^https:\/\/[\w.-]+\/[^?#]*$/);
    expect(massa.kind.length).toBeLessThanOrEqual(40); for (const f of massa.must.figures) expect(f.means.length, f.means).toBeLessThanOrEqual(38); for (const l of massa.must.lines) expect(l.is.length, l.is).toBeLessThanOrEqual(28); expect(massa.must.formula!.means.length).toBeLessThanOrEqual(50); for (const c of massa.more) expect(c.text.length, c.title).toBeLessThanOrEqual(300); expect(JSON.stringify(massa)).not.toMatch(/[—]|<\w/);
  });
  it('числа карточки те же, что на весах', () => { const v = ours(); v.seal(); const o = v.o2; v.burn(1); const f = (n: number): string => n.toFixed(2).replace('.', ','); expect(massa.must.figures.map((x) => x.value).slice(0, 3)).toEqual([f(.2), f((o - v.o2) * 32), f(v.oxide)]); for (const [i, k] of (['copper', 'tin', 'lead', 'magnesium'] as const).entries()) { const m = METALS[k]; expect(massa.more.at(-1)!.table!.rows[i]![1]).toBe(`${f(32 / (m.A * m.perO2))} г`); } });
});
describe('что берёт страница', () => {
  it('каждая картина на месте и не тяжелее мегабайта', () => { const book = JSON.parse(readFileSync('src/sosud/plates/plates.json', 'utf8')) as { cards: Record<string, unknown> }; for (const k of Object.keys(book.cards)) { const f = `src/sosud/plates/${k}.webp`; expect(existsSync(f), k).toBe(true); expect((readFileSync(f) as unknown as Uint8Array).length, k).toBeLessThan(1_000_000); } });
  it('говорит, что это реконструкция и что дома нельзя', () => { const t = readFileSync('src/sosud/index.ts', 'utf8'); for (const w of ['Реконструкция опыта', 'Дома не повторяй', 'не назвал ни металл, ни вес', 'не портрет']) expect(t).toContain(w); });
});
