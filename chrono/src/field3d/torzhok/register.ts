import * as T from 'three';
import { Batch } from './work';
import { carried,grasp } from './gesture';
import { grip, type Walker } from './people';
import type { Reaction } from './news';
import { reach } from './reach';
import { ease, mix, track } from './route';

export function leafOfBook(){
  const leaf=new T.PlaneGeometry(.323,.217,14,22);
  const page=new T.Mesh(leaf,new T.MeshStandardMaterial({color:0xe0c8a0,roughness:.96,side:T.DoubleSide}));
  // The room becomes visible half a second before the keeper starts
  // moving. A bound taken then would enclose the undeformed plane at
  // the world origin. Enclose the complete arc above the book instead.
  leaf.boundingSphere=new T.Sphere(new T.Vector3(-1.72,1.21,-7.5),.309);
  page.visible=false;
  function flip(t:number) {
    const turn=ease(61.49,63.27,t);
    // Pick up the corner from the printed page. Tuck the last edge
    // under the other side instead of flashing a blank rectangle.
    page.visible=turn>0&&turn<1;
    if(!page.visible)return false;
    const fold=leaf.attributes.position;
    const high=Math.sin(Math.PI*turn);
    for(let i=0;i<fold.count;i++){
      const f=(i%15)/14,h=Math.floor(i/15)/22;
      const angle=Math.PI*turn+high*(.76*(f-.49)+.27*(1-h));
      const curl=.021*h*h*high;
      fold.setXYZ(i,-1.882+.323*f,1.1+.21*h*Math.sin(angle)+.002*high,
        -7.5+.215*h*Math.cos(angle)+curl);
    }
    fold.needsUpdate=true;
    leaf.computeVertexNormals();
    return true;
  }
  return {page,flip};
}

