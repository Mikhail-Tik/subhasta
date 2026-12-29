import { signOfCross, takeOff } from './gesture';
import type { Reaction } from './news';
import { grip } from './people';
import { reach } from './reach';
import * as T from 'three';
import type { Actor, Walker } from './people';
import type { welcome } from './welcome';
import { ease, mix, track } from './route';
import { Batch } from './work';

export type Cast = ReturnType<typeof welcome>;
const clamp = T.MathUtils.clamp;

export function follow(r: Walker, eye: T.Vector3, lean: number, busy: number, t:number, height=1.62) {
  const v=r.man.position;
  const gaze=(r.man.userData.gaze??=new T.Vector3()) as T.Vector3;
  gaze.copy(eye);
  const d=Math.atan2(eye.x-v.x,eye.z-v.z)-r.man.rotation.y;
  const angle=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-1.16,1.16)*(1-busy);
  const pitch=-Math.atan2(eye.y-v.y-height,Math.hypot(eye.x-v.x,eye.z-v.z));
  r.turn('neck',-.51*lean+.32*busy,.37*angle);
  r.turn('skull',-.49*lean+pitch*.86+.15*busy+.033*Math.sin(t*2.2),angle*.64,.043*Math.sin(t*.9));
}

export function stride(r:Walker,phase:number,strength:number,sit=0) {
  for(const s of [-1,1]){
    const key=s>0?'L':'R', step=s*Math.sin(phase)*strength;
    const bend=strength*Math.max(0,s*Math.cos(phase));
    r.turn('thigh'+key,mix(-.09-.49*step-.26*bend,-1.48,sit),s*.1,s*.089);
    r.turn('shin'+key,mix(.16+.56*bend,1.57,sit));
    r.turn('foot'+key,-.069+.19*step-.22*bend,s*.045);
  }
}

// One open side of the coat is pulled up onto the shoulder. The elbow
// catches in the sleeve first. At the bottom stair the hand pulls it home.
function flap(master:Actor) {
  const folds=new Batch();
  for(let i=0;i<12;i++){
    const x=-.244+i*.0162;
    folds.line([[x,1.391,.015],[x-.046,1.298,.121],[x+.036,1.113,.174],[x-.05,.916,.187]],.017,i%3?0x324433:0x253326,9);
  }
  const flap=folds.finish(new T.Group());
  master.body.attach('chest',flap);
  const home=flap.quaternion.clone();
  return (coat:number)=>{
    flap.visible=coat<.985;
    flap.quaternion.copy(home);
    flap.rotateZ(-.14-.39*(1-coat));
    flap.scale.x=1-coat;
  };
}

