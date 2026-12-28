// Seconds within a short reconstruction. Not an asserted historical timecode.
export const length = 6;
export const fire = 2;
export function moment(t:number) {
  const seconds=clamp(t)*length;
  const elapsed=seconds-fire;
  return {seconds, elapsed, sound:elapsed-.07};
}
function clamp(v:number) {return Math.min(1,Math.max(0,Number.isFinite(v)?v:0));}
