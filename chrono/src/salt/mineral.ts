import * as T from 'three';
import { LIGHT,AIR,NOISE } from '../alkali/light';
import { Bond,rest } from './bond';
import { ramp } from './reaction';
import { shells } from './shells';
import { at, axes, indexOf, radius, signAt, sites, type Sign } from './lattice';

const vertex=/* glsl */`
  attribute float charge;
  attribute vec3 litSide, darkSide;
  varying vec3 P,N,grain,blockA,blockB;
  varying float q,seed;
  varying vec3 axisX,axisY;
  void main(){
    q=charge;
    seed=fract(float(gl_InstanceID)*.618);
    grain=position;
    axisX=modelMatrix[0].xyz; axisY=modelMatrix[1].xyz;
    N=mat3(modelMatrix)*normal;
    blockA=litSide; blockB=darkSide;
    vec4 a=modelMatrix*instanceMatrix*vec4(position,1.);
    P=a.xyz;
    gl_Position=projectionMatrix*viewMatrix*a;
  }`;
const fragment=LIGHT+AIR+NOISE+/* glsl */`
  uniform float reveal;
  varying vec3 P,N,grain,blockA,blockB;
  varying float q,seed;
  varying vec3 axisX,axisY;
  void main(){
    float gold=step(0.,q);
    vec3 local=unit(grain);
    vec3 t=local*5.+vec3(seed*11.,seed,1.);
    float rough=heap(t);
    float dotty=noise(t*19.);
    vec3 n=unit(N+(.006+.012*gold)*vec3(dotty-.5,noise(t*17.)-.5,rough-.5));
    vec3 v=unit(cameraPosition-P);
    vec3 light=unit(vec3(4.3,6.1,2.8)-P*.38);
    float nv=max(0.,dot(n,v));
    float diffuse=dot(n,light);
    vec3 r=reflect(-v,n);
    float edge=pow(1.-nv,3.);
    vec3 positive=max(local,vec3(0.)),negative=max(-local,vec3(0.));
    float touch=dot(positive*positive,blockA)+dot(negative*negative,blockB);
    float contact=dot(pow(positive,vec3(13.)),blockA)+dot(pow(negative,vec3(13.)),blockB);
    float ao=(1.-.49*touch)*(1.-.76*contact);
    // Nearest-neighbour spheres cut into the apparent light source.
    // Test both the incident and reflected rays in the crystal frame.
    mat3 basis=mat3(axisX,axisY,cross(axisX,axisY));
    vec3 incident=light*basis, reflected=r*basis;
    float shadow=0.,mask=0.;
    float rad=mix(.64,.36,gold);
    for(int j=0;j<3;j++){
      vec3 e=vec3(0.);e[j]=1.;
      for(int k=0;k<2;k++){
        float occupied=k==0?blockA[j]:blockB[j];
        vec3 center=(k==0?e:-e)-local*rad;
        float l=max(0.,dot(incident,center));
        float a=max(0.,dot(reflected,center));
        float radius=1.-rad;
        shadow=max(shadow,occupied*(1.-smoothstep(radius*.61,radius*1.25,length(center-incident*l))));
        mask=max(mask,occupied*(1.-smoothstep(radius*.52,radius*1.31,length(center-reflected*a))));
      }
    }
    float clear=1.-shadow*.64;
    vec3 dir=unit(r+.23*P+.072*vec3(sin(9.*r.y),r.z,r.y));
    vec3 env=mirrorOf(vec3(dir.x,-dir.z,dir.y),.19+.096*gold);
    env=mix(env*(.15+.62*gold),mix(vec3(.31,.154,.057),vec3(.062,.21,.16),gold),mask);
    float nearLight=clamp(.55+.17*P.x+.12*P.y,.08,1.1);
    // Warm strip reflected in the curved face, and the softer room beyond.
    float fall=dot(r,light);
    float wick=exp(-abs(r.x-light.x)*29.-abs(r.y-light.y)*6.-abs(r.z-light.z)*18.);
    float window=exp(-abs(r.x+.81)*24.-abs(r.y-.28)*7.-abs(r.z-.46)*9.);
    float spark=pow(max(fall,0.),174.)+wick*1.7;
    vec3 lamp=vec3(1.,.635,.31);
    vec3 metal=vec3(1.,.50,.134);
    vec3 glass=vec3(.054,.198,.184);
    vec3 stone=mix(glass,metal,gold);
    float fleck=smoothstep(.81,.98,dotty)*(.13+rough)*.19;
    vec3 c=stone*(.045+.69*clear*max(diffuse,0.))*nearLight*(.52+.67*rough+.24*dotty);
    c+=env*mix(vec3(.23+edge),metal*1.26,gold);
    vec3 exitRay=refract(-v,n,.66);
    vec3 transmitted=mirrorOf(vec3(exitRay.x,-exitRay.z,exitRay.y),.18);
    float inclusion=heap(t+exitRay*2.7);
    float caustic=pow(max(0.,dot(n,unit(vec3(-.51,-.81,.13)))),6.);
    c+=(1.-gold)*(glass*(.26*inclusion+caustic*2.2*nearLight*clear)+transmitted*vec3(.18,.50,.46)*(.18+inclusion));
    c+=fleck*stone*.26;
    c+=glass*rough*edge*.28;
    c+=.16*stone*pow(max(dot(-v,light),0.),4.);
    c*=1.-.14*mask;
    c+=mask*mix(vec3(.115,.055,.019),vec3(.006,.065,.06),gold)*(.34+rough);
    c+=.033*lamp*noise(8.*t)*(.23+max(0.,diffuse))*nearLight;
    c+=lamp*(5.4*spark+.35*pow(max(fall,0.),21.))*(1.+gold)*nearLight*clear;
    c+=vec3(.28,.41,.51)*window*(1.-mask);
    c+=edge*(.36+.64*clear)*(lamp*max(0.,diffuse+.3)*.73+vec3(.036,.047,.067));
    c*=ao*(.56+.56*smoothstep(-2.,1.,P.y))*mix(1.,.63,smoothstep(.2,2.7,-P.z));
    gl_FragColor=vec4(c,reveal);
  }`;


