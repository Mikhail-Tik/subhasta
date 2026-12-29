import { smooth } from '../wind';
import type { Ending } from './walk';

/** Apostolic canon 50 describes one baptism with three immersions.
 * All timings and sight lines are staging. Nobody holding a child is submerged. */
export const finishAt = 70;
export const ownBreath = 33.8;
export const firstDip:Record<string,number>={
  'man-2':3.7,listener:6.9,kin:8.6,young:11.7,guest:14.8,
  father:17.5,sister:20.4,'man-1':24.6,friends:26.7,
  'woman-1':29.1,cold:32.3,grandfather:38.6,neighbour:42.2,
  'man-3':45.3,'man-4':46.6,
};
export const between=(t:number,a:number,b:number,c:number,d:number)=>smooth(a,b,t)*smooth(d,c,t);
export function immersion(t:number) {
  const cycle=t-ownBreath;
  if(cycle<0 || cycle>=12)return 0;
  return between(cycle%4,0,.92,2.03,2.94);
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
 [45.8,10.55,5.64,.39,-281,3,59],
 [47.9,10.39,5.43,.43,-298,1,46],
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
 [72,-.96,5.98,1.13,-156,-17,57],
 [76,-.96,5.98,1.14,-75,-7,53]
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
 [34,1.21,4.94,1.49,-92,-17,44],
 [37,1.22,5.21,1.51,-133,-5,57],
 [39,1.25,5.22,1.51,-161,-2,49],
 [42,1.25,5.22,1.42,-123,-6,57],
 [45.5,1.22,5.02,1.33,-84,-7,16],
 [49,1.22,5.02,1.32,-84,-7,14],
 [52.1,1.22,5.02,1.24,-93,-6,15],
 [55.3,1.22,5.02,1.26,-93,-6,13],
 [58,1.11,5.13,1.39,-99,-11,32],
 [61,.63,5.12,1.57,-109,-29,54],
 [64,.02,5.4,1.57,-176,-29,59],
 ...water.slice(-4)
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
  const raw=read(3),y=raw-.79*d+breath+.018*walking*Math.sin(7.86*t);
  return {x:read(1),z:read(2),y, yaw:read(4)*Math.PI/180,
    pitch:read(5)*Math.PI/180+d*.68+.004*Math.sin(t*1.64),
    fov:read(6)+d*13,d,walking,wet:river?between(t,.46,6,60,64.8):0,
    cloth:Math.max(river?0:Math.max(between(t,.5,2.7,5.2,7.2),between(t,31,33.9,36,37.7),
      between(t,56,59,63,66)),between(t,63,65.4,67.1,69.1)),
    son:river?between(t,12,16,20,23)+between(t,28,31,43,48):
      Math.max(between(t,4,7,12,15),between(t,18,22,29,33),between(t,43,49,56,59))};
}
