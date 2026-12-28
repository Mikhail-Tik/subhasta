// No sitters. The same CC0 MakeHuman basis and trait sampler as the unnamed
// people in the other scenes, dressed here for the October photographs Ф1 and Ф2.
import * as T from 'three';
import { atDetail, brows, ear, hand, hairOf, head, legOf, armOf, moustacheOf, eyes, shoe, surface, trunkAt } from '../room/figure';
import { detailedHead } from '../room/heads';
import { Batch, random, tau, tint, type Point } from './forms';

import { identity, people, ground, type Person } from './gathering';
import { posture, type Rig } from './posture';
import { crossing } from './walk';
import { ramp,shock,fire } from './moment';
export { identity,people } from './gathering';

function features(p:Person,skin:number,close:boolean,rig?:Rig) {
  const b=new Batch(),seed=p.id*391+93,face=identity(p);
  const detail=close ? detailedHead('',face,0,{seed,old:face.old!,heavy:face.full!}) : null;
  const centre:Point=[0,1.585,-.022];
  if(detail && rig) {
    // Windswept cheeks, cold lips, shade in the sockets. Paint across the
    // seam of the moving lower lip in the same head coordinates.
    for(const g of [detail.skin,detail.jaw]){
      const {position:v,tint:c}=g.attributes;
      for(let i=0;i<v.count;i++){
        const x=Math.abs(v.getX(i)),y=v.getY(i)-detail.lidY;
        const spot=(a:number,h:number,w:number,d:number)=>Math.exp(-(((x-a)/w)**2+((y-h)/d)**2));
        if(v.getZ(i)>-.036) continue;
        const lip=spot(0,-.076,.021,.006)*(p.woman?.59:.28),red=spot(.041,-.023,.018,.017);
        const shade=1-.25*spot(.03,.004,.023,.016)-.23*ramp(-y,.074,.102)-.16*ramp(y,.025,.06);
        c.setXYZ(i,c.getX(i)*shade*(1-.24*lip),c.getY(i)*shade*(1-lip-.27*red),c.getZ(i)*shade*(1-lip*.61-.13*red));
        if(p.id===3||p.id===4){
          const lid=spot(.031,.005,.012,.005);
          v.setY(i,v.getY(i)+lid*(p.id===3?.00245:.0013));
        }
        if(p.woman){
          v.setX(i,v.getX(i)*(1-.1*spot(.058,-.072,.027,.025)));
          v.setZ(i,v.getZ(i)+.005*spot(0,-.033,.013,.014));
        }
      }
    }
    b.add(detail.skin,skin);
    rig.part(detail.jaw,skin,rig.head,rig.mouth,(_,i)=>detail.lip[i],centre);
    for(const g of detail.shut) b.add(g,skin);
    for(const g of detail.white) rig.part(g,0xede1ce,rig.eyes,undefined,undefined,centre);
    for(const g of detail.iris) rig.part(g,p.id===3?0x405e58:0x513525,rig.eyes,undefined,undefined,centre);
    const grow=random(seed);
    for(const patch of brows(face,seed)){
      const v=detail.onFace(patch).attributes.position;
      // Follow the arched surface of each socket, taper to isolated hairs.
      function at(u:number,f:number){
        const col=Math.min(13.999,u*14), k=Math.floor(col);
        const row=(j:number)=>new T.Vector3().fromBufferAttribute(v,k+j*15)
          .lerp(new T.Vector3().fromBufferAttribute(v,k+j*15+1),col-k);
        return row(1).lerp(row(3),f).toArray();
      }
      for(let j=0;j<226;j++){
        const u=.922*grow(), f=grow()*.8-.14;
        b.rod(at(u,f),at(u+.032+.058*u,f+.26+grow()*.37),p.woman?.00027:.00036,
          tint(p.hair,.27+grow()*.64),.00011,3);
      }
    }
    if(p.id===6||p.id===5){
      const g=detail.onFace(moustacheOf(face,1,seed,{thick:1.27,droop:.42})), v=g.attributes.position;
      b.add(g,p.hair);
      for(let j=0;j<620;j++){
        const index=grow()*19.99,k=Math.floor(index)+21*(2+Math.floor(grow()*4));
        const pt=new T.Vector3().fromBufferAttribute(v,k)
          .lerp(new T.Vector3().fromBufferAttribute(v,k+1),index%1);
        const arc=.003+grow()*.009;
        b.rod(pt.toArray(),[pt.x+Math.sign(pt.x)*arc*.5,pt.y-arc,pt.z+.001],.00049,
          tint(p.hair,.35+grow()**4*1.88),.0001,3);
      }
    }
    for(const g of detail.white){
      g.computeBoundingSphere();
      const r=g.boundingSphere!.radius,v=g.boundingSphere!.center;
      b.oval([v.x-.0018,v.y+.0022,v.z-r],[.00091,.00084,.00063],0xffefd1,6);
    }
  } else {
    b.add(head(face,new T.Color(skin),new T.Color(p.hair)),0xffffff);
    for(const side of [-1,1]) b.add(ear(side,face),skin);
    const balls=eyes(face);
    for(const g of balls.white)b.add(g,0xbbab97);
    for(const g of balls.iris)b.add(g,0x322420);
    for(const g of brows(face,seed)) b.add(g,p.hair);
  }
  const curls=p.woman?.78:.18;
  const cut=hairOf(p.woman?'long':'short',face,seed,{volume:p.woman?.92:.43,part:p.id%2?.94:-.93,
    nape:p.woman?.97:.32,curl:curls,temple:p.age??.13,burn:.48,fringe:.62,centre:p.id===7?.95:0},close);
  for(const g of cut) {
    const c=g.attributes.tint;
    for(let i=0;i<c.count;i++) {
      const a=i%60;
      const k=.91+.22*Math.sin(a*3.7+p.id)+.125*Math.cos(a*8.2);
      c.setXYZ(i,k*c.getX(i),k*c.getY(i),k*c.getZ(i));
    }
    b.add(g,p.hair);
  }
  if(close) {
    // Lay locks along the rings of the actual scalp. A warm parting is
    // glimpsed between the two directions of growth. Fine tips leave the
    // silhouette at the temples, crown and nape.
    const rand=random(seed),g=cut[0],pos=g.attributes.position,n=g.attributes.normal;
    const sample=(col:number,row:number,rise:number):Point=>{
      const k=(Math.floor(col)+60)%60,j=Math.min(15,Math.max(0,Math.floor(row))),v=Math.max(0,row-j);
      const at=(c:number)=>{
        const a=j*60+c;
        const p=new T.Vector3().fromBufferAttribute(pos,a).lerp(new T.Vector3().fromBufferAttribute(pos,a+60),v);
        const norm=new T.Vector3().fromBufferAttribute(n,a);
        return p.addScaledVector(norm,rise);
      };
      return at(k).lerp(at((k+1)%60),col-Math.floor(col)).toArray();
    };
    const part=p.id%2?19.4:10.6;
    if(!p.cap) b.wire([sample(part,4,.001),sample(part,7,.0015),sample(part,12,.002),sample(part,15,.001)],.00133,tint(skin,.33),14,3);
    for(let i=0;i<(p.id<=6?890:315);i++){
      const col=rand()*60;
      const row=rand()*10.7+4.6, side=col<part?-1:1;
      const lean=col<30?side*(p.woman?2:3.6):Math.sin(col*.48+p.id)*1.47;
      const h=(p.woman?.005:.0027)*rand();
      const path:Point[]=[];
      const len=Math.min(row,rand()*8+4);
      for(let j=0;j<=5;j++){
        const f=j/5;
        const point=sample(col+lean*Math.sin(f*1.54)+.16*Math.sin(9*f+col),row-f*len,.00086+h*Math.sin(f*2.8));
        if(j===5 && row===len) point[1]-=.002+rand()*(p.woman?.028:.013);
        path.push(point);
      }
      const hue=tint(i%21===0 && (p.age??0)>.52?0x998677:p.hair,.36+rand()**2*1.97);
      b.wire(path,i%4===0?.00092:.00032,hue,5,3);
    }
    if(p.woman){
      for (const s of [-1,1]){
        for(let k=0;k<38;k++) {
          const x=(.076+rand()*.019)*s,z=rand()*.082-.022;
          b.wire([[x,.053,z],[x*1.06,.002,z-.014],[x*1.03,-.05,z+.014],[x*1.13,-.109-rand()*.046,z+.008]],
             .00068+rand()*.003,tint(p.hair,.53+rand()),8,4);
        }
        b.oval([s*.079,-.032,.006],[.005,.009,.005],0xc59951,10);
      }
    }
  }
  if(p.cap) {
    b.oval([0,.082,-.011],[.107,.052,.136],0x49433b,28,[-.156,0,.028]);
    for(const a of [.25,1.12,1.99,2.87,3.77,4.71,5.56]){
      const path:Point[]=[];
      for(let j=0;j<9;j++){
        const t=j*.192,r=Math.sin(t),z=.137*r*Math.sin(a);
        path.push([.108*r*Math.cos(a),.083+.052*Math.cos(t)+.156*z,z-.011]);
      }
      b.wire(path,.00135,0x362e29,10);
    }
    b.oval([0,.049,-.089],[.085,.005,.068],0x322d26,20,[.095,0,0]);
    b.oval([0,.134,-.011],[.009,.007,.009],0x322d26);
  }
  if(p.id===1 || p.id===5) {
    for(const s of [-1,1]) {
      const eye=s*.034;
      b.add(new T.TorusGeometry(.028,.00176,6,28),0x3a3129,[eye,-.01,-.086],[1.04,.82,1],[0,-s*.19,0]);
      b.wire([[s*.063,-.009,-.08],[s*.075,.001,-.063],[s*.082,.007,.005],[s*.08,-.012,.02]],.0019,0x594737);
    }
    b.rod([-.01,-.006,-.094],[.01,-.006,-.094],.0018,0x372f23);
  }
  return b;
}

