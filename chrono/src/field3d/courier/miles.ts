import { sectors } from './sectors';
import * as T from 'three';
import { Kit } from '../room/props';
import { atmosphere, dice, world, type Air } from './air';
import { rise, surfaceHeight } from './land';
import { battery, freight, huts, rails, wrecks, gatePoint, yardGate } from './scenery';
import { bridge, centre, topZ } from './way';
import { pack, wheel } from './road';
import { firesAt } from './flame';
import { verges } from './verges';

type Point = [number, number, number];
const timber = 0x78543b, oak = 0x583d2c;
const rnd = () => dice(35012);
function joinery(u: Air) {
  return new T.ShaderMaterial({
    vertexColors: true, side: T.DoubleSide, uniforms: u,
    vertexShader: /* glsl */ `
      varying vec3 pos, dye, face;
      void main(){
        face=normalMatrix*normal;
        dye=color;
        pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec3 dye, face;
      void main(){
        vec3 N=normalize(face*mat3(viewMatrix));
        vec2 uv=vec2(pos.x+pos.z*.31,pos.y+pos.z*.47);
        float knots=.46*billow(uv*3.)+.54*n(vec2(uv.x*6.,(pos.y+pos.z*abs(N.y)+.023*n(uv*6.))*75.));
        float k=.34+.21*N.y+.43*max(0.,dot(N,normalize(sun()+vec3(.0,.44,.0))));
        vec3 planks=pow(max(vec3(0.),dye),vec3(.4545))*vec3(.782,.822,.871)*k*(.72+.59*knots);
        float wet=1.-smoothstep(1.2,4.62,abs(pos.z+16.28+.19*pos.x+.97));
        if(pos.x>598.){
          float aged=.68+.46*billow(uv*.49)+.13*billow(uv*8.);
          planks*=vec3(.951,1.,1.023)*aged;
        }
        if(abs(pos.x-463.)<8.1) planks*=1.-.4*wet;
        // End grain and separate staves of the little stand on the hill.
        vec2 local=pos.xz-vec2(132.27,${(topZ-.86).toFixed(3)});
        if(dot(local,local)<.21){
          if(N.y>.75){
            vec2 q=local+vec2(.118,.09);
            float ring=length(q)+.005*n(local*32.)+.014*billow(local*5.);
            float joint=abs(fract(local.x*5.2+.5)-.5);
            planks*=.91+.095*sin(357.*ring)+.15*n(17.*local);
            planks*=.64+.36*smoothstep(.004,.032,joint);
            planks*=1.-.29*smoothstep(.34,.393,length(local));
          }else if(dye.r>.053){
            float board=atan(local.y,local.x)*4.45634;
            float joint=abs(fract(board)-.5);
            float grain=.72+.53*n(vec2(board*13.,pos.y*6.));
            planks*=grain*(.58+.42*smoothstep(.01,.08,joint));
          }
        }
        paint(air(planks,pos));
      }`,
  });
}
// A pair of inward-opening doors in the paddock fence at the first log
// houses. The downhill jamb is longer, so the lintel can stay level.
function entrance(k:Kit) {
  const g=yardGate, top=rise(...gatePoint(-g.half,0))+2.98;
  const dusty=0x92704a, iron=0x312b24;
  const board=(u:number,y:number,v:number):Point=>{
    const [x,z]=gatePoint(u,v);
    return [x,y,z];
  };
  for(const {hinge,open} of g.leaves){
    const u=hinge*g.half,y=rise(...gatePoint(u,0));
    k.rod(board(u,y-.34,0),board(u,top+.15,0),.277,oak);
    k.box(.35,.12,.34,dusty,board(u,top-.2,0),[0,g.angle,0]);
    const start=board(u,y+.11,0);
    k.group(leaf=>{
      for(let i=0;i<10;i++){
        const x=-hinge*(.195+.151*i);
        const h=2.06+.043*Math.sin(2.67*i)+.08*Math.cos(.43*i);
        leaf.box(.146,h,.075,i%3===0?timber:i%3===1?0x816043:0x795535,[x,h*.5,0]);
      }
      leaf.rod([-hinge*.2,.315,-.065],[-hinge*1.51,1.78,-.065],.09,dusty);
      for(const h of [.262,1.79]){
        leaf.box(1.51,.14,.088,dusty,[-hinge*.874,h,-.074]);
        leaf.box(.683,.063,.029,iron,[-hinge*.416,h,-.125]);
        leaf.cyl(.041,.041,.208,iron,[-hinge*.099,h,-.119],undefined,7);
        for(const i of [.22,.645,1.51])leaf.box(.029,.029,.024,iron,[-hinge*i,h,-.148]);
      }
    },start,[0,g.angle+hinge*open,0]);
  }
  k.box(g.half*2+.63,.254,.286,oak,board(0,top,0),[0,g.angle,0]);
  for(const s of [-1,1]){
    k.box(g.half*2+.85,.072,.48,timber,board(0,top+.245,s*.2),[-s*.45,g.angle,0]);
    k.rod(board(s*g.half,top-.67,0),board(s*(g.half-.59),top-.09,0),.127,oak);
    for(let i=0;i<2;i++)k.box(.074,.06,.061,iron,board(s*(g.half-.061+i*.126),top-.017,-.142),[0,g.angle,0]);
  }
  k.box(g.half*2+.99,.08,.119,dusty,board(0,top+.359,0),[0,g.angle,0]);
}

