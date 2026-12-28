import { Walk, quiet, type Item } from './walk';
import { bearing } from './bridge';
import { ramp } from './moment';

// Recorded commands for one spectator, in seconds. No camera positions
// or historical state are set here. Collisions and conversations still apply.
const angle=bearing+Math.PI/2;
const looks=[
  [15,16.2,-.45,-.05],[18.5,19.7,-.07,-.08],
  [25,26.3,0,-.07],[28,29.8,.42,-.093],
  [35.6,37.1,-.73,-.12],[38.8,39.9,.11,-.096],
  [41.8,43.5,-.61,-.096],[45,47,.049,.093],[64,67,0,.081],
  [97,100,0,.144],[102,105,bearing+Math.PI,-.29],[114,117,angle,-.533],
  [117,120,angle,-1.51],[121,125,.026,.069],
  [131,134,.16,-.044],[136.5,139,.78,-.09],
  [144,146,Math.PI+.16,0],[148,149,angle,-.046],
  [149,149.94,angle-1.82,-.105],[152,154,angle,.017],
];
const walks=[
  [16.25,18.17,1,0],[26.4,27.51,0,1],[27.53,28.75,1,0],
  [37.12,38.57,1,0],[43.55,45,-1,0],[47.13,48.35,-1,0],[48.5,49.61,0,-1],
  [64,65.91,-1,-.67],[105,105.79,1,0],[113,113.85,-1,0],
  [134,135.93,1,0],[146,147.93,1,0],[148.2,149,1,0],[154,161,1,0],
];
const pockets:[number,Item][]=[[49.75,1],[62,0],[67.3,2],[74,0],[77,3],[84,0],[87,4],[94,0]];
// Preserve the step 2 object review for regression checks and #prohod-2.
export function follow(w:Walk,until:number){ replay(w,until,looks,pockets); }

// The ordinary demonstration keeps the spectator in the street. He leans
// in towards the set, looks down at the leaflet, then towards the water.
const street=[
  ...looks.filter(a=>a[0]<45),
  [45,47,.049,.093],[49.61,50.05,.247,-.376],[54.1,56.63,.38,-.046],
  [61.7,64,.049,.093],[64,67,0,.081],[67.6,70,.107,-.08],
  [72,75,.36,-.042],[77,79.8,-.19,-.99],[81.4,84.8,-.58,-.1],
  [85,88.6,-1.57,-.021],[89.5,91.5,-1.81,-.19],[93,96,0,.086],
  ...looks.filter(a=>a[0]>=97)
];
export function passage(w:Walk,until:number){replay(w,until,street,[]);}
function replay(w:Walk,until:number,looks:number[][],pockets:[number,Item][]){
  const motion={...quiet};
  let turn=0,step=0,use=0;
  while(w.time<until-.00001){
    const t=w.time;
    const next=Math.min(t+1/30,until);
    if(w.item&&t>53&&t<58)w.look(.023*(next-t),.012*(next-t));
    // Each sequence is ordered in time. Skip elapsed commands just once
    // when catching up after a long frame. Keep all 30 Hz movement steps.
    while(turn<looks.length && looks[turn][1]<=t)turn++;
    const look=looks[turn];
    if(look && t>=look[0]-1e-6){
      const a=look[0],b=look[1],y=look[2],p=look[3];
      const prev=ramp(t,a,b);
      const d=(ramp(next,a,b)-prev)/Math.max(1e-8,1-prev);
      w.look(Math.atan2(Math.sin(y-w.yaw),Math.cos(y-w.yaw))*d,(p-w.pitch)*d);
    }
    while(step<walks.length && walks[step][1]-1e-6<=t)step++;
    const move=walks[step];
    const walking=move&&t>=move[0]-1e-6;
    motion.forward=walking?move[2]:0;
    motion.side=walking?move[3]:0;
    motion.low=t>=98&&t<101.46;motion.lean=t>=105.85&&t<113;
    while(use<pockets.length&&pockets[use][0]<=next){
      if(t<pockets[use][0])w.take(pockets[use][1]);
      use++;
    }
    w.advance(next,motion);
  }
}
