import { expect, it } from 'vitest';
import { Blaze, shopBays, SHOP_SILL, type Roof } from '../src/field3d/blaze';
import type { BlazeSeat } from '../src/field3d/plan1812';

it('ties flames, reflection and low smoke to actual shop bays and to their own burn interval', () => {
  const seat = { x: 0, z: 0, r: 30, drift: [1, 2], strength: 1, from: 2880, to: 3600 } as BlazeSeat;
  const row: Roof = {
    long: true, shops: true, seat, burn: seat.from, x: 6, z: 25, y: 1, top: 9.6,
    ux: 0, uz: 1, w: 46, d: 11.04, wood: false,
    quad: [{x:0,z:0},{x:0,z:50},{x:12,z:50},{x:12,z:0}],
  };
  const b = new Blaze({heightAt: () => 1}, [seat]);
  b.on([row]); b.update(3300*60, 1, 0);
  const geo = b.mesh.geometry, p = geo.getAttribute('aPlace'), own = geo.getAttribute('aOwn'), time = geo.getAttribute('aWhen');
  let smoke = 0, tongues = 0;
  for (let i = 0; i < p.count; i++) {
    const kind = p.getW(i);
    if (kind < 6) continue;
    expect(time.getX(i)).toBe(2880*60);
    expect(time.getY(i)).toBe(3600*60);
    const bay = p.getZ(i)*shopBays(50)/50;
    expect(bay % 1).toBeCloseTo(.5);
    if (kind === 6) {
      expect(p.getX(i)).toBe(6);
      expect(own.getZ(i)).toBe(9);
      smoke++;
    }
    if (kind === 8) {
      expect(p.getW(i-1)).toBe(7);
      expect(p.getX(i-1)).toBe(p.getX(i));
      expect(p.getZ(i-1)).toBe(p.getZ(i));
      expect(own.getZ(i)).toBeCloseTo(9 - SHOP_SILL);
      expect(Math.abs(p.getX(i)-6)).toBeCloseTo(6.09);
      tongues++;
    }
  }
  expect(tongues).toBeGreaterThan(0);
  expect(smoke).toBe(tongues);
  b.dispose();
});
