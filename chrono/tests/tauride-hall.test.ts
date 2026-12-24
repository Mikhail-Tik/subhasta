/* R-19: the White hall of the Tauride palace, one model for its three scenes (data/eras/timemachine/tauride-hall.ts). Its amphitheatre
   rises in steps and the balustrade stands at the boxes' height on the Catherine hall's side; everyone and everything set on the
   floor stands on the step or the terrace under it — no one hangs over a step or sinks into it — and those who sit in the gallery
   look down into the hall. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { BAL, GF, GZ, MBOX, RADII, RISE, SEATS, SEAT_AT, DESK_AT, TRIB, X1, floorAt, stepAt, whiteHall } from '../src/data/eras/timemachine/tauride-hall';
import type { RoomScene } from '../src/types/sandbox';

const SCENES = ['tauride-duma-1906', 'tauride-february-1917', 'constituent-1918'];
/* the kinds that stand on the floor (a figure, a piece of furniture, a crate); a sitter sits a little above it (on a crate, a seat) */
const ON_FLOOR = new Set(['stander', 'duma-seat', 'duma-desk', 'duma-desk-pad', 'table-baize', 'kafedra', 'chair-leather', 'armchair-leather', 'greatcoat-sleeper',
  'rifle-stack', 'crate', 'sack', 'board-bench', 'stool', 'sofa-leather', 'table-halfround', 'chairman-chair', 'chairman-desk', 'gallery-bench', 'rail-oak']);
const load = async (id: string): Promise<RoomScene> => ROOM_SCENES[id]!();
/** whether a point is in the hall of sittings or the Catherine hall below the gallery (the gallery has its own floor and steps) */
const below = (x: number, z: number, y: number) => y < GF - 0.5 && Math.abs(x) < 31 && z > -27 && z < 16;

describe('the White hall (tauride-hall.ts)', () => {
  it('rises in steps: the first row on the floor, the top one at the boxes, every seat and desk on its own step', () => {
    expect(stepAt(0, -6.4 + RADII[0]! + 0.55)).toBe(0);
    const top = Math.max(...SEATS.map((s) => s.y));
    expect(top).toBeCloseTo((RADII.length - 1) * RISE, 5);
    expect(Math.abs(top - MBOX.h)).toBeLessThan(0.1);
    SEATS.forEach((s, i) => {
      expect(floorAt(SEAT_AT[i]![0], SEAT_AT[i]![1]), `seat ${i}`).toBeCloseTo(s.y, 5);
      expect(floorAt(DESK_AT[i]![0], DESK_AT[i]![1]), `desk ${i}`).toBeCloseTo(s.y, 5);
    });
  });
  it('has a balustrade at the boxes\' height over the Catherine hall, open at the floor\'s level by the door into the hall', () => {
    expect(floorAt(0, (BAL.z0 + BAL.z1) / 2)).toBe(MBOX.h);
    expect(floorAt(-5.8, (BAL.z0 + BAL.z1) / 2)).toBe(0);
    expect(floorAt(0, BAL.z0 - 0.5)).toBe(0);
    const parts = whiteHall({ wall: 0, cream: 0, stucco: 0, cornice: 0, under: 0, sky: 0.5, windows: 0.2, south: 0.2 });
    expect(parts.some((p) => p.kind === 'colonnade' && p.order === 'post' && Math.abs(p.at[1] - BAL.h) < 1e-6 && Math.abs(p.at[2] - BAL.z0 - 0.06) < 1e-6)).toBe(true);
    /* no step pokes out through the long walls */
    for (const p of parts) if (p.kind === 'box' && p.material === 'parquet' && p.turn) expect(Math.abs(p.at[0])).toBeLessThan(X1);
  });
  for (const id of SCENES) describe(id, () => {
    it('sets every still figure and thing on the floor under it', async () => {
      const s = await load(id), bad: string[] = [];
      for (const c of s.clutter ?? []) {
        const sits = c.kind === 'sitter', heaped = c.kind === 'crate' || c.kind === 'sack';   // a crate may stand on another
        if (!sits && !ON_FLOOR.has(c.kind)) continue;
        for (const at of c.at) {
          const y = at[3] ?? 0;
          if (!below(at[0], at[1], y)) continue;
          const f = floorAt(at[0], at[1]);
          if (sits || heaped ? y < f - 0.01 || y > f + (sits ? 0.5 : 1.0) : Math.abs(y - f) > 0.01) bad.push(`${c.kind} at ${at.join(',')}: y ${y}, floor ${f}`);
        }
      }
      expect(bad.slice(0, 12)).toEqual([]);
    });
    it('stands its living people on their steps, along every path they walk', async () => {
      const s = await load(id), bad: string[] = [];
      for (const f of s.people ?? []) {
        if (!['zal', 'ekat'].includes(f.space)) continue;
        const y = -(f.depth ?? 0);
        for (const [x, z] of [f.at, ...(f.path ?? [])]) if (Math.abs(floorAt(x, z) - y) > 0.01) bad.push(`${f.id} at ${x},${z}: feet ${y}, floor ${floorAt(x, z)}`);
      }
      expect(bad).toEqual([]);
    });
    it('lays no thing to take up under the floor of a step', async () => {
      const s = await load(id);
      for (const i of s.items) if (i.space === 'zal' || i.space === 'ekat') expect(i.at[1], i.id).toBeGreaterThanOrEqual(floorAt(i.at[0], i.at[2]) - 0.01);
    });
    it('seats the gallery facing the hall', async () => {
      const s = await load(id);
      for (const c of s.clutter ?? []) if (c.kind === 'sitter') for (const at of c.at) {
        if ((at[3] ?? 0) < GF - 0.01 || at[1] < GZ) continue;
        const t = ((((at[2] ?? 0) % 360) + 540) % 360) - 180;
        expect(Math.abs(t), `${at.join(',')}`).toBeLessThan(60);
      }
      for (const f of s.people ?? []) if (f.space === 'hory' && f.pose === 'sit') {
        const t = ((((f.turn ?? 0) % 360) + 540) % 360) - 180;
        expect(Math.abs(t), f.id).toBeLessThan(60);
      }
    });
  });
  it('keeps the dais and the boxes where they were', () => {
    expect(floorAt(0, -8.6)).toBe(TRIB.h);
    expect(floorAt(-12, -8)).toBe(MBOX.h);
  });
});
