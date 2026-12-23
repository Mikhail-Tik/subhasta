/* The gun of the fields and its limber (field3d/geometry.ts gun): the barrel by the package's table, wheels that roll on the ground about
   the centres the shader turns them by, the limber clear of the recoil, and the faces it may cost. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { B, GUN, gun, LIMBER, P } from '../src/field3d/geometry';

interface Spec { what: string; value: string }
const table = JSON.parse(readFileSync('src/data/eras/1812/equipment.generated.json', 'utf8')) as Record<string, unknown>;
const pieces = (Array.isArray(table) ? table : Object.values(table).find(Array.isArray)) as { id: string; specs: Spec[] }[];
const spec = (id: string, what: string): number => {
  const v = pieces.find((x) => x.id === id)!.specs.find((s) => s.what === what)!.value;
  return v.includes('½') ? Number(v.replace('½', '')) + 0.5 : Number(v.replace(',', '.'));
};
type Dot = { x: number; y: number; z: number; bone: number; part: number };
const dots = (g: ReturnType<typeof gun>): Dot[] => {
  const p = g.getAttribute('position'), b = g.getAttribute('bone'), q = g.getAttribute('part');
  return Array.from({ length: p.count }, (_, i) => ({ x: p.getX(i), y: p.getY(i), z: p.getZ(i), bone: Math.round(b.getX(i)), part: Math.round(q.getX(i)) })).filter((d) => d.part !== P.flash);
};
const span = (l: Dot[], k: 'x' | 'y' | 'z'): [number, number] => [Math.min(...l.map((d) => d[k])), Math.max(...l.map((d) => d[k]))];

describe('the gun of the fields', () => {
  it('has the barrel of the table: calibre and length', () => {
    for (const [c, id] of [['heavy', 'ru-12pdr-medium-1805'], ['light', 'ru-6pdr-1805']] as const) {
      const bore = spec(id, 'калибр') * 0.0254, long = bore * spec(id, 'длина всего орудия');
      const d = dots(gun(c)), hole = d.filter((q) => q.bone === B.barrel && q.part === P.boots);
      expect(2 * Math.max(...hole.map((q) => Math.hypot(q.x, q.y - GUN.axis)))).toBeCloseTo(bore, 3);
      const [front] = span(d.filter((q) => q.bone === B.barrel), 'z'), breech = Math.max(...d.filter((q) => q.bone === B.barrel && Math.hypot(q.x, q.y - GUN.axis) > bore * 1.4).map((q) => q.z));
      expect(breech - front).toBeGreaterThan(long * 0.99); expect(breech - front).toBeLessThan(long * 1.02);
    }
  });
  it('stands on its wheels, which are round about the centres they turn by', () => {
    for (const c of ['heavy', 'light'] as const) for (const far of [false, true]) {
      const d = dots(gun(c, far));
      for (const [bone, r, z] of [[B.wheel, GUN.wheel, 0], [B.lwheel, GUN.low, LIMBER]] as const) {
        const w = d.filter((q) => q.bone === bone), out = w.map((q) => Math.hypot(q.y - r, q.z - z));
        expect(Math.max(...out)).toBeCloseTo(r, 4);
        for (const s of [-1, 1]) expect(w.some((q) => q.x * s > 0)).toBe(true);
      }
      expect(span(d, 'y')[0]).toBeGreaterThan(-0.02);
      /* the museum's 12-pounder on its carriage stands 1.50 m high (fr-12pdr of the table) */
      expect(span(d.filter((q) => q.z < 4.5), 'y')[1]).toBeLessThan(1.52);
    }
  });
  it('leaves the limber where it stands when the gun recoils', () => {
    for (const q of dots(gun('heavy'))) if (q.bone === B.barrel || q.bone === B.wheel) expect(q.z).toBeLessThan(4.5); else if (q.bone === B.lwheel) expect(q.z).toBeGreaterThan(4.5);
    const between = dots(gun('heavy')).filter((q) => q.z > 2.6 && q.z < LIMBER - 0.7);
    expect(between).toEqual([]);
  });
  it('costs no more than its share of the frame', () => {
    for (const c of ['heavy', 'light'] as const) { expect(gun(c).index!.count / 3).toBeLessThanOrEqual(2500); expect(gun(c, true).index!.count / 3).toBeLessThanOrEqual(1450); }
  });
});
