import { describe, expect, test } from 'vitest';
import { Beaker, Forge, FRIT, Glass, name, oxideOf, PINCH, SEDIMENT, type Charge } from '../src/lomonosov/glass';

const made = (c: Partial<Charge>, fire = 1180, secs = 24): Glass => {
  const g = new Glass();
  g.put('frit', c.frit ?? FRIT);
  for (const k of ['fixed', 'volatile', 'purple'] as const) if (c[k]) g.put(k, c[k]!);
  for (let i = 0; i < secs * 60; i++) g.step(1 / 60, fire);
  return g;
};
const cooled = (g: Glass): Glass => { for (let i = 0; i < 60 * 30; i++) g.step(1 / 60, 16, 3); return g; };

describe('the glass of 1752', () => {
  test('the sediment loses water and gas in the fire: 222 parts leave 160 of black oxide', () => {
    expect(SEDIMENT).toBe(222);
    expect(oxideOf(222)).toBe(160);
  });
  test('the same copper gives the sea by one alkali and liver by the other (I, 65 and I, 5)', () => {
    const a = cooled(made({ fixed: PINCH })), b = cooled(made({ volatile: PINCH }));
    expect(name(a)).toBe('sea'); expect(name(b)).toBe('liver');
    expect(oxideOf(a.in.fixed)).toBeCloseTo(oxideOf(b.in.volatile), 9);
    const s = a.tint(8), l = b.tint(8);
    expect(s[1]).toBeGreaterThan(s[0] * 1.6); expect(s[2]).toBeGreaterThan(s[0] * 1.4); expect(a.cloud).toBeLessThan(.2);
    expect(l[0]).toBeGreaterThan(l[1] * 2); expect(l[1]).toBeGreaterThan(l[2]); expect(b.cloud).toBeGreaterThan(.5);
  });
  test('less copper, lighter glass; a heap of it, a dark one', () => {
    const t = (n: number): number => cooled(made({ fixed: n })).tint(8)[0];
    expect(t(1)).toBeGreaterThan(t(3)); expect(t(3)).toBeGreaterThan(t(9));
    expect(name(cooled(made({ fixed: 60 })))).toBe('dark');
  });
  test('gold: three grains to four drachms come out clear, and redden only when the cold glass is heated again (VIII, 3)', () => {
    const g = cooled(made({ purple: 3 }));
    expect(name(g)).toBe('clear'); expect(g.struck).toBe(0); expect(Math.min(...g.tint(8))).toBeGreaterThan(.9);
    for (let i = 0; i < 60 * 14; i++) g.step(1 / 60, 820, 3);
    expect(name(cooled(g))).toBe('ruby');
    const t = g.tint(8); expect(t[0]).toBeGreaterThan(t[1] * 3); expect(t[0]).toBeGreaterThan(t[2] * 1.5);
    /* copper does nothing of the kind */
    const c = cooled(made({ fixed: PINCH })), was = c.tint(8);
    for (let i = 0; i < 60 * 14; i++) c.step(1 / 60, 820, 3);
    expect(cooled(c).tint(8)).toEqual(was);
  });
  test('seven grains of the purple are too many: no ruby, a glass the colour of liver (VIII, 1)', () => {
    const g = cooled(made({ purple: 7 })), t = g.tint(8);
    expect(name(g)).toBe('dark'); expect(t[0]).toBeGreaterThan(t[1] * 2); expect(t[1]).toBeGreaterThan(t[2]);
  });
  test('without the bellows the frit only bakes: it does not run, and it is no glass', () => {
    const g = made({ fixed: PINCH }, 720);
    expect(g.runs).toBe(false); expect(name(g)).toBe('raw');
    expect(made({ fixed: PINCH }).runs).toBe(true);
    const f = new Forge();
    for (let i = 0; i < 60 * 9; i++) f.step(1 / 60, .9);
    expect(f.heat).toBeGreaterThan(1150);
    for (let i = 0; i < 60 * 60; i++) f.step(1 / 60, 0);
    expect(f.heat).toBeLessThan(740); expect(f.heat).toBeGreaterThan(715);
  });
  test('copper falls out of the blue solution as the alkali goes in, and the volatile one in excess takes it back', () => {
    const b = new Beaker();
    b.pour('fixed', .5); for (let i = 0; i < 600; i++) b.step(1 / 60);
    expect(b.fallen).toBeCloseTo(.5, 2); expect(b.blue).toBeCloseTo(.5, 2);
    b.pour('fixed', .6); for (let i = 0; i < 1200; i++) b.step(1 / 60);
    expect(b.blue).toBeLessThan(.01); expect(b.settled).toBeGreaterThan(.95);
    const full = (k: ('fixed' | 'volatile')[]): Beaker => { const n = new Beaker(); for (const x of k) for (let i = 0; i < 60; i++) { n.pour(x, .05); n.step(.1); } for (let i = 0; i < 80; i++) n.step(.1); return n; };
    expect(full(['volatile']).blue).toBeGreaterThan(1.2); expect(full(['volatile']).mud).toBeLessThan(.05);
    /* lye alone never does it, a drop of spirit before it neither; the spirit's excess does so after a little lye as well */
    expect(full(['fixed']).blue).toBeLessThan(.02);
    const d = new Beaker(); d.pour('volatile', .05); d.pour('fixed', 1.2); for (let i = 0; i < 100; i++) d.step(.1); expect(d.dissolved).toBe(0);
    const w = new Beaker(); w.pour('volatile', 1); for (let i = 0; i < 100; i++) w.step(.1); expect(w.mud).toBeGreaterThan(.95);
    const both = new Beaker(); both.pour('fixed', .4); both.pour('volatile', 2.35); for (let i = 0; i < 100; i++) both.step(.1); expect(both.blue).toBeGreaterThan(1.2);
  });
});
