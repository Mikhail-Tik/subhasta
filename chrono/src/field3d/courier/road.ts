import { pocket } from './pocket';
import { walkSample } from './march';
import { fileShadow } from './fileShadow';
import { statureOf } from '../shared/stature';
import { sectors } from './sectors';
import { exhale } from './vapour';
import { baggage } from './baggage';
import { aftermath } from './aftermath';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { team } from './team';
import { middle } from './middle';
import { B, P, WORN, horseAndRider } from '../geometry';
import { Kit } from '../room/props';
import { rearGuard } from './scenery';
import { centre, fileBend } from './way';
import { order, loop, marcherX, type Queue, present, forwardX, forwardZ, type Motion } from './formation';
import { atmosphere, type Air } from './air';
import { rise, surfaceHeight } from './land';
import { shako } from './portrait';
import type { Wardrobe } from './skins';

const iron = 0x352921, oak = 0x644531, strap = 0x3d281c;
export function wheel(broken: boolean) {
  const k = new Kit(), arc = broken ? 4.65 : 2 * Math.PI;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r = broken && a > 4.65 ? .26 - .13 * Math.sin(i) : .516;
    k.stick([0, 0, 0], [r * Math.cos(a), r * Math.sin(a), 0], .022, .014, i % 2 ? oak : 0x795939, pocket?4:8);
  }
  k.arc(.514, .04, oak, [0, 0, 0], undefined, arc, pocket?4:8, pocket?27:58);
  k.arc(.55, .014, iron, [0, 0, 0], undefined, arc, pocket?4:7, pocket?27:58);
  k.stick([0, 0, -.11], [0, 0, .125], .093, .083, oak, 16);
  k.ring(.083, .009, iron, [0, 0, .105]);
  k.stick([0, 0, .12], [0, 0, .158], .041, .044, iron, 14);
  return k.done();
}

export function pack() {
  const k = new Kit();
  k.put(new RoundedBoxGeometry(.338, .166, .317, pocket?1:4, .026), 0x573e2c, [0, .091, 0]);
  k.put(new RoundedBoxGeometry(.343, .051, .301, pocket?1:3, .017), 0x6c523b, [0, .16, .016]);
  k.stick([-.218, .125, -.17], [.218, .125, -.17], .068, .069, 0x80705a, 18);
  for (const s of [-1, 1]) {
    const x = .11 * s;
    k.box(.032, .008, .34, strap, [x, .186, .008]);
    k.box(.032, .145, .008, strap, [x, .113, .167]);
    k.stick([x - .013, .125, -.17], [x + .013, .125, -.17], .071, .071, strap, 20);
    k.box(.041, .027, .011, 0x9b7848, [x, .107, .174]);
    k.box(.027, .016, .013, strap, [x, .107, .176]);
    k.arc(.097, .009, strap, [x, .015, .22], [Math.PI / 2, 0, 0], Math.PI, 5, 20);
  }
  return k.done();
}

const packs = [[1.78, .11, -.46], [1.81, -4.02, .75], [-2.25, -.74, 1.18]];
const hats = [[1.405, .375, .42], [2.78, -3.85, -1.06], [-.14, -1.04, -.54]];
export const debris: [number, number, number][] = [
  [2.46, -.43, .565],
  ...packs.map(([x, z]): [number, number, number] => [x, z, .29]),
  ...hats.map(([x, z]): [number, number, number] => [x, z, .15]),
];

