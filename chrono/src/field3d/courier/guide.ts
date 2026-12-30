import { type Journey } from './journey';
import { mountTime, tick } from './ride';
import { centre, ease, roadOffset, spur, town, yard } from './way';

const clamp=(x:number,limit:number)=>Math.max(-limit,Math.min(x,limit));
const windowAt=(x:number,a:number,b:number,blend:number)=>ease(a,a+blend,x)*(1-ease(b-blend,b,x));
const angle=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
const faces=[211,455,778.65];
const gaps=[63,281,367,550,924,1005];
const finish=town-.046;
// Start the reading time when the prompt can actually be used. Slowing
// the horse and getting down should not eat the time to choose an action.
const readTime=3.36;

// The guide only holds the reins. The horse goes through the same 120 Hz
// contact solver as a hand-steered ride. No setting a position from a path,
// teleporting past traffic or seeking the clock at a meeting.
export class Guide {
  private left=0;
  private time=0;
  private ticks=0;
  private waiting=0;
  private readyFor=0;
  private recover=0;
  private here=0;
  private atGate=0;
  private accepted=false;
  private reachRate=1;
  private movingOff=false;
  private stop=false;
  private desired=2;
  private ran=false;
  private trim=0;
  private turn=0;
  private held=new Set<string>();
  private custom=0;
  private attention=0;
  private hill=false;
  private off=false;
  private summit=0;
  private adjusting=0;
  private seenHint=false;
  private near=0;
  private live=false;
  private traveller=0;
  private tilt=0;
  private view=0;
  constructor(readonly journey:Journey) {}
  get elapsed(){return this.time}
  get arrivalSeconds(){return Math.round(this.atGate)}
  get started(){return this.live}
  get ending(){return this.here}
  get offering(){return !this.accepted&&this.here>=2.46}
  get ended(){return this.here>=18}
  get pace(){return this.stop?0:this.hurry?3:this.desired}
  get runHint(){
    const j=this.journey;
    return this.started&&j.inSaddle&&!this.ran&&!this.stop&&j.time<mountTime+12;
  }
  get showingHint(){return !this.seenHint&&this.time<4.15}
  get ahead(){return this.hill && this.journey.ride.x<146}
  get leavingHill(){return this.summit>=21}
  get atWater(){return !!this.waiting&&!this.movingOff}
  get stopped(){return this.stop}
  get change(){return this.adjusting>0}
  get progress(){return this.here ? 100 : Math.min(99,Math.max(0,Math.floor(100*this.journey.ride.x/town)))}
  private begin(){
    if(this.live)return;
    this.seenHint=this.live=true;
    this.journey.ride.columnTime=2+this.time+mountTime;
    this.journey.progress=Number.EPSILON;
  }
  release(){this.held.clear();this.turn=0}
  private pressed(a:string,b:string){return this.held.has(a)||this.held.has(b)}
  private get hurry(){return this.pressed('ShiftLeft','ShiftRight')||this.held.has('MouseRun')}
  paceBy(dir:number){
    if(!this.started){this.begin();return}
    if(this.here)return;
    if(this.journey.standing){
      if(this.atWater)this.act();
      else if(!this.journey.watch.holding){this.journey.changeSeat();this.off=false}
      return;
    }
    this.desired=Math.max(1,Math.min(3,this.desired+dir));
    if(this.desired===3)this.ran=true;
    this.adjusting=1.65;
    this.stop=false;
  }
  // E and the location picture do precisely the same thing. Each stage
  // also has a timeout, so no viewer has to work out a key to go on.
  act(){
    if(!this.started){this.begin();return}
    const j=this.journey,r=j.ride,w=r.water;
    if(this.here){
      if(this.offering)this.accepted=true;
      return;
    }
    // The last strides of a voluntary dismount can cross the edge of
    // the yard or hill. A nearby prop must not swallow the remount action.
    if(j.standing&&!this.atWater){
      this.off=this.stop=false;
      j.changeSeat();
      return;
    }
    if(r.encounters.asking){r.encounters.answer();return}
    if(!j.standing&&!j.inSaddle)return;
    if(this.atWater){
      if(r.speed>.01)return;
      if(j.inSaddle && !w.holding){j.changeSeat();this.off=true}
      else if(j.standing){
        if(w.served&&!w.holding){this.movingOff=true;this.off=false}
        j.act();
      }
      return;
    }
    if(j.watch.source && r.x<180) {
      // «Придержать» starts the same timed halt as the automatic
      // approach. No second, permanent brake behind the telescope.
      this.stop=false;
      if(this.leavingHill)return;
      if(j.watch.observing || j.watch.holding && j.watch.line(r)==='Вернуть'){
        j.watch.take(r);
        this.summit=21;
      }else{
        this.summit=tick;
        if(!r.speed&&!r.turn)j.act();
      }
      return;
    }
    if(this.stop && !this.off){this.stop=false;return}
    if(w.here||j.time<9.7)return;
    this.off=true;
    j.changeSeat();
  }
  down(code:string) {
    this.held.add(code);
    if(this.hurry||code==='Digit3')this.ran=true;
    if (code==='KeyE'||code==='KeyX'){this.act();return}
    if (code==='KeyZ')this.journey.ride.encounters.answer(true);
    if (code==='KeyV')this.journey.third=!this.journey.third;
    if (code==='KeyC'){this.look(0,0,true);this.custom=0}
    if (code==='Space'){
      if(this.here){this.act();return}
      if(this.waiting&&!this.movingOff||this.journey.watch.holding||this.journey.standing||!this.started)this.act();
      else this.stop=!this.stop;
    }
    if(code==='ArrowUp'||code==='KeyW')this.paceBy(1);
    if(code==='ArrowDown'||code==='KeyS')this.paceBy(-1);
    if(/^Digit[123]$/.test(code)){this.begin();this.stop=false;this.desired=+code.at(-1)!;this.adjusting=1.65}
  }
  up(code:string){this.held.delete(code)}
  look(dx:number,dy:number,reset=false) {
    const j=this.journey,b=j.ride.water;
    if(b.holding){b.spin+=dx*.009;b.nod=clamp(b.nod+dy*.004,.39);return}
    if(j.watch.holding){j.watch.pan(dx,dy);return}
    this.view=reset?0:clamp((this.custom?this.view:j.look)-dx*.0056,2.96);
    this.tilt=reset?0:Math.max(-.79,Math.min(.56,(this.custom?this.tilt:j.tilt)+dy*.0039));
    this.custom=4.2;
  }
  wheel(dx:number,dy:number,shift=false){
    const watch=this.journey.watch;
    if (watch.observing){watch.zoom(dy,shift);return}
    this.look(dx,dy);
  }
  private gaze(x:number,close:number) {
    const j=this.journey;
    if(this.pressed('KeyQ','KeyF')) this.look(this.held.has('KeyQ')?-3:3,0);
    let yaw=.19*windowAt(x,5,44,12)+.28*windowAt(x,101,164,24)
      +.23*windowAt(x,398,434,15)+.16*windowAt(x,470,511,18)
      -.52*windowAt(x,595,663,18)+.26*windowAt(x,814,855,17)
      +.16*windowAt(x,954,981,13)-.18*windowAt(x,1014,1037,9)+.26*ease(1033,1040,x);
    let pitch=.065*windowAt(x,3,43,13)-.09*windowAt(x,87,163,21)
      -.088*windowAt(x,325,365,18)-.06*windowAt(x,714,752,17)-.16*ease(1020,1040,x);
    let attention=0;
    if(close){
      const dx=close-x;
      const side=(close===63?3.05:close===211?3.84:close===455?3.64:close===778.65?4.19:3.58)-roadOffset(x,j.ride.z);
      const bearing=Math.atan2(side-.19*dx,dx-.235)+(close===63?.39:.17);
      const b=ease(19,6,dx)*(1-ease(.97,-1.97,dx));
      yaw-=clamp(bearing,close===63?1.17:1.135)*b;
      pitch+=clamp(Math.atan2(.838,Math.hypot(side-.19*dx,dx-.22))-.205,.218)*b;
      attention=close===550?.13*b:close===63?.31*b:.43*b;
    }
    if(x>459&&x<474){
      const b=windowAt(x,459,474,6);
      yaw-=b*Math.min(1.07,.187+Math.atan2(1.51-.19*(464.83-x),464.57-x));
      pitch+=b*(-.121+.337*ease(460,464.6,x));
    }
    if(this.here){
      const reach=windowAt(this.here,.22,7.95,2.05);
      yaw-=2.18*reach+.19*windowAt(this.here,.74,6.96,1.71);
      pitch+=.569*reach+.313*windowAt(this.here,.52,5.65,1.83);
    }
    if(this.custom>0){
      this.custom=Math.max(0,this.custom-tick);
      const f=ease(0,1.82,this.custom);
      yaw+=(this.view-yaw)*f;
      pitch+=(this.tilt-pitch)*f;
      attention*=1-f;
    }
    // Rate limits keep even a glance over the shoulder in the saddle.
    j.look+=clamp((yaw-j.look)*.066,tick*1.64);
    j.tilt+=clamp((pitch-j.tilt)*.078,tick*.94);
    this.attention+=(attention-this.attention)*.041;
    j.framing=this.attention;
    j.ride.listen+=(Math.min(1,this.attention*3)-j.ride.listen)*.024;
  }
  private water() {
    const j=this.journey,w=j.ride.water;
    this.stop=false;
    this.waiting+=tick;
    const ready=!w.holding&&!w.served&&j.ride.speed<.01&&
      (j.inSaddle&&!this.off||j.standing);
    this.readyFor=ready?this.readyFor+tick:0;
    if(this.readyFor>=readTime){
      this.readyFor=0;
      if(j.inSaddle){this.off=true;j.changeSeat()}
      else j.act();
    }
    if(j.standing){
      if (w.state==='full'&&w.age>3.85 || w.offered&&w.age>6+readTime)j.act();
      else if(w.served&&!w.holding&&j.ride.elapsed-w.returned>5.76+readTime){this.movingOff=true;this.off=false;j.changeSeat()}
    }
    return 0;
  }
  private reins(){
    const j=this.journey,r=j.ride,x=r.x;
    const drive=(pace:number,steer=0)=>{j.target=pace;j.advance(tick,steer)};
    const i=this.ticks++;
    // The rider may already be looking around on the way out of camp.
    if(i<1163 && j.inSaddle && (this.custom||j.look||j.tilt))this.gaze(x,0);
    if(i<260)return drive(0);
    if(i<390)return drive(0,1);
    // Start the run as soon as both feet reach the stirrups. The camp
    // corner is a distance away, not a fixed count of frames at a trot.
    // Let go or stop midway and the same corner is still ahead.
    if(i<946){
      this.ticks=i;
      const braking=r.speed*r.speed/15.6;
      if(-r.z+braking*Math.cos(r.yaw)<14.16)
        return drive(this.stop?0:this.hurry?3:2);
      this.ticks=947;
    }
    if(i<1063)return drive(0);
    if(i<1163)return drive(0,-1);
    const face=faces.find(m=>x>m-26&&x<m+11)??0;
    const extra=gaps.find(m=>x>m-23&&x<m+12)??0;
    this.gaze(x,face || (extra===550||extra===63?extra:0));
    if(x>=finish||this.here){
      if(!this.here)this.atGate=this.time;
      // Only the gesture slows down. The horse breathes, traffic passes
      // and both men look up. A tap releases the seal into the open hand.
      if(this.here>=2.99)this.accepted=true;
      const rate=this.accepted?1:1-.89*ease(1.92,2.68,this.here);
      this.reachRate+=clamp(rate-this.reachRate,tick*4.8);
      this.here+=tick*this.reachRate;
      r.delivery=this.here;
      return drive(0);
    }
    if(!this.movingOff && (this.waiting||x+r.speed**2/15.6>=637.66))return drive(this.water());
    if(this.summit && this.summit<21){
      this.summit+=tick;
      if(this.summit>18&&j.watch.holding){
        j.watch.take(r);
        this.summit=21;
      }
      if(!j.watch.taken&&this.summit>7)this.summit=21;
      return drive(0);
    }
    // A refused dismount (no patch of ground to stand on) must not
    // leave the reins locked while the rider is still in the saddle.
    if(this.off&&j.inSaddle&&j.noRoom)this.off=false;
    if(this.stop||this.off||!j.inSaddle||j.watch.holding)return drive(0);
    const manual=+this.pressed('KeyA','ArrowLeft')- +this.pressed('KeyD','ArrowRight');
    this.turn+=clamp(manual-this.turn,tick*3.7);

    if(x>=63&&x<88&&this.turn<-.65)this.hill=true;
    const onHill=this.hill&&x>62&&x<205;
    if(onHill && !this.summit && j.watch.source && x+r.speed**2/15.6>130.39) {
      this.summit=tick;return drive(0);
    }
    const yardRun=x>=587&&x<667;
    const window=windowAt(x,10,1000,16)*(1-windowAt(x,568,684,18))
      *(1-windowAt(x,417,509,24))*(1-windowAt(x,183,235,16));
    let wide=onHill?0:window*(1-windowAt(x,742,820,19));
    for(const site of gaps)wide*=1-windowAt(x,site-38,site+24,19);
    this.trim=clamp(this.trim-this.turn*3.46*tick,5.2);
    if(!manual||wide<.1)this.trim*=1-tick*1.72;
    if(this.trim<0)this.trim=Math.max(this.trim,-.52);
    // The horse collects a dozen metres before a close meeting. The
    // planks, yard and crowded street never take the galloping stride.
    const crowd=extra===63&&x>49&&x<65||!!face&&x>face-12&&x<face+5;
    const stream=x>443&&x<473;
    const village=x>596&&x<662;
    const narrow=onHill||x<8||crowd||stream||village||x>970||x>534&&x<554;
    let pace=narrow ? Math.min(2,this.pace) : this.pace;
    if((face&&x>face-2.28&&x<face+2.38)||x>1037)pace=1;
    r.care=face ? 1-.44*windowAt(x,face-3.18,face+.28,1.12) : 1;
    const open=windowAt(x,226,436,21)+windowAt(x,681,764,17)+windowAt(x,799,971,15);
    r.urgency=1.81+.18*open;
    const collected=crowd||village&&x>613||x>1029||onHill||x<8;
    r.trot=stream ? 1.18 : collected ? 1 : narrow ? 1.45 : 2.04+.16*open;
    const ahead=3.65;
    const next=x+ahead;
    const d=onHill ? spur(next) : yardRun ? yard(next) : 2.03;
    const target=d+wide*this.trim;
    const steer=clamp(15*angle(-Math.atan2(ahead,r.z-centre(next)-target)-r.yaw),1);
    // Look two strides ahead during an excursion. Yield the turn before
    // the shoulder hits the next trunk, gun or stack of baggage.
    if((manual||Math.abs(this.trim)>.1)&&!onHill&&!yardRun&&wide>0){
      if(++this.near%5===0){
        const aim=r.yaw+steer*.38;
        for(const l of [1.2,2.4,3.6,4.8,6,7.2,8.4]){
          if(!r.clear(x-l*Math.sin(aim), r.z-l*Math.cos(aim),aim)|| !r.clear(x+l,r.z-.19*l,r.yaw)){
            this.recover=.96;break;
          }
        }
      }
    }
    if(this.recover>0 || r.blocked){
      this.trim=0;this.recover-=tick;
      const yaw=-Math.atan2(ahead,r.z-centre(next)-d);
      const a=angle(yaw-r.yaw);
      return drive(Math.abs(a)>.27?0:1,clamp(12*a,1));
    }
    drive(pace,steer);
  }
  advance(seconds:number) {
    this.left+=seconds;
    while(this.left+1e-10>=tick&&!this.ended){
      this.left-=tick;
      this.time=++this.traveller*tick;
      this.adjusting=Math.max(0,this.adjusting-tick);
      if(!this.live && this.time>=4.4)this.begin();
      if(this.live)this.reins();
    }
  }
}
