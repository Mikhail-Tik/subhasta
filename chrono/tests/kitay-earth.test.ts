import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

/* A-33 step 3: inside Kitay-gorod's wall the ground left between houses, yards and lanes is trodden earth, not a meadow */
const city = readFileSync('src/field3d/city.ts', 'utf8');

describe('Kitay-gorod has no lawns', () => {
  it('closes the wall of Kitay-gorod along the Kremlin and paints the empty ground in it as a lane (r and g)', () => {
    expect(city).toMatch(/private kitay\(\): XZ\[\] \| null/);
    expect(city).toMatch(/const kg = this\.kitay\(\);/);
    const at = city.indexOf('const kg = this.kitay();');
    const block = city.slice(at, at + 1200);
    expect(block).toMatch(/if \(mask\[o\]! \+ mask\[o \+ 1\]! \+ mask\[o \+ 2\]! > 0\) continue;/);   /* yards and gardens keep their paint */
    expect(block).toMatch(/mask\[o\] = 255; mask\[o \+ 1\] = 255;/);
  });
});
