import { saddleView } from './sectors';
import { drawArm, rest } from './watering';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { surfaceHeight } from './land';
import { seat } from './seat';
import { smooth, type Ride } from './ride';
import * as T from 'three';
import type { Figure } from '../../types/sandbox';
import { glove } from './glove';
import { person, plantBoots } from './portrait';
import { Carving, LEATHER, LINEN, METAL } from './carving';
import type { Wardrobe } from './skins';

// The metalwork, seams and coat tails have rigid weights in the same bind
// space as the gloves. One skin, one upload, and a finish for each panel.
function bindTrim(officer: ReturnType<typeof person>, material: T.MeshStandardMaterial) {
  const coat = officer.man.getObjectByName('Coat') as T.SkinnedMesh;
  const parts: T.BufferGeometry[] = [];
  for (const key of ['chest', 'pelvis', 'armL', 'armR', 'handL', 'handR']) {
    const joint = officer.bones[key], bone = coat.skeleton.bones.indexOf(joint);
    for (const item of [...joint.children]) {
      if (!(item instanceof T.Mesh)) continue;
      const g = item.geometry as T.BufferGeometry;
      const n = g.getAttribute('position').count;
      const finish = new T.BufferAttribute(new Float32Array(n * 3), 3);
      const weights = new T.BufferAttribute(new Uint8Array(n * 4), 4);
      const indices = new T.BufferAttribute(new Uint16Array(n * 4), 4);
      for (let i = 0; i < n; i++) {
        indices.setX(i, bone);
        weights.setX(i, 1);
        const cuff = key.startsWith('arm') && g.getAttribute('kind').getX(i) === LEATHER;
        finish.setXYZ(i, g.getAttribute('kind').getX(i) === LINEN ? 1 : cuff ? .83 : item.material.roughness, cuff ? 0 : item.material.metalness, item.name==='Scabbard'?2:item.name==='Slings'?3:key === 'pelvis' ? 1 : 0);
      }
      g.setAttribute('skinIndex', indices);
      g.setAttribute('skinWeight', weights);
      g.setAttribute('finish', finish);
      parts.push(g);
      item.removeFromParent();
    }
  }
  const mesh = new T.SkinnedMesh(mergeGeometries(parts), material);
  mesh.bind(coat.skeleton, coat.bindMatrix);
  mesh.name = 'Uniform';
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.45);
  coat.parent!.add(mesh);
}

