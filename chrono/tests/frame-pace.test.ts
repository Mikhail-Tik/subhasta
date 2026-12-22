/* The device's pace (field3d/shared/quality.ts, Pace): judged against the display's own refresh. A model display ticks at its rate;
   a frame costs `cost × scale²` ms (the pixels) plus `fixed` (the work that is not pixels) and is shown on the first tick after
   it is done. Steady 24, 30, 50 and 60 Hz keep the whole picture; a 60 Hz display that gets every second frame comes down until it
   gets every frame; after a dip the picture comes back; a 120 Hz display is learned. */
import { describe, expect, it } from 'vitest';
import { Pace, drawNow } from '../src/field3d/shared/quality';

const run = (pace: Pace, hz: number, cost: (t: number) => number, seconds: number, fixed = 0): number[] => {
  const tick = 1000 / hz, scales: number[] = [];
  let t = 0;
  while (t < seconds * 1000) {
    const work = cost(t) * pace.scale ** 2 + fixed;
    const shown = Math.max(1, Math.ceil(work / tick)) * tick;
    pace.sample(shown); t += shown; scales.push(pace.scale);
  }
  return scales;
};
/* the globe's rule (globe/stage.ts) and the places' (Resolution) */
const RULES = { globe: { floor: .55, step: .12, up: .06, slowRun: 24, fastRun: 420 }, places: undefined } as const;

describe('the pace follows the display, not 60 Hz', () => {
  for (const [name, rule] of Object.entries(RULES)) {
    for (const hz of [24, 30, 50, 60]) {
      it(`${name}: a steady ${hz} Hz display keeps the whole picture`, () => {
        const p = new Pace(rule as never);
        const s = run(p, hz, () => 4, 20);
        expect(s.at(-1)).toBe(1);
        expect(s.filter((x) => x < 1).length / s.length).toBeLessThan(.15);   // at most a short look at a softer picture, once
      });
    }
    it(`${name}: a 60 Hz display that gets every second frame comes down until it gets every frame`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 60, () => 24, 20);
      expect(s.at(-1)).toBeLessThan(1);
      expect(24 * s.at(-1)! ** 2).toBeLessThan(1000 / 60 * 1.05);
    });
    it(`${name}: after a heavy moment the picture comes back`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 60, (t) => (t < 5000 ? 24 : 6), 30);
      expect(Math.min(...s)).toBeLessThan(1);
      expect(s.at(-1)).toBe(1);
    });
    it(`${name}: a 50 Hz display recovers from a dip (it never reached 57 frames a second before)`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 50, (t) => (t < 4000 ? 30 : 8), 60);
      expect(Math.min(...s)).toBeLessThan(1);
      expect(s.at(-1)).toBe(1);
    });
    it(`${name}: work that is not the pixels does not take the picture down for nothing`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 60, () => 2, 20, 20);   // 20 ms of script each frame: fewer pixels would not help
      expect(s.at(-1)).toBe(1);
    });
  }
  it('learns a 120 Hz display and judges its frames by it', () => {
    const p = new Pace();
    run(p, 120, () => 4, 3);
    expect(p.interval).toBeLessThan(9);
    const s = run(p, 120, () => 14, 10);   // every second refresh at 120 Hz: late there
    expect(s.at(-1)).toBeLessThan(1);
  });
});

describe('no more than about 60 frames a second, whatever the panel (main.ts draws through drawNow)', () => {
  const drawn = (hz: number, jitter = 0.4): number => {
    let at = 0, n = 0;
    for (let k = 1; k <= hz * 10; k++) {
      const now = 1000 + k * (1000 / hz) + Math.sin(k * 7.1) * jitter;
      if (drawNow(now, at)) { at = now; n++; }
    }
    return n / 10;
  };
  it('draws every refresh at 50, 60, 75 and 90 Hz', () => {
    for (const hz of [50, 60, 75, 90]) expect(drawn(hz)).toBeGreaterThan(hz - 1);
  });
  it('draws every second refresh at 120 and 144 Hz', () => {
    expect(drawn(120)).toBeCloseTo(60, 0);
    expect(drawn(144)).toBeCloseTo(72, 0);
  });
  it('a refresh that comes a little early is still drawn at 60 Hz', () => expect(drawn(60, 1.5)).toBeGreaterThan(59));
});

/* D-23: a change of the drawing's size asked for after a frame is drawn (the pace learns from that frame) takes effect at the start
   of the next frame, before it is drawn: a resize clears the canvas, and after the drawing it would leave the screen blank */
describe('the size of the drawing changes before a frame, never after it', () => {
  it('in one frame the canvas is never resized after it is drawn', async () => {
    const { SizeLater } = await import('../src/field3d/shared/quality');
    const gate = new SizeLater(), log: string[] = [];
    let slow = 0;
    const frame = (): void => {
      log.push('start');
      if (gate.take()) log.push('resize');
      log.push('render');
      if (++slow % 3 === 0) gate.ask();   /* the pace, after the frame, asks for fewer pixels now and then */
    };
    for (let i = 0; i < 12; i++) frame();
    const frames = log.join(' ').split('start').filter(Boolean).map((f) => f.trim().split(' '));
    for (const f of frames) expect(f.indexOf('resize') === -1 || f.indexOf('resize') < f.indexOf('render')).toBe(true);
    expect(frames.filter((f) => f.includes('resize')).length).toBe(3);
    expect(gate.take()).toBe(true);   /* the last ask waits for the next frame */
    expect(gate.take()).toBe(false);
  });
});
