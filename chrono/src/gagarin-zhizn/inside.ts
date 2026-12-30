import * as T from 'three';
import { batch, box, cable, disc, enamel, group, painted, part, randomSequence, type Finishes } from '../gagarin-1961/workshop';
import { ease, wave } from './route';
import type { ChairState } from '../gagarin-1961/seat';

// Soft, quilted insulation covering the previously bare left hemisphere.
// The cable clips belong to the rigid shell. Only the slack loops move.
export function padding(root:T.Group,live:T.Scene,f:Finishes){
  const rand=randomSequence(39);
  const cloth=painted(768,768,c=>{
    c.fillStyle='#687d75';c.fillRect(0,0,768,768);
    for(let i=0;i<768;i+=2){
      c.fillStyle=i%4?'#131f2052':'#acae983d';c.fillRect(0,i,768,1);
      c.fillStyle='#adb7a722';c.fillRect(i,0,1,768);
    }
    for(let i=0;i<14000;i++){
      c.fillStyle=rand()<.5?'#ffefdd21':'#04171841';c.fillRect(768*rand(),768*rand(),4,2);
    }
    for(let d=0;d<2;d++){
      for(let j=0;j<4;j++){
        const x=192*j;
        c.fillStyle='#1c232784';c.fillRect(x,0,5,768);
        for(let i=0;i<768;i+=14){c.fillStyle='#d6d0b1b0';c.fillRect(x+7,i,2,9);}
      }
      c.transform(0,1,1,0,0,0);
    }
  });
  cloth.wrapS=cloth.wrapT=T.RepeatWrapping;
  const geo=new T.SphereGeometry(1250,202,130);
  const {position:p,uv}=geo.attributes,col=[];
  for(let i=0;i<p.count;i++){
    const a=uv.getX(i)*9,b=uv.getY(i)*4;
    const x=a+b+.022*Math.sin(31*b),y=a-b+.014*Math.sin(52*a);
    const u=Math.pow(Math.abs(Math.sin(4*x*Math.PI)*Math.sin(4*y*Math.PI)),.36);
    const r=(1260-43*u+1.4*Math.sin(307*x+21*y))/1250;
    p.setXYZ(i,p.getX(i)*r,p.getY(i)*r,p.getZ(i)*r);
    uv.setXY(i,x,y);
    const v=.37+.79*u;col.push(v,v,v);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  const pad=enamel(0xbac7c2,0,.94,cloth);pad.vertexColors=true;pad.side=T.BackSide;
  const wrapper=part(root,pad,geo,0,0,0);
  // The lining must not cast a rectangular shadow across the left wall.
  wrapper.name='insulator';
  const tray=group(root,-783,-90,-690);tray.rotation.y=.84;
  box(tray,f.blue,-44,0,0,168,364,36,18);
  for(const y of [-106,0,106]){
    box(tray,f.black,-44,y,19,148,89,18,7);
    for(const k of [-1,1]){
      disc(tray,f.steel,-44+k*32,y,32,23,21,14);
      disc(tray,f.rubber,-44+k*32,y,50,16,34,16);
    }
  }
  const clothBand=enamel(0xad9770);
  const leads=new T.Group();
  for(let j=0;j<5;j++){
    const b=j*12;
    cable(leads,[f.black,f.blue,clothBand][j%3],j===2?5:8,[
      [-770+b,178,-695-b],[-700+b,274,-733-b],[-584+b,287,-773-b],
      [-467+b,253,-837-b],[-299+b,248,-904-b],[-251+b,151,-971-b]]);
  }
  for(const x of [-633,-527,-390])box(leads,clothBand,x,x===-633?286:257,x===-633?-783:x===-527?-833:-889,19,28,105,6).rotation.y=-.51;
  batch(leads);root.add(leads);
  const slack=new T.Group();
  for(let j=0;j<4;j++){
    const d=j*15;
    cable(slack,j%2?f.rubber:f.blue,6,[[-748+d,-41,-582],[-639+d,-202,-625],
      [-577+d,-236,-698],[-479+d,-221,-784],[-423+d,-161,-833]]);
  }
  batch(slack);live.add(slack);
  const flash=new T.SpotLight(0xffdfaa,0,1600,.34,.43,2);
  flash.position.set(345,211,-306);live.add(flash,flash.target);
  return (r:ChairState)=>{
    slack.position.set(r.chatter*3,r.flex*6+11*r.recoil,-15*r.recoil);
    slack.rotation.z=.005*r.flex;
    flash.target.position.set(354-789*r.pass,-141-56*Math.sin(r.pass*3.14),-702);
    flash.intensity=r.beam*2.8e6;
  };
}

export type Drift={pen:T.Group,board:T.Group,water:T.Mesh};
export function falling(live:T.Scene,tablet:T.Group,pen:T.Group,bolt:T.Group,cord:T.BufferGeometry){
  const water=part(live,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 n,v;
      void main(){vec4 q=modelViewMatrix*vec4(position,1.);
        v=normalize(-q.xyz);n=normalMatrix*normal;
        gl_Position=projectionMatrix*q;}`,
    fragmentShader:`varying vec3 n,v;
      void main(){
        vec3 a=normalize(n),r=reflect(-normalize(v),a);
        float f=pow(1.-max(0.,dot(normalize(v),a)),.58);
        float w=pow(max(0.,dot(r,normalize(vec3(.62,.66,.4)))),47.);
        float g=pow(max(0.,dot(r,normalize(vec3(-.7,.21,.33)))),66.);
        float arc=exp(-abs(r.y+.43)*23.);
        vec3 c=vec3(.028,.086,.135)+f*vec3(.47,.79,1.)+
          (w*3.8+g*1.4+arc*.76)*vec3(.89,.97,1.);
        c+=vec3(.75,.28,.05)*smoothstep(.63,.98,-r.y);
        gl_FragColor=vec4(c,.37+.55*f+.45*w+.26*arc+.38*g);
        #include <colorspace_fragment>
      }`,
  }),new T.SphereGeometry(1,44,30),0,0,0);
  const end=new T.Vector3(),start=new T.Vector3(),pt=new T.Vector3(),v=new T.Vector3();
  const update=(r:ChairState,camera:T.Camera)=>{
    const s=r.time, t=s-257;
    const lift=wave(s,339,360,384,402),flight=ease(s,257,263);
    const freed=ease(s,361,380);
    const z=r.recoil;
    const see=r.objects;
    tablet.position.set(231-107*lift+r.chatter*3,-304+lift*(266+11*Math.sin(.51*s))+12*z+3*r.flex,
      -683+91*lift-17*z).lerp(v.set(157,-122,-470),see[2]);
    tablet.rotation.set(-.43+.35*lift+.01*r.flex,.23*lift-.21+.042*z,.21-.51*lift+.13*lift*Math.sin(s*.74)+.012*r.chatter);
    if(r.natural)tablet.rotation.set(
      T.MathUtils.lerp(tablet.rotation.x,-.12,see[2]),
      T.MathUtils.lerp(tablet.rotation.y,-.21,see[2]),
      T.MathUtils.lerp(tablet.rotation.z,.093,see[2]));
    tablet.updateMatrixWorld();
    start.set(66,78,14).applyMatrix4(tablet.matrixWorld);
    pen.position.set(292+5*r.chatter-145*flight-232*freed-292*ease(s,386,417),
      -266+74*z+flight*(122+21*Math.sin(t*.47))+lift*163+freed*140+172*ease(s,392,436)+4*r.flex,
      -617-135*z+61*flight+lift*71+freed*62);
    pen.position.x+=Math.sin(t*.39)*flight*32;
    const held=r.natural?wave(s,356.7,359,362,370):0;
    pen.position.lerp(v.set(148-20*(s-361),-152+16*(s-361),-415-12*(s-361)),held);
    pen.position.lerp(v.set(118,-79,-485),see[0]);
    pen.rotation.set(-.21+.36*lift+.018*r.chatter,.37*z+.17*flight,
      .42+.31*z+.037*r.flex+flight*(.11*t-.83)+.45*lift);
    if(held>0){
      pen.rotation.x=T.MathUtils.lerp(pen.rotation.x,.25,held);
      pen.rotation.y=T.MathUtils.lerp(pen.rotation.y,.24,held);
      pen.rotation.z+=Math.atan2(Math.sin(-.8+.41*(s-361)-pen.rotation.z),Math.cos(-.8+.41*(s-361)-pen.rotation.z))*held;
    }
    pen.rotation.z=T.MathUtils.lerp(pen.rotation.z,-.69,see[0]);
    end.set(0,-77,0).applyEuler(pen.rotation).add(pen.position);
    end.lerp(v.set(177+41*Math.sin(t*.3),-123,-583).lerp(start,.45),ease(s,361,365));
    bolt.position.copy(end);
    for(let i=0;i<=24;i++){
      const u=i/24,q=Math.sin(Math.PI*u);
      pt.lerpVectors(start,end,u);
      pt.y+=q*(-57+flight*132+z*101+11*r.flex+flight*15*Math.cos(3*u+t*.75));
      pt.z+=q*(39-136*z+4*r.chatter);
      cord.attributes.position.setXYZ(i,pt.x,pt.y,pt.z);
    }
    cord.attributes.position.needsUpdate=true;
    water.visible=s>344&&s<403;
    const bounce=see[1],size=(r.natural?8.15:13.5)*wave(s,344,351,394,403);
    water.position.set(28+38*Math.cos(.21*s)-34*bounce,-42+29*Math.sin(.26*s)+49*bounce,
      -388+32*Math.sin(s*.19)-38*bounce);
    const ripple=r.natural?.026*Math.sin(13.1*s)+.019*Math.cos(18*s)+.074*bounce*Math.sin(22.4*s):0;
    water.position.x+=ripple*11;
    const a=1+ripple+.033*Math.sin(s*8)+.17*bounce;
    water.scale.set(size/a,size*a,size);water.rotation.z=.34*Math.sin(s*3.4);
    return pt.copy(pen.position).project(camera);
  };
  return {objects:{board:tablet,water,pen},update};
}
