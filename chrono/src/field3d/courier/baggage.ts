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
    k.rows(rings.length, 14, true, (j, i) => {
      const a = Math.PI * i / 7, [h, w] = rings[j];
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
      k.line(loop, .006, cord, HIDE, 1, 11);
    }
    k.line([[x,y,z],[x+.041,y+.008,z+.04],[x+.083,y-.032,z+.079],[x+.13,y-.086,z+.112]], .006, cord, HIDE, .73, 10);
  }
  sack([-.173,1.238,.32], [.232,.208,.33], -.063, 0x867153, 1);
  sack([.191,1.218,.26], [.218,.225,.32], .045, 0x64503a, 4);
  sack([.018,1.216,.633], [.313,.15,.217], -.068, 0x9a8465, 7);

  // The warp and the two lengthwise ties share the very same curved
  // surface. Gather the cloth at each valley. Its four edges turn
  // down inside the rails, so there is no open strip over the load.
  const cover = (u: number, v: number, lift = 0): V3 => {
    const a = 1.57*u, b = 1.57*v, edge = u**4 + v**4 - (u*v)**4;
    const draw = Math.exp(-(((Math.abs(u)-.375)*15)**2));
    const fold = Math.sin(22*u+2.2*v+Math.sin(9*v))+.56*Math.cos(29*v-1.4*u);
    const x = Math.sin(a)*(.49-.022*v*v+.009*fold+.007*v+lift);
    const z = .355 + Math.sin(b)*(.586-.035*u*u+.007*fold+lift);
    const crown = .696-.078*v+.043*u*v-.021*u-.059*Math.exp(-((u*6)**2))
      -.081*Math.exp(-(((v-.393+.067*u)*6)**2))-.045*draw+.011*fold;
    return [x, .922+(1-edge)*crown+.023*edge*fold + lift, z];
  };
  k.rows(25, 33, false, (j,i) => {
    const u = i/16-1, v = j/12-1;
    const pleat = .93+.075*Math.sin(22*u+3*v);
    const shade = (.56+.44*(1-u**6)*(1-v**6))*(Math.abs(i-16)===6?.54:1);
    k.vertex(cover(u,v), [u,1,v], 0x866947, HIDE, pleat*shade);
  });
  for (const s of [-1, 1]) {
    const tie: V3[] = [];
    for (let j=0;j<=24;j++) tie.push(cover(.375*s,j/12-1,.009));
    tie.push([s*.265,.734,.874],[s*.265,.722,-.117],tie[0]);
    k.line(tie,.018,strap,HIDE,1,35,[1,0,0]);
    k.line(tie.map(([x,y,z]):V3=>[x+.009*s,y+.004,z]),.005,cord,HIDE,1,35);
    const rope: V3[] = [[-.503,.908,-.28*s+.34]];
    for (let i=0;i<=32;i++){
      const u=i/16-1;
      rope.push(cover(u,s*u*.404-.052,.009+.01*Math.exp(-(((Math.abs(u)-.375)*18)**2))));
    }
    rope.push([.501,.903,.34+s*.28]);
    k.line(rope,.012,cord,HIDE,1,38);
    k.line([[s*.49,.991,.72],[s*.539,1.069,.694],[s*.559,1.036,.759],
      [s*.534,.974,.764],[s*.589,.936,.732],[s*.597,.818,.829]], .01, 0x917345, HIDE, .68, 15);
  }
  const g = k.finish().deleteAttribute('kind');
  g.computeVertexNormals();
  body.painted(g);
}
