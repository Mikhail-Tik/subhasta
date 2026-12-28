import * as T from 'three';
import { Carving, LEATHER, METAL } from './carving';

// The tool is rigid in the right palm. The awl pierces the strip a
// finger's breadth from its end. Its projecting point slides through
// the hole while the other hand holds the buckle end under tension.
export function repair(man: T.Object3D, bones: Record<string, T.Bone>) {
  const awl = new Carving(), hide = new Carving();
  awl.oval([0, .023, 0], [.013, .062, .013], 0x774127, LEATHER);
  awl.line([[0, -.023, 0], [0, -.041, 0]], .011, 0xc89251, METAL, .77);
  awl.line([[0, -.04, 0], [0, -.091, 0]], .0032, 0xcac6ad, METAL, .12);
  // Local x is measured along the taut section. The loose end curls
  // back under the left fist. A thin welt follows each cut edge.
  for (const z of [0, -.018, .018]) {
    hide.line([[-.047, -.008, z], [0, 0, z], [.101, -.008, z], [.205, 0, z],
      [.288, -.02, z], [.317, -.112, z], [.279, -.156, z], [.226, -.109, z], [.238, -.046, z]],
    z ? .0014 : .021, z ? 0x996443 : 0x562e17, LEATHER, 1, 56, z ? undefined : [0, 0, 1]);
  }
  for (let i = 0; i < 4; i++) hide.oval([.034 * i, .005 - i * .0025, 0], [.0033, .001, .0033], 0x1d120c, LEATHER);
  for (const s of [-1, 1]) {
    hide.line([[.265, .002, s * .027], [.285, -.005, s * .027], [.304, -.023, s * .027]], .003, 0xad7e44, METAL);
    hide.line([[.285 + s * .02, -.009 - s * .011, -.027], [.285 + s * .02, -.009 - s * .011, .027]], .003, 0xad7e44, METAL);
  }
  const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide });
  const tool = new T.Mesh(awl.finish(), mat), belt = new T.Mesh(hide.finish(), mat);
  man.add(tool, belt);
  const left = new T.Vector3(), right = new T.Vector3(), q = new T.Vector3(), axis = new T.Vector3(1, 0, 0);
  function palm(point: T.Vector3, side: string) {
    // The fingers keep fixed local matrices. Update the chain from
    // the moving wrist *before* sampling, including on a backward seek.
    bones['hand' + side].updateWorldMatrix(true, true);
    point.setFromMatrixPosition(bones['d31' + side].matrixWorld);
    point.lerp(q.setFromMatrixPosition(bones['d23' + side].matrixWorld), .52);
    man.worldToLocal(point);
    point.z -= side === 'R' ? .031 : .024;
    if (side === 'R') point.x += .027;
    point.y += side === 'R' ? -.006 : .012;
  }
  return () => {
    palm(left, 'L'); palm(right, 'R');
    tool.position.copy(right);
    belt.position.set(right.x, left.y, right.z);
    left.sub(belt.position);
    belt.scale.x = left.length() / .205;
    belt.quaternion.setFromUnitVectors(axis, left.normalize());
  };
}
