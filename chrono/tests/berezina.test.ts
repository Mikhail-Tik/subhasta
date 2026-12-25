/* B-66: the crossing at Studyanka — its crowd breathes near the viewer, its horses are alive on the heights, the jam stands on the deck */
import { describe, expect, it } from 'vitest';
import { BREATHS, mouthsOf, nearest, PUFFS } from '../src/field3d/room/breath';
import { alive } from '../src/field3d/room/horse';
import { berezina1812 as scene } from '../src/data/eras/timemachine/berezina-1812';
import { berezina as tales } from '../src/data/stories/berezina-1812';

describe('the crossing at Studyanka', () => {
  it('keeps the breath of everyone near the bridge within one draw', () => {
    const all = mouthsOf(scene), { mouths } = nearest(scene, all, []);
    expect(mouths.reduce((n, m) => n + PUFFS[m.kind], 0)).toBeLessThanOrEqual(BREATHS);
    const eye = scene.spaces.find((s) => s.id === 'bank')!.eye;
    const near = all.filter((m) => { const p = m.at(0); return Math.hypot(p.x - eye[0], p.z - eye[2]) < 40; });
    expect(near.length).toBeGreaterThan(150);
    for (const m of near) expect(mouths).toContain(m);
  });
  it('has living horses at the Russian battery, not bronze ones', () => {
    const battery = scene.spaces.find((s) => s.id === 'battery')!;
    const there = (scene.clutter ?? []).filter((c) => c.kind === 'horse').flatMap((c) => c.at).filter(([x, z]) => x > battery.bounds[0] - 30 && z > battery.bounds[2] - 30);
    expect(there.length).toBeGreaterThan(0);
    for (const [, , , y = 0] of there) expect(alive(y)).toBe(true);
  });
  it('leaves the small stories room in the crowd, and sets the eye down where the first look reaches them', () => {
    const tellers = (tales.people ?? []).filter((f) => f.space === 'bank'), crowd = (scene.clutter ?? []).filter((c) => c.kind === 'stander').flatMap((c) => c.at);
    for (const f of tellers) for (const [x, z] of crowd) expect(Math.hypot(x - f.at[0], z - f.at[1]), f.id).toBeGreaterThan(0.8);
    const bank = scene.spaces.find((s) => s.id === 'bank')!, [ex, , ez] = bank.eye, [ax, , az] = bank.aim, ahead = Math.atan2(az - ez, ax - ex);
    const seen = tellers.filter((f) => { const d = Math.atan2(f.at[1] - ez, f.at[0] - ex) - ahead; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < (40 * Math.PI) / 180; });
    expect(seen.length).toBeGreaterThanOrEqual(3);
  });
});
