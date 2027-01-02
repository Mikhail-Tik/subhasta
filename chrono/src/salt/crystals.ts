import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { AIR, LIGHT, NOISE } from '../alkali/light';
import { deposit, wallRadius, type Grain } from './deposit';

function shadows(grains:Grain[]) {
  const w=2048,h=768,data=new Uint8Array(w*h);
  for(const g of grains){
    const p=g.box.center;
    const r=g.side*w/.138;
    const x0=w*(.5+p.x/.138)-r*.59, y0=h*p.z/.052-r*.44;
    for(let j=Math.max(0,Math.floor(y0-2*r));j<Math.min(h,y0+2*r);j++)
      for(let i=Math.max(0,Math.floor(x0-2*r));i<Math.min(w,x0+2*r);i++){
        const d=((i-x0)**2+(j-y0)**2)/(r*r);
        const k=i+j*w;
        data[k]=Math.max(data[k]!,Math.round(254*Math.exp(-d*1.06)));
      }
  }
  const map=new T.DataTexture(data,w,h,T.RedFormat);
  map.magFilter=T.LinearFilter; map.minFilter=T.LinearMipMapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  return map;
}

export function crystals(shared: Record<string,T.IUniform>) {
  const grains=deposit();
  const shadow=shadows(grains);
  const crust=new T.CylinderGeometry(wallRadius,wallRadius,.052,96,1,true,-1.29,2.58);
  crust.rotateX(Math.PI/2); crust.rotateZ(Math.PI); crust.translate(0,0,.026);
  const ground=new T.ShaderMaterial({
    side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,
    uniforms:{...shared,shade:{value:shadow}},
    vertexShader:`
      varying vec3 world;
      void main(){world=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
    `,
    fragmentShader:NOISE+`
      varying vec3 world;
      uniform float saltMass,zoom;
      uniform sampler2D shade;
      void main(){
        vec3 p=world;
        float mottle=heap(p*94.);
        float h=p.z+.009*(mottle-.52)+.0013*(noise(p*1070.)-.5);
        float rim=smoothstep(.01,.032,h)*(1.-smoothstep(.046,.052,h));
        float base=smoothstep(.19,.78,mottle+.44*rim);
        float rough=heap(p*3300.);
        float grain=noise(p*20200.);
        float coverage=smoothstep(0.,.69,saltMass)*rim*base*(1.-smoothstep(.045,.066,abs(p.x)));
        float occlusion=texture2D(shade,p.xz/vec2(.138,.052)+vec2(.5,0.)).r;
        vec3 ice=mix(vec3(.16,.19,.205),vec3(.42,.35,.255),smoothstep(-.025,.055,p.x));
        ice*=.16+rough*.71+grain*.23+max(0.,grain-.77)*2.;
        ice*=mix(.32,1.2,mottle);
        ice*=1.-occlusion*.74*smoothstep(.11,.65,saltMass);
        gl_FragColor=vec4(ice,coverage*(.55+.45*zoom));
      }
    `
  });
  const bed=new T.Mesh(crust,ground);
  bed.renderOrder=-1;
  const shape=new RoundedBoxGeometry(1,1,1,1,.025);
  const points=grains.flatMap(g=>g.contact.toArray());
  shape.setAttribute('contact',new T.InstancedBufferAttribute(new Float32Array(points),3));
  const material = new T.ShaderMaterial({
    uniforms: shared,
    vertexShader: `
      uniform float saltMass;
      attribute vec3 contact;
      varying vec3 vP,vN,local;
      varying float seed;
      void main() {
        seed=fract(float(gl_InstanceID)*.618034);
        float size=smoothstep(.09+seed*.30,.98,saltMass);
        // Growth is a homothety centred at the contact with the wall.
        vec3 p=position;
        float chip=clamp(dot(p,vec3(1.,sign(seed-.5),1.))-1.32,0.,.15);
        p-=sign(p)*chip*(.15+.31*seed);
        vec3 world=(instanceMatrix*vec4(p,1.)).xyz;
        // Preserve the mounting corner even on a chamfered box.
        if(length(world-contact)<.029*length(instanceMatrix[0].xyz))world=contact;
        vP=mix(contact,world,size);
        vN=mat3(instanceMatrix)*normal;
        local=p;
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
      }`,
    fragmentShader: LIGHT+AIR+NOISE+`
      varying vec3 vP,vN,local;
      varying float seed;
      uniform float glint,time,zoom;
      void main(){
        vec3 n=unit(vN),v=unit(cameraPosition-vP);
        vec3 a=abs(local);
        float d=max(min(a.x,a.y),min(max(a.x,a.y),a.z));
        float width=clamp(fwidth(d),.001,.12);
        float bevel=smoothstep(.47-width,.498,d);
        float inc=max(dot(n,v),0.);
        float warm=max(dot(n,unit(FLAME-vP)),0.);
        float cool=max(dot(n,unit(vec3(-1.,-.5,.7))),0.);
        vec3 sky=mirrorOf(reflect(-v,n),.13);
        vec3 back=mirrorOf(refract(-v,n,.65),.23);
        vec3 q=local+seed*11.;
        float crystal=heap(q*5.);
        float frost=noise(q*55.);
        float curve=d+.008*crystal+.0015*frost;
        float ledge=exp(-abs(curve-.341-seed*.052)*240.)+exp(-abs(curve-.432)*210.);
        float scratch=1.-smoothstep(0.,.034+width,abs(fract(curve*18.+seed)-.5));
        float inside=smoothstep(.20,.84,crystal*.84+.25*frost);
        vec3 c=mix(vec3(.031,.034,.037),vec3(.18,.195,.191),inside)+.62*back+.4*sky;
        c+=vec3(.044)*scratch;
        c+=(.23+.7*seed)*(vec3(.27,.32,.39)*cool+vec3(1.,.73,.4)*warm*.82);
        c+=vec3(.69,.74,.76)*pow(max(0.,dot(n,unit(vec3(-.24,-.8,.67)))),5.);
        c*=.36+.42*inc+.56*ledge;
        c*=mix(.44,1.05,smoothstep(-.53,.3,local.y));
        c+=bevel*(.14+sky*.61+vec3(.085));
        float star=max(0.,dot(n,unit(v+unit(vec3(-1.,-.2,.6)))));
        float sweep=exp(-abs(vP.x-.017-.009*fract(time*.8))*990.);
        c+=vec3(1.,.91,.76)*(pow(star,56.)*1.9+bevel*sweep*(.22+glint*10.));
        c=mix(vec3(.39,.36,.32),c,smoothstep(.08,.62,zoom));
        gl_FragColor=vec4(c,1.);
      }`
  });
  const gems = new T.InstancedMesh(shape,material,grains.length);
  grains.forEach((g,i)=>gems.setMatrixAt(i,g.matrix));
  gems.frustumCulled=false;
  ground.addEventListener('dispose',()=>shadow.dispose());
  return new T.Group().add(bed,gems);
}
