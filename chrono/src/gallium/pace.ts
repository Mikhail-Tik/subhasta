// No animation loop for a page being read. A single alarm remembers
// the remaining reading time, including when paused halfway through it.
export function readingAlarm(advance:()=>void){
  let name='',left=0,id=0,rate=1,then=0,frozen=false;
  function stop(){
    if(id){left=Math.max(0,left-(performance.now()-then)*rate);clearTimeout(id);id=0;}
  }
  function run(){
    if(!name||frozen||id)return;
    then=performance.now();
    id=window.setTimeout(()=>{id=0;name='';advance();},left/rate);
  }
  return {
    plan(key:string,seconds:number){
      if(name!==key){stop();name=key;left=seconds*1000;}
      run();
    },
    reset(){stop();name='';},
    hold(value:boolean){stop();frozen=value;run();},
    speed(fast:boolean){stop();rate=fast?2:1;run();}
  };
}
