import { expect, test } from 'vitest';
import { AR, COPPER, grams, massOf, oxygenFor } from '../src/lomonosov/chemistry';
import { LINES } from '../src/lomonosov/card';

test('the pans weigh what 2Cu + O₂ = 2CuO says, to the last digit', () => {
  /* by moles, apart from the code under test: 6.4 g is 0.1 mol of copper, which takes 0.05 mol of O₂ and leaves 0.1 mol of CuO */
  expect(COPPER / AR.Cu).toBeCloseTo(.1, 12);
  expect(oxygenFor(COPPER)).toBeCloseTo(.05 * 32, 12);
  expect(massOf(COPPER, 1)).toBeCloseTo(.1 * 80, 12);
  expect(grams(COPPER)).toBe('6,40\u00a0г');
  expect(grams(oxygenFor(COPPER))).toBe('1,60\u00a0г');
  expect(grams(massOf(COPPER, 1))).toBe('8,00\u00a0г');
});

test('copper half burnt has taken half the oxygen, and nothing is lost on the way', () => {
  expect(massOf(COPPER, 0)).toBe(COPPER);
  expect(massOf(COPPER, .5) - COPPER).toBeCloseTo(oxygenFor(COPPER) / 2, 12);
});

test('the line with the equation carries the same figures as the pans, and what is ours is called ours', () => {
  expect(LINES[1]).toContain('2Cu + O₂ = 2CuO');
  expect(LINES[1]).toContain(`${grams(6.4)} + ${grams(1.6)} = ${grams(8)}`);
  expect(LINES.join(' ')).toMatch(/Медь взяли мы/);
  expect(LINES.join(' ')).toMatch(/реконструкция/);
  expect(LINES.join(' ')).toMatch(/Т\. 10, с\. 392/);
});
