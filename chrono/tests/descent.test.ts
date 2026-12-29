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
    expect(main).toContain('/^#spusk(?:-([\\w-]+?))?(?:~.*)?$/');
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
  it('gives the picture its full sharpness back once a heavy scene is built (Pace.reset)', async () => {
    const { Pace } = await import('../src/field3d/shared/quality');
    const p = new Pace({ floor: .55, step: .12, up: .06, slowRun: 24, fastRun: 420 });
    for (let i = 0; i < 60; i++) p.sample(16.7);
    for (let i = 0; i < 30; i++) p.sample(60);
    for (let i = 0; i < 20; i++) p.sample(16);
    expect(p.scale).toBeLessThan(1);
    p.reset();
    expect(p.scale).toBe(1);
    expect(main).toMatch(/stage\.freshPace\(\)/);
  });
  it('builds the same ladder for a 1:1 scene from its own records (Lomonosov, 1752)', async () => {
    const { LADDERS, ladderRungs, ladderWords, dayWords } = await import('../src/ui/ladders');
    const { lomonosov1752 } = await import('../src/data/eras/timemachine/lomonosov-1752');
    const spec = LADDERS['lomonosov-lab-1752']!;
    expect(ladderRungs(spec).map((r) => r.name)).toEqual(['Земля', 'Россия', 'Петербург', 'Васильевский остров', 'Лаборатория']);
    expect(ladderRungs(spec).at(-1)!.fly).toBeUndefined();
    const all = ladderRungs(spec).map((r) => ladderWords(spec, r.id, lomonosov1752));
    expect(all[0]!.big).toBe('1756');
    /* the year alone, as the report names it: no season */
    expect(all[0]!.small[0]!.text).toBe('Петербург, 1756 год.');
    /* every small line but the date and the person carries its source (a rung with no line of its own says the date) */
    const dateOnly = (x: string): boolean => /^(Петербург, )?1756 год\.$/.test(x);
    for (const w of all.slice(1)) for (const l of w.small) if (!/^Михаил Васильевич/.test(l.text) && !dateOnly(l.text)) expect(l.source).toBeTruthy();
    expect(all[2]!.small[0]!.text).toMatch(/^Петербург, Академия наук, 6 сентября 1751/);
    /* nothing after the ladder's year */
    expect(all.flatMap((w) => w.small.map((l) => l.text)).some((x) => /175[7-9]|17[6-9]\d/.test(x.split(':')[0]!))).toBe(false);
    expect(spec.lab?.seconds).toBe(2.6);
    /* the last rung: the year of the experiment and no month */
    expect(all.at(-1)!.small.map((x) => x.text).join(' ')).toMatch(/1756 год/);
    expect(all.at(-1)!.small.map((x) => x.text).join(' ')).not.toMatch(/осень|зим|1752/i);
    expect(main).toMatch(/m\.laboratory\(host, L\.spec\.lab!\)/);
    expect(dayWords('1752-08')).toBe('август 1752');
    expect(main).toMatch(/'#spusk-' \+ route\.id/);
  });
});
