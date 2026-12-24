/* The crowd of the 1:1 scenes in movement (field3d/room/company.ts, board L-55): companies that talk in turn and look at whoever speaks,
   heads that turn at a noise in a wave, feet that step and do not slide, limbs that hold together, nothing that jumps; all of it a function
   of the second. */

import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { buildCompany, CELL, type Company } from '../src/field3d/room/company';
import { ASIDE_LASTS, gaitAt, LEG, mannerOf, placeAt, shiftAt, sidesteps, yielding, type Gait, type Shift } from '../src/field3d/room/gait';
import { buildPeople, inScene } from '../src/field3d/room/people';
import { postOf } from '../src/field3d/room/who';
import { createHeed, heeded, heedIn } from '../src/field3d/room/heed';
import { BONES, BONES_GLSL, JOINT, SHOULDER } from '../src/field3d/room/skeleton';
import { between, bookOf, buildThrong, companyOf, FULL, HALF, throngOf } from '../src/field3d/room/throng';
import type { Figure } from '../src/types/sandbox';

const all = await Promise.all(Object.entries(ROOM_SCENES).map(async ([id, load]) => ({ ...(await load()), key: id })));
const crowds = all.filter((s) => throngOf(s).souls.length).map((s) => ({ s, c: companyOf(s), q: companyOf(s).souls }));
const some = (n: number, count: number): number[] => Array.from({ length: Math.min(n, count) }, (_, k) => Math.floor((k * count) / Math.min(n, count)));
const cell = (c: Company, i: number, t: number): Float32Array => { const a = new Float32Array(CELL); c.write(i, t, a, 0); return a; };
const place = (a: Float32Array, bone: number): [number, number, number] => [a[8 * bone + 4]!, a[8 * bone + 5]!, a[8 * bone + 6]!];
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
/** which way the head looks, from the soul's own front */
const faces = (a: Float32Array): number => { const o = 16, [x, y, z, w] = [a[o]!, a[o + 1]!, a[o + 2]!, a[o + 3]!]; return Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) + a[8 * BONES + 3]!; };
const angle = (a: number, b: number): number => Math.atan2(Math.sin(b - a), Math.cos(b - a));

