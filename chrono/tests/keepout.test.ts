/* A-32: a name on the ground never lies under the page's panels or the ground's place buttons, and a place button never lies
   under a panel. The rule is one list of panels (ui/keepout.ts) that the ground's names and the place buttons both read. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = (p: string): string => readFileSync('src/' + p, 'utf8');

describe('names and buttons keep clear of the panels (A-32)', () => {
  it('the list holds the strip of tabs, the line of time, the switch, the city bar and the door to the links', () => {
    const k = src('ui/keepout.ts');
    for (const sel of ['.cg-top', '.cg-ts', '.cg-switch', '.eu-bar', '.cg-links-open', '[data-eu=spot]']) expect(k).toContain(sel);
  });
  it('the ground names read the panels and the place buttons; the place buttons read the panels', () => {
    expect(src('field3d/view.ts')).toMatch(/\.\.\.keepout\(\)/);
    expect(src('ui/europe.ts')).toMatch(/panels\(\)/);
  });
});