function things(scene: T.Scene, maps: Wardrobe['maps']) {
  const items = new Kit();
  aftermath(items, wheel, pack);
  const broken = wheel(true).rotateZ(.79).rotateX(-1.24).rotateY(-.64);
  broken.computeBoundingBox();
  items.painted(broken.translate(2.46, rise(2.46, -.43) - broken.boundingBox!.min.y - .007, -.43));
  for (const [x, z, a] of packs) {
    items.painted(pack().rotateY(a).translate(x, rise(x, z), z));
  }
  for (const [x, z, a] of hats) {
    const hat = shako().rotateX(-1.64).rotateY(a);
    hat.computeBoundingBox();
    items.painted(hat.translate(x, rise(x, z) - hat.boundingBox!.min.y - .01, z));
  }
  for (let i = 0; i < 6; i++) {
    const x = 2.55 + .046 * i, z = -.097 + .038 * i;
    items.stick([x, .006, z], [x + .044, .026, z + .084], .013, .002, oak, 5);
  }
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .83 });
  m.onBeforeCompile = shader => {
    shader.uniforms.mud = { value: maps.earth };
    shader.vertexShader = 'varying vec3 vP;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    shader.fragmentShader = 'varying vec3 vP;uniform sampler2D mud;\n' + shader.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
      #include <color_fragment>
      float soil=texture2D(mud,vP.xz*2.+vP.y).r;
      diffuseColor.rgb*=(.54+.9*soil)*(.51+.49*smoothstep(.01,.145,vP.y));`);
  };
  const objects=new T.Mesh(items.done(),m);
  scene.add(objects);
  const select=sectors(objects.geometry,2);
  return (view:T.Frustum)=>{objects.visible=select(view)};
}

function wagon() {
  const body = new Kit();
  for (let i = 0; i < 5; i++)body.box(.89, .028, .385, oak, [0, .668, (i - 2) * .39]);
  for (const s of [-1, 1]) {
    // Axle at .65, collar at 1.19. Lash both shafts to the traces.
    body.box(.067, .072, 4.42, oak, [s * .346, .859, -1.29], [.162,0,0]);
    for(const z of [-2.28,-2.81]){
      body.stick([s*.344,.65-.164*z,z],[s*.29,1.196,z],.019,.022,strap,8);
      body.box(.079,.086,.047,strap,[s*.346,.65-.164*z,z],[.162,0,0]);
    }
    for (let j = 0; j < 3; j++)body.box(.052, .12, 1.98, oak, [s * (.451 + j * .042), .721 + j * .147, 0]);
    for (const z of [-.78, .73]) body.box(.072, .635, .072, strap, [s * .507, .861, z], [0, 0, -s * .28]);
    body.stick([-.688, .55, .68 * s], [.688, .55, .68 * s], .062, .062, iron, 8);
    body.box(1.02, .345, .04, oak, [0, .848, s * .968]);
  }
  for (let i = 0; i < 6; i++) {
    body.stick([-.312, .98 + i * .057, -.45], [.31, 1.01 + i * .037, -.35], .161, .163, 0x5e5142, 8);
  }
  for (const s of [-1, 1]) {
    for (const z of [-.78, .73]) body.ball(.024, iron, [s * .589, 1.018, z]);
  }
  baggage(body, new RoundedBoxGeometry(.874, .8, .81, pocket?3:8, .12), strap);
  return body.done();
}

// Only the distant procession uses the field models. Keep a clear gap
// between the two paths. World positions and phases are absolute functions
// of scene time, including after rewind.
export function withdrawal(scene: T.Scene, u: Air, maps: Wardrobe['maps'], camera: T.Camera) {
  const debris=things(scene, maps);
  const cast = fileShadow(scene);
  const heading = -Math.atan2(1, .19);
  const columnTime = { value: 0 };
  function line(source: T.BufferGeometry, count: number, mode: number, guard = false) {
    if (mode === 1 && !source.hasAttribute('bend'))
      source.setAttribute('bend', new T.BufferAttribute(new Float32Array(source.attributes.position.count * 3), 3));
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', source.getAttribute('position'));
    if (mode === 0) for (const name of ['normal', 'worn']) g.setAttribute(name, source.getAttribute(name));
    if (mode === 1) for (const name of ['normal', 'bend', 'tint']) g.setAttribute(name, source.getAttribute(name));
    if (source.index) g.setIndex(source.index);
    if (mode === 2) for (const name of ['normal', 'color']) g.setAttribute(name, source.getAttribute(name));
    g.setAttribute('bone', source.getAttribute('bone') ?? new T.BufferAttribute(new Uint8Array(g.attributes.position.count), 1));
    g.setAttribute('part', source.getAttribute('part') ?? new T.BufferAttribute(new Uint8Array(g.attributes.position.count), 1));
    // Keep each marcher's phase when an earlier one leaves the frame.
    const stride = mode === 0 ? 24 : 12;
    const rows = new T.InstancedInterleavedBuffer(new Float32Array(count * 2 * stride), stride).setUsage(T.StreamDrawUsage);
    g.setAttribute('anchor', new T.InterleavedBufferAttribute(rows, 4, 0));
    g.setAttribute('bearing', new T.InterleavedBufferAttribute(rows, 3, 4));
    g.setAttribute('grade', new T.InterleavedBufferAttribute(rows, 2, 7));
    g.setAttribute('march', new T.InterleavedBufferAttribute(rows, 3, 9));
    if (mode === 0) {
      g.setAttribute('stepL', new T.InterleavedBufferAttribute(rows, 4, 12));
      g.setAttribute('stepR', new T.InterleavedBufferAttribute(rows, 4, 16));
      g.setAttribute('balance', new T.InterleavedBufferAttribute(rows, 4, 20));
    }
    const material = new T.ShaderMaterial({
      uniforms: { ...u, time: columnTime }, side: T.DoubleSide, vertexColors: mode === 2,
      vertexShader:/* glsl */`
        uniform float time;
        #if KIND == 0
          attribute float worn;
          attribute vec4 stepL, stepR, balance;
          varying vec4 portrait;
          varying vec2 faceSeed;
          varying vec3 finish, weaveNormal;
        #endif
        #if KIND == 1
          attribute vec3 bend;
          attribute vec2 tint;
          varying vec3 slopeNormal, local;
          varying float detail;
        #endif
        attribute float bone, part;
        attribute vec4 anchor;
        attribute vec3 bearing;
        attribute vec2 grade;
        attribute vec3 march;
        varying vec3 pos;
        varying float opacity;
        varying vec3 dye;
        #if KIND == 2
          varying vec3 canvas, yarnNormal;
        #endif
        void main(){
          int b=int(bone+.5);
          float phase=anchor.w*8.33;
          #if KIND == 0
            // Break the regular sequence between neighbours in both files.
            phase+=6.28*fract(anchor.w*.61803+anchor.w*anchor.w*.12713);
          #endif
          float t=(time+march.x)*(4.55+.34*sin(phase*.18))+phase;
          // For a hundred privates: 15 up to 20, 50 aged 21–30,
          // 23 aged 31–40, 12 older. The order is a reconstruction.
          float age=mod(anchor.w*37.+15.,100.)*.01;
          float senior=smoothstep(.65,1.,age);
          #if KIND == 0
            float tash=step(mod(17.*anchor.w+9.,100.),age<.15?15.:60.);
            faceSeed=vec2(tash,step(mod(31.*anchor.w+57.,100.),12.));
            portrait=vec4(position,float(b==2&&int(part+.5)==${P.skin}));
            weaveNormal=normal;
            int panel=int(part+.5);
            finish=vec3(float(panel==${P.steel}||panel==${P.metal}),
                        float(panel==${P.headgear}||panel==${P.plume}),
                        float(panel==${P.boots}));
          #endif
          float pace=min(1.,march.y);
          vec3 p=position;
          int fabric=int(part+.5);
          dye=vec3(.138,.154,.139)*(.86+.19*sin(phase));
          #if KIND == 0
            // Individual proportions still come from the 1812 height table.
            int typeID=int(mod(anchor.w*5.+floor(anchor.w/6.),6.));
            bool uncovered=typeID==2;
            float lookBack=smoothstep(.0,1.,march.z);
            if(uncovered && int(worn+.5)==${WORN.headgear}){
              // Hang his shako on the side of the knapsack.
              p.yz=mat2(.6,.8,-.8,.6)*(p.yz-vec2(1.711,0.))+vec2(1.107,.27);
              p.x-=.157;
              b=${B.torso};
            }
          #endif
          if(fabric==${P.skin})dye=vec3(.32,.209,.143);
          if(fabric==${P.belts})dye=vec3(.324,.293,.234);
          if(fabric==${P.cuffs}||fabric==${P.collar})dye=vec3(.261,.081,.057);
          if(fabric==${P.trousers})dye=vec3(.207,.189,.165);
          if(fabric==${P.headgear}||fabric==${P.boots})dye=vec3(.065,.053,.047);
          if(fabric==${P.steel}||fabric==${P.metal})dye=vec3(.273,.245,.202);
          if(fabric==${P.pack}||fabric==${P.wood}||fabric==${P.hide})dye=vec3(.158,.104,.076);
          #if KIND == 0 || KIND == 1
            if(fabric==${P.skin}) dye*=vec3(.93,.89,.85)+vec3(.17,.15,.12)*cos(phase*.77);
            if(b==${B.head}){
              p.x*=1.+.087*sin(1.3*phase);
              p.z*=.953+.109*age;
              p.y-=.023*senior;
              if(fabric==${P.skin})dye*=mix(.88,1.14,fract(.713*phase));
              if(fabric==${P.hide})dye*=.66+senior*.69+fract(phase*.78)*.72;
              float a=.18*sin(phase*.81+time*.36)+march.z*.54;
              #if KIND == 0
                // Let the head lead the turn over the right shoulder.
                a=.18*sin(phase*.81)-1.316*lookBack+.41*balance.z;
                if(typeID==5)a-=.52;
                float droop=(typeID==1?.23:.044)-.17*lookBack+balance.y;
                p.yz=mat2(cos(droop),-sin(droop),sin(droop),cos(droop))*(p.yz-vec2(1.48,0.))+vec2(1.48,0.);
              #endif
              p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
              #if KIND == 0
                weaveNormal.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*weaveNormal.xz;
              #endif
            }
          #endif
          #if KIND == 0
            if (fabric==${P.flash}) p=vec3(0.,1.47,-.036);
            float width=(typeID==0?1.126:typeID==1?.91:typeID==3?1.058:.989)
              +.057*sin(phase*7.1)+.23*(bearing.z-.99);
            float stoop=(typeID==1?.32:typeID==4?.178:.062)+.047*sin(phase*2.41)+.071*senior;
            float shoulder=.117*cos(phase*.93);
            float handSide=(typeID==0||typeID==3)?-1.:1.;
            // The leather case stands proud of the coat. Change the
            // compression and inclination of the roll with the load.
            if(int(worn+.5)==${WORN.pack}){
              float load=smoothstep(.081,.171,p.z);
              p.z+=(.046+.012*sin(phase*5.61))*load;
              p.y+=(.117*p.x*sin(phase*.92)+.025*cos(phase))*load;
              if(fabric==${P.pack})dye=vec3(.137,.083,.049)*(.68+.67*fract(.72*phase));
              if(fabric==${P.cloth}){
                p.x*=1.18;
                p.y+=.015;
                dye=vec3(.251,.211,.169)*(.77+.37*fract(phase*.81));
              }
              if(fabric==${P.belts}&&p.z>.23&&p.y>1.35)p.y+=.015;
            }
            dye*=.91+.17*sin(5.44*phase)+.052*sin(p.y*11.+phase);
            if(fabric==${P.coat})dye*=mix(vec3(.48,.78,.675),vec3(.77,.84,.72),age);
            if(fabric==${P.trousers})dye*=.81+.44*smoothstep(.08,.69,p.y);
            if(fabric==${P.belts})dye*=.79+.39*age;
            if(b==${B.musket}){
              // Carry the stock on the occupied side. Its lower end
              // sits at the wrist and the muzzle inclines with the load.
              float a=(typeID==1?.51:typeID==3?.34:.214)+.087*sin(phase)+.19*balance.z;
              p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;
              p+=vec3(.239*handSide,.709,-.142);
            }
            if((b>=3&&b<=6)||b==26||b==27){
              vec4 foot=(b==3||b==4||b==26)?stepL:stepR;
              foot*=pace;
              // Captured heel, lower leg and knee share the same ring
              // positions across the LODs. Roll the sole about the ankle.
              float lower=1.-clamp((p.y-.098)/.368,0.,1.);
              float upper=1.-clamp((p.y-.466)/.469,0.,1.);
              float angle=foot.w*(1.-smoothstep(.088,.236,p.y));
              float cuff=1.-smoothstep(.028,.094,abs(p.y-.159));
              p.x+=sign(p.x)*cuff*.007*sin(p.y*152.+p.z*29.+phase);
              p.x-=sign(p.x)*.013*lower;
              p.yz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*(p.yz-vec2(.081,0.))+vec2(.081,0.);
              p.z+=mix(foot.z,foot.x,lower)*upper;
              p.y+=max(foot.y,max(.143*sin(foot.w),-.079*sin(foot.w)))*(.47+.53*lower)*upper;
            }
            if(b>=7&&b<=10){
              float side=b<=8?-1.:1.;
              float arm=smoothstep(0.,.58,1.406-p.y);
              if(side==handSide){
                p.z-=arm*.128;
                p.x+=side*.023*arm;
              }else{
                float pull=typeID==4?.77+.22*smoothstep(-.086,.13,balance.w):0.;
                float lift=1.48*pull;
                p.z+=(-side*balance.w*pace-.039)*arm*(1.-pull);
                p.x+=side*pull*(.116*arm-.172*smoothstep(.68,.94,arm));
                p.yz=mat2(cos(lift),sin(lift),-sin(lift),cos(lift))*(p.yz-vec2(1.39,0.))+vec2(1.39,0.);
                float bend=1.19*pull*smoothstep(.19,.81,arm);
                p.yz=mat2(cos(bend),sin(bend),-sin(bend),cos(bend))*(p.yz-vec2(1.228,-.249))+vec2(1.228,-.249);
              }
            }
            if(b!=${B.head})p.x*=width;
            float torso=smoothstep(.83,1.32,p.y);
            p.y+=p.x*shoulder*torso;
            p.z-=stoop*max(0.,p.y-.94);
            float twist=(.128*sin(phase*.49)+balance.z*pace-.66*lookBack)*torso;
            p.xz=mat2(cos(twist),-sin(twist),sin(twist),cos(twist))*p.xz;
            weaveNormal.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*
              mat2(cos(twist),-sin(twist),sin(twist),cos(twist))*weaveNormal.xz;
            p.x+=(balance.x*pace+.038*sin(phase*2.3))*smoothstep(.15,1.26,p.y);
            p.y+=(balance.y*pace-.009)*smoothstep(.12,.86,p.y);
          #elif KIND == 1
            detail=1.-smoothstep(4.8,13.,distance(cameraPosition,anchor.xyz));
            p+=detail*bend;
            // In the bridge guard a glance precedes a turn of the poll.
            if(abs(anchor.x-466.)<.01 && abs(anchor.w-44.)<.01){
              float notice=1.-smoothstep(2.5,9.,distance(cameraPosition,anchor.xyz));
              float ear=smoothstep(1.86,2.,p.y);
              float swivel=.217*notice+.069*sin(1.92*time);
              float weight=smoothstep(.7,1.07,-p.z)*smoothstep(1.16,1.39,p.y);
              p.x+=weight*swivel*(-p.z-.83);
              p.z+=weight*ear*.069*notice;
              if(b==${B.hhead} && fabric==${P.boots} && abs(p.y-1.758)<.028){
                p.z+=.0046*notice;
                float crescent=smoothstep(-1.154,-1.143,p.z)*notice;
                dye=mix(vec3(.018,.011,.009),vec3(.34,.291,.248),crescent);
                dye+=.361*max(0.,1.-distance(p.yz,vec2(1.764,-1.173))/.009);
              }
            }
            local=p;
            slopeNormal=normal;
            slopeNormal.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*normal.xz;
            // Dye, dark leg points and the hollows under the cloth and harness.
            dye*=mix(1.,clamp(.57+.56*tint.x,.51,1.08),detail);
            if(fabric==${P.hide}){
              float bay=.82+.16*sin(phase*15.81);
              dye=vec3(.156,.096,.057)*bay*(1.-.69*tint.y)*(.52+.57*tint.x);
              dye*=.58+.42*smoothstep(.16,.96,p.y);
            }
            if(fabric==${P.coat}){
              // Draw in the waist. Keep the inset seam on each back panel.
              float cut=smoothstep(1.71,1.85,p.y)*(1.-smoothstep(2.05,2.16,p.y));
              float seam=abs(abs(p.x)-(.068+.09*(p.y-1.65)));
              p.x*=1.-.046*cut*detail;
              dye*=1.-.26*detail*cut*(1.-smoothstep(.002,.022,seam));
              float pleat=sin(73.*p.y+3.*sin(13.*p.z+7.*p.x)+6.*p.x);
              p+=normal*.003*pleat*detail;
              dye*=1.+.085*pleat*detail;
            }
            if(b==${B.tail}) p.x+=.083*sin(2.1*time+phase+3.*p.y)*max(0.,1.38-p.y);
            if((b>=14&&b<=21)||(b>=29&&b<=32)){
              float d=(p.x>0.?3.14:.0)+(p.z>.0?1.71:.0);
              float swing=pace*(1.-smoothstep(.13,.96,p.y));
              p.z+=.286*sin(t+d)*swing;
              p.y+=.12*max(.0,cos(t+d))*swing;
            }
            p.y+=.016*sin(t*2.)*smoothstep(.15,1.,p.y);
            p.z-=.17*max(0.,p.y-1.72);
            #if COVER == 1
              p.y-=.025*sin(time*1.8+phase)*smoothstep(1.16,1.6,p.y);
            #endif
            if(b>=7&&b<=10){
              float a=.95*(1.-smoothstep(1.83,1.98,p.y));
              p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*(p.yz-vec2(1.89,.05))+vec2(1.89,.05);
            }
          #elif KIND == 2
            canvas=p;
            yarnNormal=normal;
            yarnNormal.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*normal.xz;
            float load=smoothstep(1.03,1.51,p.y);
            p.x+=.109*sin(phase)*load;
            p.y+=load*(.126*sin(phase*2.23)-.048);
            p.z+=load*.117*cos(phase);
            dye=pow(max(vec3(0.),color),vec3(.4545))*(1.+.256*sin(phase+3.*p.x));
          #elif KIND == 3
            float a=-(time+march.x)*.83/.55;
            p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;
          #endif
          p.xz=mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*p.xz;
          p.y*=bearing.z;
          float slope=dot(p.xz,grade);
          #if KIND == 2 || KIND == 3
            p.y+=slope;
          #else
            p.y+=slope*(1.-smoothstep(.08,1.28,p.y));
          #endif
          pos=anchor.xyz+p;
          opacity=.46+.13*sin(phase+.44);
          gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
        }`,
      defines: { KIND: mode, COVER: guard ? 1 : 0 },
      fragmentShader: atmosphere +/* glsl */`
        #if KIND == 0
          varying vec4 portrait;
          varying vec2 faceSeed;
          varying vec3 finish, weaveNormal;
        #endif
        varying float opacity;
        varying vec3 dye;
        #if KIND == 2
          varying vec3 canvas, yarnNormal;
        #endif
        #if KIND == 1
          varying vec3 slopeNormal, local;
          varying float detail;
        #endif
        void main(){
          float farFog=smoothstep(4.,23.,length(pos-cameraPosition));
          vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
          #if KIND == 0
            vec3 thread=weaveNormal/max(.001,length(weaveNormal));
            normal=normalize(mix(normal,faceforward(thread,pos-cameraPosition,thread),.82*(1.-finish.x)));
          #elif KIND == 1
            vec3 curved=slopeNormal/max(.001,length(slopeNormal));
            normal=normalize(mix(normal,faceforward(curved,pos-cameraPosition,curved),.96*detail));
          #elif KIND == 2
            vec3 rolled=yarnNormal/max(.001,length(yarnNormal));
            normal=normalize(mix(normal,faceforward(rolled,pos-cameraPosition,rolled),.85));
          #endif
          float edge=max(.0,dot(normal,normalize(sun()+vec3(0.,.73,0.))));
          float bright=max(.0,dot(normal,sun()));
          vec3 cloth=dye*(vec3(.55,.64,.78)+.64*edge+vec3(.71,.41,.132)*bright);
          cloth+=vec3(.139,.083,.034)*bright*pow(1.-min(1.,abs(dot(normal,normalize(pos-cameraPosition)))),2.);
          #if KIND == 0
            // Scattered light on the felt crown and a narrower glint on
            // the blade. The boot leather reflects a low strip of sky.
            vec3 eye=normalize(cameraPosition-pos);
            float grazing=1.-min(1.,abs(dot(eye,normal)));
            float back=smoothstep(-.45,.96,-dot(eye,sun()));
            float edgeLight=(bright+.18)*(.36+.64*back)*grazing*grazing;
            float glint=pow(max(0.,dot(reflect(-sun(),normal),eye)),15.);
            cloth+=vec3(1.,.635,.267)*(
              (.21+.74*finish.y+.37*finish.z)*edgeLight+
              finish.x*(.71*bright+.23*back+1.13*glint)+.42*glint*finish.z);
            vec2 uv=portrait.xy+portrait.z*vec2(.61,.37);
            float fleck=n(uv*306.);
            float fold=sin(uv.y*107.+2.7*sin(uv.x*44.)+1.5*n(uv*31.));
            cloth*=1.+(1.-finish.x)*(.38*(fleck-.5)+.20*(n(uv*51.)-.5)+.074*fold);
            float leather=finish.z*(1.-smoothstep(.4,.52,portrait.y));
            float ridge=.5+.5*sin(99.*portrait.y+17.*portrait.z);
            cloth+=leather*vec3(.105,.114,.128)*(.36+.64*ridge)*(.24+.76*edge);
            cloth*=1.-.43*leather*(1.-smoothstep(.012,.029,portrait.y));
            if(portrait.w>.9){
              vec2 q=portrait.xy-vec2(0.,1.543);
              float pits=smoothstep(.68,.89,n(q*209.))*faceSeed.y;
              float hair=1.-smoothstep(.004,.011,abs(q.y+.116*abs(q.x)));
              cloth*=1.-.26*pits-.68*hair*faceSeed.x*(1.-smoothstep(.023,.041,abs(q.x)))*step(portrait.z,-.056);
            }
          #endif
          #if KIND == 1
            float nap=n(vec2(local.x+local.z*.47,local.y)*vec2(258.,112.));
            float rim=pow(max(0.,1.-abs(dot(normal,normalize(pos-cameraPosition)))),3.);
            cloth+=detail*(cloth*.312*(nap-.5)+vec3(.089,.068,.037)*rim*(.36+edge)*(.31+nap));
          #endif
          #if KIND == 1 && COVER == 1
            // A moving dark pupil behind a wet cornea. Only a slender
            // crescent of the sclera is visible at the outside corner.
            vec2 socket=(local.zy-vec2(-1.165,1.758))/vec2(.021,.016);
            if(dot(socket,socket)<1. && abs(local.x)>.064 && local.y<1.79){
              float glance=1.-smoothstep(2.4,7.4,distance(pos,cameraPosition));
              vec2 iris=socket-vec2(.35*glance,0.);
              cloth=mix(vec3(.061,.037,.026),vec3(.45,.421,.376),
                smoothstep(1.,1.25,length(iris))*.77);
              cloth+=vec3(.68,.771,.82)*exp(-72.*dot(iris-vec2(-.24,.35),iris-vec2(-.24,.35)));
            }
          #endif
          #if KIND == 2
            vec2 uv=vec2(canvas.x+canvas.z*.63,canvas.y-.75*canvas.z);
            vec2 weave=sin(uv*1170.)*(1.-smoothstep(vec2(.001),vec2(.006),fwidth(uv)));
            float thread=.10*(weave.x+weave.y)+.48*(n(uv*144.)-.5);
            // Hemp takes diffuse skylight. Keep the load in the shade
            // of its own folds, with a dull edge to the seams.
            float high=smoothstep(1.,1.17,canvas.y);
            float valley=smoothstep(.89,1.43,canvas.y);
            float light=.54+.33*normal.y+.19*edge+.23*bright;
            cloth=mix(cloth,dye*light*vec3(1.,.95,.87),high);
            cloth*=mix(.65,.79,high)*(.78+.44*n(uv*26.)+thread*high)*(.89+.11*valley);
            vec2 wood=vec2(canvas.x+canvas.z,canvas.y);
            float grainLine=n(wood*vec2(8.,161.)+n(wood*9.));
            float plank=abs(fract((canvas.y-.676)*8.68)-.5);
            float split=smoothstep(.43,.5,plank);
            float pins=length(vec2(abs(canvas.x)-.406,plank*.106));
            vec3 board=cloth*vec3(1.05,.87,.69)*(.62+.83*grainLine)*(1.-.64*split);
            board+=vec3(.147,.079,.03)*smoothstep(.34,.42,plank)*(1.-split)*grainLine;
            board*=1.-.78*(1.-smoothstep(.009,.014,pins));
            cloth=mix(board,cloth,high);
          #elif KIND == 3
            cloth=vec3(.085,.067,.049)+vec3(.118,.099,.064)*edge;
            cloth+=vec3(.398,.243,.11)*bright*(.41+.62*n(pos.xy*52.));
          #endif
          vec3 fog=air(cloth,pos);
          // A single veil across the column. Patchy *density*, not a
          // separate blue overlay on boots at the bottom of the hollow.
          float veil=.08+.19*billow(pos.xz*.12+vec2(time*.02,.0));
          float end=smoothstep(30.,48.,length(pos-cameraPosition));
          #if KIND == 0 || COVER == 1
            end=mix(end,smoothstep(78.,134.,length(pos-cameraPosition)),smoothstep(23.,37.,cameraPosition.x));
          #endif
          // A cart at forty metres used to turn translucent in the glass
          // even while its escort was clearly visible. Fade the same
          // stretch of road for the men, horses, hubs and canvas.
          end=mix(end,smoothstep(103.,134.,length(pos-cameraPosition)),glass);
          // The same haze as the ground behind the men. A distant
          // axle loses coverage, it never turns into a bright disc.
          float spot=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
          if(spot+.0001<end)discard;
          paint(mix(fog,vec3(.358,.409,.515),veil*farFog*(1.23-opacity)*(1.-.89*glass)));
        }`});
    const mesh = new T.Mesh(g, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh, rows, count: 0 };
  }
  const train = line(wagon(), 14, 2), wheels = line(wheel(false).rotateY(Math.PI / 2), 56, 3);
  const draught = line(team(), 7, 1);
  const walking = line(middle(false), order.length, 0);
  // A single box around the entire procession also submitted all the
  // wagons behind the camera in a close-up of the hand.
  const file = line(middle(false, 'near'), order.length*4, 0);
  const further = line(middle(false, 'far'), order.length * 4, 0);
  const pulling = line(middle(true, 'near'), 14, 1);
  const rear = line(horseAndRider('hero','kiver'),rearGuard.length+4,1,true);
  const groups = [walking, train, draught, wheels, file, further, pulling, rear];
  // One instanced draw for contact shadows, in the same sloping frames as
  // the figures. They fade into the hollow together with the feet.
  const contact = new T.InstancedBufferGeometry();
  contact.setIndex([0, 1, 2, 2, 1, 3]);
  contact.setAttribute('position', new T.Float32BufferAttribute([-1,0,-1, 1,0,-1, -1,0,1, 1,0,1], 3));
  const prints = new T.InstancedInterleavedBuffer(new Float32Array((order.length + 112) * 2 * 7), 7).setUsage(T.StreamDrawUsage);
  contact.setAttribute('where', new T.InterleavedBufferAttribute(prints, 3, 0));
  contact.setAttribute('floorData', new T.InterleavedBufferAttribute(prints, 4, 3));
  const shade = new T.Mesh(contact, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms:{glass:u.glass},
    vertexShader: /* glsl */ `
      uniform float glass;
      attribute vec3 where;
      attribute vec4 floorData;
      varying vec2 uvShadow;
      varying float density;
      void main(){
        uvShadow=position.xz;
        vec2 d=uvShadow*floorData.zw;
        float dawn=smoothstep(47.,121.,where.x)*(1.-smoothstep(710.,952.,where.x));
        float lengthen=3.86*dawn*smoothstep(86.,135.,where.x)*step(.51,floorData.z)*(1.-step(.8,floorData.z));
        float fraction=(1.-position.x)*.5;
        d.x-=lengthen*fraction;
        d.y+=lengthen*fraction*.34;
        uvShadow.x=1.-2.*fraction;
        uvShadow.y*=1.+.78*dawn*step(floorData.z,.55);
        d.y-=d.x*.19;
        density=mix(.76,.43,dawn)*(1.-smoothstep(6.+glass*43.,25.+glass*84.,distance(cameraPosition,where)));
        density*=1.-.23*glass;
        gl_Position=projectionMatrix*viewMatrix*vec4(where+vec3(d.x,.021+dot(d,floorData.xy),d.y),1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 uvShadow;
      varying float density;
      void main(){
        gl_FragColor=vec4(.002,.001,.004,density*(1.-smoothstep(.02,1.,dot(uvShadow,uvShadow))));
      }`,
  }));
  shade.material.forceSinglePass = true;
  shade.frustumCulled = false;
  shade.renderOrder = -2;
  scene.add(shade);
  const m = new T.Matrix4(), view = new T.Frustum(), bound = new T.Sphere();
  function at(mesh: ReturnType<typeof line>, i: number, x: number, z: number, height = 1, angle = 0, lift = 0, motion?: Motion) {
    const distance = Math.max(Math.abs(x - camera.position.x), Math.abs(z - camera.position.z));
    if (distance > 48+86*u.glass.value && mesh !== walking && mesh !== rear) return;
    const soldier = mesh === walking;
    const projected=distance*Math.min(1,2.1/camera.projectionMatrix.elements[5]);
    // In a narrow field the nearest ranks cover as many pixels as
    // nearby walkers on the road. Keep their faces, straps and boots.
    if (soldier && u.glass.value>.98 && projected<(pocket?7:11)) mesh=walking;
    else if (soldier && distance>(pocket?20:32)) mesh=projected>(pocket?20:32) || distance>84?further:file;
    else if(soldier && distance>(pocket?8:11))mesh=file;
    if (mesh === draught && distance > 11 && (u.glass.value<.98||projected>(pocket?6:9))) mesh = pulling;
    const y = surfaceHeight(x, z) + lift;
    bound.center.set(x, y + (mesh === wheels ? 0 : 1), z);
    bound.radius = mesh === train ? 3.65 : mesh === wheels ? .63 : mesh === draught || mesh === pulling ? 2.22 : 1.84;
    if (soldier) cast.add(x, y, z, height, distance, u.sunlight.value, u.glass.value, view);
    if (!view.intersectsSphere(bound)) return;
    const buffer = mesh.rows.array, j = mesh.count++ * mesh.rows.stride;
    buffer[j] = x; buffer[j + 1] = y; buffer[j + 2] = z; buffer[j + 3] = i;
    buffer[j + 4] = Math.cos(heading + angle);
    buffer[j + 5] = Math.sin(heading + angle);
    buffer[j + 6] = height;
    const sx = surfaceHeight(x + .5, z) - surfaceHeight(x - .5, z);
    const sz = surfaceHeight(x, z + .5) - surfaceHeight(x, z - .5);
    buffer[j + 7] = sx; buffer[j + 8] = sz;
    buffer[j + 9] = motion?.lag ?? 0;
    buffer[j + 10] = mesh === rear ? 0 : (motion?.pace ?? 1);
    buffer[j + 11] = motion?.signal ?? 0;
    if (soldier) walkSample(buffer, j + 12, i, columnTime.value + buffer[j + 9]);
    if (distance < 48+u.glass.value*62) {
      const a = prints.array, first = 7 * contact.instanceCount++;
      a[first] = x; a[first + 1] = y-lift; a[first + 2] = z;
      a[first + 3] = sx; a[first + 4] = sz;
      a[first + 5] = mesh===wheels ? .36 : soldier ? .52 : 1.79;
      a[first + 6] = mesh===wheels ? .156 : mesh === train ? 1.09 : .43;
    }
  }
  const steam=exhale(u),bridle=new T.Matrix4().makeRotationY(heading+Math.PI);
  bridle.setPosition(466,surfaceHeight(466,centre(466)+3.55)-.06,centre(466)+3.55);
  scene.add(steam.mesh);
  return (t: number, motion?: Motion[],queue?:Queue) => {
    columnTime.value = t;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    debris(view);
    for (const mesh of groups) mesh.count = 0;
    contact.instanceCount = 0;
    // Repeat through the fog, retaining the delay, path and wheel phase
    // of the instance used by Passage for collisions on the near road.
    const eye = camera.position.x;
    steam.mesh.visible=Math.abs(eye-466)<23;
    if (steam.mesh.visible)steam.update(bridle,t*.94);
    if(Math.abs(eye-466)<107)at(rear,44,466,centre(466)+3.55,.983,Math.PI);
    if(eye>933){
      at(rear,53,1053.5,centre(1053.5)+5.39,1.021,.7);
      at(rear,54,1060,centre(1060)-4.61,.958,-.12);
      at(rear,55,1067,centre(1067)+3.42,1,.06);
    }
    if(queue&&eye>536){
      for(const [i,f] of queue.fast.entries())
        at(walking,153+i,f.x,centre(f.x)+f.d,1.012+i*.019,.024,0,
          {side:0,angle:0,lag:(f.x-635+i*4.7)/.83-t,pace:f.x>=943-i*4.7?0:1,signal:0});
      if(eye>895)queue.carts.forEach(({x,d,motion:m},k)=>{
        const z=centre(x)+d, i=k+13;
        at(train,i,x,z,1,0,0,m);
        at(draught,i,x+2.46,z-.4674,1,0,0,m);
        for(let a=0;a<4;a++) {
          const dx=a<2?-.66:.66,dz=a%2?-.66:.66;
          at(wheels,i*4+a,x+dx+.19*dz,z+dz-.19*dx,1,0,.55,m);
        }
      });
    }
    if(eye<196) rearGuard.forEach(([x,z,a],i)=>at(rear,27+i,x,z,.973+.016*i,a));
    for (let i = 0; i < order.length; i++) {
      const o = order[i], move = motion?.[i];
      const first = marcherX(i,loop(o.x + .83 * (t + (move?.lag ?? 0)), eye),t+(move?.lag??0));
      const depth = eye < 36 ? 49 : 134;
      const repeat=depth===49?52:156;
      for (let x = first - repeat; x <= first + repeat; x += 52) {
        if (Math.abs(x - eye) > depth || !present(i, x, t + (move?.lag ?? 0))) continue;
        const lane = -3.24 + o.z;
        const bend = Math.atan(.19 - (fileBend(x + .5, lane) - fileBend(x - .5, lane))) - Math.atan(.19);
        const angle = o.turn * .58 + bend + (move?.angle ?? 0);
        const cohort = Math.round((x - o.x - .83 * (t + (move?.lag ?? 0))) / 52);
        const id = i + 59 * cohort;
        // The next company is drawn from the same table of Russian
        // privates (Tselorungo, table 49), without cloning the first.
        const height = cohort === 0 ? o.h : statureOf(i, id * 17.41, { ranks: 3, columnFiles: 18 }, true);
        at(walking, id, x, -19.52 - .19 * x + o.z + fileBend(x, -3.24 + o.z) + (move?.side ?? 0), height, angle, 0, move);
      }
    }
    for (let i = 0; i < 4; i++) {
      const move = motion?.[order.length + i], angle = move?.angle ?? 0;
      const first = loop(.83 * (t + (move?.lag ?? 0)) - .32 + i * 13, eye);
      const fx = forwardX(angle), fz = forwardZ(angle);
      const reach=u.glass.value>0?156:52;
      for (let x = first - reach; x <= first + reach+1; x += 52) {
        if (!present(order.length + i, x, t + (move?.lag ?? 0))) continue;
        const z = -16.28 - .19 * x + (move?.side ?? 0);
        at(train, i, x, z, 1, angle, 0, move);
        at(draught, i, x + 2.46 * fx, z + 2.46 * fz, 1, angle, 0, move);
        for (let j = 0; j < 4; j++) {
          const dx = j < 2 ? -.66 : .66, dz = j % 2 ? -.66 : .66;
          at(wheels, i * 4 + j, x + fx * dx - fz * dz, z + fz * dx + fx * dz, 1, angle, .55, move);
        }
      }
    }
    cast.finish();
    shade.visible = contact.instanceCount > 0;
    if (shade.visible) prints.needsUpdate = true;
    for (const group of groups) {
      group.mesh.geometry.instanceCount = group.count;
      group.mesh.visible = group.count > 0;
      if (group.count) group.rows.needsUpdate = true;
    }
    return view;
  };
}
