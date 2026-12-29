import { childBed, childLine } from './ground';
import { smooth } from '../wind';
import type { Ending } from './walk';

/** Apostolic canon 50 describes one baptism with three immersions.
 * All timings and sight lines are staging. Nobody holding a child is submerged. */
export const finishAt = 73.4;
export const ownBreath = 33.8;
export const firstDip:Record<string,number>={
  'man-2':3.7,listener:6.9,kin:8.6,young:11.7,guest:14.8,
  father:17.5,sister:20.4,'man-1':24.6,friends:26.7,
  'woman-1':29.1,cold:32.3,'little-son':34.05,grandfather:40.5,neighbour:42.2,
  'man-3':45.3,'man-4':46.6,
};
export const between=(t:number,a:number,b:number,c:number,d:number)=>smooth(a,b,t)*smooth(d,c,t);
export function immersion(t:number) {
  const cycle=t-ownBreath;
  if(cycle<0 || cycle>=12)return 0;
  return between(cycle%4,0,.92,2.03,2.94);
}

// Only the relative of the person who kept his shirt walks out here.
// The walker's feet, the cloth, the gaze and the wake use one position.
export function childAt(t:number,end:Ending){
  const returning=end==='bank'?smooth(48.4,62.4,t):0;
  const x=8.61-8.53*returning,z=childLine(x),bed=childBed(x,z);
  return {x,z,bed,stride:(8.61-x)*7.41,walk:smooth(.002,.05,returning)*smooth(1,.947,returning),
    cover:end==='bank'?smooth(61.45,63.68,t):0};
}

// Elapsed time, bed position x/z, height of the eye, azimuth, pitch and
// field of view in degrees. The current passes through a shallow gravel bar.
// Enter between the two groups of relatives, leave through the same gap.
type Mark=[number,number,number,number,number,number,number];
const water:Mark[]=[
 [0,.36,5.25,1.59,-94,-10,64],
 [2,1.93,5.38,1.37,-110,-21,62],
 [4.6,3.32,6.08,.79,-103,-7,57],
 [7.4,4.49,6.59,.39,-72,1,60],
 [9.4,5.81,6.693,.37,-81,3,61],
 [11,6.94,6.19,.44,-103,1,58],
 [12.7,7.81,5.73,.56,-116,-4,55],
 [14.5,8.58,4.88,.56,-154,-5,62],
 [16,9.64,5.06,.64,-205,-3,60],
 [18,11.14,5.37,.94,-245,-4,52],
 [20.8,12.53,5.15,1.7,-270,-7.745,44.5],
 [26.2,12.53,5.15,1.7,-270,-7.745,44.5],
 [28.9,11.47,5.57,.69,-259,-4,38],
 [31.2,10.61,5.65,.41,-252,5,39],
 [33.6,10.55,5.64,.42,-267,2,59],
 [35.2,10.49,5.64,.42,-269,-2,62],
 [37.05,10.49,5.64,.41,-276,0,31],
 [38.8,10.55,5.71,.42,-284,2,59],
 [40.68,10.51,5.79,.42,-273,1,58],
 [42.21,10.5,5.79,.42,-280,2,57],
 [43.36,10.37,5.71,.4,-254,3,61],
 [45.6,10.19,5.54,.397,-274,-1,26],
 [47.25,10.16,5.52,.385,-275,0,25],
 [49,10.05,5.35,.46,-288,1,39],
 [50.7,9.72,5.07,.54,-297,-1,49],
 [52.5,8.53,4.86,.54,-250,0,61],
 [54.3,7.54,5.92,.46,-244,4,63],
 [56,6.62,6.4,.47,-254,0,60],
 [57.6,5.56,6.54,.46,-273,5,58],
 [59.5,4.36,6.3,.61,-287,8,61],
 [62,2.65,5.55,1.06,-275,-1,59],
 [64.2,1.1,5.2,1.58,-252,-24,56],
 [66.6,-.18,5.55,1.59,-234,-36,52],
 [69,-.96,5.98,1.15,-219,-29,55],
 [69.4,-.96,5.98,1.15,-219,-29,55],
 [71.3,-.75,5.08,1.41,-157,-7,57],
 [74.1,-.27,3.97,1.13,-89,2,46],
 [76.6,-.27,3.97,1.09,-83,3,43]
];
const sand:Mark[]=[
 [0,.36,5.25,1.59,-94,-10,64],
 [2,.62,5.06,1.57,-89,-26,58],
 [5,.96,4.97,1.46,-109,-17,49],
 [8.8,1.21,4.86,1.41,-94,-9,16],
 [11,1.21,4.86,1.41,-94,-9,16],
 [14.6,1.21,4.86,1.46,-95,-15,42],
 [18,1.12,4.37,1.46,-90,-9,24],
 [21,1.12,4.37,1.44,-90,-10,20],
 [24,1.12,4.37,1.42,-100,-9,18],
 [27.8,1.12,4.37,1.36,-103,-6,11],
 [31.2,1.12,4.37,1.36,-103,-6,11],
 [33.6,1.18,4.05,1.07,-100,-5.6,10.6],
 [35.7,1.18,4.05,1.03,-100.5,-7.7,9.8],
 [37.53,1.18,4.05,1.03,-101,-5.1,8.5],
 [39.92,1.18,4.05,1.06,-101,-6.7,11.6],
 [41.34,1.18,4.05,1.08,-100,-5.4,11.6],
 [43.26,1.18,4.05,1.07,-100.5,-7.8,9.1],
 [45.79,1.18,4.05,.95,-100.8,-4.2,7.8],
 [48.1,1.18,4.05,.95,-100.8,-4.6,7.9],
 [51,1.18,4.05,1.06,-100,-6,11.5],
 [54,1.08,4.07,1.17,-99,-9,16],
 [56,.64,4.17,1.17,-98,-10,21],
 [58,-.14,4.47,1.32,-97,-11,31],
 [59.62,-.68,4.91,1.4,-95,-17,44],
 [61.5,-.66,5.14,1.4,-90,-24,56],
 [63.7,-.53,5.14,1.28,-90,-24,56],
 [65.1,-.67,5.1,1.18,-92,-13,46],
 [66.65,-.87,5.12,1.24,-148,-15,53],
 ...water.slice(-5)
];

