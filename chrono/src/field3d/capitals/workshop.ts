import * as THREE from 'three';
import type { Ground } from '../ground';
import { CASTS } from '../sunshadow';
import { CHARACTER_GLSL } from '../shared/finish';

import { graniteWave, horseman } from './monument';

type Form = keyof typeof shape;
const shape = {
  graniteWave, horseman,
  box: () => new THREE.BoxGeometry(),
  post: () => new THREE.CylinderGeometry(.5, .5, 1, 8),
  cone: () => new THREE.CylinderGeometry(.02, .5, 1, 8),
  ball: () => new THREE.IcosahedronGeometry(.55, 0),
  bronze: () => new THREE.SphereGeometry(.5, 12, 8),
  coat: () => new THREE.CylinderGeometry(.36, .5, 1, 7),
};

/** Local frame follows plan1812.ts: positive X along the facade, +Z out.
 * Every shape is one instanced batch across the whole district. */
export class Workshop {
  private readonly batches = new Map<Form, { matrix: THREE.Matrix4; tint: number }[]>();
  private readonly frame = new THREE.Matrix4();
  private readonly part = new THREE.Object3D();
  constructor(readonly ground: Ground) {}

  at(x: number, z: number, yaw = 0, y = this.ground.heightAt(x, z)): void {
    this.frame.makeRotationY(-yaw).setPosition(x, y, z);
  }

  put(type: Form, tint: number, x: number, y: number, z: number, w: number, h: number, d: number, lean = 0, pitch = 0): void {
    const p = this.part;
    p.position.set(x, y, z);
    p.rotation.set(pitch, 0, lean);
    p.scale.set(w, h, d);
    p.updateMatrix();
    const batch = this.batches.get(type) ?? [];
    batch.push({ matrix: new THREE.Matrix4().multiplyMatrices(this.frame, p.matrix), tint });
    this.batches.set(type, batch);
  }

  box(tint: number, x: number, y: number, z: number, w: number, h: number, d: number, lean = 0): void {
    this.put('box', tint, x, y, z, w, h, d, lean);
  }

  addTo(scene: THREE.Scene, winter: boolean, light?: Record<string, THREE.IUniform>) {
    if (!this.batches.size) return { visible(_on: boolean) { return false; }, dispose() {} };
    const group = new THREE.Group();
    group.name = 'Capital · reconstruction U';
    const meshes: THREE.InstancedMesh[] = [];
    const material = new THREE.ShaderMaterial({
      uniforms: {
        sun: light?.uSun ?? { value: new THREE.Vector3(.5, .65, .4) },
        sky: light?.uSky ?? { value: new THREE.Vector3(.78, .8, .86) },
        sunTint: light?.uSunColour ?? { value: new THREE.Vector3(1, .92, .84) },
        fog: light?.uFog ?? { value: new THREE.Vector3(.7, .76, .8) },
        winter: { value: winter ? 1 : 0 },
      },
      vertexShader: /* glsl */ `
        uniform vec3 sun, sky, sunTint, fog;
        uniform float winter;
        varying vec3 colour;
        ${CHARACTER_GLSL}
        void main(){
          vec4 p = instanceMatrix * vec4(position, 1.);
          vec3 n = normalize(mat3(instanceMatrix) * normal);
          vec3 eye = cameraPosition - p.xyz;
          float d = length(eye);
          float facing = max(dot(sun, n), 0.);
          vec3 hemi = sky * mix(.46, .93, n.y * .5 + .5);
          vec3 c = instanceColor * (hemi + sunTint * (.13 + .57 * facing));
          c = fibreFinish(c, n, eye, .0);
          c *= mix(vec3(1.), vec3(.94, .99, 1.08), winter);
          float haze = 1. - exp(-d * mix(.00063, .0018, winter));
          colour = mix(c, fog, haze);
          gl_Position = projectionMatrix * viewMatrix * p;
        }`,
      fragmentShader: 'varying vec3 colour; void main(){gl_FragColor = vec4(colour, 1.);}',
    });
    const tint = new THREE.Color();
    for (const [type, parts] of this.batches) {
      const mesh = new THREE.InstancedMesh(shape[type](), material, parts.length);
      mesh.layers.enable(CASTS);
      parts.forEach(({ matrix, tint: hex }, i) => {
        mesh.setMatrixAt(i, matrix);
        // The measured grounds use display-space RGB up to the post pass.
        mesh.setColorAt(i, tint.setHex(hex, THREE.LinearSRGBColorSpace));
      });
      meshes.push(mesh);
      group.add(mesh);
    }
    this.batches.clear();
    scene.add(group);
    return {
      visible(on: boolean) {
        const changed = group.visible !== on;
        group.visible = on;
        return changed;
      },
      dispose() {
        scene.remove(group);
        for (const mesh of meshes) { mesh.geometry.dispose(); mesh.dispose(); }
        material.dispose();
      },
    };
  }
}
