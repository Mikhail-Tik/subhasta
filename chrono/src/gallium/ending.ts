// One record for the shell when the experiment is over, briefs/8-klass/uroki/format.md.
// It holds numbers and yes/no only and never leaves this tab.
export function ending(facts:()=>Record<string,number|boolean>){
  let then=0,spent=0,running=false,sent=false;
  const lap=()=>{const now=performance.now();if(running)spent+=now-then;then=now;};
  return {
    start(){then=performance.now();running=true;},
    /** Time behind the pause menu or in another tab is not time spent playing. */
    hold(on:boolean){if(!then)return;lap();running=!on;},
    send(done:boolean){
      if(sent||!then)return;
      sent=true;lap();
      const detail={v:1,id:'gallij',done,sec:Math.round(spent/1000),data:facts()};
      window.dispatchEvent(new CustomEvent('urok-konec',{detail}));
      if(parent!==window)parent.postMessage({type:'urok-konec',detail},location.origin);
    }
  };
}
