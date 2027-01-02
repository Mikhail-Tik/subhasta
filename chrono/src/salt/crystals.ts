import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { AIR, LIGHT } from '../alkali/light';

/** Halite on the inner front wall. The same bevel is shared by the whole
 * deposit. The middle cluster is where the magnifier comes to rest. */
export const focusPoint = new T.Vector3(.024, -.059, .074);
export function crystals(shared: Record<string,T.IUniform>) {
  const shape = new RoundedBoxGeometry(1,1,1,1,.048);
  const material = new T.ShaderMaterial({
    uniforms: shared,
    vertexShader: `
      uniform float saltMass;
      varying vec3 vP,vN,local;
      varying float seed;
      void main() {
        seed=fract(float(gl_InstanceID)*.618034);
        float size=smoothstep(seed*.44,seed*.44+.56,saltMass);
        vP=(instanceMatrix*vec4(position*size,1.)).xyz;
        vN=mat3(instanceMatrix)*normal;
        local=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
      }`,
    fragmentShader: LIGHT + AIR + `
      varying vec3 vP,vN,local;
      varying float seed;
      uniform float glint, time;
      void main(){
        vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
        vec3 a=abs(local);
        float d=max(min(a.x,a.y),min(max(a.x,a.y),a.z));
        float width=clamp(fwidth(d),.002,.055);
        float bevel=smoothstep(.448-width,.487,d);
        float inc=max(dot(n,v),0.);
        float warm=max(dot(n,unit(FLAME-vP)),0.);
        float cool=max(dot(n,unit(vec3(-1.,-.5,.7))),0.);
        vec3 sky=mirrorOf(reflect(-v,n),.12);
        vec3 back=mirrorOf(refract(-v,n,.65),.22);
        // Faint nested square growth steps, visible in the largest faces.
        float stepLine=exp(-abs(d-.33-seed*.08)*75.)+exp(-abs(d-.45)*120.);
        float cloudy=.22+.85*seed;
        float vein=abs(fract((d+.014*sin(local.x*32.))*14.+seed)-.5);
        float scratch=1.-smoothstep(0.,.044+width,vein);
        vec3 c=mix(vec3(.047,.039,.026),vec3(.245,.239,.22),seed*seed)+.54*back+.32*sky;
        c+=vec3(.032)*scratch;
        c+=.13*mirrorOf(reflect(unit(v+local*.21),n),.18);
        c+=cloudy*(vec3(.32,.41,.54)*cool+vec3(1.,.73,.4)*warm*.78);
        c*=.73+.20*inc+.28*stepLine;
        c+=bevel*(.085+sky*.52+vec3(.085));
        float star=max(0.,dot(n,normalize(v+unit(vec3(-1.,-.2,.6)))));
        float sweep=exp(-abs(vP.x-.014-.027*fract(time*.8))*760.);
        c+=vec3(1.,.91,.76)*(pow(star,56.)*1.75+bevel*sweep*(.3+glint*8.));
        gl_FragColor=vec4(c,1.);
      }`
  });
  const pile = new T.InstancedMesh(shape,material,960);
  let seed=381;
  function rand() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const obj = new T.Object3D();
  for (let i=0;i<pile.count;i++) {
    const cluster = i<710;
    const x = cluster ? .024+(rand()+rand()-1)*.036 : (rand()-.5)*.091;
    const z = cluster ? .074+(rand()+rand()-1)*.021 : .039+rand()*.046;
    const r = Math.sqrt(.069**2-Math.max(z-.052,0)**2);
    const side = .00026+.00285*rand()**4;
    obj.position.set(x,-Math.sqrt(Math.max(.00032,r*r-x*x))+rand()*.002,z);
    obj.rotation.set(.21+(rand()-.5)*1.55,rand()*Math.PI,.39+(rand()-.5)*1.83);
    obj.scale.setScalar(side);
    obj.updateMatrix();
    pile.setMatrixAt(i,obj.matrix);
  }
  pile.frustumCulled=false;
  return pile;
}