export function officer(f: Figure, assets: Wardrobe) {
  const officer = person(assets, 8, 'cap', 0x23382e, 0x343932);
  const { man: mesh, turn, attach } = officer;
  const boots = seat(officer.bones);
  const palm = glove(officer);
  const seated = { value: 0 };
  const head = mesh.getObjectByName('Face')!;
  const placeArm=drawArm(officer.bones);
  // HM08 bind hand turned to put the pad of the thumb above the fold
  // and the index finger below it. The elbow still follows the arm IK.
  const wrist=officer.bones.handR, local=new T.Quaternion(), startWrist=new T.Quaternion();
  const pinch=new T.Quaternion(-.03051,-.11203,.18219,.97638).normalize()
    .multiply(wrist.getWorldQuaternion(new T.Quaternion()));
  const shoulder=officer.bones.upperR;
  const axis=new T.Vector3(),pivot=new T.Vector3(),swing=new T.Quaternion();
  const returning=[officer.bones.upperR,officer.bones.armR,officer.bones.handR]
    .map(bone=>({bone,rest:new T.Quaternion()}));
  const cap = officer.bones.skull;
  const sash = new Carving();
  // Overlapping tails, silver sash, hip straps and scabbard, following
  // the officer cut in field3d/geometry.ts in the axes of this skeleton.
  for (const sign of [-1, 1]) {
    // Viskovatov XVI, 2190 (profile). Two short rear panels, split
    // below the waist. Both have their outside facing the same way.
    sash.rows(26, 41, false, (j, i) => {
      const t = j / 25, f = (sign > 0 ? 40 - i : i) / 40;
      const a = sign * (Math.PI - .11 * t * t - f * (1.96 - 1.18 * t));
      const r = .187 + .025 * t + .006 * Math.sin(15 * a + t);
      const y = .978 - t * (.265 - .065 * f);
      const edge = i === 0 || i === 40 || j === 25;
      sash.vertex([Math.sin(a) * r, y, Math.cos(a) * r * .793 - .045 * t],
        [Math.sin(a), -.15, Math.cos(a)], edge ? 0x58221e : 0x14241d, LINEN, .56 + .19 * Math.sin(a * 14));
    });
    sash.oval([.056 * sign, .952, -.15], [.009, .009, .005], 0x876238, METAL);
  }
  sash.rows(24, 70, true, (j, i) => {
    const t = j / 23, a = i / 70 * Math.PI * 2, r = .203 - .02 * t + .0018 * Math.cos(t * 37 + 2.8 * Math.sin(3 * a));
    sash.vertex([r * Math.sin(a), .968 + .076 * t + .009 * Math.cos(3 * a), r * .76 * Math.cos(a)],
      [Math.sin(a), .22 * Math.sin(t * 37), Math.cos(a)], j % 9 === 0 ? 0x846036 : 0xaaa491, METAL, .79);
  });
  const scabbard=new Carving(),slings=new Carving();
  for (const h of [0, .075]) slings.line([[.17, .99, -h], [.206, .89, -h], [.204, .816, -.043 - 1.9 * h]], .012, 0x553725, LEATHER, 1, 16, [0, 0, 1]);
  scabbard.line([[.205, .91, .064], [.202, .735, -.131], [.211, .492, -.345], [.216, .272, -.572]], .021, 0x34251d, LEATHER, .62, 38);
  scabbard.line([[.216, .283, -.562], [.215, .251, -.596]], .016, 0x99734c, METAL, .71, 5);
  scabbard.line([[.205, .913, .061], [.19, .997, .162]], .013, 0x392817, LEATHER, 1, 12);
  scabbard.line([[.195, .985, .15], [.251, .936, .163], [.262, .889, .091], [.194, .91, .051]], .006, 0x996632, METAL, 1, 18);
  const coat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .8 });
  coat.onBeforeCompile = shader => {
    shader.uniforms.seated = seated;
    shader.uniforms.twill = { value: assets.maps.wool };
    shader.vertexShader = 'uniform float seated; attribute vec3 finish; varying vec2 surfaceFinish, warp;\n' + shader.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      surfaceFinish=finish.xy;
      warp=vec2(position.x+.42*position.z,position.y)*3.5;
      if(finish.z>1.5){
        // The scabbard swings outside the thigh. Only its slings flex.
        float swing=seated*(finish.z>2.5?1.-smoothstep(.816,.99,position.y):1.);
        vec3 hilt=vec3(.205,.91,.064);
        vec3 blade=position-hilt;
        float a=.245*swing,b=.29*swing;
        blade.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*blade.yz;
        blade.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*blade.xy;
        transformed=hilt+blade+vec3(.159*swing,0.,0.);
      }else{
        float hem=seated*finish.z*(1.-smoothstep(.70,.98,position.y));
        transformed.x+=sign(position.x)*hem*.192;
        transformed.z-=.14*hem;
        transformed.y+=hem*(.95-position.y)*.67;
      }
    `);
    shader.fragmentShader = 'uniform sampler2D twill; varying vec2 surfaceFinish, warp;\n' + shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=surfaceFinish.x;')
      .replace('#include <opaque_fragment>', /* glsl */ `
        if(surfaceFinish.x>.99){
          float nap=texture2D(twill,warp).r;
          float pleat=.78+.22*cos(warp.x*27.+warp.y*3.);
          outgoingLight*=vec3(.76,1.,.89)*(.17+.47*nap)*pleat;
        }
        #include <opaque_fragment>
      `)
      .replace('#include <lights_physical_fragment>', /* glsl */ `
        #include <lights_physical_fragment>
        if(surfaceFinish.x>.99) material.specularColor*=.072;
      `)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=surfaceFinish.y;');
  };
  attach('pelvis', new T.Mesh(sash.finish(), coat));
  const blade=new T.Mesh(scabbard.finish(),coat),belts=new T.Mesh(slings.finish(),coat);
  blade.name='Scabbard';belts.name='Slings';
  attach('pelvis',blade);attach('pelvis',belts);
  bindTrim(officer, coat);
  // Each draw range is specific to the rider. The people in the camp
  // still share the wardrobe's original index buffer.
  for(const name of ['Coat','Boots','Hands']){
    const part=mesh.getObjectByName(name) as T.SkinnedMesh;
    const own=new T.BufferGeometry();
    for(const [key,attribute] of Object.entries(part.geometry.attributes))own.setAttribute(key,attribute);
    own.setIndex(part.geometry.index);
    part.geometry=own;
    saddleView(part);
  }
  mesh.rotation.y = Math.PI + T.MathUtils.degToRad(f.turn!);
  mesh.scale.setScalar(f.height! / 1.745);
  mesh.position.set(f.at[0], 0, f.at[1]);
  turn('thighL', -.156, .12, .062); turn('shinL', .265); turn('footL', -.109, .09, -.062);
  turn('thighR', .039, -.23, .058); turn('footR', -.039, -.07, -.058);
  plantBoots(mesh, officer.bones);
  boots.remember();
  const start = mesh.position.clone(), facing = mesh.quaternion.clone();
  const landing = new T.Vector3(), footFacing = new T.Quaternion();
  const up = new T.Vector3(0, 1, 0), reverse = new T.Quaternion().setFromAxisAngle(up, Math.PI);
  const target = new T.Vector3(), orientation = new T.Quaternion();
  const poseLeft = (s: number) => palm.left(s);
  let raised = false;
  function position(ride: Ride | undefined, horse: T.Mesh, progress: number, eyes: boolean) {
    const lift = smooth((progress - .1) / .65);
    const height = ride?.seat ?? 0;
    head.visible = cap.visible = !eyes;
    seated.value = lift;
    const side = ride?.beside.side || 1;
    if (progress > 0 || ride?.beside.side) {
      boots.pose(progress, height, side);
      target.set(side * .55 * (1 - smooth((progress - .26) / .51)), .668 + height, .008).applyMatrix4(horse.matrixWorld);
      target.y += .168 * Math.sin(Math.PI * smooth((progress - .17) / .83));
      if (ride?.beside.side) {
        const { x, z } = ride.beside;
        landing.set(x, surfaceHeight(x, z), z);
        footFacing.setFromAxisAngle(up, ride.yaw + Math.PI + side * .82);
      } else {
        landing.copy(start);
        footFacing.copy(facing);
      }
      mesh.position.lerpVectors(landing, target, lift);
      mesh.quaternion.slerpQuaternions(footFacing, orientation.multiplyQuaternions(horse.quaternion, reverse), smooth(progress / .77));
      raised = true;
    } else if (raised) {
      boots.pose(0, 0);
      mesh.position.copy(start);
      mesh.quaternion.copy(facing);
      raised = false;
    }
  }
  function pose(t: number, horse: T.Mesh, ride?: Ride, progress = 0, eyes = false, take = 0, handle?:T.Vector3, spin=0, nod=0, packet?:T.Vector3) {
    position(ride, horse, progress, eyes);
    const water=ride?.water;
    const dip=water?.reaching??0;
    const pass=ride?.delivery??0;
    const offer=smooth((pass-.78)/1.16)*(1-smooth((pass-4.1)/1.64));
    if (water && dip && ride) {
      const reach=water.lift;
      landing.set(rest.x-.15,0,rest.z-.56);
      landing.lerp(target.set(ride.x+.906,0,ride.z+.59),reach);
      landing.y=surfaceHeight(landing.x,landing.z);
      mesh.position.lerp(landing,dip);
      footFacing.setFromAxisAngle(up,.26+2.19*reach);
      mesh.quaternion.slerp(footFacing,dip);
    }
    const breath = Math.sin(1.73 * t), bias = Math.sin(.73 * t);
    const w = smooth(progress), split = smooth((progress - .26) / .59);
    const lean = (.164+.186*(1-(water?.lift??0)))*dip + (ride?.lean ?? 0) + .32 * Math.sin(Math.PI * w);
    const hands = ride?.hands ?? 0;
    const resting = 1 - w;
    // Roll the wrists slightly towards the crest. Leave both free
    // for the bucket, telescope and packet.
    const roll=split*(1-dip)*(1-take)*(1-offer);
    const reach = (ride?.pitch ?? 0) * lean * 3.8;
    turn('spine', .053 + .57 * lean, .008 * resting, -.046 * resting - (ride?.roll ?? 0) * .54);
    turn('chest', .045 + .009 * breath + .43 * lean, -.066 * resting + .49 * reach, .027 * resting - .23 * reach + dip*.121);
    turn('neck', .045 - .27 * lean, .08 * resting);
    turn('skull', -.15 * resting + dip*.48 - .095 * Math.sin(.85 * t) * resting - .47 * lean,
      .16 * resting + .135 * Math.sin(.57 * t) * resting, .028 * bias);
    if (ride?.beside.side === -1 && split < 1 && !take) {
      // On the other flank the left hand keeps both reins until seated.
      turn('upperL', -.68 + w * .055 - lean + hands, -.01, .065);
      turn('armL', -1.13 - .272 * w + .76 * hands, -.11 - .26 * w);
      turn('handL', .11 - .137 * w, -.067 - .103 * w - roll*.588, .014 + .087 * w);
      turn('upperR', .14 + split * (-.762 - lean + hands), -.25 * (1 - split), -.13 + split * .065);
      turn('armR', -.49 + split * (-.912 + .62 * hands), -.13 + split * .502);
      turn('handR', -.11 + .09 * split, .173 * split + roll*.696, -.106 * split);
      palm.hold(palm.right(split),0);
      return { right: palm.right(split), left: poseLeft(1), split, reverse: true };
    }
    turn('upperR', -.684 - .021 * bias + w * .062 - lean + hands + 1.31*dip - reach - take*.376, .01+take*(-.31), -.056 - .009 * w + .068*dip);
    turn('armR', -1.13 - .041 * breath - .272 * w + .62 * hands + 1.24 * reach - .237*take + .037*dip, .11 + .262 * w + take*(-.27+spin*.47)+.18*dip);
    turn('handR', .11 - .13 * w + .47*nod*take, .067 + .106 * w + roll*.696 + dip*.63*(water?.spin??0), -.014 - .092 * w+.42*spin*take);
    const close=1-.37*take+.038*dip-.8*offer;
    if (offer && packet) {
      const withdrawing=pass>4.1, weight=withdrawing?1:offer;
      startWrist.copy(wrist.quaternion);
      if(withdrawing)for(const a of returning)a.rest.copy(a.bone.quaternion);
      const holdEdge=()=>{
        wrist.parent!.getWorldQuaternion(local);
        wrist.quaternion.slerpQuaternions(startWrist,local.invert().multiply(pinch),weight);
        return palm.right(close);
      };
      placeArm(packet,holdEdge,weight);
      holdEdge();
      // Swivel the elbow clear of the packet around the line joining
      // shoulder and wrist. Neither the wrist nor the thumb pad slides.
      pivot.setFromMatrixPosition(shoulder.matrixWorld);
      axis.setFromMatrixPosition(wrist.matrixWorld).sub(pivot).normalize();
      shoulder.parent!.getWorldQuaternion(local);
      axis.applyQuaternion(local.invert());
      swing.setFromAxisAngle(axis,-1.285*smooth((pass-1.04)/.96));
      shoulder.quaternion.premultiply(swing);
      holdEdge();
      // Solving straight back to the reins would flip the elbow as the
      // moving target passes close to the shoulder. Let the joints return.
      if(withdrawing)for(const a of returning)a.bone.quaternion.slerp(a.rest,1-offer);
    }
    if (dip && handle) placeArm(handle,()=>palm.right(close),dip);
    turn('upperL', .14 + split * (-.766 - lean + hands - .65 * reach), .25 * (1 - split), .13 - split * .063);
    turn('armL', -.49 + split * (-.912 - .034 * breath + .76 * hands + .78 * reach), .13 - split * .5);
    turn('handL', -.11 + .083 * split, -.17 * split - roll*.588, .101 * split);
    const right=palm.right(close);
    palm.hold(right,take);
    return { right, left: poseLeft(Math.max(dip,take,split)), split: split*(1-take)*(1-offer), reverse: take>0 || dip>0 || offer>0 };
  }
  return { mesh, pose };
}
