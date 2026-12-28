import { people, toBridge, toWorld, ground, loosePaper } from './gathering';
import { bearing } from './bridge';
import { duration, ramp, reportAt, fire, flinch } from './moment';
import type { Nearby } from './witnesses';
import { arrivals } from './sound';
import type { Point } from './forms';

export const voices=[
  {id:3,title:'Женщина в шарфе',text:'У меня руки трясутся. Вы к гостинице? Можно я с вами, до угла?'},
  {id:4,title:'Молодой человек в синей куртке',text:'Я за президента голосовал. Думал, дадут ему довести реформы до конца.'},
  {id:6,title:'Мужчина в зелёном',text:'А Верховный Совет мы разве не выбирали? Я за них. Там ведь тоже люди.'},
  {id:5,title:'Человек с портфелем',text:'На работу опаздываю. А стою здесь уже сколько…'},
];
export const radio='Вчера сторонники Верховного Совета заняли здание мэрии. У телецентра в Останкине погибли люди. Сегодня утром танки открыли огонь по Дому Советов.';
// Keep a small uniform record for the collision loop. The wardrobe
// objects themselves have many layouts, and are only needed for drawing.
const crowd=people().map(p=>({id:p.id,x:p.x,z:p.z,body:p.body}));
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(v,b));
const turn=(angle:number,target:number,k:number)=>angle+k*Math.atan2(Math.sin(target-angle),Math.cos(target-angle));
export type Item=0|1|2|3|4;
export const quiet={forward:0,side:0,turn:0,tilt:0,low:false,lean:false};
export type Motion=typeof quiet;
export const storySecond=(t:number)=>t-reportAt+fire;
export const crossing=(seconds:number)=>Math.min(5.01,Math.max(-1.6,seconds)*.755);
export const byRail=(u:number,v:number)=>u>=-13.35 && v>.57;

