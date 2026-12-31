import * as T from 'three';
import { FIRST, LATER, type Element } from './elements';
import { holds,facing } from './hand';
import { LOOKS, ease, smooth, type Look } from './hours';
import { approx, decimal } from './estimate';
import { empty, type Layout } from './placement';
import type { TableMove } from './cards';
import type { Stage } from './playStage';
import { upright } from './playView';

// All distances on the paper plane are in tenths of a metre. The transparent DOM
// controls keep keyboard, touch, accessibility and WebGL loss on the same sheet.
const height=4.8, z0=-2.32, distance=6.25;
const signAt=[...FIRST.slice(1,5),...FIRST.slice(8,12),LATER[0],null,null,LATER[1]];
const v=(...args:[number,number,number])=>new T.Vector3(...args);

function paper(n:number){
  const page=document.createElement('canvas');
  page.width=504;page.height=352;
  const c=page.getContext('2d')!;
  const stain=c.createLinearGradient(0,352,480,5);
  stain.addColorStop(0,'#dabf8b');stain.addColorStop(.18,'#f4deb1');
  stain.addColorStop(.72,'#fff1d3');stain.addColorStop(1,'#ecd2a1');
  c.fillStyle=stain;c.fillRect(0,0,504,352);
  let seed=n+125;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<9300;i++){
    c.fillStyle=i%2?'#61442116':'#fffaf336';
    c.fillRect(random()*504,random()*352,random()*7,.4+random()*1.5);
  }
  c.save();c.strokeStyle='#b0855357';c.lineWidth=2;
  c.strokeRect(12,12,480,328);c.restore();
  const empty=c.getImageData(0,0,504,352);
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const front=new T.MeshStandardMaterial({map,roughness:.96,emissiveMap:map,emissive:new T.Color(.26,.29,.33)});
  let previous='',width=0;
  let old:HTMLCanvasElement|undefined,fade=1,replace=false;
  function write(key:string,text:string[],e?:Element|null,dt=1,writing=false){
    if(key!==previous){
      replace=previous.includes('|')||text.length>1;
      if(writing&&key!=='ink'&&previous.startsWith('ink')&&previous!=='ink'){
        // Rapid pencil strokes replace the last digit cleanly.
        fade=1;
      }else if(previous){
        if(!old){old=document.createElement('canvas');old.width=page.width;old.height=page.height}
        old.getContext('2d')!.drawImage(page,0,0);fade=0;
      }
      previous=key;
    }else if(fade===1)return width;
    fade=Math.min(1,fade+dt/(writing?.115:.38));
    c.putImageData(empty,0,0);
    if(replace)c.globalAlpha=smooth(.5,1,fade);
    const pen=(word:string,x:number,y:number,size:number,ink='#35251b')=>{
      c.save();c.translate(x,y);c.transform(1,-.04,-.09,1,0,0);
      c.font=`600 ${size}px 'Cormorant Garamond', Georgia, serif`;
      width=Math.min(446,c.measureText(word).width);
      c.textAlign='center';c.fillStyle=ink;c.fillText(word,0,0,446);c.restore();
    };
    if(e){
      pen(e.sign,252,177,166);
      pen(decimal(e.weight),252,298,113,'#584531');
      c.lineCap='round';c.lineWidth=16;
      for(let i=0;i<e.atomicity;i++){
        const x=370+i*27,y=130+(i-(e.atomicity-1)/2)*30;
        c.strokeStyle=e.hydride?'#115875':'#a95612';c.beginPath();
        if(e.hydride){c.moveTo(x,78);c.lineTo(x-5,160)}
        else{c.moveTo(52,y);c.lineTo(135,y-4)}
        c.stroke();
      }
    }else if(text.length===1)pen(text[0],253,215,124,'#434853');
    else text.forEach((t,i)=>pen(t,252,89+i*105,i===1?98:69,i===0?'#785129':'#35251b'));
    if(writing){
      c.save();c.beginPath();c.strokeStyle='#4b3d316d';c.lineWidth=3;
      c.moveTo(45,262);c.lineTo(457,250);c.stroke();c.restore();
    }
    if(old&&fade<1){
      c.globalAlpha=1-smooth(0,replace?.5:1,fade);c.drawImage(old,0,0);c.globalAlpha=1;
    }
    map.needsUpdate=true;
    return width;
  }
  return {front,write};
}

