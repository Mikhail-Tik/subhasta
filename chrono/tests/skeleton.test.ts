/* The bones of the people of the 1:1 scenes (field3d/room/skeleton.ts, poses.ts, board H-1): a hand is where the thing it holds is, a foot
   where it is planted, no limb is stretched, and nothing jumps from one frame to the next. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { gaitAt, LEG } from '../src/field3d/room/gait';
import { buildPeople, DRESSES, SEAT } from '../src/field3d/room/people';
import { HANDS, personOf, SHAFT, SITS, stanceOf } from '../src/field3d/room/poses';
import { BONE, BONES, bonesOf, hang, jointsOf, layOut, leaning, led, ROW, SHOULDER, turned, upright, type Bones, type Q4, type V3 } from '../src/field3d/room/skeleton';
import type { Dress, Figure } from '../src/types/sandbox';

const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const still = { ankles: [[-LEG.ankleX, LEG.ankle, 0.01, 0], [LEG.ankleX, LEG.ankle, 0.01, 0]], yaws: [0, 0] } as const;
const quiet = { yaw: 0, pitch: 0, chest: 0, hold: 0 };
const REST = jointsOf(SHOULDER.man);
const links = [['armL', 'foreL'], ['foreL', 'handL'], ['armR', 'foreR'], ['foreR', 'handR'], ['thighL', 'shinL'], ['shinL', 'footL'], ['thighR', 'shinR'], ['shinR', 'footR']] as const;
const whole = (b: Bones, s: number, label: string): void => {
  for (const [a, c] of links) expect(far(b.t[BONE[a]]!, b.t[BONE[c]]!) / (far(REST[BONE[a]]!, REST[BONE[c]]!) * s), `${label}: ${a} → ${c}`).toBeCloseTo(1, 1);
  for (const q of b.q) expect(Math.hypot(...q), label).toBeCloseTo(1, 4);
};

describe('the bones of a figure', () => {
  it('at rest a body stands as it is built', () => {
    const straight = hang({ fore: 0, out: 0, turn: 0, bend: 0, wrist: 0, roll: 0 }), b = bonesOf(upright({ left: straight, right: straight }), still, 1, SHOULDER.man);
    REST.forEach((j, i) => expect(far(b.t[i]!, j), `joint ${i}`).toBeLessThan(i === BONE.shinL || i === BONE.shinR ? 0.06 : 0.012));
    whole(b, 1, 'rest');
  });
  it('every way of holding a hand brings the wrist to its place, no arm stretched', () => {
    for (const [name, arm] of Object.entries(HANDS)) for (const s of [0.9, 1.1]) {
      const b = bonesOf(upright({ right: arm, left: arm }), still, s, SHOULDER.man), at = arm.at!, wrist = (k: number): V3 => [k * at[0] * s, at[1] * s, at[2] * s];
      const down = REST[1]![1] * s - b.t[BONE.chest]![1];
      for (const [k, i] of [[1, BONE.handR], [-1, BONE.handL]] as const) { const w = wrist(k); w[1] -= down; expect(far(b.t[i]!, w), `${name}, height ${s}`).toBeLessThan(0.02); }
      whole(b, s, name);
    }
  });
  it('the shaft of a musket and of a pike is in the closed hand', () => {
    for (const arms of ['order', 'pike'] as const) {
      const f = { id: 'sentry', at: [0, 0], pose: 'stand', dress: 'grenadier-1812', space: 'a', note: {} } as unknown as Figure, p = personOf({ id: 'sentry', dress: 'grenadier-1812' });
      for (let t = 0; t < 60; t += 2.3) {
        const { stance } = stanceOf(f, p, { t, gait: gaitAt(f, t), look: quiet, me: 1 }, arms), b = bonesOf(stance, still, 1, SHOULDER.man);
        /* the hollow of the closed fingers: along the hand, on the side of the palm */
        const grip = turned(b.q[BONE.handR]!, [-0.034, -0.088, 0]).map((x, i) => x + b.t[BONE.handR]![i]!) as V3, [lo, hi] = SHAFT[arms], k = (grip[1] - lo[1]) / (hi[1] - lo[1]);
        expect(Math.hypot(grip[0] - (lo[0] + (hi[0] - lo[0]) * k), grip[2] - (lo[2] + (hi[2] - lo[2]) * k)), `${arms} at ${t} s`).toBeLessThan(0.035);
        expect(b.curl[1]).toBeGreaterThan(0.8);
      }
    }
  });
  it('whoever sits has the hands on the body and the feet on the floor', () => {
    for (const sit of SITS) {
      const b = bonesOf(upright({ lean: sit.lean, right: sit.right, left: sit.left }), still, 1, SHOULDER.man, { down: SEAT, feet: [0, 0], apart: 0.05 });
      expect(b.t[BONE.footL]![1]).toBeCloseTo(LEG.ankle, 1);
      for (const i of [BONE.handL, BONE.handR]) { expect(b.t[i]![1], `${sit.pose}`).toBeGreaterThan(0.55); expect(b.t[i]![2], `${sit.pose}`).toBeLessThan(-0.1); }
      whole(b, 1, `sit ${sit.pose}`);
    }
  });
  it('the row of the texture holds what the shader reads: turns of length one, the twist of an arm within half a turn', () => {
    const row = new Float32Array(4 * ROW), b = bonesOf(upright({ right: HANDS.chin, left: HANDS.prop }), still, 1, SHOULDER.man);
    layOut(b, row, 0);
    for (let i = 0; i < BONES; i++) { expect(Math.hypot(...row.slice(12 * i, 12 * i + 4)), `${i}`).toBeCloseTo(1, 4); expect(Math.abs(row[12 * i + 7]!)).toBeLessThanOrEqual(Math.PI); }
  });
});

