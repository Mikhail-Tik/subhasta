import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { timber } from './timber';
import { riverBed, silt, type Contact } from './ground';
import { surface } from '../figure';
import { noise2, rng, smooth } from '../wind';
import { Batch, colour, solid, tau, type Point } from './batch';

const {sin,cos,abs} = Math;

/** A raised sheer, the thickness of the hollowed timber at the gunwale, plank,
 *  thwarts, tholes and an oar. The shape of the dugout is conjectural. */
function dugout(b: Batch, length: number, width: number, near: boolean) {
  // Allocate the finest cross sections to the three boats in the foreground.
  const steps = near ? 13 : 4;
  const hull = (u:number,v:number):Point => {
    const z=2*u-1, a=v*Math.PI, beam=width*(1-abs(z)**2.3)**.65+.014;
    return [beam*cos(a),.41+.28*z*z-.67*sin(a),z*length*(1-.21*sin(a)*z*z)];
  };
  b.add(surface(near?36:14,near?20:7,hull,(u,v)=> (.57+.38*abs(cos(v*Math.PI)))*(.82+.23*noise2(16*u,62*v)+.12*sin(153*v+2*sin(8*u))),{open:true}),0x69452e);
  b.add(surface(near?28:12,near?13:6,(u,v)=>{
    const [x,y,z]=hull(u,v);
    return [x*.88,y+.115*sin(v*Math.PI),z*.99];
  },()=>1,{open:true}),0x432919);
  for(const side of [0,1]) {
    const planks=near?18:7;
    for(let j=0;j<planks;j++) {
      const a=hull(j/planks,side), c=hull((j+1)/planks,side);
      b.rod(a,c,.042,.042,0x896347);
      const [x,y,z]=a, [p,q,l]=c;
      b.rod([x*.97,y-.123,z*.962],[p*.97,q-.123,l*.962],.018,.018,0x49311f,4);
    }
    for(let j=0;j<3;j++){
      const v=side===0?.083+j*.063:1-(.083+j*.063);
      for(let i=0;i<steps;i++){
        const a=hull(i/steps,v), c=hull((i+1)/steps,v);
        b.rod(a,c,.008,.008,0x412d20,4);
      }
    }
    for(const k of [-1,1]) {
      const x=width*(side?-1:1)*.945;
      b.rod([x,.39,k*.67],[x,.56,k*.67],.028,.023,0x977554);
    }
  }
  // A loop lashed across the bows and a few turns of slack around the forward thwart.
  for(let i=0;i<4;i++){
    const a=hull(.049+.005*i,0), c=hull(.049+.005*i,1);
    b.rod(a,c,.015,.015,0xb19563);
    for (const side of [0,1]) {
      const p=hull(.049+.005*i,side), q:Point=[p[0]*.64,p[1]-.27,p[2]+.061];
      b.rod(p,q,.015,.015,0x947343);
    }
    b.add(new THREE.TorusGeometry(.16+.016*i,.014,near?5:3,near?19:9).rotateX(1.5+i*.03).translate(-.12,.35+i*.015,-length*.4),0x9d7e54);
  }
  for(let j=-1;j<=1;j++) b.box(0,.29,j*.4*length,width*(j?1.78:1.91),.053,.23,0x9d7852);
  b.rod([-.32,.51,-1.85],[.47,.46,1.77],.036,.029,0xbe9058);
  b.oval([-.29,.505,-1.59],[.093,.029,.38],0x926641);
}

