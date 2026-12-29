import * as T from 'three';
import { batch, box, cable, disc, finishes, group, ring, tau } from '../gagarin-1961/workshop';
import { rod, steel } from '../gagarin-1961/outdoors';
import { gloves } from '../gagarin-1961/gloves';
import { ease, wave } from './route';

// The elevator and the launch vehicle have different local origins. This
// bridge joins the two in metres. Inside the ball the instrument frame is mm.
export function threshold(scene:T.Scene,stairs:T.Group,camera:T.Camera) {
  const surface=new T.Group(),frame=steel(0x5b655b),paint=steel(0xb09554),dark=steel(0x1a2325),
    nickel=steel(0xaaa997,.63);
  const y=29.17;
  const left=new T.Vector3(-8.86,y,5.25),right=new T.Vector3(-.1,y,3.36);
  const path=group(surface);path.position.lerpVectors(left,right,.5);
  path.rotation.y=Math.atan2(left.z-right.z,right.x-left.x);
  box(path,frame,.87,-.103,0,8.84,.16,1.43);
  for(let i=14;i<93;i++)box(path,nickel,i*.111-5.12,-.014,0,.047,.037,1.36);
  for(let i=0;i<6;i++)box(path,dark,.87,-.184,-.6+i*.24,8.84,.073,.07);
  for(const k of [-1,1]){
    const end=k<0?3.56:5.21;
    for(let x=-3.56;x<=end;x+=.894){
      rod(path,frame,[x,-.09,k*.68],[x,1.03,k*.68],.024);
      box(path,dark,x,.036,k*.68,.12,.07,.107);
      disc(path,nickel,x,.092,k*.708,.027,.029,6);
    }
    for(const h of [.51,1.03])rod(path,h>.9?paint:frame,[-3.56,h,k*.68],[end,h,k*.68],.027,12);
  }
  box(surface,frame,0,y-.108,2.55,1.59,.19,2.32);
  for(let j=0;j<19;j++)box(surface,nickel,0,y-.004,1.38+j*.107,1.47,.017,.051);
  for(const k of [-1,1]){
    rod(surface,frame,[k*.731,y,1.61],[k*.731,y+1.06,1.61],.033);
    rod(surface,paint,[k*.731,y+1.06,1.61],[k*.731,y+1.06,2.64],.028,12);
    rod(surface,paint,[k*.731,y+1.06,2.64],[k*.731,y+.016,2.64],.028,12);
    box(surface,paint,k*.711,y+.05,2.05,.07,.104,1.19);
  }
  // Triangulated supports carry the transfer deck at the shaft
  // and tie its other end into the service truss, clear of the fairing.
  for(const k of [-1,1]){
    const corner=stairs.localToWorld(new T.Vector3(k*1.16,26,-4.93));
    const post=new T.Vector3(-7.82,y-.15,5.034-.62*k);
    rod(surface,frame,corner.toArray(),post.toArray(),.082);
    rod(surface,frame,corner.toArray(),[-8.46,29.03,5.04-.91*k],.06);
    box(surface,frame,-8.46,29.03,5.04-.91*k,1.27,.22,.14);
    rod(surface,frame,[-4.67,25.16,.28+k*1.19],[-4.23,28.99,4.2+.62*k],.084);
    rod(surface,frame,[-4.29,27.59,.28+k*1.19],[-1.84,28.91,3.68+.57*k],.105);
    for(let j=0;j<10;j++){
      const x=-3.47+j*.857;
      const depth=.65*k;
      rod(path,frame,[x,-.27,depth],[x+.42,-.63,depth],.036);
      rod(path,frame,[x+.42,-.63,depth],[x+.86,-.27,depth],.036);
    }
    rod(path,frame,[-3.51,-.64,.65*k],[5.13,-.64,.65*k],.058);
  }
  // A short neck let into the fairing, an open seat and two harness straps.
  // The same assembly continues into the seated view.
  const rim=seatRim();
  rim.position.set(0,30.43,1.387);surface.add(rim);
  box(surface,frame,0,29.277,1.966,1.18,.206,.46);
  box(surface,nickel,0,29.388,1.974,1.19,.025,.469);
  box(surface,paint,0,29.403,2.181,1.19,.017,.035);
  batch(surface);scene.add(surface);
  const sill=new T.Group();
  box(sill,frame,0,-.072,0,1.19,.117,1.34);
  for(let j=0;j<13;j++)box(sill,j%2?nickel:paint,j*.089-.54,-.012,0,.041,.017,1.34);
  batch(sill);scene.add(sill);
  sill.rotation.y=path.rotation.y;
  // Thinner pale inner covering. Hermetic gauntlets only enter at 08:45.
  const joints=new T.Group(),move=gloves(joints,finishes(),true);
  move(6,0,1);
  const pair=[...joints.children] as T.Group[];
  for(const hand of pair){
    joints.remove(hand);
    hand.position.set(0,0,0);hand.rotation.set(0,0,0);
    batch(hand);hand.scale.set(.00088,.00094,.00083);
    for(const m of hand.children)if(m instanceof T.Mesh)m.castShadow=false;
    scene.add(hand);
  }
  const eye=new T.Vector3(),rail=new T.Vector3(),end=new T.Vector3(),a=new T.Vector3();
  const start=new T.Quaternion(),next=new T.Quaternion(),angles=new T.Euler(0,0,0,'ZXY');
  const walk=new T.CatmullRomCurve3([left,new T.Vector3(-7.18,y,4.92),new T.Vector3(-4.8,y,4.38),
    new T.Vector3(-1.73,y,3.73),new T.Vector3(-.42,y,3.45),new T.Vector3(-.04,y,2.84),
    new T.Vector3(.037,y,2.29),new T.Vector3(.02,y,1.912)],false,'centripetal');
  return (s:number,side:boolean,step:number)=>{
    surface.visible=!side;
    sill.visible=!side;
    sill.position.lerpVectors(left,right,.041+.151*(1-ease(s,15.85,16.84)));
    sill.position.y-=.16*(1-ease(s,16.65,16.84));
    const grasp=wave(s,4.31,5.18,9.14,10.16);
    const bridge=ease(s,15.75,16.92),turn=ease(s,18.14,19.59);
    const progress=ease(s,16.03,20.64)*.891+.109*ease(s,20.64,22);
    const stepUp=ease(s,20.28,21.35),bend=ease(s,19.69,21.99);
    const down=wave(s,19.02,19.92,20.32,20.98);
    const pace=Math.sin(2*Math.PI*progress*15);
    if(bridge>0&&!side){
      start.copy(camera.quaternion);
      walk.getPointAt(progress,eye);
      eye.y+=1.595+.024*pace+.19*stepUp-.534*bend;
      camera.position.lerp(eye,bridge);
      a.set(.04,30.41-.016*pace,1.78);
      a.y-=down*1.137;
      a.lerp(end.set(eye.x+2.75,eye.y-.67-.32*Math.sin(7*progress),eye.z-.6),1-turn);
      camera.lookAt(a);
      next.copy(camera.quaternion);
      camera.quaternion.slerpQuaternions(start,next,bridge);
    }
    for(const [i,hand] of pair.entries()){
      const k=i?-1:1;
      hand.visible=!side&&((!i&&grasp>0)||s>=19.02);
      if(!hand.visible)continue;
      if(grasp>0){
        hand.scale.y=.00108;
        const z=-Math.min(2.58,.322*(step+1.12));
        rail.set(.902,Math.min(2.47,1.22-.651*z)-.043-.67*(1-grasp),z+.07);
        hand.position.copy(stairs.localToWorld(rail));
        hand.quaternion.copy(stairs.quaternion).multiply(next.setFromEuler(angles.set(-1.05,.02,-.28)));
        continue;
      }
      const approach=ease(s,19.02,19.59);
      hand.position.copy(eye).add(end.set(k*.37,-.94,-.12));
      // Keep wrists within reach of the moving shoulders. Lean over the
      // sill and take the handrail before transferring weight to the rim.
      const grip=wave(s,19.04,19.79,20.4,20.93);
      const press=ease(s,20.32+i*.13,21.27+i*.14);
      rail.set(eye.x+k*(.293+.10*grip),eye.y-.692+.196*grip,eye.z-.30-.165*grip);
      if(!i)rail.lerp(end.set(.684,30.10,Math.min(2.572,eye.z-.24)),grip);
      hand.position.lerp(rail,approach);
      hand.position.lerp(rail.set(k*.334,30.108+.105*i,1.858),press);
      const limit=end.copy(eye).add(a.set(k*.188,-.247,0));
      rail.subVectors(hand.position,limit);
      if(rail.length()>.606)hand.position.copy(limit).add(rail.setLength(.606));
      // The elbow is lower than the shoulder. The forearm points past
      // the rail, never through the optical centre during the lean.
      hand.quaternion.setFromEuler(angles.set(-1.17+.68*press,-k*(.29-.17*press),-k*(.23+.14*press)));
      hand.scale.y=.00102;
    }
  };
}