/** Shape-preserving cubic, zero incoming and outgoing velocity at a rest. */
export function moment(end:Ending,t:number) {
  const keys=end==='river'?water:sand;
  let i=1;
  while(i<keys.length-1 && t>keys[i]![0])i++;
  const a=keys[i-1]!,b=keys[i]!,dx=b[0]-a[0],x=Math.min(1,Math.max(0,(t-a[0])/dx));
  function read(k:1|2|3|4|5|6){
    const rate=(from:Mark,to:Mark)=>(to[k]-from[k])/(to[0]-from[0]);
    const middle=(u:number,v:number)=>u*v>0?2*u*v/(u+v):0;
    const l=i>1?middle(rate(keys[i-2]!,a),rate(a,b)):0;
    const r=i+1<keys.length?middle(rate(a,b),rate(b,keys[i+1]!)):0;
    return a[k]+(b[k]-a[k])*x*x*(3-2*x)+dx*x*(1-x)*((1-x)*l-x*r);
  }
  const river=end==='river',d=river?immersion(t):0, air=between(t,31.6,33.4,44.9,47.3);
  const walking=river?1-smooth(18.2,20.8,t)+between(t,26,27.8,30.4,32)+between(t,48,51,66,69):
      between(t,0,1,4,6)+between(t,57,61,65,68);
  const breath=.012*Math.sin(2.42*t)+air*.036*Math.sin((t-ownBreath)*Math.PI/2-.13);
  const second=between(t,37,38.35,40.45,41.24),third=smooth(41,42,t);
  const dive=Math.max(0,t-ownBreath)%4;
  // The first time the eye follows the wrists down, then reaches for
  // daylight. The second goes deeper between the family, the last looks up.
  const angle=-.77+.95*smooth(1.44,2.48,dive)+second*.45+third*1.13;
  const raw=read(3),y=raw-(.79+.197*second+.058*third)*d+breath+.018*walking*Math.sin(7.86*t);
  return {x:read(1),z:read(2),y, yaw:read(4)*Math.PI/180,
    pitch:read(5)*Math.PI/180+d*angle+.004*Math.sin(t*1.64),
    fov:read(6)+d*25,d,walking,wet:river?between(t,.46,6,60,64.8):0,
    child:childAt(t,end),
    cloth:river?between(t,63,65.4,67.1,69.1):
      Math.max(between(t,.5,2.7,5.2,7.2),between(t,59.45,61.8,63.61,64.98)),
    son:river?between(t,12,16,20,23)+.68*between(t,28,31,33.3,36.46)+.26*between(t,37.6,39,41.5,44.57):
      Math.max(between(t,4,7,12,15),between(t,18,22,26,28),1.18*smooth(28.1,31,t)+.08*smooth(48,61,t))};
}
