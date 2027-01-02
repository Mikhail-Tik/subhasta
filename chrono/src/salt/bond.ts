import { Euler, Quaternion, Vector2, Vector3 } from 'three';
import { ramp, clamp } from './reaction';
import { axes, at, indexOf, ions, radius, signAt, sites, type Site, type Sign } from './lattice';

export type Phase='enter'|'give'|'join'|'add'|'grow'|'return'|'back';
export const central:Site=[1,0,0];
const start:Site=[0,0,0];
export const centre=indexOf(central);
export const near=axes.map(d=>indexOf(at(central,d)));
export const rest=new Quaternion().setFromEuler(new Euler(.39,-.55,-.045));
const viewSix=new Quaternion().setFromEuler(new Euler(.68,-.77,.04));
const plus=new Vector3(.5,0,0);
const midpoint=new Vector3(.5,.5,.5);
export const xy=(v:Vector3)=>new Vector2(v.x,v.y);
const blend=(a:number,b:number,k:number)=>a+(b-a)*k;
// Radial force, positive outwards. Separation is measured in lattice spacings.
// Units, damping and the short-distance contact limit belong to the model.
export function radial(a:Sign,b:Sign,r:number) {
  return a*b/Math.max(.16,r*r);
}
type Move='electron'|'resist'|'rotate'|'ion';
type Electron={id:number,p:Vector2,owner:Sign,shell:number};
type Flight={from:Vector2,to:Vector2,elapsed:number,duration:number,kind:'bounce'|'reset'|'snap'|'accept',site:number};

