import * as T from 'three';
import { placeOf, type ActionView } from './dream';
import { FIRST } from './elements';
import { trialEnds } from './sketchTargets';
import { still } from './playScore';

/** If the context is unavailable, keep the same camera, hit positions, clock and tasks. */
export function paperDesk() {
  const things: Record<string, { at: T.Vector3; body: T.Group }> = {};
  for (const e of FIRST) things[e.sign] = { at: placeOf(e.sign), body: new T.Group() };
  const whole = new T.Group();
  const right = { whole, set(at: T.Vector3, turn: T.Quaternion) {
    whole.position.set(.259, -.79, -.03).applyQuaternion(turn).add(at).multiplyScalar(whole.scale.x);
  } };
  return {
    things, desk: { hand: { right } },
    step(_film: number, shot?: ActionView) {
      FIRST.forEach(({ sign }, i) => {
        const { body, at } = things[sign];
        body.position.copy(at);
        body.visible = !!shot && (shot.order?.indexOf(i)??i) <= (shot.order?.indexOf(shot.index)??shot.index);
        if (i === shot?.index && FIRST[i].volume !== null) body.position.y += 2.7 * Math.min(1, Math.max(0, -shot.age * 1.7));
      });
      return 0;
    },
  };
}

const pigments = ['#a2a8a4', '#a5aba8', '#7b4231', '#39302b', '#b8d1c9', '#acd3d6', '#d1c185',
  '#abaeab', '#c3c4be', '#ced1c5', '#504d4d', '#ded89b', '#f5c300', '#c1cf47'];

type SketchWorld = { things: ReturnType<typeof paperDesk>['things']; desk: { hand: { right: { whole: T.Group } } } };

