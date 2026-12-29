/* H-53 (part 1), with F-44: each one's own bearing, and two short movements of the body — a start at a shot and a yawn
   (field3d/room/poses.ts, acts.ts; types/sandbox.ts `Bearing`, `flinch`, `yawn`). Nothing of it shows where the scene does not ask for it. */
import { describe, expect, it } from 'vitest';
import { busy, WAYS } from '../src/field3d/room/acts';
import { gaitAt } from '../src/field3d/room/gait';
import { personOf, stanceOf } from '../src/field3d/room/poses';
import type { Bearing, Figure } from '../src/types/sandbox';

const quiet = { yaw: 0, pitch: 0, chest: 0, hold: 0 };
const man = (id: string, dress: Figure['dress'], bearing?: Bearing): Figure => ({ id, at: [0, 0], pose: 'stand', dress, space: 'a', ...(bearing ? { bearing } : {}), note: { text: '', provenance: [], evidence: 'reconstruction' } }) as Figure;
const stand = (f: Figure, t: number, arms: 'order' | null = null) => stanceOf(f, personOf(f), { t, gait: gaitAt(f, t), look: quiet, me: 1 }, arms).stance;

describe('one\'s own bearing', () => {
  it('without the scene\'s word a person is who they were: nothing is added to the record or to the stance', () => {
    const f = man('sentry', 'grenadier-1812');
    expect('bearing' in personOf(f)).toBe(false);
    expect(personOf(f, { bearing: { stoop: 0.1 } }).bearing).toEqual({ stoop: 0.1 });
    /* a bearing of noughts stands as none does, to the last digit */
    const none = stand(f, 12.3), nought = stand(man('sentry', 'grenadier-1812', { stoop: 0, shoulders: 0, roll: 0, cock: 0, nod: 0, ease: 0 }), 12.3);
    for (const k of ['lean', 'stoop', 'roll', 'turn', 'shift', 'tilt', 'yaw', 'nod', 'cock', 'shrug', 'reach'] as const) expect(nought[k], k).toBe(none[k]);
  });

  it('the scene\'s word for its figure comes over a card\'s', () => {
    const p = personOf(man('a', 'general-1812', { roll: 0.03, stoop: 0.05 }), { bearing: { stoop: 0.2, shoulders: -0.01 } });
    expect(p.bearing).toEqual({ stoop: 0.05, shoulders: -0.01, roll: 0.03 });
  });

  it('the line of the shoulders, the head and the back are his own: each number is added as it is given', () => {
    for (const t of [0, 7.7, 31]) {
      const base = stand(man('g', 'grenadier-coat-1812'), t), own = stand(man('g', 'grenadier-coat-1812', { roll: 0.04, cock: -0.05, nod: -0.06, stoop: 0.07, shoulders: -0.008 }), t);
      expect(own.roll - base.roll).toBeCloseTo(0.04, 9); expect(own.cock - base.cock).toBeCloseTo(-0.05, 9); expect(own.nod - base.nod).toBeCloseTo(-0.06 - 0.1 * personOf(man('g', 'grenadier-coat-1812')).old * 0.07, 6);
      expect(own.stoop - base.stoop).toBeCloseTo(0.07, 9); expect(own.shrug - base.shrug).toBeCloseTo(-0.008, 9);
    }
  });

  it('a soldier at ease lets the square go: the weight goes from foot to foot as anyone\'s; on parade it hardly does', () => {
    const swing = (f: Figure): number => { let lo = 1, hi = -1; for (let t = 0; t < 60; t += 0.5) { const s = stand(f, t).shift; lo = Math.min(lo, s); hi = Math.max(hi, s); } return hi - lo; };
    const parade = swing(man('g', 'grenadier-coat-1812')), half = swing(man('g', 'grenadier-coat-1812', { ease: 0.5 })), eased = swing(man('g', 'grenadier-coat-1812', { ease: 1 }));
    expect(half).toBeGreaterThan(parade * 1.8); expect(eased).toBeGreaterThan(half * 1.3);
    /* one who was never drilled is not changed by the word */
    expect(swing(man('g', 'peasant-18c', { ease: 1 }))).toBe(swing(man('g', 'peasant-18c')));
    /* under arms the hand stays on the musket whatever the bearing */
    const a = stand(man('g', 'grenadier-coat-1812'), 3, 'order').right, b = stand(man('g', 'grenadier-coat-1812', { ease: 1, roll: 0.05 }), 3, 'order').right;
    expect(b).toEqual(a);
  });
});

