import * as T from 'three';
import { dice, type Air } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { Batch, type Point } from './work';

// The print of each wheel presses down the high spots of the mud. Water
// gathers in those depressions. Both use the same sampled height field.
export function yard(root: T.Group, assets: Wardrobe, air: Air, feet: T.Vector3[]) {
  const rnd = dice(101), maps = assets.maps;
  const g = new T.PlaneGeometry(28, 20, 180, 120).rotateX(-Math.PI/2).translate(-2, .009, 4.4);
  const ground = new T.MeshStandardMaterial({
    map:maps.earth, normalMap:maps['earth-NR'], roughness:.88, normalScale:new T.Vector2(.165, .165)
  });
  ground.onBeforeCompile = s => {
    Object.assign(s.uniforms, {feet:{value:feet}, mud:{value:maps['earth-H']}, grain:air.grain, yardHour:air.time});
    s.vertexShader = 'varying vec2 yard;\n'+s.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      yard=position.xz;
      vMapUv=yard*.47;
      vNormalMapUv=vMapUv;`);
    // Pack strips blank GLSL lines. Keep the separator outside the shader
    // literal so Three’s #define STANDARD still starts on its own line.
    s.fragmentShader = /* glsl */ `
      varying vec2 yard;
      uniform sampler2D grain, mud;
      uniform vec3 feet[4];
      uniform float yardHour;
      float noiseAt(vec2 p){return texture2D(grain,p/256.).r;}
      float spot(vec2 p, vec2 centre, vec2 size){
        vec2 v=(p-centre)/size;
        return exp(-dot(v,v));
      }
      float track(float d){
        float a=abs(abs(d)-.646);
        return exp(-a*a*140.)-.25*exp(-pow(13.*abs(a-.148),2.));
      }
      float shoe(vec2 p){
        float r=floor(p.y/.76);
        p.x+=.12*sign(sin(r*8.))+.091*sin(r*3.1);
        p.y=.76*(fract(p.y/.76)-.5);
        float d=length(p*vec2(15.,12.));
        return (.59*exp(-d*d)+.47*exp(-pow(5.*abs(d-.8),2.)))*(1.-smoothstep(.05,.086,p.y));
      }` + '\n' + s.fragmentShader.replace('#include <map_fragment>', /* glsl */ `
        #include <map_fragment>
        vec2 p=yard;
        float silt=texture2D(mud,vMapUv).r;
        float n=noiseAt(2.3*p)*.49+.28*noiseAt(p*7.)+.14*noiseAt(19.*p)+.09*noiseAt(78.*p);
        float u=p.x+4.1+.12*p.y-.067*p.y*p.y+.09*(n-.5);
        float v=p.y+2.24-.32*p.x+1.4*sin(.47*p.x)+.14*n;
        float rut=max(max(track(u),track(v)),track(p.x-.16*p.y+1.7+.35*cos(p.y*.7)+.06*n));
        float print=max(shoe(vec2(u-.07,p.y)),shoe(vec2(p.x+1.9+.12*p.y,p.y+.18)));
        float low=.52*spot(p,vec2(-.13,-1.96),vec2(1.54,.71))+.4*spot(p,vec2(-5.4,-1.33),vec2(1.23,.86))
          +.42*spot(p,vec2(-1.01,-.55),vec2(1.25,.86))+.4*spot(p,vec2(-3.4,-3.1),vec2(.95,1.73));
        float dust=spot(p,vec2(-.19,-3.81),vec2(3.39,.89))+.82*spot(p,vec2(2.68,-3.64),vec2(2.4,1.64));
        low+=.44*spot(p,vec2(-2.66,-1.25),vec2(.673,1.16))+.53*spot(p,vec2(-.56,5.74),vec2(1.96,.79));
        float level=low+.58*n+.206*rut-.244*silt-.081-.43*dust;
        float wet=smoothstep(.095,.34,level);
        float pool=smoothstep(.307,.51,level+.043*(n-.5));
        float shade=1.-.64*spot(p,(feet[2].xz+feet[3].xz)*.5,vec2(.4,.38))-.75*spot(p,(feet[0].xz+feet[1].xz)*.5,vec2(.39,.5))
          -.55*spot(p,vec2(-7.33,-2.07),vec2(1.4,.72));
        shade*=.52+.48*smoothstep(-5.62,-4.51,p.y);
        shade*=1.-.31*spot(p,vec2(.1,-3.65),vec2(1.16,.36));
        shade*=.48+.52*smoothstep(-7.8,-5.7,p.x);
        shade*=1.-.58*smoothstep(.46,3.41,p.x);
        shade*=1.-.82*spot(p,vec2(4.4,-3.43),vec2(2.53,.91));
        float contact=1.;
        for(int i=0;i<4;i++){
          vec2 anchor=feet[i].xz+vec2(0.,.046);
          float blur=feet[i].y;
          contact*=1.-.99*spot(p,anchor,vec2(.125,.215)+blur*.23)*exp(-3.*max(0.,blur-.12));
          contact*=1.-.54*spot(p,anchor+vec2(.36,.11),vec2(.61,.19));
        }
        vec3 dirt=diffuseColor.rgb*vec3(.363,.309,.246)*(.31+.87*n)+vec3(.041,.026,.015)*max(.0,.23+1.53*dust-.57*wet);
        diffuseColor.rgb=dirt*(1.-.55*rut)*(1.-.85*print)*mix(1.34,.46,wet)*shade;
      `).replace('#include <roughnessmap_fragment>', `
        float roughnessFactor=mix(.96,.69,wet)-.14*pool;
      `).replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        normal=normalize(mix(normal,mat3(viewMatrix)*normalize(vec3(.03*(n-.5),1.,.045*(silt-.5))),pool));
      `).replace('#include <opaque_fragment>', /* glsl */ `
        vec3 r=reflect(normalize(vec3(p.x,.0,p.y)-cameraPosition),vec3(0.,1.,0.));
        vec2 q=cameraPosition.xy+(cameraPosition.z+5.5)*r.xy/max(.01,-r.z);
        q+=vec2(.11*(silt-.45),.27*(n-.5));
        float glow=spot(q,vec2(1.19,3.34),vec2(.83,1.53));
        vec3 reflected=mix(vec3(.045,.036,.024),vec3(.12,.13,.145),smoothstep(3.6,4.6,-q.x+.5*n));
        float shape=spot(q,vec2(-2.2,1.64),vec2(.86,.91));
        float pass=1.-.74*spot(vec2(mod(yardHour+2.5,13.),0.),vec2(1.27,0.),vec2(.45,1.));
        reflected+=vec3(1.04,.47,.118)*(glow+.96*shape*pass);
        if(r.z>-.001)reflected=mix(vec3(.19,.202,.24),vec3(.073,.069,.058),abs(r.y));
        outgoingLight+=vec3(.104,.041,.006)*spot(p,vec2(-2.215,-3.49),vec2(.86,2.57))*pass*(.37+.67*wet);
        outgoingLight=contact*mix(outgoingLight,reflected*(.54+.53*n)*shade,pool*.843);
        #include <opaque_fragment>
      `);
  };
  const surface = new T.Mesh(g, ground);
  surface.receiveShadow = true;
  root.add(surface);
  const b = new Batch();
  for (let i = 0;i<2480;i++) {
    const spread = i%4===0;
    const x = spread?rnd()*12-9:(i%3 ? -6.4 : .54)+(rnd()+rnd()-1)*2.9;
    const z = -5.52+7.6*rnd(), a = 6.28*rnd(), l = .02+.208*rnd();
    b.stick([x, .011+rnd()*.01, z], [x+l*Math.sin(a), .014+rnd()*.006, z+l*Math.cos(a)], .0034+.003*rnd(), [0xb79654, 0x866535, 0x745c36, 0xd0b072][i%4], .0012, 3);
  }
  for (let i = 0;i<165;i++) {
    const x = -1+Math.sin(i)*3.6+(.5-rnd())*.9;
    const w = .016+rnd()*.05;
    b.oval([x, .007, -5.51+rnd()*6], [w, .38*w, w*.85], i%3 ? 0x3a2a1e : 0x6a543f);
  }
  for (let i = 0;i<42;i++) {
    const w = .032+.043*rnd();
    b.oval([(i%2 ? -5.9 : .89)+.45*rnd(), .019+rnd()*.035, -2.75+.37*rnd()], [w, w*.72, w*.89], i%3?0x392815:0x4c3c24);
  }
  for(const [x,z] of [[-4.535,-.76],[-.17,1.854],[1.637,-2.45],[-4.814,1.63]]){
    for(let j=0;j<15;j++){
      const w=.028+.044*rnd(), a=rnd()*6.28, r=.236*rnd();
      b.oval([x+r*Math.cos(a),.023+.043*rnd(),z+r*Math.sin(a)],[w,.826*w,.748*w],j%3?0x463218:0x2e2315);
    }
  }
  for(let i=0;i<6;i++){
    const z=-2.56+i*.267,x=-.093-i*.13;
    b.box([x,.034,z],[1.403-.29*rnd(),.064,.223],i%3?0x644831:0x816044,[.072*rnd(),-.274+.062*rnd(),.013]);
    for(let j=0;j<13;j++){
      const offset=rnd()-.48;
      b.box([x+offset,.069,z+offset*.26+.137*(rnd()-.5)],[.123,.007,.007],j%3?0x473222:0x977657,[0,-.252,0]);
    }
  }
  b.finish(root, undefined, false);
}

