/* globe/air.ts — the air at the limb and the stars behind it. */
import * as THREE from 'three';
import { AIR_FRAG, AIR_VERT } from './shaders';

const SHELL = 1.028;

export class Air {
  readonly group = new THREE.Group();
  private readonly halo: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private readonly stars: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;

  constructor(pixelRatio: number) {
    this.halo = new THREE.Mesh(new THREE.SphereGeometry(SHELL, 128, 64), new THREE.ShaderMaterial({
      vertexShader: AIR_VERT, fragmentShader: AIR_FRAG, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { sun: { value: new THREE.Vector3(1, 0, 0) }, camP: { value: new THREE.Vector3() }, rim: { value: new THREE.Vector3(1, 0.8, 0.55) }, shell: { value: SHELL } },
    }));
    /* the same sky every time: a fixed seed, so a frame is a frame */
    let seed = 20261130;
    const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = 2200, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const z = rnd() * 2 - 1, phi = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z);
      a.set([r * Math.cos(phi) * 90, z * 90, r * Math.sin(phi) * 90], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd6e6, size: 1.4 * pixelRatio, sizeAttenuation: false, transparent: true, opacity: 0.5, depthWrite: false }));
    this.group.add(this.stars, this.halo);
  }

  get uniforms(): THREE.ShaderMaterial['uniforms'] { return this.halo.material.uniforms; }

  dispose(): void {
    this.halo.geometry.dispose(); this.halo.material.dispose();
    this.stars.geometry.dispose(); this.stars.material.dispose();
  }
}
