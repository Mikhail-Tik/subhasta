import * as THREE from 'three';

/** Local occlusion at ground level for the street furniture. A single
 * instanced fan of feathered shadows, independent of the sun's direction. */
export class Footings {
  private readonly patches: THREE.Matrix4[] = [];

  shade(x: number, z: number, width: number, depth: number): void {
    this.patches.push(new THREE.Matrix4().makeScale(width, 1, depth).setPosition(x, .009, z));
  }

  add(parent: THREE.Group): void {
    const g = new THREE.PlaneGeometry(1, 1, 6, 6).rotateX(-Math.PI / 2);
    const p = g.getAttribute('position'), rgba = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      const r = 2 * Math.hypot(p.getX(i), p.getZ(i));
      rgba[4 * i + 3] = .57 * (1 - THREE.MathUtils.smoothstep(r, .12, 1));
    }
    g.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
    const patches = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }), this.patches.length);
    patches.name = 'Street furniture · contact shadows';
    this.patches.forEach((m, i) => patches.setMatrixAt(i, m));
    parent.add(patches);
  }
}
