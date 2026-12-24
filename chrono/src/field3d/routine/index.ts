/** Close views on measured ground. One clock for gestures, another for the
 * city's day. Rewinding the chronology does not retrigger the audio graph. */
import * as THREE from 'three';
import type { Ground } from '../ground';
import type { Builder } from '../geometry';
import { alignWinding } from '../shared/procession';
import { exchange, SKIRT_STRIDE, STRIDE } from '../shared/walk';
import { contacts } from './contact';
import { person, goods, dray } from './figures';
import { embers, fireFrom } from './embers';
import type { BlazeSeat } from '../plan1812';
import { streetMaterial } from './material';
import { soundAt } from './sound';

const swatches = [
  0x2f4056,0xad4336,0xe8d6b0,0x948469,0x604a36,0x392d26,0x503c2e,0xe0ac86,0x963d2a,0xd39e51,0x211d1c,
  0xc98846,0x855032,0x493e34,0xe8c67b,0x4a3933,0xecdaba,0x87482d,0x58392c,0xaa7251,0xf7dba3,
];
const suits = [[0x375265,0x86362c],[0x913927,0x4e593e],[0xe5c48e,0x295166],[0x534431,0xb87832],
  [0x425343,0x872e2c],[0x814733,0xc4b186],[0x5e3844,0x385465],[0x262f37,0xbd7050]];
const pi = Math.PI;
type Actor = {
  right:number; forward:number; face:number; suit?:number; size?:number; speak?:number; carry?:boolean;
  /** B-61: its own coat and trim (a soldier's), in place of the palette's suit */
  own?:[number,number];
  /** B-61: a walk along a straight way and on again from its start (right, forward of both ends; metres a second; where on it at 0):
   *  the start lies behind the opening eye, so no one is seen to appear */
  lane?:{ from:[number,number]; to:[number,number]; speed:number; at:number };
  // Pedestrians on the loop start a fraction of its length apart.
  loop?:number; stride?:number; pair?:number;
  daytimeOnly?:boolean;
};
const tint = (hex:number) => [(hex>>16)/255, ((hex>>8)&255)/255, (hex&255)/255];