function jacket(b:Batch,p:Person,skin:number,close:boolean) {
  const dark=tint(p.cloth,.49),light=tint(p.cloth,1.33),sport=p.coat==='sport';
  // A short wool jacket on the stooping figures. The turned hem follows
  // the waist, clear of the trouser legs even at the deepest bend.
  const low=p.pose==='duck' ? .803 : p.coat==='wool' ? .55 : .819;
  const shoulder=p.woman?.183:.206;
  const folds=(a:number,y:number)=>Math.sin(a*7+Math.sin(y*12+p.id)+y*16)*.0043+
    .0034*Math.sin(a*5+y*46)+.0025*Math.sin(a*21+p.id+y*9);
  const shape=(a:number,y:number,extra=0):Point=>{
    const tuck=p.pose==='duck' ? .024*Math.exp(-(((y-.865)/.076)**2)) : 0;
    const padding=.034+tuck+folds(a,y)+extra+Math.max(0,.99-y)*.059;
    const [x,z]=trunkAt(Math.max(.88,y),Math.cos(a),Math.sin(a),padding,p.woman);
    return [x,y,z];
  };
  b.add(surface(56,60,(u,v)=>shape(u*tau,low+v*(1.45-low)),
    (u,v)=>.92+folds(u*tau,low+v*(1.45-low))*13-
    .28*Math.exp(-Math.pow((v-.9)/.118,2))*Math.abs(Math.cos(u*tau))**4),p.cloth);
  b.oval([0,1.418,0],[shoulder,.058,.113],p.cloth,18);
  b.rod([0,1.387,0],[0,1.58,0],.069,skin,.057);
  const band=(y:number,h:number,c:number)=>b.add(surface(48,6,(u,v)=>shape(u*tau,y+v*h,.004)),c);
  band(low,.049,dark);
  if(p.pose==='duck') b.oval([0,.856,0],[.186,.069,.157],dark,20);
  if(sport) { band(1.185,.117,0xe5ddd0);band(1.143,.042,0x1e344a); }
  if(p.coat==='denim') {band(1.258,.011,light);band(1.28,.004,0xbb9769);}
  if(close) {
    for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
      const path=Array.from({length:32},(_,i)=>shape(a,low+.02+(1.404-low)*i/31,.002));
      b.wire(path,a===Math.PI*1.5?.007:.0024,dark,40);
    }
    for(const s of [-1,1]) {
      const path=Array.from({length:22},(_,i)=>shape(Math.PI*.5+i*.061*s,1.31-i*.001,.002));
      b.wire(path,.0027,dark,25);
      for(let i=0;i<8;i++) b.oval(shape(tau*.75,1.35-i*.077,.005),[.009,.009,.006],0x776450,8);
    }
  }
  // Turned-up collars, ribbed cuffs, white nylon hood and a knitted scarf.
  const collar=p.id===3?0x805049:sport?0xe5ddd1:p.coat==='wool'?0x4c4944:dark;
  const width=sport?.15:.105;
  b.add(surface(54,22,(u,v)=>{
    const a=u*tau,r=width+Math.sin(Math.PI*v)*.018+.008*Math.sin(4*a+v*3);
    return [Math.cos(a)*r,1.399+v*.115+.023*Math.sin(a)+.008*Math.cos(4*a),Math.sin(a)*r*.95];
  },(u,v)=>.91+.13*Math.cos(v*18+2*Math.cos(u*19))),collar);
  if(sport) b.oval([0,1.365,.13],[.18,.134,.077],collar,20,[.43,0,0]);
  if(p.id===3 || p.id===5) for(let k=0;k<4;k++) {
    const a=k*.017;
    b.wire([[-.105,1.427+a,0],[-.05,1.43+a,.104],[.074,1.455+a,.08],[.113,1.433+a,0],[.067,1.386+a,-.095],[-.074,1.374+a,-.104],[-.105,1.427+a,0]],
      .014,k===2?0xc9a986:collar,24,9);
  }
  if(close) {
    // Folded lapels, seam under the yoke and a heavy zip.
    for(const s of [-1,1]){
      const path:Point[]=[[s*.061,1.447,-.102],[s*.121,1.382,-.109],[s*.081,1.334,-.151],[s*.027,1.225,-.151]];
      b.wire(path,.009,light,12);
      b.box([s*.107,1.144,-.128],[.094,.036,.023],dark,[.04,0,.14*s]);
      if(p.coat==='denim')b.oval([s*.106,1.14,-.142],[.007,.007,.003],0x95795a);
    }
  }
}