describe('the crowd in movement', () => {
  it('is the same at a second however it is reached', () => {
    for (const { s, c, q } of crowds.slice(0, 4)) {
      const { souls, makes } = throngOf(s), again = buildCompany(s, souls, makes, { cold: false, spaceOf: () => null }), other = buildCompany(s, souls, makes, { cold: false, spaceOf: () => null });
      for (const i of some(12, q.length)) { const a = cell(c, i, 40.3); for (const t of [90, 3, 41, 200.7]) c.write(i, t, new Float32Array(CELL), 0); expect(cell(c, i, 40.3)).toEqual(a);
        for (const t of [7, 8, 9, 60]) cell(other, i, t); expect(cell(other, i, 33)).toEqual(cell(again, i, 33)); }
    }
  });

  it('leaves the authored places as they are and moves nobody by more than a step', () => {
    for (const { s, q } of crowds) throngOf(s).souls.forEach((a, i) => { const b = q[i]!; expect(Math.hypot(a.x - b.x, a.z - b.z), s.key).toBeLessThan(0.45); expect(b.make).toBe(a.make); expect(b.turn).toBe(a.turn); });
  });

  it('stands together in twos, threes and fours, near and in one room', () => {
    let together = 0, count = 0;
    for (const { s, c, q } of crowds) {
      const seen = new Set<number>(); expect(c.souls.length).toBe(throngOf(s).souls.length);
      for (const g of c.groups) {
        expect(g.length).toBeLessThanOrEqual(4);
        for (const i of g) { expect(seen.has(i), s.key).toBe(false); seen.add(i); expect(q[i]!.sit).toBe(q[g[0]!]!.sit); for (const j of g) expect(Math.hypot(q[i]!.x - q[j]!.x, q[i]!.z - q[j]!.z), s.key).toBeLessThan(2.6); }
        if (g.length > 1) together += g.length;
      }
      expect(seen.size).toBe(q.length); count += q.length;
    }
    expect(together / count).toBeGreaterThan(0.4);
  });

  it('talks one at a time, and the others look at the one who speaks', () => {
    let listens = 0, looks = 0, turns = 0;
    for (const { c, q } of crowds) for (const g of c.groups.filter((h) => h.length > 1 && !q[h[0]!]!.sit).slice(0, 30)) {
      const spoke = new Set<number>();
      for (let t = 5; t < 120; t += 1.7) {
        const says = g.map((i) => c.talk(i, t));
        if (!says[0]) { expect(says.every((x) => !x)).toBe(true); continue; }
        expect(says.filter((x) => x!.speaks).length).toBe(1);
        const by = g[says.findIndex((x) => x!.speaks)]!; spoke.add(by);
        for (const i of g) if (i !== by) {
          expect(c.talk(i, t)!.to).toBe(by);
          if (c.act(i, t)) continue;
          const a = q[i]!, b = q[by]!, to = angle(a.turn, Math.atan2(a.x - b.x, a.z - b.z));
          listens++; if (Math.abs(angle(faces(cell(c, i, t)), to)) < 0.6) looks++;
        }
      }
      if (spoke.size > 1) turns++;
    }
    expect(listens).toBeGreaterThan(2000); expect(looks / listens).toBeGreaterThan(0.7); expect(turns).toBeGreaterThan(100);
  });

  it('turns its heads to a noise as a wave: the nearest first, not all, and each after a wait of its own', () => {
    const near: number[] = [], away: number[] = []; let heard = 0, about = 0;
    for (const { c, q } of crowds.filter((x) => x.q.length > 100)) for (const space of [null, ...new Set(all.flatMap((s) => s.spaces.map((p) => p.id)))]) for (let n = 1; n < 5; n++) {
      const e = c.stir(space, n);
      if (!e) continue;
      q.forEach((s, i) => {
        const d = Math.hypot(s.x - e.x, s.z - e.z);
        if (d < 1.5 || d > 14 || i % 3 || s.sit) return;
        const to = angle(s.turn, Math.atan2(s.x - e.x, s.z - e.z)), off = (t: number): number => Math.abs(angle(faces(cell(c, i, t)), to));
        if (off(e.at) < 0.7 || Math.abs(to) > 1.5) return;
        about++;
        for (let u = 0; u < 3.6; u += 0.1) if (off(e.at + u) < 0.45) { heard++; (d < 5 ? near : d > 9 ? away : []).push(u); break; }
      });
    }
    const mean = (a: number[]): number => a.reduce((x, y) => x + y, 0) / a.length, m = mean(near);
    expect(about).toBeGreaterThan(150); expect(heard / about).toBeGreaterThan(0.25); expect(heard / about).toBeLessThan(0.95);
    expect(mean(away) - m).toBeGreaterThan(0.3); expect(Math.sqrt(mean(near.map((x) => (x - m) ** 2)))).toBeGreaterThan(0.12);
  });

  it('keeps every limb whole: the sleeve does not part at the elbow, nor the leg at the knee', () => {
    const arm = [Math.hypot(JOINT.elbowOut, JOINT.elbow - JOINT.shoulder, JOINT.elbowZ), Math.hypot(JOINT.wristOut - JOINT.elbowOut, JOINT.wrist - JOINT.elbow, JOINT.wristZ - JOINT.elbowZ)];
    const leg = [Math.hypot(LEG.hipX * 0.08, LEG.hip - LEG.knee, 0.005), Math.hypot(LEG.hipX * 0.92 - LEG.ankleX, LEG.knee - LEG.ankle, 0.005)];
    expect(SHOULDER.man).toBeGreaterThan(SHOULDER.woman);
    for (const { s, c, q } of crowds) for (const i of some(24, q.length)) for (const t of [4, 17.3, 51, 88.8]) {
      const a = cell(c, i, t);
      expect(a.every(Number.isFinite), `${s.key} ${i}`).toBe(true);
      for (const k of [3, 6]) { expect(Math.abs(far(place(a, k), place(a, k + 1)) - arm[0]!), `${s.key} ${i}`).toBeLessThan(0.004); expect(Math.abs(far(place(a, k + 1), place(a, k + 2)) - arm[1]!), `${s.key} ${i}`).toBeLessThan(0.004); }
      for (const k of [9, 12]) { expect(Math.abs(far(place(a, k), place(a, k + 1)) - leg[0]!), `${s.key} ${i} thigh`).toBeLessThan(0.004); expect(Math.abs(far(place(a, k + 1), place(a, k + 2)) - leg[1]!), `${s.key} ${i} shin`).toBeLessThan(0.006); }
    }
  });

  it('steps with one foot at a time: the other bears and does not slide', () => {
    let steps = 0;
    for (const { s, c, q } of crowds) for (const i of some(10, q.length).filter((j) => !q[j]!.sit)) {
      const sole = (t: number, f: number): [number, number, number] => { const p = c.footing(i, t), a = p.ankles[f]!, y = p.yaw, pitch = a[3], fore = 0.125 - 0.125 * Math.cos(pitch) + LEG.ankle * Math.sin(pitch), w = p.yaws[f]! + y;
        return [p.x + Math.cos(y) * a[0] + Math.sin(y) * a[2] + Math.sin(w) * fore, a[1] - 0.125 * Math.sin(pitch) - LEG.ankle * Math.cos(pitch), p.z - Math.sin(y) * a[0] + Math.cos(y) * a[2] + Math.cos(w) * fore]; };
      let was = [sole(10, 0), sole(10, 1)];
      for (let t = 10; t < 70; t += 1 / 20) {
        const now = [sole(t, 0), sole(t, 1)];
        expect(Math.min(now[0]![1], now[1]![1]), `${s.key} ${i} at ${t.toFixed(2)}: both in the air`).toBeLessThan(0.006);
        for (const f of [0, 1]) { const d = Math.hypot(now[f]![0] - was[f]![0], now[f]![2] - was[f]![2]); if (now[f]![1] < 0.002 && was[f]![1] < 0.002) expect(d, `${s.key} ${i} at ${t.toFixed(2)}: slides`).toBeLessThan(0.012); else if (d > 0.01) steps++; }
        was = now;
      }
    }
    expect(steps).toBeGreaterThan(500);
  });

  it('never jumps: a head and a hand go no faster than a living one', () => {
    const over: string[] = [];
    /* the eye sees them at moments a tenth of a second apart, led one into the next (throng.ts) */
    for (const { s, c, q } of crowds) for (const i of some(16, q.length)) {
      let a = cell(c, i, 20);
      for (let t = 20.1; t < 80; t += 0.1) {
        const b = cell(c, i, t), turn = Math.abs(angle(faces(a), faces(b))) / 0.1, hand = Math.max(far(place(a, 5), place(b, 5)), far(place(a, 8), place(b, 8))) / 0.1;
        if (turn > 7 || hand > 3.6) over.push(`${s.key} ${i} at ${t.toFixed(2)}: head ${turn.toFixed(1)} rad/s, hand ${hand.toFixed(1)} m/s; act ${JSON.stringify(c.act(i, t))}, talk ${JSON.stringify(c.talk(i, t))}`);
        a = b;
      }
    }
    expect(over).toEqual([]);
  });

  it('takes up what the living beside it do, a part of it and not at once', () => {
    const did = new Set<string>(); let most = 0;
    for (const { c, q } of crowds) for (let t = 0; t < 80; t += 4) { let now = 0; q.forEach((_, i) => { const a = i % 2 ? null : c.act(i, t); if (a) { did.add(a.act); expect(a.k).toBeGreaterThan(0); expect(a.k).toBeLessThanOrEqual(1); now++; } }); most = Math.max(most, now / q.length); }
    for (const a of ['sing', 'applaud', 'shout', 'listen', 'cross-self']) expect([...did]).toContain(a);
    expect(most).toBeLessThan(0.5);
  });

  it('kneels and sits on the ground itself where the scene has the crowd low', () => {
    const palace = crowds.find((x) => x.s.key === 'winter-palace-1914')!, camp = crowds.find((x) => x.s.key === 'khodynka-1896')!;
    const low = palace.q.flatMap((s, i) => (s.sit ? [i] : [])); expect(low.length).toBe(330);
    for (const i of some(20, low.length).map((k) => low[k]!)) { expect(palace.q[i]!.y).toBe(0); const a = cell(palace.c, i, 9); for (const k of [10, 13]) { const [, y] = place(a, k); expect(y).toBeGreaterThan(0.02); expect(y).toBeLessThan(0.12); } }
    const sat = camp.q.flatMap((s, i) => (s.sit && s.y === 0 ? [i] : [])); expect(sat.length).toBeGreaterThan(60);
    for (const i of some(30, sat.length).map((k) => sat[k]!)) { const a = cell(camp.c, i, 9); expect(place(a, 0)[1]).toBeLessThan(0.2); for (const k of [10, 11, 13, 14]) expect(place(a, k)[1]).toBeGreaterThan(0.03); }
  });

  it('answers whoever comes near when it is told how', () => {
    const { s, c, q } = crowds.find((x) => x.s.key === 'bloody-sunday-1905')!, i = q.findIndex((p, j) => !p.sit && !c.act(j, 30)), before = cell(c, i, 30);
    let asked: Figure | null = null;
    c.notice((f, own, t) => { asked = f; expect(t).toBe(30); return { ...own, yaw: 1.1, pitch: 0, chest: 0.2, hold: 1 }; });
    expect(cell(c, i, 30)).toEqual(before); expect(asked).toBe(null);
    const after = new Float32Array(CELL); c.write(i, 30, after, 0, true); c.notice(heeded);
    expect(asked!.at).toEqual([q[i]!.x, q[i]!.z]); expect(s.spaces.some((p) => p.id === asked!.space)).toBe(true);
    expect(angle(after[8 * BONES + 3]!, faces(after))).toBeGreaterThan(0.8); expect(cell(c, i, 30)).toEqual(before);
  });

  it('notices whoever walks up to it, as the living do (heed.ts)', () => {
    const { s, c, q } = crowds.find((x) => x.s.key === 'bloody-sunday-1905')!, out = new Float32Array(CELL); let turned = 0, tried = 0;
    for (let i = 0; i < q.length && tried < 25; i++) {
      if (q[i]!.sit || [20, 22, 24, 26].some((t) => c.act(i, t))) continue;
      tried++;
      const p = c.footing(i, 24), way = q[i]!.turn + p.yaw + 0.9, at = { x: q[i]!.x - 1.6 * Math.sin(way), z: q[i]!.z - 1.6 * Math.cos(way) };
      const heed = createHeed({ armed: () => false, named: () => false, seat: 0.345 }); heedIn(heed); heed.see({ ...at, space: s.spaces.find((v) => v.kind !== 'interior')!.id, open: new Set(s.spaces.map((v) => v.id)), afoot: true });
      let near = 9; for (let t = 20; t < 25; t += 0.1) { c.write(i, t, out, 0, true); near = Math.min(near, Math.abs(angle(q[i]!.turn + faces(out), Math.atan2(q[i]!.x - at.x, q[i]!.z - at.z)))); }
      heedIn(null); if (near < 0.35) turned++;
    }
    expect(tried).toBe(25); expect(turned).toBeGreaterThan(17);
  });

  it('lies in one texture the shader reads as the living read theirs', () => {
    /* throng.ts puts its own reading in the place of this line */
    expect(BONES_GLSL).toContain('vec4 boneAt(int f, int i) { return texelFetch(uBones, ivec2(i, f), 0); }');
    const { s, c, q } = crowds.find((x) => x.s.key === 'tauride-february-1917')!, slots = Math.min(q.length, FULL + HALF), book = bookOf(s, slots), data = book.texture.image.data as Float32Array;
    expect(book.company).toBe(c); expect(new Set(q.map((_, i) => book.cell(i))).size).toBe(q.length);
    for (const i of some(9, q.length)) expect(book.cell(i)).toBeGreaterThanOrEqual(slots);
    const list = [3, 40, 77].map((i, k) => ({ i, quick: k === 0 }));
    book.near(list, [5]); book.update(31.37);
    /* those near stand where the second has them, those far between the moment before it and the next */
    list.forEach(({ i }, k) => { const a = data.subarray(CELL * k, CELL * (k + 1)), b = cell(c, i, 31.37); for (const n of [0, 1, 2, 5, 8]) expect(far(place(a as Float32Array, n), place(b, n)), `${i} bone ${n}`).toBeLessThan(0.02); });
    for (const i of [5, 200, 600]) { const o = CELL * book.cell(i), t0 = data[o + 8 * BONES + 6]!, t1 = data[o + CELL + 8 * BONES + 6]!; expect(t0).toBeLessThanOrEqual(31.37); expect(t1).toBeGreaterThan(31.37); const b = cell(c, i, t0); for (let k = 0; k < CELL; k++) expect(Math.abs(data[o + k]! - b[k]!)).toBeLessThan(1e-3); }
    const whole = data.slice(); book.update(99); book.update(31.37);
    /* the same second, the same book — but for a seek's rounding of a moment's own second */
    let worst = 0; for (let k = 0; k < whole.length; k++) worst = Math.max(worst, Math.abs(whole[k]! - data[k]!)); expect(worst).toBeLessThan(1e-4);
  });

  it('is led between two moments without losing the length of a turn', () => {
    const { c } = crowds[0]!, a = cell(c, 0, 5), b = cell(c, 0, 5.2), o = new Float32Array(CELL); between(a, b, 0.4, o, 0);
    for (let j = 0; j < BONES; j++) expect(Math.hypot(...o.subarray(8 * j, 8 * j + 4))).toBeCloseTo(1, 5);
    between(a, b, 0, o, 0); expect(far(place(o, 5), place(a, 5))).toBeLessThan(1e-6);
  });

  it('adds nobody and no draw', () => {
    const { s, q } = crowds.find((x) => x.s.key === 'khodynka-1896')!, t = buildThrong(s)!; expect(t.draws).toBe(4); t.update(3, { x: q[0]!.x, y: 1.6, z: q[0]!.z }); expect(t.triangles()).toBeLessThan(1.2e6); t.dispose();
  });
});

