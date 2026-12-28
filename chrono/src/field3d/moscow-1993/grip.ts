import * as T from 'three';
import { surface } from '../room/figure';
import { Batch, tau, tint, type Point } from './forms';

const skin=0xc0937c;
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
    const mound=thumb?1.08*bell(v,.144,.219)+.15*bell(v,.06,.32):0;
    const q=r*(1-v*.26+mound+.115*bell(v,.48,.074)+.118*bell(v,.734,.057)+.082*bell(v,.9,.072))
      *Math.sqrt(1-Math.max(0,(v-.87)/.13)**2)+extra;
    const a=u*tau;
    centre.addScaledVector(width,q*Math.cos(a)).addScaledVector(out,q*Math.sin(a)*(.83-.19*mound));
    return centre.toArray() as Point;
  }
  b.add(surface(22,thumb?88:22,at,(u,v)=>{
    // The creases follow the skin without introducing raised edges.
    const bend=v-.018*Math.sin(12*u+.53);
    const wrinkles=bell(bend,.447,.009)+.63*bell(bend,.469,.01)
      +bell(bend,.707,.008)+.55*bell(bend,.736,.009);
    return .93+.074*bell(v,.44,.16)-.26*wrinkles*bell(u,.255,.14);
  }),skin);
  // The nail follows the last phalanx, with a narrow free edge.
  function nail(u:number,v:number):Point{
    return at(.25+(u-.5)*.243*(1-.42*Math.pow(2*v-1,4)),.772+.168*v+.013*Math.sin(Math.PI*u),.0004);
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
      return point(.018+.043*v+.029*k*Math.cos(a),.025-.132*v,
        -.027+v*.031+(.019+.012*v)*Math.sin(a)*k);
    },(u,v)=>.88+.128*Math.sin(u*11+v*3)**2),skin);
    for(let j=0;j<4;j++){
      const t=.029-j*.018,d=radio?-.035:pick?-.012:-.016;
      const reach=[.051,.057,.049,.036][j]-(pick?.012:0);
      digit(b,[point(.039,t-.041,-.019),point(.023,t-.019,d-.009),
        point(-.003,t-.007,d-.012),point(-reach*.67,t,d-.008),point(-reach,t-.004,d)],
        .00996-.00052*j);
    }
    const reach=radio?.024:pick?.033:i===3?.037:.03;
    const tip=radio?.014:pick?.023:s<0?.032:.024;
    digit(b,[point(.048,-.082,.001),point(.039,-.061,z*.37),point(.031,-.037,z*.78+.003),
      point(.021,-.017,z+.009),point(.009,-.005,z+.013),point(-reach*.45,.008,z+.012),
      point(-reach*.84,tip*.76,z+.009),point(-reach,tip,z+.007)],.0139,true);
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
    for(const d of [.028,.031])b.add(surface(48,2,(u,v)=>section(u,d+.0015*v,.066)),tint(coat,1.56));
  }
}
