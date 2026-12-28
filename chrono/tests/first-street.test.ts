import * as THREE from 'three';
import { expect, it } from 'vitest';
import { smolensk } from '../src/field3d/capitals/smolensk';
import { Workshop } from '../src/field3d/capitals/workshop';
import { Ground, TERRAIN_FS } from '../src/field3d/ground';
import { grassVertexShader } from '../src/field3d/trees';
import type { Masonry } from '../src/field3d/plan1812';

it('presses the stems along the same bend as the soil and restores both shaders on leaving', () => {
  const plan = { towers:[{gate:true, name:'Днепровская',x:21.29,z:-889.45,height:27.7}], walls:[] } as unknown as Masonry;
  const city = {uCityOn:{value:1}}, scene = new THREE.Scene();
  const grass = new THREE.ShaderMaterial({uniforms:{...city,uLane:{value:new THREE.Vector4()}},vertexShader:grassVertexShader()});
  const soil = new THREE.ShaderMaterial({uniforms:city,fragmentShader:TERRAIN_FS});
  const geo = new THREE.BufferGeometry();
  scene.add(new THREE.Mesh(geo,grass),new THREE.Mesh(geo,soil));
  const restore = smolensk(scene,new Workshop({heightAt:()=>0} as unknown as Ground),plan)!;
  const mask = soil.fragmentShader.match(/float yardWear = [^;]+;/)![0];
  expect(grass.vertexShader).toContain(mask);
  expect(grass.vertexShader).toContain('h *= 1.-.985*yardWear');
  expect(soil.fragmentShader).toContain('mix(grass,soil,bareSoil)');
  restore();
  expect(grass.vertexShader).toBe(grassVertexShader());
  expect(soil.fragmentShader).toBe(TERRAIN_FS);
  geo.dispose(); soil.dispose(); grass.dispose();
});
