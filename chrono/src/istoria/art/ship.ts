import * as T from 'three';
import { Batch, vec, type Exhibit, type XYZ, PI, H, WOOD, VERTICAL, BRASS, IRON, FABRIC, oak, bronze, gold, walnut, ebony, iron, ease } from './tools';

// A shipwright's working model. No name, exact scale, heraldry or claim to
// represent a particular vessel. u runs aft to forward, v from keel to rail.
const X=(u:number)=>-2.74+5.35*u;
const deck=(u:number)=>1.39+.51*(1-u)**5+.19*u**6;
const bottom=(u:number)=>.314+.46*(1-u)**7+.61*u**8;
const breadth=(u:number)=>.75*(.73+.27*Math.max(0,Math.sin(PI*u))**.63)*(.04+.96*(1-u**5)**.76);
function shell(u:number,v:number,side:number):XYZ{
  return [X(u)+(.5-v)*(.21-.3*u),bottom(u)+(deck(u)-bottom(u))*v,
    side*breadth(u)*(.025+.975*Math.sin(PI*v*.63)**.61)];
}
function series(n:number,make:(x:number)=>XYZ){
  return Array.from({length:n+1},(_,i)=>make(i/n));
}
const rope=0x482615, hemp=0xa36e40, tan=0xd19a50;
const offset=(v:XYZ,x:number,y:number,z:number):XYZ=>[v[0]+x,v[1]+y,v[2]+z];

function slip(){
  const k=new Batch();
  // Dovetailed base and wedges stay in place throughout the build.
  k.box([0,.068,0],[5.4,.111,1.64],walnut,WOOD,.046);
  k.box([0,.137,0],[5.28,.033,1.57],gold,BRASS,.012);
  k.box([0,.189,0],[5.16,.088,1.52],oak,WOOD,.02);
  for(let i=0;i<8;i++){
    const u=.107+i*.11,x=X(u);
    k.box([x,.264,0],[.116,.068,1.39],ebony,WOOD,.007);
    for(const s of [-1,1]){
      k.box([x,.38,.576*s],[.098,.174,.112],walnut,VERTICAL);
      k.beam([x,.38,.576*s],shell(u,.51,s),.091,.09,walnut,VERTICAL);
      k.bar([x-.052,.39,s*.576],[x+.052,.39,s*.576],.022,bronze,BRASS,8);
      k.box([x,.093,.814*s],[.12,.059,.024],gold,BRASS);
    }
  }
  k.curve(series(30,u=>shell(u,0,0)),.071,ebony,WOOD,40,8);
  for(const end of [0,1])k.beam(shell(end,0,0),offset(shell(end,1,0),.02,.158,0),.104,.12,walnut,VERTICAL);
  for(let i=0;i<=19;i++){
    const u=i/19;
    for(const s of [-1,1]){
      const rib=(v:number):XYZ=>shell(u,v,s*.924);
      const color=i%2?oak:walnut;
      for(let j=0;j<9;j++){
        const v=j/9, vv=(j+1)/9;
        k.beam(rib(v),rib(vv),.073,.054,color,VERTICAL);
      }
      k.ball(offset(rib(.82),0,0,s*.032),.013,gold,BRASS,[1,1,1],6);
    }
    if(i%2===0)k.beam(shell(u,.952,-.954),shell(u,.952,.954),.051,.058,ebony,WOOD);
  }
  for(const s of [-1,1])k.curve(series(20,u=>shell(u,.997,s*.962)),.036,walnut,WOOD);
  return k;
}

function planks(){
  const bands:Batch[]=[];
  for(let i=0;i<12;i++){
    const k=new Batch(),a=i/12,b=(i+1)/12;
    const shades=[walnut,oak,0xb27337,0xac622c,0xad6228,0xab5f25,0x87502d,
      0x26221f,0xe4aa5c,0xdd9842,0xe2a653,0x24373f];
    for(const s of [-1,1]){
      k.surface((u,v)=>shell(u,a+(b-a)*v,s*1.012),32,3,shades[i],WOOD);
      k.curve(series(20,u=>shell(u,b,s*1.014)),i===6||i===10?.029:.007,
        i===10?gold:ebony,i===10?BRASS:WOOD,38);
      for(let j=0;j<3;j++){
        const u=.125+.32*j+(i%2)*.075;
        k.bar(shell(u,a,s*1.02),shell(u,b,s*1.019),.005,walnut,WOOD,5);
      }
    }
    bands.push(k);
  }
  return bands;
}

