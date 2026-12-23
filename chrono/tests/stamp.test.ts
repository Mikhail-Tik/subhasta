/* Штамп сцены (C-19): день и место, с которых начинается подпись, встают над словами отдельной строкой; слова начинаются
   с того, что происходит. Ни слова не теряется. */
import { describe, expect, it } from 'vitest';
import { splitStamp } from '../src/core/stamp';
import { era1812 } from '../src/data/eras/1812';
import type { SynchronyCartridge } from '../src/types/chronoglobe';

const era = era1812 as unknown as SynchronyCartridge;

describe('штамп сцены', () => {
  it('день и место — в штамп, слова — с события', () => {
    expect(splitStamp('18 (30) марта 1814 года, Бельвиль. Русские взяли последнюю высоту у Парижа.')).toEqual({
      stamp: 'Бельвиль · 18 (30) марта 1814 года', text: 'Русские взяли последнюю высоту у Парижа.' });
    expect(splitStamp('19 (31) марта 1814 года. В семь утра французские войска оставляют Париж.')).toEqual({
      stamp: '19 (31) марта 1814 года', text: 'В семь утра французские войска оставляют Париж.' });
    expect(splitStamp('1789 год, Париж. Революция ломает старый порядок.').stamp).toBe('Париж · 1789 год');
  });
  it('подпись, где дата внутри фразы, остаётся как есть', () => {
    const c = '6 апреля 1814 года, через шесть дней после сдачи Парижа, Наполеон в Фонтенбло отрекается от престола.';
    expect(splitStamp(c)).toEqual({ stamp: '', text: c });
    expect(splitStamp('Полдень. Кавалерия Уварова заходит в тыл.').stamp).toBe('');
  });
  it('у каждой сцены фильма штамп и слова вместе дают всю подпись', () => {
    let stamped = 0;
    for (const c of era.chapters) for (const b of c.narrativeBeats) {
      const { stamp, text } = splitStamp(b.caption);
      expect(text.length).toBeGreaterThan(20);
      if (!stamp) { expect(text).toBe(b.caption); continue; }
      stamped++;
      for (const w of stamp.split(' · ')) expect(b.caption.toLowerCase()).toContain(w.toLowerCase());
      expect(b.caption.endsWith(text)).toBe(true);
    }
    expect(stamped).toBeGreaterThan(40);
  });
});
