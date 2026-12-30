import * as T from 'three';
import { starTable } from '../field3d/shared/stars';
import { nightSky } from '../core/moon';
import { D2R } from '../core/math';
import { sunlight } from '../gagarin-1961/orbit';

// An index of the nearest catalogue star, not a picture of the sky.
// Texels retain the sub-pixel position and magnitude of the star they own.
export function neighbourhood(){
  const {dir,mag,colour}=starTable();
  const W=2048,H=W/2,size=W*H;
  const data=new Uint8Array(4*size),dist=new Float32Array(size).fill(100);
  for(let i=0;i<mag.length;i++){
    const y=Math.asin(dir[3*i+2]),c=Math.cos(y);
    const px=W*(.5+Math.atan2(dir[3*i+1],dir[3*i])/(Math.PI*2));
    const py=H*(.5+y/Math.PI);
    const extent=Math.min(64,Math.ceil(4/c));
    for(let v=Math.max(0,Math.floor(py)-4);v<Math.min(H,py+4);v++){
      for(let u=Math.floor(px)-extent;u<px+extent;u++){
        const j=v*W+(u+W)%W,x=(px-u-.5)*c,z=py-v-.5;
        const d=x*x+z*z;
        if(d>16||dist[j]<d)continue;
        dist[j]=d;
        data[4*j]=Math.round(128+31*x);data[4*j+1]=Math.round(128+31*z);
        data[4*j+2]=Math.round(32*(6-mag[i]));data[4*j+3]=Math.round(255*colour[3*i+2]);
      }
    }
  }
  const map=new T.DataTexture(data,W,H);map.wrapS=T.RepeatWrapping;map.needsUpdate=true;
  return map;
}
export function catalogueTime(seconds:number,matrix:T.Matrix3){
  const jdn=Math.floor(Date.UTC(1961,3,12)/86400000+2440588);
  const utc=6+21/60+seconds/3600;
  // Use the same equation of time as the subsolar meridian of the globe.
  const sun=sunlight(seconds);
  const solar=12-Math.atan2(-sun[2],sun[0])/D2R/15;
  const m=nightSky(jdn,solar,0,(solar-utc)*15).stars;
  // For a globe ray (x,y,z), Greenwich east/up/south = (-z,x,-y).
  return matrix.set(m[3],-m[6],-m[0],m[4],-m[7],-m[1],m[5],-m[8],-m[2]);
}
