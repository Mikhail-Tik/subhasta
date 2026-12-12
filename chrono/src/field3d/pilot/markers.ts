import { InstancedMesh, Matrix4, MeshBasicMaterial, RingGeometry, Vector3, type Camera, type Scene } from 'three';

export const maxMarkers = 5;

/** One batch for all the world anchors. The matching DOM controls supply
 * the labels, focus, touch targets and keyboard operation. As in the guide,
 * a location may be inside the object it describes (e.g. a tower), so the
 * ring is a foreground annotation and never writes into the scene depth. */
export function worldMarkers(signal: AbortSignal) {
  const rings = new InstancedMesh(new RingGeometry(.81, 1, 40), new MeshBasicMaterial({
    color: 0xffe2a3, fog: false, transparent: true, toneMapped: false, depthTest: false, depthWrite: false,
  }), maxMarkers);
  rings.name = 'Paris · repères';
  rings.frustumCulled = false; // Positions change with the people and the camera.
  rings.renderOrder = 110;
  rings.count = 0;
  const matrix = new Matrix4(), scale = new Vector3();
  signal.addEventListener('abort', () => {
    rings.removeFromParent();
    rings.dispose();
    rings.geometry.dispose();
    rings.material.dispose();
  }, { once: true });
  return {
    attach(scene: Scene) { scene.add(rings); },
    reset() { rings.count = 0; },
    add(camera: Camera, anchor: Vector3, depth: number, height: number) {
      // A radius of 11 CSS pixels at the anchor's actual depth, independent
      // of hardware pixel ratio, zoom and adaptive resolution.
      const radius = 22 * depth / (height * camera.projectionMatrix.elements[5]);
      matrix.copy(camera.matrixWorld).setPosition(anchor).scale(scale.setScalar(radius));
      rings.setMatrixAt(rings.count++, matrix);
      rings.instanceMatrix.needsUpdate = true;
    },
  };
}