/** The destination can move with a live pointer or a resized table. Capture
 * the visible pose on take-off so that even an interrupted arc is continuous. */
function carry(m:T.Object3D){
  const from=m.position.clone(),rotation=m.quaternion.clone(),size=m.scale.clone();
  let elapsed=0,duration=0,high=0;
  return {
    begin(seconds:number,arc:number,delay=0){
      elapsed=-delay;duration=seconds;high=arc;
      from.copy(m.position);rotation.copy(m.quaternion);size.copy(m.scale);
    },
    step(dt:number){
      if(elapsed>=duration)return;
      elapsed+=dt;
      const t=ease(0,duration,elapsed);
      m.position.lerp(from,1-t);m.scale.lerp(size,1-t);
      m.position.y+=high*Math.sin(Math.PI*t);
      m.quaternion.slerp(rotation,1-t);
    },
    get airborne(){return elapsed<duration},
  };
}

export const dawn=4.8;
/** Until here the dream is still seen, and nothing lies on the desk yet. */
export const waking=1.05;
export function writingDesk(stage:Stage){
  const room=stage.world.raw;
  const group=new T.Group();
  room?.scene.add(group);
  const body=new T.BoxGeometry(1,.014,1,12,1,6),pos=body.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+.028*pos.getX(i)**2+.006*Math.sin(pos.getZ(i)*5));
  body.computeVertexNormals();
  body.clearGroups();
  const pages=room?signAt.map((e,i)=>{
    const {front,write}=paper(i);
    const m=new T.Mesh(body,front);
    m.receiveShadow=m.castShadow=true;group.add(m);
    write(e?.sign??'bare',e?[]:[''],e);
    return {m,write,move:carry(m)};
  }):[];
  const pencil=new T.Group(),path=carry(pencil);
  const wood=new T.Mesh(new T.CylinderGeometry(.04,.04,1.15,8).translate(0,.685,0),new T.MeshStandardMaterial({color:0xbe722d}));
  const point=new T.Mesh(new T.ConeGeometry(.04,.112,8).rotateX(Math.PI).translate(0,.068,0),new T.MeshStandardMaterial({color:0xebc799}));
  const lead=new T.Mesh(new T.ConeGeometry(.013,.047,8).rotateX(Math.PI).translate(0,.0235,0),new T.MeshStandardMaterial({color:0x26232a}));
  pencil.add(wood,point,lead);group.add(pencil);wood.castShadow=point.castShadow=true;
  const lamp=room?.scene.children.find((o):o is T.SpotLight=>o instanceof T.SpotLight);
  const right=v(0,0,0),turn=new T.Quaternion(),elbow=v(.75,-.35,.23);
  const up=v(0,1,0),back=v(.9,0,.4),edge=v(0,0,0),shoulder=v(0,0,0);
  const leftAt=v(0,0,0),mirror=new T.Quaternion(),leftShoulder=v(0,0,0);
  const axis=v(0,1,0),dir=v(0,0,0),tip=v(0,0,0);
  // Shaft between the pads of index and thumb, emerging over the first
  // knuckle. The writer rolls his wrist with the slant of the pencil.
  const shaft=v(.54,.80,-.26).normalize(),roll=new T.Quaternion(),twist=new T.Quaternion();
  const lastAt=v(0,0,0),lastTurn=new T.Quaternion();
  const usual:Look={...LOOKS.at(-1)!,y:5.26,pitch:-.706,fov:48,focus:8.3};
  let start=usual,dreaming=false;
  type Page=typeof pages[number];
  type Use='rest'|'write'|'wait';
  let snapshot:TableMove|undefined,prior:Layout|undefined,clock=0,age=0,settle=0;
  let held:Page|undefined,laid:Page|undefined,grip:T.Object3D|undefined;
  let pen:Use='rest',motion=0,curl=0,pinch=0,oldCurl=0,oldPinch=0,stroke=1,nod=0;
  const rest=()=>{
    group.visible=false;
    if(!room)return;
    room.desk.hand.right.whole.scale.setScalar(1);
    room.desk.hand.left.whole.scale.set(-1,1,1);
  };
  rest();
  function paint(dt:number){
    if(!snapshot)return;
    const {area,state,point:mouse,acting,tick}=snapshot;
    const w=stage.canvas.clientWidth,h=stage.canvas.clientHeight;
    const unit=Math.max(1,Math.min(h,w*.81)),r=height/unit;
    age=Math.min(dawn,age+dt);clock+=dt;settle=Math.max(0,settle-dt);
    if(age>=dawn)delete area.dataset.waking;else area.dataset.waking=age>=3.47?'paper':'head';
    tick(dt,ease(dawn-.54,dawn,age));
    const table:Look={x:0,y:distance,z:z0,yaw:0,pitch:-Math.PI*.5,roll:0,t:0,
      fov:Math.atan(h*r/(2*distance))*360/Math.PI,focus:distance,soft:.058};
    const tall=upright(w/h);
    const face:Look={x:-.12,y:1.24,z:.86,yaw:.052+.055*tall,pitch:.048+.012*tall,roll:.003,t:0,fov:32+4*tall,focus:13.45,soft:.31};
    const look={...table};
    const see=ease(0,waking,age),down=ease(2.57,dawn,age);
    nod+=((mouse?mouse[0]/w-.5:0)-nod)*(1-Math.exp(-dt*8));
    face.yaw-=nod*.075;
    for(const k of Object.keys(look) as (keyof Look)[])look[k]=T.MathUtils.lerp(T.MathUtils.lerp(start[k],face[k],see),table[k],down);
    look.y+=.79*Math.sin(Math.PI*down);look.z+=2.58*Math.sin(Math.PI*down);
    if(room&&area.parentElement?.dataset.sketch!=='yes'){
      // The nap of the cloth settles as he stops being one a card tall.
      const awake=!dreaming||age>=waking;
      group.visible=awake;
      if(awake)room.writingKit.position.set(-1.5,0,-.24);
      if(dreaming)room.cloth.uniforms.grow.value=T.MathUtils.lerp(1,.12,see);
      room.rise(Math.max(0,Math.min(1,(age-.68)/1.91)),dreaming?see:1);
      const t=clock,br=Math.sin(t*1.58+.18*Math.sin(.41*t)),sway=Math.sin(t*1.03);
      // On a narrow screen there is room below the row for the wrists.
      const side=w*r*.5,narrow=ease(3.95,2.96,side);
      if(lamp){
        const glow=1+down*(.022*Math.sin(4.33*t)+.012*Math.sin(6.41*t+.4)+.015*Math.sin(2.37*t));
        lamp.intensity=820*glow;
        room.cloth.uniforms.glow.value.copy(lamp.color).multiplyScalar(lamp.intensity/Math.PI);
      }
      const controls=area.querySelectorAll<HTMLElement>('.mf-static,.mf-slot,.mf-as');
      const writing=state.phase==='quiet',light=state.phase==='light',estimate=state.phase==='estimate';
      const pickup=area.querySelector<HTMLElement>('.mf-pack')!,as=pages[11];
      const blank=state.blanks.includes(empty[0])?pages[10]:pages[9];
      const current=acting===pickup?blank:(acting||state.phase==='move'&&!state.note)?as:undefined;
      // The two blanks are the actual sheets of the stack. Its upper one
      // can go under either element. No mesh is exchanged at the instant of drop.
      if(prior){
        const added=state.blanks.find(r=>!prior!.blanks.includes(r));
        const first=prior.blanks.length===0;
        if(added&&first&&added===empty[1])[pages[9],pages[10]]=[pages[10],pages[9]];
        for(let i=9;i<12;i++){
          const page=pages[i],r=empty[i-9];
          const shifted=page===as?prior.as!==state.as:prior.blanks.includes(r)!==state.blanks.includes(r);
          if(shifted||held===page&&held!==current){
            const already=held===page;
            page.move.begin(already?.34:.54,already?.074:.22,already?0:.28);
            laid=page;
          }else if(page!==as&&prior.phase!==state.phase&&
             (prior.phase==='move'||state.phase==='move')&&!state.blanks.includes(r)){
            page.move.begin(.53,.038);
          }else if(current===page&&held!==current)page.move.begin(.31,.012);
        }
      }
      held=current;
      const pack=pickup.getBoundingClientRect();
      let width=0;
      for(let i=0;i<pages.length;i++){
        const page=pages[i],{m,write}=page;
        const card=i===9||i===10,stack=card&&!state.blanks.includes(empty[i-9]);
        const b=controls[i===11?12:i];
        const box=b.getBoundingClientRect();
        const lifted=page===held;
        const below=stack&&page!==blank;
        let x=box.left+.5*box.width,z=box.top+.5*box.height;
        if(stack&&pickup.hidden){x=w*.57;z=h+.84/r}
        else if(stack){
          x=lifted?pack.left+pack.width*.5:pickup.offsetLeft+pickup.offsetWidth*.5+pickup.offsetParent!.getBoundingClientRect().left;
          z=lifted?pack.top+pack.height*.5:pickup.offsetTop+pickup.offsetHeight*.5+pickup.offsetParent!.getBoundingClientRect().top;
          if(below){x+=.048/r;z+=.018/r}
        }
        const y=lifted?.023+(.207+.013*br)*down:stack&&!below?.054:.023;
        const f=1-y/distance;
        const angle=stack?(below?.04:-.031):.052*Math.sin(17.7*(i+1));
        m.position.set((x-w*.5)*r*f,y,(z-h*.5)*r*f+z0);
        if(lifted){m.position.x+=.017*sway;m.position.z+=.014*br}
        m.scale.set(b.offsetWidth*r*f,1,b.offsetHeight*r*f);
        m.rotation.set(lifted?.124*down:0,angle+(lifted?-.115*down:0),lifted?.065*down:0,'YXZ');
        page.move.step(dt);
        m.visible=!stack||!pickup.hidden||page.move.airborne;
        if(card){
          const first=i===9;
          const text=light?(first?['Галлий · 1875','Ga  69,7','Ты · '+state.ink]:['Германий','Ge  72,6','1886']):
            estimate?[first?state.ink:'≈ '+decimal(approx(2),1)]:writing&&first?[state.ink]:[''];
          const length=write(writing&&first?'ink'+state.ink:text.join('|')||'bare',text,null,dt,writing&&first);
          if(first)width=length;
        }
      }
      if(!laid?.move.airborne)laid=undefined;
      const follow=held??laid;
      const next:Use=follow?'rest':writing?'write':estimate?'wait':'rest';
      if(next!==pen){
        const take=pen==='rest';
        path.begin(take?.62:.71,take?.19:.14,take?.44:0);
        pen=next;
      }
      if(prior?.ink!==state.ink)stroke=0;
      stroke=Math.min(1,stroke+dt/.245);
      const strokeArc=Math.sin(Math.PI*stroke);
      if(pen==='write'){
        const sheet=pages[9].m;
        const x=sheet.position.x+sheet.scale.x*(width*.5+16)/504;
        const z=sheet.position.z+.094+.023*Math.sin(t*2.2)-.082*strokeArc;
        const y=.044+.021*stroke+.006*br;
        const followTip=1-Math.exp(-dt*18);
        tip.lerp(edge.set(x+.055*strokeArc+.009*sway,y,z),followTip);
        pencil.position.copy(tip);
        dir.set(.54+.03*Math.sin(t*2),.80,-.26-.04*br);
      }else if(pen==='wait'){
        pencil.position.set(1.88+.048*sway,.16+.032*br,z0+1.89+.035*sway);
        dir.set(.53,.79,-.31+.055*br);
      }else{
        pencil.position.set(3-.11*narrow,.046,z0-.47);
        dir.set(.27*(1-narrow),0,.96);
        tip.copy(pages[9].m.position).setY(.067);
      }
      pencil.quaternion.setFromUnitVectors(axis,dir.normalize());
      path.step(dt);
      // Project both ends of the moving shaft onto the same plane as the
      // card hit areas. A gesture aimed before pickup still catches it.
      const {live,home}=snapshot.pencil;
      for(const mark of [live.tip,live.end]){
        edge.set(0,mark===live.tip?0:1.265,0).applyQuaternion(pencil.quaternion).add(pencil.position);
        const unit=r*(1-edge.y/distance);
        mark[0]=w*.5+edge.x/unit;mark[1]=h*.5+(edge.z-z0)/unit;
      }
      if(!path.airborne){
        home.tip[0]=live.tip[0];home.tip[1]=live.tip[1];
        home.end[0]=live.end[0];home.end[1]=live.end[1];
      }
      const hand=room.desk.hand.right,left=room.desk.hand.left,scale=.73;
      hand.whole.scale.setScalar(scale);left.whole.scale.set(-scale,scale,scale);
      hand.whole.visible=left.whole.visible=down>.04;
      hand.contact(null);
      const target=follow?.m??(path.airborne||pen!=='rest'?pencil:undefined);
      if(prior&&grip!==target){
        motion=0;oldCurl=curl;oldPinch=pinch;
        lastAt.copy(right);lastTurn.copy(turn);
      }
      grip=target;
      motion=prior?Math.min(1,motion+dt/(follow?.31:target?.39:.58)):1;
      const k=ease(0,1,motion),lift=Math.sin(Math.PI*k);
      curl=target?0:.88+.07*sway;
      pinch=target===pencil?1:0;
      if(target===pencil){
        dir.copy(axis).applyQuaternion(pencil.quaternion);
        edge.copy(pencil.position).addScaledVector(dir,.355);
        const flat=T.MathUtils.clamp((dir.z+.23)/1.19,0,1);
        edge.y+=.027*ease(.18,0,dir.y);
        roll.setFromUnitVectors(shaft,dir).premultiply(twist.setFromAxisAngle(dir,-.05+flat*1.85));
        up.set(.113,.226,-.967).applyQuaternion(roll);
        back.set(.840,.498,.215).applyQuaternion(roll);
        holds(edge.multiplyScalar(1/scale),up,back,right,turn,true);
      }else if(follow){
        const m=follow.m;
        edge.set(m.scale.x*.46,.016,m.scale.z*.23).applyQuaternion(m.quaternion).add(m.position);
        up.set(0,1,0).applyQuaternion(m.quaternion);
        back.set(.75,0,.66).applyQuaternion(m.quaternion);
        holds(edge.multiplyScalar(1/scale),up,back,right,turn);
      }else{
        right.set(Math.min(4.99,(side-.38-.55*narrow)/scale)+.08*sway+.17*nod,.37+.023*br,-.48+.065*br+1.31*narrow);
        facing(up.set(-.12,-.99,.04),back.set(-.08+.06*sway,-.12,-.93),turn);
      }
      if(k<1){
        right.lerp(lastAt,1-k);right.y+=lift*.2;
        turn.slerp(lastTurn,1-k);
        curl=T.MathUtils.lerp(oldCurl,curl,k);pinch=T.MathUtils.lerp(oldPinch,pinch,k);
      }
      shoulder.copy(right).add(edge.set(2.58-3.8*curl+1.32*narrow,1.23+.025*br,4.3));
      hand.set(right,turn,'hold','rest',curl,shoulder,elbow,t,pinch>0?.024:undefined,pinch);
      leftAt.set(Math.min(4.73,(side-.35-.55*narrow)/scale)+.059*sway,.35+.019*br,-.64+.052*br+1.49*narrow);
      facing(up.set(-.12+.025*br,-.99,0),back.set(-.26+.046*sway,-.14,-.93),mirror);
      leftShoulder.set(T.MathUtils.lerp(3.58,leftAt.x+.5,narrow),1.77+.08*br,3.96+1.6*narrow);
      left.set(leftAt,mirror,'rest','loose',.27+.17*Math.sin(t*1.41),leftShoulder,elbow,t+.45);
      prior=state;
    }
    stage.draw(clock,look,0);
  }
  return {
    change(move:TableMove){snapshot=move;settle=.52},paint,
    get time(){return age},
    // Only the real room has a flame and breathing to keep alive at rest.
    get active(){return !!snapshot&&(age<dawn||settle>0||!!stage.world.raw)},
    scrub(a:number){age=a},
    start(from?:Look){
      start=from??usual;dreaming=!!from;
      age=clock=nod=motion=0;pen='rest';stroke=1;
      laid=held=prior=grip=undefined;
      path.begin(0,0);for(const page of pages)page.move.begin(0,0);
    },
    reset(){rest();snapshot=undefined},
    dispose(){for(const {m} of pages)m.material.map?.dispose()},
  };
}
