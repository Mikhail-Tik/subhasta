// Interpreted street ambience. All sound starts with a gesture and is local.
export function streetSound(){
  let ac,output,surf,wind,noise,lastStep=0;
  function layer(freq,q){
    const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),level=ac.createGain();
    source.buffer=noise;source.loop=true;
    filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;level.gain.value=0;
    source.connect(filter).connect(level).connect(output);source.start();
    return level.gain;
  }
  function start(){
    ac=new AudioContext();
    output=ac.createGain();output.gain.value=0;output.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
    surf=layer(1100,.76);wind=layer(234,1.15);
  }
  function step(now){
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=noise;f.type='lowpass';f.frequency.value=625;
    g.gain.value=.28;g.gain.exponentialRampToValueAtTime(.0001,now+.18);
    s.connect(f).connect(g).connect(output);
    s.start(now,Math.random()*2,.19);
  }
  return {
    async enable(on){
      if(on){if(!ac)start();await ac.resume();}
      else if(ac)await ac.suspend();
    },
    update(p,elapsed,moving){
      if(!ac||ac.state!=='running')return;
      const now=ac.currentTime;
      output.gain.setTargetAtTime(.54,now,.12);
      wind.setTargetAtTime(.07+.024*Math.sin(elapsed*.71),now,.4);
      surf.setTargetAtTime(p.city==='spb'?.063*(1+.19*Math.sin(elapsed*1.5))/Math.max(1,(p.x+9)*.21):0,now,.24);
      if(moving&&now-lastStep>.375){step(now);lastStep=now;}
    },
    dispose(){if(ac&&ac.state!=='closed')void ac.close();}
  };
}