export function bank(data:RoomScene, group:THREE.Group, contact?:Contact,clock:THREE.IUniform<number>={value:0}) {
  const b = new Batch(true), r = rng(6496);
  for(const c of data.clutter!) if(c.kind==='cross') for(const [x,z,a] of c.at) {
    timber(b,x,z,(a??0)*Math.PI/180);
    contact?.(x,z,.69);
  }
  const boats = data.clutter!.find(c=>c.kind==='boat')!;
  const [eyeX,,eyeZ] = data.spaces[0]!.eye;
  let prow=0,stern=0;
  for (const [x,z,a=0,y=0] of boats.at) {
    if(z===-1.82)prow=b.count;
    b.place(x,y+(x<0?.21:0),z,a*Math.PI/180);
    dugout(b,2.23+r()*.57,.51+r()*.16,Math.hypot(x-eyeX,z-eyeZ)<16);
    if(z===-1.82)stern=b.count;
  }
  b.place(0,0,0);
  // A low shelf visible under the first metres of clear water. Dark silt, lighter dry sand.
  // Field roofs use the same survey positions as the two shelters in
  // clutter. Undset, pp. 8–9, 14, for the paired supports and ridge pole.
  for(const shelter of data.clutter!)if(shelter.kind==='tent')for(const [x,z,theta=0] of shelter.at){
    b.place(x,0,z,theta*Math.PI/180);
    const h=x===-20?2.34:2.06,d=x===-20?2.77:2.09;
    b.rod([0,h,-d-.19],[0,h,d+.19],.066,.057,0x65442e);
    for(const k of [-1,1]){
      for(const side of [-1,1]){
        const foot=k*(k>0?1.31:1.64);
        b.rod([foot,.003,side*d],[-k*.17,h+.23,side*d+.044*k],.047,.039,0x66432a);
        b.rod([k*1.91,.49,side*d],[k*2.68,.024,side*(d+.42)],.011,.01,0x866840,4);
        for(let i=0;i<4;i++)b.rod([-.18,h-.086+i*.029,side*d-.05],[.17,h-.094+i*.029,side*d+.04],.015,.015,0xb59563,5);
      }
      b.add(surface(28,9,(u,v)=>{
        const rise=sin(Math.PI*v),sag=sin(Math.PI*u);
        return [k*(2.02*v+.043*sin(u*19+x)*v),h+.06-(h-.36-.15*k)*v-.19*rise-.102*sag+
          .034*sin(28*u+v+x)*rise+.037*sin(12*u)*v,(u-.5)*(2*d+.15)];
      },(u,v)=>.81+.06*cos(28*u+v+x)+.11*v+.06*cos(u*11-v),{open:true}),x===-20?0xa78863:0x866b52);
      b.oval([k*.73,.23,d*.79],[.38,.23,.36],k>0?0x715644:0x82765a,0,.1,7);
    }
  }
  b.place(0,0,0);
  const bed=riverBed(data.people!);
  const shelf = new THREE.PlaneGeometry(30,39,92,112).rotateX(-Math.PI/2).translate(7,0,5);
  const p=shelf.getAttribute('position'),colors=[];
  for(let i=0;i<p.count;i++){
    // Concentrate cross sections around the irregular lip of the water.
    const dense=(n:number,lo:number,hi:number,k:number)=>n*(k+(1-k)*(n<0?-n/lo:n/hi));
    const x=1+dense(p.getX(i)-1,9,21,.21),z=5+dense(p.getZ(i)-5,19.5,19.5,.2);
    p.setX(i,x);p.setZ(i,z);
    const grain=noise2(x*7,z*7),edge=noise2(x,z*.66);
    p.setY(i,bed(x,z));
    const c=colour(0x836445).lerp(colour(0xc9ab80),smooth(-2.6,1.2,-x+edge)).multiplyScalar(.84+.146*r()+.17*grain);
    colors.push(c.r,c.g,c.b);
  }
  shelf.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  shelf.computeVertexNormals();
  b.add(shelf,0xffffff);
  const gravel=rng(2774);
  // At a pole of a six-sided stone the entire ring is one point.
  // Fan triangles share the same surface normals as the original strips.
  // Reuse one index for every stone on both sides of the waterline.
  const fan:number[]=[];
  for(let row=0;row<3;row++)for(let i=0;i<6;i++){
    const a=6*row+i,b=6*row+(i+1)%6;
    if(row>0)fan.push(a,a+6,b);
    if(row<2)fan.push(b,a+6,b+6);
  }
  const sweep=new THREE.Uint16BufferAttribute(fan,1);
  const pebble=(x:number,y:number,z:number,size:number,light:number)=>{
    const wide=.62+.67*gravel(),rise=.21+.24*gravel(),a=gravel()*tau;
    const stone=surface(6,3,(u,v)=>{
      const t=tau*u, radius=(.91+.087*cos(3*t+a))*(Math.sin(v*Math.PI)**.78);
      return [radius*cos(t)*wide,Math.cos(v*Math.PI)*rise,radius*sin(t)];
    },(_u,v)=>1.12-.48*v);
    stone.setIndex(sweep);
    b.add(stone.scale(size,size,size).rotateY(a).translate(x,y+.02*size,z),
      colour([0x826950,0xa18e6c,0x75685d,0x5f5244][Math.floor(gravel()*4)]!,light));
  };
  for(let i=0;i<448;i++){
    const x=r()*6-4.5,z=r()*21-5,size=.008+.042*r()**3;
    pebble(x,silt(x,z),z,size,.68+.48*r());
  }
  const shoal=rng(139);
  for(let i=0;i<156;i++){
    const x=.34+shoal()*2.4,z=-2+15*shoal(),w=.017+.041*shoal();
    pebble(x,bed(x,z),z,w,.63+.5*shoal());
  }
  for (const start of [-4,.4,2.9,4,6.1,9.1,13]){
    for(let i=0;i<10;i++){
      const z=start+.21*sin(i*.5+start)+(i%2)*.2;
      const x=.11-i*.49;
      b.place(x,silt(x,z)+.006,z,1.57+.19*sin(i*.7));
      const print=(x:number,z:number,w:number,l:number,paint:number)=>{
        b.add(new THREE.CircleGeometry(1,w<.025?6:11).rotateX(-Math.PI/2).scale(w,1,l).translate(x,0,z),paint);
      };
      print(0,.047,.036,.048,0x574633);
      print(0,-.062,.047,.082,0x584632);
      for(let j=0;j<4;j++) print(.035-.023*j,-.146+j*.005,.011,.016,0x49392d);
    }
  }
  // Tunics laid across one another, dropped belts, pairs of leather shoes.
  for (const [x,z] of [[-1.2,1.9],[-.56,4.13],[-1.1,6.86],[-2.4,9.43],[-.47,-3],[-3.5,.12]] as const) {
    contact?.(x,z,.71);
    b.place(x,silt(x,z),z,r()*3);
    for(let layer=0;layer<3;layer++){
      const shade=[0x533826,0x997054,0xbfb29b,0x49505b,0x87382b][Math.floor(r()*5)]!;
      b.add(surface(23,10,(u,v)=>{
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
  // A few stands of sedge by the tied boats. Flat, narrow leaves bend separately.
  for (const [x,z] of [[-.1,11.4],[-.3,12.5],[-.12,-.23],[-.71,-.57],[-.84,9.32],[-3.25,-1.1]] as const) {
    for(let i=0;i<16;i++) {
      b.place(x+r()*.6,.025,z+r()*.94,r()*tau);
      const h=.11+r()*.37;
      for(let j=0;j<12;j++) {
        const a=j*2.4, bend=.04+r()*.19, height=(.38+.62*r())*h;
        b.add(surface(1,3,(u,v)=>{
          const w=(u-.5)*.022*(1.-v), s=bend*v*v;
          return [s*cos(a)+w*sin(a),v*height*(1.2-.37*v*v),s*sin(a)-w*cos(a)];
        },(_,v)=>.29+v,{open:true}),r()<.3?0x967943:0x6b7339);
      }
    }
  }
  b.place(-21.5,0,8);
  for (const k of [-1,1]) {
    for (const side of [-1,1]) {
      const x=k*4.62,z=side*4.86;
      b.rod([3.54*k,2.41,3*side],[x,.13,z],.019,.019,0x967b54);
      b.rod([x,0,z],[x+.096*k,.32,z],.057,.046,0x5c422a);
    }
    // Strips of undyed linen, tension at the ridge, slack below the eaves.
    b.add(surface(38,9,(u,v)=>{
      const fold=sin(47*u+sin(8*v+7*u))*.026+.012*cos(86*u);
      return [3.593+fold+.11*(1-v)**2,.01+2.39*v,k*(.83+2.196*u+.18*(1-u)*(1-v))];
    },(u,v)=>(.81+.14*sin(u*47+sin(8*v+7*u)))*(.6+.4*v)*(v>.84?.44:1),{open:true}),0x9d8768);
    b.add(surface(20,9,(u,v)=>{
      const hem=(.09+.18*sin(Math.PI*v))*sin(16*u+2*v);
      return [3.69+.56*u+.13*hem,2.37*v,k*(.896-.32*u+.15*sin(v*3.14)+.15*hem)];
    },(u,v)=>.64+.22*sin(u*16+v*2),{open:true}),0x9a7c5c);
    b.add(surface(20,9,(u,v)=>[3.69+.046*sin(37*u+5*v),2.39+(1.-u)*1.71*v,k*3.16*u],
      (u,v)=>.89+.074*sin(37*u+5*v),{open:true}),0x9f8867);
    b.rod([3.72,4.14,0],[3.72,2.39,k*3.19],.028,.038,0x65472e);
    b.rod([3.72,2.39,k*3.19],[3.72,2.39,0],.031,.032,0x65472e);
    b.rod([3.56,2.4,.86*k],[3.56,.06,.86*k],.05,.055,0x52341d);
  }
  const shore=solid(group,b.geometry(),'Урез, следы, поклажа, лодки и снасти',true);
  shore.material.onBeforeCompile=s=>{
    s.uniforms.mooring=clock;
    s.vertexShader='varying vec3 floorP;uniform float mooring;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      floorP=position;
      if(gl_VertexID>=${prow} && gl_VertexID<${stern}){
        float drift=sin(1.81*mooring+.45*sin(.64*mooring));
        float roll=.025*cos(2.18*mooring)+.013*drift;
        vec2 keel=position.xz-vec2(1.3,-1.82);
        transformed.y+=.032*drift+roll*dot(keel,vec2(.8,.6))+.009*keel.y*sin(1.4*mooring);
        transformed.z+=.035*drift-.029*cos(mooring);
      }`);
    s.fragmentShader='varying vec3 floorP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(floorP.y<.078 && floorP.y>-.39 && floorP.x<3.6){
        vec2 p=floorP.xz;
        vec2 grid=floor(p*vec2(466.,349.));
        vec3 h=fract(vec3(grid.xyx)*vec3(.1031,.1061,.0973));
        h+=dot(h,h.yzx+33.33);
        float dust=fract((h.x+h.y)*h.z);
        float ripple=sin(63.*p.x+3.*sin(9.*p.y)+.9*sin(16.*p.x))*.045;
        diffuseColor.rgb*=mix(1.,.82+.32*dust+.24*pow(dust,10.)+ripple,1.-smoothstep(1.,9.,length(vViewPosition)));
      }
    `);
  };
}
