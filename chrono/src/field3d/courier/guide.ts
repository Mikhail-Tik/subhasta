import { type Journey } from './journey';
import { mountTime, tick } from './ride';
import { centre, ease, roadOffset, spur, town, yard } from './way';

const clamp=(x:number,limit:number)=>Math.max(-limit,Math.min(x,limit));
// How far he slides across the road in the next moment. Aiming with it in
// mind, he arrives in a lane and stays there instead of swinging past.
const drift=(yaw:number,speed:number)=>-.16*speed*(Math.cos(yaw)+.19*Math.sin(yaw));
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
  private live=false;
  private traveller=0;
  private tilt=0;
  private view=0;
  // A finger on the glass gives a share of a full turn, not a key.
  private finger=0;
  private hand=0;
  private bit=0;
  private onReins=false;
  private lane=0;
  private found?:number;
  private pull=false;
  private checked=0;
  private camp?:number;
  private wedged=0;
  touch=false;
  gazing=false;
  steered=false;
  private shown=0;
  overran=false;
  constructor(readonly journey:Journey) {}
  get elapsed(){return this.time}
  get arrivalSeconds(){return Math.round(this.atGate)}
  get started(){return this.live}
  get ending(){return this.here}
  get dialogue(){return this.journey.ride.encounters.dialogue}
  get speaking(){return !!this.dialogue.current}
  get speaker(){
    const j=this.journey;
    if(!this.off&&j.inSaddle&&!this.stop || this.atWater&&j.standing)
      return this.dialogue.nearby(j.ride,this.atWater);
  }
  talk(){
    const stop=this.dialogue.current??this.speaker;
    if(stop)this.dialogue.ask(stop);
  }
  get offering(){return !this.accepted&&this.here>=2.46}
  get ended(){return this.here>=18}
  get pace(){return this.stop?0:this.hurry?3:this.desired}
  get runHint(){
    const j=this.journey;
    return this.started&&j.inSaddle&&!this.ran&&!this.stop&&j.time<mountTime+12;
  }
  get turnHint(){
    const x=this.journey.ride.x;
    return this.touch&&this.journey.inSaddle&&!this.runHint&&!this.steered&&!this.stop&&!this.here&&!this.journey.third&&x>13&&this.shown<8;
  }
  get showingHint(){return !this.seenHint&&this.time<4.15}
  get ahead(){return this.hill && this.journey.ride.x<146}
  get hillTurn(){
    const r=this.journey.ride;
    return !this.hill&&!this.stop&&this.journey.inSaddle&&r.x>=57&&r.x<86;
  }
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
  release(){this.held.clear();this.turn=0;this.loose();this.gazing=false}
  rein(steer:number){
    this.touch=this.onReins=true;
    this.finger=clamp(steer,1);
    if(Math.abs(steer)>.3)this.steered=true;
  }
  go(){this.stop=false}
  loose(){this.finger=0;this.onReins=false}
  // A touch needs no aim. Whatever the picture offers at this moment is
  // what the hand does; on a halted horse the saddle itself lets him down.
  touched(low:boolean){
    this.touch=true;
    if(this.speaking){this.dialogue.leave();return}
    const j=this.journey,r=j.ride;
    if(j.watch.holding){j.watch.eye();return}
    if(this.stop&&j.inSaddle&&!this.atWater&&!this.summit){
      this.stop=false;
      if(low){this.off=true;j.changeSeat()}
      return;
    }
    if(!this.started||this.here||j.standing||this.atWater||r.encounters.asking||j.watch.source&&r.x<180&&!r.speed)this.act();
  }
  // One stroke of the finger is one gait. The reins stay where they were
  // left, so nobody has to press on the glass for three minutes.
  urge(dir:number){
    this.touch=true;
    if(this.speaking){this.dialogue.leave();return}
    const j=this.journey,r=j.ride;
    if(!this.started||this.here||!j.inSaddle){if(dir>0)this.act();return}
    if(dir>0){
      if(r.encounters.asking)r.encounters.answer(true);
      // Neither the well nor the hill holds a rider who wants to be off.
      if(this.atWater&&!this.off)this.movingOff=true;
      if(this.summit&&this.summit<21&&!j.watch.holding)this.summit=21;
    }
    if(dir<0&&(this.stop||this.desired===1)){this.stop=true;return}
    if(dir>0&&this.stop){this.stop=false;this.desired=2;return}
    this.paceBy(dir);
  }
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
    if(this.speaking){this.dialogue.leave();return}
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
    if(code==='KeyT'){this.talk();return}
    if(this.speaking&&['Space','KeyW','ArrowUp'].includes(code)){this.dialogue.leave();return}
    if(this.hurry||code==='Digit3')this.ran=true;
    if (code==='KeyE'||code==='KeyX'){this.act();return}
    const glass=this.journey.watch;
    if (glass.holding) {
      if (code==='Space') glass.eye();
      if (code==='KeyC') glass.centre();
      if (glass.observing) {
        if (code==='Equal'||code==='NumpadAdd') glass.zoom(-95,true);
        if (code==='Minus'||code==='NumpadSubtract') glass.zoom(95,true);
        if (code==='BracketLeft'||code==='BracketRight') glass.zoom(code==='BracketLeft'?-88:88);
      }
      return;
    }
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
    if(j.watch.holding){if(reset)j.watch.centre();else j.watch.pan(dx,dy);return}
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
    if(j.watch.observing){
      const hor=+this.held.has('ArrowRight')- +this.held.has('ArrowLeft');
      const ver=+this.held.has('ArrowDown')- +this.held.has('ArrowUp');
      j.watch.pan(hor*tick,ver*tick,1);
    }
    if(this.pressed('KeyQ','KeyF')) this.look(this.held.has('KeyQ')?-3:3,0);
    let yaw=.19*windowAt(x,5,44,12)+.28*windowAt(x,101,164,24)
      +.23*windowAt(x,398,434,15)+.16*windowAt(x,470,511,18)
      -(.52+.46*j.wide)*windowAt(x,595,663,18)+.26*windowAt(x,814,855,17)
      +.16*windowAt(x,954,981,13)-.18*windowAt(x,1014,1037,9)+.26*ease(1033,1040,x);
    let pitch=.065*windowAt(x,3,43,13)-.09*windowAt(x,87,163,21)
      -.088*windowAt(x,325,365,18)-.06*windowAt(x,714,752,17)-.16*ease(1020,1040,x);
    let attention=0;
    if(close){
      const dx=close-x;
      const side=(close===211?3.84:close===455?3.64:close===778.65?4.19:3.58)-roadOffset(x,j.ride.z);
      const bearing=Math.atan2(side-.19*dx,dx-.235)+.17;
      const b=ease(19,6,dx)*(1-ease(.97,-1.97,dx));
      yaw+=.17*.8*j.wide*b;
      yaw-=clamp(bearing,1.135)*b;
      pitch+=clamp(Math.atan2(.838,Math.hypot(side-.19*dx,dx-.22))-.205,.218)*b;
      attention=close===550?.13*b:.43*b;
    }
    if(x>459&&x<474){
      const b=windowAt(x,459,474,6);
      yaw-=b*Math.min(1.07,.187+Math.atan2(1.51-.19*(464.83-x),464.57-x));
      pitch+=b*(-.121+.337*ease(460,464.6,x));
    }
    if(this.here){
      const reach=windowAt(this.here,.22,7.95,2.05);
      yaw-=(2.18+.115*j.wide)*reach+.19*windowAt(this.here,.74,6.96,1.71);
      pitch+=.569*reach+.313*windowAt(this.here,.52,5.65,1.83);
    }
    const speaker=this.dialogue.current;
    if(speaker&&!this.dialogue.atWell) {
      const dx=speaker.x-x, dz=centre(speaker.x)+speaker.side-j.ride.z;
      const k=ease(16,4,dx);
      yaw+=k*(angle(Math.atan2(-dx,-dz)-j.ride.yaw)-yaw);
      pitch+=k*(Math.atan2(.92,Math.hypot(dx,dz))-.26-pitch);
      attention+=k*(.5-attention);
    }
    // While the thumb steers, the eyes belong to the road. The glance at
    // a passer-by comes back once the reins are left alone.
    const own=ease(0,1,this.hand)*.88;
    if(!this.here){yaw*=1-own;pitch*=1-.7*own;attention*=1-own}
    yaw+=this.touch?.15*this.turn*ease(0,1,this.hand):0;
    // The instrument was below the bottom of the riding view. Meet
    // the observer's eye and see the tube before taking it. Keep the
    // natural return to the road, and let a deliberate pan override it.
    if(this.ahead && (!this.leavingHill||j.watch.lift>0)) {
      const turn=ease(118,130,x);
      yaw+=(-.90+.15*j.wide-yaw)*turn;
      pitch+=(.085-pitch)*turn;
      attention+=(.24*(1-j.wide)-attention)*turn;
    }
    if(this.custom>0){
      if(!this.gazing)this.custom=Math.max(0,this.custom-tick);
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
  // Ride the next second and a half in the head, with the same reins, and
  // see whether a trunk, a cart or a person is met on the way.
  private meets(lane:number,room:number){
    const r=this.journey.ride,dt=.09,top=Math.max(r.speed,this.pace===3?10.6:6.5);
    let x=r.x,z=r.z,yaw=r.yaw,bit=this.bit,v=r.speed;
    for(let t=dt;t<1.65;t+=dt){
      const aim=-Math.atan2(3.65,z+drift(yaw,v)-centre(x+3.65)-2.03-lane);
      bit+=clamp(clamp(6.5*angle(aim-yaw),1)-bit,8*dt);
      yaw+=bit*1.52/(1+.14*v)*dt;
      if(x>8)v=Math.min(top,v+4.6*dt);
      const sx=Math.sin(yaw),cz=Math.cos(yaw);
      x-=sx*v*dt;z-=cz*v*dt;
      // By then a cart has rolled on. Look where it is now and will be.
      const side=t<.3?.03:room,ahead=x-.83*t;
      if(!r.clear(x+side*cz,z-side*sx,yaw)||!r.clear(x-side*cz,z+side*sx,yaw)||!r.clear(ahead,z+.19*.83*t,yaw))return true;
    }
    return false;
  }
  // The lane nearest to the wish that stays open. None at all: pull up.
  private open(wish:number,left:number):number|undefined{
    const now=roadOffset(this.journey.ride.x,this.journey.ride.z)-2.03;
    for(const room of [.24,.07])
      for(const lane of [wish,wish*.78,wish*.56,wish*.34,0,now,now*.7,now+.7,now-.7,now+1.5,now-1.5])
        if(lane>left-.36&&!this.meets(lane,room))return lane;
  }
  // If the horse is asked to go and stands all the same, he backs his
  // quarters towards the road a hand's breadth at a time until it is free.
  private free(pace:number){
    const r=this.journey.ride;
    this.wedged=pace&&r.blocked?this.wedged+tick:Math.max(0,this.wedged-tick*.5);
    if(this.wedged<.9)return;
    const side=2.03-roadOffset(r.x,r.z);
    r.z+=clamp(side,1)*tick*1.1;
    r.x-=tick*.35;
  }
  private reins(){
    const j=this.journey,r=j.ride,x=r.x;
    const drive=(pace:number,steer=0,going=pace)=>{
      // A hand takes up the rein, it does not snatch it.
      this.bit=pace||steer?this.bit+clamp(steer-this.bit,tick*8):0;
      j.target=pace;j.advance(tick,this.bit);this.free(going);
    };
    const manual=clamp(+this.pressed('KeyA','ArrowLeft')- +this.pressed('KeyD','ArrowRight')+this.finger,1);
    this.turn+=clamp(manual-this.turn,tick*3.7);
    this.hand=Math.max(0,Math.min(1,this.hand+(this.onReins?tick*2.6:-tick*.71)));
    if(r.breathingOut>0)this.overran=true;
    if(this.turnHint)this.shown+=tick;
    const i=this.ticks++;
    // The rider may already be looking around on the way out of camp.
    if(i<1163 && j.inSaddle && (this.custom||j.look||j.tilt))this.gaze(x,0);
    if(i<260)return drive(0);
    if(i<390)return drive(0,1);
    // Start the run as soon as both feet reach the stirrups. The camp
    // corner is a distance away, not a fixed count of frames at a trot.
    // Let go or stop midway and the same corner is still ahead. The horse
    // answers the reins from the first stride, between the two fires.
    if(i<1163){
      this.ticks=390;
      this.camp??=r.yaw;
      const gather=Math.max(0,r.speed**2-10.2)/15.6;
      if(-r.z+gather<13.0){
        const home=-Math.atan2(.3-r.x,r.z+17), late=ease(-6.5,-9.5,r.z);
        const wish=this.camp+(home-this.camp)*Math.max(late,ease(.4,1,Math.abs(r.x+.6)));
        let aim=wish+.4*this.turn*(1-late);
        const edge=this.turn<0?r.x>.5:r.x<-2.4;
        for(const l of [1.2,2.4,3.6,4.8])
          if(edge||!r.clear(r.x-l*Math.sin(aim),r.z-l*Math.cos(aim),aim)){aim=wish;break}
        return drive(this.stop?0:this.pace===3?3:2,clamp(4*(aim-r.yaw),.8));
      }
      // Round the corner at a collected trot, without halting to pivot.
      this.ticks=1163;
    }
    const face=faces.find(m=>x>m-26&&x<m+11)??0;
    const extra=gaps.find(m=>x>m-23&&x<m+12)??0;
    // Keep the first fork visible while the soldier gestures from afar.
    this.gaze(x,face || (extra===550?extra:0));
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
    // Approach on the same lane, then halt a few steps before the speaker.
    // Leave the column, reins, eyes and horse on their usual clock.
    if(this.speaking&&(this.atWater||this.dialogue.halt(r)))return drive(0);
    if(!this.movingOff && (this.waiting||x+r.speed**2/15.6>=637.66))return drive(this.water());
    if(this.summit && this.summit<21){
      // Keep the automatic return for a forgotten tube. An active
      // observer can take as long as needed to study either group.
      this.summit=j.watch.holding ? tick+j.watch.idle : this.summit+tick;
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
    if(this.stop||this.off||!j.inSaddle||j.watch.holding||j.watch.lift>0)return drive(0);
    if(x>=63&&x<88&&this.turn<-.65)this.hill=true;
    const onHill=this.hill&&x>62&&x<205;
    if(onHill && !this.summit && j.watch.source && x+r.speed**2/15.6>130.39) {
      this.summit=tick;return drive(0);
    }
    const yardRun=x>=587&&x<667;
    const window=ease(3,14,x)*(1-ease(954,972,x))*(1-windowAt(x,568,684,18))
      *(1-windowAt(x,417,509,24))*(1-windowAt(x,183,235,16));
    let wide=onHill?0:window*(1-windowAt(x,742,820,19));
    for(const site of gaps)wide*=1-windowAt(x,site-21,site+8,12);
    this.trim=clamp(this.trim-this.turn*3.46*tick,6.4);
    if(!manual||wide<.1)this.trim*=1-tick*1.72;
    // A gap in the file is an invitation, a cart or a tree is not. Choose
    // the widest lane that stays open and drift to it, reins still in hand.
    // The column holds the left half. At a walk it makes room, at a gallop
    // it has no time to, so the faster he goes the sooner that side ends.
    const left=-1.34+.94*ease(5,8.2,r.speed);
    this.trim=Math.max(this.trim,left);
    const wish=this.trim*wide, off=roadOffset(x,r.z)-2.03;
    if(onHill||yardRun||Math.abs(wish)<.05&&Math.abs(off)<.3&&Math.abs(this.lane)<.3){this.lane=wish;this.pull=false}
    else if(++this.checked%5===0){
      const found=this.open(wish,left);
      this.pull=found===undefined;
      this.found=found??off;
      // The wish itself does not run on while the way is barred.
      if(wide>.1&&Math.abs(this.found)<Math.abs(wish)-.05&&this.found*wish>=0)this.trim=this.found/wide;
    }
    if(!onHill&&!yardRun&&(Math.abs(wish)>=.05||Math.abs(off)>=.3||Math.abs(this.lane)>=.3))
      this.lane+=clamp((this.found??wish)-this.lane,tick*6);
    else this.found=undefined;
    // The horse collects a dozen metres before a close meeting. The
    // planks, yard and crowded street never take the galloping stride.
    const crowd=extra===63&&x>49&&x<65||!!face&&x>face-12&&x<face+5;
    const stream=x>443&&x<473;
    const village=x>596&&x<662;
    const narrow=onHill||x<8||crowd||stream||village||x>970||x>534&&x<554;
    let pace=narrow ? Math.min(2,this.pace) : this.pace;
    if((face&&x>face-2.28&&x<face+2.38)||x>1037)pace=1;
    if(this.pull)pace=r.speed>4?0:1;
    r.care=face ? 1-.44*windowAt(x,face-3.18,face+.28,1.12) : 1;
    const open=windowAt(x,226,436,21)+windowAt(x,681,764,17)+windowAt(x,799,971,15);
    r.urgency=1.81+.18*open;
    const collected=crowd||village&&x>613||x>1029||onHill||x<8;
    r.trot=stream ? 1.18 : collected ? 1 : narrow ? 1.45 : 2.04+.16*open;
    const ahead=3.65;
    const next=x+ahead;
    const d=onHill ? spur(next) : yardRun ? yard(next) : 2.03;
    const target=d+(onHill||yardRun?wide*this.trim:this.lane);
    const settle=onHill||yardRun ? 0 : drift(r.yaw,r.speed);
    const steer=clamp(6.5*angle(-Math.atan2(ahead,r.z+settle-centre(next)-target)-r.yaw),1);
    if(this.recover>0 || r.blocked){
      this.trim=0;this.recover-=tick;
      const yaw=-Math.atan2(ahead,r.z-centre(next)-d);
      const a=angle(yaw-r.yaw);
      return drive(Math.abs(a)>.27?0:1,clamp(12*a,1),1);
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
