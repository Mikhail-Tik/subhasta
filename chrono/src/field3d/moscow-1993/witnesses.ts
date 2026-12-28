// No sitters. The same CC0 MakeHuman basis and trait sampler as the unnamed
// people in the other scenes, dressed here for the October photographs Ф1 and Ф2.
import * as T from 'three';
import { atDetail, brows, ear, hand, hairOf, head, kerchief, veilOf, legOf, armOf, moustacheOf, eyes, shoe, surface, trunkAt } from '../room/figure';
import { detailedHead } from '../room/heads';
import { STUFF,faceCode,FOLD } from '../room/cloth';
import { Batch, tau, tint, type Point } from './forms';

import { identity, people, ground, type Person } from './gathering';
import { posture, type Rig } from './posture';
import { crossing } from './walk';
import { ramp,shock,fire } from './moment';
export { identity,people } from './gathering';

// A few stationary spectators are only a metre away on the return walk.
// Give them the same mixed heads without another set of skeletons.
const atCorner=(id:number)=>id>=59&&id<=64||id>=84&&id<=86||id>=97&&id<=100||id===90||id===92;
// The shared neck contracts into a high collar. The October jackets open
// lower in front, exposing its very steep last ring. Soften just the join
// on that mesh and keep the original shared normals along the lip split.
function collarJoin(g:T.BufferGeometry){
  const {position:p,normal:n}=g.attributes;
  const neighbours=new Map<number,Set<number>>();
  const index=g.index!;
  for(let i=0;i<index.count;i++){
    const id=index.getX(i);
    if(p.getY(id)>-.084)continue;
    let links=neighbours.get(id);
    if(!links){links=new Set();neighbours.set(id,links);}
    const first=i-i%3;
    links.add(index.getX(first+(i+1)%3));
    links.add(index.getX(first+(i+2)%3));
  }
  const copy=new Float32Array(p.count*3);
  for(let j=0;j<6;j++){
    copy.set(p.array);
    for(const [id,links] of neighbours){
      const k=.59*ramp(-p.getY(id),.084,.105);
      let x=0,y=0,z=0;
      for(const v of links){x+=copy[3*v];y+=copy[3*v+1];z+=copy[3*v+2];}
      const w=k/links.size;
      p.setXYZ(id,p.getX(id)*(1-k)+w*x,p.getY(id)*(1-k)+w*y,p.getZ(id)*(1-k)+w*z);
    }
  }
  copy.set(n.array);
  g.computeVertexNormals();
  for(let i=0;i<n.count;i++){
    if(!neighbours.has(i))n.setXYZ(i,copy[3*i],copy[3*i+1],copy[3*i+2]);
  }
}

