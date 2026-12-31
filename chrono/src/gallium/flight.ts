import { Quaternion, Vector3 } from 'three';
import { clamp, ease } from './physics';
import type { View } from './questions';

// The visitor's gaze between the places of the experiment. The desk, the
// eyepiece, the papers and the palm share one room, so the eye travels.
export interface Pose {at:Vector3; turn:Quaternion; fov:number}
export type Place='desk'|'eye'|'table'|'palm';
export const placeOf=(view:View):Place=>view==='desk'||view==='eye'||view==='palm'?view:'table';

/** Seconds of travel. Papers lie side by side, the eyepiece is the longest way. */
export function span(from:View,to:View){
  const a=placeOf(from),b=placeOf(to);
  if(from===to)return 0;
  if(a===b)return 1.15;
  return a==='eye'||b==='eye'?1.9:1.6;
}
/** The hand on the desk and the hand with the metal are two different moments.
 * No gaze joins them, so the visitor blinks. The same for starting a place again. */
export const blinks=(from:View,to:View)=>
  from===to?to==='desk'||to==='palm':(from==='palm'&&(to==='desk'||to==='eye'))||(to==='palm'&&(from==='desk'||from==='eye'));

/** Up to an instrument the size of what is seen, not the distance, changes evenly. */
export function between(a:Pose,b:Pose,t:number,pivot?:Vector3):Pose{
  const k=ease(t),look=ease(clamp(t*1.12));
  const turn=a.turn.clone().slerp(b.turn,look),fov=a.fov+(b.fov-a.fov)*k;
  if(!pivot)return {at:a.at.clone().lerp(b.at,k),turn,fov};
  const u=a.at.clone().sub(pivot),v=b.at.clone().sub(pivot);
  const near=u.length(),far=v.length();
  const at=u.divideScalar(near).lerp(v.divideScalar(far),k).normalize()
    .multiplyScalar(near**(1-k)*far**k).add(pivot);
  return {at,turn,fov};
}
/** What has already been left goes in the first half of the way, what is ahead comes in the second. */
export const presence=(was:number,will:number,t:number)=>
  was+(will-was)*(will>was?ease((t-.46)/.5):ease(t/.5));
