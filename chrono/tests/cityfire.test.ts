/* BOARD L-29: the fire of Moscow stands on the roofs that burn. The flames stood on the ground, inside the houses, and red clouds without
   a source hung over the roofs. */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { Blaze, LIGHTS, seatAt } from '../src/field3d/blaze';
import { City, rowLines } from '../src/field3d/city';
import { airUniforms } from '../src/field3d/common';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';

const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'moscow')!;
const { heights, marks } = await groundOf(m);
const g = new Ground(m, heights, marks);
const plan = readPlan(relief(planOf(m.files.ground)), g)!;
const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), airUniforms(), plan.blazes);
const made = (): Blaze => { const b = new Blaze(g, plan.blazes); b.on(city.roofs); b.update(0, 1, 0); return b; };
const kinds = (b: Blaze): Map<number, number> => { const p = b.mesh.geometry.getAttribute('aPlace'), n = new Map<number, number>(); for (let i = 0; i < p.count; i++) n.set(p.getW(i), (n.get(p.getW(i)) ?? 0) + 1); return n; };

describe('the fire of a town', () => {
  it('burns the houses the records\' seats reach, none before its seat, and the trading rows through the record\'s hours', () => {
    expect(city.roofs.length).toBeGreaterThan(100);
    for (const r of city.roofs) {
      expect(plan.blazes).toContain(r.seat);
      expect(Math.hypot(r.x - r.seat.x, r.z - r.seat.z)).toBeLessThan(r.seat.r * 1.1 + 20);
      expect(r.burn).toBeGreaterThanOrEqual(r.seat.from);
    }
    /* B-37: the register's rows are a town of lines (B-29), and each line burns on its own roof */
    const rows = city.roofs.filter((r) => r.long), first = rows.filter((r) => r.seat === plan.blazes[0]);
    expect(first.length).toBeGreaterThan(3);
    for (const r of rows) { expect(r.quad).toHaveLength(4); expect(r.seat.from).toBeGreaterThanOrEqual(plan.blazes[0]!.from); }
    /* B-61: the Gostiny Dvor flares again in the night to the 16th, «к утру весь объят был пламенем» (Popov 1876, p. 36): every
       line of the first fire burns on, on its own roof, in the hours of that seat */
    const dawn = rows.filter((r) => r.seat.from === 2880);
    expect(dawn.length).toBe(first.length);
    for (const r of dawn) expect(first.some((q) => Math.hypot(q.x - r.x, q.z - r.z) < 0.5)).toBe(true);
  });
  it('sets the rows\' flames on the lines\' roofs, none over a lane or a passage (B-37)', () => {
    /* the lines as the drawing lays them out, from the register's own outline */
    /* a narrow register (the shops along the Kremlin wall, B-61) is one arcade: its own outline is its roof */
    const lines = plan.masonry!.buildings.filter((m) => m.arcade && m.poly?.length === 4).flatMap((m) => {
      const town = rowLines(m.poly!, m.h);
      return town ? town.lines.map((r) => [{ x: r.ox, z: r.oz }, { x: r.ox + r.ux * r.len, z: r.oz + r.uz * r.len }, { x: r.ox + r.ux * r.len + r.nx * 12, z: r.oz + r.uz * r.len + r.nz * 12 }, { x: r.ox + r.nx * 12, z: r.oz + r.nz * 12 }])
        : [m.poly!.map((q) => ({ x: q.x, z: q.z }))];
    });
    expect(lines.length).toBeGreaterThan(3);
    const b = made(), p = b.mesh.geometry.getAttribute('aPlace'), rows = city.roofs.filter((r) => r.long);
    const inside = (x: number, z: number, q: readonly { x: number; z: number }[]): boolean => q.every((a, i) => {
      const c = q[(i + 1) % 4]!; return (c.x - a.x) * (z - a.z) - (c.z - a.z) * (x - a.x) >= -1e-6;
    }) || q.every((a, i) => { const c = q[(i + 1) % 4]!; return (c.x - a.x) * (z - a.z) - (c.z - a.z) * (x - a.x) <= 1e-6; });
    let n = 0;
    for (let i = 0; i < p.count; i++) if (p.getW(i) === 4) { n++; expect(lines.some((q) => inside(p.getX(i), p.getZ(i), q))).toBe(true); }
    expect(n).toBeGreaterThan(rows.length * 2);
    b.dispose();
  });
  it('sets the flames on the roofs, not on the ground inside the houses', () => {
    const b = made(), p = b.mesh.geometry.getAttribute('aPlace'), o = b.mesh.geometry.getAttribute('aOwn');
    let on = 0;
    for (let i = 0; i < p.count; i++) if (p.getW(i) === 3 || p.getW(i) === 4) { on++; expect(o.getZ(i)).toBeGreaterThan(4); }
    expect(on).toBeGreaterThan(city.roofs.length);
    b.dispose();
  });
  it('is one draw within its budget, the same whenever it is built, and follows the list as the town grows', () => {
    const a = made(), b = made();
    expect([...a.mesh.geometry.getAttribute('aPlace').array]).toEqual([...b.mesh.geometry.getAttribute('aPlace').array]);
    expect((a.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount).toBeLessThan(96 * 30 + 9000 + 3000);
    const houses = city.roofs.filter((r) => !r.long), some = new Blaze(g, plan.blazes), list = houses.slice(0, 5);
    some.on(list); some.update(0, 1, 0); const few = kinds(some).get(3)!;
    list.push(...houses.slice(5, 40)); some.update(0, 1, 0);
    expect(kinds(some).get(3)!).toBeGreaterThan(few);
    a.dispose(); b.dispose(); some.dispose();
  });
  it('lights what stands about it only in the record\'s hours, and never jumps as the eye moves', () => {
    const b = made(), at = Array.from({ length: LIGHTS }, () => new THREE.Vector4()), light = new THREE.Color();
    b.shine(new THREE.Vector3(), 600 * 60, 0, 1, at, light);
    expect(light.r).toBe(0); expect(at.every((q) => q.w === 0)).toBe(true);
    const sec = 4260 * 60;
    expect(plan.blazes.filter((q) => seatAt(q, sec) > 0.01).length).toBeGreaterThan(LIGHTS);
    /* the light at a place, as the eye goes 3 km across the town in steps of 5 m */
    const sum = (): Map<string, number> => new Map(at.filter((q) => q.w > 0).map((q) => [`${q.x},${q.z}`, q.w]));
    let last: Map<string, number> | null = null;
    for (let x = -1500; x <= 1500; x += 5) {
      b.shine(new THREE.Vector3(x, 0, 200), sec, 0, 0.2, at, light);
      const now = sum();
      if (last) for (const k of new Set([...last.keys(), ...now.keys()])) expect(Math.abs((now.get(k) ?? 0) - (last.get(k) ?? 0)), `${k} at ${x}`).toBeLessThan(0.12);
      last = now;
    }
    b.dispose();
  });
  it('costs nothing where nothing burns', () => {
    expect((airUniforms().uBlazeLight!.value as THREE.Color).r).toBe(0);
    expect(readFileSync('src/field3d/common.ts', 'utf8')).toContain('if (uBlazeLight.r > 0.) col = blazeLit(col, p);');
  });
});
