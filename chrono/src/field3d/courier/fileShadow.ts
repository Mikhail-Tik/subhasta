import * as T from 'three';
import { surfaceHeight } from './land';
import { ease } from './way';

// The road dips across the line of march. Lay each strip on the actual
// terrain, then trace the light back from there to a height on the man.
// One draw, including the off-screen men whose shadows are still in view.
export function fileShadow(scene: T.Scene) {
  const count = 72, steps = 14, vertices = 2 * (steps + 1);
  const geometry = new T.BufferGeometry(), indices: number[] = [];
  const rows = new T.InterleavedBuffer(new Float32Array(count * vertices * 7), 7).setUsage(T.StreamDrawUsage);
  geometry.setAttribute('position', new T.InterleavedBufferAttribute(rows, 3, 0));
  geometry.setAttribute('section', new T.InterleavedBufferAttribute(rows, 4, 3));
  for (let k = 0; k < count; k++) for (let j = 0; j < steps; j++) {
    const i = vertices * k + 2 * j;
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  geometry.setIndex(indices);
  const mesh = new T.Mesh(geometry, new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec4 section;
      varying vec4 penumbraCoord;
      void main(){
        penumbraCoord=section;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 penumbraCoord;
      void main(){
        float x=penumbraCoord.x, h=penumbraCoord.y, penumbra=.036+.018*penumbraCoord.z;
        // Boot shafts converge at the hem. The pack and forearms broaden
        // the shoulders, with the small cap of the shako above them.
        float boot=abs(abs(x)-.106)-.064;
        float width=.15+.116*smoothstep(.6,.91,h)-.14*smoothstep(1.4,1.56,h);
        float edge=mix(boot,abs(x)-width,smoothstep(.43,.73,h));
        float alpha=1.-smoothstep(-.58*penumbra,penumbra,edge);
        alpha*=1.-smoothstep(1.72,1.94,h);
        gl_FragColor=vec4(.005,.008,.014,penumbraCoord.w*alpha);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.material.forceSinglePass = true;
  mesh.renderOrder = -3;
  scene.add(mesh);
  const shadowRange=new T.Sphere();
  let used = 0;
  return {
    add(x: number, y: number, z: number, height: number, distance: number, sun: T.Vector3,
        magnified = 0, view?:T.Frustum) {
      if (used === count || distance >= 27+74*magnified || x >= 135) return;
      // At the hill the aperture covers only a few files. Do not spend
      // the shadow budget on columns entirely outside the objective.
      if(magnified && view) {
        shadowRange.center.set(x-5*sun.x,y,z-5*sun.z);
        shadowRange.radius=7;
        if (!view.intersectsSphere(shadowRange)) return;
      }
      const alpha = (.52-.16*magnified) * (1 - ease(10+52*magnified,27+74*magnified,distance))
        * (1 - ease(86+32*magnified,135,x));
      const reach = Math.min(12, 2.28 / Math.max(.08, sun.y));
      let i = used++ * vertices * 7;
      const data = rows.array;
      for (let j = 0; j <= steps; j++) {
        const d = reach * j / steps;
        for (let s = -1; s <= 1; s += 2) {
          const a = x - d * sun.x + .58 * s * sun.z;
          const b = z - d * sun.z - .58 * s * sun.x;
          const ground = surfaceHeight(a, b);
          data[i++] = a;
          data[i++] = ground + .017;
          data[i++] = b;
          data[i++] = .58 * s;
          data[i++] = (ground - y + d * sun.y) / height;
          data[i++] = d;
          data[i++] = alpha * (1 - ease(.65, 1, j / steps)) * ease(0, .5, d);
        }
      }
    },
    finish() {
      mesh.visible = used > 0;
      geometry.setDrawRange(0, used * steps * 6);
      if (used) rows.needsUpdate = true;
      used = 0;
    },
  };
}
