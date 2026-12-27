import * as T from 'three';
import { atmosphere, type Air } from './air';

// A brief exhalation into the still air, following both nostrils.
// Age rather than an accumulation buffer keeps a scrub backwards reversible.
export function exhale(u: Air) {
  const material = new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 pos;
      varying vec2 v;
      void main(){
        v=position.xy;
        vec4 centre=modelViewMatrix*vec4(0.,0.,0.,1.);
        pos=modelMatrix[3].xyz;
        gl_Position=projectionMatrix*(centre+vec4(position.xy,0.,0.));
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec2 v;
      void main(){
        float age=mod(time-.51,3.52);
        float w=age*.17+.025;
        vec2 centre=vec2(.34*(1.-exp(-age*1.7)),age*(.072*age-.15));
        vec2 p=v-centre;
        float vapour=billow(p*8.+vec2(-time*.42,time*.57));
        float cloud=(1.-smoothstep(.0,1.,length(p*vec2(.83,1.1))/w+.42-vapour));
        float a=cloud*smoothstep(0.,.57,age)*(1.-smoothstep(.86,2.6,age));
        gl_FragColor=vec4(.66,.70,.79,.32*a);
        #include <colorspace_fragment>
      }`
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 1.46), material);
  return { mesh, update(bit: T.Matrix4) { mesh.position.set(.05, 1.441, -1.475).applyMatrix4(bit) } };
}
