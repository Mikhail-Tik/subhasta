import type { Guide } from './guide';

// What the ride leaves behind for the lesson around it: one record, sent
// once. Format: briefs/8-klass/uroki/format.md of the project's folder.
// 27 to 30 August is three days. The packet travels on after the hand-over,
// so the time belongs to the message and not to this rider.
export const threeDays=3*24*60;
export function record(g:Guide,done:boolean) {
  return {v:1,id:'gonets',done,sec:Math.round(g.elapsed),
    data:{put_min:done?threeDays:0,poil:g.journey.ride.water.served,zagnal:g.overran}};
}
export function konec() {
  let sent=false;
  return (g:Guide,done:boolean)=>{
    if(sent)return;
    sent=true;
    const detail=record(g,done);
    window.dispatchEvent(new CustomEvent('urok-konec',{detail}));
    // A local file or an offline srcdoc has no network target origin.
    // Its same-origin container already listens to urok-konec on this window.
    if(window.parent!==window&&location.origin!=='null')window.parent.postMessage({type:'urok-konec',detail},location.origin);
  };
}
