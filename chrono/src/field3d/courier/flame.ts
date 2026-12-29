import { floorAt } from './land';
import * as T from 'three';
import { atmosphere, type Air } from './air';

// The volume over each bed catches the light of the embers at its foot.
// Face the eye about the vertical only, so that even a close fire meets its logs.
export function firesAt(u: Air, beds: number[][]) {
  const geo = new T.PlaneGeometry(3.8, 6).translate(0, 3, 0);
  const material = new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 pos;
      varying vec2 v;
      varying float seed;
      void main(){
        vec3 p=instanceMatrix[3].xyz;
        vec3 side=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));
        pos=p+position.y*vec3(0.,1.,0.)+side*position.x;
        v=position.xy;seed=p.x*2.49;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec2 v;
      varying float seed;
      void main(){
        float t=time+seed;
        float h=v.y;
        vec2 p=vec2(v.x-h*.09,h);
        float cloud=billow(p*vec2(3.7,1.7)-vec2(seed,t*.68));
        float s=abs(p.x+(cloud-.5)*(.6+h*.4));
        float smoke=(1.-smoothstep(.0,.14+h*.32,s))*(.12+.38*cloud)*smoothstep(.27,1.,h)*(1.-smoothstep(.8,5.8,h));
        float glow=exp(-3.3*length(p-vec2(0.,.31)));
        float f=0.;
        if(h<1.2 && abs(p.x)<.69){
          float w=billow(vec2(p.x*6.,h*3.-t*4.));
          vec2 a=vec2(p.x+.3*(w-.5)*h,h-.13);
          float tongues=billow(a*vec2(16.,3.9)-vec2(seed,t*5.2));
          f=smoothstep(.0,.25,.62*w+1.07*tongues-.21-length(a*vec2(2.4,1.03)));
          f*=(1.-smoothstep(.0,1.12,h))*(.39+.88*tongues);
        }
        float light=clamp(glow*.92+f*1.4,0.,1.);
        vec3 color=mix(vec3(.34,.384,.463),vec3(1.,.43,.083),light);
        color+=f*f*vec3(.94,.57,.34);
        float alpha=(light+smoke)*(.39+.61*exp(-.09*max(0.,length(cameraPosition-pos)-7.)))*smoothstep(.0,.15,h)*(1.-smoothstep(19.,85.+glass*178.,length(cameraPosition-pos)));
        gl_FragColor=vec4(pow(color,vec3(2.2)),min(1.,alpha));
        #include <colorspace_fragment>
      }`});
  const fire = new T.InstancedMesh(geo, material, beds.length);
  beds.forEach(([x, z], i) => fire.setMatrixAt(i, new T.Matrix4().makeTranslation(x, floorAt(x, z), z)));
  return fire;
}
