import * as THREE from 'three';
import { surface } from '../figure';
import { rng, smooth } from '../wind';
import { Batch, colour, tau } from './batch';

const {sin,cos,exp,sqrt,abs}=Math;
const bulb=(x:number,w:number)=>exp(-((x/w)**2));

/** A baby's cranium accounts for most of its head. Keep the tip of the nose,
 * lips, chubby cheeks and tiny chin continuous with the skin, below the brow.
 * Co-ordinates here are in metres, looking down -Z. */
export function littleOne(b:Batch,seed:number){
  const pose=b.frame.clone(),role=b.fabric,fold=b.fold;
  const linen=colour(0xd9c8ad).lerp(colour(0xc7ab83),.5+.39*sin(seed));
  b.frame.multiply(new THREE.Matrix4().makeTranslation(.005,1.239,-.207)).multiply(new THREE.Matrix4().makeRotationZ(-.36));
  // A tucked envelope, with the ends overlapping across the chest.
  const wrap=(u:number,v:number,thick:number):[number,number,number]=>{
    const a=u*tau, w=(.089+.008*sin(5*v)+.003*sin(3*a+2*v)+.002*cos(6*a-2*v+seed)+thick)*
      smooth(0,.28,v)**.34*smooth(1,.77,v)**.38;
    return [v*.398-.171,w*cos(a)-.017*sin(3.14*v),w*.95*sin(a)+.004*cos(6*a+9*v+seed)*sin(Math.PI*v)];
  };
  b.add(surface(34,20,(u,v)=>wrap(u,v,0),(_,v)=>.81+.16*v),linen);
  for(const [j,start] of [.31,.5,.66].entries()){
    b.add(surface(22,8,(u,v)=>{
      const t=start+.21*v+.087*(j%2?1:-1)*cos(u*tau+.26)+.016*sin(2*u*tau+seed);
      return wrap(u,Math.min(.998,t),.002+.004*j+.004*sin(Math.PI*v)+.002*sin(.9+v*4+6*u));
    },(u,v)=>.82+.14*sin(v*2.64)+.068*cos(2*u*tau+v)+.08*smooth(.84,1,v)),linen);
  }
  b.oval([-.105,.031,.008],[.086,.071,.081],linen,0,0,15);
  b.frame.multiply(new THREE.Matrix4().makeTranslation(-.123,.057,-.052)).multiply(new THREE.Matrix4().makeRotationX(.37+.09*cos(seed)))
    .multiply(new THREE.Matrix4().makeRotationY(-.18+.16*sin(seed)));
  // A newborn's head circumference is about 34 cm. Scale cap and skin
  // together, leaving enough space in the crook of the adult's arm.
  b.frame.scale(new THREE.Vector3(.763,.788,.792));
  const skin=colour(0xe2b196).lerp(colour(0xd3a78c),.3+.3*cos(seed));
  const sx=.073+.0025*sin(seed), sy=.078+.002*sin(seed*.76);
  const fuzz=rng(Math.round(seed*717));
  const cheek=(x:number,y:number)=>bulb(abs(x)-.031,.019)*bulb(y+.027,.019);
  function profile(x:number,y:number){
    const a=abs(x);
    const dome=.071*sqrt(Math.max(0,1-(x/sx)**2-(y/sy)**2));
    return -dome-.0163*cheek(x,y)-.0061*bulb(x,.027)*bulb(y+.046,.023)
      +.002*bulb(a-.022,.015)*bulb(y+.012,.009)-.003*bulb(a-.024,.02)*bulb(y-.001,.011)
      -.0111*bulb(x,.0097)*bulb(y+.027,.0087)-.0047*bulb(x,.0064)*bulb(y+.019,.012)
      -.0013*bulb(a-.0068,.0031)*bulb(y+.03,.003)
      +.0011*bulb(x,.002)*bulb(y+.037,.005)
      -.0021*bulb(x,.012)*bulb(y+.043,.006);
  }
  function skull(u:number,v:number){
    const a=tau*u, t=Math.PI*(v-.5), x=sx*sin(a)*cos(t), y=sy*sin(t);
    return [x,y,cos(a)>0?profile(x,y):-.079*cos(a)*cos(t)] as [number,number,number];
  }
  b.add(surface(66,52,skull,(u,v)=>{
    const [x,y]=skull(u,v),flush=cheek(x,y);
    const shade=.09*bulb(x,.009)*bulb(y+.035,.004)+.057*bulb(abs(x)-.021,.016)*bulb(y+.013,.011);
    return [1+.034*flush-shade,.981-.143*flush-shade,.96-.084*flush-shade];
  }),skin);
  for(const k of [-1,1]){
    b.oval([k*.061,-.017,.001],[.011,.015,.008],skin);
    // A sleepy upward glance, with the lower lid pressing up over the iris.
    // The four surfaces meet at the canthi. Keep the whites in half shadow.
    const eye=(u:number,v:number)=>{
      const x=k*(.0112+.020*u),w=sin(Math.PI*u)**.75;
      const y=-.0148+.0005*u+w*((.0049+.00038*k)*v-.0021);
      return [x,y,profile(x,y)-.00032-.00137*w*(.89+.19*sin(Math.PI*v))] as [number,number,number];
    };
    b.add(surface(24,8,eye,(u,v)=>{
      const pupil=bulb((u-.491)*.02+.0011*k,.0048)*bulb((v-.74)*.004,.0054);
      const iris=1-smooth(.19,.56,pupil), light=bulb(u-.429,.035)*bulb(v-.61,.14);
      return [.135+iris*.565+.88*light,.077+iris*.495+.91*light,.057+iris*.448+.96*light];
    },{open:true}),0xdcd2c1);
    for(const top of [0,1]){
      const lid=surface(21,6,(u,v)=>{
        const [x,edge,z]=eye(u,top),w=sin(Math.PI*u);
        const y=edge+(top?1:-1)*v*w*(top?.0078:.0053);
        return [x,y,profile(x,y)+(1-v)**2*(z-.000087-profile(x,edge))-.00178*sin(3.14*v)*w+.0004*v*v];
      },(_u,v)=>.89+.11*v,{open:true});
      // Blend the lid into the same normals as the adjacent cheek. A hard
      // lighting seam here is very visible when the player lifts the baby.
      const pos=lid.getAttribute('position'),norm=lid.getAttribute('normal');
      const n=new THREE.Vector3(), tangent=new THREE.Vector3();
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),e=.001;
        tangent.set(profile(x+e,y)-profile(x-e,y),profile(x,y+e)-profile(x,y-e),-2*e).normalize();
        n.fromBufferAttribute(norm,i);
        if(n.dot(tangent)<0)n.negate();
        n.lerp(tangent,.59+.41*smooth(0,pos.count*.53,i)).normalize();
        norm.setXYZ(i,n.x,n.y,n.z);
      }
      b.add(lid,skin);
    }
    b.add(surface(19,1,(u,v)=>{
      const [x,y,z]=eye(u,1);
      return [x,y+.00049*v*sin(Math.PI*u),z-.00016];
    },undefined,{open:true}),0x855745);
    for(let j=0;j<35;j++){
      const start=.011+.022*fuzz(),dy=.0021*fuzz();
      b.add(surface(1,3,(u,v)=>{
        const x=k*(start+.0038*v),y=dy-.0006+.0039*sin(76*Math.abs(x))+.00029*u;
        return [x,y,profile(x,y)-.00023];
      },undefined,{open:true}),0xd09e83);
    }
    b.oval([k*.0047,-.0307,profile(k*.0047,-.0307)-.0001],[.00126,.00072,.0005],0xb17864);
  }
  for(const k of [-1,1]){
    b.add(surface(18,6,(u,v)=>{
      const x=(u-.5)*.021, w=sin(Math.PI*u);
      const y=-.043+.00121*w+k*.00065*w+k*v*w*(k<0?.0036:.0023+.0009*bulb(abs(x)-.003,.002));
      return [x,y,profile(x,y)-.00012-w*.0018*sin(v*2.91)];
    },(_u,v)=>.73+.27*sin(v*2.37),{open:true}),k>0?0xcb8975:0xd89a83);
  }
  for(let i=0;i<124;i++){
    const s=2*fuzz()-1,y0=(.061+.012*fuzz())*sqrt(1-.78*s*s),length=.003+.013*fuzz();
    b.add(surface(1,5,(u,v)=>{
      const y=y0-length*v,x=(.052+.006*v)*s+.007*v*v+u*.00039;
      return [x,y,profile(x,y)-.00036];
    },undefined,{open:true}),colour(0xc99e81,.87+fuzz()*.24));
  }
  // A small opening under the upper lip.
  b.add(surface(20,3,(u,v)=>{
    const x=(u-.5)*.02,w=sin(Math.PI*u),y=-.043+.00121*w+.00165*(v-.5)*w;
    return [x,y,profile(x,y)-.00019];
  },undefined,{open:true}),0x915647);
  // The inner edge cradles the cheeks, leaving the nose and mouth uncovered.
  b.add(surface(48,14,(u,v)=>{
    const a=tau*u,t=v*2.13,edge=.036*sin(a)-.006*sin(3*a)-.016;
    return [(.072+.003*cos(5*a+seed))*cos(a)*cos(t*.68),.084*sin(a)*cos(t*.68),
      -.041+edge+.169*v-.004*sin(6*a+v*4)];
  },(u,v)=>.9+.06*sin(4*tau*u+2*v)+.12*smooth(.13,0,v)),linen);
  b.add(surface(22,9,(u,v)=>{
    const x=(u-.5)*.155,y=-.055-.021*v+.032*(2*u-1)**2+.012*(u-.5);
    return [x,y,Math.min(profile(x,y)-.002,-.049+.011*v)-.009*sin(Math.PI*v)];
  },(_u,v)=>.82+.15*sin(v*3),{open:true}),linen);
  // Roll the edge over the crown and back along the baby's far cheek.
  b.add(surface(54,12,(u,v)=>{
    const a=-.69+u*4.31, t=v*Math.PI*.85;
    const dart=sin(a*5+seed+2*v);
    const d=.057+.008*sin(a*2+seed)+.0031*sin(6*a)+.026*sin(t)+.0031*dart;
    const x=d*cos(a), y=d*sin(a)*1.06;
    return [x,y,Math.min(profile(x,y),-.026)-.004-.006*sin(t)+.057*v*v+.002*dart];
  },(u,v)=>.81+.14*sin(4*v)+.057*cos(u*17+v*2),{open:true}),linen);
  // The free wrist appears between the two folds. Four flexed fingers and
  // thumb meet at a single fleshy pad below the near cheek.
  b.oval([.078,-.061,-.038],[.028,.031,.047],linen,0,.23,10);
  b.oval([.076,-.054,-.071],[.017,.023,.013],skin,.22,0,11);
  for(let j=0;j<4;j++){
    const x=.063+.0073*j,y=-.041+.004*sin(j*1.16);
    b.oval([x,y,-.075-j*.001],[.0045,.0092-.00056*j,.0057],skin,-.27,0,8);
    b.oval([x-.0022,y-.0028,-.081-j*.001],[.0043,.0057,.0036],skin,.36,0,7);
  }
  b.oval([.066,-.052,-.083],[.006,.012,.0063],skin,-.87,.12,9);
  const head=b.frame.clone();
  b.frame=pose;b.fabric=role;b.fold=fold;
  return head;
}
