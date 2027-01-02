import { sodium, chlorine } from './reaction';

export type Sign = 1|-1;
export type Site = [number,number,number];
// Effective radii in pm, coordination VI. See Chemguide, Atomic and ionic radii.
export const ions = {
  metal: { ...sodium, charge:1 as const, pm:102 },
  halogen: { ...chlorine, charge:-1 as const, pm:181 }
};
export const radius=(q:Sign,pair=ions)=>(q>0?pair.metal.pm:pair.halogen.pm)/(pair.metal.pm+pair.halogen.pm);
export const signAt=([x,y,z]:Site):Sign=>(x+y+z)%2===0?1:-1;
export const axes:Site[]=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export const sites:Site[]=Array.from({length:64},(_,i)=>[(i%4)-1,((i>>2)%4)-1,(i>>4)-1]);
export const at=(p:Site,d:Site):Site=>[p[0]+d[0],p[1]+d[1],p[2]+d[2]];
export const indexOf=(p:Site)=>p.some(i=>i< -1||i>2)?-1:p[0]+1+(p[1]+1)*4+(p[2]+1)*16;