function span(scene: T.Scene, u: Air, mat: T.ShaderMaterial) {
  const b = new Kit(), r = rnd();
  const point = (x: number, y: number, d: number): Point => [x, y, centre(x)+d];
  for (let i = 0; i<64; i++) {
    const x = bridge-8+.25*i+.125;
    b.box(.247, .173, 10.84, i%5 === 0 ? 0x87654a : 0x755438, point(x, -5.81+r()*.006, -.97), [.001*r(), 0, 0]);
    for (const side of [-5.84, 3.91]) b.cyl(.019, .018, .009, 0x211a14, point(x, -5.715, side));
  }
  for (let s = -6; s<5; s += 2) {
    b.stick(point(455, -6, s), point(471, -6, s), .227, .211, oak, 9);
    for (const x of [457, 463, 469]) b.stick(point(x, -7.62, s), point(x, -6, s), .173, .134, timber);
  }
  for (const [lo, hi, d] of rails) {
    const plank = lo>450 && lo<470;
    const foot = (x: number, h: number) => point(x, (plank ? -5.723 : rise(x, centre(x)+d))+h, d);
    const count = Math.ceil((hi-lo)/(plank ? 2 : 2.46));
    for (let i = 0; i <= count; i++) {
      const x = lo+(hi-lo)*i/count, next = lo+(hi-lo)*(i+1)/count;
      b.stick(foot(x, -.32), foot(x, 1.06+r()*.17), .096, .078, timber, 8);
      if (i<count) for (const y of [.49, 1.01]) {
        const h = y+(plank ? 0 : r()*.12);
        b.stick(foot(x, h), foot(next, h), .062, .051, oak, 8);
      }
    }
  }
  entrance(b);
  const timberwork = new T.Mesh(b.done(), mat);
  scene.add(timberwork);
  const river = new T.Mesh(new T.PlaneGeometry(24, 230).rotateX(-Math.PI/2), new T.ShaderMaterial({
    uniforms : u, vertexShader : world,
    fragmentShader: atmosphere + /* glsl */ `
      void main(){
        vec2 p=pos.xz;
        vec3 ray=normalize(pos-cameraPosition);
        float swell=n(p*vec2(19.,4.)-time*.83);
        vec3 norm=normalize(vec3((swell-.5)*.096,1.,.073*(n(p*vec2(6.,14.)+time*.43)-.5)));
        vec3 reflection=overcast(reflect(ray,norm));
        vec3 c=mix(vec3(.061,.071,.052),reflection,pow(max(0.,1.-abs(ray.y)),2.7));
        c*=.37+.63*smoothstep(4.,10.,abs(p.y+.19*p.x+17.28));
        paint(air(c,pos));
      }`}));
  river.position.set(bridge, -6.28, centre(bridge));
  river.rotation.y = .16;
  scene.add(river);
  // Bridge and rails share one mesh extending for nearly a kilometre.
  // Test each length of timber against the frustum, even in the camp.
  const select=sectors(timberwork.geometry,20);
  return (view:T.Frustum)=>{timberwork.visible=select(view)};
}

