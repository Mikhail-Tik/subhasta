// Repeatable camera demonstrations, using the same poses, standoffs,
// clearance graph and interpolation as the interactive controls.
import {seat,hub,docks,lookBack,nearGlass,reflection,ports,pose,blend,passage,type Pose,type Eye} from './freedom';
import {ease} from './route';
type Mark=[number,Pose,number?,number?];
const head:Mark[]=[
  [0,seat],[2,pose([8,3,-12],[275,0,-900],39)],
  [7,nearGlass],[12,pose([154,24,-268],ports[0],12.5)],
  [16,pose([194,12,-260],ports[0],17.8)],
  [20,pose([3,1,-20],[0,-86,-894],41)],
  [21,pose([-6,0,-26],[-143,-128,-676],37)],
  [24,reflection,1],[27,{...reflection,fov:16.1},1],
  [29.9,pose([-27,0,-14],[-218,24,-878],52)],
  [34.75,lookBack,0,1],[37,pose([-118,40,21],ports[2],43),0,1],
  [40,seat],
];
const inside:Mark[]=[[0,seat],[2.8,hub]];
function visit(end:number,q:Pose){
  const [start,p]=inside.at(-1)!;
  const path=passage(p,q);
  if(!path.length)throw Error('No clear path to '+JSON.stringify(q));
  for(let i=1;i<path.length;i++)inside.push([start+(end-start)*i/(path.length-1),path[i]]);
}
visit(6,pose([198,54,-528],ports[0],48));
visit(10,docks[0]);
visit(13,{...docks[0],x:312,y:44,fov:41});
visit(17,docks[4]);
visit(20,docks[6]);
visit(24,pose([-330,62,-586],ports[1],67));
visit(27,pose([-370,-316,-654],ports[1],65));
visit(30,docks[1]);
visit(32,{...docks[1],x:-306,fov:52});
visit(35,pose([-370,-316,-654],ports[1],65));
visit(38,pose([-430,130,-524],[-160,-115,-135],69));
visit(41,docks[3]);
visit(44,pose([-500,307,-110],ports[2],71));
visit(48,docks[2]);
visit(50,{...docks[2],x:-451,y:270,fov:46});
visit(53,pose([-437,288,-135],[-9,-117,0],78));
visit(56,hub);
inside.push([60,seat]);

export function journey(route:'seat'|'inside',t:number):Eye{
  const tour=route==='seat'?head:inside;
  const i=Math.max(1,tour.findIndex(([time])=>t<=time));
  const [a,v,g=0,z=0]=tour[i-1],[b,w,h=0,k=0]=tour[i];
  const f=ease(t,a,b);
  return {...blend(v,w,f),mirror:g+(h-g)*f,back:route==='inside'?ease(t,1,4):z+(k-z)*f,
    depart:route==='inside'?ease(t,0,2.72)*(1-ease(t,56.1,60)):0,
    free:route==='inside'&&t>=2.8&&t<=56};
}
