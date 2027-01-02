import type { Grip } from './glove';
import * as T from 'three';
import { Kit } from '../room/props';
import { buildPeople } from '../room/people';
import { lookout, topZ } from './way';
import { surfaceHeight } from './land';
import type { Figure } from '../../types/sandbox';
import type { Journey } from './journey';
import { smooth } from './ride';
import { atmosphere, type Air } from './air';
import { verticalField } from './watch';
import { battery, rearGuard } from './scenery';

const note: Figure['note'] = {
  text: 'Наблюдатель на высоте', evidence: 'reconstruction', provenance : [],
  basis: 'Реконструкция. Михайловский-Данилевский, ч. 2, с. 268. Трубка упомянута на передовой цепи.',
};

// Metal, the stitched cover and the two optical faces share a single draw.
// The glancing reflection is sampled from the same sky as the wet road.
function instrument(u:Air) {
  const k=new Kit(), brass=0xd2a35c, black=0x281e17, russet=0x71381f;
  const band=(a:number,b:number,r:number,colour:number,id=0)=>
    k.stick([0,0,a],[0,0,b],r,r,colour,56,id);
  band(-.07,.198,.0248,russet,1);
  band(-.215,-.062,.022,brass);
  band(-.275,-.215,.0186,brass);
  for (const [a,b,r] of [[-.281,-.254,.024],[-.224,-.204,.025],[-.071,-.05,.028],[.155,.211,.034],[.21,.254,.039]]) {
    band(a,b,r,brass);
    for (const t of [a+.002,b-.003]) {
      k.arc(r,.00132,0xe7b86c,[0,0,t],undefined,undefined,6,48);
      k.arc(r,.00063,0x543316,[0,0,t+.0018],undefined,undefined,6,48);
    }
    band(a+.006,a+.007,r+.0002,0x815020);
  }
  // A single seam in the leather, broken by the gloved hand.
  for(let i=0;i<35;i++){
    const z=-.049+.0058*i;
    k.stick([-.0245,.004,z],[-.0249,.0003,z+.0034],.00046,.00048,0xc3925c,5,1);
  }
  band(-.288,-.281,.022,black,3);
  band(.254,.255,.035,black,3);
  for(const [z,rad] of [[.255,.0315],[-.288,.010]]) {
    const lens=new T.SphereGeometry(rad,48,16).scale(1,1,.16);
    k.put(lens,0xffffff,[0,0,z],undefined,2);
    k.arc(rad+.00052,.0008,0x9d692d,[0,0,z],undefined,undefined,6,48);
  }
  return new T.Mesh(k.done(),new T.ShaderMaterial({
    uniforms:u, vertexColors:true,
    vertexShader: /* glsl */ `
      attribute float glow;
      varying vec3 local, tint, face, pos;
      varying float kind;
      void main(){
        local=position;
        pos=(modelMatrix*vec4(position,1.)).xyz;
        face=mat3(modelMatrix)*normal;
        tint=color;
        kind=glow;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:atmosphere + /* glsl */ `
      varying vec3 local, tint, face;
      varying float kind;
      void main(){
        vec3 normal=normalize(face), eye=normalize(cameraPosition-pos);
        float edge=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
        float daylight=.22+.27*max(0.,normal.y)+.51*max(0.,dot(normal,sun()));
        vec3 base=pow(tint,vec3(.455));
        vec3 reflected=reflect(-eye,normal);
        vec2 grainUV=vec2(local.z,dot(local.xy,vec2(.69,-.724)));
        vec3 colour;
        if(kind>2.5) {
          colour=base*(.24+.61*daylight);
        }else if(kind>1.5){
          // A little blue skylight in the convex objective. No modern
          // interference coating or aiming reticle.
          float rim=smoothstep(.78,1.,length(local.xy)/(local.z>0.?.0315:.010));
          float window=smoothstep(-.08,.06,reflected.y);
          vec3 glint=mix(vec3(.104,.071,.041),overcast(reflected),window);
          float flash=pow(max(0.,dot(sun(),reflected)),285.);
          colour=vec3(.021,.028,.033)+glint*(.27+.54*edge)+vec3(.86,.63,.32)*flash;
          colour*=1.-.67*rim;
        }else if(kind>.5){
          float pores=n(grainUV*1300.)-.5;
          float crease=billow(grainUV*vec2(68.,319.));
          float grazing=pow(max(0.,dot(reflected,sun())),17.);
          float seam=smoothstep(.021,.024,-local.x)*exp(-abs(local.y-.002)*495.);
          colour=base*(.41+.53*daylight)*(.64+.53*crease+.26*pores)*(1.-.43*seam);
          colour+=vec3(.132,.086,.047)*(grazing+edge);
        }else{
          // Turned brass reflects dark earth, the horizon and the
          // moving bright opening above the trees at grazing angles.
          float scuff=.14*(billow(grainUV*174.)-.5)+.11*(n(grainUV*vec2(1755.,48.))-.5);
          float land=smoothstep(-.09,.05,reflected.y+scuff*.49);
          float line=exp(-abs(reflected.y-.066+scuff*.32)*22.);
          vec3 sky=mix(vec3(.164,.122,.089),overcast(reflected),land);
          float glow=pow(max(0.,dot(reflected,sun())),61.);
          colour=base*(vec3(.061+.11*daylight+scuff)+sky*.94+.383*line+.2*edge);
          colour+=vec3(1.,.72,.39)*(glow*.95+line*.136);
        }
        paint(air(colour,pos));
      }`
  }));
}

export function hill(scene: T.Scene, camera: T.PerspectiveCamera, u: Air) {
  const male: Figure = {
    id : lookout.person.id, dress: 'guard-horse-officer-1812', space: 'field', pose: 'stand', years : 36,
    at : [133.46, topZ+3.12], depth : -surfaceHeight(133.46, topZ+3.12), turn : -47, height : 1.7,
    wears : {hat: 'forage',kit: 'off'}, does : [{act: 'warm',note}], note,
  };
  const human = buildPeople([male], {year : 1812})!;
  human.fineNow();
  const spaces = new Set<string>();
  const glass = instrument(u), rest = new T.Vector3(132.27, surfaceHeight(132.27, topZ-.86)+.868, topZ-.86);
  const table = new T.Quaternion().setFromEuler(new T.Euler(-.029, -.54, .17, 'YXZ'));
  // The wider objective tilts the tube on the timber. Keep the contact
  // shadow underneath both ends and let it fall away as the hand rises.
  const shade = new T.Mesh(new T.PlaneGeometry(.26,.68),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{weight:{value:1}},
    vertexShader:`varying vec2 p;
      void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float weight;
      void main(){
        float d=length(vec2(p.x,max(0.,abs(p.y)-.72)*2.6));
        gl_FragColor=vec4(.028,.015,.008,.65*weight*exp(-6.*d*d));
      }`
  }));
  shade.position.copy(rest);
  shade.position.y-=.0305;
  shade.rotation.set(-Math.PI/2,-.54,0,'YXZ');
  const sight = new T.Vector3(), pivot = new T.Vector3(), aim = new T.Quaternion(), start = new T.Quaternion();
  const turn = new T.Euler(), axial=new T.Vector3(0,0,1);
  const markers=[...rearGuard,...battery].map(([x,z],i)=>{
    const rider=i<rearGuard.length;
    return {
      at:new T.Vector3(x,surfaceHeight(x,z)+(rider?1.7:.75),z),
      rider,
    };
  });
  scene.add(human.mesh, glass, shade);
  return {
    at:glass.position,
    hit(x:number,y:number,observing:boolean) {
      if (observing || !glass.visible) return false;
      // Test the projected length of the tube. A light tap near either
      // end should be as good as touching the middle of the barrel.
      const a = new T.Vector3(0,0,-.288).applyMatrix4(glass.matrixWorld).project(camera);
      const b = new T.Vector3(0,0,.255).applyMatrix4(glass.matrixWorld).project(camera);
      if (Math.abs(a.z)>1 || Math.abs(b.z)>1) return false;
      const dx=(b.x-a.x)*innerWidth/2, dy=(a.y-b.y)*innerHeight/2;
      const px=x-(1+a.x)*innerWidth/2, py=y-(1-a.y)*innerHeight/2;
      const t=T.MathUtils.clamp((px*dx+py*dy)/Math.max(1,dx*dx+dy*dy),0,1);
      return Math.hypot(px-t*dx,py-t*dy)<Math.max(24,.10*Math.hypot(dx,dy));
    },
    dispose() {
      human.dispose();glass.geometry.dispose();glass.material.dispose();
      shade.geometry.dispose();shade.material.dispose();
    },
    update(j: Journey, grip: Grip, s: number, warm = false) {
      const w = j.watch, r = j.ride, lift = w.lift, through = w.iris;
      human.mesh.visible = warm || Math.abs(camera.position.x-133)<84;
      if (human.mesh.visible) human.update(s,'field',spaces);
      glass.visible = warm || Math.abs(camera.position.x-133)<64;
      shade.visible=warm || lift<.13&&Math.abs(camera.position.x-133)<16;
      shade.material.uniforms.weight.value=1-smooth(lift/.13);
      const {palm,top,exit}=grip;
      aim.setFromUnitVectors(axial,sight.subVectors(top,exit).normalize());
      glass.position.lerpVectors(rest, palm, lift);
      glass.position.y += .21*Math.sin(lift*Math.PI);
      glass.quaternion.slerpQuaternions(table, aim, lift);
      if (!lift && !through) return 0;
      const g = glass.position;
      // Look along the forearm and then over the brow. The forearm and
      // glove here are the rider's ordinary bones, including on foot.
      pivot.set(-.42, .28, .12).applyAxisAngle(T.Object3D.DEFAULT_UP, r.yaw).add(palm);
      // Retain the off-axis riding lens until the wrist is raised.
      // Otherwise the first millimetre of motion snaps the picture up.
      const projection=camera.projectionMatrix.elements;
      const sx=projection[0],sy=projection[5],shift=projection[9];
      camera.position.lerp(pivot, lift);
      start.copy(camera.quaternion);
      camera.lookAt(sight.copy(g));
      camera.quaternion.slerpQuaternions(start, aim.copy(camera.quaternion), lift);
      const eyeX = r.x-.448, eyeZ = r.z-.49;
      pivot.set(eyeX, surfaceHeight(eyeX, eyeZ)+(j.standing ? 1.68 : 2.26), eyeZ);
      const turnToField=smooth((through-.22)/.51);
      camera.position.lerp(pivot,turnToField);
      aim.setFromEuler(turn.set(-w.tilt+.00042*Math.sin(1.68*s), w.yaw+.00066*Math.sin(s*1.19), 0,'YXZ'));
      camera.quaternion.slerp(aim,turnToField);
      const handFov=verticalField(42,camera.aspect);
      const viewFov=verticalField(w.field,camera.aspect);
      camera.fov=T.MathUtils.lerp(T.MathUtils.lerp(camera.fov,handFov,lift),viewFov,smooth((through-.27)/.73));
      camera.updateProjectionMatrix();
      if(through===1){
        // Fill a square buffer with just the field visible to one eye.
        // This same cone selects landscape batches and marching figures.
        projection[0]=projection[5]=1/Math.tan(w.field*Math.PI/360);
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      }else if(lift<1){
        projection[0]=T.MathUtils.lerp(sx,projection[0],lift);
        projection[5]=T.MathUtils.lerp(sy,projection[5],lift);
        projection[9]=shift*(1-lift);
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      }
      glass.visible=through<.55;
      if(through>.99) {
        camera.updateMatrixWorld();
        w.subject='';
        // Only label a group that the player has centred and brought
        // into focus. The exact positions, like the observers, are staged.
        for(const mark of markers) {
          const z=sight.copy(mark.at).applyMatrix4(camera.matrixWorldInverse).z;
          if(z>=0 || Math.abs(1/z+1/w.focus)>.006)continue;
          sight.applyMatrix4(camera.projectionMatrix);
          const offset=Math.hypot(sight.x,sight.y);
          if(offset<.42) {w.subject=mark.rider?'riders':'battery';break}
        }
      }
      return T.MathUtils.lerp(camera.position.distanceTo(g), w.focus, turnToField);
    },
  };
}
