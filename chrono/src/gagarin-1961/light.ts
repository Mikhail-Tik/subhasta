import * as T from 'three';
import { painted } from './workshop';
export function lights(scene:T.Scene) {
  scene.add(new T.HemisphereLight(0xb5cbde,0xb06d43,.15));
  const key = new T.DirectionalLight(0xc2e1ff,1.85);
  key.position.set(640,320,-740);
  key.target.position.set(-185,-120,-900);
  key.castShadow=true;
  Object.assign(key.shadow.camera, { left:-600,right:600,top:600,bottom:-600,near:20,far:2000 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.45;
  key.shadow.bias=-.0002;
  key.shadow.radius=3;
  const port = new T.PointLight(0x83caff,158000,1400);
  port.position.set(150,30,-831);
  const lamp = new T.PointLight(0xffab56,85900,1100);
  lamp.position.set(-425,197,-683);
  const bounce = new T.PointLight(0xff9a50,24200,620);
  bounce.position.set(-160,-7,-449);
  scene.add(key,key.target,port,lamp,bounce);
  scene.environmentIntensity=.53;
  // The unseen half of the capsule reflected in the metalwork.
  const env=painted(512,256,c=>{
    c.fillStyle='#292620'; c.fillRect(0,0,512,256);
    c.fillStyle='#525965'; c.fillRect(0,0,512,111);
    c.fillStyle='#fff4c3'; c.fillRect(96,36,145,24);
    c.fillStyle='#d7ecff'; c.fillRect(309,84,102,72);
    c.fillStyle='#91754d'; c.fillRect(60,143,192,36);
    c.fillStyle='#96acbb'; c.fillRect(130,82,36,115);
    c.fillStyle='#eee1d0'; c.fillRect(246,100,16,48);
  });
  env.mapping=T.EquirectangularReflectionMapping;
  scene.environment=env;
}
