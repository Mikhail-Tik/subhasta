import { clamp, EARTH_KM as R } from '../core/math';
import { ellipse } from './course';
import { GM } from './physics';

export type Direction='back'|'down'|'ahead';
export const directions:Direction[]=['back','down','ahead'];
export const label={back:'Назад',down:'Вниз',ahead:'Вперёд'};
// Magnitude only, from Apollo 9 PAO, 13 March 1969, sheet 649/1.
// Instantaneous local components are the learner's choices, not SPS-8.
export const impulse=325*.3048/1000;
export const rate=400, entry=120, stationHeight=400;
const radius=R+stationHeight;
const speed=Math.sqrt(GM/radius);
function plan(d:Direction){
  const radial=d==='down'?-impulse:0;
  const along=speed+(d==='back'?-impulse:d==='ahead'?impulse:0);
  const flight=ellipse(radius,radial,along);
  // Show the radial trial past the second crossing of 400 km, all
  // the way to its apogee. Never extend the model into the atmosphere.
  const stop=d==='back'?flight.crossing(entry,0,Math.PI):d==='down'?
    Math.PI*1.5-Math.asin(Math.sqrt(1-radius/flight.a)):Math.PI;
  const seconds=flight.time(stop);
  const point=(age:number)=>flight.point(clamp(age*rate,0,seconds));
  const height=(age:number)=>{const {x,y}=point(age);return Math.hypot(x,y)-R;};
  return {point,height,radial,along,seconds,length:seconds/rate};
}
export const routes={ahead:plan('ahead'),back:plan('back'),down:plan('down')};
// Keep the verified ephemerides in the original 400× clock. Only the
// chart playback rate changes. All three show the full measured arc.
export const speedup={ahead:600,down:800,back:400};
export const arcTime=(d:Direction)=>routes[d].seconds/speedup[d];
export const turnTime=1.02, overview=1.6, pullOut=2.15+overview, holdResult=2.36;

export const scaleHeight=4;
export function chartRadius(aspect:number){
  return .258*Math.min(1,aspect*1.04);
}
