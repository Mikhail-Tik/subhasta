import * as T from 'three';
import type { Kit } from '../room/props';
import type { V3 } from '../shared/form';
import { Carving, HIDE } from './carving';

// A folded mat over the lower bundle. The longitudinal lashings press
// through the rim, tuck under the bed and catch the upper sacks.
export function baggage(body: Kit, mat: T.BufferGeometry, strap: number) {
  const p = mat.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const pleat = Math.sin(x * 41 + y * 7 + z * 3) + .56 * Math.cos(62 * z - y * 6);
    const draw = Math.exp(-(((Math.abs(x) - .274) * 24) ** 2));
    p.setXYZ(i, x * (1 - .12 * y) + .014 * pleat,
      .55 * y - .06 * z + (.16 * x * x - .047 * draw + .012 * pleat) * (y + .45),
      z * (1 - .13 * draw) + .016 * pleat);
  }
  mat.computeVertexNormals();
  body.put(mat, 0x7a674a, [0, .995, .37]);
  const k = new Carving();
  const cord = 0xa18251;
  function sack(at: V3, r: V3, lean: number, dye: number, seed: number) {
    // The cross-section flattens against the bags below it, then puckers
    // and opens again above the binding. Keep the folds under the knot.
    const rings = [[-1,.04],[-.95,.58],[-.82,.82],[-.59,.95],[-.31,1],[.06,1],
      [.38,.935],[.63,.80],[.83,.59],[.97,.28],[1.035,.15],[1.09,.14],[1.27,.31],[1.36,.24],[1.31,.028]];
    k.rows(rings.length, 32, true, (j, i) => {
      const a = Math.PI * i / 16, [h, w] = rings[j];
      const wrinkle = Math.cos(a * 7 + h * 2.4 + seed) + .65 * Math.sin(11 * a - h * 3);
      const radius = w * (1 + (.034 + .112 * Math.max(0, h - .41)) * wrinkle);
      const x = r[0] * radius * Math.cos(a), z = r[2] * radius * Math.sin(a);
      const sag = .038 * (x * x * 10 - .53) + .019 * Math.sin(a * 2 + seed);
      const point: V3 = [at[0] + x + lean * h, at[1] + r[1] * h + sag * w, at[2] + z - .04 * h];
      k.vertex(point, [Math.cos(a), h, Math.sin(a)], dye, HIDE,
        (.82 + .107 * wrinkle) * (j === 10 || j === 14 ? .55 : 1));
    });
    const x = at[0] + 1.055 * lean, y = at[1] + r[1] * 1.05, z = at[2] - .042;
    for (let l = 0; l < 2; l++) {
      const loop: V3[] = [];
      for (let i = 0; i <= 18; i++) {
        const a = Math.PI * i / 9;
        loop.push([x + r[0] * .17 * Math.cos(a), y + .01 * l + .004 * Math.sin(a), z + r[2] * .17 * Math.sin(a)]);
      }
      k.line(loop, .006, cord, HIDE, 1, 22);
    }
    k.line([[x,y,z],[x+.041,y+.008,z+.04],[x+.083,y-.032,z+.079],[x+.13,y-.086,z+.112]], .006, cord, HIDE, .73, 10);
  }
  sack([-.19,1.293,.32], [.257,.225,.366], -.074, 0x867153, 1);
  sack([.213,1.278,.27], [.239,.26,.34], .056, 0x64503a, 4);
  sack([.018,1.292,.679], [.32,.164,.231], -.09, 0x9a8465, 7);
  for (const s of [-1, 1]) {
    const x = s * .274;
    const tie: V3[] = [[x,.751,-.049],[x,1.057,-.045],[x,1.317,-.021],
      [x,1.5,.164],[x-.047,1.491,.459],[x-.04,1.397,.674],[x,1.175,.798],
      [x,.798,.733],[x,.754,.354],[x,.751,-.049]];
    k.line(tie, .019, strap, HIDE, 1, 36, [1, 0, 0]);
    k.line(tie.map(([x,y,z]): V3 => [x + s*.009,y+.004,z+.004]), .005, cord, HIDE, 1, 36);
    const rope: V3[] = [[s*.5,.86,-.76],[s*.47,1.139,-.48],[s*.454,1.3,-.07],
      [s*.343,1.485,.21],[s*.066,1.535,.347],[-s*.226,1.502,.495],
      [-s*.443,1.365,.585],[-s*.538,1.118,.694],[-s*.535,.936,.74]];
    k.line(rope, .012, cord, HIDE, 1, 37);
    k.line([[-s*.53,.94,.74],[-s*.57,.997,.696],[-s*.541,1.033,.76],
      [-s*.562,1.008,.805],[-s*.592,.899,.819],[-s*.586,.814,.856]], .01, 0x917345, HIDE, .68, 15);
  }
  const g = k.finish().deleteAttribute('kind');
  g.computeVertexNormals();
  body.painted(g);
}
