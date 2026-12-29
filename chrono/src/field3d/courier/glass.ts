import type { Grip } from './glove';
import * as T from 'three';
import { Kit } from '../room/props';
import { buildPeople } from '../room/people';
import { lookout, topZ } from './way';
import { surfaceHeight } from './land';
import type { Figure } from '../../types/sandbox';
import type { Journey } from './journey';
import { smooth } from './ride';

const note: Figure['note'] = {
  text: 'Наблюдатель на высоте', evidence: 'reconstruction', provenance : [],
  basis: 'Реконструкция. Михайловский-Данилевский, ч. 2, с. 268. Трубка упомянута на передовой цепи.',
};

function instrument() {
  const k = new Kit(), brass = 0xb98140, black = 0x241a13, russet = 0x63351f;
  const belt = (lo: number, hi: number, r: number, tint: number) => k.stick([0, 0, lo], [0, 0, hi], r, r, tint, 48);
  belt(-.07, .198, .028, russet);
  belt(-.215, -.05, .0235, brass);
  belt(-.275, -.215, .019, brass);
  for (let i = 0; i<36; i++) {
    const a = i*.17453;
    k.stick([.028*Math.cos(a), .028*Math.sin(a), -.055], [.028*Math.cos(a), .028*Math.sin(a), .191],
      .00056, .00066, i%3 ? russet : 0x6f4423, 4);
  }
  for (const [a, b, r] of [[-.281, -.254, .026], [-.224, -.204, .027], [-.071, -.048, .032], [.155, .211, .034], [.21, .254, .039]]) {
    belt(a, b, r, brass);
    for (const t of [a+.002, b-.003]) {
      k.arc(r, .0017, 0xe8ba68, [0, 0, t], undefined, undefined, 7, 48);
      k.arc(r, .00083, 0x543316, [0, 0, t+.0018], undefined, undefined, 7, 48);
    }
  }
  belt(-.288, -.281, .022, black);
  belt(.254, .255, .035, black);
  const metal = new T.Mesh(k.done(), new T.MeshStandardMaterial({vertexColors : true, metalness:.24, roughness:.31}));
  const face = new T.Mesh(new T.SphereGeometry(.032, 40, 16), new T.MeshStandardMaterial({
    color : 0x152535, emissive : 0x17222a, roughness:.17, metalness:.41,
  }));
  face.scale.z = .18; face.position.z = .255;
  metal.add(face);
  return metal;
}

export function hill(scene: T.Scene, camera: T.PerspectiveCamera) {
  const male: Figure = {
    id : lookout.person.id, dress: 'guard-horse-officer-1812', space: 'field', pose: 'stand', years : 36,
    at : [lookout.site.x, topZ], depth : -surfaceHeight(lookout.site.x, topZ), turn : -144, height : 1.7,
    wears : {hat: 'forage',kit: 'off'}, does : [{act: 'warm',note}], note,
  };
  const human = buildPeople([male], {year : 1812})!;
  human.fineNow();
  const spaces = new Set<string>();
  const glass = instrument(), rest = new T.Vector3(132.27, surfaceHeight(132.27, topZ-.86)+.878, topZ-.86);
  const table = new T.Quaternion().setFromEuler(new T.Euler(0, -.54, .17));
  const sight = new T.Vector3(), pivot = new T.Vector3(), aim = new T.Quaternion(), start = new T.Quaternion();
  const turn = new T.Euler(), axial=new T.Vector3(0,0,1);
  // A small travelling highlight, local to the polished rim.
  const sparkle = new T.Mesh(new T.SphereGeometry(.006, 12, 8), new T.MeshBasicMaterial({color : 0xffe4a4}));
  sparkle.position.set(-.024, .031, .249); glass.add(sparkle);
  scene.add(human.mesh, glass);
  return {
    at:glass.position,
    dispose() {human.dispose()},
    update(j: Journey, grip: Grip, s: number, warm = false) {
      const w = j.watch, r = j.ride, lift = w.lift, through = w.iris;
      human.mesh.visible = warm || Math.abs(camera.position.x-133)<84;
      if (human.mesh.visible) human.update(s,'field',spaces);
      glass.visible = warm || Math.abs(camera.position.x-133)<64;
      sparkle.scale.setScalar((1-lift)*(.15+Math.pow(Math.max(0, Math.sin(s*2)), 10)*5));
      const {palm,top,exit}=grip;
      aim.setFromUnitVectors(axial,sight.subVectors(top,exit).normalize());
      glass.position.lerpVectors(rest, palm, lift);
      glass.position.y += .21*Math.sin(lift*Math.PI);
      glass.quaternion.slerpQuaternions(table, aim, lift);
      if (!lift && !through) return 0;
      const g = glass.position;
      // Look along the forearm and then over the brow. The forearm and
      // glove here are the rider's ordinary bones, including on foot.
      pivot.set(.431, .168, .318).applyAxisAngle(T.Object3D.DEFAULT_UP, r.yaw).add(palm);
      camera.position.lerp(pivot, lift);
      start.copy(camera.quaternion);
      camera.lookAt(sight.copy(g));
      camera.quaternion.slerpQuaternions(start, aim.copy(camera.quaternion), lift);
      const eyeX = r.x-.448, eyeZ = r.z-.49;
      pivot.set(eyeX, surfaceHeight(eyeX, eyeZ)+(j.standing ? 1.68 : 2.26), eyeZ);
      camera.position.lerp(pivot, through);
      aim.setFromEuler(turn.set(-w.tilt+.00054*Math.sin(1.68*s), w.yaw+.0009*Math.sin(s*1.19), 0,'YXZ'));
      camera.quaternion.slerp(aim, through);
      camera.fov = T.MathUtils.lerp(T.MathUtils.lerp(camera.fov, 42, lift), w.field, through);
      camera.updateProjectionMatrix();
      glass.visible = through<.95;
      return T.MathUtils.lerp(camera.position.distanceTo(g), w.focus, smooth(through));
    },
  };
}
