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
export function follow(w:Walk,until:number){
  while(w.time<until-.00001){
    const t=w.time;
    const next=Math.min(t+1/30,until);
    if(t>53&&t<58)w.look(.023*(next-t),.012*(next-t));
    for(const [a,b,y,p] of looks){
      if(t<a-1e-6||t>=b)continue;
      const d=(ramp(next,a,b)-ramp(t,a,b))/Math.max(1e-8,1-ramp(t,a,b));
      w.look(Math.atan2(Math.sin(y-w.yaw),Math.cos(y-w.yaw))*d,(p-w.pitch)*d);
    }
    const [, ,forward,side]=walks.find(([a,b])=>t>=a-1e-6&&t<b-1e-6)??[0,0,0,0];
    for(const [when,item] of pockets)if(t<when&&next>=when)w.take(item);
    w.advance(next,{...quiet,forward,side,low:t>=98&&t<101.46,lean:t>=105.85&&t<113});
  }
}
