// No sitters. The same CC0 MakeHuman basis and trait sampler as the unnamed
// people in the other scenes, dressed here for the October photographs Ф1 and Ф2.
import * as T from 'three';
import { atDetail, brows, ear, hand, hairOf, head, legOf, limbOf, shoe, surface, traitsOf, trunkAt } from '../room/figure';
import { detailedHead } from '../room/heads';
import { Batch, random, tau, tint, type Point } from './forms';

type Coat='leather'|'sport'|'denim'|'wool'|'parka';
interface Person {
  id: number; x:number; z:number; height:number; body:number; gaze:number;
  coat: Coat; cloth:number; hair:number; woman?:boolean; cap?:boolean; age?:number;
  pose?:'duck'|'hurry'|'shade'|'hold'; kerb?:boolean;
}
const near: Person[]=[
  {id:1,x:-.68,z:-1.65,height:1.82,body:-.79,gaze:-.73,coat:'leather',cloth:0x392f2b,hair:0x46352b,age:.6,kerb:true},
  {id:2,x:-.64,z:-2.33,height:1.73,body:-.34,gaze:-.28,coat:'sport',cloth:0x923037,hair:0x503120,pose:'duck'},
  {id:3,x:.565,z:-1.36,height:1.74,body:.54,gaze:.86,coat:'wool',cloth:0x70513d,hair:0x743f25,woman:true,kerb:true},
  {id:4,x:1.29,z:-4.78,height:1.82,body:.12,gaze:.2,coat:'denim',cloth:0x43617a,hair:0x302926,pose:'shade'},
  {id:5,x:-.34,z:-7.41,height:1.76,body:-1.47,gaze:-1.78,coat:'wool',cloth:0x454755,hair:0x696162,age:.73,pose:'hurry',cap:true},
  {id:6,x:1.94,z:-4.5,height:1.68,body:1.28,gaze:.45,coat:'parka',cloth:0x374946,hair:0x433128,age:.53},
  {id:7,x:-1.84,z:-5.69,height:1.68,body:-.24,gaze:-.1,coat:'denim',cloth:0x5d7182,hair:0x905b33,woman:true},
  {id:8,x:1.63,z:-9.54,height:1.73,body:.6,gaze:.09,coat:'leather',cloth:0x211e20,hair:0x83604a,cap:true,age:.69,pose:'hold'},
];

export function people():Person[] {
  const rand=random(433);
  const all=[...near];
  // Several little knots with gaps, along the far parapet and at the approach.
  for(const [x,z,count] of [[-12,-35,8],[1,-37.1,9],[10,-32.4,5],[3.28,-9.7,3],[-3.33,-9.2,3]]){
    for(let j=0;j<count;j++) {
      const id=all.length+1;
      const cloth=[0x695d54,0x233047,0x353435,0x533a2d,0xb3a894,0x252729,0x243a67,0x315875,0x6d3738][id%9];
      all.push({id,x:x+j*.58,z:z-.13*j+rand()*.68,height:1.56+rand()*.34,
        body:rand()*2.7-1.35,gaze:rand()*.88-.44,cloth,hair:[0x736555,0x36221b,0x281d19,0x664425][id%4],
        coat:id%3?'parka':'wool',cap:id%4===0,woman:id%3===1,age:rand(),pose:id%7===1?'duck':undefined});
    }
  }
  return all;
}