describe('the people of the scenes in motion', () => {
  it('no hand, elbow or head of any figure of any scene leaps from frame to frame', async () => {
    const spin = (a: Q4, c: Q4): number => 2 * Math.acos(Math.min(1, Math.abs(a[0] * c[0] + a[1] * c[1] + a[2] * c[2] + a[3] * c[3])));
    const scenes = await Promise.all(Object.values(ROOM_SCENES).map((load) => load())), seen = new Set<string>(), leaps: string[] = [];
    for (const data of scenes) for (const [i, f] of (data.people ?? []).entries()) {
      const kind = `${f.dress}/${f.pose}/${f.holds ?? ''}/${!!f.path}`;
      if (seen.has(kind) || f.pose === 'sit' || f.pose === 'row' || f.pose === 'write') continue;
      seen.add(kind);
      const extras = DRESSES[f.dress].extras, p = personOf(f, { belted: extras.includes('belt') || extras.includes('sash'), cold: i % 2 === 0 });
      let last: Bones | null = null;
      for (let n = 0; n < 30 * 40; n++) {
        const t = n / 30, g = gaitAt(f, t), held = stanceOf(f, p, { t, gait: g, look: quiet, me: (i * 7.31) % 11 });
        let st = held.stance;
        for (const { gesture, k } of held.over) if (gesture.body) st = leaning(st, { ...st, ...Object.fromEntries(Object.entries(gesture.body).map(([key, v]) => [key, st[key as 'lean'] + v])) }, k);
        const b = bonesOf(st, g, 1, SHOULDER.man);
        for (const { gesture, k } of held.over) { if (gesture.left) led(b, -1, gesture.left, k, 1, SHOULDER.man, st.shrug); if (gesture.right) led(b, 1, gesture.right, k, 1, SHOULDER.man, st.shrug); }
        if (last) for (const j of [BONE.head, BONE.foreL, BONE.handL, BONE.foreR, BONE.handR]) {
          const v = far(b.t[j]!, last.t[j]!) * 30, w = spin(b.q[j]!, last.q[j]!) * 30;
          if (v > 3.2 || w > 14) leaps.push(`${data.id}/${f.id}, bone ${j}, ${t.toFixed(2)} s: ${v.toFixed(1)} m/s, ${w.toFixed(0)} rad/s`);
        }
        last = b;
      }
    }
    expect(leaps).toEqual([]);
    expect(seen.size).toBeGreaterThan(20);
  });
  it('one who walks and one who stands are never two alike', () => {
    const list = ['a', 'b'].map((id): Figure => ({ id, space: 'a', dress: 'peasant-19c' as Dress, pose: 'stand', at: [0, 0], turn: 0, note: {} } as unknown as Figure)), ways = list.map((f) => { const p = personOf(f, { belted: true }), h = stanceOf(f, p, { t: 5, gait: gaitAt(f, 5), look: quiet, me: 0 }); return JSON.stringify([h.stance.shift, h.stance.left, h.over.map((o) => o.gesture.right?.at)]); });
    expect(ways[0]).not.toBe(ways[1]);
    const p = buildPeople(list)!; p.update(3, 'a', new Set()); p.dispose();
  });
});