// Clothe the existing square ballast in a hollow half log. Work in the
// well's local axes so its tie, load and pole always meet at the same pin.
export function ballast(root:T.Group,scene:T.Scene,assets:Wardrobe){
  const well=scene.getObjectByName('Улица: well') as T.InstancedMesh;
  if(!well)return;
  const cradle=new T.Group();
  const m=new T.Matrix4();
  well.getMatrixAt(0,m);
  m.decompose(cradle.position,cradle.quaternion,cradle.scale);
  root.add(cradle);
  const timber=new Batch(true), load=new Batch(), random=dice(614);
  const knot=0xa98451;
  // Staves below the pile follow the belly of the trough. Cut ends,
  // checks and two turns of rope under each end of the pole.
  for(let i=-6;i<=6;i++){
    const a=i*.258;
    const y=2.782-.524*Math.cos(a),z=.335*Math.sin(a);
    const x=2.747+random()*.057;
    timber.stick([x,y,z],[3.934-random()*.12,y+.03*random(),z],.074,[0x9d6b40,0x795234,0xa0734c][(i+6)%3],.068,9);
    load.stick([x-.008,y,z],[x,y,z],.065,0xb98e5d,.064,10);
  }
  for(const x of [2.94,3.727]){
    const at=x<3?3.09:2.83;
    for(let i=0;i<4;i++){
      const u=x+.022*i;
      const path:Point[]=[[u,at+.038,-.061],[u,at+.078,.013],[u,at,.065]];
      for(let j=0;j<=18;j++){
        const a=(9-j)*.18;
        path.push([u,2.78-.60*Math.cos(a),.412*Math.sin(a)]);
      }
      const shift=i*.008;
      path.push([u,at-.11,-.073-shift]);
      load.line(path,.015,i%2?knot:0x795735,44,true);
    }
    for(let j=0;j<5;j++)timber.stick([x,2.399+j*.09,-.307],[x,2.405+j*.09,.306],.052,0x825532);
  }
  load.oval([3.31,2.785,0],[.469,.127,.32],0x4a3825);
  for(let i=0;i<39;i++){
    const p:Point=[3.002+.701*random(),2.824+.048*random(),(random()-.5)*.487];
    const r=.048+.077*random();
    const g=new T.DodecahedronGeometry(r);
    // Batch uses an indexed draw.
    g.setIndex(Array.from({length:g.attributes.position.count},(_,j)=>j));
    load.add(g.scale(1,.69,.94),[0x6c6253,0x8c8268,0x52453c,0x9f917d][i%4],p,[random(),random(),random()]);
  }
  timber.stick([3.375,2.71,0],[3.898,2.25,0],.061,0x74543d);
  timber.finish(cradle,new T.MeshStandardMaterial({map:assets.maps.bark,normalMap:assets.maps['bark-NR'],normalScale:new T.Vector2(.43,.43),color:new T.Color(1.6,1.59,1.62),roughness:.93,vertexColors:true}),false);
  load.finish(cradle,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}),false);
}
