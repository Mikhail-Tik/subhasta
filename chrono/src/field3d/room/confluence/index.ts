import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { smooth } from '../wind';
import { riverPlans } from './register';
import { woodlands } from './trees';
import { ridge } from './ridge';
import { bathers, staged, witnesses } from './bathers';
import { river } from './river';
import { bank } from './bank';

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
  bathers(separate,group,clock);
  witnesses(group);
  bank(data,group);
  const water = river(data,group,clock);
  return {
    group, rest,
    connect(outside: THREE.Group) { water.connect(outside); },
    update(t:number, outside:boolean) { clock.value=t; group.visible=outside; },
    light(fog:THREE.Fog, sun:THREE.DirectionalLight, hemi:THREE.HemisphereLight, altitude:number, hour:number) {
      const day=smooth(-8,9,altitude);
      const dawn=day*(1-smooth(12,37,altitude))*(1-smooth(9,12,hour));
      // Use the available shadow texels on the bank. The sun still follows the astronomical direction.
      const direction=sun.position.clone().sub(sun.target.position).normalize();
      sun.target.position.set(-4,0,5);
      sun.position.copy(direction).multiplyScalar(90).add(sun.target.position);
      sun.target.updateMatrixWorld();
      Object.assign(sun.shadow.camera,{left:-22,right:22,bottom:-22,top:22,far:160});
      fog.near=3;
      fog.far=845-203*dawn;
      fog.color.lerp(new THREE.Color(0x8999a3),.7*dawn);
      sun.color.lerp(sun.color.clone().multiply(new THREE.Color(0xffbd89)),dawn);
      sun.intensity=1-.28*dawn;
      hemi.intensity=1-.5*dawn;
      hemi.groundColor.lerp(new THREE.Color(.15,.22,.25),dawn*.55);
      trees.light.value.copy(hemi.color).multiplyScalar(.62).add(sun.color.clone().multiplyScalar(.26*sun.intensity));
      water.light(day,dawn);
    },
    dispose() {
      trees.dispose(); water.dispose();
      group.traverse(o=>{
        if(o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); }
      });
    }
  };
}
