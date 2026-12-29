import * as T from 'three';
import type { Air } from '../courier/air';
import { dice } from '../courier/air';

// Slow vapour above the flanks, a separate pulse at each exhalation.
// The same expanding wisps also work for the samovar.
export function steam(root:T.Group,air:Air,muzzle:boolean) {
  const rnd=dice(157),sheet=new T.PlaneGeometry(1,1);
  const g=new T.InstancedBufferGeometry(),count=muzzle?19:12;
  g.index=sheet.index;
  g.setAttribute('position',sheet.attributes.position);
  g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*3},rnd),3));
  const mist=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{...air,power:{value:1},steam:{value:muzzle?0:1}},depthWrite:false,transparent:true,
    vertexShader:`
      attribute vec3 seed;
      uniform float time, power, steam;
      varying vec2 uvw;
      varying vec3 mist;
      void main(){
        float p=fract(.45*time+seed.x*.42);
        float falloff=sin(3.14159*p);
        vec3 centre=vec3((seed.y-.5)*.218-.56*p*p,(seed.z-.56)*.146+p*.19-.12*falloff,-.78*p);
        float size=.047+p*.49;
        if(steam>.5){
          p=fract(seed.x+time*.53);
          falloff=sin(3.14159*p);
          centre=vec3(.044*sin(seed.x*7.+p*5.+time)*p,p*.47,0.);
          size=.035+p*.32;
        }else if(seed.z>.62) {
          p=fract(seed.x+time*.32);
          falloff=.38*sin(3.14159*p);
          centre=vec3(.59*(seed.y-.5),.19+p*.57,.52+1.23*seed.x);
        }
        vec4 v=modelViewMatrix*vec4(centre,1.);
        v.xy+=size*position.xy*vec2(1.17,.68+.32*steam);
        uvw=position.xy;mist=vec3(seed.y,p,falloff*power);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 uvw;
      varying vec3 mist;
      uniform sampler2D grain;
      uniform float steam;
      void main(){
        float tex=texture2D(grain,uvw*.022+mist.xy*.047).r;
        float f=max(0.,1.-4.*dot(uvw,uvw));
        gl_FragColor=vec4(mix(vec3(.91,.727,.516),vec3(1.,.77,.46),steam),mist.z*f*f*(.007+.123*tex*tex)*mix(.68,1.,steam));
      }`
  }));
  mist.frustumCulled=false;
  root.add(mist);
  return mist;
}
