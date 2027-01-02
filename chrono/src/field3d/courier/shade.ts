import * as T from 'three';
import { centre } from './way';
import { huts, supplies, trees } from './scenery';

// One soft occlusion sheet in coordinates along and across the track.
// The outer penumbra is broken up by the same wind as the grass.
export function canopy(woodland:readonly {x:number;z:number;h:number;w:number}[]) {
  const w = 4096, h = 384, data = new Uint8Array(w*h);
  function dab(x: number, z: number, a: number, b: number, weight: number) {
    const u = x*3.5, v = (z-centre(x))*3.5+h/2;
    const right = Math.min(w, u+3.5*a), bottom = Math.min(h, v+3.5*b);
    for (let j = Math.max(0, Math.floor(v-b*3.5)); j<bottom; j++) {
      const dy = ((j-v)/(b*3.5))**2;
      for (let i = Math.max(0, Math.floor(u-a*3.5)); i<right; i++) {
        const d = ((i-u)/(a*3.5))**2+dy;
        if (d<1) data[i+w*j] = Math.max(data[i+w*j], Math.min(255, weight*(1-d)));
      }
    }
  }
  // The same forest data as the crowns. Collect low shade under the
  // roots and extend a broken penumbra across the bank away from dawn.
  for(const t of woodland){
    if(t.x<0 || t.x>105 || Math.abs(t.z-centre(t.x))>32)continue;
    dab(t.x,t.z,.79*t.w,.81*t.w,204);
    for(let i=1;i<18;i++){
      const d=i*t.h*.23, r=.15+.21*t.w*(i/18);
      dab(t.x-.82*d,t.z+.57*d,r*1.95,r,154);
      if(i>=9) dab(t.x-.82*d,t.z+.57*d+.42*t.w*Math.sin(i+t.x),t.w,1.23*t.w,113);
    }
  }
  for (const t of trees) {
    dab(t.x, t.z, t.w, t.w, 191);
    dab(t.x-.68*t.h, t.z+.34*t.h, 2.84*t.w, 1.61*t.w, 148);
  }
  for (const b of huts)dab(b.x-2, b.z+1, b.length*1.13, b.width*1.02, 322);
  for (const [x, z, r] of supplies)dab(x, z, 2.2*r, 1.85*r, 231);
  const map = new T.DataTexture(data, w, h, T.RedFormat);
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
