import * as T from 'three';
import { batch, box, disc, group } from '../gagarin-1961/workshop';
import { rod, steel } from '../gagarin-1961/outdoors';
import { ease } from './route';
import { apron } from './apron';
import { threshold } from './threshold';
import { stairsStudy } from './suit';

// Same datum, turn and treads as the service stair. The cab rides along
// the fixed posts. The last pose shares the harness datum with the cabin.
export function ride(camera:T.PerspectiveCamera,scene:T.Scene) {
  const frame=group(scene,-6,0,7.05);frame.rotation.y=1.11;
  const car=new T.Group(),grey=steel(0x656d6c),milk=steel(0xc3c2a9),rust=steel(0x764932);
  for(const side of [-1,1]){
    const x=side*.81;
    rod(car,grey,[x,0,0],[x,1.98,0],.034);
    for(const y of [.23,.68,1.08]){
      rod(car,y===1.08?milk:grey,[x,y,-1],[x,y,0],.025);
      rod(car,y===1.08?milk:grey,[-.8,y,0],[.8,y,0],.024);
    }
    for(let j=0;j<11;j++)rod(car,grey,[x,.02,-j*.09],[x,1.06,-j*.09],.006);
    for(const h of [.08,1.24,1.73]){
      box(car,rust,x,h,0,.1,.085,.078,.008);
      disc(car,milk,x,h,.044,.018,.02,6);
    }
  }
  box(car,grey,0,-.09,-.58,1.68,.15,1.32);
  for(let i=-17;i<=17;i++)box(car,milk,i*.046,-.01,-.58,.012,.022,1.22);
  batch(car);frame.add(car);
  const study=stairsStudy();frame.add(study);
  study.position.set(-.347,1.464,-2.28);study.rotation.y=-.09;
  const ribs=new T.Group(),steelDark=steel(0x282727);
  for(const x of [-1.16,1.16]){
    for(let j=0;j<31;j++){
      box(ribs,grey,x,j*.86+.45,-4.93,.68,.92,.1);
      disc(ribs,rust,x,j*.86+.45,-4.87,.19,.03);
      disc(ribs,steelDark,x,j*.86+.45,-4.845,.169,.035);
    }
    box(ribs,milk,x+.31,13,-4.83,.05,27,.12);
  }
  for(const z of [-3.24,-3.43])for(const x of [-.974,.974]){
    for(let j=0;j<10;j++)disc(ribs,milk,x,1.54+j*.25,z,.019,.042,6);
  }
  for(let j=0;j<7;j++){
    for(const x of [-.72,.72]){
      for(const z of [.088,-.098])disc(ribs,steelDark,x,.216+j*.208,z-j*.322,.019,.012,6).rotation.x=Math.PI/2;
    }
    for(let k=0;k<5;k++)box(ribs,grey,0,.21+j*.208,.103-k*.061-j*.322,1.74,.013,.018);
  }
  for(let j=0;j<15;j++)box(ribs,grey,0,1.457,-2.12-j*.183,1.83,.011,.042);
  for(let x=-.8;x<.81;x+=.115)box(ribs,milk,x,2.68,-5.072,.012,2.43,.01);
  for(let j=0;j<7;j++)box(ribs,grey,0,1.56+j*.39,-5.06,1.78,.071,.022);
  batch(ribs);frame.add(ribs);
  const ground=apron(scene),portal=threshold(scene,frame,camera);
  const eye=new T.Vector3(),q=new T.Quaternion();
  return (s:number,side:boolean,survey=false)=>{
    study.visible=side;ground(s,side);
    if(survey){car.visible=false;portal(s,true,0);return;}
    if(side){
      car.visible=false;portal(s,true,0);
      camera.position.copy(frame.localToWorld(eye.set(-7.4,1.48,6.91)));
      camera.lookAt(frame.localToWorld(eye.set(-.18,2.36,-2.21)));
      return;
    }
    const step=ease(s,3.7,10.2)*7, walk=step*.322+ease(s,9.8,11.9)*1.65;
    const lift=ease(s,11.82,16.28)*27.75;
    car.position.set(0,1.42+lift,-3.25);car.visible=s>=11.85&&s<16.2;
    const head=1.62+step*.208+lift-.032*Math.sin(step*Math.PI*2);
    eye.set(.08+.346*(ease(s,3.95,4.9)-ease(s,9.4,11.2))+.04*Math.sin(step*Math.PI),head,.32-walk);
    camera.position.copy(frame.localToWorld(eye));
    // Look up along the rocket, then down the stairs, behind and over the rail.
    const turn=ease(s,2.63,4.96),back=ease(s,9.28,12.27),rocket=ease(s,14.9,16.6);
    const yaw=-1.29+.60*ease(s,.38,1.42)+1.8*turn-3.14*back+.98*rocket-.15*(ease(s,4.2,5)-ease(s,8.6,10));
    const pitch=-.035+1.305*ease(s,.61,2.43)-1.852*turn+.472*ease(s,7,10.6)
      -.84*ease(s,12.2,14.86)+.99*rocket;
    q.setFromEuler(new T.Euler(pitch,yaw,.012*Math.sin(step*Math.PI),'YXZ'));
    camera.quaternion.copy(q);portal(s,false,step);
  };
}

