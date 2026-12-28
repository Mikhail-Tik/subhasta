import { dusk } from './dusk';
import { waiting } from './stable';
import * as T from 'three';
import { morning } from '../courier/air';
import { mount } from '../courier/horse';
import { wardrobe as load, type Wardrobe } from '../courier/skins';
import { courier } from '../courier/camp';
import { officer } from '../courier/officer';
import { reins } from '../courier/rein';
import { Ride } from '../courier/ride';
import { welcome } from './welcome';

export { load };

// One instant part-way across the yard. Horse, rider and bit share the local
// frame of G-1. Move the complete assembly once the soles and grips are solved.
const position = new T.Vector3(-3.05, 0, 2.33);
export function stage(scene: T.Scene, sky: T.Object3D, ambient: T.HemisphereLight, sun: T.DirectionalLight, assets: Wardrobe, after: boolean) {
  const sceneTime = 2, air = morning({ value: sceneTime }), ride = new Ride([]);
  const root = new T.Group(), pair = new T.Group();
  if (after) waiting(root, assets, air);
  const horse = mount(air, assets), rider = officer(courier, assets), straps = reins();
  const bit = horse.pose(sceneTime, ride);
  const grip = rider.pose(sceneTime, horse.mesh, ride, 1, true);
  straps.update(bit, grip.right, sceneTime, grip.left, grip.split, grip.reverse);
  pair.add(horse.mesh, rider.mesh, straps.mesh);
  pair.rotation.y = -ride.yaw;
  pair.position.copy(position).sub(horse.mesh.position.clone().applyQuaternion(pair.quaternion));
  root.add(pair);
  const eye = new T.Vector3(0, 2.297, -.067).add(position);
  if (after) {
    sky.visible = false;
    scene.fog = new T.FogExp2(0x999a9d, .0135);
    straps.mesh.material.color.setRGB(2.85, 2.32, 1.87);
    straps.mesh.material.roughness = .32;
    scene.environmentIntensity = .1;
    ambient.color.set(0xc6d4eb);
    ambient.groundColor.set(0x776351);
    ambient.intensity = .78;
    sun.color.set(0xffd5a1);
    sun.position.set(-14, 4, -7);
    sun.target.position.set(-2, 0, -4);
    sun.target.updateMatrixWorld();
    sun.intensity = 1.5;
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 60 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = .018;
    welcome(root, assets, air, eye);
  }
  scene.add(root);
  const finish = after ? dusk() : null;
  return {
    finish,
    exposure: after ? 1.03 : 1.2,
    frame(camera: T.PerspectiveCamera) {
      camera.position.copy(eye);
      camera.rotation.set(-.20, -.065, 0, 'YXZ');
      camera.fov = 74;
      camera.near = .025;
      camera.updateProjectionMatrix();
    },
    dispose() {
      finish?.dispose();
      root.traverse(o => {
        if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
        if (o instanceof T.Mesh || o instanceof T.Sprite) {
          o.geometry.dispose();
          if (o.material.map instanceof T.CanvasTexture) o.material.map.dispose();
          o.material.dispose();
        }
      });
      for (const t of Object.values(assets.maps)) t.dispose();
      air.grain.value.dispose();
      root.removeFromParent();
    },
  };
}
