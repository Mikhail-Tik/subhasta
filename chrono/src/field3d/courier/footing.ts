import { dice } from './air';
import { ease, roadOffset } from './way';

// Sample the same repeat-wrapped, linearly filtered red channel as n() in
// the ground shader. At a contact we want the average across the shoe,
// not the sub-centimetre displacement of individual grains of soil.
const red=new Uint8Array(256*256), rand=dice(1812);
for(let k=0;k<red.length;k++){red[k]=rand()*256;rand();rand();rand()}
const at=(i:number,j:number)=>red[(i&255)+256*(j&255)]/255;
function n(x:number,y:number){
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
  return (1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1));
}
function soil(x:number,y:number){
  let f=0;
  for(const weight of [.51,.26,.13,.07,.03]){
    f+=weight*n(x,y);
    const t=1.67*x-1.21*y;
    y=1.21*x+1.67*y;x=t;
  }
  return f;
}
export function softness(x:number,z:number){
  const d=roadOffset(x,z);
  if(x<2||x>130||Math.abs(d)>3.18)return 0;
  const a=soil(x*.97,z*.97), grit=soil(x*5.3,z*3.4);
  const axle=d/Math.hypot(1,.19)-1.58+.105*Math.sin(x*.42)+.16*(a-.5)+.067*(grit-.5);
  const groove=Math.abs(axle)-.66;
  const split=Math.abs(groove-.187-.063*(a-.5))+.21*(1-ease(.43,.71,n(x*.28,axle)));
  const runner=Math.min(Math.abs(groove),split);
  const wet=.067+.85*soil(x*.43,d*1.67)+.16*grit-.47*ease(.04,.52,runner)
    +.23*ease(.41,.73,soil(.329*x,.73*d))+.318*Math.exp(-((runner/.128)**2))
    +.48*ease(.25,.59,1.68*(n(x*.72,d*1.59)-.55)+.23*(a-.5))*(1-ease(.03,.51,runner))
    -.24*ease(.26,.61,n(x*.21,axle));
  return ease(.45,1.04,wet);
}
