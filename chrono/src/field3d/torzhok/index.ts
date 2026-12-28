import { approach } from './approach';
import { meeting } from './meet';
import { riding } from './riding';
import { travel } from './travel';
import { ease } from './route';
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
export function stage(scene: T.Scene, sky: T.Object3D, ambient: T.HemisphereLight, sun: T.DirectionalLight, assets: Wardrobe, after: boolean, live?: { canvas: HTMLCanvasElement; signal: AbortSignal }) {
  const sceneTime = 2, air = morning({ value: sceneTime }), ride = new Ride([]);
  const root = new T.Group(), pair = new T.Group();
  const outside=new T.Group();
  root.add(outside);
  if (after) waiting(outside, assets, air);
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

  }
  const town=after ? welcome(outside, assets, air, eye) : null;
  const trip=live&&town?travel(live.canvas,live.signal):null;
  const gate=trip?approach(outside,assets):null;
  const meet=trip&&town?meeting(town):null;
  const move=trip&&town?riding(pair,horse,rider,straps,ride,town):null;
  if(town)for(const lamp of town.lamps)root.add(lamp);
  if(trip&&town){
    // Only the house, beams and fixed objects cast into the baked shadow.
    for(const actor of [town.master,town.driver])actor.body.man.traverse(o=>{o.castShadow=false;});
    rider.mesh.traverse(o=>{o.castShadow=false;});
    for(const obj of [rider.mesh,horse.mesh, town.master.body.man,town.driver.body.man]){
      obj.traverse(o=>{if(o instanceof T.Mesh)o.receiveShadow=false;});
    }
  }
  scene.add(root);
  const finish = after ? dusk() : null;
  return {
    finish, trip, town,
    upload(renderer: T.WebGLRenderer, signal: AbortSignal) {
      // These maps are uniforms added only when Three compiles the materials.
      const maps = assets.maps;
      return uploadMaps(scene, renderer, signal, [maps.earth, maps['wool-H'], maps['hide-H'], maps['earth-H']]);
    },
    exposure: after ? 1.03 : 1.2,
    frame(camera: T.PerspectiveCamera, now:number) {
      if(trip&&town&&gate&&meet&&move){
        const {t,clock,third,pat}=trip.tick(now);
        air.time.value=clock;
        gate(t);
        meet(t,clock,camera.position);
        move(t,clock,pat,camera,third);
        trip.aim(camera);
        const enter=ease(48,54,t);
        outside.visible=t<52.8;
        if(!outside.visible&&town.master.body.man.parent!==root)root.add(town.master.body.man);
        else if(outside.visible&&town.master.body.man.parent!==outside)outside.add(town.master.body.man);
        pair.visible=t<49;
        ambient.intensity=.78-.32*enter;
        sun.intensity=1.5-1.42*enter;
        return;
      }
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
