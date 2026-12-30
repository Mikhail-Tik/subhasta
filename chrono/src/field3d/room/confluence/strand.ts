import { Vector3, type PerspectiveCamera } from 'three';
import { footing } from './walk';

// One fact and its locator at each physical object, no completion state.
// The old man here is the watcher on the sand, distinct from the man
// who has already gone into the water. See briefs/kyiv-988/istochniki.md.
export const atWater=[
  {id:'boat', x:1.28,z:-1.82,y:.43, radius:3.35,label:'Лодка у отмели',
   line:'Вёсла и снасти со старых лодок ставили на новые однодеревки.',
   source:'Константин Багрянородный, гл. 9, с. 57, 59',guess:'Лодка у этого берега'},
  {id:'fire',x:-2.08,z:7.35,y:.55,radius:2.55,label:'Одежда у огня',
   line:'В одном погребении у шеи нашли две маленькие бронзовые пуговицы.',
   source:'Каргер, т. I, с. 141–142, погребение 8',guess:'Огонь и разложенные рубахи'},
  {id:'family',x:-.55,z:3.43,y:1.24,radius:2.22,label:'Семья у воды',
   line:'Летописец заметил, что взрослые держали на руках младенцев.',
   source:'Ипатьевская летопись, ПСРЛ, II, стб. 102',guess:'Семья, которая ждёт'},
  {id:'watcher',x:-1.96,z:1.92,y:1.44,radius:2.03,label:'Старик на песке',
   line:'Когда Перуна влекли к реке, люди плакали.',
   source:'Ипатьевская летопись, ПСРЛ, II, стб. 102',guess:'Старик, не решившийся войти'},
] as const;
type Stop=typeof atWater[number];
const circles=[
  [-.63,3.24,.47],[-.42,3.62,.44],[-1.96,1.92,.5],[-2.08,7.35,.89],
  [-2.78,6.96,.65],[-3.9,.76,1.51],[.09,5.14,.5],[.6,1.83,.61],
  [.31,8.68,.59],[.4,-3,.6],[-.36,6.12,.31],
] as const;
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));

/** A small patch of firm sand, in the scene's own coordinates. The
 * controls are relative to the eye even after a turn with the pointer. */
export class Strand {
  x:number;z:number;
  distance=0;
  walking=false;
  auto=false;
  time=0;
  private readonly point=new Vector3();
  private nearby?:Stop;
  private reading?:Stop;
  private since=0;
  constructor(readonly after:boolean){
    this.x=after?-.81:-.46;this.z=after?5.66:5.25;
  }
  move(dt:number,yaw:number,forward:number,side:number){
    this.time+=dt;
    if(!forward && !side){this.walking=false;return;}
    const norm=Math.max(1,Math.hypot(forward,side));
    const length=1.39*Math.min(dt,.25)/norm;
    const dx=length*(side*Math.cos(yaw)-forward*Math.sin(yaw));
    const dz=length*(-forward*Math.cos(yaw)-side*Math.sin(yaw));
    const steps=Math.max(1,Math.ceil(length/.068));
    const x0=this.x,z0=this.z;
    for(let i=0;i<steps;i++){
      let x=this.x+dx/steps,z=this.z+dz/steps;
      for(const [cx,cz,r] of circles){
        const d=Math.hypot(x-cx,z-cz);
        if(d<r && d>.001){
          x=cx+(x-cx)*r/d;z=cz+(z-cz)*r/d;
        }
      }
      this.x=clamp(x,-3.31,.12);
      this.z=clamp(z,-2.93,8.25);
    }
    const step=Math.hypot(this.x-x0,this.z-z0);
    this.walking=step>.00001;
    this.distance+=step;
    if(!this.walking && dt>0)this.auto=false;
  }
  get height(){return footing(this.x,this.z);}
  read(){
    if(this.nearby){this.reading=this.nearby;this.since=this.time;this.auto=false;}
  }
  // Project a single label. Once read, leave the view clean until the
  // visitor turns away or moves apart. Do not pull the camera to a mark.
  hint(camera:PerspectiveCamera){
    camera.updateMatrixWorld();
    let best:Stop|undefined,score=1,left=0,top=0;
    for(const obj of atWater){
      const d=Math.hypot(obj.x-this.x,obj.z-this.z);
      if(d>obj.radius)continue;
      const p=this.point.set(obj.x,obj.y,obj.z).project(camera);
      const cost=Math.hypot(p.x,.54*p.y)+.08*d;
      if(Math.abs(p.x)>.82||Math.abs(p.y)>.91||Math.abs(p.z)>1||cost>=score)continue;
      best=obj;score=cost;left=clamp(50+50*p.x,24,76);top=clamp(56-50*p.y,32,72);
    }
    this.nearby=best;
    if(best!==this.reading)this.reading=undefined;
    if(!best || this.reading && this.time-this.since>5.5)return;
    return {stop:best,left,top,open:!!this.reading};
  }
}