describe('the manner of a walk', () => {
  const as = (o: Partial<Figure>): Figure => ({ id: 'a', space: '', dress: 'suit-1917', pose: 'walk', at: [0, 0], ...o }) as Figure;
  it('goes by the years, the build, the dress and the load', () => {
    const old = mannerOf(as({ id: 'kutuzov', dress: 'general-1812' })), young = mannerOf(as({ id: 'ermolov', dress: 'general-1812' }));
    expect(old.pace).toBeLessThan(young.pace * 0.9); expect(old.step).toBeLessThan(young.step); expect(old.sway).toBeGreaterThan(young.sway);
    expect(mannerOf(as({ dress: 'gown-19c' })).step).toBeLessThan(mannerOf(as({})).step);
    expect(mannerOf(as({ pose: 'carry' })).pace).toBeLessThan(mannerOf(as({})).pace);
  });
  it('is everyone’s own', () => {
    const walkers = all.flatMap((s) => (s.people ?? []).filter((f) => f.path?.length && (f.pose === 'walk' || f.pose === 'carry'))), ways = new Set(walkers.map((f) => { const m = mannerOf(f); return [m.pace, m.step, m.out].map((v) => v.toFixed(2)).join(); }));
    expect(walkers.length).toBeGreaterThan(40); expect(ways.size / new Set(walkers.map((f) => f.id)).size).toBeGreaterThan(0.85);
  });
  it('makes way with two steps: one foot bears while the other goes, and the way back is the same', () => {
    const f = as({ pose: 'stand', turn: 40, height: 1.75 }), from = { x: 0, z: 0 }, to = { x: 0.35, z: -0.2 };
    /* a second at which the feet are at rest by themselves */
    const T = [...Array(40).keys()].map((n) => 20 + n / 2).find((t) => gaitAt(f, t).feet.every((p) => p.planted))!; let was = gaitAt(f, T, { from, to, u: 0 }), body = 0, steps = 0;
    for (let u = 0; u <= ASIDE_LASTS + 0.1; u += 1 / 60) {
      const g = gaitAt(f, T, { from, to, u });
      expect(g.feet.some((p) => p.planted), `${u}`).toBe(true);
      for (const n of [0, 1] as const) { const d = Math.hypot(g.feet[n].x - was.feet[n].x, g.feet[n].z - was.feet[n].z); if (g.feet[n].planted && was.feet[n].planted) expect(d).toBeLessThan(1e-4); else steps++; }
      body = Math.max(body, Math.hypot(g.x - was.x, g.z - was.z) * 60); expect(g.dip).toBeLessThan(0.12); was = g;
    }
    const home = gaitAt(f, T); expect(was.x - home.x).toBeCloseTo(0.35, 6); expect(was.feet[1].z - home.feet[1].z).toBeCloseTo(-0.2, 6); expect(steps).toBeGreaterThan(30); expect(body).toBeLessThan(0.9);
    expect(gaitAt(f, T, { from, to: from, u: 0.4 })).toEqual(home); expect(sidesteps({ from: to, to: from, u: 9 }, 0).body).toEqual(from);
  });

  /** a figure asked to make way for a while: the marks of its feet at 60 frames a second */
  const asked = (f: Figure, from: number, dx: number, dz: number, stay: number): { t: number; g: Gait; s: Shift }[] => {
    const out: { t: number; g: Gait; s: Shift }[] = []; let ask: { dx: number; dz: number; back: number | null } | null = null; yielding.of = () => ask;
    try { for (let t = from; t < from + stay + 6; t += 1 / 60) { ask = t < from + 0.5 || t > from + stay + 1.2 ? null : { dx, dz, back: t > from + stay ? from + stay : null }; const g = gaitAt(f, t); out.push({ t, g, s: shiftAt(f.id, t, g.heading) }); } }
    finally { yielding.of = null; gaitAt(f, 0); }
    return out;
  };
  it('whoever stands or walks makes way when asked and comes back; a foot on the ground does not slide', () => {
    const some = all.flatMap((s) => inScene(s.id, s.people ?? [])).filter((f) => f.pose === 'stand' || (f.pose === 'walk' && f.path?.length)).filter((_, i) => i % 9 === 0); let went = 0, slid = 0, both = 0, n = 0, deep = 0;
    for (const f of some) for (const T of [31, 44.3]) {
      const film = asked(f, T, 0.42, -0.42, 3.4), plain = film.map((x) => gaitAt(f, x.t));
      if (film.some((x) => Math.hypot(x.s.x - 0.42, x.s.z + 0.42) < 1e-6)) went++;
      expect(film[0]!.g).toEqual(plain[0]); expect(film[film.length - 1]!.g, f.id).toEqual(plain[plain.length - 1]);
      for (let i = 1; i < film.length; i++) { const a = film[i - 1]!.g, b = film[i]!.g; n++; deep = Math.max(deep, b.dip - plain[i]!.dip); if (!b.feet.some((p) => p.planted) && plain[i]!.feet.some((p) => p.planted)) both++; for (const k of [0, 1] as const) if (a.feet[k].planted && b.feet[k].planted) slid = Math.max(slid, Math.hypot(a.feet[k].x - b.feet[k].x, a.feet[k].z - b.feet[k].z)); }
    }
    expect(some.length).toBeGreaterThan(30); expect(went / some.length / 2).toBeGreaterThan(0.95); expect(slid).toBeLessThan(0.004); expect(both / n).toBeLessThan(0.001); expect(deep).toBeLessThan(0.2);
  });
  it('one of the crowd makes way too, never onto another; far from the eye nothing changes', () => {
    const { s, c, q } = crowds.find((x) => x.s.key === 'bloody-sunday-1905')!, a = new Float32Array(CELL), b = new Float32Array(CELL); let went = 0, tried = 0;
    for (let i = 0; i < q.length && tried < 30; i++) {
      if (q[i]!.sit) continue;
      tried++; let ask: { dx: number; dz: number; back: number | null } | null = null; yielding.of = (id) => (id === `${s.id}/soul-${i}` ? ask : null);
      const home = (t: number): [number, number] => { const p = c.footing(i, t); return [p.x, p.z]; };
      let far = 0;
      for (let t = 40; t < 52; t += 0.1) { ask = t < 41 || t > 47.2 ? null : { dx: 0.5, dz: 0, back: t > 46 ? 46 : null }; c.write(i, t, a, 0, true); const [x, z] = home(t), d = Math.hypot(a[CELL - 4]! - x, a[CELL - 3]! - z) * q[i]!.tall; if (d > far) { far = d; if (d > 0.45) for (const j of q) if (j !== q[i]) expect(Math.hypot(j.x - q[i]!.x - 0.5, j.z - q[i]!.z)).toBeGreaterThan(0.2); } }
      c.write(i, 45, b, 0); yielding.of = null; c.write(i, 51.95, a, 0, true); c.write(i, 51.95, b, 0); expect(a).toEqual(b);
      if (Math.abs(far - 0.5) < 0.01) went++; else expect(far).toBeLessThan(0.01);
    }
    expect(went).toBeGreaterThan(15);
  });
  it('a touch finds one where one is seen: the walk of the figure drawn, and the step aside', () => {
    const s = all.find((x) => (x.people ?? []).some((f) => f.path?.length && f.pose === 'walk'))!, i = s.people!.findIndex((f) => f.path?.length && f.pose === 'walk'), f = s.people![i]!; buildPeople(s.people!, { scene: s.id, year: s.year });
    const seen = inScene(s.id, [f])[0]!; for (const t of [3, 17.5, 60]) { const p = postOf(f, t), q = placeAt(seen, t); expect([p.x, p.z]).toEqual([q.x, q.z]); }
  });
});
