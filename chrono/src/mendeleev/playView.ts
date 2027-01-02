import { LOOKS, ease, lookAt, smooth, type Look } from './hours';
import { bench } from './puzzle';
import { across, journey, last, type Beat } from './playScore';

const first:Look={x:-.17,y:.545,z:2.33,yaw:.03,pitch:-.078,roll:0,fov:42,focus:2.20,soft:.65,t:0};
const table:Look={x:0,y:3.8,z:1.12,yaw:0,pitch:-1.28,roll:0,fov:42,focus:3.94,soft:1.9,t:0};
const close:Look={x:-.12,y:.95,z:1.68,yaw:.109,pitch:-.457,roll:0,fov:38,focus:1.85,soft:.50,t:0};
const water:Look={x:-.074,y:.77,z:1.28,yaw:.072,pitch:-.54,roll:0,fov:38,focus:1.36,soft:.41,t:0};
const sign:Look={x:-.13,y:1.14,z:1.9,yaw:.107,pitch:-.428,roll:0,fov:40,focus:2.17,soft:.52,t:0};
const over:Look={x:3.65,y:4.75,z:-3.3,yaw:Math.PI/2,pitch:-.942,roll:0,fov:42.6,focus:6.1,soft:.15,t:0};
const angles:(keyof Look)[]=['x','y','z','yaw','pitch','roll','fov','focus','soft'];
const blend=(a:Look,b:Look,u:number):Look=>{
  const l={...a};
  for(const k of angles)l[k]+=u*(b[k]-l[k]);
  return l;
};
/** As we turn, keep the point in view on the cloth. A straight line between
 * the two camera positions would lose both the specimen and the family. */
const sweep=(a:Look,b:Look,k:number):Look=>{
  const l=blend(a,b,k);
  const front=(u:Look)=>Math.max(0,u.y/Math.tan(-u.pitch));
  l.x+=front(l)*Math.sin(l.yaw)-(1-k)*front(a)*Math.sin(a.yaw)-k*front(b)*Math.sin(b.yaw);
  l.z+=front(l)*Math.cos(l.yaw)-(1-k)*front(a)*Math.cos(a.yaw)-k*front(b)*Math.cos(b.yaw);
  return l;
};
function observe(i:number){
  if(i===0)return {...sign};
  const row=i%7;
  if(i>=7){
    const z=2.34+row*.12;
    const y=1.32+.059*row+.64*ease(2,5,row);
    return { ...sign, y, z:z-row*1.10, pitch:-Math.atan2(y-.058,z+.24), yaw:0, x:0,fov:42,focus:Math.hypot(z,y-.09) };
  }
  const gas=i===4||i===5;
  return {...sign,x:-.36-row*.05+(gas?.57:0),y:gas?.78:.94,z:1.86-row*1.1,pitch:gas?-.252:-.37,yaw:gas?.448:.194,fov:gas?42:39,focus:2.04};
}
const right=(i:number):Look=>{
  if(i===7)return {...close,x:.12,yaw:-.109};
  const [x,z]=bench(i);
  const pan=i===10?-.40:i===8||i===12?-.20:i===11?.12:0;
  const pitch=i===13?-.28:i===9||i===10?-.31:-.37;
  return {...sign,x:x+pan-.12,y:.93,z:z+1.83,pitch,yaw:-.066,fov:41,focus:1.93};
};

/** 0 on a wide screen, 1 on a phone held upright. */
export const upright=(aspect:number)=>1-smooth(.72,1.05,aspect);

export function playView(s:Beat,aspect:number,shake:number,px=0,py=0):Look{
  const {index:i,age:a,phase:p}=s;
  let v=observe(i);
  if(p==='prelude')return lookAt(s.film,{...LOOKS[0]});
  if(p==='desk')return {...table};
  if(i===0){
    if(p==='catch')v={...first};
    if(p==='land')v=blend(first,close,ease(.87,3.53,a));
    if(p==='try')v={...close};
    if(p==='show'){
      v=blend(close,water,ease(.07,1.35,a));
      v=blend(v,sign,ease(2.4,4.92,a));
    }
  }else if(i>=7){
    const at=right(i);
    if(p==='come'||p==='try'||i>7)v=at;
    if(p==='show'){
      const w=i===7?{...water,x:.126,yaw:-.054}:at;
      v=blend(at,w,ease(.05,1.24,a));
      if(i===7)v=blend(v,observe(i),ease(3,5.34,a));
    }
  }
  if(p==='leave'&&i>=7&&!last(s)){
    const next=right(s.order[s.order.indexOf(i)+1]);
    if(i===7){
      const u=ease(0,journey(i),a);
      v=blend(v,next,u);
      v.y+=.31*Math.sin(u*Math.PI);
      v.pitch-=.093*Math.sin(u*Math.PI);
    }else v=next;
  }
  if(p==='leave'&&(i<7||last(s))){
    const u=ease(0,journey(i),a);
    v=blend(v,last(s)?{...LOOKS.at(-1)!,y:5.26,pitch:-.706,fov:48,focus:8.3}:i===6?right(7):observe(i+1),u);
    if(i===6){v.y+=.46*Math.sin(u*Math.PI);v.pitch-=.10*Math.sin(u*Math.PI)}
  }
  const top=across(s);
  if(top>0)v=sweep(v,over,top);
  v.y+=.007*Math.sin(s.clock*1.46)+shake;
  v.pitch+=shake*.35;
  if(aspect<1.55){
    // On a tall screen the table comes nearer and its empty foreground goes
    // below the frame. From above, all seven columns have to fit instead.
    const tall=upright(aspect);
    const near=i>=7?1.60-.42*tall:1.32-.24*tall;
    const need=near+(1.60+.27*tall-near)*top;
    v.pitch+=tall*(1-top)*(p==='catch'||p==='land'?.10:.15);
    v.fov=2*Math.atan(Math.tan(v.fov*Math.PI/360)*Math.max(1,Math.min(1.88,need/aspect)))*180/Math.PI;
    if(aspect<need/1.88){
      const d=(need/aspect/1.88-1)*v.focus;
      v.z+=d*Math.cos(v.yaw)*Math.cos(v.pitch);
      v.x+=d*Math.sin(v.yaw)*Math.cos(v.pitch);
      v.y-=d*Math.sin(v.pitch);
      v.focus+=d;
    }
  }
  // The eye can turn. It never travels off the camera path, even with
  // a pointer dragged far beyond the canvas while pointer capture is on.
  const strength=(1-top)*.009;
  v.yaw-=strength*Math.min(1,Math.max(-1,px));
  v.pitch-=strength*.63*Math.min(1,Math.max(-1,py));
  return v;
}
