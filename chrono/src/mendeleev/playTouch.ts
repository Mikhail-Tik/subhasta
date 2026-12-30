import * as T from 'three';
import { FIRST } from './elements';
import { ease, smooth } from './hours';
import { across, type Beat } from './playScore';
import type { Stage } from './playStage';

export interface Touch {
  /** A displacement in the direction of the action, undoable while dragging. */
  reach:number;
  /** Lateral miss, kept small enough that the tool cannot pass through a vessel. */
  cross:number;
  /** Where sodium is being placed, between the centres of the seven specimens. */
  row:number;
}
export const touch=():Touch=>({reach:0,cross:0,row:3});
const unit=(x:number)=>Math.max(0,Math.min(1,x));
const point=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

/** Each trial is a continuous reversible approach. On release in the target
 * only the last fraction is automatic, then the material has its own response. */
export function trials({world}:Stage){
  const {things}=world;
  const live=world.raw;
  const splints=live?.splints;
  const start=point(),end=point(),at=point(),hold=point();
  const tip=point(),direction=point();
  const O=(splints?.O.children[1] as T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>|undefined);
  if(O)O.material=O.material.clone();
  const lamp=(p:T.Vector3,u:number)=>{
    const guest=world.raw?.guest;if(!guest)return;
    guest.position.copy(p).y+=.093;
    guest.intensity=.82*u;guest.color.setRGB(1,.44,.13);
  };
  function target(g:string){
    const p=things[g].at;
    if(g==='Li'||g==='Na'){
      const side=g==='Li'?1:-1;
      start.set(p.x+.064*side,.067,p.z+.202);
      end.set(.02,.06,.10);
    }else if(g==='C'){
      end.set(p.x+.22,.056,p.z+.1);
      start.copy(end).add(direction.set(.245,.315,0));
    }else if(g==='N'||g==='O'){
      start.set(p.x+.197,.594,p.z);
      end.set(p.x,.394,p.z);
    }
  }
  function respond(s:Beat,t:Touch){
    const {index:i,phase:p,age:a,sign:g}=s;
    target(g);
    const raw=world.raw;
    const z=across(s);
    if(raw && z>.44){
      const w=raw.cloth.uniforms.wrote.value;
      for(let k=0;k<14;k++)w[k]=-1;
    }

    if(z>.001&&i===7) {
      const na=things.Na.body;
      const row=p==='pair'?0:t.row;
      const set=things.Na.at;
      na.position.x+=z*(.38-set.x);
      na.position.y+=z*(.22+.023*Math.sin(s.clock*3.55));
      const ratio=5.58/(6.396+.031*row);
      na.position.z+=z*(-3.3+(3.3-row*1.1)*ratio-set.z);
      na.rotation.y=-.16+z*1.73;
    }
    if(p==='predict'||p==='place'){
      const k=s.error>=0&&s.sinceError<.8?s.error:s.hover;
      if(k>=0){
        const sample=things[FIRST[k].sign].body;
        const impulse=Math.max(0,1-s.sinceError/.8);
        const deflect=.088*Math.sin(s.sinceError*21)*impulse;
        sample.position.z+=deflect;
        if(!raw)return;
        const {guest}=raw;
        guest.position.copy(sample.position).y+=.67;
        guest.color.setRGB(1,.74,.36);
        guest.intensity=1.25;
      }
    }

    if(!raw||!splints||!O)return;
    const {fires,own,ember}=raw;
    if(i===4||i===5){
      const other=i===4?'O':'N';
      splints[other].visible=fires[other].mesh.visible=false;
      if(p!=='try'&&p!=='show'){
        splints.N.visible=splints.O.visible=fires.N.mesh.visible=fires.O.mesh.visible=false;
        own.intensity=0;
      }
    }else{
      splints.N.visible=splints.O.visible=fires.N.mesh.visible=fires.O.mesh.visible=false;
      own.intensity=0;
    }
    if(i!==12){
      fires.S.mesh.visible=false;
    }
    if(i!==3){
      ember.visible=false;
    }
    if(p==='prelude'||p==='desk')return;
    splints.Al.rotation.y=0;
    const tryNow=p==='try';
    if(!tryNow&&p!=='show')return;
    const pick=tryNow?t.reach:t.reach+(1-t.reach)*ease(0,.55,a);
    const offset=tryNow?t.cross:0;
    if(g==='Li'||g==='Na'){
      const m=g==='Li'?raw.chip:raw.ball;
      const level=tryNow?pick:t.reach*(1-ease(.02,.56,a));
      if(tryNow||a<.56){
        const water=tryNow?end:m.position;
        at.lerpVectors(start,water,tryNow?unit(level)*.86:1);
        if(tryNow||level>0){
          if(!tryNow)at.lerp(start,1-ease(.02,.56,a)).lerp(end,unit(level)*.86);
          at.y+=(.06+.083*Math.sin(unit(level)*Math.PI))*(tryNow?1:1-ease(.02,.56,a));
          at.z+=offset*.19;
          if(pick<0)at.x+=(g==='Li'?1:-1)*pick*.40;
          m.visible=true;
          m.position.copy(at);
        }
      }
      return;
    }
    const u=pick;
    const k=unit(u);
    if(g==='C'){
      const life=1-ease(.61,1.22,a)*Number(!tryNow);
      const fire=fires.Al, stick=splints.Al;
      fire.mesh.visible=stick.visible=life>.01;
      if(life>.01){
        tip.lerpVectors(start,end,k);
        tip.x+=.15*offset+.40*(1-life);
        tip.y+=.52*(1-life)+.008*Math.sin(s.clock*2.7)-Math.min(0,u)*.25;
        fire.mesh.position.copy(tip).y-=.022;
        fire.u.power.value=life;
        stick.rotation.z=-1.22;
        stick.rotation.y=Math.PI;
        direction.set(0,.69*.80,0).applyEuler(stick.rotation);
        stick.position.copy(tip).sub(direction);
        lamp(tip,life);
      }
      return;
    }
    if(g!=='N'&&g!=='O')return;
    const stick=splints[g],fire=fires[g],withdraw=tryNow?0:ease(2.15,3.54,a);
    const down=k*(1-ease(0,.28,withdraw));
    tip.lerpVectors(start,end,smooth(0,.74,down));
    tip.y+=.011*Math.sin(s.clock*3.07)*(1-down)-.089*ease(.65,1,down)+.62*withdraw-.2*Math.min(0,u);
    tip.x+=.24*offset*(1-ease(.43,.8,down));
    const burn=g==='N'?(tryNow?1:1-smooth(.50,.72,a)):tryNow?0:smooth(.57,.74,a)*(1+.62*Math.exp(-Math.max(0,a-.78)*7));
    const intensity=burn*(1-smooth(.2,.85,withdraw));
    fire.mesh.visible=intensity>.008;
    fire.u.power.value=intensity;
    fire.mesh.position.copy(tip).y-=.022;
    fire.mesh.scale.setScalar(.78+.22*intensity);
    stick.visible=withdraw<.999;
    stick.rotation.set(0,0,Math.PI-(.36-.308*down));
    hold.set(0,.69*.80,0).applyEuler(stick.rotation);
    stick.position.copy(tip).sub(hold);
    O.material.emissive.setRGB(.38,.065,.009);
    own.position.copy(tip).y+=.12;
    own.intensity=.71*intensity;
  }
  return {start,end,at,respond};
}
