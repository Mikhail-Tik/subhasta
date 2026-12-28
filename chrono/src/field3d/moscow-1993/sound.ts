import { random, tau, type Point } from './forms';
import { air, duration, fire, flight, length, ramp, reportAt, singleDuration } from './moment';
import { openings } from './windows';

export function arrivals(at:Point,muzzle:Point) {
  const travel=([x,y,z]:Point)=>Math.hypot(x-at[0],y-at[1],z-at[2])/air;
  return {blast:travel(muzzle),hit:flight+travel(openings[0])};
}
type Arrival=ReturnType<typeof arrivals>;

// A pressure pulse with a descending resonance, reflections at different
// distances, then a separate, much more brittle sound from the windows.
export function bridgeSound(rate:number,delay:Arrival={blast:.07,hit:1.35},tail=length-fire){
  const out=new Float32Array(Math.ceil((fire+tail)*rate)), rand=random(41193);
  const echoes=[.139,.291,.529,.868,1.826];
  let rumble=0,wind=0,crack=0;
  for(let i=0;i<out.length;i++){
    const s=i/rate,t=s-fire-delay.blast,h=s-fire-delay.hit;
    const n=rand()*2-1;
    rumble+=(n-rumble)*(1-Math.exp(-620/rate));
    wind+=(n-wind)*(1-Math.exp(-2180/rate));
    crack+=(n-crack)*(1-Math.exp(-15700/rate));
    let sample=.027*wind+.043*rumble;
    if(t>=0){
      const thud=(1.28*Math.sin(tau*(43*t+1.65*(1-Math.exp(-35*t))))+
        .44*Math.sin(tau*99*t))*Math.exp(-6.4*t);
      sample+=thud+crack*1.25*Math.exp(-39*t)+wind*1.36*Math.exp(-8*t)+rumble*2.6*Math.exp(-1.98*t);
      for(const delay of echoes){
        const e=t-delay;
        if(e>=0 && e<1.2)sample+=(rumble*1.56+wind*.55+.17*Math.sin(tau*59*e))*Math.exp(-9*e-delay*.83);
      }
      sample+=.024*ramp(t,.11,.42)*Math.sin(tau*(2860*t+.3*Math.sin(t*9)))*Math.exp(-.52*t);
    }
    if(h>=0){
      sample+=(.85*wind+.5*crack+.29*Math.sin(tau*73*h))*Math.exp(-12*h)
        +.09*crack*Math.exp(-3*h)*Math.sin(74*h)**6;
      // Let the more distant, higher crack decay before the hush.
      sample*=1-.985*ramp(h,.105,.245)*(1-ramp(h,3.61,4.85));
      const alarm=h-3.74;
      if(alarm>0 && alarm<4.45){
        const f=alarm%.74;
        sample+=.018*Math.sin(tau*(704*f+141*f*f))*ramp(f,0,.04)*(1-ramp(f,.43,.53))*(1-alarm/5);
      }
    }
    out[i]=.58*Math.tanh(sample)*Math.min(1,s*4,(tail+fire-s)*3);
  }
  return out;
}

function bed(rate:number,type:'air'|'step'|'radio'|'far'){
  const out=new Float32Array(Math.ceil(({air:5,step:.38,radio:2,far:2.6})[type]*rate)),rand=random(394);
  let low=0,high=0;
  for(let i=0;i<out.length;i++){
    const t=i/rate,n=rand()*2-1;
    low+=(n-low)*(1-Math.exp(-360/rate));
    high+=(n-high)*(1-Math.exp(-6200/rate));
    const env=Math.min(1,i/100,(out.length-i)/340);
    if(type==='air'){
      const breath=.017*ramp(t,.24,.63)*(1-ramp(t,.64,1.85))+
        .012*ramp(t,2.67,3.36)*(1-ramp(t,3.4,4.62));
      out[i]=env*((.043+.019*Math.sin(t*tau*.4))*low+.004*high+breath*(high-low));
    }
    if(type==='radio')out[i]=env*(high-low)*(.024+.115*Math.exp(-6*t));
    if(type==='step')out[i]=env*((.37*low+.042*Math.sin(502*t))*Math.exp(-33*t)+.052*high*Math.exp(-23*Math.abs(t-.126)));
    if(type==='far')out[i]=env*(.54*low+.082*Math.sin(tau*52*t)+.05*high)*Math.exp(-3.15*t);
  }
  return out;
}

// Quiet indistinct conversation at a distance. Two damped resonances
// filter an irregular glottal pulse and breath noise. No words or recording.
// Local text-to-speech is opt-in. No voice files or network requests.
export function murmur(rate:number){
  const rand=random(31493), out=new Float32Array(9*rate);
  for(let j=0;j<6;j++){
    const pitch=86+rand()*101;
    for(let at=rand()*1.9;at<8.8;at+=1.2+rand()*2.1){
      const length=.57+rand()*1.8,syllables=2+rand()*2.3;
      const tone=rand(),r1=Math.exp(-355/rate),r2=Math.exp(-524/rate);
      let phase=0,a=0,b=0,c=0,d=0;
      const n=Math.floor(at*rate);
      for(let k=0;k<length*rate&&n+k<out.length;k++){
        const t=k/rate;
        phase+=pitch*(1.03-.115*t+.027*Math.sin(19*t)+rand()*.022)/rate;
        phase-=Math.floor(phase);
        const syllable=Math.sin(Math.PI*syllables*t)**2;
        const drive=(phase<.055?1:-.053)+(.26-.22*syllable)*(rand()-.5);
        const low=2*r1*Math.cos(tau*(355+264*tone+110*syllable)/rate);
        const high=2*r2*Math.cos(tau*(1183+338*Math.sin(8*t)+458*tone)/rate);
        const next=drive+low*a-b*r1*r1,top=drive+high*c-d*r2*r2;
        const v=(next-a)*.0037+(top-c)*.0016;
        b=a;a=next;d=c;c=top;
        out[n+k]+=v*(.13+.87*syllable)*ramp(t,0,.09)*(1-ramp(t,length-.2,length));
      }
    }
  }
  const fade=Math.floor(.2*rate);
  for(let i=0;i<fade;i++)out[out.length-i-1]*=i/fade;
  return out;
}

