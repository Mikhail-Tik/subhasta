import type { FabricPart } from '../../types/sandbox';

// Existing saved rooms and the two stills keep their exact entrance.
// An unadorned link to the yard begins on the road.
export function saddleProof(scene: string, space: string, search: string) {
  if (scene !== 'torzhok-1812' || space !== 'yard') return null;
  const view = new URLSearchParams(search).get('torzhok');
  return view === 'before' || view === 'saddle' || view === 'ride' ? view : null;
}

export function entrance(scene:string, space:string, search:string, hash:string) {
  const explicit=saddleProof(scene,space,search);
  if(explicit || scene!=='torzhok-1812'||space!=='yard'||new URLSearchParams(search).has('torzhok'))return explicit;
  return hash==='#ground-torzhok-1812'?'ride':null;
}

// Split the original parts, retaining a single common shell and landing.
// Each part belongs to one batch. No duplicate depth surfaces in the hall.
export function section(part:FabricPart) {
  const [x,y,z]=part.at;
  if(z>-5.53 && !(Math.abs(x)<1.4&&z< -3.3))return 'yard';
  if(z< -5.83&&z> -11.36&&Math.abs(x)<3.59&&y>.336&&y<2.56)return 'office';
  return 'shell';
}
export const threshold=48.5;
