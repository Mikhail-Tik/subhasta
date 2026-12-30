import * as T from 'three';
import { nightHands } from './nightHands';
import { facing } from './hand';
import { ease, smooth } from './hours';
import type { Beat } from './playScore';
import type { Stage } from './playStage';

const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);

/** A catch has three different centres. The forearm starts the reach,
 * the hollow of the palm tracks the fall, then the fingers close. */
export function catcher(stage:Stage) {
  const {world}=stage, work=nightHands(stage);
  const arm = world.desk.hand.right, lump = world.things.Li.body;
  const palm=v(.14,.32,.4), centre=v(0,0,0), wrist=v(0,0,0), shoulder=v(2.9,1.45,4.5), out=v(.9,-.32,.3);
  const up=v(0,.98,.19), fingers=v(-.91,.1,-.49), turn=new T.Quaternion(), local=v(.259,-.79,-.03);
  const scale=.68;
  const home=world.things.Li.at;
  const reach=(u:number)=>{
    const k=smooth(0,1,u);
    palm.set(.29-.67*k,.35+.09*k+.032*Math.sin(Math.PI*k),.39-.18*k);
  };
  return {
    palm,centre,
    step(s:Beat, progress:number, grip?:T.Vector3, active=false){
      const waiting=s.phase==='catch', inHand=s.phase==='land';
      if('contact' in arm) arm.contact(null);
      if(work(s,progress,grip,active))return;
      if(s.phase==='prelude'){arm.whole.scale.setScalar(1);arm.whole.position.setScalar(0);return}
      arm.whole.visible=waiting||(inHand&&s.age<3.38);
      if(!arm.whole.visible){arm.whole.scale.setScalar(1);return}
      arm.whole.scale.setScalar(scale);
      const a=waiting?-.01:s.age, t=s.clock;
      const contact=.57, drop=2.44;
      const go=ease(0,.46,a), close=ease(contact-.08,contact+.24,a), letGo=ease(1.41,1.96,a);
      const lift=ease(.76,1.20,a), carry=ease(1.16,2.17,a), away=ease(1.84,3.42,a);
      const give=Math.max(0,(a-contact)*18), yieldBy=.07*give*Math.exp(1-give);
      const roll=lift*.12+letGo*.43;
      reach(progress+(1-progress)*go);
      palm.x+=-.03*lift-.045*carry+1.34*away;
      palm.y+=.013*Math.sin(t*1.88)-yieldBy+.05*lift-.187*carry-.47*away;
      palm.z+=.08*lift-.12*carry+.97*away;
      up.set(-.04-roll,.98,.19+.18*lift);
      fingers.set(-.91,.10-.44*letGo,-.49-.12*lift);
      facing(up,fingers,turn);
      wrist.copy(palm).multiplyScalar(1/scale).sub(centre.copy(local).applyQuaternion(turn));
      arm.set(wrist,turn,'rest','loose',close*(1-letGo),shoulder,out,t);
      lump.visible=true;
      if(a<contact) {
        const down=waiting?smooth(0,1.75,s.age):1;
        const f=Math.max(0,a/contact);
        lump.position.set(-.38,.845-.143*down+.021*Math.sin(t*2.53),.195);
        lump.position.lerp(palm,f*f);
        lump.rotation.set(.27*Math.sin(t*1.7)*(1-f),.2+(.74*Math.sin(.83*t)+.24*Math.sin(t*2.21))*(1-f),-.21*(1-f));
      } else if (a<drop) {
        const u=ease(1.49,2.42,a);
        const low=ease(1.59,1.98,a);
        const bounce=Math.max(0,(a-1.84)/.60);
        lump.position.set(palm.x-1.34*away,palm.y+.47*away,palm.z-.97*away);
        // The light metal leaves the rising palm briefly and settles again.
        const hop=Math.min(1,Math.max(0,(a-.91)/.50));
        lump.position.y+=.092*4*hop*(1-hop);
        lump.position.x+=(home.x-lump.position.x)*u;
        lump.position.z+=(home.z-lump.position.z)*u;
        lump.position.y+=.04*low+.08*u;
        lump.position.y+=( -.012-lump.position.y)*bounce*bounce;
        lump.rotation.set(.11*lift*(1-u),.2+.52*lift*(1-u),.25*u*(1-u)*3.2);
      }else{
        lump.rotation.set(0,.2,0);
      }
      if(inHand && a<drop && 'contact' in arm) arm.contact(lump.position);
      centre.copy(lump.position).y+=.098;
    }
  };
}
