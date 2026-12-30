import * as THREE from 'three';
import { headAt, surface, type Face } from '../figure';
import { rng, smooth } from '../wind';
import { type Batch, type Point, tau } from './batch';

const {sin,cos,abs}=Math;
type Cut=0|1|2|3;
export function parting():Cut {
  if(import.meta.env.DEV && typeof location!=='undefined'){
    const choice=Number(new URLSearchParams(location.search).get('part'));
    if(choice===0 && new URLSearchParams(location.search).get('part')==='0')return 0;
    if(choice===1||choice===2||choice===3)return choice;
  }
  return 3;
}

// Follow the same skull section and the same child's proportions as the
// P-17 face. All distances are in its coordinates, even at the loose tips.
export function wetLocks(b:Batch,face:Face,line:(x:number,z:number)=>number,
    hair:THREE.Color,skin:THREE.Color,cut=parting()){
  const random=rng(9389),part=cut===1?-.085:cut===2?.355:-.48;
  const bend=cut===1?.056:cut===2?-.235:.312;
  const base=(a:number)=>line(sin(a),-cos(a))+.003*sin(9*a+.78)+.0017*sin(23*a);
  function point(a:number,y:number,height:number):Point{
    const [x,h,z]=headAt(y,sin(a),-cos(a),face);
    const crown=smooth(.071,.107,h),up=smooth(.039,.114,y);
    const r=Math.sqrt(Math.max(0,1-up*up));
    return [x*(1-.05*crown)+sin(a)*r*height,h-.006*crown+up*height,z*(1-.048*crown)-cos(a)*r*height];
  }
  const seam=(a:number,y:number)=>abs(sin(.5*(a-part-.049*sin(33*y)-.011*sin(251*y))))*2;
  function layer(a:number,y:number){
    const fill=smooth(base(a)-.004,base(a)+.019,y),side=smooth(.002,.057,y);
    const gap=smooth(.012,.094,seam(a,y));
    const strand=sin(21*a-53*y+2*sin(4*a+46*y))+.55*sin(43*a+56*y);
    return .00038+fill*(.0035+side*.0033+.0012*strand)*(1-side*(1-gap)*.93)*(1-.49*smooth(.09,.114,y));
  }
  function submit(g:THREE.BufferGeometry,gain:number,offset:number){
    const p=g.getAttribute('position'),tint=g.getAttribute('tint');
    const uv=new THREE.BufferAttribute(new Float32Array(3*p.count),3);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=Math.atan2(x,.006-z);
      // The wet part tapers before the nape. Shade the skin between roots,
      // without leaving a hole through to the back of the head.
      const gap=(1-smooth(.006,.078,seam(a,y)))*smooth(.051,.074,y)*smooth(.033,-.018,z);
      const ratio=gap*.27;
      const colour=hair.clone().multiplyScalar(tint.getX(i)*gain).lerp(skin,ratio);
      tint.setXYZ(i,colour.r,colour.g,colour.b);
      uv.setXYZ(i,part,bend+offset*.006,-11);
    }
    g.setAttribute('atlas',uv);b.add(g,0xffffff);
  }
  const sheet=surface(96,24,(u,v)=>{
    const a=u*tau,low=base(a)-.0054;
    const y=low+(.114-low)*sin(v*1.571);
    if(v===1)return [0,.114*face.long-.006+.0039,.005];
    return point(a,y,layer(a,y));
  },(u,v)=>.84+.12*sin(87*u-3*v)+.07*sin(260*u+12*v),{thin:(_,v)=>.93*smooth(.18,0,v)});
  submit(sheet,1,0);

  // Root, arched body and a wet tip lying along the temple or forehead.
  // Several fine hairs break away from each lock near its end.
  for(let i=0;i<44;i++){
    const start=(i+.82*random())/44*tau-Math.PI;
    const front=smooth(.14,.94,cos(start));
    const side=Math.sign(start-part);
    const fan=(cut===1?.091:cut===2?.226:.17)*side;
    const arc=fan+front*bend+.14*(random()-.5);
    const width=.033+.045*random(),length=.002+random()*.014+front*(cut===1?.004:cut===2?.012:.018);
    const onset=Math.min(.099,Math.max(.039,base(start)+.04)),shade=.79+.53*random();
    for(let f=0;f<(front>.25?4:2);f++){
      const stray=f>0,delta=stray?(random()-.5)*width*2.9:0;
      const spread=stray?.004+.011*random():width;
      const endY=Math.max(front*.025-.022*(1-front),base(start+arc)-length*(.77+.43*random()));
      const lock=surface(stray?1:3,11,(u,v)=>{
        const w=u*2-1,fall=v*v*(3-2*v);
        const a=start+delta*(1-.45*v)+arc*fall+.031*sin(5.8*v+i)*v
          +w*spread*(.68+.42*sin(v*3.7))*(1-.985*v**2.6);
        const y=onset+(endY-onset)*v+.003*abs(w)*sin(v*3.14);
        const root=smooth(0,.26,v),tip=smooth(.79,1,v);
        const height=layer(a,y)-.003*(1-root)+(.00065+(stray?.00035:.0025)*(1-w*w))*root*(1-tip)+(.00088-.00064*w*w)*tip;
        return point(a,y,height);
      },(u,v)=>.81+.24*sin(Math.PI*u)+.12*v,{open:true,thin:(_,v)=>.57*v**5});
      submit(lock,shade*(stray?1.21:1),i*.015);
    }
  }
}