export class StreetSound {
  readonly ctx=new AudioContext();
  private master=this.ctx.createGain();
  private pans=this.ctx.createStereoPanner();
  private air=this.ctx.createGain();
  private steps=this.buffer(bed(this.ctx.sampleRate,'step'));
  private radio=this.buffer(bed(this.ctx.sampleRate,'radio'));
  private hiss?:AudioBufferSourceNode;
  private lastStep=0;
  private lastShot=false;
  private zero=0;
  private talking?:SpeechSynthesisUtterance;

  private buffer(samples:Float32Array<ArrayBuffer>){
    const b=this.ctx.createBuffer(1,samples.length,this.ctx.sampleRate);
    b.copyToChannel(samples,0);
    return b;
  }
  private play(b:AudioBuffer,at:number,to:AudioNode,loop=false){
    const s=this.ctx.createBufferSource();
    s.buffer=b;s.loop=loop;s.connect(to);s.start(at);
    return s;
  }
  async start(short:boolean,muzzle:Point){
    const ctx=this.ctx;
    await ctx.resume();
    this.master.gain.value=.8;
    this.master.connect(ctx.destination);
    this.pans.connect(this.master);
    this.air.connect(this.master);
    const wind=this.buffer(bed(ctx.sampleRate,'air'));
    const far=this.buffer(bed(ctx.sampleRate,'far'));
    const crowd=this.buffer(murmur(ctx.sampleRate));
    this.zero=ctx.currentTime;
    const street=ctx.createGain();
    street.connect(this.air);
    street.gain.setValueAtTime(short?.43:0,this.zero);
    if(!short){
      street.gain.setValueAtTime(0,this.zero+3.42);
      street.gain.linearRampToValueAtTime(.41,this.zero+6.78);
    }
    this.play(crowd,this.zero,street,true);
    this.play(wind,this.zero,this.air,true);
    if(short)this.report([0,1.65,0],muzzle,fire);
    else{
      for(const t of [3.15,43.7,98.24,162.87,173.82,176.18]) this.play(far,this.zero+t,this.pans);
      this.master.gain.setValueAtTime(.8,this.zero+duration-2);
      this.master.gain.linearRampToValueAtTime(0,this.zero+duration);
    }
  }
  private report(at:Point,muzzle:Point,when:number){
    const delay=arrivals(at,muzzle);
    const blast=this.buffer(bridgeSound(this.ctx.sampleRate,delay,singleDuration-fire));
    const start=this.zero+when-fire;
    const src=this.ctx.createBufferSource();
    src.buffer=blast;src.connect(this.pans);
    src.start(Math.max(start,this.ctx.currentTime),Math.max(0,Math.min(fire,this.ctx.currentTime-start)));
    const shock=this.zero+when+delay.blast;
    this.air.gain.setValueAtTime(1,shock);
    this.air.gain.linearRampToValueAtTime(.012,shock+.06);
    const impact=this.zero+when+delay.hit;
    this.air.gain.setValueAtTime(.012,impact+3.61);
    this.air.gain.linearRampToValueAtTime(1,impact+5.57);
    this.lastShot=true;
  }
  update(at:Point,yaw:number,muzzle:Point,distance:number,radio:boolean){
    const t=this.time;
    if(!this.lastShot && t>=reportAt-.48) this.report(at,muzzle,reportAt);
    const angle=yaw+Math.atan2(muzzle[0]-at[0],at[2]-muzzle[2]);
    this.pans.pan.setTargetAtTime(Math.sin(angle)*.73,this.ctx.currentTime,.06);
    if(distance-this.lastStep>.716){
      this.lastStep=distance;
      this.play(this.steps,this.ctx.currentTime,this.air).playbackRate.value=.96+Math.sin(distance*4)*.08;
    }
    if(radio&&!this.hiss)this.hiss=this.play(this.radio,this.ctx.currentTime,this.air,true);
    if(!radio&&this.hiss){this.hiss.stop();this.hiss=undefined;}
  }
  say(id:number,words:string,volume:number){
    this.hush();
    if(!words||!window.speechSynthesis)return;
    const local=window.speechSynthesis.getVoices().filter(v=>v.localService&&/^ru([-_]|$)/i.test(v.lang));
    if(!local.length)return;
    const u=new SpeechSynthesisUtterance(words);
    u.lang='ru-RU';u.voice=local[id%local.length];
    u.volume=.63*volume;u.pitch=id===3?1.13:id===6?.83:.96;
    u.rate=id===3?.87:id===5?1.13:.97;
    this.talking=u;window.speechSynthesis.speak(u);
  }
  hush(){
    if(this.talking)window.speechSynthesis.cancel();
    this.talking=undefined;
  }
  get time(){return this.ctx.currentTime-this.zero;}
  pause(frozen:boolean){
    if(frozen){this.hush();void this.ctx.suspend();}
    else void this.ctx.resume();
  }
  close(){this.hush();return this.ctx.close();}
}
