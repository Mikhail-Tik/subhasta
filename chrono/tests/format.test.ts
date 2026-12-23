/* ui/format.ts: a line set as a Russian page sets it (A-10: the era's mark, a number's unit, a sign and its number). */
import { describe, expect, it } from 'vitest';
import { tie } from '../src/ui/format';

const N = '\u00a0';
describe('tie', () => {
  it('keeps «до н. э.» and «н. э.» one word', () => {
    expect(tie('правил в 785/780—756 годах до н. э.')).toContain(`до${N}н.${N}э.`);
    expect(tie('весна 90 года н. э., правление')).toContain(`н.${N}э.`);
    expect(tie('весна 90 года н. э.')).not.toMatch(/н\. э/);
  });
  it('keeps a number with its unit and a Roman century with «в.»', () => {
    expect(tie('бронза, 15,1 × 9 см, ок. 713 г.')).toContain(`9${N}см`);
    expect(tie('ок. 713 г.')).toContain(`713${N}г.`);
    expect(tie('1812–1814 гг. и XIX в., XVIII вв.')).toContain(`1814${N}гг.`);
    expect(tie('и XIX в., XVIII вв.')).toContain(`XIX${N}в.`);
    expect(tie('XVIII вв.')).toContain(`XVIII${N}вв.`);
    expect(tie('стоит 27 м и 12 км')).toContain(`27${N}м`);
  });
  it('keeps «№» and «§» with their number, and leaves words that only start like a unit alone', () => {
    expect(tie('план № 48, § 5')).toBe(`план №${N}48, §${N}5`);
    expect(tie('в 1812 году')).toBe(`в${N}1812 году`);
    expect(tie('3 мая')).toBe('3 мая');
    expect(tie('1812 года')).toBe('1812 года');
  });
});
