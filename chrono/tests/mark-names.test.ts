/* A person's mark on the globe carries a name a reader knows (board A-15). */
import { describe, expect, it } from 'vitest';
import { markName } from '../src/globe/figures';

describe('markName', () => {
  it('keeps the surname of a short name', () => {
    expect(markName('Н. С. Чхеидзе')).toBe('Чхеидзе');
    expect(markName('Генерал Н. В. Рузский')).toBe('Рузский');
    expect(markName('Барклай-де-Толли')).toBe('Барклай-де-Толли');
    expect(markName('Михаил Кутузов')).toBe('Кутузов');
  });
  it('keeps a monarch\'s number and a patronymic with the name', () => {
    expect(markName('Николай II')).toBe('Николай II');
    expect(markName('Александр I')).toBe('Александр I');
    expect(markName('Фридрих Вильгельм III')).toBe('Фридрих Вильгельм III');
    expect(markName('Александра Фёдоровна')).toBe('Александра Фёдоровна');
    expect(markName('Николай Николаевич')).toBe('Николай Николаевич');
  });
});