function houses(scene: T.Scene, mat: T.ShaderMaterial) {
  const k = new Kit(), r = rnd();
  for (const {x, z, a, width : w, length : l, h} of huts) {
    const weather=Math.cos(13*x);
    const paint = r()<.36 ? 0x86654a : weather<-.31?0x534334:0x634831;
    const roof = r()<.43 ? 0x94724b : 0x634e3b;
    const wall = (b : Kit) => {
      b.box(l, h+2, w, oak, [0, h*.5-1, 0]);
      const boards = 9, peak = l*(.263+.117*r()+.059*weather);
      const slope = Math.atan(peak/(.5*l+.37));
      for (let row = 0; row<boards; row++) {
        const span = l*(1-row/boards);
        b.box(span, peak/boards+.024, w, paint, [0, h+(row+.5)*peak/boards, 0]);
      }
      const steps = Math.floor(h/.213);
      for (let i = -5; i<steps; i++) {
        const y = (i+.5)*h/steps;
        if (x<1056) {
          for (const sign of [-1, 1]) {
            b.stick([-l*.5-.19, y, w*.5*sign], [l*.5+.19, y, w*.5*sign], .118, .12, i%4 ? paint : oak, 7);
            b.stick([l*.5*sign, y, -w*.5-.16], [l*.5*sign, y, w*.5+.16], .119, .121, i%3 ? paint : timber, 7);
          }
        }
      }
      for (let sign = -1; sign <= 1; sign += 2) {

        b.box((l*.5+.56)/Math.cos(slope), .193, w+.89, roof, [sign*(l*.25+.18), h+peak*.5-.052, 0], [0, 0, -sign*slope]);
        for (const end of [-1, 1]) b.rod([0, h+peak-.06, w*.51*end], [sign*(l*.5+.44), h-.19, w*.51*end], .121, timber);
        const side = sign*(w*.5+.148);
        if (x<1074) {
          // Failing eaves, split shingles and patched corners.
          const mix=dice(Math.floor(x*973)+sign*317);
          for(let j=0;j<39;j++){
            const t=mix(),cx=.245*l+.46*mix()*l*.51;
            const y=h+(1-cx/(l*.5+.37))*peak+.117;
            b.box(.412+mix()*.73,.068,.123+.29*mix(),[0x564535,0x93775a,0x675338][j%3],
              [sign*cx,y,w*(t-.5)],[.01+.04*mix(),.14*mix(),-sign*slope]);
          }
          if(weather<.5) {
            for(let j=0;j<5;j++)b.box(.188,.99+.32*mix(),.058,j%3?0x453b2d:0x665341,
              [-sign*l*.38+.16*(j-2),.56,side+sign*.055],[0,.021,.08*mix()]);
          }
          const wood = r()<.5 ? 0x5b492e : 0x674737;
          for (let row = 0; row <= 20; row++) {
            const t = row*.05;
            b.rod([sign*.047, h+peak+.03, w*(t-.5)], [sign*(l*.5+.442), h-.044, w*(t-.5)], .049, wood);
          }
          // Both doorways share the wall, but not the elevation of
          // its centre. Place each existing sill on its own patch of soil.
          const dx=sign*l*.34;
          const at=side+sign*.22;
          const ground=rise(x+dx*Math.cos(a)+at*Math.sin(a),z+at*Math.cos(a)-dx*Math.sin(a))-rise(x,z)+.09;
          const sill=ground+.155, opening=Math.min(1.94,h-sill-.11);
          b.box(.98,opening,.16,0x36291e,[dx,sill+opening*.5,side]);
          for(let plank=0;plank<6;plank++)
            b.box(.16,opening,.025,plank%2?0x674837:0x624433,
              [dx+(plank-2.5)*.163,sill+opening*.5,side+sign*.082]);
          b.box(1.35,.14,.7,timber,[dx,sill+opening+.08,side+sign*.076],[sign*.17,0,0]);
          b.box(1.22,.34,.94,timber,[dx,sill-.154,at]);
        }
        const windows = r()<.31 ? [-.22, .167] : [-.29, .012, .29];
        for (const t of windows) {
          if (x<1074 && Math.abs(t-sign*.34)<.16)continue;
          const cx = l*t, y = h*.58;
          if (x<1074 && r()<.57) for (const dir of [-1, 1]) {
            const rot = sign*dir*(r()*1.31);
            b.box(.392, 1.081, .06, r()<.6 ? 0x666c55 : 0x806045, [cx+.62*dir, y, side+sign*.09], [0, rot, .067*weather]);
          }
          b.box(.95, 1.24, .104, 0x967c5e, [cx, y, side]);
          b.box(.737, 1.04, .105, r()<.08 ? 0xc09353 : 0x191716, [cx, y, side+sign*.032]);
          b.box(.057, 1.12, .11, timber, [cx, y, side+sign*.053]);
          b.box(.8, .054, .11, timber, [cx, y+.107, side+sign*.053]);
          b.box(1.13, .092, .23, 0x87674a, [cx, y+.635, side]);
        }
      }
      b.box(.56, 1.81, .5, 0xa99b89, [.64, h+peak-.264, -.91]);
      b.box(.68, .198, .61, oak, [.64, h+peak-.264+.85, -.91]);
      b.box(.31, .25, w+1.06, timber, [0, h+peak-.06, 0]);
      if (x<1060) {
        for (const end of [-1, 1]) {
          const sx = end*(l*.5+.151), tint = r()<.26 ? 0xd9a064 : 0x211716;
          b.box(.127, 1.31, .972, 0xb09872, [sx, h*.5, -.71]);
          b.box(.134, 1.13, .821, tint, [sx+.026*end, h*.5, -.71]);
          b.box(.15, 1.17, .065, oak, [sx+.042*end, h*.5, -.71]);
          b.box(.15, .052, .82, oak, [sx+.042*end, h*.5+.18, -.71]);
        }
      }
    };
    k.group(wall, [x, rise(x, z)-.09, z], [0, a, 0]);
  }
  const houses=new T.Mesh(k.done(),mat);
  scene.add(houses);
  const select=sectors(houses.geometry,22);
  return (view:T.Frustum)=>{houses.visible=select(view)};
}

