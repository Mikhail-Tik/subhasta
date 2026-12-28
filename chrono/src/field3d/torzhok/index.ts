import { bay } from './cloth';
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

// SwiftShader can block for a second when the first rider, walls and yard
// all send their maps in the first draw. Send one image per task while the
// room is being prepared. Leave render targets and dynamic skeletons alone.
async function uploadMaps(scene: T.Scene, renderer: T.WebGLRenderer, signal: AbortSignal, extra: T.Texture[]) {
  const images = new Set(extra);
  const collect = (value: unknown) => {
    if (value instanceof T.Texture && value.image && !value.isRenderTargetTexture) images.add(value);
  };
  scene.traverseVisible(object => {
    if (!(object instanceof T.Mesh || object instanceof T.Sprite)) return;
    const materials: T.Material[] = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      Object.values(material).forEach(collect);
      if (material instanceof T.ShaderMaterial) {
        for (const uniform of Object.values(material.uniforms)) collect(uniform.value);
      }
    }
  });
  for (const map of images) {
    if (signal.aborted) return;
    renderer.initTexture(map);
    await new Promise(resolve => setTimeout(resolve, 0));
  }
}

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
    bay(horse.mesh.material);
    straps.mesh.material.color.setRGB(1.41, 1.16, .97);
    straps.mesh.material.roughness = .89;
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
    upload(renderer: T.WebGLRenderer, signal: AbortSignal) {
      // These maps are uniforms added only when Three compiles the materials.
      const maps = assets.maps;
      return uploadMaps(scene, renderer, signal, [maps.earth, maps['wool-H'], maps['hide-H'], maps['earth-H']]);
    },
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
