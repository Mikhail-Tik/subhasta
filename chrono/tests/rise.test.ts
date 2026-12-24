/* H-42: people of a story get up, sit down and kneel (schema 2.35): on the way no joint jumps, at either end it is the pose they had before, and the crowd that rises with them does it too. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { FORE, LEG, lowAt, over, placeAt, risesOf, shownAt } from '../src/field3d/room/gait';
import { SEAT } from '../src/field3d/room/people';
import { bonesOf, KNEEL, SHOULDER, upright, type Seat, type Stand } from '../src/field3d/room/skeleton';
import { CELL } from '../src/field3d/room/company';
import { companyOf } from '../src/field3d/room/throng';

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const feet = (fore: number): Stand => ({ ankles: [[-LEG.ankleX, LEG.ankle, -fore, 0], [LEG.ankleX, LEG.ankle, -fore, 0]], yaws: [0.1, -0.1] });

describe('getting up and down', () => {
  for (const kneel of [false, true]) it(kneel ? 'goes down on the knees without a jump of any joint' : 'gets off a chair without a jump of any joint', () => {
    const seat: Seat = kneel ? { down: KNEEL, feet: [0, 0], apart: 0.05, kneel: true } : { down: SEAT, feet: [0.1, -0.05], apart: 0.08 }, N = 240;
    const at = (w: number) => bonesOf(upright(), feet(kneel ? 0 : FORE * (1 - over(1 - w)) ), 1, SHOULDER.man, w >= 1 ? seat : { ...seat, k: w });
    let last = bonesOf(upright(), feet(0), 1, SHOULDER.man), most = 0;
    for (let i = 0; i <= N; i++) { const b = at(i / N); b.t.forEach((p, j) => { most = Math.max(most, far(p, last.t[j]!)); expect(p.every(Number.isFinite)).toBe(true); expect(p[1]).toBeGreaterThan(-0.02); }); last = b; }
    expect(most).toBeLessThan(0.03);
  });

  it('is told in the stories: down where the beat says, up before they go, and the round ends as it began', async () => {
    let some = 0;
    for (const read of Object.values(ROOM_SCENES)) for (const f of (await read()).people ?? []) {
      if (!risesOf(f)) continue;
      some++;
      const R = f.part!.round, sum = (t: number): number => { const l = lowAt(f, t); return l.sit + l.kneel; };
      let was = placeAt(f, 0), low = sum(0);
      for (let t = 0; t <= R; t += 1 / 30) {
        const p = placeAt(f, t), k = sum(t);
        if (shownAt(f, t) > 0 && shownAt(f, t - 1 / 30) > 0) expect(Math.hypot(p.x - was.x, p.z - was.z), `${f.id} at ${t}`).toBeLessThan(0.08);
        if (p.walking > 0.05) expect(k, `${f.id} walks at ${t}`).toBe(0);
        expect(Math.abs(k - low), `${f.id} at ${t}`).toBeLessThan(0.06);
        was = p; low = k;
      }
      expect(sum(R - 0.01)).toBeCloseTo(sum(0), 1);
    }
    expect(some).toBeGreaterThan(6);
  }, 60000);

  it('a hall rises together, each in their own time, and nobody is still sitting in the middle of it', async () => {
    for (const read of Object.values(ROOM_SCENES)) {
      const scene = await read();
      for (const s of scene.swells ?? []) {
        const known = new Set(scene.sources.map((q) => q.id));
        for (const c of s.note.provenance) expect(known.has(c.sourceId)).toBe(true);
        const c = companyOf(scene), out = new Float32Array(CELL), hip = (i: number, t: number): number => { c.write(i, t, out, 0); return out[5]!; };
        let rose = 0;
        c.souls.forEach((_, i) => {
          if (i % 7) return;
          const before = hip(i, s.from - 1), mid = hip(i, (s.from + s.to) / 2), after = hip(i, s.to + 9);
          if (s.low && Math.abs(mid - before) > 0.2) { rose++; expect(s.low === 'up' ? mid > before : mid < before).toBe(true); expect(Math.abs(after - before)).toBeLessThan(0.06); }
          for (let t = s.from - 0.5, last = before; rose < 6 && t < s.from + 7; t += 0.05) { const y = hip(i, t); expect(Math.abs(y - last)).toBeLessThan(0.06); last = y; }
        });
        if (s.low) expect(rose, scene.id).toBeGreaterThan(20);
      }
    }
  }, 120000);
});