export function buildRoutine(scene:THREE.Scene, g:Ground, id:string, light?:Record<string,THREE.IUniform>, blazes: readonly BlazeSeat[] = []) {
  const moscow=id==='moscow', capital=moscow || id==='petersburg';
  const sound=soundAt(g,id);
  const group=new THREE.Group();
  group.name='1812 · повседневная жизнь · U';
  /* B-61 (24 Dec): Moscow's square has two days. The household packing up while the army goes through (the vignette as it was) stands
     until the first fire near the square catches (the rows of Kitay-gorod at 17:00 on 2 (14) September, the plan's fire records); from
     then on the burning town's: people running from it with what they could snatch up, soldiers of the occupation carrying loot out
     (moscow_life.json, «солдаты разных частей, мародёры с узлами, редкие жители»), a cart loaded to leave, the sparks the wind carries.
     Nothing of the first is taken away: it is the day before the fire on the line of time. */
  const peace=new THREE.Group(), burning=new THREE.Group();
  peace.name='До пожара'; burning.name='Пожар · U';
  group.add(peace, burning);
  // The two clear strips in the plan (eastings ±5 m, 24 m deep), in
  // ground coordinates. Moscow's cart faces south-to-north on the other side.
  const start=moscow ? {x:177,z:-242,side:-1} : {x:52,z:110,side:1};
  const geometry:THREE.InstancedBufferGeometry[]=[];
  const material=capital?streetMaterial(light):undefined;
  const animate: Array<(sec:number, daytime:boolean)=>void>=[];
  let ox=0, oz=0;

  let shadows: ReturnType<typeof contacts>|undefined;
  let sparks: ReturnType<typeof embers>|undefined, fireStart=Infinity;
  let maxContacts=0;
  function batch(name:string, builder:Builder, actors:Actor[], footprint: [number,number,number]=[.47,.56,0], into:THREE.Group=peace) {
    maxContacts+=actors.length;
    const geo=builder.geometry(), count=actors.length;
    geometry.push(geo);
    geo.instanceCount=count;
    alignWinding(geo);
    geo.setAttribute('aPaint', new THREE.Float32BufferAttribute(builder.part.flatMap(part=>tint(swatches[part])),3));
    const attr=(name:string,size:number) => {
      const a=new THREE.InstancedBufferAttribute(new Float32Array(count*size),size);
      geo.setAttribute(name,a);
      return a;
    };
    const place=attr('aPlace',4), pose=attr('aPose',4), mood=attr('aMood',4), hue=attr('aHue',4), trim=attr('aTrim',3);
    actors.forEach(({suit=0,own},i)=>{
      const [a,b]=own ?? suits[moscow?(suit+3)%suits.length:suit]!;
      hue.set([...tint(a),suit/3.5-1],4*i);
      trim.set(tint(b),3*i);
    });
    const mesh=new THREE.Mesh(geo,material!);
    mesh.name=name;
    mesh.frustumCulled=false;
    into.add(mesh);
    animate.push((sec,daytime)=>{
      if (!into.visible) return;
      let n=0;
      // The nocturnal roster is a prefix, keeping the palette aligned.
      for (const actor of actors) {
        const {suit=0,size=1,speak=0,loop,stride=STRIDE,pair}=actor;
        if (actor.daytimeOnly&&!daytime) continue;
        let {right,forward,face}=actor;
        const t=sec*(.8+.042*suit)+suit*2.26+right;
        let phase=t/(2*pi), pause=0;
        if (actor.lane) {
          const {from:[r0,f0],to:[r1,f1],speed,at}=actor.lane, dr=r1-r0, df=f1-f0, len=Math.hypot(dr,df);
          const travel=sec*speed+at*len, u=THREE.MathUtils.euclideanModulo(travel,len)/len;
          right=r0+dr*u; forward=f0+df*u; face=Math.atan2(dr,df);
          phase=travel/(size*stride);
        } else if (loop!==undefined) {
          if (!daytime) continue;
          // Racetrack with round ends: turn naturally instead of reversing or
          // teleporting in view. The centre line stays clear at the entrance.
          const radius=1.33, straight=10, half=straight+pi*radius;
          // Bounded variations in pace keep neighbours separated over many
          // laps. Ease into a brief stop to look up the street, then rejoin.
          let travel=sec*1.04+loop*2*half+.21*Math.sin(t*.81);
          if (!actor.carry) {
            const offset=THREE.MathUtils.euclideanModulo(travel-5.5+half,2*half)-half;
            const d=Math.abs(offset), brake=Math.min(1.15,d);
            const lag=brake-Math.max(0,brake-.45)**2/1.4;
            travel-=Math.sign(offset)*lag*(1-THREE.MathUtils.smoothstep(d,1.15,6));
            pause=1-THREE.MathUtils.smoothstep(d,.45,1.26);
          }
          const progress=THREE.MathUtils.euclideanModulo(travel,2*half);
          const leg=progress>=half?-1:1, along=progress%half;
          const bend=Math.max(0,along-straight)/radius;
          right=leg*radius*Math.cos(bend)+(moscow?-.8:.86);
          forward=leg*(Math.min(along,straight)-straight/2+radius*Math.sin(bend))+15.3;
          face=(leg===1?0:pi)-bend;
          phase=travel/(size*stride);
        }
        const x=start.x+right,z=start.z-forward*start.side;
        const yaw=moscow?pi-face:face;
        place.setXYZW(n,x,g.heightAt(x,z),z,yaw);
        const [rx,rz,offset]=footprint;
        shadows?.add(x-Math.sin(yaw)*offset,z+Math.cos(yaw)*offset,yaw,rx,rz);
        const cue=pair ? exchange(sec,pair) : Math.sin(t*.81);
        const gesture=speak*Math.max(0,cue), listen=pair ? Math.max(0,-cue) : 0;
        const look=.105*Math.sin(t*.73)+.042*Math.sin(t*1.32)-(moscow?.25:.16)*pause;
        const nod=(listen*.12+gesture*.056)*Math.sin(3.9*t)+.023*Math.cos(t)+.31*pause;
        mood.setXYZW(n,look,nod,Math.sin(t*1.69+.27*Math.cos(t*.61)),pause);
        pose.setXYZW(n,phase,loop===undefined&&!actor.lane?0:stride,actor.carry?-1:gesture,size);
        n++;
      }
      geo.instanceCount=n;
      place.needsUpdate=pose.needsUpdate=mood.needsUpdate=true;
    });
  }
  if (capital) {
    scene.add(group);
    // Cart and street stall frame the approach without cutting the sight line
    // to the Admiralty or the Kremlin. The carter turns to the horse.
    batch('Подвода',dray(moscow),[{right:-3.03,forward:6.55,face:pi-.31}],[1.22,3.64,1.28]);
    batch(moscow?'Укладка вещей':'Хлебный лоток',goods(moscow),[{right:3.1,forward:5.9,face:.31,daytimeOnly:!moscow}],[1.43,.78,0]);
    batch('Горожане',person(false,false),[
      {right:-2.14,forward:5.56,face:-1.86,suit:0,speak:.89},
      {right:moscow?2.55:2.06,forward:moscow?5.32:5.13,face:moscow?.81:.65,suit:4,speak:.63,pair:1,daytimeOnly:!moscow},
      {right:-4.02,forward:11.6,face:1.94,suit:7,size:1.039,speak:1,pair:2,daytimeOnly:true},
      {right:3.93,forward:moscow?9.4:15,face:-2.32,suit:1,speak:.85,pair:3,daytimeOnly:true},
      ...(moscow?[.08,.7]:[.01,.36,.69]).map((loop,i)=>({right:0,forward:0,face:0,suit:2+i*2,loop})),
    ]);
    batch('В платках',person(true,false),[
      {right:moscow?3.65:3.12,forward:6.67,face:pi+.62,suit:2,speak:1,pair:-1,size:.972,daytimeOnly:!moscow},
      {right:-3.13,forward:11.1,face:-1.11,suit:6,size:.976,speak:.87,pair:-2,daytimeOnly:true},
      {right:moscow?3.3:3.05,forward:moscow?8.63:14.1,face:.72,suit:1,size:.96,speak:.8,pair:-3,daytimeOnly:true},
      {right:0,forward:0,face:0,suit:0,loop:.21,stride:SKIRT_STRIDE,size:.98},
    ]);
    batch('С корзинами',person(true,true),[
      {right:0,forward:0,face:0,suit:1,loop:.53,stride:SKIRT_STRIDE,size:.957,carry:true},
      {right:0,forward:0,face:0,suit:4,loop:.85,stride:SKIRT_STRIDE,size:.949,carry:true},
    ]);
    if (moscow) {
      /* B-61: the burning town's square (reconstruction, U: who, where and how fast are ours; what they carry is the record's) */
      const away=(r:number,speed:number,at:number,size=1)=>({right:0,forward:0,face:0,size,lane:{from:[r,-16] as [number,number],to:[r+(r>0?4:-4),92] as [number,number],speed,at}});
      const towards=(r:number,speed:number,at:number,own:[number,number],size=1)=>({right:0,forward:0,face:0,size,own,lane:{from:[r,92] as [number,number],to:[r*.6,-16] as [number,number],speed,at}});
      const BLUE:[number,number]=[0x2b3a6b,0xd9d3c4], GREY:[number,number]=[0x6f7275,0x3b3530];
      batch('Бегут с узлами',person(true,true,{burden:'bundle'}),[
        {...away(-1.6,1.9,.05,.97),stride:SKIRT_STRIDE,carry:true,suit:6},{...away(2.4,2.1,.37,.95),stride:SKIRT_STRIDE,carry:true,suit:2},
        {...away(-4.4,1.7,.61,.98),stride:SKIRT_STRIDE,carry:true,suit:1},{...away(1.8,2.3,.83,.96),stride:SKIRT_STRIDE,carry:true,suit:4},
      ],undefined,burning);
      batch('С мешком на плече',person(false,false,{burden:'sack'}),[{...away(3.6,2.0,.22),carry:true,suit:5},{...away(-3.1,1.8,.71),carry:true,suit:0}],undefined,burning);
      batch('С сундучком',person(false,false,{burden:'chest'}),[{...away(-2.2,1.6,.48,1.03),carry:true,suit:7}],undefined,burning);
      batch('Мародёры с добром',person(false,false,{burden:'back',shako:true}),[
        towards(5.8,1.3,.14,BLUE),towards(-6.3,1.2,.55,BLUE,1.02),towards(7.4,1.1,.86,GREY,.99),
      ],undefined,burning);
      batch('С сундуком из рядов',person(false,false,{burden:'chest',shako:true}),[towards(4.6,1.0,.4,BLUE)],undefined,burning);
      batch('Смотрят на огонь',person(true,true,{burden:'bundle'}),[{right:-7.5,forward:9.2,face:-1.2,suit:3,size:.97,carry:true}],undefined,burning);
      batch('Подвода с пожитками',dray(true),[{right:7.6,forward:13.5,face:.22}],[1.22,3.64,1.28],burning);
      sparks=embers(); burning.add(sparks.points);
    }
    fireStart=moscow?fireFrom(blazes,start):Infinity;
    shadows=contacts(g,maxContacts,light?.uSun?.value);
    group.add(shadows.mesh);
    ox=start.x-3.03; oz=start.z-6.55*start.side;
  }

  return {
    sound:sound.sound,
    /** `winter`: the date's snow (view.ts `inWinter`). B-50: Petersburg's summer morning by the Admiralty arch (the women in light
     *  dress, the bread stall) is shown on the summer dates only; on the winter ones the street's own winter crowd (life.ts) stands there. */
    /** `minute`: the field's minute since its first day (B-61: Moscow's square before the fire and in it) */
    update(seconds:number,camera:THREE.Camera,timeOfDaySeconds=43200,winter=false,minute=Number.NaN) {
      const {x,z}=camera.position;
      const d=Math.hypot(x-start.x,z-start.z);
      const h=((timeOfDaySeconds%86400)+86400)%86400/3600;
      const day=h>=6&&h<20;
      if (capital) {
        group.visible=d<160 && !(winter && id==='petersburg');
        const fire=moscow && minute>=fireStart;
        peace.visible=!fire; burning.visible=fire;
        if (group.visible && fire) sparks?.update(seconds,minute,blazes,start,g.heightAt(start.x,start.z));
        if (group.visible) {
          for (const run of animate) run(seconds,day);
          shadows?.commit();
        }
      }
      sound.update(seconds,camera,capital?Math.hypot(d,day?6:21):day?26:45,
        capital&&day&&group.visible?Math.hypot(x-ox,z-oz):Infinity);
    },
    dispose() {
      sound.dispose();
      group.removeFromParent();
      geometry.forEach(geo=>geo.dispose());
      material?.dispose();
      shadows?.dispose();
      sparks?.dispose();
    },
  };
}
