/* S-2: a cotton mill's hall (field3d/room/mill.ts, schema 2.20): what moves on a loom, whose lamps go out, and that the scene can be
   walked: every thing on something, the looms clear of the ways between them. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { inHall, loomGeometry } from '../src/field3d/room/mill';
import { buildClutter } from '../src/field3d/room/streets';
import { nikolskoe1885 as scene } from '../src/data/eras/timemachine/nikolskoe-1885';

describe('the power loom', () => {
  it('marks its sley, its two shafts and its pulleys as moving, and nothing else', () => {
    const g = loomGeometry(), marks = new Set(Array.from(g.getAttribute('glow').array));
    expect([...marks].sort()).toEqual([0, 2, 3, 4, 5]);
    expect(g.getAttribute('position').count / 3).toBeLessThan(1700);
    g.dispose();
  });
});

describe('Nikolskoye, 7 January 1885', () => {
  const hall = scene.spaces.find((s) => s.id === scene.halt!.space)!;
  it('puts out the lamps of the hall and only those', () => {
    const c = buildClutter(scene.clutter!, hall)!;
    const lit = (name: string) => Array.from(((c.group.getObjectByName(name) as THREE.InstancedMesh).geometry.getAttribute('inHall') as THREE.BufferAttribute).array);
    expect(lit('Улица: gas-jet').every((v) => v === 1)).toBe(true);
    expect(lit('Улица: lantern').every((v) => v === 0)).toBe(true);
    expect(lit('Улица: wall-lamp').every((v) => v === 0)).toBe(true);
    c.dispose();
  });
  it('stands the machines still when the work stops, and runs them again', () => {
    const c = buildClutter(scene.clutter!, hall)!;
    expect(c.animated).toBe(true);
    c.update(1); c.update(1.5); c.halt(true); c.update(9); c.halt(false); c.update(9.5);
    c.dispose();
    expect(scene.items.find((i) => i.id === scene.halt!.item)?.action?.states).toBe(2);
  });
  it('keeps the looms inside the walls and out of the middle aisle', () => {
    for (const [x, z, , y] of scene.clutter!.find((k) => k.kind === 'loom')!.at) {
      expect(inHall(hall, x, y!, z)).toBe(true);
      expect(Math.abs(x)).toBeGreaterThan(2.6);
    }
  });
  it('lays every thing on a table, a wall or a column, none on the floor', () => {
    for (const i of scene.items) expect(i.at[1] - (scene.spaces.find((s) => s.id === i.space)!.floor ?? 0), i.id).toBeGreaterThan(0.5);
  });
});
