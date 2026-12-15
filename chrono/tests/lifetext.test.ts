/* A birth or a death on the person's page: the date and the place; where and how it was read stays behind «Источник». */
import { describe, expect, it } from 'vitest';
import { lifeText } from '../src/ui/lifetext';

describe('a life on the screen', () => {
  it('drops the notes of where a date was read, keeps the date, the style and the place', () => {
    expect(lifeText('28.4.1813 (БРЭ; совпадает с FN: «died, on 28 April, 1813»), Бунцлау, Королевство Пруссия (ныне Болеславец, Польша)')).toBe('28.4.1813, Бунцлау, Королевство Пруссия (ныне Болеславец, Польша)');
    expect(lifeText('1781 (по заголовку страницы; в адресе страницы — 1783; в тексте не дано), в тексте не указано')).toBe('1781');
    expect(lifeText('14 мая 1818 г. (ст. ст.), Инстербург, близ Кёнигсберга (в пути)')).toBe('14 мая 1818 г. (ст. ст.), Инстербург, близ Кёнигсберга (в пути)');
    expect(lifeText('26 августа (7 сентября) 1812 (по дате сражения), Бородинское поле')).toBe('26 августа (7 сентября) 1812, Бородинское поле');
  });
  it('says a French or English month in Russian, and where sources part, the year and that they do', () => {
    expect(lifeText('10 janvier 1769, Саарлуи (Sarrelouis)')).toBe('10 января 1769, Саарлуи (Sarrelouis)');
    expect(lifeText('25 September, 1840 (англ. страница Фонда) / «7 septembre 1840» (франц. статья Ж. Гарнье) — источники расходятся, замок Курсель-ле-Руа')).toBe('1840 (источники расходятся), замок Курсель-ле-Руа');
  });
});
