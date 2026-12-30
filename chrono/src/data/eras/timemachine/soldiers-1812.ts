import type { Figure } from '../../../types/sandbox';

/* B-72. Рост — по сводке data/research/armies-1812/README.md (Целорунго, гренадеры
   по уставу 1811 года). Кто именно ниже ростом и степень выгорания сукна — допущение.
   Оттенок прикреплён к человеку, не к месту в списке или номеру кадра. */
const cloth = [0x736e64, 0x968d7b, 0x7d7d73, 0xa39a86, 0x8e897c, 0x84786a, 0x989589];
export function campaignCoats(people: Figure[]): Figure[] {
  return people.map((f) => {
    if (f.dress !== 'grenadier-1812' || f.palette) return f;
    let dye = 0;
    for (const c of f.id) dye = (31 * dye + c.charCodeAt(0)) % cloth.length;
    return { ...f, palette: [cloth[dye]!, 0xe6e0d2, 0xb89a4c] };
  });
}