export const identity = ({id,age}:Person)=>traitsOf(id*391+93,age??.18,(id*.618)%1);
function features(p:Person,skin:number,close:boolean) {
  const b=new Batch(),seed=p.id*391+93,face=identity(p);
  const detail=close ? detailedHead('',face,0,{seed,old:face.old!,heavy:face.full!}) : null;
  if(detail) {
    b.add(detail.skin,skin); b.add(detail.jaw,skin);
    for(const g of detail.white) b.add(g,0xcac1af);
    for(const g of detail.iris) b.add(g,0x46382d);
    for(const g of brows(face,seed)) b.add(detail.onFace(g),tint(p.hair,.7));
  } else {
    b.add(head(face,new T.Color(skin),new T.Color(p.hair)),0xffffff);
    for(const side of [-1,1]) b.add(ear(side,face),skin);
  }
  const curls=p.woman?.78:.18;
  const cut=hairOf(p.woman?'long':'short',face,seed,{volume:p.woman?.92:.43,part:.66,
    nape:p.woman?.97:.32,curl:curls,temple:p.age??.13,burn:.48,fringe:.64},close);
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
    // Fine strands rooted on the actual hair surface, swept to the nape.
    const rand=random(seed),g=cut[0],pos=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<(p.kerb?2700:370);i++) {
      const j=Math.floor(rand()*(pos.count-61));
      const root=new T.Vector3().fromBufferAttribute(pos,j)
        .lerp(new T.Vector3().fromBufferAttribute(pos,j+60),rand());
      if(j%60!==59) root.lerp(new T.Vector3().fromBufferAttribute(pos,j+1),rand()*.78);
      const normal=new T.Vector3().fromBufferAttribute(n,j);
      const flow=new T.Vector3(.17*Math.sin(j),-.82,.65).projectOnPlane(normal).normalize();
      const len=.011+rand()*.032;
      const middle=root.clone().addScaledVector(normal,.002+rand()*.005).addScaledVector(flow,len*.55);
      const end=root.clone().addScaledVector(flow,len);
      const c=tint(i%26===0 && p.age?p.id===1?0x978573:0xaa9277:p.hair,.55+rand()*1.4);
      b.wire([root.toArray(),middle.toArray(),end.toArray()],.00022+rand()*.00047,c,3,3);
    }
  }
  if(p.cap) {
    b.oval([0,.082,-.01],[.109,.068,.141],0x3e3a36,24,[.16,0,.028]);
    b.oval([0,.049,-.089],[.09,.009,.083],0x322d26,20,[.095,0,0]);
    b.oval([0,.146,.002],[.009,.007,.009],0x322d26);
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
  for(const s of [-1,1]){
    const raised=p.pose==='shade' && s===1 || p.pose==='duck' && s===-1;
    const front=p.pose==='hold'?-.19:0;
    const start:Point=[shoulder*s,1.347,.002];
    const elbow:Point=[(shoulder+.044)*s,raised?1.234:1.082,raised?-.237:front*.22+.045];
    const wrist:Point=raised?[.097*s,1.509,-.147]:[(shoulder+.029)*s,.861,front-.037];
    // Rotate the forearm from a vertical rest pose so the gathered cuff stays round.
    for(const [a,d,r0,r1] of [[start,elbow,.081,.069],[elbow,wrist,.069,.05]] as const){
      const dir=new T.Vector3(...d).sub(new T.Vector3(...a)),len=dir.length();
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),dir.normalize());
      b.add(limbOf([0,0,0],[0,-len,0],[[0,r0,r0*1.16,0],[.4,r0*.99,r0*1.09,0],[.86,r1*1.13,r1*1.17,0],[1,r1,r1,0]],
        {cap0:true,cap1:d===elbow,crease:v=>.65+v*.94,seed:p.id+s,seg:27,rings:32}),p.cloth,a,[1,1,1],q);
      if(sport) b.rod(a,d,r0*.99,0x24324b,r1,10);
      if(d===wrist) {
        b.add(new T.CylinderGeometry(.053,.046,.063,16),dark,d,[1,1,1],q);
        for(const g of hand([0,0,0],s,p.pose==='hurry'?.93:.31)) b.add(g,skin,d,[1,1,1],q);
      }
    }
    if(p.pose==='hurry' && s===1) {
      b.box([wrist[0],.57,wrist[2]],[.117,.299,.42],0x482e21);
      b.box([wrist[0],.66,wrist[2]],[.125,.149,.432],0x684331);
      b.box([wrist[0]+.066,.602,wrist[2]],[.012,.041,.068],0x95743e);
      b.wire([[wrist[0],.69,-.12],[wrist[0],.775,-.101],[wrist[0],.775,.03],[wrist[0],.69,.059]],.011,0x443125);
    }
  }
}

