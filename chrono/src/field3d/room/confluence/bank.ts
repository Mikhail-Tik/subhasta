import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { surface } from '../figure';
import { noise2, rng, smooth } from '../wind';
import { Batch, colour, solid, tau, type Point } from './batch';

const {sin,cos,abs} = Math;

/** A raised sheer, the thickness of the hollowed timber at the gunwale, plank,
 *  thwarts, tholes and an oar. The shape of the dugout is conjectural. */
function dugout(b: Batch, length: number, width: number) {
  const hull = (u:number,v:number):Point => {
    const z=2*u-1, a=v*Math.PI, beam=width*(1-abs(z)**2.3)**.65+.014;
    return [beam*cos(a),.41+.27*z*z-.67*sin(a),z*length];
  };
  b.add(surface(38,22,hull,(_,v)=> .57+.38*abs(cos(v*Math.PI)),{open:true}),0x825333);
  b.add(surface(38,22,(u,v)=>{
    const [x,y,z]=hull(u,v);
    return [x*.88,y+.115*sin(v*Math.PI),z*.99];
  },()=>1,{open:true}),0x432919);
  for(const side of [0,1]) {
    for(let j=0;j<21;j++) {
      const a=hull(j/21,side), c=hull((j+1)/21,side);
      b.rod(a,c,.042,.042,0x9a7450);
      const [x,y,z]=a, [p,q,l]=c;
      b.rod([x*.97,y-.123,z],[p*.97,q-.123,l],.018,.018,0x49311f,4);
    }
    for(const k of [-1,1]) {
      const x=width*(side?-1:1)*.945;
      b.rod([x,.39,k*.67],[x,.56,k*.67],.028,.023,0x977554);
    }
  }
  for(let j=-1;j<=1;j++) b.box(0,.29,j*.4*length,width*(j?1.78:1.91),.053,.23,0x9d7852);
  b.rod([-.32,.51,-1.85],[.47,.46,1.77],.036,.029,0xbe9058);
  b.oval([-.29,.505,-1.59],[.093,.029,.38],0x926641);
}

export function bank(data:RoomScene, group:THREE.Group) {
  const b = new Batch(), r = rng(6496);
  const boats = data.clutter!.find(c=>c.kind==='boat')!;
  for (const [x,z,a=0,y=0] of boats.at) {
    b.place(x,y+(x<0?.21:0),z,a*Math.PI/180);
    dugout(b,2.23+r()*.57,.51+r()*.16);
  }
  b.place(0,0,0);
  // A low shelf visible under the first metres of clear water. Dark silt, lighter dry sand.
  const shelf = new THREE.PlaneGeometry(12,39,76,196).rotateX(-Math.PI/2).translate(-2,0,5);
  const p=shelf.getAttribute('position'),colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i), grain=noise2(x*7,z*7), edge=noise2(x,z*.66);
    const y=.011+.018*grain+.021*edge-.13*Math.max(0,x+.24-edge)**1.7;
    p.setY(i,y-.08*smooth(5,8,-x)-.08*smooth(17,19,abs(z-5)));
    const c=colour(0x644430).lerp(colour(0xb79b70),smooth(-1,4,-x+edge)).multiplyScalar(.62+.37*r()+.25*grain);
    colors.push(c.r,c.g,c.b);
  }
  shelf.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  shelf.computeVertexNormals();
  b.add(shelf,0xffffff);
  for(let i=0;i<760;i++){
    const x=r()*6-4.5,z=r()*21-5,size=.008+.042*r()**3;
    b.oval([x,.031,z],[size,.39*size,1.3*size],colour(0x77634d,r()+.56),0,0,6);
  }
  for (const start of [-4,.4,2.9,4,6.1,9.1,13]){
    for(let i=0;i<10;i++){
      const z=start+.21*sin(i*.5+start)+(i%2)*.2;
      b.place(.11-i*.49,.049,z,1.57+.19*sin(i*.7));
      b.oval([0,0,.047],[.036,.006,.048],0x574633);
      b.oval([0,0,-.062],[.047,.006,.082],0x584632);
      for(let j=0;j<4;j++) b.oval([.035-.023*j,0,-.146+j*.005],[.011,.004,.016],0x49392d,0,0,6);
    }
  }
  // Tunics laid across one another, dropped belts, pairs of leather shoes.
  for (const [x,z] of [[-1.2,1.9],[-.56,4.13],[-1.1,6.86],[-2.4,9.43],[-.47,-3],[-3.5,.12]] as const) {
    b.place(x,.048,z,r()*3);
    for(let layer=0;layer<3;layer++){
      const shade=[0x533826,0x997054,0xbfb29b,0x49505b,0x87382b][Math.floor(r()*5)]!;
      b.add(surface(31,15,(u,v)=>{
        const a=u*tau, w=(1-.48*v**4)*(.9+.15*sin(7*a+layer)+.09*cos(15*a));
        return [w*.34*cos(a)+.04*layer,.064*layer+.092*v+.026*sin(9*a+v*5),w*.23*sin(a)];
      },(u,v)=>.65+.25*v+.15*sin(u*tau*9+v*5)),shade);
      b.oval([.04*layer,.064*layer+.072,0],[.23,.043,.156],shade);
    }
    b.add(new THREE.TorusGeometry(.187,.014,6,26).rotateX(1.6).translate(.02,.242,.04),0x4b3021);
    for (const k of [-1,1]) {
      b.oval([.48,.053,k*.096],[.149,.064,.065],0x633a25);
      b.oval([.55,.082,k*.096],[.065,.045,.045],0x211814);
    }
  }
  // Ground the tent with guy ropes and pegs, preserving its real opening, chest and bench.
  b.place(-21.5,0,8);
  for (const k of [-1,1]) {
    for (const side of [-1,1]) {
      const x=k*4.62,z=side*4.86;
      b.rod([3.54*k,2.41,3*side],[x,.13,z],.019,.019,0x967b54);
      b.rod([x,0,z],[x+.096*k,.32,z],.057,.046,0x5c422a);
    }
    for (let i=-3;i<=3;i++) b.rod([i,4.12,0],[i,2.4,k*3.2],.022,.019,0x877254);
    b.rod([3.56,2.4,.86*k],[3.56,.06,.86*k],.05,.055,0x52341d);
  }
  solid(group,b.geometry(),'Урез, следы, поклажа, лодки и снасти',true);
}
