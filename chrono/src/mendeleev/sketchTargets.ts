import type { Vector3 } from 'three';

/** The real and drawn instruments share one path, including the hot fallback. */
export function trialEnds(g:string,p:Vector3,start:Vector3,end:Vector3){
  if(g==='Li'||g==='Na'){
    const side=g==='Li'?1:-1;
    start.set(p.x+.221*side,.149,p.z+.255);
    end.set(.02,.06,.10);
  }else if(g==='C'){
    end.set(p.x+.22,.056,p.z+.1);
    start.set(end.x+.245,end.y+.315,end.z);
  }else if(g==='N'||g==='O'){
    start.set(p.x+.197,.514,p.z);
    end.set(p.x,.394,p.z);
  }else if(g==='F'){
    start.set(p.x+.54,.44,p.z+.12);
    end.set(p.x+.233,.157,p.z+.13);
  }else if(g==='Mg'||g==='S'){
    end.set(p.x-(g==='Mg'?.241:.30),g==='Mg'?.232:.052,p.z+.108);
    start.set(end.x-.32,end.y+.29,end.z);
  }else if(g==='P'){
    start.set(4.53,.566,-9.36);
    end.set(4.62,.403,-9.36);
  }else if(g==='Cl'){
    start.set(p.x+.135,.594,p.z);
    end.set(p.x,.326,p.z);
  }else if(g==='Si'||g==='Al'){
    start.set(p.x,.259,p.z);
    end.set(p.x-(g==='Si'?.38:.10),g==='Si'?.33:.535,p.z+.08);
  }
}
