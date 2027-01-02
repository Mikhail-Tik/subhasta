import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import { flash } from '../src/alkali/burst';
import { DISH } from '../src/alkali/plates';
import { seat } from '../src/alkali/pose';
import { METALS } from '../src/alkali';
import { litiy } from '../src/alkali/litiy';
import { N, Pool } from '../src/alkali/pool';
import { kalij } from '../src/alkali/kalij';
import { R0, RUN, Score, SHORE, SODIUM, type World } from '../src/alkali/score';

const world = (cues: string[] = []): World & { pool: Pool } => ({ pool: new Pool(.0914), feed: () => {}, cue: (c) => cues.push(c) });
const live = (s: Score, w: World & { pool: Pool }, secs: number, each?: (t: number) => void): void => { for (let i = 0; i < secs * 60; i++) { s.step(1 / 60, w); w.pool.step(1 / 60); each?.(i / 60); } };

describe('the water', () => {
  it('carries a push outwards, stays finite and comes to rest', () => {
    const p = new Pool(.0914); p.push(0, 0, -.002, .006);
    for (let i = 0; i < 9; i++) p.step(1 / 60);
    expect(Math.abs(p.height(.028, 0)) + Math.abs(p.height(.034, 0))).toBeGreaterThan(1e-6);
    for (let i = 0; i < 600; i++) p.step(1 / 60);
    expect(p.h.every(Number.isFinite)).toBe(true); expect(p.stirred).toBeLessThan(2e-4);
  });
  it('is dry outside the dish', () => { const p = new Pool(.0914); p.push(.09, .09, .01, .01); expect(p.h[N + 1]).toBe(0); });
});

describe('the work', () => {
  it('is done by the hand alone: the knife, the tweezers, the water', () => {
    const s = new Score(), cues: string[] = [], w = world(cues);
    s.grab(); for (let i = 0; i < 20; i++) s.move(0, .03); live(s, w, 2.2); s.release(); expect(s.m.cut).toBe(1);
    live(s, w, 2.2); expect(s.phase).toBe('ready'); s.grab(); s.release(); live(s, w, 2.3); expect(s.phase).toBe('over');
    s.grab(); for (let i = 0; i < 12; i++) s.move(.01, .04); s.release(); live(s, w, 1.6); expect(s.phase).toBe('run');
    expect(cues).toEqual(expect.arrayContaining(['cut', 'tile', 'click', 'drop2']));
  });
  it('the knife waits where the hand has stopped', () => { const s = new Score(), w = world(); s.grab(); s.move(0, .12); live(s, w, 3); expect(s.m.cut).toBeGreaterThan(.2); expect(s.m.cut).toBeLessThan(.5); expect(s.phase).toBe('cut'); });
  it('left alone it shows the whole of it and begins anew', () => { const s = new Score(), w = world(); live(s, w, 45); expect(s.rounds).toBeGreaterThan(0); });
  it('the ball keeps to the dish, dwindles, moves without jumps and shies from the finger', () => {
    const s = new Score(), w = world(); s.want = 1; let was: { x: number; y: number } | null = null, most = 0, ran = 0, r = R0 * 1.02;
    live(s, w, 40, () => { const b = s.m.ball; if (b && s.phase === 'run') { ran += 1 / 60; expect(Math.hypot(b.x, b.y)).toBeLessThanOrEqual(SHORE + 1e-6); expect(b.r).toBeLessThanOrEqual(r + 1e-9); r = s.rounds ? R0 * 1.02 : b.r; if (was) most = Math.max(most, Math.hypot(b.x - was.x, b.y - was.y)); was = { x: b.x, y: b.y }; } else was = null; });
    expect(ran).toBeGreaterThan(RUN * .9); expect(most).toBeLessThan(.008); expect(most).toBeGreaterThan(.0006);
  });
});

describe('what the page takes', () => {
  const dir = 'src/alkali/plates/';
  it('has every painting, none over a megabyte', () => {
    const book = JSON.parse(readFileSync(dir + 'plates.json', 'utf8')) as Record<string, { size: number[] }>;
    for (const k of Object.keys(book)) expect(existsSync(dir + k + '.webp'), k).toBe(true);
    for (const f of [...readdirSync(dir), ...readdirSync(dir + 'litiy').map((x) => 'litiy/' + x)]) if (/\.\w+$/.test(f)) expect((readFileSync(dir + f) as unknown as Uint8Array).length, f).toBeLessThan(1_000_000);
  });
  it('says plainly what is a reconstruction and that it is not for home', () => { const t = readFileSync('src/alkali/index.ts', 'utf8'); expect(t).toContain('Реконструкция опыта'); expect(t).toContain('Дома не повторяй'); });
});