function sternLight(k:Batch,x:number,y:number,z:number){
  k.bar([x,y,z],[x,y+.12,z],.024,bronze,BRASS);
  k.bar([x,y+.12,z],[x,y+.275,z],.052,0xffd694,BRASS,8,.073);
  k.lathe([x,y+.275,z],[[0,0],[.097,0],[.092,.024],[.037,.055],[.019,.087],[0,.089]],gold,BRASS,10);
  for(let j=0;j<4;j++){
    const a=H*j,c=Math.cos(a),s=Math.sin(a);
    k.bar([x+.052*c,y+.12,z+.052*s],[x+.073*c,y+.28,z+.073*s],.009,bronze,BRASS,5);
  }
}

function fittings(){
  const k=new Batch();
  k.surface((u,v)=>shell(u,1,v*1.97-.985),30,2,tan,WOOD);
  for(let j=-7;j<=7;j++)k.curve(series(30,u=>shell(u,1.001,j/8)),.006,walnut,WOOD,35,4);
  for(const s of [-1,1]){
    for(let j=0;j<11;j++){
      const u=.111+j*.076, port=shell(u,.79,s*1.017);
      const angle=-Math.atan2(breadth(u+.005)-breadth(u-.005),.0535)*s;
      const twist:XYZ=[0,angle,0];
      k.box(port,[.203,.19,.064],ebony,WOOD,0,twist);
      k.box(offset(port,0,.01,s*.034),[.161,.137,.044],0x130f0c,0,0,twist);
      k.box(offset(port,0,.128,s*.078),[.197,.036,.15],0xaa4525,WOOD,0,[s*-.36,angle,0]);
      k.bar(port,offset(port,0,0,s*.155),.052,iron,IRON,10,.038);
      k.ring(offset(port,0,0,s*.156),.033,.011,bronze,BRASS,undefined,9);
    }
    for(let j=0;j<=26;j++){
      const rail=shell(j/26,1,s);
      k.bar(rail,offset(rail,0,.138,0),.017,walnut,WOOD,6);
    }
    for(const y of [.012,.135]){
      k.curve(series(20,u=>offset(shell(u,1,s),0,y,0)),y>.1?.024:.034,ebony,WOOD,38);
      k.curve(series(20,u=>offset(shell(u,1,s),0,y+.019,s*.01)),.009,gold,BRASS,38);
    }
    // Cathead, ring, crown and palms of the anchor.
    const point=shell(.907,1,s);
    k.beam(point,offset(point,.02,.15,s*.32),.057,.058,walnut,WOOD);
    const eye=offset(point,.02,.087,s*.31),cross=offset(eye,-.22,-.46,0);
    k.ring(eye,.061,.014,iron,IRON,undefined,13);
    k.bar(eye,cross,.027,iron,IRON,8);
    k.curve([offset(cross,-.24,.16,0),offset(cross,-.126,.01,0),cross,
      offset(cross,.14,-.083,0),offset(cross,.27,-.082,0)],.027,iron,IRON,13);
    k.beam(offset(eye,-.04,-.071,-.113),offset(eye,-.04,-.071,.113),.034,.041,ebony,WOOD);
  }
  // Round tuck and transom lights.
  k.surface((u,v)=>shell(0,v,2*u-1),2,14,ebony,WOOD);
  for(let j=0;j<5;j++){
    const z=(j-2)*.175;
    k.box([-2.844,1.685,z],[.028,.25,.15],0x405669,IRON,0,[0,0,.14]);
    for(const dz of [-.079,0,.079])k.box([-2.867,1.685,z+dz],[.023,.261,.014],gold,BRASS,0,[0,0,.14]);
  }
  for(const y of [1.55,1.68,1.814,1.906])k.box([-2.87-(y-1.69)*.131,y,0],[.06,.03,.982],gold,BRASS);
  for(const z of [-.39,0,.39])sternLight(k,-2.855,1.91,z);
  for(const [x,w] of [[.43,.36],[-.71,.42],[1.02,.28]]){
    k.box([x,1.43,0],[w,.104,.48],walnut,WOOD,.015);
    k.box([x,1.484,0],[w-.053,.01,.42],ebony,WOOD);
    for(let i=0;i<5;i++)k.box([x-w*.36+i*w*.18,1.501,0],[.014,.015,.421],oak,WOOD);
    for(let i=0;i<6;i++)k.box([x,1.502,-.2+.08*i],[w-.03,.014,.012],oak,WOOD);
  }
  return k;
}

