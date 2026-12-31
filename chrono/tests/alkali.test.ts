import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import { DISH } from '../src/alkali/plates';
import { seat } from '../src/alkali/pose';
import { N, Pool } from '../src/alkali/pool';
import { R0, RUN, Score, SHORE, type World } from '../src/alkali/score';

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
    for (const f of readdirSync(dir)) expect((readFileSync(dir + f) as unknown as Uint8Array).length, f).toBeLessThan(1_000_000);
  });
  it('says plainly what is a reconstruction and that it is not for home', () => { const t = readFileSync('src/alkali/index.ts', 'utf8'); expect(t).toContain('Реконструкция опыта'); expect(t).toContain('Дома не повторяют'); });
});

describe('взгляд за шариком', () => {
  for (const [way, aspect, wide] of [['l', 16 / 9, SHORE], ['l', 844 / 390, SHORE], ['p', 390 / 844, .044]] as const)
    it(`шарик не выходит из кадра: ${way}, ${aspect.toFixed(2)}`, () => {
      const s = new Score(), w = world(), cam = new PerspectiveCamera(), v = new Vector3(); s.wide = wide; let far = 0, seen = 0;
      live(s, w, 90, () => { const b = s.m.ball; if (!b || s.phase !== 'run') return; seat(cam, way, 1, aspect, s.m); v.set(b.x, b.y, DISH.water).project(cam); seen++; far = Math.max(far, Math.abs(v.x), Math.abs(v.y)); });
      expect(seen).toBeGreaterThan(600); expect(far).toBeLessThan(.98);
    }, 30000);
});
