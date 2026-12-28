import * as T from 'three';
import type { Wardrobe } from '../courier/skins';
import { dice } from '../courier/air';
import { Batch } from './work';
import { ease, track } from './route';

// The small wooden crossing spans a drainage channel on the approach.
// It is distinct from the town bridge seen through the service gate.
export function approach(root:T.Group, assets:Wardrobe) {
  const earth=new Batch(true), board=new Batch(true), iron=new Batch(), rnd=dice(2145);
  const wood=new T.MeshStandardMaterial({map:assets.maps.bark,vertexColors:true,roughness:.95,color:new T.Color(1.64,1.57,1.52)});
  const dye=()=>[0x765339,0x926548,0x6a513f,0x634736,0x7c604a][Math.floor(rnd()*5)];
  earth.box([0,-.152,29],[15,.3,31],0x553623);
  for(let i=0;i<180;i++){
    const x=(i%2?-1:1)*(2.97+4*rnd());
    earth.oval([x,.01,15+24*rnd()],[.32+.64*rnd(),.16*rnd(),.53],rnd()>.45?0x393b25:0x514431);
  }
  for(let i=0;i<29;i++){
    const z=18.45+i*.254;
    board.box([.94+.08*rnd(),.048+.015*rnd(),z],[5.31+.24*rnd(),.099,.242],dye(),[.017*rnd(),.007*rnd(),.003*rnd()]);
    for(const x of [-1.31,3.18]) iron.oval([x,.108,z],[.022,.008,.022],0x1f1917);
  }
  for(const s of [-1,1]) {
    const x=.94+s*2.55;
    for(let i=0;i<=5;i++) board.stick([x,0,18.5+1.38*i],[x+.041*s,1.16+.044*rnd(),18.5+1.38*i],.094,dye());
    for(const h of [.44,1.013]) board.stick([x,h,18.4],[x,h+.05,25.52],.068,dye());
    for(let i=0;i<110;i++){
      const z=14.54+i*.211, x=s*(3.04+.004*(z-15)**2)+.086*(z-15);
      const h=1.92+.31*rnd();
      board.box([x,h/2,z],[.106,h,.207],dye(),[.011*rnd(),.018*rnd(),.04*rnd()-.02]);
      if(!(i%23))board.stick([x,0,z],[x+.1,2.56,z],.141,0x423328);
    }
    for(let i=0;i<4;i++){
      const z=17.5+i*6.64, x=s*6.622+1.4,h=3.1+1.12*rnd();
      for(let j=0;j<h/.244;j++)board.stick([x,.11+j*.244,z-2.92],[x,.11+j*.244,z+2.92],.144,dye(),.133);
      board.box([x+2.76*s,h+.84,z],[6.81,.31,6.63],0x43342b,[0,0,.29*s]);
      const a=x-.15*s;
      for(let j=0;j<3;j++){
        board.box([a,1.94,z+j-1],[.074,1.11,.87],0x39261c);
        for(const k of [-1,1])iron.box([a-.05*s,1.98,z+j-1+.182*k],[.038,.78,.338],i===1?0xbd7844:0x29323b);
        board.box([a-.107*s,2,z+j-1],[.078,.04,.871],0x493127);
      }
    }
    for(let i=0;i<61;i++) {
      const x=s*(2.58+i*.216);
      board.box([x,1,14.69],[.21,2+.24*rnd(),.117],dye());
    }
    board.stick([s*2.464,0,14.75],[s*2.464,3.33,14.75],.181,0x59412e);
    board.stick([s*2.464,2.11,14.79],[s*1.69,3.14,14.79],.078,0x4e392d);
  }
  board.box([0,3.209,14.75],[5.47,.237,.42],0x583c2a);
  board.box([0,3.48,14.74],[5.98,.18,1.14],0x412d20,[.18,0,0]);
  // Close the lane behind the stable with roofs descending to the river.
  for(let i=0;i<10;i++){
    const z=-19+6.41*i,x=21+3*rnd(),h=3.4+2.2*rnd();
    board.box([x,h*.5,z],[7,h,6.1],dye());
    for(const s of [-1,1])board.box([x+1.83*s,h+.59,z],[4.38,.21,6.74],0x433a31,[0,0,-.39*s]);
    for(let j=-1;j<2;j++)iron.box([x-3.52,h-1.38,z+j*1.52],[.085,1.21,.81],j===0?0xd78341:0x29232a);
  }
  for(let i=0;i<56;i++) {
    const z=-5.7+i*.171;
    board.box([16.36,.95,z],[.092,1.87+.2*rnd(),.167],dye());
    const x=8.75+i*.149;
    board.box([x,.927,-5.64],[.145,1.85+.22*rnd(),.115],dye());
  }
  for(let i=0;i<6;i++) {
    const x=9.49+i*1.21;
    for(let j=0;j<11;j++) board.stick([x,2.45,-3.21+j*.64],[x+1.21,2.45,-3.21+j*.64],.088,dye());
    board.box([x,2.82,.1],[1.25,.156,7.69],dye(),[.073,0,0]);
    board.box([x,2.53,3.57],[1.26,.234,.179],0x4b3524);
  }
  for(let j=0;j<14;j++)board.stick([14.4,.184*j,-3.11],[14.4,.184*j,3.73],.108,dye());
  for(let j=0;j<4;j++){
    const x=9.27+2.09*j;
    board.stick([x,0,3.41],[x,2.611,3.41],.113,0x513723);
    board.stick([x,1.677,3.41],[x+.55,2.55,3.41],.064,dye());
  }
  const leaves=[-1,1].map(s=>{
    const b=new Batch(true);
    for(let i=0;i<14;i++){
      const h=2.537+rnd()*.084;
      b.box([-s*(.08+i*.162),h/2,0],[.158,h,.084],dye(),[0,.03*rnd(),.003*rnd()]);
    }
    b.stick([-s*.063,.31,.069],[-s*2.19,2.31,.069],.087,0x4d3729);
    for(const h of [.255,1.39,2.36]){
      b.box([-1.126*s,h,.071],[2.32,.121,.086],0x573f31);
      b.box([-.52*s,h,.12],[1.05,.054,.027],0x201c18);
      for(let i=0;i<6;i++)b.oval([-s*(.077+.39*i),h,.135],[.024,.027,.018],0x382c21);
    }
    const leaf=b.finish(root,wood,false);
    leaf.position.set(s*2.333,.02,14.742);
    return leaf;
  });
  const dirt=new T.MeshStandardMaterial({vertexColors:true,map:assets.maps.earth,normalMap:assets.maps['earth-NR'],normalScale:new T.Vector2(.25,.25),roughness:.81});
  const trail=earth.finish(root,dirt,false);
  const p=trail.geometry.attributes.position,uv=trail.geometry.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*.44,p.getZ(i)*.44);
  board.finish(root,wood,false);iron.finish(root,undefined,false);

  // Curtain folds bunch against the jamb. A dark profile appears behind it.
  const folds=new Batch(), silhouette=new Batch();
  for(let i=0;i<20;i++){
    folds.box([.018+i*.038,0,.036*Math.cos(.96*i)],[.043,.795,.035],i%3===0?0x735640:0x9d7351);
  }
  const cloth=folds.finish(root,undefined,false);
  cloth.position.set(-2.586,1.643,-5.431);
  silhouette.oval([0,0,0],[.08,.119,.077],0x513224);
  silhouette.oval([0,-.239,0],[.17,.198,.082],0x433b29);
  const watcher=silhouette.finish(root,undefined,false);
  return (t:number)=>{
    leaves[0].rotation.y=.537+.894*ease(5.26,8.84,t);
    leaves[1].rotation.y=-.424-.96*ease(5.94,9.41,t);
    cloth.scale.x=track(t,[[8,1],[12,.93],[14.3,.29],[16,.085],[17,.013]]);
    watcher.position.set(-2.04-.174*ease(13,15,t),1.771,-5.425);
    watcher.visible=t>12.91 && t<17.4;
    watcher.scale.setScalar(ease(12.91,14.1,t)*(1-ease(16.2,17.4,t)));
  };
}
