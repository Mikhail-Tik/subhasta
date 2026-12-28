import { bay } from './cloth';
import { steps } from './riding';
import { surfaceHeight } from '../courier/land';
import { ease } from './route';
import * as T from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mount } from '../courier/horse';
import { Ride } from '../courier/ride';
import type { Air } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { Batch, type Point } from './work';

// A spent horse waiting to be led away. Reuse the bay armature, including
// the bridled head, but let it reach down rather than hold the courier's bit.
export function waiting(root: T.Group, assets: Wardrobe, air: Air) {
  const other = mount(air, {...assets, horse:clone(assets.horse) as T.Group});
  const r = new Ride([]);
  r.hands = -.33;
  r.turn = -.51;
  const bit = other.pose(4.4, r);
  const neck = other.mesh.matrixWorld.clone().invert().multiply(bit);
  const mare = other.mesh;
  mare.position.set(-7.33, .012, -2.07);
  mare.rotation.set(0, -1.92, 0);
  mare.scale.setScalar(.964);
  mare.updateMatrixWorld();
  const colors = mare.geometry.attributes.color, kind = mare.geometry.attributes.kind;
  for (let i = 0;i<colors.count;i++) if (kind.getX(i)===0) {
    colors.setXYZ(i, colors.getX(i)*.39, colors.getY(i)*.58, colors.getZ(i)*.7);
  }
  const body = mare.getObjectByName('Barrel') as T.SkinnedMesh;
  const c = body.geometry.attributes.color;
  for (let i = 0;i<c.count;i++) c.setXYZ(i, c.getX(i)*.39, c.getY(i)*.58, c.getZ(i)*.7);
  root.add(mare);
  const ties = new Batch();
  for (const s of [-1, 1]) {
    const start = new T.Vector3(s*.08, 1.46, -1.32).applyMatrix4(neck).applyMatrix4(mare.matrixWorld);
    const mid: Point = [-6.31, .64, -2.35+s*.19];
    ties.line([start.toArray(), mid, [-6.8, .79, -2.54+s*.22], [-7.37, 1.13, -2.6]], .01, 0x462e21);
  }
  const slack=ties.finish(root,undefined,false);
  return (clock:number,t:number)=>{
    const strain=.5+.5*Math.sin(clock*1.713);
    slack.scale.y=.68+.31*strain;
    slack.position.y=.37*(1-strain);
    const attention=ease(10,16,t)*(1-ease(22,27,t));
    r.hands=-.334+.064*strain+.143*attention;
    r.turn=-.51+.24*Math.sin(clock*.78)+.5*attention;
    other.pose(clock,r);
    mare.position.set(-7.33,.012,-2.07);mare.rotation.set(0,-1.92,0);
  };
}

export function led(root:T.Group,assets:Wardrobe,air:Air) {
  const horse=mount(air,{...assets,horse:clone(assets.horse) as T.Group});
  const rig=new Ride([]), mesh=horse.mesh;
  const group=new T.Group();
  group.add(mesh);root.add(group);
  bay(mesh.material);
  const lead=new Batch();
  lead.line([[0,0,0],[0,-.16,.46],[0,0,1]],.011,0x6e4426);
  const loop=lead.finish(root,undefined,false);
  const muzzle=new T.Vector3(), tip=muzzle.clone();
  const rest=surfaceHeight(rig.x,0);
  return (clock:number,workers:(bit:T.Vector3)=>T.Vector3)=>{
    group.position.set(0,0,0);group.quaternion.identity();
    const angle=clock*.127;
    const x=-10.27+1.32*Math.sin(angle),z=6.2-4.42*Math.cos(angle);
    const yaw=Math.atan2(-1.32*Math.cos(angle),-4.42*Math.sin(angle));
    steps(rig,clock*.797,.749,.66);
    rig.hands=-.135+.05*Math.sin(clock*2);
    const nose=horse.pose(clock,rig);
    muzzle.set(.062,1.452,-1.316).applyMatrix4(nose);
    group.position.set(x-rig.x*Math.cos(yaw),.018-rest,z+rig.x*Math.sin(yaw));
    group.rotation.y=yaw;
    group.localToWorld(muzzle);
    tip.copy(workers(muzzle));
    loop.position.copy(muzzle);loop.lookAt(tip);
    loop.scale.z=muzzle.distanceTo(tip);
  };
}
