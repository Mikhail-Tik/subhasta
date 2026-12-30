import * as T from 'three';
import { FIRST, LATER, type Element } from './elements';
import { holds,facing } from './hand';
import { LOOKS, ease, type Look } from './hours';
import { decimal } from './estimate';
import type { TableMove } from './cards';
import type { Stage } from './playStage';

// All distances on the paper plane are in tenths of a metre. The transparent DOM
// controls keep keyboard, touch, accessibility and WebGL loss on the same sheet.
const height=4.8, z0=-2.32, distance=6.25;
const signAt=[...FIRST.slice(1,5),...FIRST.slice(8,12),LATER[0],null,null,null,LATER[1],null];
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
  let previous='';
  function write(key:string,text:string[],e?:Element|null){
    if(key===previous)return;
    previous=key;c.putImageData(empty,0,0);
    const pen=(word:string,x:number,y:number,size:number,ink='#35251b')=>{
      c.save();c.translate(x,y);c.transform(1,-.04,-.09,1,0,0);
      c.font=`600 ${size}px 'Cormorant Garamond', Georgia, serif`;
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
    map.needsUpdate=true;
  }
  return {front,write};
}

export const dawn=4.8;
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
    if(e)write(e.sign,[],e);
    return {m,write};
  }):[];
  const pencil=new T.Group();
  const wood=new T.Mesh(new T.CylinderGeometry(.042,.042,1.15,8).translate(0,.68,0),new T.MeshStandardMaterial({color:0xbe722d}));
  const point=new T.Mesh(new T.ConeGeometry(.041,.118,8).rotateX(Math.PI).translate(0,.059,0),new T.MeshStandardMaterial({color:0xebc799}));
  const lead=new T.Mesh(new T.ConeGeometry(.012,.046,8).rotateX(Math.PI),new T.MeshStandardMaterial({color:0x26232a}));
  pencil.add(wood,point,lead);group.add(pencil);wood.castShadow=point.castShadow=true;
  const mid=v(0,0,0), edgeAt=v(0,0,0),wrist=v(0,0,0),turn=new T.Quaternion();
  const up=v(0,1,0),back=v(.9,0,.4),shoulder=v(0,0,0),elbow=v(.75,-.35,.23);
  const start={...LOOKS.at(-1)!,y:5.26,pitch:-.706,fov:48,focus:8.3};
  let snapshot:TableMove|undefined,age=0,energy=0;
  let held:typeof pages[number]|undefined, laid:typeof pages[number]|undefined, flight=0;
  const from=v(0,0,0),flow=new T.Quaternion();
  let moveAs=-1,number=0,clock=0;
  const rest=()=>{group.visible=false;if(room)room.desk.hand.right.whole.scale.setScalar(1)};
  rest();
  function change(move:TableMove){
    if(snapshot?.state.as!==move.state.as&&snapshot||move.acting||snapshot?.state.blanks!==move.state.blanks||move.state.phase!==snapshot?.state.phase||move.state.ink!==snapshot?.state.ink)energy=.52;
    else energy=Math.max(energy,.05);
    snapshot=move;
  }
  function paint(dt:number){
    if(!snapshot)return;
    const {area,state,point:mouse,acting}=snapshot;
    const w=stage.canvas.clientWidth,h=stage.canvas.clientHeight;
    const unit=Math.min(h,w*.81), r=height/unit;
    age=Math.min(dawn,age+dt);clock+=dt;
    energy=Math.max(0,energy-dt);
    const awake=age>=dawn;
    if(awake)delete area.dataset.waking;else area.dataset.waking=age>=3.47?'paper':'head';
    const table:Look={x:0,y:distance,z:z0,yaw:0,pitch:-Math.PI*.5,roll:0,t:0,
      fov:Math.atan(h*r/(2*distance))*360/Math.PI,focus:distance,soft:.058};
    const face:Look={x:-.12,y:1.24,z:.86,yaw:.052,pitch:.048,roll:.003,t:0,fov:32,focus:13.45,soft:.31};
    const look={...table};
    const see=ease(0,1.05,age),down=ease(2.57,dawn,age);
    const pan=mouse?(mouse[0]/w-.5)*.075:0;
    face.yaw-=pan;
    for(const k of Object.keys(look) as (keyof Look)[])look[k]=T.MathUtils.lerp(T.MathUtils.lerp(start[k],face[k],see),table[k],down);
    look.y+=.79*Math.sin(Math.PI*down);look.z+=2.58*Math.sin(Math.PI*down);
    if(room&&area.parentElement?.dataset.sketch!=='yes'){
      group.visible=true;
      room.writingKit.position.set(-1.5,0,-.24);
      room.rise(Math.max(0,Math.min(1,(age-.68)/1.91)));
      const controls=area.querySelectorAll<HTMLElement>('.mf-static,.mf-slot,.mf-as');
      const writing=state.phase==='quiet',light=state.phase==='light',estimate=state.phase==='estimate';
      const pickup=area.querySelector<HTMLElement>('.mf-pack')!;
      const current=acting===pickup?pages[13]:(acting||state.phase==='move'&&!state.note)?pages[12]:undefined;
      const slide=moveAs!==state.as&&moveAs!==-1;
      const dropped=state.blanks.length>number;
      const release=dropped?pages[8+state.blanks.at(-1)!-1]:slide||held&&!current?held:undefined;
      if(release&&held){
        laid=release;flight=.45;from.copy(held.m.position);flow.copy(held.m.quaternion);
      }
      number=state.blanks.length;moveAs=state.as;
      held=current;
      for(let i=0;i<pages.length;i++){
        const page=pages[i],{m,write}=page,b=i===13?pickup:controls[i];
        const blank=i>8&&i<12;
        m.visible=i===13?!pickup.hidden:!blank||state.blanks.includes(i-8+1);
        if(!m.visible)continue;
        const box=b.getBoundingClientRect();
        const x=(box.left+.5*box.width-w*.5)*r,z=(box.top+.5*box.height-h*.5)*r+z0;
        const angle=.052*Math.sin(17.7*(i+1));
        const lifted=page===held;
        const y=lifted?.225*down:.023;
        const f=1-y/distance;
        m.position.set(x*f,y,(z-z0)*f+z0);m.scale.set(b.offsetWidth*r*f,1,b.offsetHeight*r*f);
        m.rotation.set(lifted?.124*down:0,angle+(lifted?-.115*down:0),lifted?.065*down:0,'YXZ');
        if(page===laid&&flight>0&&!lifted){
          const a=ease(.45,0,Math.max(0,flight-dt));
          m.position.lerp(from,1-a);m.position.y+=.09*Math.sin(Math.PI*a);
          m.quaternion.slerp(flow,1-a);
        }
        if(blank){
          const first=i===9;
          const text=light?(first?['Галлий · 1875','Ga  69,7','Ты · '+state.ink]:['Германий','Ge  72,6','1886']):
            estimate?[first?state.ink:'≈ 71,7']:writing&&first?['']:[''];
          write(text.join('|')||'bare',text);
        }
      }
      const hand=room.desk.hand.right;
      const left=room.desk.hand.left;
      const scale=.73;
      const time=age+(clock-age)*.014;
      const follow=held??(flight-dt>.08?laid:undefined);
      const nod=mouse?T.MathUtils.clamp((mouse[0]/w-.5)*.36,-.2,.2):0;
      hand.whole.scale.setScalar(scale);
      hand.whole.visible=left.whole.visible=down>.04;
      hand.contact(null);
      pencil.visible=writing;
      if(writing){
        const sheet=pages[9].m;
        mid.copy(sheet.position);
        mid.x+=Math.min(.52,.13+state.ink.length*.065);
        mid.z+=.13;mid.y=.061;
        pencil.position.copy(mid);
        const dir=v(.77,.67,-.16).normalize();
        pencil.quaternion.setFromUnitVectors(v(0,1,0),dir);
        edgeAt.copy(mid).addScaledVector(dir,.34);
        up.set(-.4,.88,.12);back.set(.7,.18,.54);
      }else if(follow){
        const m=follow.m;
        edgeAt.set(m.scale.x*.46,.016,m.scale.z*.23).applyQuaternion(m.quaternion).add(m.position);
        up.set(0,1,0).applyQuaternion(m.quaternion);
        back.set(.75,0,.66).applyQuaternion(m.quaternion);
      }else{
        edgeAt.set(2.91+nod,.17,z0+1.25);
        up.set(-.08,.99,.05);back.set(.36,.02,.82);
      }
      holds(edgeAt.multiplyScalar(1/scale),up,back,wrist,turn,writing);
      shoulder.copy(wrist).add(v(2.58,1.23,4.3));
      hand.set(wrist,turn,'hold','rest',writing||follow?0:.7,shoulder,elbow,time,writing?.38:undefined);
      left.whole.scale.set(-scale,scale,scale);
      left.set(v(4.73,.35,-.64),facing(v(-.12,-.99,0),v(-.26,-.14,-.93)), 'rest','rest',1,v(3.58,1.77,3.96),elbow,time+.45);
      flight=Math.max(0,flight-dt);
    }
    stage.draw(clock,look,0);
  }
  return {change,paint,
    get time(){return age},
    get active(){return age<dawn||energy>0||flight>0},
    scrub(a:number){age=a;energy=.1},
    start(){age=0;number=0;moveAs=-1;flight=0;laid=held=undefined;energy=.52},
    reset(){rest();snapshot=undefined;energy=flight=0},
    dispose(){for(const {m} of pages)m.material.map?.dispose()},
  };
}
