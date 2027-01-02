import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from '../room/props';
import { hearth } from '../room/hearth';
import { atmosphere, dice, type Air } from './air';
import { floorAt } from './land';

// Logs and coals write depth, the powder scattered between them blends
// with the actual road and stalks. The outer edge never cuts a silhouette.
export function ashes(scene: T.Scene, u: Air, sites: number[][]) {
  const k = new Kit();
  hearth(k);
  const bed = k.parts.shift()!;
  const random = dice(817);
  for (let i = 0; i < 85; i++) {
    const a = 2.4 * i, r = .11 + .61 * random() ** 2;
    const size = .009 + .026 * random();
    k.put(new T.IcosahedronGeometry(size).scale(1, .5, .81),
      r < .36 && random() < .6 ? 0xd7400c : random() < .38 ? 0x756960 : 0x261c17,
      [r * Math.cos(a), (.022 + size * .3) + Math.max(0, .052 - .12 * r), r * Math.sin(a)], [a, i, .2]);
  }
  const wood = k.done();
  for (const powder of [true, false]) {
    const parts = sites.map(([x, z], j) => {
      const g = (powder ? bed : wood).clone().rotateY(j * 2.4);
      const p = g.attributes.position, r = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i), b = p.getZ(i);
        r[i] = Math.hypot(a, b);
        const y = powder ? .006 + Math.max(0, p.getY(i) - .015) : p.getY(i);
        p.setXYZ(i, a + x, floorAt(a + x, b + z) + y, b + z);
      }
      g.setAttribute('radius', new T.BufferAttribute(r, 1));
      return g;
    });
    const mesh = new T.Mesh(mergeGeometries(parts), new T.ShaderMaterial({
      uniforms: u, vertexColors: true, side: T.DoubleSide, transparent: powder, depthWrite: !powder,
      defines: { ASH: Number(powder) },
      vertexShader: /* glsl */ `
        attribute float radius;
        varying float r;
        varying vec3 pos, ash;
        void main(){
          pos=position;
          r=radius;
          ash=pow(max(vec3(0.),color),vec3(.4545));
          gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
        }`,
      fragmentShader: atmosphere + /* glsl */ `
        varying vec3 ash;
        varying float r;
        void main(){
          float grit=n(pos.xz*192.);
          float flake=billow(pos.xz*13.);
          float heat=(1.-smoothstep(.16,.68,r))*(.93+.07*sin(time*11.+pos.x*6.));
          #if ASH
            float depth=r+.28*(flake-.5)+.13*(grit-.5);
            vec3 dust=mix(vec3(.085,.061,.046),vec3(.43,.366,.305),smoothstep(.37,.82,.68*flake+.32*grit));
            paint(air(dust+ash*.16+vec3(.38,.104,.014)*heat,pos));
            gl_FragColor.a=1.-smoothstep(.37,1.05,depth);
          #else
            vec3 face=normalize(cross(dFdx(pos),dFdy(pos)));
            vec3 c=ash*(.37+.53*flake+.26*face.y+.24*grit);
            float live=smoothstep(.13,.48,ash.r-ash.g);
            c+=vec3(1.,.267,.021)*heat*(.16+live+.64*smoothstep(.68,.8,flake));
            paint(air(c,pos));
          #endif
        }`,
    }));
    mesh.material.forceSinglePass = true;
    mesh.renderOrder = powder ? -3 : 0;
    scene.add(mesh);
  }
}
