import * as T from 'three';
import { atmosphere, dice, type Air } from './air';
import { rise } from './land';

// Folded tufts. Individual stems take the wind only above the first node.
export function meadow(u: Air) {
  const rnd = dice(812), p: number[] = [], tint: number[] = [];
  // Put the ground behind the camera at the end of one shared index buffer.
  // Only the visible prefix needs to go through the vertex shader. All blades
  // remain resident, including those visible only from the distant mark.
  const rows = Array.from({ length: 10 }, () => ({ indices: [] as number[], box: new T.Box3(), end: 0 }));
  let idx: number[] = [];
  function blade(x: number, y: number, z: number, dx: number, dz: number, h: number, w: number, k: number, seed: boolean) {
    const j = p.length / 3;
    p.push(x - w, y, z, x + w, y, z, x + .38 * dx - w * .64, y + .61 * h, z + dz * .4, x + .38 * dx + w * .64, y + .61 * h, z + dz * .4, x + dx, y + h, z + dz);
    tint.push(k, 0, k, 0, k, .59 * h, k, .59 * h, k, h);
    idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2, j + 2, j + 3, j + 4);
    if (seed) {
      for (let i = 0; i < 7; i++) {
        const b = p.length / 3, t = i * .14, a = x + dx * (.68 + .3 * t) + .004 * t * t;
        const f = y + h * (.81 + .18 * t);
        p.push(a - .003, f, z + dz, a + .003, f, z + dz, a + .009 * (i % 2 ? 1 : -1), f + .021, z + dz);
        tint.push(k * .68, h * .72, k * .63, h * .72, k * .8, h * .74); idx.push(b, b + 1, b + 2);
      }
    }
  }
  for (let i = 0; i < 25400; i++) {
    const z = 6.9 - 26.7 * rnd() ** 2.3, x = (rnd() - .5) * (10 + Math.max(0, -z) * 2);
    const patch = .5 + .23 * Math.sin(5 * x + 2 * z) + .15 * Math.cos(7 * z - x) + .19 * Math.sin(9 * x - 8 * z);
    const trail = Math.abs(x - .8 - .50 * Math.sin(z * .64) + .08 * z);
    const margin = Math.min(trail - .632, Math.hypot(x - 2.8, z + 2) - 1.35, Math.hypot((x + .94) * .66, z) - .55);
    if (margin < -.38 || margin < .09 + rnd() * .54 - patch * .49 && rnd() > .08) continue;
    idx = rows[Math.max(0, Math.floor(z) + 3)].indices;
    const k = rnd() * .69 + patch * .57, h = (.023 + .096 * patch + .07 * rnd()) * (margin < .12 ? .26 : 1) * (z < -6 ? 1.54 : 1);
    const pressure = T.MathUtils.smoothstep(margin + .14 * patch, -.13, .52);
    const lean = 1.5 * Math.sin(2.7 * z + x) + Math.sin(8 * x + z);
    for (let j = 0; j < 4 + Math.floor(5 * patch); j++) {
      const a = rnd() * 6.28, r = rnd() * .11, b = x + Math.cos(a) * r, c = z + Math.sin(a) * r;
      const long = rnd() < .018 && margin > .13;
      blade(b, rise(b, c) - .007, c, (.21 + Math.cos(a) * .67 + .26 * lean) * h, (Math.sin(a) * .47 + 1.7 * (1 - pressure)) * h, (.29 + .71 * pressure) * h * (long ? 2.1 : .39 + rnd()), long ? .0015 : .002 + rnd() * .005, k + rnd() * .41, long);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('stem', new T.Float32BufferAttribute(tint, 2));
  const all: number[] = [];
  const positions = geo.getAttribute('position');
  const point = new T.Vector3();
  for (const row of rows) {
    for (const i of row.indices) {
      all.push(i);
      row.box.expandByPoint(point.fromBufferAttribute(positions, i));
    }
    row.box.expandByVector(new T.Vector3(.25, .01, .01)); // wind
    row.end = all.length;
  }
  geo.setIndex(all);
  const mesh = new T.Mesh(geo, new T.ShaderMaterial({
    uniforms: u, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float time;
      uniform vec4 mountFrame;
      attribute vec2 stem;
      varying vec3 pos;
      varying vec3 col;
      void main(){
        pos=position;
        pos.x+=stem.y*stem.y*.27*sin(pos.z*2.+pos.x*3.-time*1.75+sin(pos.x*9.));
        col=mix(vec3(.095,.124,.103),vec3(.266,.256,.166),stem.x*.54)*(.36+min(1.,stem.y*5.));
        col*=.53+.19*stem.x;
        col*=1.-.61*exp(-length((pos.xz-mountFrame.xy)*vec2(.87,1.9)));
        vec2 d=pos.xz-vec2(2.8,-2.);
        col+=vec3(.62,.24,.062)*min(1.,stem.y*8.)/(.2+dot(d,d));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec3 col;
      void main(){paint(air(col,pos));}`}));
  const frustum = new T.Frustum(), matrix = new T.Matrix4();
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let i = rows.length - 1;
    while (i >= 0 && !frustum.intersectsBox(rows[i].box)) i--;
    geo.setDrawRange(0, i < 0 ? 0 : rows[i].end);
  };
  return mesh;
}
