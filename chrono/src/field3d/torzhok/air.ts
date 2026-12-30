import * as T from 'three';
import { atmosphere, dice, type Air } from '../courier/air';
import type { Point } from './work';

// Long low layers under the brighter gap in the west. No sun disc.
export function evening(root: T.Group, air: Air) {
  const sky = new T.Mesh(new T.SphereGeometry(360, 40, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite:false, uniforms:{ ...air },
    vertexShader: `varying vec3 pos;
      void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      void main(){
        vec3 d=normalize(pos-cameraPosition);
        vec2 p=d.xz/(.12+max(.0,d.y));
        float gap=exp(-3.1*length(d-vec3(-.63,.055,-.77)));
        float h=smoothstep(-.03,.48,d.y);
        vec3 tint=mix(vec3(.75,.68,.53),vec3(.14,.23,.32),h);
        float mist=billow(p*2.8);
        float shape=billow(p*vec2(3.,5.)+mist*1.5);
        float cloud=smoothstep(.28,.65,shape)*smoothstep(.005,.15,d.y);
        vec3 c=mix(tint,vec3(.084,.111,.158)+.18*mist,cloud);
        c+=vec3(1.,.64,.27)*gap*(1.1-cloud)*.74;
        c*=mix(vec3(1.),vec3(.344,.422,.537),smoothstep(24.,71.,cameraPosition.z));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  root.add(sky);
}

// A single instanced draw for soft chimney smoke, the horses' damp coats,
// light caught in the air around the lantern and mist by the water.
export function vapours(root: T.Group, air: Air) {
  const rnd = dice(600), positions: number[] = [], tones: number[] = [], dims: number[] = [];
  function puff(p: Point, w: number, h: number, c: number, opacity: number, lit = 0) {
    positions.push(...p);
    tones.push(...new T.Color(c).toArray());
    dims.push(w, h, opacity, lit);
  }
  for (const [x, y, z] of [[-2.96, 5.68, -9.4], [-13, 5.2, -22], [-23, 8, -44], [5, 5, -15]]) {
    for (let i = 0;i<26;i++) {
      const k = i/26, r = .46+3.54*k;
      puff([x-5*k*k+.18*Math.sin(11*k)+.26*k*Math.sin(29*k), y+3.9*k, z], r*1.35, r, 0x786761, .52*(1-k));
    }
  }
  for (let j = 0;j<20;j++) puff([-16+rnd()*22, 1+rnd()*2, -23-rnd()*26], 13, 2.1, 0xc0c0ae, .052);
  for (let i = 0;i<16;i++) puff([-6.95+rnd()*1.26, 1.25+rnd()*.8, -1.67+rnd()*.64], .35+rnd()*.6, .8+rnd()*.6, 0xd1d2cb, .041);
  puff([1.26, 3.074, -4.18], 2.3, 2.4, 0xff9f48, .16, 1);
  puff([1.26, 3.074, -4.18], .94, .95, 0xffb046, .42, 1);
  puff([1.26, 3.074, -4.18], .44, .45, 0xffd28a, .71, 1);
  const g = new T.InstancedBufferGeometry();
  const plane = new T.PlaneGeometry(1, 1);
  g.index = plane.index; g.setAttribute('position', plane.attributes.position);
  g.setAttribute('centre', new T.InstancedBufferAttribute(new Float32Array(positions), 3));
  g.setAttribute('size', new T.InstancedBufferAttribute(new Float32Array(dims), 4));
  g.setAttribute('tone', new T.InstancedBufferAttribute(new Float32Array(tones), 3));
  const o = new T.Mesh(g, new T.ShaderMaterial({
    transparent:true, depthWrite:false, uniforms:{...air},
    vertexShader:`
      uniform float time;
      attribute vec3 centre,tone; attribute vec4 size;
      varying vec4 hue; varying vec2 drift; varying vec3 pos;
      void main(){
        vec3 at=centre;
        if(size.w<.5 && centre.y>4.9){
          at.x-=.36*sin(time*1.13-centre.y*2.)*smoothstep(5.64,7.47,centre.y);
          at.y+=.16*sin(time*1.35-centre.y*.49);
        }
        vec4 q=modelViewMatrix*vec4(at,1.);
        q.xy+=position.xy*size.xy;
        pos=vec3(position.xy,size.w);
        drift=centre.xy*2.93+vec2(.25,-.47)*time;
        hue=vec4(tone,size.z);
        gl_Position=projectionMatrix*q;
      }`,
    fragmentShader:/* glsl */ `
      ${atmosphere}
      varying vec4 hue; varying vec2 drift;
      void main(){
        float k=max(0.,1.-4.*dot(pos.xy,pos.xy));
        float noise=mix(smoothstep(.19,.76,billow(11.*pos.xy+drift)),k*k,pos.z);
        gl_FragColor=vec4(hue.rgb,k*k*noise*hue.a);
        #include <colorspace_fragment>
      }`
  }));
  o.frustumCulled = false;
  root.add(o);
}
