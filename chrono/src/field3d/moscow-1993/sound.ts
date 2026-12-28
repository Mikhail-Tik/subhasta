import { random } from './forms';
import { fire,length } from './moment';

// Original effect, no recording. A filtered air bed, a pressure pulse and
// reflections from across the water. Limited headroom even on the transient.
export function bridgeSound(rate:number) {
  const out=new Float32Array(Math.ceil(length*rate)), rand=random(41193);
  let rumble=0,wind=0,crack=0;
  for(let i=0;i<out.length;i++){
    const s=i/rate,t=s-fire-.07;
    const n=rand()*2-1;
    rumble+=(n-rumble)*(1-Math.exp(-620/rate));
    wind+=(n-wind)*(1-Math.exp(-2180/rate));
    crack+=(n-crack)*(1-Math.exp(-15700/rate));
    let sample=.059*wind+.076*rumble;
    if(t>=0) {
      const thud=.46*Math.sin(2*Math.PI*(43*t+.9*(1-Math.exp(-30*t))))*Math.exp(-9*t);
      sample+=thud+crack*.93*Math.exp(-41*t)+wind*1.16*Math.exp(-7.6*t)+rumble*2.18*Math.exp(-1.77*t);
      for(const delay of [.142,.297,.518,.83,1.82]){
        if(t>=delay) sample+=(rumble*.94+wind*.5)*Math.exp(-11*(t-delay)-delay*.96);
      }
    }
    out[i]=.58*Math.tanh(sample)*Math.min(1,s*4,(length-s)*3);
  }
  return out;
}
