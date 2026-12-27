import * as T from 'three';
import { Carving, LEATHER, METAL } from './carving';
import type { V3 } from '../shared/form';
import type { person } from './portrait';

// The strips follow the back of the actual hand in bind space. The ends
// stop before the bases of the fingers, where the second joint rolls in.
export function glove({ man, attach, turn }: ReturnType<typeof person>) {
  const hand = man.getObjectByName('Hands') as T.SkinnedMesh;
  hand.geometry = hand.geometry.clone();
  const p = hand.geometry.getAttribute('position'), n = hand.geometry.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    // Allow for leather over the knuckles.
    p.setXYZ(i, p.getX(i) + .0016 * n.getX(i), p.getY(i) + .0016 * n.getY(i), p.getZ(i) + .0016 * n.getZ(i));
  }
  for (const sd of ['R', 'L']) {
    const sign = sd === 'R' ? -1 : 1, closed = sd === 'R';
    for (let i = 2; i <= 5; i++) {
      turn('d' + i + '1' + sd, i === 2 ? .059 : i === 5 ? -.54 : -.039, 0, -sign * (closed ? .96 + .014 * (i - 2) : .28));
      turn('d' + i + '2' + sd, 0, 0, -sign * (closed ? 1.22 : .41));
      turn('d' + i + '3' + sd, 0, 0, -sign * (closed ? .66 : .16));
    }
    if (closed) { turn('d51R', -.14, -.59, .85); turn('d52R', .03, 0, 1.41) }
    turn('d11' + sd, closed ? .48 : 0, closed ? -.03 : 0, closed ? .02 : 0);
    turn('d12' + sd, closed ? .54 : .05, closed ? -.11 : 0, closed ? .11 : 0);
    turn('d13' + sd, closed ? .61 : .09, closed ? .08 : 0, 0);
    const k = new Carving();
    for (const h of [-1, 0, 1]) {
      const line: V3[] = [];
      for (let j = 0; j < 10; j++) {
        const t = j / 9, y = .788 - .066 * t, z = .014 + h * (.009 + .009 * t);
        let total = 0, x = 0;
        for (let i = 0; i < p.count; i++) {
          if (sign * p.getX(i) < .232 || sign * n.getX(i) < .4) continue;
          const distance = (p.getY(i) - y) ** 2 + (p.getZ(i) - z) ** 2;
          if (distance > .00016) continue;
          const weight = 1 / (.00001 + distance) ** 2;
          total += weight; x += p.getX(i) * weight;
        }
        if (total > 0) line.push([x / total + sign * .0011, y, z]);
      }
      if (line.length > 1) k.line(line, .00079, 0xa4754d, LEATHER, .87, 24);
    }
    const seam = new T.MeshStandardMaterial({ vertexColors: true, roughness: .66, side: T.DoubleSide });
    attach('hand' + sd, new T.Mesh(k.finish(), seam));
    const trim = new Carving();
    trim.rows(12, 48, true, (j, i) => {
      const t = j / 11, a = i * Math.PI / 24;
      trim.vertex([sign * .233 + (.032 + t * .019) * Math.cos(a), .787 + .018 * t, .012 + (.043 + t * .013) * Math.sin(a)],
        [Math.cos(a), -.32, Math.sin(a)], 0x583821, LEATHER, .62 + .23 * t);
    });
    for (const y of [.814, .845]) {
      const x = sign * .288, z = .011;
      trim.oval([x, y, z], [.0038, .009, .009], 0x976b34, METAL);
      trim.add(new T.TorusGeometry(.0077, .00085, 6, 32).rotateY(Math.PI / 2).translate(x + sign * .0023, y, z), 0xd1ac6d, METAL);
      trim.oval([x + sign * .003, y, z], [.0015, .005, .005], 0xbf9656, METAL);
    }
    for (const y of [.802, .87]) {
      trim.add(new T.TorusGeometry(.056, .00165, 8, 46).scale(1, 1.09, 1).rotateX(Math.PI / 2).translate(sign * .233, y, .012), 0x76542e, LEATHER);
    }
    attach('arm' + sd, new T.Mesh(trim.finish(), new T.MeshStandardMaterial({ vertexColors: true, metalness: .56, roughness: .47 })));
  }
  const hold = new T.Object3D();
  hold.position.set(-.207, .725, .011);
  attach('handR', hold);
  const palm = new T.Vector3();
  return () => hold.getWorldPosition(palm);
}
