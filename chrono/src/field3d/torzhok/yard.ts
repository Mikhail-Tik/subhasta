import * as T from 'three';
import { dice, type Air } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { Batch } from './work';

// The print of each wheel presses down the high spots of the mud. Water
// gathers in those depressions. Both use the same sampled height field.
export function yard(root: T.Group, assets: Wardrobe, air: Air, feet: T.Vector3[]) {
  const rnd = dice(101), maps = assets.maps;
  const g = new T.PlaneGeometry(28, 20, 180, 120).rotateX(-Math.PI/2).translate(-2, .009, 4.4);
  const ground = new T.MeshStandardMaterial({
    map:maps.earth, normalMap:maps['earth-NR'], roughness:.88, normalScale:new T.Vector2(.165, .165)
  });
  ground.onBeforeCompile = s => {
    Object.assign(s.uniforms, {feet:{value:feet}, mud:{value:maps['earth-H']}, grain:air.grain});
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
        float rut=max(track(u),track(v));
        float print=max(shoe(vec2(u-.07,p.y)),shoe(vec2(p.x+1.9+.12*p.y,p.y+.18)));
        float low=.52*spot(p,vec2(-.13,-1.96),vec2(1.54,.71))+.4*spot(p,vec2(-5.4,-1.33),vec2(1.23,.86))
          +.42*spot(p,vec2(-1.01,-.55),vec2(1.25,.86))+.4*spot(p,vec2(-3.4,-3.1),vec2(.95,1.73));
        float level=low+.49*n+.13*rut-.28*silt-.043;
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
        vec3 dirt=diffuseColor.rgb*vec3(.27,.215,.174)*(.36+.84*n);
        diffuseColor.rgb=dirt*(1.-.45*rut)*(1.-.72*print)*mix(1.24,.34,wet)*shade;
      `).replace('#include <roughnessmap_fragment>', `
        float roughnessFactor=mix(.96,.69,wet)-.14*pool;
      `).replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        normal=normalize(mix(normal,mat3(viewMatrix)*normalize(vec3(.03*(n-.5),1.,.045*(silt-.5))),pool));
      `).replace('#include <opaque_fragment>', /* glsl */ `
        vec3 r=reflect(normalize(vec3(p.x,.0,p.y)-cameraPosition),vec3(0.,1.,0.));
        vec2 q=cameraPosition.xy+(cameraPosition.z+5.5)*r.xy/max(.01,-r.z);
        q+=vec2(.11*(silt-.45),.27*(n-.5));
        float glow=spot(q,vec2(2.11,3.98),vec2(.63,1.88));
        vec3 reflected=mix(vec3(.045,.036,.024),vec3(.12,.13,.145),smoothstep(3.6,4.6,-q.x+.5*n));
        reflected+=vec3(1.01,.49,.118)*(glow+.31*spot(q,vec2(-2.2,1.64),vec2(.63,1.01)));
        outgoingLight=contact*mix(outgoingLight,reflected*(.54+.53*n)*shade,pool*.78);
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
  b.finish(root, undefined, false);
}
