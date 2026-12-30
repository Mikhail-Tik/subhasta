import reel from './window.mp3?url&no-inline';

// One local reel of microphone recordings. Browsers unlock it on the first gesture.
export function sound() {
  let audio: AudioContext | undefined, buffer: AudioBuffer | undefined;
  let air: GainNode, shore: GainNode, master: GainNode;
  let muted=false, quiet=true, wasMoving=false, last=-10, n=0;
  const scratches=[0,.2282,.4366,.6666,.8795,1.0858];
  function play(start:number,length:number,gain:number, loop=false) {
    const ctx=audio!, s=ctx.createBufferSource(), g=ctx.createGain();
    s.buffer=buffer!; s.connect(g); g.connect(master); g.gain.value=gain;
    if(loop){
      s.loop=true; s.loopStart=start; s.loopEnd=start+length; s.start(0,start);
    } else s.start(0,start,length);
    return g;
  }
  return {
    wake(){
      if(audio) { if(audio.state==='suspended')void audio.resume(); return; }
      if(!window.AudioContext)return;
      const ctx=audio=new AudioContext();
      master=ctx.createGain(); master.connect(ctx.destination);
      void ctx.resume();
      void fetch(reel).then(r=>r.arrayBuffer()).then(a=>ctx.decodeAudioData(a)).then(b=>{
        buffer=b; air=play(0,9.5,0,true); shore=play(9.5,15,0,true);
        play(25.8,.55,.22);
      }).catch(()=>{quiet=true;});
    },
    toggle(){muted=!muted;return muted;},
    update(contact:boolean, movement:number, water:number){
      if(!buffer||!audio)return;
      const now=audio.currentTime;
      master.gain.setTargetAtTime(muted?0:.88,now,.035);
      air.gain.setTargetAtTime(.52-.35*water,now,.23);
      shore.gain.setTargetAtTime(water*.84,now,.16);
      if(contact && (quiet || (movement>.14 && now>last+.44))){
        play(24.5+scratches[n++%6],.15,.34);last=now;
      }
      if(!wasMoving && movement>.52 && now>last+.35) {
        play(28.8,1.5,.19);last=now;
      }
      quiet=!contact;wasMoving=movement>.52;
    },
  };
}
