import * as T from 'three';
import { atmosphere, type Air } from './air';

// Two staggered trains of wisps. Each has a finite life measured from
// leaving a nostril, so replay needs neither particles nor stored frames.
export function exhale(u: Air) {
  const geometry = new T.InstancedBufferGeometry();
  const quad = new T.PlaneGeometry(2, 2);
  geometry.setIndex(quad.index);
  geometry.setAttribute('position', quad.attributes.position);
  geometry.instanceCount = 32;
  const respiration = { value: 0 }, quiet = { value: 0 };
  const material = new T.ShaderMaterial({
    uniforms: { ...u, respiration, quiet }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float respiration, quiet;
      varying vec3 pos;
      varying vec2 v;
      varying float age, density, seed;
      void main(){
        float side=float(gl_InstanceID%2)*2.-1.;
        float emission=float(gl_InstanceID/2)*.083;
        seed=float(gl_InstanceID)*.524;
        age=mod(respiration-.51-emission,3.53);
        float pulse=smoothstep(-.14,.21,emission)*(1.-smoothstep(.74,1.37,emission));
        density=(1.-.96*quiet)*pulse*(1.-smoothstep(.14,1.44,age));
        float jet=1.-exp(-3.1*age);
        vec3 centre=vec3(side*(.053+.205*jet)+.198*age*age,
          1.441-.152*jet+.37*age*age,-1.463-.43*jet-.085*age);
        centre.xz+=.034*age*vec2(sin(seed),cos(seed*1.4));
        pos=(modelMatrix*vec4(centre,1.)).xyz;
        v=position.xy;
        float radius=(.044+.249*age)*step(.001,density);
        vec4 eye=viewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*(eye+vec4(v*radius,0.,0.));
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec2 v;
      varying float age, density, seed;
      void main(){
        vec2 p=v*(1.4+age)+vec2(seed-age,seed*.57+age*1.63);
        float mist=billow(p);
        float edge=1.-smoothstep(.03,1.,length(v)+.48-mist);
        float a=edge*mix(.145,.031,smoothstep(.03,.68,age))*density;
        float backlit=dawn(normalize(pos-cameraPosition))*smoothstep(5.,68.,cameraPosition.x);
        vec3 colour=mix(vec3(.55,.61,.69),vec3(1.,.812,.491),backlit);
        gl_FragColor=vec4(colour,(1.+.91*backlit)*a*smoothstep(.22,.69,mist));
        #include <colorspace_fragment>
      }`
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = mesh.matrixAutoUpdate = false;
  return { mesh, update(bit: T.Matrix4, clock = u.time.value, drink=0, work=0) {
    quiet.value=drink+(1-drink)*(.49*u.day.value-.45*work);
    respiration.value = clock;
    mesh.matrix.copy(bit);
    mesh.matrixWorldNeedsUpdate = true;
  } };
}
