/* Карточки «Нужно знать» и «Узнать больше» (src/znat): у каждого числа есть источник, первый слой короткий, данные не знают о сцене. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cited, type Thing } from '../src/znat/thing';
import { alkali } from '../src/znat/alkali';
import { litiy } from '../src/znat/litiy';
import { natriy } from '../src/znat/natriy';
import { kaliy } from '../src/znat/kaliy';
import { PLACES } from '../src/open/places';

const ALL: Thing[] = [natriy, litiy, kaliy, alkali], dir = join(__dirname, '..', 'src', 'znat');
describe('карточки вещей', () => {
  it('каждый файл данных проверяется здесь', () => { expect(readdirSync(dir).filter((f) => f.endsWith('.ts') && !['thing.ts', 'card.ts'].includes(f)).map((f) => f.slice(0, -3)).sort()).toEqual(ALL.map((t) => t.id).sort()); });
  for (const t of ALL) describe(t.name, () => {
    it('у каждой строки и числа есть источник, и лишних источников нет', () => {
      expect([...new Set(cited(t))].sort()).toEqual(Object.keys(t.sources).sort());
      for (const s of Object.values(t.sources)) expect(s.url).toMatch(/^https:\/\/[\w.-]+\/[^?#]*$/);
      for (const c of t.more) expect(c.src.length, c.title).toBeGreaterThan(0);
    });
    it('первый слой помещается на экран телефона', () => {
      expect(t.must.figures.length).toBeLessThanOrEqual(4); expect(t.must.lines.length).toBeLessThanOrEqual(3);
      for (const f of t.must.figures) expect(f.means.length, f.means).toBeLessThanOrEqual(38);
      for (const l of t.must.lines) expect(l.is.length, l.is).toBeLessThanOrEqual(28);
      expect(t.must.formula?.means.length ?? 0).toBeLessThanOrEqual(50);
    });
    it('ссылки на соседей ведут к существующим сценам', () => {
      for (const n of [...t.near, ...t.more.flatMap((c) => (c.to ? [c.to] : []))]) {
        if (!n.hash) continue;
        const direct = new Map([['natriy','shchelochnye'],['litiy','litiy'],['kaliy','kalij']]);
        if (direct.has(n.id)) {
          // Урок за прямой ссылкой до включения в каталог.
          expect(n.hash).toBe(direct.get(n.id));
          expect(readFileSync(join(dir, '..', 'main.ts'), 'utf8')).toContain('#(shchelochnye|litiy|kalij)$');
        } else expect(PLACES.some((p) => p.hash === n.hash), n.name).toBe(true);
      }
    });
    it('электронов столько же, сколько номер', () => { if (t.cell) expect(t.cell.shells.reduce((a, b) => a + b, 0)).toBe(t.cell.number); });
    it('в данных нет страницы и сцены, а в тексте длинных тире', () => { const s = readFileSync(join(dir, `${t.id}.ts`), 'utf8'); expect(s.match(/import .*from '(.*)'/g)).toEqual(["import type { Thing } from './thing'"]); expect(JSON.stringify(t)).not.toMatch(/[—–]|<\w/); });
  });
  it('соседи в обеих карточках имеют одинаковую плотность и температуру плавления', () => {
    const rows = (t: Thing) => t.more.find((c) => c.table)?.table?.rows;
    for (const t of [natriy, kaliy]) {
      const expected = [t.cell!.sign, t.must.figures[1].value, t.must.figures[0].value];
      for (const other of [natriy, kaliy]) expect(rows(other)?.find(([s]) => s === t.cell!.sign)?.slice(0, 3)).toEqual(expected);
    }
    expect(kaliy.more.some((c) => c.to?.id === natriy.id && c.to.hash === 'shchelochnye')).toBe(true);
  });
  it('связи калия показаны в главах, каждая с пояснением и своим источником', () => {
    const shown = kaliy.more.flatMap((c) => c.to ? [c.to] : []);
    expect(shown).toEqual(kaliy.near);
    expect(shown.map((n) => [n.id, n.hash])).toEqual([
      ['natriy', 'shchelochnye'], ['gallij', 'gallij'], ['devi-1807', undefined], ['nervnyy-impuls', undefined],
    ]);
    for (const n of shown) {
      expect(n.why.trim(), n.name).toMatch(/^[^\r\n]{1,40}$/);
      expect(kaliy.sources[n.src ?? '']?.url, n.name).toMatch(/^https:\/\//);
    }
  });
  it('формула уравнена', () => {
    const atoms = (side: string): Record<string, number> => { const r: Record<string, number> = {}; for (const part of side.split('+')) { const m = part.trim().match(/^(\d*)(.*)$/)!, k = Number(m[1] || 1); for (const [, e, n] of m[2]!.matchAll(/([A-Z][a-z]?)([₀-₉]*)/g)) r[e!] = (r[e!] ?? 0) + k * (n ? '₀₁₂₃₄₅₆₇₈₉'.indexOf(n) : 1); } return r; };
    for (const t of ALL) if (t.must.formula) { const [a, b] = t.must.formula.text.replace(/[↑↓]/g, '').split('='); expect(atoms(a!)).toEqual(atoms(b!)); }
  });
});