export function sketch(canvas: HTMLCanvasElement, camera: T.PerspectiveCamera, world: SketchWorld,
                       shot: ActionView | undefined, time: number) {
  const c = canvas.getContext('2d')!;
  const { width: w, height: h } = canvas;
  const ink = c.createRadialGradient(w * .55, h * .57, 0, w * .53, h * .42, Math.max(w, h) * .78);
  ink.addColorStop(0, '#486439'); ink.addColorStop(.5, '#21392b'); ink.addColorStop(1, '#160e09');
  c.fillStyle = ink; c.fillRect(0, 0, w, h);
  const point = (v: T.Vector3) => {
    const p = v.clone().project(camera);
    return { x: (.5 + p.x / 2) * w, y: (.5 - p.y / 2) * h, z: p.z };
  };
  const oval = (x: number, y: number, a: number, b: number, fill: string | CanvasGradient) => {
    c.beginPath(); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
  };
  const size = Math.min(w, h);
  if(shot?.bare||shot?.phase==='desk')return;
  if (!shot) {
    for (let i = 0; i < 14; i++) {
      const x = w * .5 + (i % 7 - 3) * size * .125, y = h * (.4 + .18 * Math.floor(i / 7));
      c.fillStyle = '#dfcaa4'; c.fillRect(x - size * .055, y - size * .07, size * .11, size * .14);
      c.fillStyle = '#34261a'; c.textAlign = 'center'; c.font = 'italic ' + size * .05 + 'px Georgia';
      c.fillText(FIRST[i].sign, x, y + size * .014);
    }
    return;
  }
  const current=shot.index, sign=FIRST[current].sign, source=world.things[sign].at;
  const testing=shot.phase==='try'||shot.phase==='show';
  const age=shot.phase==='try'?0:Math.max(0,shot.age-(current===11?1.9:current===13?1.45:still(current)));
  const unit=(x:number)=>Math.max(0,Math.min(1,x));
  const across = (shot.across ?? 0) > .44;
  const u = unit((shot.reach ?? 0) + age*1.84), side = shot.cross ?? 0;
  const start=new T.Vector3(), end=new T.Vector3();
  trialEnds(sign,source,start,end);
  const tip=start.clone().lerp(end,u);tip.x+=.12*side*(1-u);
  const hold=point(tip), dest=point(end);
  const glow=(x:number,y:number,r:number,colour:string)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');
    oval(x,y,r,r,g);
  };
  function palm(x:number,y:number,r:number,fromLeft=false){
    c.save();c.translate(x,y);c.scale(fromLeft?-1:1,1);
    c.rotate(.30);
    c.fillStyle='#3b2e24';c.fillRect(1.15*r,-.71*r,w*1.2,1.42*r);
    c.fillStyle='#e7d7bc';c.fillRect(1.01*r,-.61*r,.18*r,1.22*r);
    oval(.6*r,0,.66*r,.52*r,'#cf905e');
    for(let i=0;i<4;i++)oval(-.86*r,(i*.27-.4)*r,r*(1-.08*Math.abs(i-1)),r*.121,'#da986d');
    oval(0,0,r,r*.64,'#df9f70');
    oval(.04*r,-.6*r,r*.64,r*.17,'#edb084');
    c.restore();
  }
  if(current===11&&testing&&!across){
    c.fillStyle='rgba(3,8,9,'+(.86*u)+')';c.fillRect(0,0,w,h);
  }
  const drop = point(new T.Vector3(.02, .06, .10));
  const water = size * .135;
  if (drop.z<1&&drop.z>-1 && (!across || current===7)){
  oval(drop.x, drop.y, water, water * .48, '#d8e4eabc');
  oval(drop.x, drop.y - 2, water * .99, water * .46, '#346157');
  oval(drop.x - water * .36, drop.y - water * .23, water * .24, water * .055, '#f6ebcf');
  }
  if (current === 0 && (shot.phase==='catch'||shot.phase==='land')&&world.desk.hand.right.whole.visible) {
    const v = world.desk.hand.right.whole.position;
    const q=unit(shot.reach??0);
    const p=point(v.lengthSq()?v:new T.Vector3(.29-.67*q,.35+.09*q,.39-.18*q));
    palm(p.x,p.y,size*.109);
  }
  const stroke = (a: {x: number; y: number}, b: {x: number; y: number}, width: number, colour: string) => {
    c.lineWidth = width; c.strokeStyle = colour; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
  };
  for (let i = FIRST.length-1; i >= 0; i--) {
    const e = FIRST[i], { body } = world.things[e.sign];
    if (!body.visible) continue;
    const v = body.position.clone(); v.y += .098;
    const weighing=(current===9||current===10)&&testing&&!across&&age<1.32;
    if(weighing&&i===current)v.copy(tip).y+=.04*Math.sin(age*9);
    if(weighing&&i===3&&current===10)v.copy(source).x-=.77;
    const { x, y, z } = point(v);
    if (z < -1 || z > 1) continue;
    const radius=point(v.add(new T.Vector3(.135,0,0).applyQuaternion(camera.quaternion))).x-x;
    const r=Math.min(size*.16,Math.max(4,Math.abs(radius)));
    if(i===current&&(weighing||shot.phase==='predict'||shot.phase==='place'))palm(x,y+r*.48,r*1.2);
    const shine = c.createRadialGradient(x - r * .36, y - r * .43, 0, x, y, r);
    shine.addColorStop(0, '#fff3d8'); shine.addColorStop(.47, pigments[i]); shine.addColorStop(1, '#493933');
    oval(x, y + r * .63, r, r * .23, '#130b0966');
    if (['N','O','Cl'].includes(e.sign)) {
      const top = point(body.position.clone().add(new T.Vector3(0, .43, 0)));
      c.fillStyle = i === 13 ? '#bbd12f96' : '#a7efeb5e'; c.strokeStyle = '#d1e6d2bd'; c.lineWidth = 2;
      c.fillRect(x - r, top.y, r * 2, y + .63 * r - top.y); c.strokeRect(x - r, top.y, r * 2, y + .63 * r - top.y);
      oval(x, top.y, r, r * .23, '#c6f1d396');
    } else if(i===0||i===7||i===9){
      c.fillStyle=shine;c.fillRect(x-r,y-r*.61,r*2,r*1.22);
      c.fillStyle='#ebe6d8';c.fillRect(x-r,y-r*.61,r*2,r*.10);
    }else if(i===3||i===10){
      for(let k=0;k<5;k++)oval(x+r*.065*Math.sin(k),y+r*(.47-k*.26),r,.31*r,shine);
    }else oval(x, y, r, r * .79, shine);
    if(i===current&&testing&&!across){
      if(i===11)glow(x,y,2.55*r,'#a7ff92'+Math.round(232*u).toString(16).padStart(2,'0'));
      if(i===1&&age<.35)glow(x,y,2.4*r,'#fffff9f0');
    }
    if (across && i >= 7 && (i !== shot.index || shot.link > .08)) {
      const left = point(world.things[FIRST[i - 7].sign].at);
      for (let n = 0; n < e.atomicity; n++) {
        const dx=(n-(e.atomicity-1)*.5)*size*.012;
        const k=i===current?unit(shot.link):1;
        stroke({x:left.x+dx,y:left.y+r},{x:left.x+dx+(x-left.x)*k,y:left.y+r+(y-left.y-2*r)*k},
          size*.004,e.hydride?'#8fd4eb':'#ffd084');
      }
    }
    if (!across && (i !== shot.index || (shot.chalk > .08 && current<7))) {
      c.textAlign = 'center'; c.fillStyle = '#fff2d9'; c.font = 'italic ' + Math.max(16, size * .046) + 'px Georgia';
      c.fillText(e.sign + ' = ' + String(e.weight).replace('.', ','), x, y + 1.36 * r);
    }
  }
  if(!testing||across||current===1||current===2)return;
  const r=size*.048;
  const fire=(x:number,y:number,blue=false)=>{
    const f=r*(1+.10*Math.sin(time*23));
    glow(x,y-f,2.5*f,blue?'#5b7dffb5':'#ff8b40ad');
    oval(x,y-f,.57*f,f,blue?'#376efe':'#ff922c');
    oval(x,y-f*.66,.30*f,.67*f,blue?'#a3eaff':'#fff4ba');
  };
  if(sign==='Li'||sign==='Na'){
    const t=time*(current===7?2.8:.51);
    const x=hold.x+water*.52*Math.sin(t)*Math.min(1,age),y=hold.y+water*(.18*Math.cos(t)*Math.min(1,age)-.3*Math.sin(u*Math.PI)+side*.21);
    if(age<.52)palm(x+r*1.53,y-.3*r,.88*r);
    oval(x,y,water*.11,water*.088,'#dddcd3');
    if(age>.51)for(let k=0;k<9;k++)oval(x+water*.22*Math.sin(k*5+t),y-water*.55*((t+k/9)%1),2,2,'#effff9');
  }else if(sign==='Cl'){
    palm(hold.x+r*1.68,hold.y-1.3*r,r);
    const fade=unit(age/2.2);
    c.fillStyle='rgb('+Math.round(185+54*fade)+','+Math.round(31+192*fade)+','+Math.round(39+154*fade)+')';
    c.fillRect(hold.x-.53*r,hold.y-1.39*r,r*1.06,2.9*r);
  }else if(sign==='F'){
    palm(hold.x+r*3.2,hold.y-.4*r,r);
    c.fillStyle='rgba(209,236,226,'+(.16+unit(age/1.8)*.77)+')';
    c.strokeStyle='#ecf8fb';c.lineWidth=2;
    c.fillRect(hold.x-1.69*r,hold.y-1.04*r,r*3.38,2.08*r);
    c.strokeRect(hold.x-1.69*r,hold.y-1.04*r,r*3.38,2.08*r);
  }else if(sign==='P'){
    const knob=point(start.lerp(end,.5)),angle=2.1*u-.9;
    glow(knob.x,knob.y,5*r,'#edb14a90');
    palm(knob.x+2.37*r,knob.y,r);
    oval(knob.x,knob.y,r,r,'#ba8847');
    stroke(knob,{x:knob.x+r*Math.cos(angle),y:knob.y+r*Math.sin(angle)},.18*r,'#fff3ac');
  }else if(sign!=='Al'&&sign!=='Si'){
    const gas=sign==='N'||sign==='O',left=sign==='Mg'||sign==='S';
    if(sign==='Mg'){
      stroke(dest,{x:dest.x+.19*r,y:dest.y+2.1*r},.42*r,'#d6d2bf');
      if(age>.23&&age<1.53){glow(dest.x,dest.y,4*r,'#ffffffff');oval(dest.x,dest.y,.61*r,r,'#fffffa')}
    }
    if(sign==='S'&&age>.48)fire(dest.x,dest.y,true);
    if(sign==='C')glow(dest.x,dest.y,r*1.4,'#ef2d00'+Math.round(214*unit(age)).toString(16).padStart(2,'0'));
    if(age>(gas?3.21:1.14))return;
    const handle={x:hold.x+(gas?1:left?-4:4)*r,y:hold.y-(gas?3.8:1.5)*r};
    palm(handle.x+(left?-1:1)*r,handle.y,r*.94,left);
    stroke(hold,handle,r*.16,'#c88d4e');
    if(!gas|| (sign==='N'?age<.6:age>.65))fire(hold.x,hold.y);
    else if(sign==='O')oval(hold.x,hold.y,.22*r,.22*r,'#ff7230');
  }
}
