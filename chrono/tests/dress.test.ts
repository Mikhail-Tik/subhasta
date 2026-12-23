/* BOARD L-40: cossacks and militia of the fields wear their plates (field3d/army.ts, geometry.ts) — a kaftan to the knee, a cap, a pike or a
   lance — and so do the men at the guns where the package has a plate of them. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { BEARD, cutOf, horseAndRider, infantryman, officer, OWN_SASH, P } from '../src/field3d/geometry';
import type { Ground } from '../src/field3d/ground';

const ix = loadEra(era1812), b = ix.battles.get('borodino')!, D2R = Math.PI / 180, k = 6371008.8 * D2R;
const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * D2R), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, ground, crowd, ix, 1);
interface Dot { x: number; y: number; z: number; part: number; mark: number }
const dots = (g: THREE.BufferGeometry): Dot[] => {
  const p = g.getAttribute('position'), q = g.getAttribute('part'), t = g.getAttribute('tint');
  return Array.from({ length: p.count }, (_, i) => ({ x: p.getX(i), y: p.getY(i), z: p.getZ(i), part: Math.round(q.getX(i)), mark: Math.round(t.getY(i)) }));
};
const kaftan = cutOf(ix.uniforms.get('ru-ratnik-moscow-1812')!.drawing), top = (l: Dot[]): number => Math.max(...l.map((d) => d.y));

describe('cossacks, militia and gunners wear their plates', () => {
  it('each unit takes the plate of its own arm and side; where the package has none, none is lent', () => {
    expect(army.of('ru-karpov-cossacks')!.plate?.id).toBe('ru-don-cossack-1812');
    expect(army.of('ru-moscow-militia')!.plate?.id).toBe('ru-ratnik-moscow-1812');
    for (const a of army.units) {
      if (a.plate) expect(a.plate.side).toBe(a.u.side);
      expect(a.crew?.id ?? null).toBe(a.u.side === 'russia' ? 'ru-foot-artillery-1812' : null);
      for (const p of a.parts) if ((a.u.arm === 'cossacks' || a.u.arm === 'militia') && (p.kind === 'foot' || p.kind === 'horse')) expect(p.spec.headgear).toBe(a.u.arm === 'cossacks' ? 'cossack' : 'cap');
    }
    const ratnik = army.of('ru-moscow-militia')!.parts.find((p) => p.kind === 'foot')!;
    expect(ratnik.spec.pike).toBe(true); expect(ratnik.spec.cut?.kaftan).toBe(true);
    expect(army.of('ru-7-corps')!.parts.find((p) => p.kind === 'foot')!.spec.pike).toBeUndefined();
  });
  it('the kaftan falls to the knee, closed all round, and has no soldier\'s belts on it', () => {
    for (const d of ['hero', 'near', 'far'] as const) {
      const all = dots(infantryman(d, 'cap', { cut: kaftan, pike: true })), hem = all.filter((q) => q.part === P.coat && q.y < 0.56);
      expect(Math.min(...hem.map((q) => q.y))).toBeGreaterThan(0.48);
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) expect(hem.some((q) => q.x * x + q.z * z > 0.18)).toBe(true);
      if (d !== 'far') expect(all.filter((q) => q.part === P.belts && Math.abs(q.x) < 0.05 && q.z < 0 && q.y > 1.1)).toEqual([]);
      expect(top(all.filter((q) => q.part === P.steel))).toBeCloseTo(2.64, 1);
    }
  });
  it('his cap has its cross; the cossack\'s is five vershoks high; the beard and the sash are marked for the shader', () => {
    const man = dots(infantryman('hero', 'cap', { cut: kaftan, pike: true })), cross = man.filter((q) => q.part === P.metal && q.y > 1.6);
    expect(cross.length).toBeGreaterThan(12); expect(Math.max(...cross.map((q) => q.z))).toBeLessThan(-0.09);
    expect(man.some((q) => q.mark === BEARD)).toBe(true); expect(man.some((q) => q.mark === OWN_SASH && q.part === P.sash)).toBe(true);
    const chief = dots(officer('hero', 'cap', { cut: kaftan }));
    expect(chief.some((q) => q.mark === BEARD || q.mark === OWN_SASH)).toBe(false);
    const rider = dots(horseAndRider('hero', 'cossack', { cut: kaftan, lance: true })), fur = rider.filter((q) => q.part === P.headgear);
    expect(top(fur) - Math.min(...fur.map((q) => q.y))).toBeCloseTo(0.222, 2);
  });
  it('costs no more than the soldier and the trooper of the line', () => {
    const n = (g: THREE.BufferGeometry): number => g.index!.count / 3, most = { hero: [3368, 5400], near: [1440, 3070], far: [320, 670] } as const;
    for (const d of ['hero', 'near', 'far'] as const) {
      expect(n(infantryman(d, 'cap', { cut: kaftan, pike: true }))).toBeLessThanOrEqual(most[d][0]);
      expect(n(horseAndRider(d, 'cossack', { cut: kaftan, lance: true }))).toBeLessThanOrEqual(most[d][1]);
    }
  });
});