export class Bond {
  phase:Phase='enter';
  time=0; clock=0; portrait=false; aspect=1;
  readonly filled=[indexOf(start),centre];
  readonly rotation=new Quaternion();
  private prior=new Quaternion();
  private gap=3.28;
  private speed=0;
  private pull=0;
  private impulse=0;
  private hold?:Move;
  private grab=-1;
  private from=new Vector2();
  private drag=new Vector2();
  private flight?:Flight;
  private note='';
  private noteTime=0;
  private pauseGrowth=0;
  private turned=false;
  private send:(cue:'click'|'glass')=>void;
  constructor(send:(cue:'click'|'glass')=>void=()=>{}){ this.send=send; }
  get count(){return this.filled.length-2;}
  get charge():Sign {return this.count%2===0?1:-1;}
  get inside(){return this.phase!=='back';}
  get ready(){return this.phase==='give'||this.phase==='add';}
  get intro(){return this.phase==='enter'?ramp(0,1.6,this.time):1;}
  get reveal(){return this.phase==='enter'?ramp(.52,1.58,this.time):this.phase==='return'?1-ramp(.07,1.77,this.time):this.phase==='back'?0:1;}
  get atoms(){return this.phase==='give'||this.phase==='enter'||this.phase==='join';}
  get transfer(){return this.phase==='join'?ramp(.08,.87,this.time):this.atoms?0:1;}
  get join(){return this.phase==='join'?ramp(.66,1.82,this.time):this.atoms?0:1;}
  get grow(){return this.phase==='grow'?this.time:this.phase==='return'||this.phase==='back'?8:0;}
  get spread(){return ramp(0,.85,this.grow)*(1-ramp(2.1,3.58,this.grow));}
  get half(){
    const first=Math.max(2.38,this.portrait?3.99:3.26/this.aspect);
    const placing=Math.max(2.63,3.51/this.aspect);
    const cube=Math.max(3.9,3.55/this.aspect);
    return blend(blend(first,placing,this.join),cube,ramp(.14,5,this.grow));
  }
  resize(w:number,h:number){
    this.aspect=w/h;this.portrait=w<h;
  }
  toWorld(x:number,y:number,w:number,h:number){
    return new Vector2((x-w/2)*2*this.half/h,(h/2-y)*2*this.half/h);
  }
  get source(){
    return this.portrait?new Vector2(0,-2.99):new Vector2(-2.54,.02);
  }
  get donor(){
    const angle=this.portrait?-(1-this.join)*Math.PI/2:0;
    return new Vector2(-Math.cos(angle),-Math.sin(angle)).multiplyScalar(this.gap/2);
  }
  get acceptor(){return this.donor.negate();}
  shell(s:Sign,i:number){
    return [.578,.852,1.174][i]!*blend(1,s===1?.78:(i===0?1.21:1.09),this.transfer);
  }
  get vacancy(){
    const v=this.donor.normalize();
    return this.acceptor.addScaledVector(v,this.shell(-1,2));
  }
  electrons(){
    const dots:Electron[]=[];
    for(const s of [1,-1] as const) {
      const shells=s===1?ions.metal.shells:ions.halogen.shells;
      const c=s===1?this.donor:this.acceptor;
      const axis=Math.atan2(-c.y,-c.x);
      shells.forEach((n,i)=>{
        for(let j=0;j<n;j++){
          const theta=i===2 ? axis+(s===1?0:(j+1)*Math.PI/4) : axis+i*1.3+j*2*Math.PI/n+this.clock*(i===0?.21:-.11);
          const p=c.clone().addScaledVector(new Vector2(Math.cos(theta),Math.sin(theta)),this.shell(s,i));
          dots.push({id:dots.length,p,owner:s,shell:i});
        }
      });
    }
    return dots;
  }
  get active(){return ions.metal.shells.reduce((a,b)=>a+b,0)-1;}
  point(dot:Electron){
    if(this.grab===dot.id)return this.drag;
    if(dot.id===this.active&&this.phase==='join')return this.vacancy;
    return dot.p;
  }
  get moving(){return this.hold==='ion'||this.flight?this.drag:this.source;}
  get anchor(){
    return plus.clone().lerp(new Vector3(...central),ramp(0,1,this.grow)).lerp(midpoint,ramp(2.2,4.35,this.grow));
  }
  local(site:number){
    return new Vector3(...sites[site]!).sub(this.anchor).multiplyScalar(1+.43*this.spread);
  }
  projected(site:number){return xy(this.local(site).applyQuaternion(this.rotation));}
  get options(){
    const available=new Set<number>();
    for(const i of this.filled){
      const p=sites[i]!;
      if(signAt(p)===this.charge)continue;
      for(const d of axes){
        const k=indexOf(at(p,d));
        if(k>=0&&!this.filled.includes(k))available.add(k);
      }
    }
    return [...available];
  }
  private visibleSite(opts:number[]){
    const preferred=[indexOf([1,1,0]),indexOf([0,1,0]),indexOf([1,-1,0])][this.count];
    const quality=(i:number)=>Math.min(...this.filled.map(k=>this.projected(k).distanceTo(this.projected(i))))+(i===preferred?.3:0);
    return opts.sort((a,b)=>quality(b)-quality(a))[0]!;
  }
  get goal(){return this.visibleSite(this.options);}
  get target(){return this.projected(this.goal);}
  get hint(){
    if(this.noteTime>0)return this.note;
    if(this.phase==='give')return 'Отдай электрон хлору';
    if(this.phase==='join')return 'Na⁺ и Cl⁻ притягиваются';
    if(this.phase==='add')return this.charge===1?'Поднеси Na⁺ к Cl⁻':'Поднеси Cl⁻ к Na⁺';
    if(this.phase==='grow')return this.time<2.72?'Вокруг Cl⁻ шесть Na⁺':'Ионы чередуются по трём осям';
    return '';
  }
  private say(text:string){this.note=text;this.noteTime=1.2;}
  private phaseTo(p:Phase){
    this.phase=p;this.time=0;this.noteTime=0;
    this.prior.copy(this.rotation);
  }
  down(p:Vector2,hit:number){
    if(this.flight||this.hold)return;
    this.from.copy(p);
    if(this.phase==='give'){
      const dots=this.electrons().sort((a,b)=>a.p.distanceTo(p)-b.p.distanceTo(p));
      const e=dots[0]!;
      if(e.p.distanceTo(p)>Math.max(hit,.21)&&p.distanceTo(this.acceptor)>.48)return;
      this.grab=e.id;this.hold=e.id===this.active?'electron':'resist';this.drag.copy(e.p);
      if(this.hold==='resist')this.say(e.owner<0?'Хлор принимает электрон':'Внутренний электрон держится крепче');
    }else if(this.phase==='add'&&p.distanceTo(this.source)<Math.max(hit,radius(this.charge)+.16)){
      this.hold='ion';this.drag.copy(this.source);this.noteTime=0;
    }else if(this.phase==='add'||this.phase==='grow'){
      this.hold='rotate';this.prior.copy(this.rotation);
    }
  }
  move(p:Vector2){
    const delta=p.clone().sub(this.from);
    switch(this.hold){
      case 'electron': this.drag.copy(p);break;
      case 'resist': this.drag.copy(this.electrons()[this.grab]!.p).add(delta.multiplyScalar(.18).clampLength(0,.094));break;
      case 'ion': {
        // Superpose fields in the plane of the hand. A grip limits the pull.
        const force=new Vector2();
        for(const i of this.filled){
          const v=p.clone().sub(this.projected(i));
          const r=v.length();
          force.addScaledVector(v.normalize(),radial(this.charge,signAt(sites[i]!),r));
        }
        this.drag.copy(p).add(force.multiplyScalar(.055).clampLength(0,.19));break;
      }
      case 'rotate':
        this.rotation.setFromEuler(new Euler(-delta.y*.65,delta.x*.65,0)).multiply(this.prior);
        if(this.phase==='grow'){this.pauseGrowth=1.05;this.turned=true;}
    }
  }
  up(p:Vector2,cancel=false){
    const kind=this.hold;
    this.hold=undefined;
    if(kind==="rotate"){this.prior.copy(this.rotation);return;}
    if(!kind)return;
    const fly=(to:Vector2,duration:number,style:Flight['kind'],site=-1)=>{
      this.flight={from:this.drag.clone(),to,elapsed:0,duration,kind:style,site};
      this.impulse=this.pull=0;
    };
    if(kind==='electron'||kind==='resist'){
      if(!cancel&&kind==='electron'&&p.distanceTo(this.acceptor)<1.29){
        fly(this.vacancy,.25,'accept');
      }else{
        if(kind==='electron')this.say('Доведи электрон до хлора');
        fly(this.electrons()[this.grab]!.p,.43,'reset');
      }
      return;
    }
    const dist=(i:number)=>this.projected(i).distanceTo(p);
    const i=[...this.filled].sort((a,b)=>dist(a)-dist(b))[0]!;
    if(!cancel&&dist(i)<.73&&signAt(sites[i]!)===this.charge){
      const v=p.clone().sub(this.projected(i));
      if(v.length()<.12)v.copy(this.source).sub(p);
      this.say('Одинаковые заряды отталкиваются');
      fly(this.projected(i).add(v.normalize().multiplyScalar(1.53)),.38,'bounce',i);
      return;
    }
    // A drop right on an opposite ion is ambiguous in depth. Choose a
    // vacant neighbour visible beside it, not a site hidden directly behind.
    const opts=this.options;
    const beside=opts.filter(k=>this.local(i).distanceToSquared(this.local(k))===1);
    const k=dist(i)<.55&&beside.length
      ? this.visibleSite(beside)
      : opts.sort((a,b)=>dist(a)-dist(b))[0]!;
    if(!cancel&&(dist(k)<.68||(dist(i)<.84&&signAt(sites[i]!)!==this.charge))){
      fly(this.projected(k),.35,'snap',k);
    }else fly(this.source,.42,'reset');
  }
  // Space follows the same path as the hand, including capture and release.
  key(){
    if(this.hold||this.flight||!this.ready)return;
    const point=this.phase==='give'?this.electrons()[this.active]!.p:this.source;
    const target=this.phase==='give'?this.vacancy:this.target;
    this.down(point,.15);this.up(target);
  }
  size(i:number){
    const t=this.grow;
    if(!t)return this.filled.includes(i)?1:0;
    if(i===centre)return 1;
    if(near.includes(i))return this.filled.includes(i)?1:ramp(.03,.92,t);
    const [x,y,z]=sites[i]!;
    const delay=2.31+(z===0?0:z===1?.60:z===-1?1.16:1.74)+.09*(x+y+2);
    const init=this.filled.includes(i)?1-ramp(.18,.83,t):0;
    return init+(1-init)*ramp(delay,delay+.68,t);
  }
  private step(dt:number){
    this.clock+=dt;this.noteTime-=dt;
    if(this.pauseGrowth>0)this.pauseGrowth-=dt;
    else if(this.phase!=='grow'||!this.hold)this.time+=dt;
    if(this.flight){
      const f=this.flight;
      f.elapsed+=dt;
      let u=ramp(0,f.duration,f.elapsed);
      if(f.kind==='snap'||f.kind==='bounce'){
        const toward=f.kind==='snap';
        const r=toward?1+this.drag.distanceTo(f.to):Math.max(.43,this.drag.distanceTo(this.projected(f.site)));
        const force=radial(this.charge,toward?(-this.charge as Sign):this.charge,r);
        this.impulse+=(Math.abs(force)*42-this.impulse*4.5)*dt;
        this.pull+=dt*this.impulse;
        u=clamp(this.pull);
      }
      this.drag.lerpVectors(f.from,f.to,u);
      if(u>=1){
        this.flight=undefined;this.grab=-1;
        if(f.kind==='accept'){this.phaseTo('join');this.send('click');}
        if(f.kind==='bounce')this.flight={from:f.to,to:this.source,elapsed:0,duration:.47,kind:'reset',site:-1};
        if(f.kind==='snap'){
          this.filled.push(f.site);this.send('glass');
          if(this.count===3)this.phaseTo('grow');
        }
      }
    }
    if(this.phase==='enter'&&this.time>=1.6)this.phaseTo('give');
    if(this.phase==='join'&&this.time>.74) {
      this.speed+=dt*(31*radial(1,-1,this.gap)-1.06*this.speed);
      this.gap=Math.max(1,this.gap+dt*this.speed);
      if(this.gap===1&&this.time>=1.95)this.phaseTo('add');
    }
    if(this.phase==='grow'&&!this.hold&&this.pauseGrowth<=0){
      if(this.time<1.2&&!this.turned)this.rotation.slerpQuaternions(this.prior,viewSix,ramp(0,1.2,this.time));
      else if(this.time>2.1)this.rotation.slerp(rest,1-Math.exp(-dt*2.1));
      if(this.time>6.12)this.phaseTo('return');
    }
    if(this.phase==='return'&&this.time>=1.82)this.phaseTo('back');
  }
  tick(dt:number){
    while(dt>1e-8){const d=Math.min(dt,1/120);this.step(d);dt-=d;}
  }
}