const mastSet=[
  {u:.184,h:2.78,b:.86,sails:2},
  {u:.492,h:4.05,b:1.28,sails:3},
  {u:.779,h:3.55,b:1.11,sails:3},
];
const leaning=(h:number)=>-.044*h;
const mastPoint=(u:number,h:number):XYZ=>[X(u)+leaning(h),deck(u)+h,0];
const yardAt=(u:number,h:number,z:number):XYZ=>offset(mastPoint(u,h),.064+.563*z,0,z);
function spars(){
  const k=new Batch();
  for(const {u,h,b,sails} of mastSet){
    k.bar(mastPoint(u,-.07),mastPoint(u,h),.062,oak,VERTICAL,16,.021);
    for(const ratio of [0,.035,.074,.12,.476,.495,.52,.76,.788,.987]){
      const t=h*ratio;
      k.bar(mastPoint(u,t),mastPoint(u,t+.028),.072-.038*ratio,ebony,WOOD,12);
    }
    k.lathe(mastPoint(u,.493*h),[[0,0],[.075,0],[.175,.046],[.176,.085],[.074,.069],[0,.067]],walnut,WOOD,16);
    for(const s of [-1,1]){
      const shroud=(x:number,y:number)=>{
        const low=offset(shell(u+(x-.5)*.081,1,s),0,-.05,.039*s);
        const high=offset(mastPoint(u,.491*h),.212*(x-.5),0,.12*s);
        return vec(low).lerp(vec(high),y).toArray() as XYZ;
      };
      for(let j=0;j<=4;j++){
        const a=shroud(j/4,0);
        k.bar(a,shroud(j/4,1),.009,rope,0,4);
        k.ball(a,.035,ebony,WOOD,[1,1,.8],7);
      }
      for(let j=0;j<14;j++){
        const t=.096+j*.061;
        k.bar(shroud(0,t),shroud(1,t),.0054,hemp,0,4);
      }
      k.bar(shroud(.06,1),offset(mastPoint(u,h*.774),0,0,.024*s),.008,hemp,0,5);
      k.bar(shroud(.96,1),offset(mastPoint(u,h*.79),0,0,.024*s),.008,hemp,0,5);
      k.bar(mastPoint(u,h*.935),shell(Math.max(.01,u-.157),1,s),.0065,rope,0,5);
    }
    for(let j=0;j<sails;j++){
      const width=b*(1-.212*j),height=[.46,.747,.935][j]*h;
      k.bar(yardAt(u,height,-width),yardAt(u,height,width),.031-.005*j,walnut,WOOD,12);
      for(const s of [-1,1]){
        const end=yardAt(u,height,s*width);
        k.bar(end,offset(end,-s*.045,0,-s*.078),.033,bronze,BRASS,8);
        k.bar(end,mastPoint(u,h*[.618,.848,.994][j]),.0065,rope,0,4);
        if(j===0)k.bar(end,shell(u-.083,1,s),.007,hemp,0,5);
        if(j>0)k.bar(end,yardAt(u,h*[.46,.747][j-1],s*(width+.174)),.006,hemp,0,5);
      }
    }
    k.ball(mastPoint(u,h+.016),.041,gold,BRASS);
  }
  const beak:XYZ=[3.69,2.27,0];
  k.bar([2.24,1.484,0],beak,.058,oak,WOOD,14,.026);
  for(const s of [-1,1])k.bar(beak,shell(.87,.98,s),.009,rope,0,5);
  k.bar(beak,shell(.988,.09,0),.016,hemp,0,6);
  for(const t of [.53,.781,.95])k.bar(offset(beak,(t-.95)*1.8,(t-.95)*1.08,0),mastPoint(.779,3.55*t),.008,rope,0,5);
  for(let j=0;j<2;j++){
    const a=mastSet[j],b=mastSet[j+1];
    for(const t of [.5,.77,.952]){
      const left=mastPoint(a.u,a.h*t),right=mastPoint(b.u,b.h*(t-.215));
      k.curve([left,offset(vec(left).lerp(vec(right),.5).toArray(),0,-.063,0),right],.008,hemp,0,9,5);
    }
  }
  return k;
}

