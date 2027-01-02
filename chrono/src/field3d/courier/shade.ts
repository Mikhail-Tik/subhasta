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
    if(t.x<0 || t.x>253 || Math.abs(t.z-centre(t.x))>56)continue;
    // Ambient occlusion only at the foot. Project trunk and high leaves
    // separately, so a hole in a crown still reveals the sunlit verge.
    dab(t.x,t.z,.26*t.w+.27,.23*t.w+.21,109);
    const slope=5.54-1.8*Math.min(1,t.x/176);
    const ray=t.h*slope, steps=Math.ceil(ray/.145);
    for(let i=0;i<=steps;i++){
      const v=i/steps,d=ray*v, r=.146+.031*t.w+.19*v;
      const x=t.x-.82*d+.08*t.h*Math.sin(t.z*17)*v;
      const z=t.z+.57*d;
      if(v<.76)dab(x,z,r*1.53,r,169-99*v);
      if(v<.37||i%5)continue;
      const a=v*26+t.x, width=t.w*(.29+.54*Math.sin((v-.37)*4.9));
      dab(x,z+.31*width*Math.sin(a),width*1.55,width,114+30*Math.cos(2*a));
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
