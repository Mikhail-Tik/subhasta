import reel from './reka.mp3?url&no-inline'
import type {Pilot} from './pilot'
export function riverSound(){
 let ac:AudioContext|undefined,master:GainNode,buf:AudioBuffer|undefined,wind:GainNode,water:GainNode,white:GainNode,pour:GainNode
 let muted=false,last=-4,before=0,splash=0,seq=0,knock=0,bank=0
 function play(at:number,len:number,gain:number,loop=false){
   const a=ac!,s=a.createBufferSource(),g=a.createGain()
   s.buffer=buf!;s.connect(g);g.connect(master);g.gain.value=gain
   if(loop){s.loop=true;s.loopStart=at;s.loopEnd=at+len;s.start(0,at)}
   else s.start(0,at,len)
   return g
 }
 const wake=()=>{
   if(!window.AudioContext)return
   if(ac){if(ac.state==='suspended')void ac.resume();return}
   const a=ac=new AudioContext()
   master=a.createGain();master.connect(a.destination);master.gain.value=muted?0:.75
   void a.resume()
   void fetch(reel).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(b=>{
     buf=b;wind=play(.05,14.81,.2,true);water=play(15.05,14.8,.44,true);white=play(30.01,5.5,.1,true);pour=play(42.54,7.8,0,true)
   }).catch(()=>{buf=undefined})
 }
 function quiet(v:boolean){
   if(!ac)return
   master.gain.setTargetAtTime(v||muted?0:.75,ac.currentTime,.025)
 }
 function update(p:Pilot,oar:boolean,flow=0,hit=0,pole=0,rumble=0){
   if(!ac||!buf)return
   const now=ac.currentTime,b=oar?p.chop:0
   wind.gain.setTargetAtTime(.18+.68*b,now,.23)
   water.gain.setTargetAtTime(oar?.59:.16,now,.2)
   white.gain.setTargetAtTime(oar?.045+.43*b+.38*rumble:0,now,.14)
   pour.gain.setTargetAtTime(flow*.56,now,.12)
   if(oar&&p.splash>splash+.08)play(30.66,1.16,.68)
   splash=p.splash
   if(oar&&hit>knock+.28){play(38.43,.83,.54);play(40.24,.79,.29)}
   if(oar&&pole>bank+.25)play(35.63,1.1,.34)
   knock=hit;bank=pole
   if(Math.abs((oar?p.oar:flow)-before)>.037&&now-last>.84){
     last=now;play([35.62,37,38.45,40.15,41.17][seq++%5],.81,.24)
   }
   before=oar?p.oar:flow
 }
 return {update,wake,quiet,mute(){muted=!muted;quiet(false);return muted}}
}