function traces(scene: T.Scene, mat: T.ShaderMaterial) {
  const r = rnd();
  for (let lo = 0; lo<1000; lo += 100) {
    const k = new Kit();
    for (const {x, z, kind, a} of freight) {
      if (x<lo || x >= lo+100) continue;
      const y = surfaceHeight(x, z);
      if (kind === 4) k.painted(wheel(true).rotateX(-1.37).rotateY(a).translate(x, y+.092, z));
      else if (kind === 1) k.painted(pack().rotateY(a).translate(x, y, z));
      else if (kind === 3) {
        k.stick([x, y-.072, z], [x+.05, y+.51, z-.064], .24, .214, oak, 16);
        for (const t of [.03, .39]) k.cyl(.241, .245, .032, 0x372f27, [x+.05*t, y+t, z-.06*t]);
      } else for (let i = 0; i<11; i++) {
        const xx = x+.62*(r()-.5), zz = z+.62*(r()-.5), w = .017+.045*r();
        k.box(r()*.59+.16, w, w, i%2 ? timber : oak, [xx, rise(xx, zz)+i*.007, zz], [.054, a+r()*.75, .1-r()*.2]);
      }
    }
    if (k.parts.length) scene.add(new T.Mesh(k.done(), mat));
  }
}

function lookoutSite(scene: T.Scene, u: Air, mat: T.ShaderMaterial) {
  const k = new Kit(), x = 132.27, z = topZ-.86, y = surfaceHeight(x, z);
  // The iron hoops follow the taper of the staves.
  k.cyl(.43, .394, .921, oak, [x, y+.361, z], undefined, 28);
  k.cyl(.382, .382, .022, 0xaa8052, [x, y+.825, z], undefined, 20);
  for (const t of [.112, .654]) k.cyl(.434-t*.042, .434-t*.042, .051, 0x332517, [x, y+t, z], undefined, 25);
  for (const [x, z, a] of wrecks) {
    const y = surfaceHeight(x, z);
    const ruin = new Kit();
    ruin.painted(wheel(true).rotateZ(1.1).rotateX(-.27).translate(0, .471, 0));
    ruin.stick([0, .48, 0], [0, .081, 1.23], .116, .092, oak);
    for (let i = 0; i<9; i++) ruin.box(1.49+.34*Math.sin(39*i), .083, .172, i%2 ? timber : oak,
      [.18*Math.sin(i), .295+.2*Math.cos(i*.22), i*.113], [.35, -.13, .22]);
    ruin.stick([.5, -.19, .1], [.9, 1.43, .29], .057, .036, oak);
    k.painted(ruin.done().rotateY(a).translate(x, y, z));
  }
  for (const [x,z,a] of battery) {
    const chassis=new Kit();
    for(const sign of [-1,1]) {
      const intact=sign<0&&x!==72;
      chassis.painted(wheel(!intact).scale(1.29,1.29,1.29).rotateX(intact?-.08:-.37)
        .translate(.06,intact?.726:.521,.934*sign));
      chassis.stick([-.73,.89,.32*sign],[1.13,.611,.29*sign],.131,.129,0x454631,7);
      chassis.stick([1.13,.611,.29*sign],[1.74,.18,.18*sign],.12,.085,timber,6);
      chassis.box(.233,.35,.182,0x25231d,[-.22,.789,.32*sign],[0,0,-.139]);
    }
    chassis.stick([0,.69,-1.12],[0,.69,1.12],.094,.106,0x382f26);
    chassis.box(1.05,.62,.61,0x50452f,[.17,.325,1.746],[.16,-.2,.07]);
    chassis.box(1.09,.083,.64,0x69563b,[.16,.71,2.01],[1.16,-.19,.032]);
    for(let i=0;i<5;i++) chassis.stick([-1.16,.03,i*.27],[-1.24,.04,i*.27+.42],.14,.11,0x40362b);
    k.painted(chassis.done().rotateY(a).translate(x,surfaceHeight(x,z),z));
  }
  const heat = [134.5, topZ+2.1];
  for (let i = 0; i<14; i++) {
    const a = i*2.4, xx = heat[0]+Math.sin(a)*.27, zz = heat[1]+Math.cos(a)*.32;
    k.stick([xx, surfaceHeight(xx, zz), zz], [heat[0], surfaceHeight(heat[0], heat[1])+.23, heat[1]], .076, .037, 0x392419);
  }
  k.cyl(.31, .41, .54, oak, [136, surfaceHeight(136, topZ+.76)+.195, topZ+.76]);
  scene.add(new T.Mesh(k.done(), mat), firesAt(u, [heat]));
  // The smoke comes from scattered embers. It widens in the crosswind.
  const beds = [heat, [56,-51], [37,-61], [62,-21], [45, -6], [38, -18], [-21, -43], [7, -40], [-38, -6], [14, -28], [18, -27], [-10, 23], [-41, 19], [26, 21]];
  const smoke = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    uniforms : u, transparent : true, depthWrite : false, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 v;
      varying vec3 pos;
      varying float seed;
      void main(){
        vec3 root=instanceMatrix[3].xyz;
        v=position.xy+vec2(0.,.5);
        seed=root.x;
        float size=seed>100.?10.:21.;
        vec3 right=normalize(cross(vec3(0.,1.,0.),cameraPosition-root));
        pos=root+vec3(.68,1.,-.13)*v.y*size+right*position.x*size*(.31+.71*v.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader : atmosphere+/* glsl */ `
      varying vec2 v;
      varying float seed;
      void main(){
        float wind=billow(v*5.+vec2(seed,-.13*time));
        float w=billow(v*vec2(7.,11.)+vec2(seed+wind,wind-.19*time));
        float e=abs(v.x+.44*(wind-.5));
        float a=(.53+.18*glass)*(1.-smoothstep(.04,.14+.38*v.y,e+.25*(.5-w)));
        a*=smoothstep(.06,.21,v.y)*(1.-smoothstep(.33,1.,v.y))*(.36+w);
        gl_FragColor=vec4(pow(mix(vec3(.22,.261,.299),vec3(.78,.72,.628),w),vec3(2.2)),a);
        #include <colorspace_fragment>
      }`
  }), beds.length);
  smoke.material.forceSinglePass = true;
  smoke.frustumCulled = false;
  beds.forEach(([a, b], i) => smoke.setMatrixAt(i, new T.Matrix4().makeTranslation(a, rise(a, b), b)));
  scene.add(smoke);
  return smoke;
}
export function miles(scene: T.Scene, u: Air) {
  const material = joinery(u);
  const railsInView=span(scene, u, material);
  const dwellings=houses(scene, material);
  traces(scene, material);
  const column = lookoutSite(scene, u, material), verge = verges(scene, u);
  return (x: number, warm = false,view?:T.Frustum,eye?:T.Vector3) => {
    if(view){dwellings(view);railsInView(view)}
    column.visible = warm || x<310;
    verge(x,warm,view,eye);
  };
}
