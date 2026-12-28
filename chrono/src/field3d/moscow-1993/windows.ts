import type {Point} from './forms';

// Window lights on the river side, in world metres. The opening in the
// middle is still glazed at the beginning. No particular room is identified.
export const openings:Point[]=[
  [-8.94,60.69,-344.6],[-22.67,56.31,-344.6],[-2.27,65.07,-344.6],[-15.87,69.45,-344.6],
];
export function char(px:number,y:number) {
  const x=px-14,h=y-8;
  let v=0;
  for(const [i,[cx,cy]] of openings.entries()) {
    const dy=h-cy;
    const dx=x-cx-.095*dy;
    const d=Math.abs(dx)/(2.28+Math.max(0,dy)*.15);
    v=Math.max(v,(i===0?.53:1)*Math.exp(-d*d*1.23)*Math.min(1,Math.exp(dy/2.3)));
  }
  return Math.min(1,v);
}
