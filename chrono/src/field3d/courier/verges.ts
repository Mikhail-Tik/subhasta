import * as T from 'three';
import { atmosphere, dice, type Air } from './air';
import { rise } from './land';
import { trees } from './scenery';
import { centre, ease, fork, spur, stream } from './way';

// The trunk, its two orders of forks and the leaf masses belong to one
// tree. No billboard turns to meet the eye when looking back up the slope.
export function verges(scene: T.Scene, u: Air) {
  const rnd = dice(7149);
  const stem = new T.CylinderGeometry(1, 1, 1, 7, 1, true);
  const crown = new T.IcosahedronGeometry(1, 0);
  const stalks = new T.BufferGeometry();
  const blades: number[] = [];
  for (let i = 0; i < 13; i++) {
    const x = rnd() - .5, z = rnd() - .5, a = 6 * rnd(), s = .013 + .023 * rnd();
    const r = s * Math.sin(a), t = s * Math.cos(a);
    blades.push(x-r, 0, z-t, x+t*.8, .38+rnd()*.64, z-t*3, x+r, 0, z+t);
  }
  stalks.setAttribute('position', new T.Float32BufferAttribute(blades, 3));
  const materials = [0, 1, 2].map(kind => new T.ShaderMaterial({
    uniforms: u, defines: { KIND: kind }, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float time;
      attribute vec4 origin, end;
      varying vec3 pos, leaf;
      varying float shade, seed;
      void main(){
        leaf=position;
        seed=end.w;
        #if KIND == 0
          vec3 axis=normalize(end.xyz-origin.xyz);
          vec3 a=normalize(cross(axis,vec3(.73,.11,.19)));
          float k=position.y+.5;
          pos=mix(origin.xyz,end.xyz,k)+origin.w*(1.-.72*k)*(a*position.x+cross(a,axis)*position.z);
          shade=.48+.36*position.x+.14*k;
        #elif KIND == 1
          float phase=origin.x+origin.z;
          vec3 q=position*(.85+.24*sin(81.3*position.yzx+phase));
          q.y+=.145*sin(phase+q.z*4.);
          pos=origin.xyz+q*end.xyz;
          pos.x+=.092*sin(time*1.19+phase)*(.58+q.y);
          shade=dot(normalize(position),normalize(vec3(.46,.78,-.44)))*.3+.42+origin.w;
        #else
          float range=distance(cameraPosition,origin.xyz);
          float h=origin.w*(1.-smoothstep(24.,43.,range));
          pos=origin.xyz+vec3(position.x*.66,h*position.y,position.z*.55);
          pos.xz+=position.y*position.y*vec2(end.y+.07*sin(time*2.+origin.x*.8+origin.z),end.z)*h;
          shade=position.y;
        #endif
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec3 leaf;
      varying float shade,seed;
      void main(){
        #if KIND == 0
          vec2 uv=vec2(pos.x+pos.z*.71,pos.y);
          float sap=n(uv*vec2(28.,4.))*.35+.65*n(uv*vec2(6.,18.));
          float bark=step(seed,2.67)*smoothstep(.32,.55,sap);
          vec3 c=mix(vec3(.122,.093,.081),vec3(.517,.512,.448),bark);
          c*=(.43+.64*shade)*(.67+.66*sap);
        #elif KIND == 1
          vec2 p=vec2(pos.x+.58*pos.z,pos.y+.72*pos.z);
          float dist=distance(pos,cameraPosition);
          float grainLeaf=textureLod(grain,(p*26.+.5)/256.,0.).b;
          float cluster=.46*n(p*2.9)+.27*n(p*7.2)+.27*grainLeaf;
          float grazing=abs(dot(normalize(leaf),normalize(pos-cameraPosition)));
          float airspace=.306+.285*(1.-smoothstep(.08,.76,grazing))+.054*sin(seed*137.);
          if(cluster<airspace-.019*smoothstep(45.,122.,dist)) discard;
          float tip=max(.0,shade)*(.57+.63*cluster)*(.62+cluster)*(.54+.79*grainLeaf);
          vec3 c=mix(vec3(.064,.073,.041),vec3(.257,.26,.144)+vec3(.11,.048,.023)*sin(seed*61.),tip);
          c+=vec3(.217,.13,.031)*pow(max(.0,dot(sun(),normalize(pos-cameraPosition))),6.)*tip;
        #else
          vec3 c=mix(vec3(.105,.124,.061),vec3(.352,.273,.149),seed);
          c*=.41+shade*.71;
        #endif
        paint(air(c,pos));
      }`,
  }));
  const batches: { mesh: T.Mesh; x: number; range: number }[] = [];
  function batch(src: T.BufferGeometry, data: number[], kind: number, x: number) {
    if (!data.length) return;
    const g = new T.InstancedBufferGeometry();
    g.setIndex(src.index);
    g.setAttribute('position', src.attributes.position);
    const buf = new T.InstancedInterleavedBuffer(new Float32Array(data), 8);
    g.setAttribute('origin', new T.InterleavedBufferAttribute(buf, 4, 0));
    g.setAttribute('end', new T.InterleavedBufferAttribute(buf, 4, 4));
    g.instanceCount = buf.count;
    const mesh = new T.Mesh(g, materials[kind]);
    // One world-space bound for this patch, including the full
    // wind throw. Three can then reject the whole stand behind the eye.
    const box = new T.Box3(), at = new T.Vector3();
    for (let i = 0; i<data.length; i += 8) box.expandByPoint(at.fromArray(data, i));
    box.expandByScalar(kind === 2 ? 2 : 12);
    g.boundingSphere = box.getBoundingSphere(new T.Sphere());
    scene.add(mesh);
    batches.push({mesh, x, range: kind === 2 ? 64 : 226});
  }
  for (let lo = 42; lo < 1202; lo += 40) {
    const stems: number[] = [], crowns: number[] = [], tufts: number[] = [];
    for (const {x, z, w, h, species, r} of trees) {
      if (x < lo || x >= lo+40) continue;
      const y = rise(x, z), dx = (rnd()-.5)*.161*h;
      stems.push(x, y-.44, z, 1.34*r, x+dx, y+.86*h, z, rnd()*.9+species-.45);
      for (let k = 0; k < 10; k++) {
        const a = k*2.4 + species*57, t = .39 + k*.058;
        const edge = (.21+.53*Math.sin(t*Math.PI))*(.57+.6*rnd())*w;
        const ex = x+t*dx+Math.cos(a)*edge, ez = z+Math.sin(a)*edge;
        const ey = y+t*h, size = w*(.39+.27*rnd());
        stems.push(x+dx*(t-.22), ey-.213*h, z, r*(.43-.25*t), ex, ey, ez, species);
        crowns.push(ex, ey, ez, .083*(t-.6), size, size*(.79+rnd()*.87), size*(.7+rnd()*.52), species+t);
        if (Math.abs(z - centre(x)) < 42) {
          for (let j = 0; j<3; j++) {
            const b = a+j*2.21, vx = ex+Math.cos(b)*size, vz = ez+Math.sin(b)*size;
            const vy = ey+size*(rnd()-.26);
            stems.push(ex, ey, ez, .135*r, vx, vy, vz, species+.37);
            crowns.push(vx, vy, vz, .03, size*.48, size*.77, size*.53, species+b);
          }
        }
      }
    }
    for (let i = 0; i < 5300 && lo < 1042; i++) {
      const x = lo+40*rnd(), along = x>67 && x<203 && i%3 === 0;
      const d = along ? spur(x)+(rnd()-.5)*12 : (rnd()<.5 ? -1 : 1)*(4.75+38*rnd()**2.7)-1;
      const z = centre(x)+d;
      const bank = Math.abs(d+1)-4.77;
      const trail = x>62 && x<208 ? Math.abs(d-spur(x)) : 55;
      const space = Math.min(bank, trail-.84, Math.abs(d-fork(x))-3.68, Math.abs(stream(x, d))-5);
      if (space<-.35 || x>1000 && Math.abs(d)>5.9) continue;
      const patch = .5+.25*Math.sin(x*1.3+z*.85)+.25*Math.cos(z*.99-x*.25);
      const h = (.158+.58*patch)*(.63+.68*rnd())*ease(-.36, 1.6, space);
      if (h<.037) continue;
      tufts.push(x, rise(x, z)-.036, z, h, 0, .35+(.7-patch)*rnd(), rnd()-.5, .27+.42*patch+.32*rnd());
    }
    batch(stem, stems, 0, lo+20);
    batch(crown, crowns, 1, lo+20);
    batch(stalks, tufts, 2, lo+20);
  }
  return (x: number, warm: boolean) => {
    for (const b of batches) b.mesh.visible = warm || Math.abs(x-b.x)<b.range;
  };
}