// The original book, the warrant and both candles remain F-45 objects.
// The only extra leaf is the one being turned, hinged on the binding.
export function register(room:T.Group,scene:T.Scene,master:Walker,quill:T.Mesh){
  const paper=scene.getObjectByName('podorozhnaya')!;
  const home=paper.position.clone(),rest=paper.rotation.y;
  const {page,flip}=leafOfBook();
  room.add(page);
  const tool=new Batch(),steel=0x645749;
  for(const s of [-1,1]){
    tool.add(new T.TorusGeometry(.019,.003,7,18).rotateX(1.57),steel,[-.237,0,.019*s]);
    tool.stick([-.222,0,.021*s],[-.084,.001,-.003*s],.0036,steel);
    tool.box([-.045,0,-.007*s],[.094,.009,.012],steel,[0,-s*.14,0]);
  }
  tool.box([-.036,.006,.017],[.041,.022,.026],0x443728);
  const scissors=tool.finish(room,undefined,false);
  const soot=new Batch();
  soot.oval([0,0,0],[.004,.008,.005],0x26180d);
  const snuff=soot.finish(room,undefined,false);
  const v=new T.Vector3(),nib=v.clone(),ink=new T.Vector3(-1.704,1.166,-7.921);
  const palm=carried(master,'handR'),other=carried(master,'handL');
  const trace=new Batch();
  // Irregular groups of short ink strokes following the nib, not a
  // transcription of a particular name or an archival entry.
  const path=(v:T.Vector3,u:number)=>{
    const phase=u*117;
    return v.set(-1.792+.0055*Math.sin(phase)+.002*Math.sin(phase*3),1.1068,
      -7.305-.17*u-.0038*Math.cos(phase));
  };
  for(let j=0;j<206;j++){
    const pt=path(v,j/206);
    if((j>39&&j<49)||(j>128&&j<143))continue;
    trace.stick([pt.x,pt.y,pt.z],path(v,(j+1)/206).toArray(),.0011,0x2e1d12,.00094,4);
  }
  const line=trace.finish(room,undefined,false), count=line.geometry.index!.count;
  // F-45 builds both lights into one geometry and swaps in its lit
  // version at entry. Move the left stem, its wick and the rendered flame
  // together. The other candlestick remains planted.
  const sticks=scene.getObjectByName('candles') as T.Mesh<T.BufferGeometry>;
  const fist=grasp(master,'R'),closeLeft=grasp(master,'L');
  const delta=new T.Vector3(),stem=delta.clone();
  let moved=false,lit:T.BufferGeometry|undefined,homeStem:Float32Array;
  const reset=new T.Vector3();
  quill.geometry.translate(-ink.x,-ink.y,-ink.z);
  return (t:number,news:Reaction)=>{
    if(t<49)return;
    // She has pushed the warrant across the table. The keeper lifts its
    // corner to read the seal before turning back to the last entry.
    const across=ease(57.94,59.14,t)-ease(61.51,62.46,t);
    const read=ease(59.64,60.18,t)-ease(60.79,61.43,t);
    const hold=ease(59.46,60.02,t)-ease(61.14,61.83,t);
    paper.position.copy(home).lerp(v.set(-1.751,1.114,-7.203),across);
    paper.position.y+=.238*read;
    paper.rotation.set(-.18*read,rest-.433*across,-.78*read,'YXZ');
    if(hold>0){
      reach(master,'R',v.copy(paper.position).add(reset.set(-.139,.037,-.004)),hold);
      grip(master,'R',.64*hold);
      palm(v,-.206,.718,.012);
      paper.position.lerp(v.add(reset.set(.071,-.028,-.013)),read);
    }
    if(flip(t)){
      const fold=page.geometry.attributes.position;
      // Pinch the fore-edge and let go before reaching for the pen.
      const pinch=ease(61.49,61.78,t)-ease(62.84,63.27,t);
      grip(master,'R',.14+.484*pinch);
      reach(master,'R',v.fromBufferAttribute(fold,15*20+6).add(reset.set(-.052,.033,-.006)),pinch);
    }
    const trim=ease(56.97,58.22,t)-ease(59.28,60.55,t);
    const brace=ease(55.79,56.63,t)-ease(59.41,59.91,t);
    const draw=ease(56.65,57.66,t)-ease(58.986,59.53,t);
    if(lit!==sticks.geometry){
      lit=sticks.geometry;
      homeStem=new Float32Array(lit.attributes.position.array);
    }
    const bob=.063*Math.sin(Math.PI*draw)+.019*draw;
    delta.set(-.282*draw,bob,.156*draw);
    const stems=lit.attributes.position;
    if(draw||moved){
      for(let j=0;j<stems.count;j++){
        const x=homeStem[3*j];
        if(x<0)stems.setXYZ(j,x+delta.x,homeStem[3*j+1]+delta.y,homeStem[3*j+2]+delta.z);
      }
      stems.needsUpdate=true;
      moved=draw>0;
    }
    if(brace){
      stem.copy(sticks.position).add(v.set(-.11,.086,.01)).add(delta);
      fist(stem,brace,.29+.83*brace);
    }
    const clip=ease(58.63,58.91,t),up=Math.sin(Math.PI*trim);
    scissors.position.set(-1.997+.531*trim,1.112+.333*trim+.058*up,-7.916+.169*trim);
    scissors.position.addScaledVector(delta,trim);
    scissors.rotation.set(.48*clip,-.14-.14*trim,.96*(1-trim), 'YXZ');
    if(trim>0){
      closeLeft(scissors.localToWorld(v.set(-.226,.016,-.012)),trim,.5+.28*trim);
      grip(master,'L',.5+.28*trim);
      other(v,.206,.718,.012);
      scissors.position.lerp(v.add(reset.set(.22,-.013,.018)),Math.sin(trim*Math.PI));
    }
    snuff.position.set(-1.461,1.453,-7.749).add(delta).lerp(scissors.position,clip);
    snuff.visible=t<60.53;
    const at=news.desk;
    // The answer that ends the second question arrests the nib wherever
    // it is. Turn towards the hall only after putting the pen down.
    const stop=Number.isFinite(news.battle)?Math.max(0,news.battle):0;
    const u=Number.isFinite(at)?Math.max(0,at-stop):0;
    const onset=ease(63.06,64,t),pick=ease(.02,1.38,u);
    const put=Math.max(ease(-.68,.29,news.call),ease(64,64.62,t));
    const writing=track(u,[[0,0],[1.49,0],[4.86,.29],[5.74,.29],[8.53,.635],[8.99,.66],[14,.964],[15.75,1]]);
    const lift=.096*Math.sin(Math.PI*pick)+.081*Math.sin(Math.PI*put)+.003*pick*(1-put)*(.5+.5*Math.sin(13*u));
    const inAir=pick*(1-put);
    nib.copy(ink).lerp(path(v,writing),inAir);
    nib.y+=lift+.004*(ease(.02,.47,news.battle)-ease(.5,1.31,news.battle));
    quill.position.copy(nib);
    quill.rotation.set(.52*inAir,.59*inAir,inAir*(.93+.076*Math.sin(u*12.2)));
    line.geometry.setDrawRange(0,3*Math.floor(count*writing/3));
    line.visible=writing>0;
    const take=onset*(1-put);
    // The left hand dips the quill. The two hands meet over the binding.
    const pass=ease(.6,1.19,u);
    if(take>0){
      const through=4*pass*(1-pass);
      nib.add(v.set(-.117,.077,.035));
      reach(master,'L',nib,take*(1-pass+.26*through));
      reach(master,'R',nib,take*pass);
      grip(master,'L',mix(.36,.92,take*(1-pass)));
      grip(master,'R',mix(.31,1.01,take*pass));
      if(pass>.5){
        palm(v,-.206,.718,.012);
        quill.position.x+=T.MathUtils.clamp(v.x+.069-quill.position.x,-.038,.038)*through;
      }
    }
  };
}
