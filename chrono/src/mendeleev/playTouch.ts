import * as T from 'three';
import { FIRST } from './elements';
import { ease, smooth } from './hours';
import { bench, testing } from './puzzle';
import { trialEnds } from './sketchTargets';
import { across, impact, journey, showing, taking, type Beat } from './playScore';
import type { Stage } from './playStage';
import { upright } from './playView';

export interface Touch {
  /** A displacement in the direction of the action, undoable while dragging. */
  reach:number;
  /** Lateral miss, kept small enough that the tool cannot pass through a vessel. */
  cross:number;
  /** Horizontal position of the held sample, in first-row intervals. */
  row:number;
}
export const touch=():Touch=>({reach:0,cross:0,row:3});
const unit=(x:number)=>Math.max(0,Math.min(1,x));
const point=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

/** Each trial is a continuous reversible approach. On release in the target
 * only the last fraction is automatic, then the material has its own response. */
export function trials({world,camera}:Stage){
  const {things}=world;
  const live=world.raw;
  const home=FIRST.map(e=>things[e.sign].at.clone());
  // The question is asked on clear cloth. Until a placement, the location
  // of the reaction must not preselect a gap. This also moves gas and light.
  function prepare(s:Beat){
    for(let i=8;i<FIRST.length;i++){
      const at=things[FIRST[i].sign].at;
      if(i===s.index&&testing(s)){
        const [x,z]=bench(i);
        at.set(x,0,z);
      }else at.copy(home[i]);
    }
    if(!world.raw)return;
    const {raw, ribbon, fires}=world.raw;
    const at=things.Mg.at;
    raw.earths[1].position.set(at.x-.34,.012,at.z+.12);
    ribbon.position.copy(raw.earths[1].position);
    fires.Mg.mesh.position.copy(ribbon.position);
    const sulfur=things.S.at;
    raw.amber.position.set(sulfur.x-.30,.012,sulfur.z+.10);
    fires.S.mesh.position.set(sulfur.x-.30,.03,sulfur.z+.10);
  }
  const splints=live?.splints;
  const start=point(),end=point(),hold=point();
  const tip=point(),direction=point(),grip=point();
  let active=false;
  const knob=live?new T.Mesh(new T.CylinderGeometry(.059,.059,.058,20).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0xbe803b,metalness:.62,roughness:.30})):null;
  if(knob&&live){
    const edge=new T.Mesh(new T.BoxGeometry(.098,.012,.015),new T.MeshStandardMaterial({color:0xf8ca78}));
    edge.position.z=.034;knob.add(edge);live.scene.add(knob);
  }
  const O=(splints?.O.children[1] as T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>|undefined);
  if(O)O.material=O.material.clone();
  const lamp=(p:T.Vector3,u:number)=>{
    const guest=world.raw?.guest;if(!guest)return;
    guest.position.copy(p).y+=.093;
    guest.intensity=.82*u;guest.color.setRGB(1,.44,.13);
  };
  // Bring the next specimen into the same view before the current one
  // leaves it. The vertical drop ends at the existing impact/sound cue.
  function arriving(s:Beat){
    const {phase:p,age:a,index:i}=s;
    const next=s.order[s.order.indexOf(i)+1];
    const height=(n:number)=>n===7?.87:.68;
    if(p==='come'&&s.sample<0&&i!==4&&i!==5&&i!==13){
      const body=things[s.sign].body;
      body.visible=true;
      const y=height(i)*(1-(a/impact(i))**2);
      body.position.y=y+(i===11?.05:-.012);
    }
    if(next===undefined)return;
    const preview=p==='show'&&i<=5&&a>showing[i]-.68;
    if(!preview&&p!=='leave')return;
    const {body,at}=things[FIRST[next].sign];
    const f=preview?0:ease(0,journey(i),a);
    body.visible=true;
    body.position.copy(at);
    if(next>7){
      const [x,z]=bench(next);
      body.position.set(x,0,z);
      if(next===11&&world.raw){
        const jar=world.raw.raw.still;
        jar.position.copy(body.position);
        jar.visible=true;
      }
    }
    if(next===4||next===5||next===13){
      body.position.y=-.012;
      return;
    }
    if(next===7)body.position.z-=5.05*(1-f);
    body.position.y=(next===11?.05:-.012)+height(next)+
      (preview?1.19*(1-ease(showing[i]-.68,showing[i],a)):0)+
      .094*Math.sin(f*Math.PI);
  }
  function respond(s:Beat,t:Touch){
    const {index:i,phase:p,age:a,sign:g}=s;
    active=false;
    if(knob){
      knob.visible=p!=='prelude'&&p!=='desk'&&i===11&&(p==='come'||p==='try'||p==='show')||p==='leave'&&s.order[s.order.indexOf(i)+1]===11;
      knob.position.set(4.58,.49,-9.42);
      knob.rotation.z=1.2;
    }
    trialEnds(g,things[g].at,start,end);
    const raw=world.raw;
    const z=across(s);
    // Bring all fourteen equal volumes nearer in the same proportion.
    // Bottle contents follow the wall and the card slots stay in world space.
    // On a phone held upright they are small, so there they grow further.
    const tall=upright(camera.aspect);
    const size=1+(.125+.85*tall)*z;
    for(const e of FIRST)things[e.sign].body.scale.setScalar(size);
    if(raw){
      raw.cloth.uniforms.lettering.value=1-ease(.12,.86,z);
      if(testing(s)){
        raw.cloth.uniforms.wrote.value[i]=-1;
        raw.cloth.uniforms.wrote.value[14+i-7]=-1;
      }
      const {still,fill,rag,splinters}=raw.raw;
      splinters.position.setScalar(0);
      splinters.scale.setScalar(1);
      still.scale.set(1.12*size,1.02*size,1.12*size);
      fill.scale.x=fill.scale.z=.8*size;
      rag.scale.setScalar(size);
      still.position.copy(things.P.at);
      fill.position.copy(things.Cl.at).y=.034;
      rag.position.copy(things.Cl.at).y=.205;
      // Here the jar already contains chlorine. Only the cloth comes in
      // with the hand. Its colour starts changing after contact.
      if(i===13&&testing(s)){
        fill.visible=true;
        fill.scale.y=.24;
        rag.visible=p!=='come';
      }else if(i!==13&&p==='leave'&&s.order[s.order.indexOf(i)+1]===13){
        const [x,z]=bench(13);
        fill.position.set(x,.034,z);
        fill.visible=true;fill.scale.y=.24;
      }
      const glass=raw.things.F.with?.children[0];
      if(glass){
        glass.position.set(.332,.14,.13);
        glass.rotation.set(1.02,0,-.30,'YXZ');
      }
    }
    if(raw)raw.raw.fill.scale.y*=size;
    arriving(s);
    if(i>7&&(p==='show'||p==='predict'||p==='pair')){
      const moved=p==='pair'?1-ease(0,.44,a):z;
      const row=p==='pair'?t.row+((i-7)-t.row)*ease(0,.30,a):t.row;
      const body=things[g].body,set=things[g].at;
      const reach=p==='show'?0:t.reach;
      // Keep the empty middle seat visible above the fingertips at rest.
      const x=1.96-1.14*reach;
      const zoom=(6.0-.607*x-.24)/(6.396+.031*row)+.11*reach;
      body.position.x+=moved*(x-set.x);
      body.position.y+=moved*(.29+.015*Math.sin(s.clock*3.13))+.191*Math.sin(Math.PI*moved);
      body.position.z+=moved*(-3.3+(3.3-row*1.1)*zoom-set.z);
      if(raw){
        const {still,fill,rag,earths,amber,crumb}=raw.raw;
        if(i===11){
          still.position.copy(body.position).y-=.05;
        }else if(i===13){
          fill.position.copy(body.position).y+=.046;
          rag.position.copy(body.position).y+=.217;
        }else if(i===8){
          // The grains stay by the ribbon when the whole sample is taken.
          earths[1].position.copy(body.position);
          earths[1].position.x+=-.34+.24*moved;
          earths[1].position.z+=.12;
          earths[1].position.y+=.024+.035*moved;
          earths[1].scale.multiplyScalar(1-.6*moved);
        }else if(i===12){
          const gather=1-.55*moved;
          for(const piece of [amber,crumb,raw.raw.splinters]){
            const shift=piece===raw.raw.splinters;
            if(shift)piece.scale.setScalar(1);
            const at=shift?set:piece.position;
            piece.position.set(body.position.x+(at.x-set.x)*gather-(shift?set.x*gather:0),
              body.position.y+.012+(shift?0:at.y),body.position.z+(at.z-set.z)*gather-(shift?set.z*gather:0));
            piece.scale.multiplyScalar(gather);
          }
        }
      }
      if(raw&&i===13&&moved>.01){
        raw.raw.green.mesh.visible=false;
        raw.raw.thread.mesh.visible=false;
      }
      if(moved>0||taking(s)||p==='pair'&&a<.62){
        grip.copy(body.position).y+=g==='Cl'||g==='P'?.25:.08;
        active=true;
      }
    }
    if(i===7&&(z>0||taking(s)||p==='pair'&&a<1.26)) {
      const na=things.Na.body;
      const row=p==='pair'?t.row*(1-ease(0,.89,a)):t.row;
      const set=things.Na.at;
      const reach=p==='show'?0:t.reach;
      na.position.x+=z*(.38-set.x-.34*reach);
      na.position.y+=z*(.22+.023*Math.sin(s.clock*3.55))+.152*Math.sin(Math.PI*z);
      const ratio=5.58/(6.396+.031*row);
      na.position.z+=z*(-3.3+(3.3-row*1.1)*ratio-set.z);
      na.rotation.y=-.16+z*1.73;
      grip.copy(na.position).y+=.09;active=true;
    }
    if(raw&&p==='pair'&&s.line>0){
      const light=raw.guest;
      // One warm pool moves with the actual chalk, never a second line.
      light.position.set(-.28+.56*Math.min(1,s.line),.31,-1.1*(i-7)+(i===8?.45:.37));
      light.color.setRGB(1,.65,.18);
      light.intensity=.60*Math.max(0,Math.sin(s.line*2.55))*(1-ease(i===7?3.2:1.1,i===7?4.1:2,a));
    }
    if(p==='predict'||p==='place'){
      const k=s.error>=0&&s.sinceError<.8?s.error:s.hover;
      if(k>=0){
        const sample=things[FIRST[k].sign].body;
        const impulse=Math.max(0,1-s.sinceError/.8);
        const deflect=.088*Math.sin(s.sinceError*21)*impulse;
        sample.position.z+=deflect;
        // The outline is enough for selection. Only a real flame casts light.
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
    // Keep a tap and a full drag in sync with the first spark of each
    // material. Magnesium ignites sooner than sulphur.
    const contact=g==='Mg'?.22:g==='S'?.33:g==='Cl'?.31:g==='C'?.32:.55;
    const pick=tryNow?t.reach:t.reach+(1-t.reach)*ease(0,contact,a);
    const offset=t.cross*(tryNow?1:1-ease(0,contact,a));
    const enter=tryNow?1-Math.max(ease(0,.56,a),smooth(0,.37,t.reach)):0;
    if(g==='Li'||g==='Na'){
      if((tryNow||a<.72)&&z<.01){
        active=true;
        grip.copy(raw.chip.position);
        if(!tryNow){
          const retreat=ease(.27,.72,a);
          grip.y+=.45*retreat;
          grip.x+=(i===7?1:-1)*.21*retreat;
        }
      }
      return;
    }
    const u=pick;
    const k=unit(u);
    if(g==='F'){
      const glass=raw.things.F.with?.children[0];
      if(glass){
        // The pads straddle the *rotated rim*. Keep the plate on the felt
        // until the wrist arrives, then bring it back to the same support.
        const reach=tryNow?1-Math.max(ease(0,.38,a),smooth(0,.16,k)):0;
        const lift=tryNow?Math.max(ease(.32,.75,a),smooth(.14,.46,k)):1-ease(.85,1.59,a);
        tip.lerpVectors(start,end,k).sub(things.F.at);
        tip.x+=.11*offset;
        glass.position.lerp(tip,lift);
        glass.rotation.x-=.14*lift;
        grip.set(.127,.031,0).applyQuaternion(glass.quaternion).add(glass.position).add(things.F.at);
        grip.x+=1.36*reach;
        grip.y+=.61*reach;
        active=tryNow||a<2.04;
      }
      return;
    }
    if(g==='P'&&knob){

      knob.rotation.z=1.2-2.24*k*(tryNow?1:1-z);
      if(tryNow||a<1.04){
        grip.copy(knob.position).z+=.051;
        grip.y+=.05*Math.sin(knob.rotation.z);
        grip.x+=.05*Math.cos(knob.rotation.z)+enter;
        // Pass in front of the globe before lowering to the wheel.
        grip.z+=.52*smooth(0,.31,enter);
        grip.y+=.42*enter;
        active=true;
      }
      return;
    }
    if(g==='Cl'){
      if(tryNow||a<1.17){
        const rag=raw.rag;
        rag.position.lerpVectors(start,end,k);
        rag.position.x+=.16*offset*(1-k);
        rag.position.y+=.94*enter-.121*(tryNow?0:ease(.49,1,a));
        grip.copy(rag.position).y+=.136;
        grip.z+=.031;
        active=tryNow||a<1.04;
      }
      return;
    }
    if(g==='Si'||g==='Al'){
      if(taking(s))return;
      const life=tryNow?Math.max(ease(.28,.72,a),smooth(0,.5,k)):1-ease(.75,1.34,a);
      if(tryNow||a<1.85){
        const body=things[g].body;
        tip.lerpVectors(start,end,k);
        tip.x+=offset*.17;
        tip.y+=.023*Math.sin(s.clock*2)-.067+(tryNow?0:.046*Math.sin(8*a)*(1-ease(.5,1.1,a)));
        body.position.lerp(tip,life);
        body.rotation.z=-.17*life*k;
        grip.copy(body.position);
        const reach=tryNow?1-Math.max(ease(0,.36,a),smooth(0,.21,k)):0;
        grip.x+=1.76*reach;grip.y+=.55*reach;
        active=true;
        if(g==='Si'){
          const coal=things.C.body;
          const here=things.Si.at;
          const slide=tryNow?1-enter:1-ease(.8,1.51,a);
          coal.position.lerp(direction.set(here.x-.97,.008,here.z+.07),slide);
          coal.position.z+=.49*Math.sin(slide*Math.PI);
        }
      }
      return;
    }
    if(g==='C'||g==='Mg'||g==='S'){
      const life=tryNow?1-enter:1-ease(.61,1.35,a);
      const fire=fires.Al, stick=splints.Al;
      fire.mesh.visible=stick.visible=life>.01;
      if(life>.01){
        tip.lerpVectors(start,end,k);
        tip.x+=.15*offset+(g==='C'?1:-1)*1.33*(1-life);
        tip.y+=.52*(1-life)+.008*Math.sin(s.clock*2.7)-Math.min(0,u)*.25;
        fire.mesh.position.copy(tip).y-=.022;
        fire.u.power.value=life;
        stick.rotation.z=g==='S'?-1.77-.54*k:g==='Mg'?-1.92:-1.95;
        stick.rotation.y=g==='C'?Math.PI:0;
        direction.set(0,.69*.80,0).applyEuler(stick.rotation);
        stick.position.copy(tip).sub(direction);
        grip.copy(stick.position).addScaledVector(direction,.26);
        active=true;
        if(g!=='S'||tryNow||a<.53)lamp(tip,life*(g==='S'&&!tryNow?1-ease(.17,.53,a):1));
      }
      return;
    }
    if(g!=='N'&&g!=='O')return;
    const stick=splints[g],fire=fires[g],withdraw=tryNow?0:ease(2.15,3.54,a);
    const down=k*(1-ease(0,.28,withdraw));
    tip.lerpVectors(start,end,smooth(0,.74,down));
    tip.y+=.011*Math.sin(s.clock*3.07)*(1-down)-.089*ease(.65,1,down)+.95*(withdraw+enter)-.2*Math.min(0,u);
    tip.x+=.24*offset*(1-ease(.43,.8,down));
    const burn=g==='N'?(tryNow?1:1-smooth(.50,.72,a)):tryNow?0:smooth(.57,.74,a)*(1+.62*Math.exp(-Math.max(0,a-.78)*7));
    const intensity=burn*(1-enter)*(1-smooth(.2,.85,withdraw));
    fire.mesh.visible=intensity>.008;
    fire.u.power.value=intensity;
    fire.mesh.position.copy(tip).y-=.022;
    fire.mesh.scale.setScalar(.78+.22*intensity);
    stick.visible=withdraw<.999;
    stick.rotation.set(0,0,Math.PI-(.36-.308*down));
    hold.set(0,.69*.80,0).applyEuler(stick.rotation);
    stick.position.copy(tip).sub(hold);
    grip.copy(stick.position).addScaledVector(hold,.36);active=stick.visible;
    O.material.emissive.setRGB(.38,.065,.009);
    own.position.copy(tip).y+=.12;
    own.intensity=.71*intensity;
  }
  return {start,end,home,prepare,respond,grip,get active(){return active}};
}
