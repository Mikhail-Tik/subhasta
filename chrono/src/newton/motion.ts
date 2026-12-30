import { clamp, EARTH_KM as R, lerp } from '../core/math';
import { GM, fall } from './physics';

export const day=86164.09054;
export const geo=Math.cbrt(GM*(day/(2*Math.PI))**2)-R;
export const lunarRadius=384400, lunarDays=27.322;
export const stops=[100,400,geo,lunarRadius-R];

// Same units as the launch integrator. g alone is converted to SI for display.
export function circle(h:number){
  const radius=R+h,speed=Math.sqrt(GM/radius);
  return {radius,speed,escape:Math.SQRT2*speed,period:2*Math.PI*radius/speed,
    gravity:1000*GM/radius**2,percent:100*(R/radius)**2};
}

/** Give the 300 km to the station as much space on the control as the last 342,236 km. */
export function height(step:number){
  const i=Math.floor(clamp(step,0,2)),a=stops[i],b=stops[i+1];
  return step===i+1?b:a*(b/a)**clamp(step-i);
}

// Separation from the tangent along the initial radius, not a change in altitude.
export function sag(h:number,seconds:number){
  const {radius,period}=circle(h);
  return radius*2*Math.sin(Math.PI*seconds/period)**2;
}
export function forceRatio(centreRadii:number){return 1/centreRadii**2;}
export function weaker(factor:number,radius:number){return (Math.sqrt(factor)-1)*radius;}
export const reach=(h:number,speed:number,gravity:number)=>speed*Math.sqrt(2*h/gravity);
export const twoHeight=1.8, twoTime=Math.sqrt(twoHeight/fall(1));
export function pair(t:number,v:number){
  const u=clamp(t/twoTime);
  return {down:twoHeight*(1-u*u),forward:lerp(0,v*twoTime,u),landed:t>=twoTime};
}

/** A second, hypothetical Earth. Its acceleration at 400 km is the fraction
 * of g₀ marked with the finger. Integrate the radial force with velocity
 * Verlet, preserving the measured initial speed and the same release time. */
export function trial(percent:number,seconds:number){
  const {speed,radius}=circle(400);
  const mu=GM*(radius/R)**2*percent/100;
  let x=radius,y=0,vx=0,vy=speed;
  const steps=Math.max(1,Math.ceil(seconds)),dt=seconds/steps;
  for(let k=0;k<steps;k++){
    const first=-mu*dt/(2*Math.hypot(x,y)**3);
    vx+=first*x;vy+=first*y;x+=dt*vx;y+=dt*vy;
    const last=-mu*dt/(2*Math.hypot(x,y)**3);
    vx+=last*x;vy+=last*y;
  }
  return {x,y};
}
