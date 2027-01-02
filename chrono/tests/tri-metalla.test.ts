import { describe, expect, it } from 'vitest';
import { kalij } from '../src/alkali/kalij';
import { litiy } from '../src/alkali/litiy';
import { natriy } from '../src/alkali/natriy';
import { canPredict, prediction, Trial } from '../src/tri-metalla/trial';
import { alkali, atoms } from '../src/znat/alkali';
import { cited } from '../src/znat/thing';

const metals = [litiy, natriy, kalij];
const table = () => metals.map(metal => new Trial(metal, () => {}));

describe('Три чаши за одним стеклом', () => {
  it('готовые ломтики одинакового размера ждут руки в любом из шести порядков', () => {
    for (const order of [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]]) {
      const trials = table();
      expect(new Set(trials.map(t => t.world.pool)).size).toBe(3);
      for (const t of trials) {
        t.advance(40);
        expect(t.score.temper).toBe(t.metal.temper);
        expect(t.score).toMatchObject({ shield: 1, phase: 'over', m: { cut: 1, left: 1, hold: 1, afloat: 0, melt: 0 } });
      }
      for (const i of order) {
        const t = trials[i];
        expect(t.ready).toBe(true);
        t.take(); t.move(0, .30);
        expect(t.score.m.carry).toBeGreaterThan(1);
        expect(t.score.m.afloat).toBe(0);
        t.release();
        expect(t.score.phase).toBe('fall');
        expect(canPredict(trials)).toBe(false);
      }
    }
  });

  it('отмена и короткий жест не выпускают ломтик даже после ожидания', () => {
    const [li, na, k] = table();
    na.take(); na.move(.12, .32); na.release(true);
    k.take(); k.move(0, .08); k.release();
    for (const t of [na, k]) {
      t.advance(5);
      expect(t.held).toBe(false);
      expect(t.ready).toBe(true);
      expect(t.score.m.afloat).toBe(0);
      expect(t.score.lower).toBe(0);
    }
    na.take(); na.move(0, .34); na.release(); na.advance(.35);
    expect(na.score.m.afloat).toBeGreaterThan(0);
    expect(li.world.pool.stirred).toBe(0);
    expect(k.world.pool.stirred).toBe(0);
  });

  it('при одновременном старте шипит ломтик, бежит капля и горит калий', () => {
    const trials = table(), [li, na, k] = trials;
    const cues: string[] = [];
    k.cue = c => cues.push(c);
    for (const t of trials) t.drop();
    for (let i = 0; i < 32; i++) for (const t of trials) t.advance(.05);
    expect(trials.every(t => t.seen)).toBe(true);
    expect(li.score.heat).toBeGreaterThan(0);
    expect(li.score.m.ball).toBeNull();
    expect(li.score.m.melt).toBe(0);
    expect(na.score.m.ball?.r).toBeGreaterThan(0);
    expect(na.score.flame).toBe(0);
    const x = na.score.m.ball!.x;
    na.advance(.05);
    expect(na.score.m.ball!.x).not.toBe(x);
    expect(k.score.flame).toBeGreaterThan(0);
    expect(canPredict(trials)).toBe(false);

    // Дальше проверяем только смену фаз. Волны в этих точках не измеряем.
    li.advance(2); na.advance(2); k.advance(5.2);
    expect(k.score.phase).toBe('calm');
    expect(canPredict(trials)).toBe(false);
    k.advance(1);
    expect(canPredict(trials)).toBe(true);
    expect(cues.filter(c => c === 'pop')).toHaveLength(1);
    k.advance(4.05 - k.score.since);
    const time = k.score.m.time;
    k.drop(); k.advance(30);
    expect(k.quiet).toBe(true);
    expect(k.score.m.time).toBe(time);
    expect(canPredict(trials)).toBe(true);
    li.reset();
    expect(canPredict(trials)).toBe(false);
    k.reset(); k.drop(); k.advance(.35);
    expect(k.score.shield).toBe(1);
    expect(cues.filter(c => c === 'drop2')).toHaveLength(2);
  });

  it('после исчезновения последней крупинки лития вода остаётся прозрачной', () => {
    const [li]=table();
    li.drop();
    li.advance(1);
    li.advance(li.metal.temper.secs + .5);
    expect(li.score.phase).toBe('calm');
    expect(li.score.m.left).toBe(0);
    expect(li.world.pool.h.every(Number.isFinite)).toBe(true);
    expect(li.world.pool.stir.every(Number.isFinite)).toBe(true);
  });

  it('нажатие без сдвига и дрожание пальца не отвечают за ученика', () => {
    expect([0, .03, -.03].map(prediction)).toEqual(['undecided', 'undecided', 'undecided']);
    expect(prediction(-1)).toBe('lower');
    expect(prediction(1)).toBe('higher');
  });
});

describe('Что объединяет металлы', () => {
  it('у четырёх атомов один внешний электрон, радиусы растут, энергии ионизации убывают', () => {
    expect(atoms.map(a => a.sign)).toEqual(['Li', 'Na', 'K', 'Rb']);
    const comparison = alkali.more.find(c => c.table);
    atoms.forEach((a, i) => {
      const shells: readonly number[] = a.shells;
      expect(shells.length).toBe(i + 2);
      expect(shells.at(-1)).toBe(1);
      const z = shells.reduce((sum, n) => sum + n, 0);
      expect(z).toBe([3, 11, 19, 37][i]);
      expect(alkali.sources[a.src].url).toContain('https://periodic-table.rsc.org/element/' + z + '/');
      expect(comparison?.src).toContain(a.src);
      expect(comparison?.table?.rows[i]).toEqual([a.sign, String(a.radiusPm), String(a.ionisation).replace('.', ',')]);
      if (i > 0) {
        expect(a.radiusPm).toBeGreaterThan(atoms[i - 1].radiusPm);
        expect(a.ionisation).toBeLessThan(atoms[i - 1].ionisation);
      }
    });
  });

  it('общая формула и три перехода с источниками ведут к готовым урокам', () => {
    expect(alkali.must.formula?.text).toBe('2M + 2H₂O = 2MOH + H₂');
    expect(new Set(cited(alkali))).toEqual(new Set(Object.keys(alkali.sources)));
    const links = alkali.more.flatMap(c => c.to ? [c.to] : []);
    expect(links).toEqual(alkali.near);
    expect(links.filter(n => n.hash).map(n => n.hash)).toEqual(metals.map(m => m.id));
    expect(links.filter(n => !n.hash).map(n => n.id)).toEqual(['prityazhenie-zaryadov', 'devi-1807']);
    for (const link of links) {
      expect(link.why.trim()).toMatch(/^[^\r\n]{1,40}$/);
      expect(alkali.sources[link.src!]?.url).toMatch(/^https:\/\//);
    }
  });
});