function sleeve(p:Person,s:number,skin:number,close:boolean) {
  const b=new Batch();
  const x=p.woman?.17:.188, handX=(x+.045)*s;
  // A continuous seam over the shoulder. Bias folds run only through
  // compressed cloth inside the elbow and across the gathered cuff.
  const sleeve=armOf(s,x,{k:p.coat==='sport'?1.63:1.46,seed:p.id,crease:.48});
  const pos=sleeve.attributes.position;
  for(let j=0;j<pos.count;j++){
    const y=pos.getY(j),z=pos.getZ(j),dx=pos.getX(j)-handX;
    const a=Math.atan2(z,dx);
    const d=y-1.087+z*.3+.011*Math.sin(2*a);
    const fold=.008*Math.sin(d*122+.67*a)*Math.exp(-d*d*118)
      +.006*Math.cos(3*a+3*y+p.id)+.013*Math.exp(-(((y-1.35)/.065)**2));
    pos.setXYZ(j,pos.getX(j)+fold*Math.cos(a),y,z+fold*Math.sin(a));
  }
  sleeve.computeVertexNormals();
  b.add(sleeve,p.cloth);
  const wrist:Point=[handX,.834,-.005];
  b.rod([handX,.812,-.005],[handX,.861,-.005],.049,tint(p.cloth,.51),.056,14);
  if(p.coat==='sport') b.rod([handX,1.22,.01],[handX,1.28,.01],.082,0xe4dfd5,.084,12);
  if(close) {
    for(const g of hand(wrist,s,p.bag?.93:.34))b.add(g,skin);
    b.wire([[x*s,1.4,.003],[(x+.097)*s,1.31,.005],[(x+.105)*s,1.105,.015],[(x+.1)*s,.854,.002]],.002,tint(p.cloth,.64),20);
  } else b.oval([handX,.77,-.005],[.038,.079,.049],skin,8);
  if(p.bag&&s===1) {
    b.box([handX,.56,-.01],[.117,.299,.42],0x482e21);
    b.box([handX,.623,-.01],[.125,.149,.432],0x684331);
    b.box([handX+.066,.552,-.01],[.012,.041,.068],0xb28d53);
    b.wire([[handX,.68,-.12],[handX,.756,-.101],[handX,.756,.03],[handX,.69,.059]],.011,0x443125);
  }
  return b.geometry();
}

