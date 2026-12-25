/* B-66: the crossing at Studyanka — its crowd breathes near the viewer, its horses are alive on the heights, the jam stands on the deck */
import { describe, expect, it } from 'vitest';
import { BREATHS, mouthsOf, nearest, PUFFS } from '../src/field3d/room/breath';
import { alive } from '../src/field3d/room/horse';
import { berezina1812 as scene } from '../src/data/eras/timemachine/berezina-1812';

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
});
