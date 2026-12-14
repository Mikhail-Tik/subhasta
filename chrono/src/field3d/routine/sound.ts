import type { Camera } from 'three';
import type { Ground } from '../ground';
import { createSoundscape, type SoundFrame } from '../shared/soundscape';

/** Measure to nearby water cells, not to a fixed latitude or a whole city. */
function water(g: Ground, x:number, z:number) {
  const ix = Math.round((x-g.x0)/g.dx), iz = Math.round((z-g.z0)/g.dz);
  const nx = Math.ceil(60/g.dx), nz = Math.ceil(60/g.dz);
  let d = Infinity;
  for (let i=Math.max(0,ix-nx);i<=Math.min(ix+nx,g.cols-1);i++)
    for (let j=Math.max(0,iz-nz);j<=Math.min(iz+nz,g.rows-1);j++)
      if (g.marks[j*g.cols+i] & 4) d = Math.min(d, Math.hypot(g.x0+i*g.dx-x,g.z0+j*g.dz-z));
  return d;
}

/** Audio transport belongs to one player. Only the explicit UI gesture can
 * create a context. Suspending an active tab never turns a muted tab back on. */
export function soundAt(g:Ground, id:string) {
  let audio: ReturnType<typeof createSoundscape> | undefined, enabled=false, disposed=false;
  const frame: SoundFrame = {seconds:0, water:Infinity, crowd:Infinity, wheels:Infinity,
    walking:false, reports:false, church:id==='petersburg'||id==='moscow', indoors:false};
  let prevX=Infinity, prevZ=Infinity, prevSec=-1;
  const sync = () => {
    if (!audio) return;
    void (enabled && !document.hidden ? audio.play() : audio.pause()).catch(() => {});
  };
  return {
    sound(on:boolean) {
      if (disposed) return;
      if (on && !audio && typeof AudioContext !== 'undefined') {
        audio = createSoundscape();
        document.addEventListener('visibilitychange', sync);
      }
      enabled=on;
      sync();
    },
    update(seconds:number,camera:Camera,crowd:number,wheels:number) {
      if (!enabled || !audio || document.hidden) return;
      const {x,y,z}=camera.position;
      const up = Math.abs(y-g.heightAt(x,z)), dt = seconds-prevSec;
      const pace = dt>0 ? Math.hypot(prevX-x,prevZ-z)/dt : 0;
      frame.seconds=seconds;
      frame.crowd=Math.hypot(up,crowd);
      frame.wheels=Math.hypot(up,wheels);
      frame.water=Math.hypot(up,water(g,x,z));
      frame.walking=up<2.4 && pace>.2 && pace<6;
      audio.update(frame);
      prevX=x; prevZ=z; prevSec=seconds;
    },
    dispose() {
      disposed=true;
      if (!audio) return;
      document.removeEventListener('visibilitychange',sync);
      audio.dispose();
      audio=undefined;
    },
  };
}