describe('взгляд за шариком', () => {
  for (const [way, aspect, wide] of [['l', 16 / 9, SHORE], ['l', 844 / 390, SHORE], ['p', 390 / 844, .044]] as const)
    it(`шарик не выходит из кадра: ${way}, ${aspect.toFixed(2)}`, () => {
      const s = new Score(), w = world(), cam = new PerspectiveCamera(), v = new Vector3(); s.wide = wide; let far = 0, seen = 0;
      live(s, w, 90, () => { const b = s.m.ball; if (!b || s.phase !== 'run') return; seat(cam, way, 1, aspect, s.m); v.set(b.x, b.y, DISH.water).project(cam); seen++; far = Math.max(far, Math.abs(v.x), Math.abs(v.y)); });
      expect(seen).toBeGreaterThan(600); expect(far).toBeLessThan(.98);
    }, 30000);
});

const POTASSIUM = kalij.temper;
describe('калий на том же столе', () => {
  // The dry rehearsal exercises the controls without iterating an untouched pool.
  const dry = (s: Score, w: World, seconds: number): void => {
    for (let i = 0; i < seconds * 60; i++) s.step(1 / 60, w);
  };
  const drag = (s: Score, dy: number): void => { s.grab(); s.move(0, dy); s.release(); };
  const above = (s: Score, w: World): void => {
    drag(s, .35); dry(s, w, 3); expect(s.phase).toBe('ready');
    s.grab(); s.release(); dry(s, w, 2.1); expect(s.phase).toBe('over');
  };
  it('нож мягче, срез тускнеет быстрее, сам по себе опыт не начинается', () => {
    const k = new Score(POTASSIUM), na = new Score(SODIUM), w = world();
    dry(k, w, 8); expect(k.m.cut).toBe(0);
    for (const score of [k, na]) { drag(score, .11); dry(score, w, .4); }
    expect(k.m.cut).toBeGreaterThan(na.m.cut);
    for (const score of [k, na]) { drag(score, .31); dry(score, w, 1.6); }
    expect(k.m.pieceAge).toBeGreaterThan(na.m.pieceAge);
  });
  it('стекло требует отдельного движения, даже если тянуть дальше или ждать', () => {
    const s = new Score(POTASSIUM), w = world();
    above(s, w);
    drag(s, .125); dry(s, w, 6);
    expect(s.shield).toBe(.5); expect(s.m.hold).toBe(1); expect(s.phase).toBe('over');
    s.grab(); s.move(0, .3); s.move(0, .6); s.release(); dry(s, w, 6);
    expect(s.shield).toBe(1); expect(s.lower).toBe(0); expect(s.phase).toBe('over');
    drag(s, .32); expect(s.phase).toBe('fall');
  });
  it('клавиша тоже требует отпустить стекло, после хлопка экран возвращается', () => {
    const s = new Score(POTASSIUM), cues: string[] = [], w = world(cues);
    above(s, w);
    for (let i = 0; i < 180; i++) s.press(1 / 60);
    expect(s.phase).toBe('over'); expect(s.lower).toBe(0); expect(s.shield).toBe(1);
    s.release(); for (let i = 0; i < 80; i++) s.press(1 / 60);
    s.release(); dry(s, w, .18); expect(s.flame).toBe(0);
    live(s, w, .15);
    expect(cues).toContain('drop2'); expect(s.heat).toBeGreaterThan(0);
    expect(s.m.melt).toBeGreaterThan(0); expect(s.m.melt).toBeLessThan(.69); expect(s.flame).toBe(0);
    let catching = false;
    live(s, w, .16, () => {
      if (s.flame > 0) {
        expect(s.m.hold).toBe(0); expect(s.m.away).toBeGreaterThan(0);
        expect(s.m.melt).toBeGreaterThan(.69); catching = true;
      }
    });
    expect(catching).toBe(true);
    live(s, w, .12); expect(s.phase).toBe('run');
    live(s, w, 6.1); expect(s.flame).toBe(0); expect(s.phase).toBe('calm');
    expect(cues.filter((c) => c === 'pop')).toHaveLength(1);
    dry(s, w, 6.6); expect(s.shield).toBe(0); expect(s.phase).toBe('cut');
  });
  it('перед хлопком шарик замирает, после остаётся одно световое пятно и расходится волна', () => {
    const s = new Score(POTASSIUM), cues: string[] = [], w = world(cues);
    above(s, w); drag(s, .35); drag(s, .35);
    let hold: number[] | undefined;
    live(s, w, 6.8, () => {
      if (s.phase !== 'run' || s.since < POTASSIUM.secs - .09) return;
      const { x, y } = s.m.ball!;
      if (!hold) hold = [x, y];
      expect([x, y]).toEqual(hold);
    });
    expect(hold).toBeDefined(); expect(s.m.float).toEqual(hold);
    expect(w.pool.stirred).toBeGreaterThan(0);
    expect(cues.filter(c => c === 'pop')).toHaveLength(1);
    const samples = Array.from({ length: 140 }, (_, i) => flash((i-40)/120));
    expect(samples.filter((x, i) => x > .5 && samples[i-1]! <= .5)).toHaveLength(1);
    expect(samples.at(-1)).toBe(0);
  });
  it('температура плавления и плотность независимо влияют на время плавления', () => {
    const melted = (metal: typeof POTASSIUM): number => {
      const s = new Score(metal), w = world();
      above(s, w); drag(s, .35); drag(s, .35); live(s, w, .45);
      return s.m.melt;
    };
    const k = melted(POTASSIUM);
    expect(k).toBeGreaterThan(melted({ ...POTASSIUM, density: SODIUM.density! }));
    expect(k).toBeGreaterThan(melted({ ...POTASSIUM, melting: SODIUM.melting! }));
  });
  for (const [way, aspect, wide] of [['l', 16 / 9, SHORE], ['l', 844 / 390, SHORE], ['p', 390 / 844, .044]] as const)
    it(`шарик и огонь видны при поворотах: ${way}, ${aspect.toFixed(2)}`, () => {
      const s = new Score(POTASSIUM), w = world(), cam = new PerspectiveCamera(), v = new Vector3();
      s.wide = wide; above(s, w); drag(s, .3); drag(s, .35);
      let far = 0, frames = 0;
      live(s, w, 7, () => {
        const b = s.m.ball; if (!b) return;
        if (frames >= 90 && frames < 102) s.touch(b.x + .006, b.y + .003, .3, .3, w);
        seat(cam, way, 1, aspect, s.m); frames++;
        for (const z of [0, .034]) {
          v.set(b.x, b.y, DISH.water + z).project(cam);
          far = Math.max(far, Math.abs(v.x), Math.abs(v.y));
        }
      });
      expect(frames / 60).toBeCloseTo(6, 1); expect(far).toBeLessThan(.98);
    });
});