export class Walk {
  u=-10.6; v=-.23; yaw=bearing-Math.PI/2; pitch=-.047;
  time=0; distance=0; low=0; lean=0; moving=false; auto=true;
  item:Item=0; twist=0; tilt=0; zoom=1;
  offered=false;
  speaker=0; words=''; title=''; since=0;
  asked=false; helped=false; turned=false; watched=false;
  companion:Nearby['escort'];
  private heard=new Map<number,number>();
  private near=0;
  private contact=0;
  private exiting=0;
  get point(){return toWorld(this.u,this.v);}
  get last(){return this.time>=duration-19;}
  get ending(){
    if(this.helped)return 'До угла мы шли вдвоём. За спиной ещё стреляли.';
    if(this.turned)return 'За углом дома уже не было видно. Выстрелы всё ещё слышались.';
    if(this.watched)return 'С парапета было видно, как над окнами ползёт чёрный след.';
    return 'Когда я уходил, люди всё ещё стояли на мосту.';
  }
  look(dx:number,dy:number){
    if(this.last)return;
    if(this.item){
      this.twist=clamp(this.twist+dx*2,-.66,.66);
      this.tilt=clamp(this.tilt+dy*2,-.42,.42);
    }else{
      this.auto=false;
      this.yaw+=dx;
      this.pitch=clamp(this.pitch+dy,-1.545,1.35);
    }
  }
  private beside(id:number,r:number){
    const p=crowd[id-1],cross=id===5?crossing(storySecond(this.time)):0;
    const {x,z}=this.point;
    return Math.hypot(p.x+cross-x,p.z-.1*cross-z)<r;
  }
  get nearby():Item{
    if(this.last||this.time<reportAt+5.03||this.item)return 0;
    const {x,z}=this.point;
    const dx=loosePaper.x-x,dz=loosePaper.z-z;
    if(this.pitch<-.56&&Math.hypot(dx,dz)<1.67&&(-Math.sin(this.yaw)*dx-Math.cos(this.yaw)*dz)>.18)return 3;
    if(this.beside(5,1.52))return 2;
    if(this.beside(4,1.71))return 1;
    return 0;
  }
  get canOffer(){
    return this.item===4&&this.asked&&!this.offered&&!this.companion&&this.beside(3,1.64);
  }
  offer(){
    if(!this.canOffer)return;
    this.offered=true;this.take(0);
    this.listen(3,voices[0].title,'Спасибо, не надо. Вы просто пройдите со мной немного.');
  }
  take(i:Item){
    if(this.last)return;
    this.item=i===this.item?0:i;this.twist=this.tilt=0;this.zoom=1;
    this.speaker=0;this.words='';
    if(this.item===1&&this.time>reportAt+5.03)this.listen(1,'Приёмник · пересказ сводок ПОСТФАКТУМ',radio);
  }
  private listen(id:number,title:string,words:string){
    this.speaker=id;this.title=title;this.words=words;this.since=this.time;
    this.heard.set(id,this.time);
  }
  private meet(dt:number){
    const t=this.time;
    if(t<reportAt+5.03 || this.last||this.speaker && t>this.since+(this.speaker===1?14:7.8)){
      this.speaker=0;this.words='';
    }
    if(this.item===1&&t>=reportAt+5.03&&!this.heard.has(1))this.listen(1,'Приёмник · пересказ сводок ПОСТФАКТУМ',radio);
    if(this.item||this.last||t<reportAt+5.03)return;
    const {x,z}=this.point;
    if(t>13.78 && t<14.5 && Math.hypot(x-1.44,z+3.92)<5 && !this.speaker && !this.heard.has(4)){
      this.listen(4,voices[1].title,'Слышишь? У меня в ушах ещё звенит.');
      this.heard.delete(4);
    }
    let closest=0,best=2.22*2.22;
    for(const {id} of voices){
      const p=crowd[id-1],dx=id===5?crossing(storySecond(t)):0;
      const a=p.x+dx-x,b=p.z-.1*dx-z,d=a*a+b*b;
      if(d<best&&!(id===3&&this.companion)){closest=id;best=d;}
    }
    if(closest!==this.near){this.contact=0;this.near=closest;}
    this.contact+=dt;
    if(closest && this.contact>.47 && (!this.speaker||this.speaker!==1&&this.speaker!==closest&&t-this.since>3.5)
      && t-(this.heard.get(closest)??-100)>34){
      const voice=voices.find(a=>a.id===closest)!;
      this.listen(voice.id,voice.title,voice.text);
    }
    if(closest===3&&this.contact>1.65)this.asked=true;
    // A request heard while standing beside her. Only turning back towards
    // the hotel *with* her starts the walk. She never teleports to the exit.
    if(closest===4&&this.contact>.65&&!this.speaker&&this.beside(4,1.83)
      &&!this.heard.has(1)&&t-(this.heard.get(4)??t)>12){
      this.listen(1,'Приёмник рядом · пересказ сводок ПОСТФАКТУМ',radio);
    }
    if(this.asked&&!this.companion&&this.u<.85 && this.moving && this.v>-3.45 && this.v<.15 && this.u>-.76){
      this.companion={x:crowd[2].x,z:crowd[2].z,yaw:crowd[2].body,walk:true};
    }
    if(this.speaker===1&&!this.beside(4,2.63)){this.speaker=0;this.words='';}
    if(this.speaker>=3 && !closest && t-this.since>3.1 && !this.companion){this.speaker=0;this.words='';}
  }
  private accompany(dt:number){
    const a=this.companion;
    if(!a||this.helped)return;
    const dest=toWorld(this.u+.24,this.v-.84);
    const dx=dest.x-a.x,dz=dest.z-a.z,d=Math.hypot(dx,dz);
    a.walk=d>.37;
    if(a.walk){
      const k=Math.min(1,dt*1.78/d);
      a.x+=dx*k;a.z+=dz*k;
      a.yaw=turn(a.yaw,Math.atan2(-dx,-dz),Math.min(1,dt*6));
    }
    else a.yaw=turn(a.yaw,Math.atan2(a.x-this.point.x,a.z-this.point.z),Math.min(1,dt*3));
    if(toBridge(a.x,a.z).u< -16.9){
      a.walk=false;this.helped=true;
      if(!this.last&&!this.item) this.listen(3,'Женщина в шарфе','Спасибо. Я дальше сама.');
    }
  }
  private step(du:number,dv:number){
    let u=clamp(this.u+du,-32,11.25);
    let v=clamp(this.v+dv,-9.45,u> -14.88?1.28:13.5);
    if(this.v>1.28 && u> -14.88){u=-14.88;v=this.v;}
    if(Math.hypot(u+15.5,v-5.2)<.57||Math.hypot(u+15.2,v-12)<.57)return;
    if(u> -25.72&&u< -17.67&&v>3.06){
      if(this.v<=3.06)v=3.06;
      else u=this.u<=-25.72?-25.72:-17.67;
    }
    const at=toWorld(u,v);
    for(let i=0;i<crowd.length;i++){
      const p=crowd[i];
      if(p.id===3&&this.companion)continue;
      const cross=p.id===5?crossing(storySecond(this.time)):0;
      const dx=at.x-p.x-cross,dz=at.z-p.z+.1*cross;
      if(dx*dx+dz*dz>=.566*.566)continue;
      const d=Math.hypot(dx,dz);
      const k=(.566-d)/Math.max(d,.0001);
      at.x+=dx*k;at.z+=dz*k;
    }
    const target=toBridge(at.x,at.z);
    this.u=target.u;this.v=clamp(target.v,-9.45,this.u> -14.88?1.28:13.5);
  }
  advance(until:number,keys:Motion){
    // Use small steps for collision checks even when a frame was late.
    while(this.time<until-1e-7){
      const dt=Math.min(.05,until-this.time);
      this.time+=dt;
      const t=this.time, u=this.u,v=this.v;
      const controlled=keys.forward||keys.side||keys.turn||keys.tilt||keys.low||keys.lean;
      if(controlled)this.auto=false;
      if(this.last){
        if(!this.exiting){
          this.exiting=t;
          this.item=0;
        }
        const goBack=this.u> -25.92;
        const camera=goBack?bearing+Math.PI/2:bearing+Math.PI;
        this.yaw=turn(this.yaw,camera,dt*2.17);
        this.pitch+=(-.024-this.pitch)*dt*2;
        const pace=1.59*dt*ramp(t,this.exiting,this.exiting+1.29);
        if(goBack){
          if(this.v>3.1&&this.u>=-17.67)this.v-=pace;
          else {
            const target=Math.abs(this.v+.23)>.15;
            this.v+=clamp(-.23-this.v,-pace,pace);
            this.u-=pace*(target?.24:1);
          }
        }else this.v=Math.min(12,this.v+pace);
      }else if(this.auto&&t<=8.32){
        const progress=Math.min(1,t/7.56);
        const rise=ramp(t,3.22,7.54);
        this.u=-10.6*(1-progress);this.v=-.23*(1-rise);
        this.yaw=(bearing-Math.PI/2)*(1-rise);
        this.pitch=-.047+.113*rise;
      }else{
        if(keys.turn||keys.tilt)this.look(keys.turn*dt*1.21,keys.tilt*dt*.93);
        if((keys.forward||keys.side)&&!this.item){
          const a=this.yaw-bearing,s=Math.sin(a),c=Math.cos(a);
          const speed=(keys.low?.86:1.53)*dt/Math.max(1,Math.hypot(keys.side,keys.forward));
          this.step((keys.side*c-keys.forward*s)*speed,(-keys.forward*c-keys.side*s)*speed);
        }
        if(this.v>5 && this.u< -25.72)this.turned=true;
      }
      const lean=keys.lean && byRail(this.u,this.v) && !this.last && !this.item;
      if(lean){
        this.watched=true;
        this.v+=Math.min(1,dt*6)*(1.23-this.v);
        this.yaw=turn(this.yaw,bearing+Math.PI,dt*4);
        this.pitch+=(-.53-this.pitch)*dt*4;
      }
      this.low+=(Number(keys.low&&!lean&&!this.last)-this.low)*Math.min(1,dt*8);
      this.lean+=(Number(lean)-this.lean)*Math.min(1,dt*7);
      const change=Math.hypot(this.u-u,this.v-v);
      this.distance+=change;this.moving=change>dt*.12;
      this.meet(dt);this.accompany(dt);
    }
  }
  lens(muzzle:Point){
    const {x,z}=this.point,step=this.distance*4.37, walking=this.moving?1:0;
    const floor=ground(x,z);
    const start=arrivals([x,1.65,z],muzzle).blast;
    const brace=flinch(this.time-reportAt,start);
    const sway=.031*Math.sin(step)*walking;
    const forward=.211*ramp(-this.pitch,.8,1.5);
    const at:Point=[x+Math.cos(this.yaw)*sway-Math.sin(this.yaw)*forward,
      1.65+floor-.565*this.low-.205*this.lean+brace.y+.018*Math.sin(2*step)*walking+.004*Math.sin(this.time*2.34),
      z-Math.sin(this.yaw)*sway-Math.cos(this.yaw)*forward];
    return {at,step,roll:.006*walking*Math.sin(step)+brace.roll,
      pitch:this.pitch+.0024*Math.cos(this.time*1.46)+brace.pitch,yaw:this.yaw+brace.yaw};
  }
}
