/* BOARD V-8 — the mouths of those who sing and speak: open on the syllables, shut between the phrases and with everyone else. */
import { describe, expect, it } from 'vitest';
import type { Figure } from '../src/types/sandbox';
import type { Now } from '../src/field3d/room/acts';
import { LIP_DROP, mouth } from '../src/field3d/room/figure';
import { mouthAt } from '../src/field3d/room/people';

const man = (pose: Figure['pose'] = 'stand'): Figure => ({ id: 'x/man', space: 's', dress: 'peasant-19c', pose, at: [0, 0], note: { text: '', provenance: [], evidence: 'reconstruction', basis: '' } });
const at = (act: string, k = 1): Now => ({ doing: { act, note: man().note }, n: 0, k, laid: [], look: null }) as unknown as Now;
const over = (f: (t: number) => number, s = 60): number[] => Array.from({ length: s * 30 }, (_, i) => f(i / 30));

describe('mouths', () => {
  it('are shut in those who are silent, listen or work', () => {
    for (const now of [null, at('listen'), at('mend'), at('wait')]) expect(Math.max(...over((t) => mouthAt(man(), t, now, 3)))).toBe(0);
  });
  it('open on the syllables of one who speaks and rest between the phrases, without a jump', () => {
    const open = over((t) => mouthAt(man(), t, at('talk'), 3));
    expect(Math.max(...open)).toBeGreaterThan(0.5); expect(Math.max(...open)).toBeLessThanOrEqual(1);
    const shut = open.filter((x) => x === 0).length / open.length;
    expect(shut).toBeGreaterThan(0.1); expect(shut).toBeLessThan(0.6);
    for (let i = 1; i < open.length; i++) expect(Math.abs(open[i]! - open[i - 1]!)).toBeLessThan(0.4);
    expect(Math.max(...over((t) => mouthAt(man(), t, at('talk', 0.2), 3)))).toBeLessThan(0.2);
  });
  it('are not two in one step, and are the same at a second however it is reached', () => {
    const a = over((t) => mouthAt(man(), t, at('shout'), 3)), b = over((t) => mouthAt(man(), t, at('shout'), 5.2));
    expect(a.reduce((s, x, i) => s + Math.abs(x - b[i]!), 0) / a.length).toBeGreaterThan(0.1);
    expect(mouthAt(man('talk'), 41.7, null, 3)).toBe(mouthAt(man('talk'), 41.7, null, 3));
  });
  it('the lower lip goes down with the face, the upper stays; at the corners nothing moves', () => {
    const [line, upper, lower] = mouth({ jaw: 1, nose: 1, brow: 1, long: 1 }) as [never, never, never] as unknown as { userData: { lip?: Float32Array; lipZ?: Float32Array } }[];
    expect(upper!.userData.lip).toBeUndefined();
    for (const g of [line!, lower!]) { const w = [...g.userData.lip!]; expect(Math.max(...w)).toBeGreaterThan(0.95); expect(Math.min(...w)).toBeLessThan(0.6); for (const z of g.userData.lipZ!) expect(Math.abs(z)).toBeLessThan(0.02); }
    expect(LIP_DROP).toBeLessThan(0.02);
  });
});
