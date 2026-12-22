/* Фазы Бородина и Малоярославца (C-7): одно событие — одна фаза, заголовок без имени источника, расхождение часа
   сказано в самой фазе; Малоярославец — по русскому изданию, с Фоминским и Сеславиным. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

interface Phase { date?: string; time: string; title: string; text: string; provenance: { citationDetail: string } }
const battles = JSON.parse(readFileSync(join(__dirname, '..', 'src', 'data', 'eras', '1812', 'battles.generated.json'), 'utf8')) as { id: string; phases: Phase[] }[];
const phases = (id: string): Phase[] => battles.find((b) => b.id === id)!.phases;

describe('фазы сражений 1812 года', () => {
  it('в заголовках нет имён источников', () => {
    const bad = ['borodino', 'maloyaroslavets'].flatMap((id) => phases(id).filter((p) => /бюллетен|Фонда Наполеона|БРЭ|по .+ \(|хроника/i.test(p.title)).map((p) => `${id}: ${p.title}`));
    expect(bad).toEqual([]);
  });
  it('Бородино: одно событие — одна фаза', () => {
    const ps = phases('borodino');
    const told = (rx: RegExp): number => ps.filter((p) => rx.test(p.title)).length;
    expect(told(/Шевардин/)).toBe(1);
    expect(told(/село Бородино|Бой за село/)).toBe(1);
    expect(told(/Уваров/)).toBe(1);
    expect(ps.filter((p) => /флеш/i.test(p.title) && /в руках|переходят/.test(p.title)).length).toBe(0);
  });
  it('Малоярославец: Фоминское, Сеславин, страница русского издания', () => {
    const ps = phases('maloyaroslavets');
    expect(ps.some((p) => /Фоминск/.test(p.text))).toBe(true);
    expect(ps.some((p) => /Сеславин/.test(p.title + p.text))).toBe(true);
    for (const p of ps) expect(p.provenance.citationDetail, p.title).toMatch(/^с\. \d+/);
  });
});
