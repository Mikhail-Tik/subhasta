// Times inside the reconstruction, not time codes of a recording.
export const length = 6;
export const fire = 2;
// Keep the original six-second frame scale. The single playback includes
// the return of street noise after the delayed impact and the quiet.
export const singleDuration = fire + 8;
export const duration = 180;
export const reportAt = 8.65;
export const air = 336;
export const flight = .31;
export const moments = [0,.024,.14,.38,1.28] as const;
export function moment(t:number) {
  const seconds=clamp(t)*length;
  const elapsed=seconds-fire;
  return {seconds, elapsed, sound:elapsed-.07};
}
function clamp(v:number) {return Math.min(1,Math.max(0,Number.isFinite(v)?v:0));}
export const ramp = (t:number,a:number,b:number) => {
  const x=clamp((t-a)/(b-a));
  return x*x*(3-2*x);
};
export function shock(elapsed:number,lag=0) {
  const t=Math.max(0,elapsed-lag);
  return (1-Math.exp(-t*20))*Math.exp(-t*2.6);
}

// The light arrives first. The short flinch starts with the pressure front,
// then the observer raises the head again. Angles in radians, y in metres.
export function flinch(elapsed:number,delay:number) {
  const t=Math.max(0,elapsed-delay), down=shock(t), kick=shock(t*3.2);
  return {
    y:-.137*down,
    pitch:kick*(.089*Math.cos(64*t)-.027)-down*.049,
    yaw:.039*kick*Math.sin(47*t)-.012*down,
    roll:.046*down*Math.cos(13*t)+.012*kick,
  };
}
export function exposure(t:number){
  return t<0?0:(1-ramp(t,.013,.095))*(.8+.2*(1-ramp(t,.01,.04)));
}