function legs(p:Person,s:number) {
  const leg=new Batch();
  leg.add(legOf(s,'trousers',.948,.083,{k:1.11,seed:p.id,crease:.42}),p.id%3?0x2e303a:0x334457);
  leg.add(shoe(s*.081,s),0x281f1b);
  return leg.geometry();
}
export function skinTone(p:Person){
  return [0xbc8264,0xd49d7e,0xdca886,0xe4ac91,0xcea083][p.id%5];
}

function make(p:Person,parent:T.Object3D){
  const rig=posture(),skin=skinTone(p),b=new Batch();
  jacket(b,p,skin,true);
  rig.coat(b);
  rig.part(features(p,skin,true,rig).geometry(),0xffffff,rig.head,rig.chest,y=>1-ramp(y,-.15,-.087),[0,1.585,-.022]);
  rig.pairs.forEach(({arm,fore,thigh,shin,foot},j)=>{
    const s=j?1:-1;
    rig.part(sleeve(p,s,skin,true),0xffffff,arm,fore,y=>1-ramp(y,1.025,1.138));
    const leg=legOf(s,'trousers',.947,.081,{k:1.1,seed:p.id,crease:.6});
    rig.part(leg,p.id%3?0x312f34:0x334052,thigh,shin,y=>1-ramp(y,.39,.582));
    rig.part(shoe(s*.081,s),0x292627,foot);
  });
  const actor=rig.attach(parent);
  rig.head.name="witness-"+p.id;
  actor.scale.setScalar(p.height/1.71);
  return {rig,actor,p};
}

