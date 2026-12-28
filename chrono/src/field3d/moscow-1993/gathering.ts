import { traitsOf } from '../room/figure';
import { random } from './forms';
import { bearing } from './bridge';

type Coat='leather'|'sport'|'denim'|'wool'|'parka';
export interface Person {
  id:number; x:number; z:number; height:number; body:number; gaze:number;
  coat:Coat; cloth:number; hair:number; woman?:boolean; cap?:boolean; age?:number;
  pose?:'duck'|'hurry'|'shade'|'hold'|'still'|'turn'|'listen';
  bag?:boolean; ledge?:boolean; leaning?:boolean; family?:'parent'|'child';
}

export const loosePaper={x:.22,z:-1.08};
export const toWorld=(u:number,v:number)=>({
  x:u*Math.cos(bearing)+v*Math.sin(bearing),
  z:v*Math.cos(bearing)-u*Math.sin(bearing),
});
export const toBridge=(x:number,z:number)=>({
  u:x*Math.cos(bearing)-z*Math.sin(bearing),
  v:z*Math.cos(bearing)+x*Math.sin(bearing),
});
export function ground(x:number,z:number){ return toBridge(x,z).v < -1.45 ? -.15 : 0; }
const near:Person[]=[
  {id:1,x:-1.2,z:-2.14,height:1.81,body:-.69,gaze:-.54,coat:'leather',cloth:0x392f2b,hair:0x46352b,age:.6,pose:'still'},
  {id:2,x:-2.45,z:-6.16,height:1.72,body:-.58,gaze:-.24,coat:'sport',cloth:0xa32d33,hair:0x503120,pose:'duck'},
  {id:3,x:-1.19,z:-3.68,height:1.72,body:-1.57,gaze:-2.42,coat:'wool',cloth:0x796658,hair:0x7b432d,woman:true,age:.31,pose:'listen'},
  {id:4,x:1.44,z:-3.92,height:1.82,body:1.29,gaze:2.21,coat:'denim',cloth:0x416698,hair:0x45302b,age:.14,pose:'turn'},
  {id:5,x:-.67,z:-6.82,height:1.76,body:-1.47,gaze:-2.23,coat:'wool',cloth:0x454755,hair:0x777571,age:.77,pose:'hurry',cap:true,bag:true},
  {id:6,x:2.39,z:-5.63,height:1.69,body:1.95,gaze:2.65,coat:'parka',cloth:0x43675d,hair:0x47352e,age:.49,pose:'hold'},
  {id:7,x:-2.08,z:-4.83,height:1.66,body:-.45,gaze:-.35,coat:'denim',cloth:0x7393a1,hair:0xa1744f,woman:true,pose:'shade'},
  {id:8,x:2.15,z:-8.69,height:1.72,body:.24,gaze:.05,coat:'leather',cloth:0x29292e,hair:0x948070,cap:true,age:.71,pose:'still'},
  {id:9,...toWorld(-6.25,-1.17),height:1.77,body:-.8,gaze:-.57,coat:'parka',cloth:0x574735,hair:0x453734,age:.6,bag:true,pose:'turn'},
  {id:10,...toWorld(-4.89,.55),height:1.86,body:-.46,gaze:-.64,coat:'sport',cloth:0x244267,hair:0x211d17,age:.1,pose:'listen'},
  {id:11,...toWorld(-6.3,1.16),height:1.68,body:-.18,gaze:.48,coat:'wool',cloth:0x8a5943,hair:0x8e5c39,woman:true,age:.35,pose:'hold'},
];

export function people():Person[] {
  const rand=random(4433), all=near.map(p=>({...p}));
  // Knots of people at the south-west approach, some on the empty lanes.
  // Keep open an irregular corridor on the pavement. Never populate the
  // firing line or the far pavement simply to fill the skyline.
  const groups=[
    [-1.92,-7.96,5],[-.07,-11.3,4],[4.62,-9.8,8],[9.37,-8.16,6],
    [-6.4,-7.14,8],[-7.27,-1.64,4],[-3.41,-2.33,4],[-10.4,-5.23,8],
    [-14.8,-2.25,6],[-19.4,-4.26,3],[8.87,-1.92,5],[13.68,-3.76,7],
    [2.65,1.14,2],[-3.46,1.52,2],[-13.47,1.21,2],[-22.4,1.5,1],
    [5.56,1.24,3],[-9.87,1.22,3],[10.17,1.31,4],[-16.22,1.28,2],
    [-.99,1.35,1],[1.16,1.3,1],
  ];
  for(const [u,v,n] of groups){
    for(let j=0;j<n;j++){
      const id=all.length+1;
      let point=toWorld(u,v);
      const ledge=j===0 && v===1.14;
      for(let attempt=0;attempt<100;attempt++){
        const a=rand()*Math.PI*2, r=j===0?0:(.55+rand()**.76*Math.sqrt(n)*.55);
        point=toWorld(u+Math.sin(a)*r,ledge?1.7:v>0?1.01+rand()*.34:Math.min(-.92,v+Math.cos(a)*r));
        if(point.z<-6.16 && point.z>-8.04 && point.x>-2.35 && point.x<5.36) continue;
        if(all.every(p=>Math.hypot(point.x-p.x,point.z-p.z)>(p.id===6?1.46:.63))) break;
      }
      const cloth=[0x685947,0x263c59,0x37383b,0x64312a,0xa99984,0x242727,0x2a3667,0x315875,0x86363d,0x58615a,0x9c8666][id%11];
      const body=-1.6+rand()*3.16;
      const poses=['turn','still','duck','listen','shade','hold'] as const;
      all.push({id,...point,height:1.54+rand()*.36,body,gaze:body*.39+rand()-.46,cloth,
        hair:[0x816556,0x35211d,0x261b19,0x52352c,0x665345][id%5],
        coat:(['parka','wool','leather','denim','sport','parka','wool'] as const)[id%7],
        cap:rand()<.19,woman:rand()<.34,age:rand(),pose:poses[Math.floor(rand()*poses.length)],bag:id%9===0,ledge});
    }
  }
  // The nearest watcher rests his forearms on the iron rail. He stays
  // to one side of the free place where the visitor can do the same.
  const watcher=all.find(p=>p.id===100)!;
  Object.assign(watcher,toWorld(1.26,1.452),{leaning:true,height:1.693,body:bearing+Math.PI,gaze:bearing+Math.PI+.52});
  // An invented family seen from behind, no reference to a named person.
  all.push({id:all.length+1,x:-.58,z:-5.48,height:1.69,body:0,gaze:-.48,
    coat:'wool',cloth:0x835442,hair:0x584333,woman:true,pose:'hold',family:'parent'});
  all.push({id:all.length+1,x:-.011,z:-5.48,height:1.17,body:0,gaze:.36,
    coat:'parka',cloth:0xb6823b,hair:0x93582c,pose:'listen',family:'child',cap:true,age:0});
  return all;
}
export const identity = ({id,age,woman}:Person)=>{
  const f=traitsOf(id*391+93,age??.18,(id*.618)%1);
  if(woman){
    f.jaw*=.88;f.nose*=.81;f.lips=1.12; f.brow*=.66; f.browThick=.65;
    f.eyeSize=1.05; f.noseLen=.94; f.bulb=.05; f.wide=.96;
  }
  if(id===3){ f.browSlant=.98; f.browH=.76; f.browAsym=.24; f.lid=.07;f.full=.39; }
  if(id===4){ f.browAsym=.88;f.browH=.56;f.jaw=.94;f.full=.32; }
  if(id===5||id===6){ f.browSlant=-.42; f.browThick=1.24; }
  return f;
};
