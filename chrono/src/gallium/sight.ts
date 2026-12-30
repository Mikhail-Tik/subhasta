import { clamp } from './physics';

// The viewing point never moves backwards through the wall on a tall
// display. Framing and magnification change the lens, not the distance.
export function limits(palm:boolean,yaw:number,pitch:number) {
  return {
    yaw:clamp(yaw,palm?-.42:-.32,palm?.42:.32),
    pitch:clamp(pitch,palm?-.066:-.052,palm?.24:.185)
  };
}
export function sight(palm:boolean,yaw:number,pitch:number,aspect:number,zoom:number,time:number) {
  const stop=limits(palm,yaw,pitch);
  const elevation=stop.pitch+(palm?.788+.012*Math.sin(time*.97):.36+.004*Math.sin(time*.84));
  const distance=palm?.274:.928;
  const focal=palm?26-clamp(zoom)*11:31-clamp(zoom)*8;
  const fit=clamp(aspect/(palm?1.43:1.57),.095,1);
  return {yaw:stop.yaw,elevation,distance,fov:360/Math.PI*Math.atan(Math.tan(Math.PI*focal/360)/fit)};
}
