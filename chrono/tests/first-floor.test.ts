import { expect, it } from 'vitest';
import { buildRoads, workGround } from '../src/field3d/works';

// The five points of the projected trace, rounded to a centimetre.
const trace = [[1101.45,-1117.51],[1082.50,-1117.51],[1046.48,-1179.89],[1082.50,-1242.27],[1101.45,-1242.27]].map(([x,z]) => ({ x:x!, z:z! }));
it('keeps the two faces, wheel approach and relief under the Raevsky battery in a single mesh', () => {
  const g = { heightAt: (x:number,z:number) => .03*x-.075*z };
  const { trodden } = workGround({kind:'lunette',x:1070,z:-1180,yaw:0,trace},1)!;
  const geo = buildRoads(g,trodden,0), pos = geo.getAttribute('position'), wear = geo.getAttribute('aWear');
  let cover = 0;
  for (let i = 0; i < pos.count; i+=3) {
    if (wear.getX(i) < 6) continue;
    const cross = (j:number,k:number) => (pos.getZ(j)+1165)*(pos.getX(k)-1072)-(pos.getX(j)-1072)*(pos.getZ(k)+1165);
    const a = cross(i,i+1), b = cross(i+1,i+2), c = cross(i+2,i);
    expect(a+b+c).toBeGreaterThan(0);
    if (Math.min(a,b,c) >= 0) cover++;
    expect(pos.getY(i)-g.heightAt(pos.getX(i),pos.getZ(i))).toBeCloseTo(.048,3);
  }
  expect(cover).toBe(1);
  expect(pos.count/3).toBeLessThan(1800);
  expect(Array.from(wear.array)).toContain(0);
  geo.dispose();
});
