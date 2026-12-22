/* Правило трёх в главах 1789–1815 (C-10): у каждого активного региона в главе есть документ, свидетель и отклик в слове или образе.
   Было 44 пробела; закрыты узлами `data/research/v76/rule_of_three_1812.json`, каждая выдержка сверена по изображению страницы или
   по записи музея. Открытые пары названы поимённо: новая дыра роняет тест, закрытая — тоже (тогда её нужно вычеркнуть отсюда). */
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { sameTimeOf } from '../src/core/sametime';
import { checkEra } from '../src/core/validate';
import { era1812 } from '../src/data/eras/1812';

const OPEN = [
  // ждут решения автора о языках выдержек (es, sv — изменение схемы): узлы сверены и лежат в разделе `held` файла v76
  'spain × smolensk', 'stockholm × neman', 'stockholm × smolensk',
  // отклика не найдено в доступных собраниях
  'constantinople × maloyaroslavets', 'moscow × berezina',
  // голоса N-5 (22 дек.: Лондон, Вашингтон) сделали регион активным в главе, а двух других родов там пока нет — следующая партия
  'london × borodino', 'london × moscow', 'london × tarutino', 'washington × smolensk', 'washington × berezina',
];

describe('правило трёх', () => {
  const verdict = checkEra(era1812, { release: true });
  it('выпускная проверка не находит иных ошибок', () => {
    expect(verdict.errors.filter((e) => !e.startsWith('правило трёх свидетельств'))).toEqual([]);
  });
  it('открыты только названные пары «регион × глава»', () => {
    const open = verdict.coverage.filter((c) => !c.complete).map((c) => `${c.regionId} × ${c.chapterId}`).sort();
    expect(open).toEqual([...OPEN].sort());
  });
  it('«В это же время» берёт из них не больше одной записи, известной лишь до месяца', () => {
    const ix = loadEra(era1812);
    for (const b of ix.beats) {
      const loose = sameTimeOf(ix, Math.floor(b.day), b.where.coord, b.chapterIndex).filter((l) => l.open.kind === 'doc' && ix.nodes.get(l.open.id)!.date.precision !== 'day');
      expect(loose.length).toBeLessThanOrEqual(1);
    }
  });
});