describe('each metal is a part of its own', () => {
  it('has a name, an address, a card and a jar, and nothing common knows of it', () => {
    for (const [at, m] of Object.entries(METALS)) { expect(m.id).toBe(at); expect(m.name).toBe(m.thing.name); expect(m.why.text.join(' ')).toContain(m.thing.must.formula!.text); if (m.pictures) expect(existsSync(`${__dirname}/../src/alkali/plates/${m.pictures}`)).toBe(true); }
    for (const f of ['score', 'pose', 'hero', 'pool', 'stage', 'plates', 'fizz', 'sound']) expect(readFileSync(`${__dirname}/../src/alkali/${f}.ts`, 'utf8'), f).not.toMatch(/litiy|lithium/i);
  });
  it('lithium: a tight knife, a slow tarnish, no ball, a quiet way over the water and nothing left of it', () => {
    const soft = new Score(), hard = new Score(litiy.temper), a = world(), b = world(); for (const [s, w] of [[soft, a], [hard, b]] as const) { s.grab(); s.move(0, .4); live(s, w, 1.1); }
    expect(hard.m.cut).toBeLessThan(soft.m.cut * .75);
    const s = new Score(litiy.temper), cues: string[] = [], w = world(cues); let was: [number, number] | null = null, most = 0, turned = 0;
    live(s, w, 45, () => { expect(s.m.ball).toBeNull(); expect(s.m.melt).toBe(0); if (s.phase !== 'run') return; const [x, y] = s.m.float; expect(Math.hypot(x, y)).toBeLessThanOrEqual(SHORE + 1e-9); if (was) most = Math.max(most, Math.hypot(x - was[0], y - was[1])); was = [x, y]; turned = Math.max(turned, Math.abs(s.m.turn)); });
    expect(was).not.toBeNull(); expect(most).toBeLessThan(.0016); expect(turned).toBeGreaterThan(.1); expect(cues).not.toContain('pop'); expect(s.rounds).toBeGreaterThan(0);
  });
  it('lithium: the finger catches it up and it shies', () => {
    const s = new Score(litiy.temper), w = world(); s.want = 1; let i = 0; while (s.phase !== 'run' && i++ < 3000) { s.step(1 / 60, w); w.pool.step(1 / 60); }
    const [x, y] = s.m.float; s.touch(x + .01, y, -.3, 0, w); live(s, w, .5); expect(s.m.float[0]).toBeLessThan(x);
  });
});
