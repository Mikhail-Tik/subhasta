import { economy, recession } from './distance';
import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { KIND } from '../skeleton';
import { readerHands,readerBeard } from './reader';
import { skinReady } from '../skin';
import { smooth } from '../wind';
import { riverPlans } from './register';
import { woodlands } from './trees';
import { ridge } from './ridge';
import { bathers, staged, witnesses, distant } from './bathers';
import { contacts, longShadows } from './ground';
import { river } from './river';
import { journey } from './journey';
import { bankMedia } from './media';
import { bank } from './bank';

const morning = (altitude:number,hour:number) =>
  smooth(-8,9,altitude)*(1-smooth(14,39,altitude))*(1-smooth(9,12,hour));

export function registerBank(plan: RoomScene['fabric']){
  riverPlans.set(plan,confluence);
}

export function confluence(data: RoomScene) {
  if (!riverPlans.has(data.fabric)) return;
  const image=new Image();
  const media=bankMedia();
  const texture=new THREE.Texture(image);
  texture.flipY=false;
  const decoded=media.ready.then(()=>{image.src=media.urls['skin.webp'];return image.decode();}).then(()=>{texture.needsUpdate=true;return true;},()=>false);
  const group = new THREE.Group(), clock = {value:0};
  group.name = 'Утро на реке';
  // Only one representation of each element: shape the entire plateau and its three
  // spurs together. Keep the survey, doors, cast, picking and paths in the original data.
  const parts = data.fabric.parts.filter(p => !(p.kind === 'mound' || p.material === 'grass' && p.size[1] === 75));
  const separate = data.people!.filter(staged);
  const rest = {...data, fabric:{...data.fabric,parts}, people:data.people!.filter(f=>!staged(f)).map(f=>
      // Retain the prayer and its source, with the second reader following a codex.
      f.id==='priest-2' ? {...f,does:f.does?.map(d=>({...d,act:'read-aloud' as const,holds:'book' as const}))} : f),
    groves:data.groves!.filter(g=>g.tree==='reed'), clutter:data.clutter!.filter(c=>c.kind!=='boat' && c.kind!=='cross' && c.kind!=='tent')};
  ridge(group);
  const trees = woodlands(data,group,clock);
  const crowd = new THREE.Group();
  group.add(crowd);
  const byReader=new Set(['father','listener','aunt','waiting','watcher','young','friends','boy','woman-1','knees','neighbour','kin','small']);
  const families=bathers(separate.filter(f=>!byReader.has(f.id)),crowd,clock);
  const kin=bathers(separate.filter(f=>byReader.has(f.id)),crowd,clock,true);
  kin.name='Семьи рядом с чтецом';
  kin.userData.rite=families.userData.rite;
  // In the moving aerial view even a face spans only a few pixels on
  // software Auto. Reuse the reflection indices until the camera lands.
  let descending=false;
  economy(kin,.022,p=>descending||p.x< -7||p.y>7);
  economy(families,.024,p=>descending||p.x< -10||p.y>9);
  const silhouettes=distant(separate,crowd);
  const shade=contacts(), penumbra=longShadows(group);
  witnesses(crowd,(x,z,r)=>{ shade.mark(x,z,r); penumbra.mark(x,z,r*2.77); },clock);
  for(const f of data.people!) {
    if(!f.path && !f.depth && f.at[0] < 1.5) { shade.mark(...f.at,.64); penumbra.mark(...f.at,f.height??1.69); }
  }
  const landing=new THREE.Group();
  group.add(landing);
  bank(data,landing,shade.mark,clock);
  shade.finish(group); penumbra.finish();
  const water = river(data,group,clock);
  let walkCamera:THREE.Camera|undefined, mist:THREE.Fog|undefined;
  return {
    group, rest,
    dress(mesh:THREE.Mesh) {
      // The actors use the open-head variant. Keep clearance if a visitor
      // inspects an older version of the cast with a cap in the room kit.
      economy(mesh,.029,p=>descending||p.x< -40||p.y>15);
      const clerics=new Set(rest.people.flatMap((f,i)=>f.dress==='byzantine-clergy'?[i]:[]));
      const reader=rest.people.findIndex(f=>f.id==='priest-1');
      mesh.traverse(o=>{
        if(!(o instanceof THREE.Mesh))return;
        const g=o.geometry,fig=g.getAttribute('aFig'),skin=g.getAttribute('aSkin'),stuff=g.getAttribute('aStuff'),p=g.getAttribute('position');
        if(!fig || !skin || !stuff)return;
        readerHands(g,reader);readerBeard(g,reader);
        for(let i=0;i<p.count;i++){
          if(!clerics.has(fig.getX(i)))continue;
          const size=stuff.getZ(i),kind=skin.getX(i)>>8;
          if(kind!==KIND.hat)continue;
          if(p.getY(i)>size*1.64){
            p.setXYZ(i,p.getX(i)*.94,p.getY(i)+size*.042,p.getZ(i)*.94);
          }
        }
      });
      mesh.addEventListener('childadded',({child})=>{
        if(child instanceof THREE.Mesh && child.name==='Лицо вблизи')readerBeard(child.geometry,reader);
      });
    },
    // First use of a material can otherwise wait for all the previous draws
    // before the driver accepts its images. Prepare just the visible maps,
    // while the view is still loading. Never upload a mirror or shadow target.
    async prime(scene:THREE.Scene,renderer:THREE.WebGLRenderer,signal:AbortSignal){
      if(signal.aborted)return;
      const maps=new Set<THREE.Texture>();
      await skinReady();
      if(await decoded)maps.add(texture);
      function collect(t:unknown){
        if(!(t instanceof THREE.Texture) || t.isRenderTargetTexture)return;
        const image=t.image;
        if(image && typeof image==='object' && 'width' in image && image.width)maps.add(t);
      }
      scene.traverseVisible(o=>{
        if(!(o instanceof THREE.Mesh))return;
        for(const m of Array.isArray(o.material)?o.material:[o.material]){
          collect(m.map);collect(m.normalMap);
          if(m instanceof THREE.ShaderMaterial)for(const u of Object.values(m.uniforms))collect(u.value);
        }
      });
      // The first shadow, mirror and view otherwise trigger lazy scans of
      // hundreds of thousands of positions. Compute the same Three bounds
      // after the final tailoring, interleaved with preparation of the maps.
      const bounds=new Set<THREE.BufferGeometry>();
      group.traverseVisible(o=>{
        if(o instanceof THREE.Mesh && o.frustumCulled && !o.geometry.boundingSphere &&
          o.geometry.getAttribute('position')?.count>10000)bounds.add(o.geometry);
      });
      let start=performance.now();
      for(const item of [...maps,...bounds]){
        if(signal.aborted)return;
        if(item instanceof THREE.Texture)renderer.initTexture(item);
        else item.computeBoundingSphere();
        if(performance.now()-start>3){
          await new Promise(resolve=>setTimeout(resolve,0));
          start=performance.now();
        }
      }
    },
    journey(host:HTMLElement,signal:AbortSignal,camera:THREE.PerspectiveCamera,fog:THREE.Fog,sun:THREE.DirectionalLight) {
      walkCamera=camera;mist=fog;
      const path=journey(group,data,clock,water.foot,host,signal,camera,fog,sun,families.userData.look,families.userData.rite,water.pulses,media.urls,families.userData.child.value);
      recession(group,()=>descending);
      group.traverse(o=>{if(o.userData.complexion)o.userData.complexion.value=texture;});
      return path;
    },
    connect(outside: THREE.Group) {
      water.connect(outside);
      // The 6 cm camber of the cart road poked through the 5.6 cm fan
      // of clay between the awnings. Bed just this end in the fan, retaining
      // both its wheel ruts and the original climb outside the overlap.
      const road=outside.getObjectByName('Дороги');
      if(road instanceof THREE.Mesh){
        const p=road.geometry.getAttribute('position');
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),z=p.getZ(i);
          if(x> -39 && z>0 && z<32)p.setY(i,p.getY(i)-.042*smooth(-39,-34,x));
        }
        p.needsUpdate=true;
      }
    },
    update(t:number, outside:boolean, approach=false) {
      clock.value=t;
      descending=approach;
      const hidden=walkCamera && mist && walkCamera.position.x+mist.far < -75;
      const far=!!walkCamera && (walkCamera.position.x < -24 ||
        (descending && walkCamera.position.y>12));
      silhouettes.visible=far;
      families.visible=kin.visible=!far;
      if(!far && outside && !hidden){families.userData.move();kin.userData.move();}
      crowd.visible=outside && !hidden;
      landing.visible=!hidden;
    },
    sky(top:THREE.Color, horizon:THREE.Color, west:THREE.Color, altitude:number, hour:number) {
      const k=morning(altitude,hour);
      top.lerp(new THREE.Color(0xc1aba3),.91*k);
      horizon.lerp(new THREE.Color(0xf0b379),k);
      west.lerp(new THREE.Color(0xf1c69f),k);
    },
    light(fog:THREE.Fog, sun:THREE.DirectionalLight, hemi:THREE.HemisphereLight, altitude:number, hour:number) {
      const day=smooth(-8,9,altitude);
      const dawn=morning(altitude,hour);
      // Use the available shadow texels on the bank. The sun still follows the astronomical direction.
      const direction=sun.position.clone().sub(sun.target.position).normalize();
      penumbra.light(direction);
      sun.target.position.set(-4,0,5);
      sun.position.copy(direction).multiplyScalar(90).add(sun.target.position);
      sun.target.updateMatrixWorld();
      Object.assign(sun.shadow.camera,{left:-22,right:22,bottom:-22,top:22,far:160});
      fog.near=11;
      fog.far=895-134*dawn;
      fog.color.lerp(new THREE.Color(0x6e7e9a),.96*dawn);
      sun.color.lerp(sun.color.clone().multiply(new THREE.Color(0xffb677)),dawn);
      sun.shadow.normalBias=.011;
      sun.shadow.bias=-.00012;
      sun.intensity=1-.16*dawn;
      hemi.intensity=1-.61*dawn;
      hemi.color.multiply(new THREE.Color(1,1,1).lerp(new THREE.Color(.57,.78,1.12),dawn));
      hemi.groundColor.lerp(new THREE.Color(.075,.16,.27),dawn*.79);
      trees.light.value.copy(hemi.color).multiplyScalar(.62).add(sun.color.clone().multiplyScalar(.17*sun.intensity));
      water.light(day,dawn);
    },
    dispose() {
      media.dispose();texture.dispose(); trees.dispose(); water.dispose();
      const materials=new Set<THREE.Material>();
      group.traverse(o=>{
        if(o instanceof THREE.Mesh) { o.geometry.dispose(); materials.add(o.material); }
      });
      materials.forEach(m=>m.dispose());
    }
  };
}
