import { pocket } from './pocket';
import { sectors } from './sectors';
import * as T from 'three';
import { atmosphere, dice, type Air } from './air';
import { rise } from './land';

export const treeSites = [
  [-3.28, -.75, 1.05, .49],
  [6.7, -7.43, 1.54, -.32],
  [7.34, -8.5, 1.04, -.12],
  [-5.5, -14, .94, -.6],
] as const;

// Separate hanging sprays break the outline of the nearer trees.
export function boughs(u: Air, maps: Record<string, T.Texture>) {
  // 16 trunk segments, then 12 levels each with three sprays, five
  // branching tips and three hanging twigs per tip. Fill the final buffers
  // directly. No JS arrays of boxed coordinates remain for V8 to evacuate.
  const spraysPerTip=pocket?2:3;
  const strips = 16 + 12 * 3 * (7 + 5 * spraysPerTip * 9 * 3);
  const rnd = dice(94);
  const v = new T.BufferAttribute(new Float32Array(strips * 12), 3);
  const marks = new T.BufferAttribute(new Float32Array(strips * 4), 1);
  const idx = new T.BufferAttribute(new Uint16Array(strips * 6), 1);
  let cursor = 0;
  function limb(a: T.Vector3, b: T.Vector3, r: number, s: number, leaf = 0) {
    const j = cursor * 4;
    // Curl each hanging leaf around its vein, with a bowed shoulder.
    const tilt=leaf?Math.sin(leaf*53)*.72:0;
    v.setXYZ(j, a.x - r, a.y + tilt*r*.38, a.z-tilt*r);
    v.setXYZ(j + 1, a.x + r, a.y - tilt*r*.38, a.z+tilt*r);
    v.setXYZ(j + 2, b.x - s, b.y + tilt*s*.38, b.z-tilt*s);
    v.setXYZ(j + 3, b.x + s, b.y - tilt*s*.38, b.z+tilt*s);
    marks.array.fill(leaf, j, j + 4);
    cursor++;
  }
  function tree(x: number, z: number, k: number, lean: number) {
    const o = new T.Vector3(x, rise(x, z) - .1, z);
    let last = o;
    for (let i = 1; i < 17; i++) {
      const to = o.clone().add(new T.Vector3((lean * i * .27 + Math.sin(i * .6) * .075) * k, i * .44 * k, Math.sin(i * .81) * .07 * k));
      limb(last, to, (.178 - i * .009) * k, (.169 - i * .009) * k);
      last = to;
      if (i < 5) continue;
      for (let j = 0; j < 3; j++) {
        const angle = i * 2.4 + j * 2.08;
        const len = k * (.72 + 1.35 * rnd()) * (1 - i * .019);
        const forward = new T.Vector3(Math.cos(angle) * len, len * (.2 + .5 * rnd()), Math.sin(angle) * len);
        let b = to;
        for (let m = 0; m < 7; m++) {
          const end = b.clone().addScaledVector(forward, .18);
          end.y += k * (.15 - .045 * m + rnd() * .12);
          end.x += (rnd() - .5) * .25 * k;
          limb(b, end, k * (.04 - .005 * m), k * (.035 - .005 * m));
          b = end;
          if (m < 2) continue;
          for (let q = 0; q < spraysPerTip; q++) {
            let t = b;
            const length = (.15 + 1.3 * rnd()) * k;
            const dx = k * (rnd() - .5) * .086;
            for (let l = 0; l < 9; l++) {
              const e = t.clone().add(new T.Vector3(dx + (rnd() - .5) * .048, -length * (l + 1) / 51, .018 * k));
              limb(t, e, .003 * k, .002 * k);
              const w = k * (.01 + rnd() * .019);
              const mid = e.clone().add(new T.Vector3(k * (rnd() - .5) * .052, -w * .86, .012));
              const tip = mid.clone().add(new T.Vector3(mid.x - e.x, -w * 1.49, .006));
              const shade = .35 + .65 * rnd();
              limb(e, mid, .002, w, shade);
              limb(mid, tip, w, .0008, shade);
              t = e;
            }
          }
        }
      }
    }
  }
  for (let i = 0; i < strips; i++) {
    const j = i * 4;
    idx.setXYZ(i * 6, j, j + 1, j + 2);
    idx.setXYZ(i * 6 + 3, j + 1, j + 3, j + 2);
  }
  const barkAndLeaves = new T.ShaderMaterial({
    uniforms: { ...u, barkColor: { value: maps.bark }, barkRelief: { value: maps['bark-H'] }, barkNR: { value: maps['bark-NR'] } }, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float time;
      varying vec3 pos;
      varying float green; varying vec2 uvLeaf;
      attribute float leaf;
      void main(){
        pos=position;
        pos.x+=leaf*.02*sin(time*1.6+pos.z+pos.y*2.);
        green=leaf;
        uvLeaf=vec2(float(gl_VertexID%2),float((gl_VertexID%4)/2));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying float green; varying vec2 uvLeaf;
      uniform sampler2D barkColor,barkRelief,barkNR;
      void main(){
        vec2 uv=vec2(pos.x+.34*pos.z,pos.y)*vec2(1.4,.82);
        vec3 rough=texture2D(barkNR,uv).rgb;
        vec3 bark=texture2D(barkColor,uv).rgb;
        float h=texture2D(barkRelief,uv).r;
        vec3 colour=vec3(.117,.137,.157)*(.28+h*1.35+.3*rough.x-.15*rough.z)+bark*.205;
        vec3 c=mix(colour,vec3(.032,.048,.05)+vec3(.12,.14,.087)*green,step(.01,green));
        if(green>.0){
          float v=abs(uvLeaf.x-.5);
          if(v>.34+.16*sin(uvLeaf.y*3.14159))discard;
          c*=.72+.38*uvLeaf.x+.17*n(pos.xy*80.);
        }
        paint(air(c,pos));
      }`});
  // A tree behind the rider no longer submits all its leaves.
  const grove = new T.Group();
  const sprays:ReturnType<typeof sectors>[]=[];
  for (const [x, z, k, lean] of treeSites) {
    cursor = 0;
    tree(x, z, k, lean);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', v.clone());
    geo.setAttribute('leaf', marks.clone());
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    geo.boundingSphere!.radius += .02;
    sprays.push(sectors(geo,1.2,.03));
    grove.add(new T.Mesh(geo, barkAndLeaves));
  }
  return Object.assign(grove,{select(view:T.Frustum){
    for(let i=0;i<sprays.length;i++)grove.children[i].visible=sprays[i](view);
  }});
}
