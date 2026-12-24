import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

/* A-33: the Kremlin stood limewashed in 1812 (Bartenev 1912, pp. 57, 107—108, 112, 115); Kitay-gorod's wall keeps its brick */
const src = (p: string): string => readFileSync('src/' + p, 'utf8');

describe('the Kremlin of 1812 is limewashed', () => {
  it('its wall and the towers on it are drawn as brick under limewash, other walls as brick', () => {
    const w = src('field3d/works.ts');
    expect(w).toMatch(/w\.id === 'kremlin' \? 6 : 5/);
    expect(w).toMatch(/onKremlin\(t\.x, t\.z\) \? 6 : 5/);
    expect(w).toMatch(/vK > 5\.5/);
  });
  it('the landmark towers of the Kremlin are limewashed, St Basil keeps its brick', () => {
    const l = src('field3d/landmarks.ts');
    const kremlin = l.slice(l.indexOf('match: /^Спасская башня/'), l.indexOf('match: /^Успенский собор/'));
    expect(kremlin.slice(kremlin.indexOf('match: /^Никольская башня/'))).not.toMatch(/K_BRICK/);
    expect(kremlin).toMatch(/K_LIMED/);
    const basil = l.slice(l.indexOf('match: /^Покровский собор/'), l.indexOf('match: /^Колокольня Ивана Великого/'));
    expect(basil).toMatch(/K_BRICK/);
  });
  it('the cards say what the colour rests on', () => {
    const c = src('field3d/city.ts');
    expect(c).toMatch(/выбелить известью/);
    expect(c).toMatch(/Бартенев/);
    expect(c).toMatch(/w\.id === 'kremlin' \? \[LIMED\]/);
  });
});
