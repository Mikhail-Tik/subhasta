import * as T from 'three';
import {batch,box,disc,enamel,group,painted,part,ring,tau} from '../gagarin-1961/workshop';
import type {ChairState} from '../gagarin-1961/seat';
import {ease,wave} from '../gagarin-zhizn/route';
import {ms,radius} from '../gagarin-zhizn/flight';
import {aims} from '../gagarin-zhizn/gaze';
import type {ReturnState} from './course';

// The watch is a reconstruction of an unnumbered 60-second mechanical
// instrument. The report gives the reading, not a photograph of the case.
export function stopwatch(live:T.Scene,hands:T.Group){
  const base=group(live),body=group(base);
  const chrome=enamel(0xb4b7aa,.69,.26),dark=enamel(0x262927,.28);
  disc(body,dark,0,0,-4,32,11,72);
  ring(body,chrome,0,0,1,30.5,2.1);
  disc(body,chrome,0,34,-3,3.2,8,20).rotation.x=1.571;
  for(let j=0;j<5;j++)disc(body,chrome,0,38+j,-3,5.2,.7,20).rotation.x=1.571;
  ring(body,chrome,0,45,-3,9,1);
  batch(body);
  const dial=painted(512,512,c=>{
    c.fillStyle='#e6dec6';c.fillRect(0,0,512,512);
    c.translate(256,256);
    for(let j=0;j<300;j++){
      c.fillStyle=j%25?'#1e2124':'#962512';
      const a=tau*j/300;
      c.save();c.rotate(a);c.fillRect(-1,-244,j%5?2:4,j%5?8:j%25?19:29);c.restore();
      if(j%25===0){
        c.textAlign='center';c.font='bold 43px serif';
        c.fillText(String(j/5||60),Math.sin(a)*181,14-Math.cos(a)*181);
      }
    }
    c.strokeStyle='#836a4d';c.beginPath();c.arc(0,0,139,0,tau);c.stroke();
  });
  part(base,enamel(0xffffff,0,.63,dial),new T.CircleGeometry(28.9,96),0,0,2.7);
  const needle=group(base,0,0,4);
  box(needle,enamel(0x9e2716),0,9,0,.66,36,.6);
  disc(base,dark,0,0,4,2.1,2,20);
  base.visible=false;
  const hand=hands.children[0],knee=hands.children[1];
  const target=new T.Vector3();
  return (r:ChairState)=>{
    const q=r.descent;
    base.visible=!!q&&q.s<17;
    if(!q)return;
    const s=q.s,rise=wave(s,-7.9,-3.8,12.6,16.9);
    const rest=1-ease(s,51,55);
    knee.position.lerp(target.set(-358,-419+5*Math.sin(.77*s),-504),rest*.96);
    hand.position.lerp(target.set(151,-307,-535),rest*.75);
    hand.position.lerp(target.set(66,-174,-477),rise);
    hand.position.y+=7*Math.sin(s*1.67)+q.jolt*21;
    hand.rotation.x=T.MathUtils.lerp(hand.rotation.x,-.18,rise);
    hand.rotation.z=T.MathUtils.lerp(hand.rotation.z,.33,rise);
    hand.rotation.y=T.MathUtils.lerp(hand.rotation.y,-.24,rise);
    base.position.copy(hand.position).add(target.set(-42,96,53));
    base.rotation.set(-.21,-.14,.07+.014*Math.sin(s*.83));
    needle.rotation.z=-tau*Math.min(40,Math.max(0,q.time-3.7))/60;
  };
}

const cues=[
  [-12,...aims[13]],[-9,27,-151,-802,51],[-6,-239,-486,-920,27],
  [-3,22,-93,-512,31],[2,22,-78,-501,30],[4.8,-239,-490,-920,22],
  [7,-239,-490,-920,22],[9.4,24,-68,-501,23],[12.15,24,-68,-501,23],
  [13.6,-239,-490,-920,19],[21.6,-239,-490,-920,19],[24.1,-239,-490,-920,21],
  [26.4,-212,31,-883,23],[27.9,-207,26,-887,28],
  [29.5,-142,-84,-883,36],[32,-240,-488,-923,24],
  [35,-240,-488,-923,19],[38,34,-155,-818,53],[43,43,-138,-810,42],
  [46,438,42,-998,21],[48,438,42,-998,21],[51,11,-98,-854,57],
  [53.82,-619,410,526,65],[55,-619,410,526,78],
];
// Only the default gaze moves. A pointer gesture holds the current view.
export function cabinAim(s:number){
  const i=Math.max(1,cues.findIndex(([t])=>t>=Math.min(55,s)));
  const a=cues[i-1],b=cues[i],u=ease(s,a[0],b[0]);
  const l=new T.Vector3().fromArray(a,1).normalize(),r=new T.Vector3().fromArray(b,1).normalize();
  const dest=l.lerp(r,u).normalize().multiplyScalar(870);
  return [dest.x,dest.y,dest.z,T.MathUtils.lerp(a[4],b[4],u)];
}
export function prepare(q:ReturnState,f:ChairState,aim:number[],quiet:boolean){
  const {s,heat}=q;
  f.descent=q;
  f.lat=q.lat;f.lng=q.lng;f.km=q.h/1000;f.dip=Math.acos(radius/(radius+f.km));
  f.seconds=q.clock-ms(9,21);f.time=480+s;
  f.roll=0;f.head=aim;
  f.right*=1-ease(s,-11.7,-9);
  f.scope=1-ease(s,29.4,31.3);
  f.filter=false;
  f.light=1;f.gap=ease(s,54,54.46);
  f.free=1-ease(q.g,.1,1);
  f.load=ease(q.g,.12,9.4);
  f.recoil=q.jolt*(quiet?.12:.86);
  f.chatter=q.vibration*Math.sin(s*71)*(quiet?.16:.96);
  f.flex=q.vibration*Math.cos(s*58)*(quiet?.19:1);
  f.beam=.17*heat+.83*f.gap;
  f.pass=.56+.26*Math.sin(s*1.81);
  f.dark=.51*heat;
}
