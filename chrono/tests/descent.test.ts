import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { STOPS } from '../src/ui/descent';

/* A-37 (a trial): one descent from the Earth of 1812 to a man at Borodino; the chapters and the film step back, nothing is removed */
const main = readFileSync('src/main.ts', 'utf8'), css = readFileSync('src/ui/styles/descent.css', 'utf8');

describe('the descent «от большого к малому»', () => {
  it('has four stops, from the Earth to a man', () => {
    expect(STOPS.map((s) => s.id)).toEqual(['earth', 'country', 'field', 'person']);
  });
  it('opens at #spusk and goes back the same way', () => {
    expect(main).toMatch(/location\.hash === '#spusk'/);
    expect(main).toMatch(/if \(was\) \{ leaveField\(\); left = true; spuskTimed = false; \}/);
    /* the man stands beside the gun of Lyubenkov's battery at eleven (its crew at work, data/stories/borodino-1812.ts) */
    expect(main).toMatch(/lat: 55\.50905, lng: 35\.82985/);
    expect(main).toMatch(/minute: 11 \* 60/);
    expect(main).toMatch(/ground\?\.see\(\{ mode: 'walk'/);
  });
  it('puts the chapters and the film a step back, never display:none (rule one: nothing is taken away)', () => {
    expect(css).not.toMatch(/display\s*:\s*none/);
    expect(css).toMatch(/:root\.cg-spusk-on :is\(\.cg-title,\.cg-film,\.cg-tl/);
  });
  it('the ribbons keep their proportion: Minard only stands them forward', () => {
    const r = readFileSync('src/globe/ribbons.ts', 'utf8');
    expect(r).toMatch(/const hair = this\.minard \? 1 :/);
    expect(r).toMatch(/const near = this\.minard \? 0 :/);
  });
});