function distant(persons:Person[],scene:T.Scene){
  const knots=Array.from({length:7},()=>new Batch());

  atDetail(.275,()=>persons.forEach(p=>{
    const skin=skinTone(p), b=new Batch();
    jacket(b,p,skin,false);
    const yaw=p.gaze-p.body;
    b.add(features(p,skin,false).geometry(),0xffffff,[0,1.583,-.022],[1,1,1],[.07+.08*Math.sin(p.id),yaw,0]);
    for(const s of [-1,1]) {
      const gesture=p.pose==='shade'&&s===1 ? 1.03:p.pose==='hold'?.42:.04+.17*Math.sin(p.id*s);
      const a=sleeve(p,s,skin,false);
      // Compress cloth inside a bent elbow, including in the farther knots.
      const sleevePos=a.attributes.position;
      const fold=p.bag&&s===1?.04:p.pose==='shade'&&s===1?1.12:p.pose==='hold'?.86:
        p.id%4===0&&s<0?1.35:.12+.23*Math.sin(p.id*s);
      for(let i=0;i<sleevePos.count;i++){
        const y=sleevePos.getY(i)-1.075,z=sleevePos.getZ(i);
        if(y>=0)continue;
        const theta=fold*ramp(-y,0,.066);
        sleevePos.setY(i,1.075+y*Math.cos(theta)-z*Math.sin(theta));
        sleevePos.setZ(i,y*Math.sin(theta)+z*Math.cos(theta));
        if(fold>.64)sleevePos.setX(i,sleevePos.getX(i)-.12*s*ramp(-y,0,.36));
      }
      a.computeVertexNormals();
      a.translate(-s*.19,-1.35,0);a.rotateX(gesture);a.rotateZ(s*(.016+.064*Math.sin(p.id)));a.translate(s*.19,1.35,0);
      b.add(a,0xffffff);
      const g=legs(p,s);g.translate(0,-.89,0);g.rotateX(s*.126*Math.cos(p.id));g.translate(0,.89,0);
      b.add(g,0xffffff);
    }
    const y=p.ledge?.53:ground(p.x,p.z),k=p.height/1.71;
    const group=knots[p.id%knots.length];
    group.add(b.geometry(),0xffffff,[p.x,y,p.z],[k,k,k],[.023*Math.cos(p.id),p.body,.017*Math.sin(p.id)]);

  }));

  const groups=knots.map(b=>b.mesh(scene,true));
  return (dt:number)=>{
    groups.forEach((g,j)=>{
      const response=shock(dt,.21+j*.062);
      g.position.y=-response*(j===2?.19:j===4?.076:0);
    });
  };
}

