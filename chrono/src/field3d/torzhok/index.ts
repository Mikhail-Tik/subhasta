import { errands } from './passing';
import { stationNotes } from './guide';
import { shed } from './shed';
import { nape } from './folds';
import { distance } from './distance';
import { team } from './team';
import { boarding, reinsman, sling } from './boarding';
import { barrel } from './brass';
import { ballast } from './yard';
import { portraits } from './portraits';
import { skinReady } from '../room/skin';
import { chamber, loadPrints } from './chamber';
import { threshold } from './review';
import { contact, neighbours, yardDog } from './neighbours';
import { steam } from './steam';
import { approach } from './approach';
import { meeting } from './meet';
import { riding } from './riding';
import { travel } from './travel';
import { ease, sectionTime, sight } from './route';
import { bay, croup, gloves } from './cloth';
import { dusk } from './dusk';
import { waiting, led } from './stable';
import * as T from 'three';
import { morning } from '../courier/air';
import { mount } from '../courier/horse';
import { wardrobe as load, type Wardrobe } from '../courier/skins';
import { courier } from '../courier/camp';
import { officer } from '../courier/officer';
import { reins } from '../courier/rein';
import { Ride } from '../courier/ride';
import { welcome } from './welcome';

async function loadAtDusk() {
  const [outfit] = await Promise.all([load(), skinReady(), loadPrints()]);
  return outfit;
}
export { loadAtDusk as load };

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
  outside.name="Torzhok • двор";
  const mare=after?waiting(outside,assets,air):null;
  const lead=live?led(outside,assets,air):null;
  const cart=live?team(outside,assets,air):null;
  const street=live?errands(outside,assets,air):null;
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
    if(live){croup(horse.mesh);gloves(rider.mesh);nape(rider.mesh);}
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
  const workers=trip?neighbours(outside,assets,root):null;
  const dog=trip?yardDog(outside):null;
  const shadow=trip?contact(outside):null;
  const mist=trip?steam(outside,air,true):null;
  const office=trip&&town?chamber(root,assets,air,scene,town.master.body):null;
  if(trip)shed(outside);
  const gate=trip?approach(outside,assets):null;
  const drive=town&&cart?reinsman(cart,town.driver.body):undefined;
  const meet=trip&&town?meeting(town,drive):null;
  const sabre=cart?sling(rider.mesh):null;
  const board=cart?boarding(cart,rider.mesh):null;
  const move=trip&&town?riding(pair,horse,rider,straps,ride,town):null;
  if(town)for(const lamp of town.lamps)root.add(lamp);
  if(trip&&town){
    barrel(scene);
    ballast(outside,scene,assets);
    root.add(town.master.body.man,town.front);
    const hostess=outside.getObjectByName('keeper-wife');
    if(hostess)root.add(hostess);
    // Only the house, beams and fixed objects cast into the baked shadow.
    for(const actor of [town.master,town.driver])actor.body.man.traverse(o=>{o.castShadow=false;});
    rider.mesh.traverse(o=>{o.castShadow=false;});
    for(const obj of [rider.mesh,horse.mesh, town.master.body.man,town.driver.body.man]){
      obj.traverse(o=>{if(o instanceof T.Mesh)o.receiveShadow=false;});
    }
  }
  const faces=trip?portraits(root):null;
  scene.add(root);
  if(trip)trip.notes.bind(()=>stationNotes(scene,cart?.frame??null,horse.mesh,trip.road,trip.post));
  const detail=trip?distance(root):null;
  const cold=new T.Color(0x8cbaff);
  const finish = after ? dusk(!!trip,root) : null;
  return {
    finish, trip, town,
    locate(id:string,head:T.Vector3){
      const model=root.getObjectByName(id);
      if(!model)return false;
      for(let o:T.Object3D|null=model;o;o=o.parent) if(!o.visible)return false;
      const skull=model.getObjectByName('skull');
      if(!skull)return false;
      skull.getWorldPosition(head);
      return true;
    },
    upload(renderer: T.WebGLRenderer, signal: AbortSignal) {
      // These maps are uniforms added only when Three compiles the materials.
      const maps = assets.maps;
      return uploadMaps(scene, renderer, signal, [maps.earth, maps['wool-H'], maps['hide-H'], maps['earth-H']]);
    },
    get exposure(){return trip ? .908+.122*ease(3,12,trip.time)+.09*ease(48,54,trip.time) : after ? 1.03 : 1.2;},
    frame(camera: T.PerspectiveCamera, now:number) {
      if(trip?.notes.open)return;
      if(trip&&town&&gate&&meet&&move){
        const {t,clock,third,pat,focus,offset,voice,reaction,post,entry}=trip.tick(now);
        air.time.value=clock;
        const visitor=sight(t);
        eye.set(visitor.cx,visitor.cy,visitor.cz);
        if(offset)eye.set(eye.x+offset.x,eye.y+offset.bob,eye.z+offset.z);
        const section=sectionTime(t);
        outside.visible=pair.visible=section<threshold;
        const waiting=post&&t>=70;
        if(cart){
          cart.frame.visible=outside.visible&&t>64;
          cart.bag.visible=waiting;
          if(cart.frame.visible){
            cart.pose(post?t:70,clock);
            cart.traces(post?t:70);
          }
        }
        if(outside.visible){
          street?.(t,clock,post,trip.crossing);
          mare?.(clock,t);
          dog?.(t,clock);
          shadow?.(waiting?70:t);
          if(lead&&workers)lead(reaction.work,bit=>workers.work(t,reaction.work,eye,bit));
        }
        workers?.home(t,clock,eye,reaction);
        if(outside.visible)gate(t,clock);
        meet(t,clock,eye,trip.speaking,focus,reaction,outside.visible,post&&t>64);
        faces?.(clock,voice,outside.visible);
        move(waiting?70:t,clock,pat,camera,third);
        straps.mesh.visible=t<=64||!post&&t>=67.69;
        sabre?.(waiting?t:0);
        if(waiting)board?.(t,clock,camera,third,entry);
        if(cart&&t<64){
          const hand=rider.mesh.getObjectByName('handL');
          if(hand&&t>35&&t<48.5){
            if(cart.bag.parent!==hand){
              const skin=(rider.mesh.getObjectByName('Face') as T.SkinnedMesh).skeleton;
              const bind=skin.boneInverses[skin.bones.indexOf(hand as T.Bone)];
              hand.add(cart.bag);
              cart.bag.position.set(.203,.552,.015).applyMatrix4(bind);
              cart.bag.quaternion.setFromRotationMatrix(bind);
              cart.bag.rotateY(-1.54);
            }
            cart.bag.visible=rider.mesh.visible;
          }else if(cart.bag.parent!==cart.frame)cart.frame.add(cart.bag);
        }else if(cart&&cart.bag.parent!==cart.frame)cart.frame.add(cart.bag);
        if(cart?.frame.visible)cart.hitch(horse.mesh.material.uniforms.neck.value,horse.mesh.matrixWorld,post);
        if(mist&&outside.visible) {
          mist.position.set(0,1.44,-1.376).applyMatrix4(horse.mesh.material.uniforms.neck.value).applyMatrix4(horse.mesh.matrixWorld);
          mist.quaternion.copy(pair.quaternion);
          mist.material.uniforms.power.value=.091+.388*ease(20,26,t);
        }
        trip.aim(camera);
        if(offset){
          const pos=camera.position;
          pos.set(pos.x+offset.x,pos.y+offset.bob,pos.z+offset.z);
          if(third<.07)rider.mesh.visible=false;
        }
        detail?.(camera.position);
        const enter=ease(48.67,54.81,section);
        office?.(section,clock,camera.position,town.lamps,t,reaction);
        town.front.visible=section<52.8;
        ambient.intensity=.84+.51*(1-ease(4,12,t))-.085*enter+.69*(ease(64.27,65.87,t)-ease(66.98,69,t));
        const night=ease(96,114,t);
        ambient.intensity*=1-.36*night;
        ambient.color.set(0xc6d4eb).lerp(cold,.83*(ease(65.22,66.92,t)-ease(68.14,70,t)));
        ambient.groundColor.set(0x967861);
        sun.intensity=1.5-1.42*enter-.91*night;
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