function features(p:Person,skin:number,close:boolean,rig?:Rig) {
  const b=new Batch(),seed=p.id*391+93,face=identity(p);
  const detail=close||atCorner(p.id) ? detailedHead('',face,0,{seed,old:face.old!,heavy:face.full!}) : null;
  const centre:Point=[0,1.585,-.022];
  const scarf=p.id===3||p.woman&&p.id%3===2&&!p.cap;
  const hood=!scarf&&!p.cap&&(p.id===2||p.coat==='parka'&&p.id%3===0&&p.id>6);
  const knit=!scarf&&!hood&&!p.cap&&(p.id===4||p.id===7||p.id>9&&p.id%4===1);
  const covered=scarf||hood||knit||p.cap;
  if(detail) {
    // Windswept cheeks, cold lips, shade in the sockets. Paint across the
    // seam of the moving lower lip in the same head coordinates.
    for(const g of [detail.skin,detail.jaw]){
      const {position:v,tint:c}=g.attributes;
      for(let i=0;i<v.count;i++){
        const x=Math.abs(v.getX(i)),y=v.getY(i)-detail.lidY;
        const spot=(a:number,h:number,w:number,d:number)=>Math.exp(-(((x-a)/w)**2+((y-h)/d)**2));
        if(v.getZ(i)>-.036) continue;
        const lip=spot(0,-.076,.021,.006)*(p.woman?.39:.24),red=spot(.041,-.023,.018,.017);
        const brow=.017+.004*(face.browH??0)+.0032*Math.sin((x-.013)*97);
        const shade=1-.26*spot(.03,.004,.023,.016)-.097*spot(.032,-.01,.019,.004)
          -(p.woman?.11:.19)*ramp(-y,.074,.102)-.16*ramp(y,.025,.06)-.18*spot(.032,brow,.02,.0049);
        c.setXYZ(i,c.getX(i)*shade*(1-.17*lip),c.getY(i)*shade*(1-lip-.052*red),c.getZ(i)*shade*(1-lip*.61-.032*red));
        if(p.id===3||p.id===4){
          const lid=spot(.031,.005,.012,.005);
          v.setY(i,v.getY(i)+lid*(p.id===3?.00245:.0013));
        }
        if(p.woman){
          v.setX(i,v.getX(i)*(1-.1*spot(.058,-.072,.027,.025)));
          v.setZ(i,v.getZ(i)+.005*spot(0,-.033,.013,.014));
        }
        if(p.id===3){
          v.setY(i,v.getY(i)+.009*ramp(-y,.056,.112));
        }
      }
    }
    collarJoin(detail.skin);
    b.cloth(detail.skin,skin,STUFF.skin,faceCode(1.585+detail.lidY,p.age??.2,p.woman?0:.33));
    const jaw=new Batch();
    jaw.cloth(detail.jaw,skin,STUFF.skin,faceCode(1.585+detail.lidY,p.age??.2,p.woman?0:.33));
    if(rig)rig.part(jaw.geometry(),0xffffff,rig.head,rig.mouth,(_,i)=>detail.lip[i],centre);
    else b.add(jaw.geometry(),0xffffff);
    for(const g of detail.shut) b.add(g,skin);
    function eye(g:T.BufferGeometry,c:number){
      if(rig)rig.part(g,c,rig.eyes,undefined,undefined,centre);
      else b.add(g,c);
    }
    for(const g of detail.white)eye(g,0xd1c4b5);
    for(const g of detail.iris)eye(g,p.id===3?0x405e58:0x513525);
    for(const patch of brows(face,seed)){
      const g=detail.onFace(patch);
      // Keep the hairline just clear of the modified brow ridge. Thin
      // sections would otherwise be lost where the eyelids were raised.
      g.translate(0,0,-.00086);
      const t=g.attributes.tint;
      for(let j=0;j<t.count;j++){
        const v=.67+.33*t.getX(j);
        t.setXYZ(j,v,v,v);
      }
      const tone=new T.Color(p.hair).lerp(new T.Color(skin),p.woman?.2:.15);
      b.cloth(g,tone.getHex(),STUFF.hair);
    }
    if(p.id===6||p.id===5){
      const tuft=detail.onFace(moustacheOf(face,.945,seed,{thick:1.08,droop:.31}));
      tuft.translate(0,-.0065,-.00031);
      const a=tuft.attributes.thin;
      for(let i=0;i<a.count;i++)a.setX(i,Math.min(1,a.getX(i)*1.08+.14));
      b.cloth(tuft,tint(p.hair,1.16),STUFF.hair);
    }
    for(const g of detail.white){
      g.computeBoundingSphere();
      const r=g.boundingSphere!.radius,v=g.boundingSphere!.center;
      const highlights=new Batch();
      highlights.oval([v.x-.0019,v.y+.00167,v.z-r-.00014],[.00099,.00073,.00062],0xfff6dd,9);
      highlights.oval([v.x+.0027,v.y-.0016,v.z-r+.00005],[.00039,.00031,.00033],0xcdddf2,6);
      const catchlight=new Batch();
      catchlight.cloth(highlights.geometry(),0xffffff,STUFF.eye);
      eye(catchlight.geometry(),0xffffff);
    }
  } else {
    b.add(head(face,new T.Color(skin),new T.Color(p.hair)),0xffffff);
    for(const side of [-1,1]) b.add(ear(side,face),skin);
    const balls=eyes(face);
    for(const g of balls.white)b.add(g,0xbbab97);
    for(const g of balls.iris)b.add(g,0x322420);
    for(const g of brows(face,seed)) b.add(g,p.hair);
  }
  const cut=hairOf(p.woman&&!covered?'long':'short',face,seed,{volume:covered?.06:p.woman?.58:.39,
    part:p.id%2?.62:-.59,bald:p.id===6?.36:0,
    nape:covered?.16:p.woman?.79:.38,curl:p.woman?.61:.46,temple:p.age??.13,burn:.31,ears:p.woman&&!covered?.68:.1,
    fringe:p.id===3?.64:p.id===6?.12:.36,centre:p.id===7?.95:0},close,[1.62,1.5,1.43]);
  for(const g of cut) {
    if(close){
      const a=g.attributes.position;
      for(let j=0;j<a.count;j++){
        const tuck=1-.13*ramp(-a.getY(j),.038,.086)*ramp(a.getZ(j),-.027,.014);
        a.setX(j,a.getX(j)*tuck);
      }
    }
    // Hair is tucked under the scarf, with only the fringe out in front.
    if(scarf||hood){
      const a=g.attributes.position;
      for(let i=0;i<a.count;i++){
        const t=ramp(a.getZ(i),-.098,-.061),k=1-.19*t;
        a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k);
      }
    }
    if(close)b.cloth(g,p.hair,STUFF.hair);
    else b.add(g,p.hair);
  }
  if(p.woman&&close)for(const s of [-1,1])b.oval([s*.079,-.032,.006],[.005,.009,.005],0xc59951,10);
  if(scarf){
    const colour=p.id===3?0x874842:p.id%2?0x8b6b54:0xb3a594;
    for(const g of atDetail(close?1:2.22,()=>kerchief(face,seed,.042))){
      g.scale(1.05,1.03,1.067);
      const {position,tint:shade}=g.attributes;
      // Small woven sprigs and an uneven edge follow the headscarf's folds.
      if(close&&shade)for(let i=0;i<position.count;i++){
        const x=position.getX(i),z=position.getZ(i),y=position.getY(i);
        const brocade=Math.sin(146*x+91*z)*Math.sin(132*y+66*x+22*z);
        const f=1+Math.pow(Math.max(0,brocade),3)*1.68;
        shade.setXYZ(i,shade.getX(i)*f,shade.getY(i)*f,shade.getZ(i)*f);
      }
      if(close)b.cloth(g,colour,STUFF.wool);
      else b.add(g,colour);
    }
  }
  if(hood){
    const cloth=veilOf(face,.028,.051,-.122,-.189,seed).scale(1.13,1.11,1.12);
    const colour=p.id===2?0xdacfc1:tint(p.cloth,.88);
    if(close)b.cloth(cloth,colour,STUFF.wool);
    else b.add(cloth,colour);
  }
  if(knit){
    const colour=p.id===4?0x323845:p.id===7?0xb9a590:tint(p.cloth,.67);
    const wool=surface(72,24,(u,v)=>{
      const a=u*tau,c=Math.cos(a),s=Math.sin(a);
      const fold=ramp(v,.19,.26)-ramp(v,.31,.38);
      const arch=Math.min(1,Math.max(0,(v-.43)/.57)),rad=1-arch*arch;
      const d=(1+.09*Math.sin(v*10)*(.4+fold)+.019*Math.sin(9*a+v*4)+.018*Math.cos(a*31))*rad**.43;
      return [.096*d*c+.022*v*v,
        (.014-.039*s-.008*c)*(1-v)+v*.15+.005*Math.cos(a*3)*rad,
        .005+.116*d*s+.024*v*v];
    },(u,v)=>.91+.09*Math.cos(u*tau*31)-.3*Math.exp(-(((v-.33)/.022)**2)));
    if(close)b.cloth(wool,colour,STUFF.wool);else b.add(wool,colour);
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
  if((p.id===1 || p.id===5)&&detail) {
    // The old pair was placed relative to the generic head. Each mixed
    // face has a different bridge and the lenses must clear the eyeballs.
    const rims:Point[]=[];
    for(const ball of detail.white){
      ball.computeBoundingSphere();
      const {center:c,radius}=ball.boundingSphere!;
      const side=Math.sign(c.x),z=c.z-radius-.018;
      const frameY=c.y-.003;
      const x=c.x+side*.001;
      b.add(new T.TorusGeometry(.025,.00135,7,42),0x504237,[x,frameY,z],[1.039,.81,1],[0,side*-.13,0]);
      b.wire([[x+side*.025,frameY+.004,z+.003],[side*.073,c.y+.003,z+.014],
        [side*.079,c.y+.004,-.042],[side*.082,c.y+.012,.002],[side*.081,c.y-.007,.021]],.00156,0x48372b);
      rims.push([x-side*.024,frameY+.007,z-.003]);
    }
    const [l,r]=rims;
    b.wire([l,[0,l[1]+.003,l[2]-.005],r],.00151,0x534334);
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
  const coat=surface(56,60,(u,v)=>shape(u*tau,low+v*(1.45-low)),
    (u,v)=>.92+folds(u*tau,low+v*(1.45-low))*13-
    .28*Math.exp(-Math.pow((v-.9)/.118,2))*Math.abs(Math.cos(u*tau))**4);
  if(close)b.cloth(coat,p.cloth,p.coat==='leather'?STUFF.leather:STUFF.wool,FOLD.body);
  else b.add(coat,p.cloth);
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
  if(p.id===3){
    // A single length, striped on the bias. The upper edge dips below the jaw.
    const band=surface(60,28,(u,v)=>{
      const a=u*tau,dy=.018*Math.cos(a-.71)+.008*Math.sin(a*3+v*4);
      const r=.134+.008*Math.sin(v*13+dy*76)+.002*Math.cos(a*9-v*5);
      return [r*Math.cos(a),1.359+v*.126+dy,r*Math.sin(a)-.01];
    },(u,v)=>.88+.1*Math.cos(17*v+u*tau*2));
    b.cloth(band,collar,STUFF.wool);
    for(const v of [.27,.32,.74])b.add(surface(60,2,(u,h)=>{
      const i=Math.round(u*60)+(Math.round(28*v)+Math.round(h))*60;
      const q=band.attributes.position;
      return [q.getX(i)*1.012,q.getY(i),q.getZ(i)*1.012];
    }),0xcfaa83);
  }
  if(p.id===5) for(let k=0;k<4;k++) {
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
  if(close)b.cloth(sleeve,p.cloth,STUFF.wool,FOLD.sleeve);
  else b.add(sleeve,p.cloth);
  const wrist:Point=[handX,.834,-.005];
  b.rod([handX,.812,-.005],[handX,.861,-.005],.049,tint(p.cloth,.51),.056,14);
  if(p.coat==='sport') b.rod([handX,1.22,.01],[handX,1.28,.01],.082,0xe4dfd5,.084,12);
  if(close) {
    for(const g of hand(wrist,s,p.bag?.93:.34))b.add(g,skin);
    b.wire([[x*s,1.4,.003],[(x+.097)*s,1.31,.005],[(x+.105)*s,1.105,.015],[(x+.1)*s,.854,.002]],.002,tint(p.cloth,.64),20);
  } else if(p.family==='parent'&&s>0){
    b.oval([handX,.779,-.005],[.036,.049,.035],skin,11);
    for(let j=0;j<4;j++){
      const z=.022-.014*j;
      b.rod([handX-.01,.764,z],[handX+.009,.723,z],.009,skin,.008);
      b.rod([handX+.009,.723,z],[handX+.032,.723,z],.008,skin,.0065);
    }
    b.rod([handX+.011,.79,.023],[handX+.036,.75,.024],.011,skin,.009);
  } else if(atCorner(p.id)){
    for(const g of hand(wrist,s,p.pose==='shade'?.89:.52))b.add(g,skin);
  } else b.oval([handX,.77,-.005],[.038,.072,.048],skin,9);
  if(p.id===1&&s===1){
    b.rod([handX,.761,-.017],[handX+.053,.726,-.064],.0044,0xecd8bc,.0042);
    b.rod([handX+.053,.726,-.064],[handX+.057,.722,-.068],.0042,0xc55729);
  }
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
  return [0xb78368,0xc79778,0xd5ac91,0xd5aa91,0xcda287][p.id%5];
}

function make(p:Person,parent:T.Object3D){
  const rig=posture(p.id),skin=skinTone(p),b=new Batch();
  jacket(b,p,skin,true);
  rig.coat(b);
  rig.part(features(p,skin,true,rig).geometry(),0xffffff,rig.head,rig.chest,y=>1-ramp(y,-.18,-.119),[0,1.585,-.022]);
  rig.pairs.forEach(({arm,fore,thigh,shin,foot},j)=>{
    const s=j?1:-1;
    rig.part(sleeve(p,s,skin,true),0xffffff,arm,fore,y=>1-ramp(y,1.025,1.138));
    const leg=legOf(s,'trousers',.947,.081,{k:1.1,seed:p.id,crease:.6});
    rig.part(leg,p.id%3?0x312f34:0x334052,thigh,shin,y=>1-ramp(y,.39,.582));
    rig.part(shoe(s*.081,s),0x292627,foot);
  });
  const actor=rig.attach(parent);
  rig.head.name="witness-"+p.id;
  if(p.id===4){
    actor.name='radio-owner';
    rig.pairs[0].fore.name='radio-hand';
  }
  if(p.id===5)rig.chest.name='paper-pocket';
  actor.scale.setScalar(p.height/1.71);
  return {rig,actor,p};
}

function distant(persons:Person[],scene:T.Scene){
  const knots=Array.from({length:7},()=>new Batch());

  atDetail(.275,()=>persons.forEach(p=>{
    const skin=skinTone(p), b=new Batch();
    jacket(b,p,skin,false);
    const linked=p.family==='child'?-1:p.family==='parent'?1:0;
    const atRail=p.id>=80&&!linked;
    const glance=atRail&&!p.leaning&&p.id%3===1?-2.54:p.gaze;
    const facing=atRail&&!p.leaning&&p.id%3===1?-2.19:p.body;
    const yaw=glance-facing;
    const weight=linked||p.leaning?0:.048*Math.sin(2.21*p.id);
    const child=p.family==='child',headScale=child?1.19:1;
    const head=atDetail(atCorner(p.id)?2.19:1,()=>features(p,skin,false).geometry());
    b.add(head,0xffffff,[0,1.583,-.022],[headScale,headScale,headScale],
      [p.leaning?-.34:.054+.13*Math.sin(p.id),yaw,.11*Math.cos(p.id*3.7)]);
    for(const s of [-1,1]) {
      const handInHand=linked===s;
      const pocket=!linked&&(p.id+s)%4===0, chin=p.pose==='shade'&&s===1, folded=p.pose==='hold';
      const gesture=p.leaning?.41:chin?.92+.18*Math.sin(p.id):folded?.21:pocket?-.42:-.1+.27*Math.sin(p.id*s);
      const a=sleeve(p,s,skin,false);
      const sleevePos=a.attributes.position;
      const fold=p.leaning?1.19:p.bag&&s===1?.06:chin?1.99:folded?1.41:pocket?1.16:
        (p.id+s)%3===0?1.12:.21+.28*Math.sin(p.id*s);
      for(let i=0;i<sleevePos.count;i++){
        const y=sleevePos.getY(i)-1.075,z=sleevePos.getZ(i);
        if(handInHand){
          const k=ramp(-y,-.27,.29);
          sleevePos.setX(i,sleevePos.getX(i)+s*k*(child?.134:.091));
          if(child){
            const along=Math.max(0,.279-y);
            // Short forearm bends towards the camera. The cuff is above
            // the held hand, with its mitten seated inside the sleeve.
            sleevePos.setY(i,1.075+y+.322*Math.min(1.07,(along/.559)**2.74));
            sleevePos.setZ(i,z-.089*k+.173*Math.sin(Math.PI*k));
          }else{
            sleevePos.setY(i,1.075+y+.013*k);
            sleevePos.setZ(i,z-.084*k-.067*Math.sin(Math.PI*k));
          }
          continue;
        }
        if(y>=0)continue;
        const theta=fold*ramp(-y,0,.086);
        sleevePos.setY(i,1.075+y*Math.cos(theta)-z*Math.sin(theta));
        sleevePos.setZ(i,y*Math.sin(theta)+z*Math.cos(theta));
        if(fold>.64&&!p.leaning)sleevePos.setX(i,sleevePos.getX(i)-(folded?.285:pocket?.093:.144)*s*ramp(-y,0,.32));
      }
      a.computeVertexNormals();
      if(!handInHand){
        a.translate(-s*.19,-1.35,0);a.rotateX(p.bag&&s>0?.01:gesture);
        a.rotateZ(s*(.04+.073*Math.sin(p.id)));a.translate(s*.19,1.35,0);
      }
      b.add(a,0xffffff);
      const g=legs(p,s),leg=g.attributes.position;
      const offset=.052+.043*Math.cos(3.89*p.id+s);
      for(let i=0;i<leg.count;i++){
        const y=leg.getY(i), foot=1-ramp(y,.11,.91),knee=Math.exp(-(((y-.47)/.21)**2));
        leg.setX(i,leg.getX(i)+s*offset*foot);
        leg.setZ(i,leg.getZ(i)+s*.192*Math.cos(p.id*5.1)*foot-knee*(.04+s*weight));
      }
      g.computeVertexNormals();
      b.add(g,0xffffff);
    }
    // A mitten between the fingers, with the cuff continuing up the
    // child's sleeve. Parent and child share the same response transform.
    if(child){
      b.oval([-.323,1.098,-.077],[.043,.067,.051],0x7f332c,14,[.023,.163,-.36]);
      b.rod([-.327,1.101,-.048],[-.32,1.106,.017],.043,0x813a2b,.045);
    }
    const body=b.geometry(),v=body.attributes.position;
    const lean=atRail?.094*Math.sin(p.id):.039+.047*Math.cos(p.id);
    for(let i=0;i<v.count;i++){
      const y=v.getY(i);
      v.setX(i,v.getX(i)+weight*(ramp(y,.12,.92)+ramp(y,.97,1.63)));
      if(p.leaning)v.setZ(i,v.getZ(i)-.185*ramp(y,.63,1.163)-.128*ramp(y,1.18,1.68));
      else if(!linked)v.setZ(i,v.getZ(i)-lean*ramp(y,.83,1.68));
    }
    const y=p.ledge?.53:ground(p.x,p.z),k=p.height/1.71;
    const group=knots[linked?0:p.id%knots.length];
    group.add(body,0xffffff,[p.x,y,p.z],[k,k,k],[0,facing,0]);

  }));

  const groups=knots.map(b=>b.mesh(scene,true));
  return (dt:number)=>{
    groups.forEach((g,j)=>{
      const response=shock(dt,.21+j*.062);
      g.scale.y=1-response*(j===2?.124:j===4?.072:.016);
      g.position.z=response*(j%3===1?.19:j%3===2?.075:0);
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
      const back=id===4?.29*ramp(t,.2,.73)*(1-ramp(t,4.21,5.7)):0;
      actor.position.set(x+back*.84,ground(x,z),z+back*.43);
      actor.rotation.y=follow?.yaw??p.body;
      if(pose==="hurry") actor.rotation.y-=1.23*ramp(seconds,6.31,7.67);
      const shift=walk?.013*step:.049*Math.sin(.46*time+id)+.038*Math.cos(id);
      rig.pelvis.position.x=shift;
      rig.pelvis.position.y=.89-.816*(1-Math.cos(down))-.041*step*step;
      rig.pelvis.position.z=-.021+.088*protect;
      rig.waist.rotation.set(-.035-bend*.62,.044*Math.sin(time),.029*Math.sin(time*.96)-shift*.59);
      rig.chest.rotation.set(-.008*Math.sin(time)-bend*.49,turn*.41-.24*stride-.109*Math.cos(id),id%2?.059:-.049);
      let glance=p.gaze-p.body;
      if(follow||id===5&&seconds>8)glance=0;
      else if(id===4) glance-=.84*ramp(t,-.3,.08)*(1-ramp(t,.35,.78));
      else if(id===3) glance+=.46*protect;
      else if(id===6) glance-=.27*turn;
      const silentLook=ramp(t,.91+.17*(id%4),1.88+.14*(id%5))*(1-ramp(t,3.85,5.4));
      glance+=silentLook*([0,.14,-.74,-.57,-.8,.67,.49,-.63,.8,.52,-.84,.62][id]??0);
      const listening=live.speaker===1&&live.listener&&Math.hypot(live.listener.x-1.44,live.listener.z+3.92)<2.7;
      const tune=listening?ramp(live.speakingFor??0,0,.84)*(1-ramp(live.speakingFor??0,11.8,13.91)):0;
      if(id===4)glance-=.36*tune;
      if(id===6){
        glance-=.23*tune;
        rig.chest.rotation.y+=.19*tune;
        rig.chest.rotation.x-=.087*tune;
      }
      if(id===3&&!follow)glance+=.74*tune;
      if(live.speaker===id&&live.listener&&!follow){
        const target=Math.atan2(x-live.listener.x,z-live.listener.z)-actor.rotation.y;
        const delta=Math.atan2(Math.sin(target-glance),Math.cos(target-glance));
        const reach=Math.max(-1.32,Math.min(1.32,delta))*ramp(live.speakingFor??0,0,.88);
        rig.chest.rotation.y+=reach*.44;
        rig.waist.rotation.y+=reach*.12;
        glance+=reach*.44;
        // Look up from his paper, still holding the briefcase.
        if(id===5)rig.chest.rotation.x+=.117;
      }
      const blink=shock(((seconds+id*.41)%3.61+3.61)%3.61*3)*1.6;
      rig.eyes.scale.y=Math.max(.018,1-Math.max(blink,jolt*1.32));
      rig.mouth.position.y=.029-(talk?.006*(.5+.5*Math.cos(time*15)):.0015*(id===3?1:0));
      rig.head.rotation.set(.05-(id===4?.53:id===6?.15:0)*tune+.04*Math.sin(time*.61)+bend*.31-.28*jolt+(talk?.045*Math.sin(time*5):0),
        glance+.12*Math.sin(.96*time)+turn*(id%2?-.49:.46),.032*Math.cos(time)+jolt*.101,'YXZ');
      rig.pairs.forEach(({arm,fore,thigh,shin,foot},j)=>{
        const s=j?1:-1;
        const pocket=!walk&&(id===1||id===8||id===10&&j||id===3&&!j||id===4&&j);
        const smoke=id===1&&j;
        const radio=id===4&&!j;
        const lift=pose==='shade'&&j?.85:id===6&&!j?.72:id===11&&j?.66:0;
        // Shoulder swing and elbow flexion are independent. The hand goes
        // inside the coat opening or up to the cheek along a bent arm.
        const curl=protect*(j?.92:1),gesture=talk&&id!==3&&!radio&&!pocket&&j;
        const upper=smoke?.57+.065*Math.cos(time):radio?.04:pocket?-.46:lift?.34:-.135;
        const elbow=smoke?2.26:radio?2.04:pocket?1.31:lift?1.94:.48;
        const inward=smoke?.63:radio?.24:pocket?.26:lift?.51:.12;
        arm.rotation.set(upper*(1-curl)-s*stride+curl*1.09+jolt*.11+(gesture?.37:.027)*Math.sin(time+s),0,
          s*(.091+curl*.32+.054*Math.sin(time+s)));
        fore.rotation.set(elbow*(1-curl)+curl*1.85+(gesture?.54:.043)*Math.sin(time*1.41+s),0,
          -s*(inward*(1-curl)+.76*curl));
        const apart=.083+.054*Math.cos(id*1.76+s);
        const planted=walk?0:s*(.117+.079*Math.sin(id*2.26));
        thigh.rotation.set(down+s*stride+planted,0,s*apart);
        shin.rotation.x=-2*down-Math.max(0,-s*step)*.21;
        foot.rotation.set(-thigh.rotation.x-shin.rotation.x,s*.11*Math.cos(id+s),-s*apart);
      });
    }
  };
}
