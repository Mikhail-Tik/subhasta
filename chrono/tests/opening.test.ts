import { describe, expect, it } from 'vitest';
import { openingWords } from '../src/core/opening';

describe('the opening words on the haze (D-58)', () => {
  it('are whole sentences of the lede, as many as fit, and at least one', () => {
    const lede = 'Ходынское поле, рассвет 18 (30) мая 1896 года. Всю ночь у костров ждали царских гостинцев — узелок и кружку с гербами. У буфетов народ уже стоит стеной.';
    expect(openingWords(lede)).toBe(lede);
    expect(openingWords(lede, 60)).toBe('Ходынское поле, рассвет 18 (30) мая 1896 года.');
    expect(openingWords('Одно очень длинное предложение без конца', 10)).toBe('Одно очень длинное предложение без конца');
    expect(openingWords('Он сказал: «Пора!» Все встали.', 18)).toBe('Он сказал: «Пора!»');
  });
});