// The transfer pose uses the same harness on both sides of the unit
// conversion. Place it in the chair frame until it leaves the frustum.
export function seatRim(){
  const frame=steel(0x5b655b),dark=steel(0x1a2325),seat=steel(0x4b5552,.05),
    rubber=steel(0x242321),nickel=steel(0xaaa997,.63),web=steel(0xac996f,0),red=steel(0xb5300e);
  const rim=new T.Group();
  disc(rim,rubber,0,0,.003,.524,.025);
  for(let j=0;j<9;j++)ring(rim,j%2?dark:seat,0,0,.027+j*.036,.444,.038);
  for(const s of [-1,1]){
    box(rim,seat,s*.169,-.094,.048,.129,.48,.104,.04).rotation.z=s*.12;
    box(rim,web,s*.124,-.014,.111,.053,.429,.012,.004).rotation.z=s*-.21;
    box(rim,nickel,s*.121,.034,.124,.068,.053,.016);
    box(rim,seat,s*.121,.034,.134,.051,.016,.004);
    cable(rim,dark,.026,[[s*.157,-.28,.182],[s*.23,-.192,.149],[s*.261,.012,.158],[s*.23,.19,.143]]);
    box(rim,frame,s*.222,.009,.19,.054,.159,.062,.01);
    disc(rim,red,s*.217,.058,.226,.02,.018);
  }
  box(rim,seat,0,.233,.086,.293,.178,.094,.043);
  for(let j=0;j<6;j++)box(rim,dark,0,.176+.02*j,.14,.199,.005,.009);
  ring(rim,nickel,0,0,.329,.457,.057);
  ring(rim,rubber,0,0,.342,.401,.021);
  ring(rim,frame,0,0,.371,.479,.013);
  for(let i=0;i<30;i++){
    const a=tau*i/30,x=.459*Math.cos(a),y=.459*Math.sin(a);
    disc(rim,dark,x,y,.387,.016,.008,6);
    disc(rim,nickel,x,y,.393,.012,.01,6);
    box(rim,rubber,x,y,.398,.016,.002,.003).rotation.z=a*19;
  }
  return rim;
}