// Rest directions between small glances. Camera motion is interpolated on
// the unit sphere to avoid a flip over the pole on the way to the hatch.
export const aims=[
  [0,-30,-900,45],[-257,-26,-874,33],[438,42,-998,19],
  [-239,-490,-920,26],[-619,410,526,58],[236,-269,-669,34],
  [-478,9,-720,35],[28,-138,-726,36],[-350,-97,-816,18],[-194,34,-886,19],
  [-35,-165,-853,50],[121,-186,-701,41],[72,-38,-607,42],
  [436,44,-1001,14.65],[-121,-63,-892,48],[152,-76,-783,45],[436,44,-1001,10.15],
];
const stops=[
  [22,4],[25,4],[27.5,0],[32,0],[34,7],[39,7],[41,1],[45,1],[47,6],[51,6],
  [53.8,4],[56.4,4],[57.9,6],[58.65,6],[60.4,7],[62,7],[64,4],[73.5,4],[75.7,5],[81.4,5],[84,1],
  [87,1],[89,8],[93,8],[95,7],[103,7],[106,0],[109,0],[111,6],[114.5,6],
  [117,0],[123,0],[125.5,8],[130,8],[133,0],[139,0],[142,7],[152,7],
  [155,11],[161,11],[164,8],[167,8],[170,10],[178,10],[180,10],[186,10],[188,3],[190,3],
  [193,2],[198,2],[201,7],[205,7],[208,10],[214,10],[217,3],[222,3],
  [224,9],[230,9],[233,2],[241,2],[244,0],[248,0],[251,11],[263,11],
  [266,2],[270,2],[278,2],[283,13],[292,13],[296,9],[299,9],[303,13],[314,13],
  [319,3],[324,3],[329,13],[351,13],[355,12],[374,12],[377,15],[383,15],
  [388,13],[401,13],[405,9],[410,9],[414,13],[423,13],[435,16],[445,16],[447,13],[450,3],[454,3],
  [457,1],[461,1],[465,13],[472,13],[480,16],
];
const directions=aims.map(a=>new T.Vector3().fromArray(a).normalize());
export function gaze(s:number,sight:number) {
  if(sight>=0)return aims[sight];
  const i=Math.max(1,stops.findIndex(([time])=>time>=s));
  const [a,x]=stops[i-1],[b,y]=stops[i];
  if(x===y)return aims[x];
  const f=ease(s,a,b);
  const angle=directions[x].angleTo(directions[y]);
  const v=angle<1e-7?directions[x].clone():directions[x].clone().multiplyScalar(Math.sin(angle*(1-f))).addScaledVector(directions[y],Math.sin(angle*f)).normalize();
  return [...v.multiplyScalar(900).toArray(),T.MathUtils.lerp(aims[x][3],aims[y][3],f)];
}