describe('a start and a yawn', () => {
  const p = personOf(man('young', 'grenadier-coat-1812'));
  const weight = (t: number, way: 'flinch' | 'yawn'): number => WAYS[way]!(t, p, { seated: false }).reduce((a, l) => Math.max(a, l.gesture.body ? l.k : 0), 0);

  it('a start is there in a seventh of a second and gone in a second and a half; the head goes down between the shoulders', () => {
    expect(weight(0, 'flinch')).toBe(0); expect(weight(0.14, 'flinch')).toBeGreaterThan(0.95); expect(weight(0.3, 'flinch')).toBeGreaterThan(0.95);
    expect(weight(0.7, 'flinch')).toBeLessThan(0.75); expect(weight(1.3, 'flinch')).toBe(0);
    const g = WAYS.flinch!(0.2, p, { seated: false })[0]!.gesture;
    expect(g.body!.nod!).toBeLessThan(-0.2); expect(g.body!.shrug!).toBeGreaterThan(0.02); expect(g.right).toBeUndefined(); expect(g.left).toBeUndefined();
    /* no two start alike */
    const other = WAYS.flinch!(0.2, personOf(man('old', 'grenadier-coat-1812')), { seated: false })[0]!.gesture;
    expect(other.body!.nod).not.toBe(g.body!.nod);
    /* quick, and yet nothing snaps: it takes four frames of thirty a second to be there */
    for (let t = 0; t < 1.5; t += 1 / 30) expect(Math.abs(weight(t + 1 / 30, 'flinch') - weight(t, 'flinch'))).toBeLessThan(0.37);
  });

  it('a yawn takes its five seconds: the head back, the shoulders up, the left hand before the mouth — the right may hold a musket', () => {
    expect(weight(0, 'yawn')).toBe(0); expect(weight(2, 'yawn')).toBeGreaterThan(0.95); expect(weight(4.5, 'yawn')).toBe(0);
    const laid = WAYS.yawn!(2, p, { seated: false });
    expect(laid[0]!.gesture.body!.nod!).toBeGreaterThan(0.1); expect(laid[0]!.gesture.body!.shrug!).toBeGreaterThan(0.01);
    expect(laid[1]!.gesture.left).toBeDefined(); expect(laid[1]!.gesture.right).toBeUndefined(); expect(laid[1]!.k).toBeGreaterThan(0.95);
    for (let t = 0; t < 5; t += 1 / 30) expect(Math.abs(weight(t + 1 / 30, 'yawn') - weight(t, 'yawn'))).toBeLessThan(0.06);
  });

  it('as a doing of a figure the start is not slowed by the second a hand takes to its work', () => {
    const f = { ...man('young', 'grenadier-coat-1812'), does: [{ act: 'wait', note: { text: '', provenance: [], evidence: 'reconstruction' }, for: 8 }, { act: 'flinch', note: { text: '', provenance: [], evidence: 'reconstruction' }, for: 1.4 }] } as Figure;
    const at = busy([f], [personOf(f)], () => 1.5);
    let peak = 0, when = -1;
    for (let t = 0; t < 40; t += 1 / 60) { const n = at(0, t); if (n?.doing.act === 'flinch') { const k = n.k * (n.laid[0]?.k ?? 0); if (k > peak) { peak = k; when = t; } } }
    expect(peak).toBeGreaterThan(0.9);
    /* a sixth of a second after it began it is all there */
    let began = -1; for (let t = Math.max(0, when - 2); t < when; t += 1 / 60) { const n = at(0, t); if (n?.doing.act === 'flinch' && began < 0) began = t; }
    expect(when - began).toBeLessThan(0.36);
  });
});
