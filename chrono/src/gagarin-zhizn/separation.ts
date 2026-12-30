import {mu,radius,low,visViva,release} from './flight';
// Relative position in the local orbital frame, in metres. The two
// Kepler solutions start near perigee. A relative impulse is an explicit
// teaching parameter, not a measured quantity in report 308.
export const deltaV=.5;
const r=radius+low,initial=visViva(low);
function orbit(t:number,v:number,offset:number){
  const a=1/(2/r-v*v/mu),e=1-r/a;
  const mean=t*Math.sqrt(mu/a**3);
  let E=mean;
  for(let i=0;i<6;i++)E-=(E-e*Math.sin(E)-mean)/(1-e*Math.cos(E));
  return {distance:a*(1-e*Math.cos(E)),angle:Math.atan2(Math.sqrt(1-e*e)*Math.sin(E),Math.cos(E)-e)+offset};
}
export function separation(t:number,impulse=deltaV){
  const dt=Math.max(0,t-release);
  const ship=orbit(dt,initial,0),block=orbit(dt,initial-impulse/1000,-.00463/r);
  const a=block.angle-ship.angle;
  const radial=(block.distance*Math.cos(a)-ship.distance)*1000;
  const along=block.distance*Math.sin(a)*1000;
  return {radial,along,distance:Math.hypot(radial,along),detached:t>=release};
}
