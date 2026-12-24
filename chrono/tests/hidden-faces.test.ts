/* R-17: the faces two boxes hide in each other are not drawn (field3d/room/fabric.ts, hiddenFaces): the seams of a wall laid in pieces
   show no hairline, and nothing that can be seen is taken away. */
import { describe, expect, it } from 'vitest';
import type { FabricPart } from '../src/types/sandbox';
import { hiddenFaces, partGeometry } from '../src/field3d/room/fabric';

const box = (x: number, y: number, z: number, w: number, h: number, d: number, extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material: 'plaster', ...extra });
const area = (r: number[][]) => r.reduce((a, [u0, u1, v0, v1]) => a + (u1! - u0!) * (v1! - v0!), 0);

describe('hidden faces', () => {
  it('a course laid on another: the top of the lower is gone, the underside of the upper keeps only its soffit over the opening', () => {
    /* a wall 6 m long with a door 0.9 m wide: two jambs up to 2.35 m and a whole course over them */
    const parts = [box(-1.725, 0, 0, 2.55, 2.35, 0.02), box(1.725, 0, 0, 2.55, 2.35, 0.02), box(0, 2.35, 0, 6, 1.65, 0.02)];
    const h = hiddenFaces(parts);
    expect(h.get(0)![3]).toEqual([]);                                  // the jamb's top: all inside
    expect(h.get(1)![3]).toEqual([]);
    expect(area(h.get(2)![2]!)).toBeCloseTo(0.9 * 0.02, 6);            // the course's underside: the door's head only
    /* the faces that are seen keep their whole area */
    expect(area(h.get(2)![5]!)).toBeCloseTo(6 * 1.65, 6);
    expect(h.get(0)![5]!.length).toBe(1);
    h.get(0)![5]![0]!.forEach((v, i) => expect(v).toBeCloseTo([-3, -0.45, 0, 2.35][i]!, 9));
  });
  it('a box that touches nothing is drawn as before; a turned, a glass and a rolled box are left alone', () => {
    const parts = [box(0, 0, 0, 1, 1, 1), box(1, 0, 0, 1, 1, 1, { turn: 30 }), box(-1, 0, 0, 1, 1, 1, { material: 'glass' }), box(0, 1, 0, 1, 1, 1, { roll: 20 } as Partial<FabricPart>)];
    expect(hiddenFaces(parts).size).toBe(0);
    expect(partGeometry(box(5, 0, 5, 1, 1, 1)).getAttribute('position').count).toBe(36);
  });
  it('a cut box faces outwards and keeps the attributes of every part', () => {
    const parts = [box(0, 0, 0, 2, 1, 1), box(1.5, 0, 0, 1, 1, 1)];
    const h = hiddenFaces(parts), g = partGeometry(parts[0]!, h.get(0));
    expect(g.getAttribute('position').count).toBe(30);                // five faces of six
    for (const k of ['position', 'normal', 'uv', 'color', 'glow']) expect(g.getAttribute(k), k).toBeTruthy();
    /* every triangle is wound to its normal */
    const p = g.getAttribute('position').array, n = g.getAttribute('normal').array;
    for (let t = 0; t < p.length; t += 9) {
      const e1 = [p[t + 3]! - p[t]!, p[t + 4]! - p[t + 1]!, p[t + 5]! - p[t + 2]!], e2 = [p[t + 6]! - p[t]!, p[t + 7]! - p[t + 1]!, p[t + 8]! - p[t + 2]!];
      const c = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
      expect(c[0]! * n[t]! + c[1]! * n[t + 1]! + c[2]! * n[t + 2]!).toBeGreaterThan(0);
    }
  });
});