export function meeting(c:Cast) {
  const hat=takeOff(c.driver.body.man.parent!,c.driver.body);
  const lead=new T.Vector3(),target=lead.clone(),point=lead.clone(), loose=flap(c.master);
  // Lift the stirrup leather, shorten it, settle the iron and step aside.
  const tack=new Batch();
  tack.line([[0,0,0],[.068,-.084,.069],[.124,-.192,.013],[.026,-.331,-.081]],.012,0x4b2b1e);
  tack.line([[.016,-.33,-.081],[.012,-.418,-.161],[.02,-.48,-.139],[.024,-.481,-.039],[.027,-.408,-.006],[.016,-.33,-.081]],.009,0x9c8557);
  const leather=tack.finish(c.driver.body.man.parent!,undefined,false);
  const jacket=c.master.hem, skirt=jacket.geometry.attributes.position;
  const standing=skirt.array.slice();
  let lastSeat=0, driver=0, master=0;
  function animate(actor:Actor, keeper:boolean, t:number, clock:number, eye:T.Vector3, listening:number, news:Reaction) {
    const {body:r,at,rest}=actor, man=r.man;
    const coat=ease(16.1,19.51,t);
    const salute=ease(19.26,21.97,t)*(1-ease(22.05,24.06,t));
    const fresh=t>64, rise=Math.max(news.rise,ease(64,65.4,t));
    const sit=keeper?ease(55.32,58.86,t)*(1-rise):0;
    const hold=ease(27.91,30.66,t)*(1-ease(33.52,35.8,t));
    const bow=(ease(.24,1.29,news.grief)-ease(3.48,5.61,news.grief))*hold;
    const attend=ease(.06,.63,news.hush)-ease(1.94,3.63,news.hush);
    const writing=sit*(.33+.67*ease(57,59.82,t))*(1-ease(-.05,.56,news.battle))*
      (1-.86*(ease(.08,.63,news.answer)-ease(1.38,2.46,news.answer)));
    const call=(ease(-.43,.61,news.call)-ease(3.16,4.63,news.call))*(1-ease(64,66,t));
    const run=fresh&&!keeper?ease(78.8,80.29,t)*(1-ease(82.67,84.76,t))+.647*(ease(66,69,t)-ease(72.48,74,t)):keeper ? .55*(ease(24.67,26.51,t)-ease(29,30.6,t)+ease(34,35.1,t)-ease(37.41,38.1,t))+ease(15.7,16.7,t)*(1-ease(20.8,22,t))+ease(38.3,40.2,t)*(1-ease(54.1,55.6,t)):
      ease(15.97,17.21,t)*(1-ease(21.43,22.37,t))+.63*ease(22.56,23.15,t)*(1-ease(24.6,25.7,t))+ease(34.4,36.5,t)*(1-ease(47,49.8,t));
    const phase=(t-22)*(keeper?6.33:8.3)+.8;
    const sw=Math.sin(phase)*run;
    const breath=Math.sin(clock*2.41+(keeper?1.8:0));
    const h=keeper?.324*(1-ease(18.31,19.2,t)+ease(41.62,43.25,t)):0;
    const crouch=keeper?0:.31*(ease(27.1,28.21,t)-ease(28.21,29.6,t));
    if(keeper){
      const a=track(t,[[16,.104],[17.41,.101],[19,-.21],[21,-1.16],[22,at.x],[38.1,at.x],[42,.05],[45.6,.11],[48.7,.08],[50.6,-.03],[52,-.72],[54.9,-2.43],[63,-2.43]]);
      const b=track(t,[[16,-6.54],[17.4,-5.2],[19,-3.55],[21,-1.38],[22,at.z],[38.1,at.z],[42,-3.7],[45.6,-5.78],[49.7,-8.25],[51.55,-8.58],[54,-8.48],[55.6,-7.5],[64,-7.5]]);
      man.position.set(a+.156*sit,.009+h+(.5-.5*Math.cos(phase*2))*.042*run-.466*sit,b);
      man.rotation.y=track(t,[[16,0],[18,-.045],[21,actor.yaw],[36,actor.yaw],[38.3,.24],[40,2.85],[43,Math.PI],[49,Math.PI],[52,4.712],[54,5.21],[55.5,6.29],[56.8,7.85],[63,7.85]]);
      // Step closer while the rider dismounts, into the gap between
      // the driver and the jamb. The sign of the cross stays in view.
      const nearer=ease(24.7,30.6,t)-ease(34,38.1,t);
      man.position.x-=1.105*nearer;
      man.position.z-=.377*nearer;
      man.rotation.y+=.284*nearer-.43*call;
      loose(coat);
      if(actor.paper){
        const put=ease(54.45,56.81,t);
        actor.paper.visible=put<1;
        actor.paper.scale.setScalar(1-put);
      }
      // Keep the front tails on the knees when the keeper sits.
      if(lastSeat!==sit) {
        for(let i=0;i<skirt.count;i++){
          const x=standing[3*i],y=standing[3*i+1],z=standing[3*i+2],k=ease(.93,.53,y)*sit;
          skirt.setXYZ(i,x*(1+.11*k),y+k*ease(-.18,.071,z)*.464,z+k*(.143+.24*ease(-.2,.04,z)));
        }
        skirt.needsUpdate=true;
        lastSeat=sit;
      }
    } else {
      const x=track(t,[[16,-7.55],[17.1,-7.12],[20,-5.93],[22,at.x],[25.3,-3.78],[34.7,-3.63],[36,-4.21],[38,-6.54],[39,-8.29],[42,-11.7],[49,-14.16]]);
      const z=track(t,[[16,-3.32],[17.43,-2.98],[20,-1.63],[22,at.z],[25.3,.49],[34.7,.49],[36,-.51],[39,-1.18],[42,.596],[49,6.06]]);
      man.position.set(x,.023+run*.039*(1-Math.cos(phase*2))-crouch,z);
      man.rotation.y=track(t,[[15,2.88],[17,.6],[22,actor.yaw],[25.3,.58],[34,.58],[36,-1.15],[39,-1.57],[42,-.71],[49,-.29]]);
    }
    if(fresh&&!keeper){
      man.position.set(track(t,[[64,-2.29],[69,-1.89],[71,-1.24],[72.5,-.62],[74,-.558],[75.5,-.649],[78,-.695],[81,-1.14],[84,-2.61]]),.023+.032*run*(1-Math.cos(phase*2)),track(t,[[64,.037],[69,.91],[71,1.98],[72.5,1.74],[74,1.268],[75.5,1.165],[79,1.37],[84,2.64]]));
      man.rotation.y=track(t,[[64,1.35],[69,1.29],[71,1.85],[72,3.41],[73.9,4.01],[77,4.24],[80,5.67],[84,6.64]]);
    }
    const yaw=Math.atan2(eye.x-man.position.x,eye.z-man.position.z)-man.rotation.y;
    const turn=clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-1.37,1.37)*listening;
    man.rotation.y+=turn*.52;
    const lean=(keeper?.092:.157)+run*(keeper?.031:.156)+.015*breath+crouch*1.31+.078*sit+.256*writing+(keeper?.047*news.pause:.158*bow)+
      (fresh&&!keeper?.21*(1-ease(74.7,78,t)):0);
    r.turn('spine',lean*.6,sw*.112,.024*breath);
    r.turn('chest',lean*.4-.045*listening,sw*.118+.12*turn,.014*breath);
    stride(r,phase,run,sit);
    if(crouch){ for(const key of ['L','R']){r.turn('thigh'+key,-.1-crouch*2.6);r.turn('shin'+key,.17+crouch*4.8);}}
    const busy=keeper ? ease(37.3,40,t)*(1-ease(53.42,56,t)) : 1-ease(13.8,15.9,t)+ease(35,38,t)*.86;
    const glance=hold*(.045+.84*Math.pow(.5+.5*Math.cos(1.28*clock-1.86),3)+attend);
    lead.copy(eye);
    if(keeper){
      lead.lerp(target.set(-1.665,1.106,-7.329+.081*Math.sin(clock)),writing);
      lead.lerp(target.set(.13,1.949,-5.42),call);
    }else if(fresh){
      lead.lerp(target.set(-1.41,1.338,.51),1-ease(74,77,t));
    }else{
      lead.lerp(target.set(-3.018,1.481,1.146),Math.min(1,glance));
      lead.y-=bow*.591;
      lead.x+=.172*attend;
    }
    follow(r,lead,lean+.036*sit-.034*listening,fresh?0:busy*(1-listening),clock,keeper?1.705:1.62);
    if(fresh&&!keeper&&t>78){
      // The rider passes the driver's shoulder. Follow him sideways,
      // without pitching the chin through the brim.
      const nod=ease(78,79.53,t);
      r.turn('skull',-.21*nod-.087,.462*Math.sin(man.rotation.y-.38)*nod,-.046);
    }
    if(keeper){
      const on=1-coat;
      const beckon=.77*call+.6*(ease(33.5,34.6,t)-ease(36.3,37.66,t));
      r.turn('upperR',-.11-.54*sw-.63*on-.77*sit-beckon,-.32*on,-.16-.88*on-.45*beckon-.22*sit);
      r.turn('armR',-.37-1.47*on-.47*sit-.42*beckon,.47*on-.18*sit);
      r.turn('handR',.06+.07*breath,-.4*on+.08);
      grip(r,'R',.14+.08*call);
      r.turn('upperL',.17+.39*sw-.33*on-.99*sit,-.29,.33);
      r.turn('armL',-.91-.66*on-.12*sit,-.23);
      r.turn('handL',.24,-.3);
    }else{
      const take=ease(26.5,30.4,t), lower=ease(34.5,37.4,t);
      const drop=fresh?ease(77.2,80.21,t):0;
      const tug=.09*Math.sin(clock*2.3)*hold*(1-news.pause);
      r.turn('upperR',-.24-.63*sw-.74*take+tug+.91*drop,-.31*take,-.21-.39*drop);
      r.turn('armR',-.84-.35*take+.35*lower+.49*drop,.31*take);
      r.turn('handR',-.24,.22);
      r.turn('upperL',-.25+.26*sw+.21*take,-.034,.475);
      r.turn('armL',-1.34+.27*take-.37*crouch,-.19);
      r.turn('handL',-.16,-.3);
    }
    if(salute>0){
      for(const name of Object.keys(rest)) r.bones[name].quaternion.slerp(rest[name],salute);
      man.position.y=mix(man.position.y,at.y,salute);
    }
    man.updateWorldMatrix(true,false);
    if(keeper)signOfCross(r,news,t,lead);
    if(!keeper){
      leather.visible=fresh&&t>72.25&&t<80.79;
      grip(r,'R',.74+.355*ease(26.4,29.4,t));
      if(hold>0){
        const settle=1-news.pause;
        reach(r,'R',lead.set(-3.668+.031*Math.cos(clock*1.27)*settle,
          1.223+.064*Math.sin(clock*1.56)*settle-.169*attend,.991+.094*attend),hold);
      }
      if(fresh){
        const tighten=.06*Math.cos(4.55*clock),release=1-ease(77.09,79.76,t);
        const near=ease(72.1,73.85,t);
        reach(r,'R',lead.set(-1.048,1.372+tighten,.986),release*near);
        reach(r,'L',lead.set(-1.063,1.225-tighten,.579),release*near);
        leather.position.set(-1.059,1.429,.434);
        leather.rotation.set(-.276+tighten*release*2.9,-.212,.13*release);
        leather.scale.set(near,near*(1-.773*ease(76.4,78.53,t)),near);
        leather.position.x-=.42*ease(77.97,80.79,t);
      }
    }
    if(keeper&&sit>0){
      reach(r,'R',lead.set(-1.972,1.101+.017*Math.sin(clock*.92),-7.244),sit);
      reach(r,'L',lead.set(-1.964,1.124,-7.735),sit);
      r.turn('handR',.56*sit,.67*sit,.06*sit);
      r.turn('handL',.284*sit,-.72*sit,-.062*sit);
    }
    if(actor.harness){
      const take=hat(news,t);
      actor.harness.visible=!fresh;
      const hand=r.bones.handL.localToWorld(point.copy(actor.handle));
      // He takes the reins with the right hand. The left still carries
      // the collar by the loop, turned edgeways to clear the horse.
      const carry=ease(23.64,26,t);
      actor.harness.position.copy(hand);
      // Slip the loop up the arm before the same hand reaches the hat.
      actor.harness.position.lerp(man.localToWorld(lead.set(.389,1.034,.219)),ease(28.56,30.86,t)*(1-ease(33.12,34.93,t)));
      actor.harness.position.x+=.059*take;
      actor.harness.rotation.set(-.19+.24*sw,-.34+carry*(man.rotation.y+.18),.276+.13*sw-.48*carry);
    }
    for(const [i,side] of ['L','R'].entries())
      r.bones['foot'+side].getWorldPosition(c.feet[i+(keeper?2:0)]);
  }
  return (t:number, clock:number, eye:T.Vector3, who:string, focus:number,news:Reaction,outside:boolean)=>{
    if(who||focus<.001){
      driver=Number(who==='torzhok-driver');
      master=Number(who==='torzhok-master');
    }
    animate(c.master,true,t,clock,eye,master*focus,news);
    if(outside)animate(c.driver,false,t,clock,eye,driver*focus,news);
  };
}
