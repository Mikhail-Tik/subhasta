import * as T from 'three';
import { surface } from '../room/figure';
import { Batch, tau, tint, type Point } from './forms';

const skin=0xc69076, crease=0xb18069;
const up=new T.Vector3(0,0,1);

// Cross-sections perpendicular to the phalanx. The lateral ridge and
// flattened pads are continuous, including across the bent joints.
function digit(b:Batch,path:Point[],r:number,thumb=false){
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
  const centre=new T.Vector3(),axis=new T.Vector3(),width=new T.Vector3(),out=new T.Vector3();
  const bell=(v:number,m:number,w:number)=>Math.exp(-(((v-m)/w)**2));
  function at(u:number,v:number,extra=0):Point{
    curve.getPoint(v,centre);curve.getTangent(v,axis);
    width.crossVectors(axis,up).normalize();
    out.crossVectors(width,axis);
    const q=r*(1-v*.28+.116*bell(v,.4,.092)+.094*bell(v,.698,.062)+.11*bell(v,.89,.088))
      *Math.sqrt(1-Math.max(0,(v-.87)/.13)**2)+extra;
    const a=u*tau;
    centre.addScaledVector(width,q*Math.cos(a)).addScaledVector(out,q*Math.sin(a)*.83);
    return centre.toArray() as Point;
  }
  b.add(surface(18,25,at,(_,v)=>.93+.065*bell(v,.44,.16)-.14*bell(v,.69,.026)),skin);
  for(const y of [.395,.438,.662,.694]){
    const line=Array.from({length:9},(_,i)=>at(.115+i*.032,y+Math.sin(i*.39)*.021,.0001));
    b.wire(line,thumb?.00022:.00015,crease,9,4);
  }
  // The nail follows the last phalanx, with a narrow free edge.
  function nail(u:number,v:number):Point{
    return at(.25+(u-.5)*.243*(1-.42*Math.pow(2*v-1,4)),.758+.183*v+.02*Math.sin(Math.PI*u),.00058);
  }
  b.add(surface(10,8,nail,(u,v)=>v>.82?1.18:.89+.12*Math.sin(u*Math.PI),{open:true}),0xdfa991);
}

// One palm nearer the camera than the other. The radio rests on the fingers,
// a corner of paper pinches between pads, the right thumb draws out a note.
export function grip(b:Batch,i:number,w:number,h:number,coat:number) {
  const money=i===4,radio=i===1;
  for(const s of [-1,1]){
    const pick=money&&s>0;
    const x=s*w/2+(pick?-.009:0);
    const y=pick?.014:money?-.086:radio?-.026+s*.012:-h/2+(s<0?.077:.034);
    const z=radio?.032:money&&!pick?.017:.008;
    const point=(a:number,d:number,k:number):Point=>[x+s*a,y+d,k];
    // Thenar mound, metacarpals and the narrower heel of the hand.
    b.add(surface(24,22,(u,v)=>{
      const a=u*tau,k=Math.sin(Math.PI*v)**.41;
      return point(.012+.047*v+.037*k*Math.cos(a),.028-.132*v,
        -.021+v*.024+(.021+.01*v)*Math.sin(a)*k);
    },(u,v)=>.88+.128*Math.sin(u*11+v*3)**2),skin);
    for(let j=0;j<4;j++){
      const t=.029-j*.018,d=radio?-.035:pick?-.012:-.016;
      const reach=[.051,.057,.049,.036][j]-(pick?.012:0);
      digit(b,[point(.039,t-.041,-.019),point(.023,t-.019,d-.009),
        point(-.003,t-.007,d-.012),point(-reach*.67,t,d-.008),point(-reach,t-.004,d)],
        .00996-.00052*j);
    }
    b.oval(point(.021,-.036,-.004),[.034,.049,.029],skin,24,[.03,0,-s*.28]);
    const reach=radio?.024:pick?.033:i===3?.037:.03;
    const tip=radio?.014:pick?.023:s<0?.032:.024;
    digit(b,[point(.032,-.055,.004),point(.023,-.029,z+.003),point(.015,-.011,z+.011),
      point(-.003,.004,z+.013),point(-reach*.68,tip*.74,z+.009),point(-reach,tip,z+.008)],.0136,true);
    // The cuff is turned under. Use a ring in the sleeve's own plane so
    // neither the wrist nor a sawtooth gap is visible on rotation.
    const down=new T.Vector3(s*.41,-.72,.54).normalize();
    const across=new T.Vector3().crossVectors(down,up).normalize();
    const radial=new T.Vector3().crossVectors(across,down);
    const origin=new T.Vector3(...point(.05,-.079,-.003));
    const section=(u:number,v:number,r:number):Point=>{
      const a=u*tau,rough=1+.04*Math.cos(5*a+v*17)+.016*Math.sin(a*8-v*14);
      return origin.clone().addScaledVector(down,v).addScaledVector(across,r*rough*Math.cos(a))
        .addScaledVector(radial,r*rough*.88*Math.sin(a)).toArray() as Point;
    };
    b.add(surface(42,16,(u,v)=>section(u,v*.353,.051+.047*Math.sqrt(v)+.002*Math.sin(39*v+u*tau)),
      (u,v)=>.77+.13*Math.cos(5*u*tau+v*17)+.063*Math.sin(18*v)),coat);
    b.add(surface(72,10,(u,v)=>section(u,-.014+v*.044,.043+.01*v+.003*Math.sin(v*Math.PI)),
      (u,v)=>.92+.16*Math.cos(33*tau*u)-.21*Math.sin(5*v)),tint(coat,.58));
    b.add(surface(48,6,(u,v)=>section(u,-.014-.003*Math.sin(v*Math.PI),.043-.018*v)),tint(coat,.42));
    for(const d of [.028,.031])b.add(surface(48,2,(u,v)=>section(u,d+.001*v,.063)),tint(coat,1.2));
  }
}
