/* What the people of the 1:1 scenes are busy with (field3d/room/acts.ts, handthings.ts, board H-2): every doing named in the schema can be
   shown, a hand never leaps while it works or passes from one doing to the next, what is held is in the hand, and the scene's checks
   know a doing without a source or with somebody who is not there. */
import { describe, expect, it } from 'vitest';
import { checkScene } from '../src/core/sandbox';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { busy, WAYS } from '../src/field3d/room/acts';
import { gaitAt, LEG } from '../src/field3d/room/gait';
import { handThing } from '../src/field3d/room/handthings';
import { buildPeople } from '../src/field3d/room/people';
import { personOf } from '../src/field3d/room/poses';
import { BONE, bonesOf, hang, leaning, led, SHOULDER, upright, type Bones, type V3 } from '../src/field3d/room/skeleton';
import type { Act, Doing, Figure, Prop } from '../src/types/sandbox';

const note = { text: 'реконструкция', evidence: 'reconstruction', provenance: [] } as unknown as Doing['note'];
const figure = (id: string, does: Doing[], more: Partial<Figure> = {}): Figure => ({ id, space: 'a', dress: 'peasant-19c', pose: 'stand', at: [0, 0], turn: 0, note, does, ...more } as unknown as Figure);
const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const ACTS = Object.keys(WAYS) as Act[];
const still = { ankles: [[-LEG.ankleX, LEG.ankle, 0.01, 0], [LEG.ankleX, LEG.ankle, 0.01, 0]], yaws: [0, 0] } as const;

/** the bones of a standing figure at its doings */
function at(f: Figure): (t: number) => Bones {
  const p = personOf(f), now = busy([f], [p], () => 1.55), arm = hang({}), base = upright({ left: arm, right: arm });
  return (t) => {
    let st = base;
    const it = now(0, t), laid = (it?.laid ?? []).map((l) => ({ gesture: l.gesture, k: l.k * it!.k }));
    for (const { gesture, k } of laid) if (gesture.body) st = leaning(st, { ...st, ...Object.fromEntries(Object.entries(gesture.body).map(([key, v]) => [key, st[key as 'lean'] + v])) }, k);
    const b = bonesOf(st, still, 1, SHOULDER.man);
    for (const { gesture, k } of laid) { if (gesture.left) led(b, -1, gesture.left, k, 1, SHOULDER.man, st.shrug); if (gesture.right) led(b, 1, gesture.right, k, 1, SHOULDER.man, st.shrug); }
    return b;
  };
}

describe('the doings of the people', () => {
  it('a hand at work moves as a hand does, and passes from one doing to the next without a leap', () => {
    const leaps: string[] = [];
    for (const [i, act] of ACTS.entries()) {
      const next = ACTS[(i + 7) % ACTS.length]!, bones = at(figure(`one-${i}`, [{ act, note, for: 9 }, { act: next, note, for: 7 }]));
      let last: Bones | null = null;
      for (let n = 0; n < 30 * 30; n++) {
        const b = bones(n / 30);
        if (last) for (const j of [BONE.head, BONE.handL, BONE.handR]) { const v = far(b.t[j]!, last.t[j]!) * 30; if (!(v < 4.2)) leaps.push(`${act} → ${next}, bone ${j}, ${(n / 30).toFixed(2)} s: ${v.toFixed(1)} m/s`); }
        last = b;
      }
    }
    expect(leaps).toEqual([]);
  });
  it('a doing is the same whenever one looks: a function of the scene’s time', () => {
    const f = figure('same', [{ act: 'smoke', note }, { act: 'talk', note }]), a = at(f), b = at(f);
    for (const t of [61, 3, 200.5]) a(t);
    expect(a(77).t).toEqual(b(77).t);
  });
  it('every thing for the hand has a form of its own, within reach of the hand', () => {
    const things: Prop[] = ['cigarette', 'pipe', 'cup', 'glass', 'spoon', 'bread', 'pen', 'coins', 'knife', 'hammer', 'broom', 'poker', 'receiver', 'cap', 'needle', 'tray', 'book', 'paper', 'newspaper', 'icon', 'accordion', 'flag', 'portrait'];
    for (const what of things) {
      const parts = handThing(what, [0.23, 0.83, 0]);
      expect(parts.length, what).toBeGreaterThan(0);
      for (const h of parts) { h.g.computeBoundingBox(); const c = h.g.boundingBox!; expect([c.min.x, c.min.y, c.min.z, c.max.x, c.max.y, c.max.z].every(Number.isFinite), what).toBe(true); h.g.dispose(); }
      expect(Math.min(...parts.map((h) => { const c = h.g.boundingBox!; return Math.min(...(h.on === 'chest' ? [0, 0] : [h.on === 'right' ? c.min.x - 0.23 : -0.23 - c.max.x]).map((x) => Math.max(0, x))); })), what).toBeLessThan(0.12);
    }
  });
  it('a figure is built with all it does, dressed for the winter', () => {
    const p = buildPeople([figure('f', [{ act: 'read', note }, { act: 'smoke', note }], { wears: { coat: 'tulup', hat: 'lamb', hands: 'mittens', feet: 'valenki', sash: 0x7a2a22 } }), figure('g', [{ act: 'link', note }], { at: [1, 0] })])!;
    expect(p).toBeTruthy(); p.update(12, 'a', new Set()); p.dispose();
  });
  it('one who walks still walks', () => { const f = figure('w', [{ act: 'carry', note }], { pose: 'walk', path: [[0, 0], [0, 4]] } as Partial<Figure>); expect(gaitAt(f, 3)).toBeTruthy(); });
});

describe('the checks of a scene', () => {
  it('know a doing without a source, too short, or with somebody who is not there', async () => {
    const scene = structuredClone(await ROOM_SCENES['zurich-1917']!()), one = scene.people![0]!;
    const says = (does: Doing[]): string[] => { one.does = does; return checkScene(scene, 'draft').map((e) => JSON.stringify(e)).filter((e) => e.includes('.does.')); };
    expect(says([{ act: 'read', note }])).toEqual([]);
    expect(says([{ act: 'read', note: { ...note, evidence: 'confirmed', provenance: [] } }]).join()).toContain('без источника');
    expect(says([{ act: 'talk', note, with: 'nobody' }]).join()).toContain('nobody');
    expect(says([{ act: 'read', note, for: 1 }]).join()).toContain('короче');
  });
});
