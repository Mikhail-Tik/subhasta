import * as THREE from 'three';

/** One draw for each original mesh. Keep runs outside the lens off the GPU
 * on compact devices. For wide relief sheets, distant cells share a centre
 * but keep every border vertex, so neighbouring tiles always join exactly.
 * Neither the measured heights nor the CPU picking grid change. */
interface Run {
  bounds: THREE.Box3;
  full: THREE.TypedArray;
  distant?: Uint32Array;
  visible: THREE.TypedArray | undefined;
}
export class VisibleFaces {
  private readonly groups: Run[] = [];
  private readonly index: THREE.BufferAttribute;
  private initial = true;
  private readonly frustum = new THREE.Frustum();
  private readonly projection = new THREE.Matrix4();

  constructor(private readonly geometry: THREE.BufferGeometry, triangles = 128, grid?: { cols: number; rows: number }) {
    const index = this.index = geometry.getIndex()!;
    index.setUsage(THREE.DynamicDrawUsage);
    const pos = geometry.getAttribute('position');
    const p = new THREE.Vector3();
    const run = (full: THREE.TypedArray, distant?: Uint32Array) => {
      const bounds = new THREE.Box3();
      for (let i = 0; i < full.length; i++) bounds.expandByPoint(p.fromBufferAttribute(pos, full[i]!));
      bounds.expandByScalar(32);
      this.groups.push({ bounds, full, distant, visible: grid ? undefined : full });
    };
    if (!grid) {
      const data = index.array.slice();
      for (let i = 0; i < data.length; i += triangles * 3) run(data.subarray(i, i + triangles * 3));
      return;
    }
    const { cols, rows } = grid, side = 12;
    for (let j = 0; j < rows - 1; j += side) for (let i = 0; i < cols - 1; i += side) {
      const w = Math.min(side, cols - 1 - i), h = Math.min(side, rows - 1 - j);
      const full = new Uint32Array(6 * w * h);
      for (let r = 0; r < h; r++) {
        const base = 6 * ((j + r) * (cols - 1) + i);
        full.set(index.array.subarray(base, base + 6 * w), 6 * r * w);
      }
      if (w < side || h < side) { run(full); continue; }
      const fan = new Uint32Array(side * 12);
      const top = j * cols + i, bottom = top + cols * side, centre = top + (cols + 1) * side / 2;
      for (let x = 0; x < side; x++) {
        const a = top + x, b = bottom + x, c = top + x * cols, d = c + side;
        fan.set([a, centre, a + 1, b, b + 1, centre, c, c + cols, centre, d, centre, d + cols], x * 12);
      }
      run(full, fan);
    }
  }

  /** Passing null restores every triangle, including off-camera shadow casters. */
  update(camera: THREE.Camera | null): void {
    if (camera) this.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let changed = this.initial;
    this.initial = false;
    for (const run of this.groups) {
      const visible = camera && !this.frustum.intersectsBox(run.bounds) ? undefined
        : camera && run.distant && run.bounds.distanceToPoint(camera.position) > 2600 ? run.distant : run.full;
      if (visible !== run.visible) { run.visible = visible; changed = true; }
    }
    if (!changed) return;
    let n = 0;
    for (const { visible } of this.groups) if (visible) {
      this.index.array.set(visible, n);
      n += visible.length;
    }
    this.geometry.setDrawRange(0, n);
    this.index.clearUpdateRanges();
    if (n > 0) this.index.addUpdateRange(0, n);
    this.index.needsUpdate = true;
  }
}