export function witnesses(scene:T.Scene) {
  const distantLegs=new Batch();
  const motions=people().map(p=>{
    const close=p.id<=8;
    const root=new T.Group(), torso=new T.Group();
    scene.add(root);root.add(torso);
    root.rotation.y=p.body;
    root.scale.setScalar(p.height/1.71);
    const skin=[0xc98968,0xd29978,0xd9a485,0xe2aa86,0xbe8365][p.id%5];
    const {face,coat,legs}=atDetail(close?1:.39,()=>{
      const coat=new Batch(),legs:Batch[]=[];
      jacket(coat,p,skin,close);
      for(const s of [-1,1]){
        const leg=new Batch();
        const step=p.pose==='hurry'?0:s*.038;
        const g=legOf(s,'trousers',.948,.083,{k:1.11,seed:p.id});
        const pos=g.attributes.position;
        for(let j=0;j<pos.count;j++) pos.setZ(j,pos.getZ(j)+step*(1-pos.getY(j))/.92);
        leg.add(g,p.id%3?0x2e303a:0x334457);
        leg.add(shoe(s*.081,s),0x281f1b,[0,0,step]);
        legs.push(leg);
      }
      return {face:features(p,skin,close),coat,legs};
    });
    const stride:T.Mesh[]=[];
    if(p.pose==='hurry') {
      for(const leg of legs) {
        const m=leg.mesh(root,true);
        m.geometry.translate(0,-.883,0);
        m.position.y=.883;
        stride.push(m);
      }
    } else {
      legs[0].add(legs[1].geometry(),0xffffff);
      if (close) legs[0].mesh(root,true);
      else distantLegs.add(legs[0].geometry(),0xffffff,[p.x,-.15,p.z],root.scale.toArray(),[0,p.body,0]);
    }
    // At a distance the jaw and upper body turn together.
    if (!close) coat.add(face.geometry(),0xffffff,[0,1.585,-.022],[1,1,1],[.14,p.gaze-p.body,0]);
    const jacketMesh=coat.mesh(torso,close);
    jacketMesh.position.y=-.93;
    const headMesh=close?face.mesh(torso,true):new T.Object3D();
    headMesh.position.set(0,.655,-.022);
    torso.position.y=.93;
    return (seconds:number)=>{
      const a=p.id+seconds*1.63;
      const duck=p.pose==='duck'? .43 : p.pose==='hurry'?.118:.023;
      const t=Math.max(0,seconds-2.08-(p.id%4)*.043);
      const startle=(1-Math.exp(-14*t))*Math.exp(-1.72*t);
      const bend=duck+.009*Math.sin(a)+startle*(p.pose==='duck'?.86:.153);
      torso.rotation.x=-bend;
      torso.rotation.z=.028*Math.sin(a*.48);
      headMesh.rotation.x=.145+bend*.6+.032*Math.cos(a)-.22*startle;
      headMesh.rotation.y=p.gaze-p.body+.034*Math.sin(a*.84);
      const walk=p.pose==='hurry'?seconds*.96:0;
      const gait=seconds*tau*.874;
      stride.forEach((m,i)=>{m.rotation.x=(i?-1:1)*.284*Math.cos(gait);});
      if(stride.length) {
        torso.rotation.y=-.122*Math.cos(gait);
        torso.position.y=.93-.026*Math.cos(2*gait);
      }
      root.position.set(p.x-walk*Math.sin(p.body),p.kerb?0:-.15,p.z-walk*Math.cos(p.body));
    };
  });
  distantLegs.mesh(scene);
  return (seconds:number)=>motions.forEach(move=>move(seconds));
}