export function mineral(shared:Record<string,T.IUniform>){
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-6,6,3.9,-3.9,.1,85);
  camera.position.z=26;
  const reveal={value:1};
  const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,transparent:true,uniforms:{reveal},
    vertexShader:`varying vec2 uv0; void main(){uv0=position.xy;gl_Position=vec4(uv0,0.,1.);}`,
    fragmentShader:NOISE+`
      varying vec2 uv0; uniform float reveal;
      void main(){
        vec2 p=uv0;
        float rim=exp(-length((p-vec2(.26,.26))*vec2(2.9,1.79)));
        float table=exp(-length((p-vec2(.08,-.74))*vec2(2.9,7.)));
        float shadow=exp(-length((p-vec2(.045,-.721))*vec2(3.4,20.)));
        float mist=heap(vec3(p*3.,1.));
        vec3 c=vec3(.003,.0026,.0022)+vec3(.081,.041,.018)*rim*(.2+mist);
        c+=vec3(.076,.037,.016)*table*(.43+mist);
        float foot=exp(-length((p-vec2(.075,-.73))*vec2(13.,49.)));
        c+=vec3(.016,.022,.019)*exp(-length((p-vec2(.10,-.77))*vec2(9.,21.)));
        c*=1.+.12*(noise(vec3(p.x*7.,p.y*234.,1.))-.5);
        gl_FragColor=vec4(c*(1.-.70*shadow)*(1.-.91*foot),reveal);
      }`
  }));
  bg.frustumCulled=false; bg.renderOrder=-50; scene.add(bg);
  const geom=new T.SphereGeometry(1,32,20);
  const signs=new T.InstancedBufferAttribute(new Float32Array(70),1);
  const pos=new T.InstancedBufferAttribute(new Float32Array(210),3);
  const neg=new T.InstancedBufferAttribute(new Float32Array(210),3);
  geom.setAttribute('charge',signs); geom.setAttribute('litSide',pos); geom.setAttribute('darkSide',neg);
  const cloud=new T.InstancedMesh(geom,new T.ShaderMaterial({transparent:true,uniforms:{...shared,reveal},vertexShader:vertex,fragmentShader:fragment}),70);
  cloud.frustumCulled=false;
  scene.add(cloud);
  const matrix=new T.Matrix4();
  function ball(i:number,x:number,y:number,z:number,r:number,s:Sign,contacts?:number[]){
    matrix.makeScale(r,r,r).setPosition(x,y,z);
    cloud.setMatrixAt(i,matrix);
    signs.setX(i,s);
    pos.setXYZ(i,contacts?.[0]??0,contacts?.[2]??0,contacts?.[4]??0);
    neg.setXYZ(i,contacts?.[1]??0,contacts?.[3]??0,contacts?.[5]??0);
  }
  function present(count:number){
    cloud.count=count;
    for(const attr of [signs,pos,neg,cloud.instanceMatrix])attr.needsUpdate=true;
  }
  const showShells=shells(scene);
  function update(b:Bond,alignment:T.Quaternion,grainSpan:number,shift:number,preview=0){
    const fade=b.phase==='return'?ramp(0,1.66,b.time):0;
    const h=b.half+(grainSpan-b.half)*fade;
    const dx=b.portrait?0:shift*.46*h*b.aspect, dy=b.portrait?-shift*.64*h:0;
    camera.left=-h*b.aspect+dx; camera.right=h*b.aspect+dx;
    camera.top=h+dy;camera.bottom=-h+dy;
    camera.updateProjectionMatrix();
    reveal.value=b.reveal*(1-preview);
    showShells(b,1-preview);
    cloud.quaternion.identity();
    if(b.atoms){
      const t=b.transfer;
      const p=b.donor;
      ball(0,p.x,p.y,0,.466*(1-t)+radius(1)*t,1);
      ball(1,-p.x,-p.y,0,.442*(1-t)+radius(-1)*t,-1);
      present(2);
    } else {
      cloud.quaternion.copy(b.rotation).slerp(alignment,fade);
      let count=0;
      const sizes=sites.map((_,i)=>b.size(i));
      sites.forEach((p,i)=>{
        const size=sizes[i]!;
        if(size<.001)return;
        const s=signAt(p),v=b.local(i);
        const contacts=axes.map(d=>(sizes[indexOf(at(p,d))]??0)*(1-b.spread));
        ball(count++,v.x,v.y,v.z,radius(s)*size,s,contacts);
      });
      if(b.phase==='add'){
        const v=b.moving;
        const z=1.67*ramp(0,.5,v.distanceTo(b.target));
        const u=new T.Vector3(v.x,v.y,z).applyQuaternion(b.rotation.clone().invert());
        ball(count++,u.x,u.y,u.z,radius(b.charge),b.charge);
      }
      present(count);
    }
  }
  function still(aspect:number){
    const b=new Bond();
    b.phase='grow';b.time=6;b.rotation.copy(rest);b.resize(aspect,1);
    update(b,rest,4,0);
  }
  return {scene,camera,still,update};
}
