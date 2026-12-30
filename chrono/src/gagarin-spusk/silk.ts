import * as T from 'three';
import {group,part,tau} from '../gagarin-1961/workshop';
import {level} from '../gagarin-1961/plough';
import {ease} from '../gagarin-zhizn/route';

// The crown, ribs and skirt are one continuous surface. Lines follow the
// sampled rim vertices while the reserve unrolls and later spills on the soil.
export function parachute(scene:T.Scene,reserve:boolean){
  const root=group(scene),rows=25,count=reserve?26:28,cols=count*6;
  const geo=new T.PlaneGeometry(1,1,cols,rows);
  const points=geo.attributes.position;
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
      col*=1.-.31*edge-.14*stitch;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  }),geo,0,0,0);
  sail.frustumCulled=false;
  const lineGeo=new T.BufferGeometry();
  const vertex=new T.BufferAttribute(new Float32Array(count*6),3);
  lineGeo.setAttribute('position',vertex);
  const cords=new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:0xede2c2}));
  cords.frustumCulled=false;root.add(cords);
  const radius=reserve?3.42:4.41,rope=reserve?6:9,sign=reserve?1:-1;
  const ct=Array.from({length:cols+1},(_,i)=>[Math.cos(tau*i/cols),Math.sin(tau*i/cols),Math.sin(Math.PI*(i%6)/6)]);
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
    const dist=reserve?8.2:10.5;
    const stream=reserve?(1-open)*pull:0;
    for(let j=0;j<=rows;j++){
      const {r,y:top,v}=sweep[j];
      for(let i=0;i<=cols;i++){
        const [ca,sa,bill]=ct[i],lobe=1-.053*(1-bill);
        const gust=.49*Math.sin(ca*9.1+sa*24.2+s*2.71+j*.26)+.51*Math.sin(ca*8.1+sa*6.4-s*2.09);
        const X=ca*r*span*lobe,Z=sa*r*span*lobe;
        const Y=top*radius*(.73+.035*bill)+(.06+.13*v)*gust;
        const airX=midX+X*up+Y*dx+stream*(1.8+.28*gust-.28*v);
        const airY=y+up*base+Y*up-X*dx-stream*(base-1+3.9*v);
        const airZ=midZ+Z-stream*(2.7-v);
        const landX=x+sign*4.7+X+.27*gust,landZ=z-dist+.68*Z+.48*Math.sin(X+s*1.6);
        const landY=lay?level(landX,landZ)+.14+.17*bill+.14*gust+.92*top*(.58+.42*Math.cos(X*2.2+s*1.45)):0;
        const a=airX+lay*(landX-airX),b=airZ+lay*(landZ-airZ);
        const fall=airY+lay*(landY-airY);
        points.setXYZ(j*(cols+1)+i,a,fall,b);
        if(j===rows&&i<cols&&i%6===0){
          const k=i/3;
          vertex.setXYZ(k,x+(ca>0?.31:-.31),y+.86-lay*1.92,z-.09+sa*.04);
          vertex.setXYZ(k+1,a,fall,b);
        }
      }
    }
    vertex.needsUpdate=points.needsUpdate=true;
  };
}
