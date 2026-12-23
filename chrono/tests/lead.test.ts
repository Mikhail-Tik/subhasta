/* Первый абзац страницы читального зала (C-19): фраза-другая сразу, остальное под «Подробнее»; ничего не теряется. */
import { describe, expect, it } from 'vitest';
import { leadOf } from '../src/ui/lead';
import people from '../src/data/eras/1812/people.generated.json';

describe('первый абзац', () => {
  it('короткий текст остаётся целым', () => {
    expect(leadOf('Командир 6-го корпуса.')).toEqual({ lead: 'Командир 6-го корпуса.', rest: '' });
  });
  it('не режет по инициалам, сокращениям и внутри кавычек', () => {
    const t = 'При Бородине Н. Н. Раевский держал батарею весь день, 26 августа (7 сентября) 1812 г. по ст. ст. и не отступил. Кутузов писал: «Он стоял. Он устоял». '
      + 'После боя корпус отведён к Можайску, и там генерал получил приказ вести его к Москве, где армия собиралась у Филей на совет. '
      + 'Оттуда он ушёл с арьергардом по Рязанской дороге, а потом повернул на Калужскую к Тарутину, где армия стояла до октября.';
    const { lead, rest } = leadOf(t);
    expect(rest).not.toBe('');
    expect(lead + ' ' + rest).toBe(t);
    expect(lead).toMatch(/устоял»\.$/);
    expect(lead).not.toMatch(/Н\.$|г\.$|ст\.$/);
  });
  it('у каждого человека 1812 года первый абзац и «Подробнее» вместе дают всю биографию', () => {
    let split = 0;
    for (const p of people as { role: string }[]) {
      const { lead, rest } = leadOf(p.role);
      expect(rest ? `${lead} ${rest}` : lead).toBe(p.role.trim());
      expect(lead.length).toBeLessThanOrEqual(Math.max(280, rest ? 0 : p.role.length));
      if (rest) split++;
    }
    expect(split).toBeGreaterThan(20);
  });
});
