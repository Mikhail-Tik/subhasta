import * as T from 'three';
import {group,part,tau} from '../gagarin-1961/workshop';
import {level} from '../gagarin-1961/plough';
import {ease} from '../gagarin-zhizn/route';

// The crown, ribs and skirt are one continuous surface. Lines follow the
// sampled rim vertices while the reserve unrolls and later spills on the soil.
export function parachute(scene:T.Scene,reserve:boolean){
  const root=group(scene),rows=25,count=reserve?26:28,cols=count*6;
  const geo=new T.PlaneGeometry(1,1,cols,rows);
  const points=(geo.attributes.position as T.BufferAttribute).setUsage(T.StreamDrawUsage);
  const sail=part(root,new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{panels:{value:count},dye:{value:reserve?.78:1}},
    vertexShader:`varying vec3 p;varying vec2 fabric;
    void main(){p=(modelMatrix*vec4(position,1.)).xyz;fabric=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`
    uniform float panels,dye; varying vec3 p;varying vec2 fabric;
    void main(){
      vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
      float incidence=dot(normal,normalize(vec3(.82,1.,.48)));
      float sun=pow(max(0.,dot(normalize(p-cameraPosition),normalize(vec3(.82,1.,.48)))),12.);
      float a=fabric.x*panels,x=fract(a),r=fabric.y;
      float ridge=sin(x*3.14159);
      float seam=smoothstep(.009,.029,min(x,1.-x));
      float weave=sin(a*18.85+7.*sin(r*6.+a*1.2)+r*44.);
      float edge=1.-smoothstep(.0,.085,min(r,1.-r));
      float stitch=1.-smoothstep(.004,.017,min(fract(5.*r),1.-fract(5.*r)));
      float bounce=.31+.44*abs(incidence)+.28*ridge+.022*weave+.035*sin(a*3.);
      vec3 col=mix(vec3(.44,.034,.008),vec3(1.69,.38,.041),bounce*bounce)*dye;
      col+=sun*vec3(1.27,.81,.31);
      col*=.57+.43*seam;
      col*=mix(.63+.22*ridge,1.,smoothstep(-1.,1.3,p.y));
      col*=1.-.31*edge-.14*stitch;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  }),geo,0,0,0);
  sail.frustumCulled=false;
  const lineGeo=new T.BufferGeometry();
  const segments=9;
  const vertex=new T.BufferAttribute(new Float32Array(count*segments*6),3);
  lineGeo.setAttribute('position',vertex.setUsage(T.StreamDrawUsage));
  const cords=new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:0xede2c2,transparent:true,opacity:.72}));
  cords.frustumCulled=false;root.add(cords);
  const radius=reserve?3.42:4.41,rope=reserve?6:9,sign=reserve?1:-1;
  // Both gusts have a fixed angular component. Separate that phase from
  // the clock so the inner loop only multiplies precomputed coefficients.
  const ct=Array.from({length:cols+1},(_,i)=>{
    const ca=Math.cos(tau*i/cols),sa=Math.sin(tau*i/cols),bill=Math.sin(Math.PI*(i%6)/6);
    const a=ca*9.1+sa*24.2,b=ca*8.1+sa*6.4;
    return {ca,sa,bill,lobe:1-.053*(1-bill),aCos:.49*Math.cos(a),aSin:.49*Math.sin(a),b};
  });
  const slow=new Float32Array(cols+1);
  const sweep=Array.from({length:rows+1},(_,j)=>{
    const v=j/rows,phi=.12+v*1.38;
    return {r:Math.sin(phi),y:Math.cos(phi),v};
  });
  return (s:number,x:number,y:number,z:number)=>{
    const launch=reserve?68:61.74;
    root.visible=s>=launch;
    if(!root.visible)return;
    const open=reserve?ease(s,74.8,76.35):ease(s,61.81,62.86);
    const lay=ease(s,reserve?94.34:94.05,reserve?97.8:97.34);
    const pull=ease(s,launch,launch+1.14);
    const span=radius*(.054+.946*open);
    const incline=sign*ease(s,73.8,76.35)*(reserve?.64:.43)+.046*Math.sin(s*1.47+(reserve?0:2));
    const dy=Math.sqrt(rope*rope-span*span);
    const dx=Math.sin(incline),up=Math.cos(incline);
    const base=1.13+dy*pull;
    const tilt=sign*.047*Math.sin(s*1.28);
    const midX=x+sign*.26+dx*base,midZ=z+tilt*base;
    const dist=reserve?5.5:7.5;
    const stream=reserve?(1-open)*pull:0;
    for(let i=0;i<=cols;i++)slow[i]=.51*Math.sin(ct[i].b-s*2.09);
    const release=ease(s,94.07,95.78);
    for(let j=0;j<=rows;j++){
      const {r,y:top,v}=sweep[j];
      const phase=s*2.71+j*.26,sin=Math.sin(phase),cos=Math.cos(phase);
      for(let i=0;i<=cols;i++){
        const {ca,sa,bill,lobe,aCos,aSin}=ct[i];
        const gust=aSin*cos+aCos*sin+slow[i];
        const X=ca*r*span*lobe,Z=sa*r*span*lobe;
        const Y=top*radius*(.73+.035*bill)+(.06+.13*v)*gust;
        const airX=midX+X*up+Y*dx+stream*(1.8+.28*gust-.28*v);
        const airY=y+up*base+Y*up-X*dx-stream*(base-1+3.9*v);
        const airZ=midZ+Z-stream*(2.7-v);
        let a=airX,b=airZ,fall=airY;
        if(lay){
          const landX=x+sign*4.27+X+.27*gust,landZ=z-dist+.61*Z+.48*Math.sin(X+s*1.6);
          const landY=level(landX,landZ)+.073+.13*bill+.16*gust+.73*top*(.58+.42*Math.cos(X*2.2+s*1.45));
          a+=lay*(landX-airX);b+=lay*(landZ-airZ);fall+=lay*(landY-airY);
        }
        points.setXYZ(j*(cols+1)+i,a,fall,b);
        if(j===rows&&i<cols&&i%6===0){
          const k=i/3*segments;
          const ax=x+(ca>0?.31:-.31)+release*sign*.43,az=z-.285+sa*.04-.42*release;
          const ay=y+.86-release*2.44;
          for(let seg=0;seg<=segments;seg++){
            const u=seg/segments;
            const px=ax+(a-ax)*u+(lay?lay*.063*Math.sin(u*9.+i)*Math.sin(u*Math.PI):0);
            const pz=az+(b-az)*u;
            const under=release?level(px,pz)+.042:0;
            const py=ay+(fall-ay)*u;
            const Y=release?Math.max(under,py-4.9*release*u*(1.-u)):py;
            if(seg>0)vertex.setXYZ(k+seg*2-1,px,Y,pz);
            if(seg<segments)vertex.setXYZ(k+seg*2,px,Y,pz);
          }
        }
      }
    }
    cords.material.opacity=.78-.47*lay;
    vertex.needsUpdate=points.needsUpdate=true;
  };
}
