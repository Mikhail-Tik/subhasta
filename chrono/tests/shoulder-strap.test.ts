import { describe, expect, it } from 'vitest';
import { shoulderStrap, trunkAt } from '../src/field3d/room/figure';

/* H-50: the strap of an epaulette lies on the coat; a flat board cut through it and its corners stood out as yellow spikes */
describe('the strap of an epaulette', () => {
  it('lies on the shoulder: no point of it is inside the trunk or stands more than two centimetres off', () => {
    for (const side of [-1, 1]) {
      const p = shoulderStrap(side, 0.078, 0.168, 0.045).getAttribute('position');
      expect(p.count).toBeGreaterThan(40);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), over = (up: number): boolean => (Math.abs(x) / trunkAt(y + up, 1, 0)[0]) ** 2.25 + (Math.abs(z) / Math.abs(trunkAt(y + up, 0, z < 0 ? -1 : 1)[1])) ** 2.25 > 1;
        expect(Math.sign(x)).toBe(side); expect(over(0), `${x} ${y} ${z}`).toBe(true); expect(over(-0.02), `${x} ${y} ${z}`).toBe(false);
      }
    }
  });
});
