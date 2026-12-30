import { LOOKS, ease, lookAt, type Look } from './hours';
import type { Beat } from './playScore';

const first:Look={x:-.17,y:.545,z:2.33,yaw:.03,pitch:-.078,roll:0,fov:42,focus:2.20,soft:.65,t:0};
const table:Look={x:0,y:3.8,z:1.12,yaw:0,pitch:-1.28,roll:0,fov:42,focus:3.94,soft:1.9,t:0};
const close:Look={x:-.12,y:.95,z:1.68,yaw:.109,pitch:-.457,roll:0,fov:38,focus:1.85,soft:.50,t:0};
const water:Look={x:-.074,y:.77,z:1.28,yaw:.072,pitch:-.54,roll:0,fov:38,focus:1.36,soft:.41,t:0};
const sign:Look={x:-.13,y:1.14,z:1.9,yaw:.107,pitch:-.428,roll:0,fov:40,focus:2.17,soft:.52,t:0};
const angles: (keyof Look)[]=['x','y','z','yaw','pitch','roll','fov','focus','soft'];
const blend=(a:Look,b:Look,u:number):Look=>{
  const l={...a};
  for(const k of angles)l[k]+=u*(b[k]-l[k]);
  return l;
};
function observe(i:number){
  if(i===0)return {...sign};
  if(i===7)return {...sign,x:0,yaw:0,fov:42,z:2.2};
  const row=i%7;
  const pair=i>=7;
  const z=1.89-row*1.10+(pair?.13*row:0);
  return { ...sign, y:pair?1.13+.016*row:.94, z, pitch:pair?-.385:-.345, yaw:pair?0:.21, x:pair?0:-.37-row*.05, fov:pair?42:39.5,focus:z+row*1.10+.21};
}
export function playView(s:Beat,aspect:number,shake:number):Look{
  const {index:i,age:a,phase:p}=s;
  let v=observe(i);
  if(p==='prelude')return lookAt(a,{...LOOKS[0]});
  if(p==='desk')return {...table};
  if(i===0){
    if(p==='catch')v={...first};
    if(p==='land')v=blend(first,close,ease(.87,3.53,a));
    if(p==='try')v={...close};
    if(p==='show'){
      v=blend(close,water,ease(.07,1.35,a));
      v=blend(v,sign,ease(2.4,4.92,a));
    }
  }
  if(p==='leave'){
    v=blend(v, i===13?{...LOOKS.at(-1)!}:observe(i+1),ease(0,i===13?3.6:1.45,a));
  }
  v.y+=.007*Math.sin(s.clock*1.46)+shake;
  v.pitch+=shake*.35;
  if(aspect<1.38){
    v.fov+=Math.min(1,(1.38-aspect)/.9)*26;
    if(aspect<.83){v.z+=Math.min(1,(.83-aspect)/.35)*.44;v.pitch*=.86;}
  }
  return v;
}
