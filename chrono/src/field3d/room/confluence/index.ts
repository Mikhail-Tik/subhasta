import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { smooth } from '../wind';
import { riverPlans } from './register';
import { woodlands } from './trees';
import { ridge } from './ridge';
import { bathers, staged, witnesses } from './bathers';
import { contacts } from './ground';
import { river } from './river';
import { bank } from './bank';

const morning = (altitude:number,hour:number) =>
  smooth(-8,9,altitude)*(1-smooth(14,39,altitude))*(1-smooth(9,12,hour));

export function confluence(data: RoomScene) {
  if (!riverPlans.has(data.fabric)) return;
  const group = new THREE.Group(), clock = {value:0};
  group.name = 'Утро на реке';
  // Only one representation of each element: shape the entire plateau and its three
  // spurs together. Keep the survey, doors, cast, picking and paths in the original data.
  const parts = data.fabric.parts.filter(p => !(p.kind === 'mound' || p.material === 'grass' && p.size[1] === 75));
  const separate = data.people!.filter(staged);
  const rest = {...data, fabric:{...data.fabric,parts}, people:data.people!.filter(f=>!staged(f)),
    groves:data.groves!.filter(g=>g.tree==='reed'), clutter:data.clutter!.filter(c=>c.kind!=='boat')};
  ridge(group);
  const trees = woodlands(data,group,clock);
  const crowd = new THREE.Group();
  group.add(crowd);
  bathers(separate,crowd,clock);
  const shade=contacts();
  witnesses(crowd,shade.mark);
  for(const f of data.people!) {
    if(!f.path && !f.depth && f.at[0] < 1.5) shade.mark(f.at[0],f.at[1],.64);
  }
  bank(data,group,shade.mark);
  shade.finish(group);
  const water = river(data,group,clock);
  return {
    group, rest,
    connect(outside: THREE.Group) { water.connect(outside); },
    update(t:number, outside:boolean) { clock.value=t; crowd.visible=outside; },
    sky(top:THREE.Color, horizon:THREE.Color, west:THREE.Color, altitude:number, hour:number) {
      const k=morning(altitude,hour);
      top.lerp(new THREE.Color(0x445478),.87*k);
      horizon.lerp(new THREE.Color(0xf0b379),k);
      west.lerp(new THREE.Color(0xe3ad96),k);
    },
    light(fog:THREE.Fog, sun:THREE.DirectionalLight, hemi:THREE.HemisphereLight, altitude:number, hour:number) {
      const day=smooth(-8,9,altitude);
      const dawn=morning(altitude,hour);
      // Use the available shadow texels on the bank. The sun still follows the astronomical direction.
      const direction=sun.position.clone().sub(sun.target.position).normalize();
      sun.target.position.set(-4,0,5);
      sun.position.copy(direction).multiplyScalar(90).add(sun.target.position);
      sun.target.updateMatrixWorld();
      Object.assign(sun.shadow.camera,{left:-22,right:22,bottom:-22,top:22,far:160});
      fog.near=3;
      fog.far=895-134*dawn;
      fog.color.lerp(new THREE.Color(0x6e7e9a),.96*dawn);
      sun.color.lerp(sun.color.clone().multiply(new THREE.Color(0xffc993)),dawn);
      sun.intensity=1-.61*dawn;
      hemi.intensity=1-.56*dawn;
      hemi.color.multiply(new THREE.Color(1,1,1).lerp(new THREE.Color(.57,.78,1.12),dawn));
      hemi.groundColor.lerp(new THREE.Color(.075,.16,.27),dawn*.79);
      trees.light.value.copy(hemi.color).multiplyScalar(.62).add(sun.color.clone().multiplyScalar(.26*sun.intensity));
      water.light(day,dawn);
    },
    dispose() {
      trees.dispose(); water.dispose();
      const materials=new Set<THREE.Material>();
      group.traverse(o=>{
        if(o instanceof THREE.Mesh) { o.geometry.dispose(); materials.add(o.material); }
      });
      materials.forEach(m=>m.dispose());
    }
  };
}
