// T-80 family silhouette, after Ф1 (AP 9310041372) and Ф2 (Огонёк).
// No unit badges or reconstructed crew identities.
import * as T from 'three';
import { ramp } from './moment';
import { openings } from './windows';
import { armourFinish, Batch, type Point, tau, tint, random } from './forms';

export const line = [
  { x:6.78, z:-28.9, hull:-1.07 },
  { x:-8.55, z:-30, hull:-.74 },
  { x:11.65, z:-36.3, hull:-1.17 },
  { x:-1.28, z:-36.5, hull:-1.04 },
];
const iron=0x433f39, tyre=0x252422, shadow=0x18191a, dust=0x957e5b;
function chassis(paint:number,seed:number,running:Batch){
  const b=new Batch(),rand=random(seed);
  const panel=()=>tint(paint,.78+.34*rand());
  const trim=tint(paint,1.25);
  b.box([0,.89,.27],[2.65,.99,5.96],0x404031);
  b.box([0,1.23,.27],[3.23,.47,5.95],paint);
  b.box([0,1.04,-2.96],[3.16,.39,1.33],panel(),[-.45,0,0]);
  b.box([0,.7,-3.16],[2.85,.23,.71],panel(),[.51,0,0]);
  for(const s of [-1,1]){
    const side=s*1.43;
    // Tread shoes pass round the idler and drive sprocket.
    const belt:Point[]=[[side,.06,-2.41],[side,.06,2.37],[side,.43,3.07],
      [side,.77,3.33],[side,1.13,3.08],[side,1.14,-3.02],[side,.82,-3.34],
      [side,.53,-3.18],[side,.06,-2.41]];
    for(let i=1;i<belt.length;i++){
      const a=belt[i-1],d=belt[i],h=d[1]-a[1],z=d[2]-a[2],l=Math.hypot(h,z),n=Math.round(l/.155);
      const turn:Point=[-Math.atan2(h,z),0,0];
      for(let j=0;j<n;j++){
        const t=(j+.5)/n, y=a[1]+h*t, k=a[2]+z*t;
        running.box([side,y,k],[.56,.109,l/n*.96],tint(iron,.71+rand()*.55),turn);
        running.rod([side-.3,y,k],[side+.3,y,k],.035,tint(dust,.4+rand()*.6),.036,6);
        if(i>1 && i!==5) running.box([side,y-.057*z/l,k+.057*h/l],[.5,.03,.032],dust,turn);
      }
    }
    for(let j=-1;j<=6;j++){
      const z= j===-1?-2.99:j===6?2.97:-2.31+j*.917;
      const y= j<0||j>5?.775:.462, r=y>.5?.298:.356;
      running.rod([side-.21,y,z],[side+.21,y,z],r,tyre,r,28);
      running.rod([side+s*.19,y,z],[side+s*.23,y,z],r*.85,panel(),r*.84,24);
      running.add(new T.TorusGeometry(r*.76,.019,5,25),trim,[side+s*.234,y,z],[1,1,1],[0,Math.PI/2,0]);
      running.rod([side+s*.234,y,z],[side+s*.283,y,z],r*.44,paint,r*.31,16);
      for(let k=0;k<10;k++){
        const a=tau*k/10;
        running.oval([side+s*.246,y+r*.54*Math.cos(a),z+r*.54*Math.sin(a)],[.015,.021,.021],iron,5);
      }
    }
    // Rubber skirts, hanging panels with ribs, hinges, latches and mud flaps.
    b.box([s*1.47,1.35,0],[.67,.16,6.52],paint);
    b.box([s*1.43,1.02,3.37],[.66,.65,.07],0x3a362d,[.06,0,0]);
    b.box([s*1.43,1.37,3.34],[.73,.13,.18],paint);
    for(let j=0;j<8;j++) {
      const z=2.82-j*.805;
      b.box([s*1.793,1.23,z],[.009,.039,.74],tint(paint,.55));
      b.box([s*1.794,.661,z],[.008,.019,.74],trim);
      b.box([s*1.75,1,z],[.081,.75,.79],tint(paint,.6+.4*rand()));
      b.box([s*1.78,1.32,z],[.105,.069,.78],trim);
      if(j>=4) {
        b.box([s*1.815,1.11,z],[.146,.56,.78],panel(),[0,0,s*.093]);
        b.box([s*1.883,.92,z],[.047,.026,.74],tint(paint,.5));
        for(const dz of [-.27,.27]) b.rod([s*1.86,1.16,z+dz],[s*1.91,1.16,z+dz],.025,trim);
      }
      b.box([s*1.47,1.445,z],[.61,.142,.79],panel());
      for(const dz of [-.29,0,.29]) b.oval([s*1.843,1.31,z+dz],[.03,.021,.023],iron,5);
    }
    b.box([s*1.42,1.297,3.445],[.22,.12,.085],iron);
    b.box([s*1.42,1.3,3.49],[.156,.076,.022],0x843023);
    // Deck hatches, tow eyes, rear stowage.
    b.box([s*.66,1.465,2.5],[1.15,.113,1.32],panel());
    for(let j=0;j<13;j++) b.box([s*.66,1.523,2.01+j*.081],[.95,.038,.041],iron);
    b.box([s*.91,.91,3.29],[.42,.8,.16],panel());
    b.add(new T.TorusGeometry(.118,.042,6,18),iron,[s*.93,.71,3.42]);
    b.wire([[s*.93,.71,3.42],[s*.86,.62,3.48],[s*.59,.65,3.47],[s*.29,.78,3.45],[0,.81,3.45]],.02,dust);
  }
  b.box([0,1.13,3.28],[1.33,.52,.17],iron);
  for(let i=0;i<6;i++) b.box([0,.947+.081*i,3.379],[1.33,.031,.095],0x5c5540,[.24,0,0]);
  b.rod([-1.26,.53,3.36],[1.26,.53,3.36],.091,0x574737,.078,12);
  for(const x of [-1,-.82,.82,1]) b.box([x,.54,3.38],[.047,.21,.17],0x312e24);
  return b;
}
function turret(p:number,seed:number) {
  const b=new Batch(),rand=random(seed);
  const pal=tint(p,1.23);
  b.rod([0,1.42,0],[0,1.61,0],1.28,iron,1.32,32);
  b.oval([0,1.79,-.21],[1.59,.58,1.88],p,32);
  b.rod([0,1.94,-.21],[0,2.25,-.21],1.34,p,1.09,24);
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      const a=.32+j*.203;
      const turn:Point=[-.33,-a*s,0];
      const x=s*1.58*Math.sin(a),z=-.21-1.89*Math.cos(a);
      b.box([x,1.91,z],[.34,.41,.24],tint(p,.82+rand()*.44),turn);
      b.box([x*.95,2.117,z*.95],[.328,.08,.31],pal,[-.56,-a*s,0]);
    }
    b.box([s*1.28,1.908,.74],[.47,.54,.92],p,[0,-s*.2,0]);
    b.box([s*1.28,2.19,.74],[.5,.044,.97],pal,[0,-s*.2,0]);
    b.rod([s*.602,2.21,0],[s*.602,2.37,0],.424,iron,.375,24);
    b.rod([s*.602,2.34,0],[s*.602,2.424,0],.41,p,.38,24);
    b.box([s*.7,2.45,-.08],[.27,.11,.145],pal);
    b.box([s*.7,2.46,-.16],[.215,.061,.015],shadow);
    for(let j=0;j<4;j++){
      const x=s*(1.36-.091*j),z=-.74-j*.22;
      b.rod([x,2.12,z],[x*1.09,2.34,z-.18],.069,iron,.061,10);
    }
    b.wire([[s*1.51,1.9,.84],[s*1.55,1.92,1.44],[s*.88,1.92,1.87],[0,1.91,1.9]],.029,iron);
  }
  b.box([0,1.91,1.42],[2.1,.57,.51],p);
  b.box([0,2.21,1.42],[2.13,.043,.56],pal);
  b.rod([-1.33,2.13,1.61],[.76,2.13,1.61],.163,0x726449,.186,16);
  for(let i=0;i<27;i++) {
    const x=i*.074-1.28;
    b.add(new T.TorusGeometry(.161+rand()*.017,.018,5,13),tint(0x796f54,.85+rand()*.26),[x,2.13,1.61],[1,1,1],[0,Math.PI/2,0]);
  }
  for(const x of [-1.06,-.26,.51]) b.rod([x,2.13,1.61],[x+.07,2.13,1.61],.199,iron,.199,16);
  b.rod([-.98,2.04,.94],[-.98,2.46,.94],.052,iron,.031);
  b.wire([[-.98,2.43,.94],[-.99,3.44,.98],[-.94+(seed%3-1)*.21,4.79+seed%3*.33,1.24]],.011,iron);
  b.rod([.66,2.28,.04],[.66,2.74,.04],.099,iron);
  b.box([.64,2.75,.05],[.18,.18,.72],iron);
  b.rod([.66,2.76,-.27],[.97,2.78,-1.36],.031,shadow);
  b.box([.89,2.67,.1],[.32,.32,.46],p);
  for(let i=0;i<4;i++) b.box([.89,2.56+i*.063,.337],[.31,.019,.015],iron);
  b.oval([.02,1.91,-1.86],[.43,.36,.43],0x635843);
  b.rod([-.28,1.93,-1.6],[.28,1.93,-1.6],.32,p);
  return b;
}
export function armour(scene:T.Scene) {
  const groups:T.Group[]=[];
  const recoil:T.Mesh[]=[];
  const muzzle=new T.Vector3();
  line.forEach(({x,z,hull},i)=>{
    const color=[0x93905b,0x797951,0x767852,0x77704b][i];
    const group=new T.Group();
    group.position.set(x,-.15,z);
    groups.push(group);
    scene.add(group);
    const wheels=new Batch();
    const base=chassis(color,i+21,wheels).mesh(group,true,armourFinish);
    const track=wheels.mesh(scene,true,armourFinish);
    track.name='running-gear';track.position.copy(group.position);track.rotation.y=hull;
    base.rotation.y=hull;
    const cupola=turret(color,30+i).mesh(group,true,armourFinish);
    const sight=new T.Vector3(...openings[i]).sub(new T.Vector3(x,1.78-.15,z)).normalize();
    cupola.rotation.y=Math.atan2(-sight.x,-sight.z);
    const tube=new Batch();
    tube.rod([0,0,-1.4],[0,0,-6.47],.135,color,.091,18);
    for(const [d,r,l] of [[2,.205,.31],[3.11,.15,.09],[3.76,.182,.71],[4.55,.132,.08],[5.75,.115,.1],[6.37,.106,.136]]){
      tube.rod([0,0,-d],[0,0,-d-l],r,tint(color,.83),r,20);
    }
    const gun=tube.mesh(cupola,true,armourFinish);
    gun.name="barrel";
    gun.position.y=1.78;
    gun.rotation.x=Math.asin(sight.y);
    if(!i){
      gun.localToWorld(muzzle.set(0,0,-6.5));
      recoil.push(gun);
    }
  });
  return {muzzle:muzzle.toArray() as Point, update:(elapsed:number)=>{
    const t=Math.max(elapsed,0), q=ramp(t,0,.06)*Math.exp(-3.44*t)*Math.sin(15*t);
    const slide=.71*ramp(t,0,.048)*(1-ramp(t,.117,.74));
    const gun=recoil[0];
    gun.position.set(0,1.78-slide*Math.sin(gun.rotation.x),slide*Math.cos(gun.rotation.x));
    const g=groups[0];
    g.position.z=line[0].z+.158*q;
    g.position.y=-.15-.072*Math.abs(q);
    g.rotation.x=.066*q;
    g.rotation.z=.018*q;
  }};
}