function cloth(){
  const panels:{batch:Batch;at:number}[]=[];
  for(const {u,h,b,sails} of mastSet){
    for(let j=0;j<sails;j++){
      const k=new Batch();
      const w=b*(1-.212*j),height=[.46,.747,.935][j]*h;
      const fall=h*[.328,.232,.143][j];
      panels.push({batch:k,at:deck(u)+height});
      function canvas(a:number,t:number):XYZ{
        const z=(a*2-1)*w*(.944+.13*t),bulge=Math.sin(PI*t)*(.12+.118*Math.sin(PI*a))*(1-.206*j);
        const hem=Math.sin(PI*a)*(.047-.14*t)*t;
        return offset(yardAt(u,height,z),.015+bulge+.025*t+.008*Math.sin(43*a),-t*fall-hem-.012,0);
      }
      k.surface(canvas,22,10,j===2?0xfcf0cf:j===1?0xf5dfb8:0xe8c893,FABRIC);
      for(let a=1;a<8;a++)k.curve(series(9,t=>offset(canvas(a/8,t),.005,0,0)),.004,0xc9a978,FABRIC,10,4);
      for(const a of [0,1])k.curve(series(12,t=>canvas(a,t)),.009,hemp,FABRIC,12,5);
      k.curve(series(17,a=>canvas(a,1)),.0085,tan,FABRIC,17,4);
    }
  }
  const k=new Batch(),head=mastPoint(.779,3.55*.95);
  const stay=(u:number,v:number):XYZ=>[
    head[0]+(1-v)*(.19+2.215*u)+.094*Math.sin(v*PI)*(1-u),
    head[1]-(1-v)*((head[1]-2.27)*u+(head[1]-2.15)*(1-u)),
    .016+.225*Math.sin(u*PI)*Math.sin((v*.74+.25)*PI)*(1-v)];
  k.surface(stay,11,13,0xffe9bd,FABRIC);
  k.curve(series(10,t=>stay(t,0)),.011,hemp,FABRIC,12,5);
  k.curve(series(12,t=>stay(1,t)),.009,hemp,FABRIC,13,5);
  k.bar(stay(0,0),mastPoint(.779,.345),.008,hemp,0,5);
  k.bar(stay(1,0),[3.69,2.27,0],.008,hemp,0,5);
  panels.push({batch:k,at:head[1]});
  const flags=new Batch();
  // Two narrow undecorated pennants. No reconstructed coat of arms.
  flags.surface((u,v)=>[-.222-u*.916,5.451-v*.139*(1-u)-.089*u+.057*Math.sin(u*7),.128*Math.sin(9*u)],24,2,0xcc3a1e,FABRIC);
  panels.push({batch:flags,at:5.45});
  return panels;
}

export function ship(mat:T.Material):Exhibit{
  const root=new T.Group(),hull=slip().object(mat),deckhouse=fittings().object(mat);
  const sides=planks().map(b=>b.object(mat));
  const rig=spars().object(mat),sails=cloth().map(({batch,at})=>({cloth:batch.object(mat),at}));
  root.add(hull,...sides,deckhouse,rig,...sails.map(s=>s.cloth));
  return {root,yaw:-.473,pitch:.239,footprint:[3.12,.94],
    pose(q){
      sides.forEach((side,i)=>{
        const a=ease(.062*i,.062*i+.242,q);
        side.visible=a>0;side.position.y=-.18*(1-a);
      });
      const d=ease(.58,1,q);
      deckhouse.visible=d>0;
      deckhouse.position.y=(1-d)*.36;
      const m=ease(1,2,q);
      rig.visible=m>0;rig.scale.y=.0001+.9999*m;rig.position.y=1.43*(1-m);
      sails.forEach(({cloth,at},i)=>{
        const delay=i<8?i*.023:.178;
        const f=ease(2+delay,2.806+delay,q);
        cloth.visible=f>.001;
        // The sail stays tied to its yard as the fall of the cloth increases.
        cloth.position.y=at*(1-f);cloth.scale.y=f;
      });
    },
  };
}