export interface Nearby { speaker?:number; listener?:{x:number;z:number}; speakingFor?:number; escort?:{x:number;z:number;yaw:number;walk:boolean} }
export function witnesses(scene:T.Scene){
  const crowd=people();
  const close=crowd.slice(0,11).map(p=>make(p,scene));
  const afar=distant(crowd.slice(11),scene);
  return (seconds:number,live:Nearby={})=>{
    const dt=seconds-fire;
    afar(dt);
    for(const {p,actor,rig} of close){
      const {id,pose}=p;
      const time=seconds*1.56+id*1.26;
      const lag=.16+(id*7%9)*.047;
      const t=dt-lag;
      const jolt=pose==='still'?0:shock(t);
      const hold=ramp(t,.032,.355)*(1-ramp(t,1.3+id*.12,3.88+id*.121));
      const protect=pose==='listen'||pose==='duck'?hold:0;
      const turn=pose==='turn'||pose==='hold'?ramp(t,.13,.63)*(1-ramp(t,1.8,5)):0;
      const bend=(pose==='duck'?.084:0)+jolt*.19+protect*.53;
      const talk=live.speaker===id || (id===6 && dt<-.12);
      const follow=id===3?live.escort:undefined;
      const walk=follow?.walk||(pose==="hurry" && seconds<6.64);
      const step=walk?Math.sin(time*3.55):0;
      const stride=step*.32;
      const down=protect*.72+.18*jolt;
      const dx=pose==='hurry'?crossing(seconds):0;
      const x=follow?.x??p.x+dx,z=follow?.z??p.z-.1*dx;
      actor.position.set(x,ground(x,z),z);
      actor.rotation.y=follow?.yaw??p.body;
      if(pose==="hurry") actor.rotation.y-=1.23*ramp(seconds,6.31,7.67);
      rig.pelvis.position.y=.90-.816*(1-Math.cos(down))-.041*step*step;
      rig.pelvis.position.z=-.021+.088*protect;
      rig.waist.rotation.set(-.035-bend*.62,.044*Math.sin(time),.015*Math.sin(time*.96));
      rig.chest.rotation.set(-.008*Math.sin(time)-bend*.49,turn*.41-.24*stride,id%2?.021:-.02);
      let glance=p.gaze-p.body;
      if(follow||id===5&&seconds>8)glance=0;
      else if(id===4) glance-=.84*ramp(t,-.3,.08)*(1-ramp(t,.35,.78));
      else if(id===3) glance+=.46*protect;
      else if(id===6) glance-=.27*turn;
      if(live.speaker===id&&live.listener&&!follow){
        const target=Math.atan2(x-live.listener.x,z-live.listener.z)-actor.rotation.y;
        const delta=Math.atan2(Math.sin(target-glance),Math.cos(target-glance));
        glance+=Math.max(-.7,Math.min(.7,delta))*.79*ramp(live.speakingFor??0,0,.92);
      }
      const blink=shock(((seconds+id*.41)%3.61+3.61)%3.61*3)*1.6;
      rig.eyes.scale.y=Math.max(.018,1-Math.max(blink,jolt*1.32));
      rig.mouth.position.y=.029-(talk?.006*(.5+.5*Math.cos(time*15)):.0015*(id===3?1:0));
      rig.head.rotation.set(.05+.04*Math.sin(time*.61)+bend*.31-.28*jolt+(talk?.045*Math.sin(time*5):0),
        glance+.12*Math.sin(.96*time)+turn*(id%2?-.49:.46),.032*Math.cos(time)+jolt*.101,'YXZ');
      rig.pairs.forEach(({arm,fore,thigh,shin,foot},j)=>{
        const s=j?1:-1,raise=pose==='shade'&&s===1?.58:pose==='hold'&&s<0?.29:protect;
        arm.rotation.set(-.09-s*stride+raise*1.64+jolt*.11,0,s*(.035+raise*.38+.04*Math.sin(time+s)));
        fore.rotation.set(.21+raise*2.06+(talk?.24:.025)*Math.sin(time*2.3+s),0,-s*.43*raise);
        thigh.rotation.x=down+s*stride+.02*Math.sin(id)*s;
        shin.rotation.x=-2*down-Math.max(0,-s*step)*.21;
        foot.rotation.x=-thigh.rotation.x-shin.rotation.x;
      });
    }
  };
}
