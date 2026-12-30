import { prepareAtlas } from './motor';
import { spareField, surface } from './surface';
import { clouds, ocean } from './air';
import type { Light } from './light';
import * as T from 'three';
import { clamp, EARTH_KM as R, llToVec, smoothstep } from '../core/math';
import { Earth } from '../globe/earth';
import { Air } from '../globe/air';
import { at, launch, speeds, type Flight } from './physics';
import { random, sunRay, V } from './light';

const up=new V(...llToVec(52.81,-.63));
const west=new V().crossVectors(up,new V(0,1,0)).normalize();
const north=new V().crossVectors(west,up).normalize();
const frame=new T.Matrix4().makeBasis(west,up,north);
export const polar=(r:number,s:number)=>up.clone().multiplyScalar(r/R).addScaledVector(north,-s/R);
const sunlight=sunRay.clone().applyMatrix4(frame);

function mountain(){
  const position:number[]=[],colour:number[]=[],rand=random(81);
  const divisions=144,rings=44;
  const points:T.Vector3[][]=[];
  for(let k=0;k<=rings;k++){
    const t=k/rings;
    points.push([]);
    for(let i=0;i<divisions;i++){
      const a=i*Math.PI*2/divisions;
      const r=165*t**1.35*(1+.21*Math.cos(5*a)+.08*Math.sin(13*a+t)+.11*rand());
      const h=100*(1-t)**1.8+t*(1-t)*(36*Math.sin(6*a-t)+14*Math.cos(27*a)+21*rand())-4*t;
      points[k].push(new V(r*Math.cos(a),R+h,r*Math.sin(a)).applyMatrix4(frame).divideScalar(R));
    }
  }
  function face(a:T.Vector3,b:T.Vector3,c:T.Vector3){
    const normal=new T.Triangle(a,b,c).getNormal(new V());
    const day=Math.max(0,normal.dot(sunlight)), snow=smoothstep(55,85,(a.length()-1)*R+15*rand());
    const col=new V(.22,.19,.21).lerp(new V(.63,.65,.74),snow).multiplyScalar(.62+rand()*.25);
    col.addScaledVector(new V(.97,.63,.30),day*.75);
    for(const q of [a,b,c]){position.push(q.x,q.y,q.z);colour.push(col.x,col.y,col.z);}
  }
  for(let k=0;k<rings;k++)for(let i=0;i<divisions;i++){
    const j=(i+1)%divisions,a=points[k],b=points[k+1];
    face(a[i],b[j],b[i]);face(a[i],a[j],b[j]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,3));
  const mesh=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 c; void main(){gl_FragColor=vec4(c,1.);}`}));
  return mesh;
}

/** Ribbon of constant screen thickness. The centreline is exactly the sampled flight.
 * Discard the part beyond the clock even if the camera has stopped. */
function ribbon(f:Flight){
  const geom=new T.BufferGeometry(),points:number[]=[],others:number[]=[],params:number[]=[],indices:number[]=[];
  for(let i=0;i<f.path.length;i++){
    const a=f.path[i],b=f.path[i===f.path.length-1?i-1:i+1];
    const p=polar(a.x,a.y), q=polar(b.x,b.y);
    for(const s of [-1,1]){
      points.push(p.x,p.y,p.z); others.push(q.x,q.y,q.z);
      params.push(s*(b.t>a.t?1:-1),a.t/f.duration);
    }
    if(i){const j=2*i;indices.push(j-2,j-1,j,j,j-1,j+1);}
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setAttribute('other',new T.Float32BufferAttribute(others,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(params,2));geom.setIndex(indices);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{screen:{value:new T.Vector2()},progress:{value:1},heightScale:{value:1},isCurrent:{value:1}},
    vertexShader:`
      uniform vec2 screen;uniform float heightScale;attribute vec3 other;varying vec2 trail;
      vec3 raised(vec3 p){
        float radius=max(.0001,length(p));
        return p*((1.+(radius-1.)*heightScale)/radius);
      }
      void main(){
        vec4 a=projectionMatrix*modelViewMatrix*vec4(raised(position),1.);
        vec4 b=projectionMatrix*modelViewMatrix*vec4(raised(other),1.);
        float wa=abs(a.w)<1.e-7?1.e-7:a.w, wb=abs(b.w)<1.e-7?1.e-7:b.w;
        vec2 delta=(b.xy/wb-a.xy/wa)*screen;
        vec2 d=delta/max(.000001,length(delta));
        a.xy+=vec2(-d.y,d.x)*uv.x*vec2(13.)/max(screen,vec2(1.))*a.w;
        trail=uv; gl_Position=a;
      }`,
    fragmentShader:`
      uniform float progress,isCurrent;varying vec2 trail;
      void main(){
        if(trail.y>progress)discard;
        float a=abs(trail.x);
        vec3 c=mix(vec3(1.,.46,.13),vec3(1.,.95,.72),1.-smoothstep(.015,.23,a));
        float glow=exp(-a*4.)*.48+(1.-smoothstep(.06,.21,a))*.76;
        gl_FragColor=vec4(c,glow*(.69+isCurrent*.31));
      }`
  });
  return new T.Mesh(geom,mat);
}

function spark(){
  const dot=document.createElement('canvas');dot.width=dot.height=128;
  const ctx=dot.getContext('2d')!,g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'white');g.addColorStop(.14,'#fff6c9');g.addColorStop(.17,'#ffa442');
  g.addColorStop(.36,'#ff790362');g.addColorStop(1,'#ff6a0000');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(dot),transparent:true,depthWrite:false}));
}
export const flights=speeds.map(launch);

export async function planet(renderer:T.WebGLRenderer,light:Light,observed=false){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.001,110);
  const earth=new Earth(),air=new Air(),peak=mountain(),trails=flights.map(ribbon);
  const head=spark(),ends=trails.map(()=>head.clone()),size=new T.Vector2();
  const base=window.__CHRONO_TEX??'tex/';
  const atlas=observed?await surface(renderer):undefined;
  if(!atlas){
    await prepareAtlas(renderer,earth);
    await earth.build(renderer,base,null,false,()=>{});
  }
  const grain=observed?atlas?.field??spareField():light.grain.value;
  if(observed)ocean(earth.mesh.material as T.ShaderMaterial,grain,atlas);
  const source=observed?new V(.77,.51,-.33).normalize().applyMatrix4(frame):sunlight;
  const weather=clouds(grain,source);
  if(observed)await weather.read();
  scene.add(weather.sky,earth.mesh,air.group,peak,...trails,...ends,head);
  camera.up.copy(up);
  for(const u of [earth.uniforms,air.uniforms])u.sun.value.copy(source);
  earth.uniforms.haze.value.set(.36,.56,.81);
  earth.uniforms.tint.value.set(.83,.69,.4);
  earth.uniforms.saturation.value=1.16;
  air.uniforms.rim.value.set(.24,.53,1);
  const origin=polar(R,0);
  // In the local tangent frame y is altitude, x west and -z south, in km.
  function pose(local:T.PerspectiveCamera,altitude:number,build:number,history:number[],id:number,fraction:number,seat=0,diagram=0){
    camera.fov=local.fov;camera.aspect=local.aspect;camera.far=Math.max(110,3*altitude/R);
    air.uniforms.sun.value.copy(source);earth.uniforms.sun.value.copy(source);
    weather.sky.material.uniforms.sun.value=air.uniforms.sun.value;
    camera.near=clamp(altitude/R*.025,.00000025,.06);
    camera.position.copy(local.position).applyMatrix4(frame).divideScalar(R).add(origin);
    camera.quaternion.setFromRotationMatrix(frame).multiply(local.quaternion);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const distance=(camera.position.length()-1)*R;
    for(const u of [earth.uniforms,air.uniforms])u.camP.value.copy(camera.position);
    earth.uniforms.exposure.value=1.13+.29*smoothstep(5000,250,distance);
    air.group.visible=altitude>24;
    weather.visibility.value=smoothstep(10,46,distance);
    weather.sky.visible=distance>10;
    peak.visible=build>0; peak.position.copy(up).multiplyScalar((build-1)*100/R);
    renderer.getDrawingBufferSize(size);
    const scale=(p:T.Vector3)=>camera.position.distanceTo(p)*Math.tan(camera.fov*Math.PI/360)/size.y;
    for(const [i,line] of trails.entries()){
      const u=i===id?fraction:history[i];
      line.visible=u>0 && build===1 && seat<.72;
      const uniforms=line.material.uniforms;
      uniforms.heightScale.value=i===6?1:1+5*diagram;
      line.material.depthTest=diagram<.99;
      uniforms.screen.value.copy(size); uniforms.progress.value=u;uniforms.isCurrent.value=+(id===i);
      const end=ends[i]; end.visible=line.visible && u===1 && flights[i].result==='land';
      if(end.visible){
        const p=flights[i].path.at(-1)!;
        end.position.copy(polar(p.x,p.y)).multiplyScalar(1.00008);end.material.depthTest=diagram<.99;
        end.scale.setScalar(72*scale(end.position));
      }
    }
    head.visible=seat<.72 && build===1 && id>=0 && fraction<1;
    if(head.visible){
      const q=at(flights[id],fraction);head.position.copy(polar(q.x,q.y));
      if(id!==6)head.position.setLength(1+(head.position.length()-1)*(1+5*diagram));
      head.material.depthTest=diagram<.99;head.scale.setScalar(146*scale(head.position));
    }
    return distance;
  }
  return {scene,camera,pose,earth,peak,air,weather,head,trails:[...trails,...ends,head]};
}

/** The last sliver of the lookout, in the foreground plane with the held apple.
 * A bent arm's shadow trails the wind-up, then leaves the rock at release. */
export function ledge(){
  const geom=new T.PlaneGeometry(2,2);
  const mat=new T.ShaderMaterial({uniforms:{pass:{value:-2},throwTime:{value:-1},aspect:{value:1}},depthWrite:false,
    vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,.9999,1.);}`,
    fragmentShader:`
      varying vec2 q;uniform float throwTime,aspect,pass;
      float hash(vec2 p){return fract(sin(dot(p,vec2(49.21,38.73)))*4128.4);}
      float noise(vec2 p){
        vec2 v=floor(p),u=fract(p);
        return mix(mix(hash(v),hash(v+vec2(1.,0.)),u.x),mix(hash(v+vec2(0.,1.)),hash(v+vec2(1.)),u.x),u.y);
      }
      float bar(vec2 a,vec2 b,vec2 p){
        vec2 t=b-a;
        return length(p-a-t*clamp(dot(p-a,t)/max(.000001,dot(t,t)),0.,1.));
      }
      void main(){
        vec2 p=vec2((q.x-1.)*aspect,q.y);
        if(p.x< -1.6||p.y>-.23)discard;
        vec2 st=p*vec2(5.,12.);
        float h=noise(st)*.56+noise(st*3.)*.26+noise(st*11.)*.12+.06*hash(floor(p*330.));
        if(p.y>-.51+.31*p.x+.25*(h-.5))discard;
        float u=smoothstep(-.64,-.19,throwTime)-smoothstep(-.19,.0,throwTime);
        vec2 elbow=vec2(-.23+.18*u,-.78);
        vec2 wrist=vec2(-.51+.38*u,-.66-.1*u+.67*smoothstep(-.19,.045,throwTime));
        float shadow=min(bar(elbow,wrist,p)-.062,length(p-wrist)-.114);
        shadow=min(shadow,bar(vec2(.33,-1.25),elbow,p)-.105);
        float sun=.32+.68*smoothstep(-.012,.015,shadow);
        vec2 centre=vec2(-.44-1.4*pass,-.74+.76*pass);
        vec2 shift=(p-centre)*vec2(.64,1.);
        float moving=1.-smoothstep(.061,.132,length(shift));
        gl_FragColor=vec4(mix(vec3(.16,.125,.113),vec3(.97,.703,.426),h*h*sun)*(1.-.91*moving),1.);
      }`
  });
  const rock=new T.Mesh(geom,mat);rock.frustumCulled=false;rock.renderOrder=-10;
  return rock;
}
