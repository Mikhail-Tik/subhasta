import { glove } from './glove';
import * as T from 'three';
import type { Figure } from '../../types/sandbox';
import { buildFigure, CLOTHED_GLSL } from '../room/people';
import { gaitAt } from '../room/gait';
import { BONE, BONES, BONES_GLSL, ROW, SHOULDER, bonesOf, hang, jointsOf, layOut, turned, upright } from '../room/skeleton';
import { CLOTH_VERTEX, clothColor, clothNormal, clothPars, CLOTH_EDGE, CLOTH_METAL, CLOTH_ROUGH } from '../room/cloth';
import type { Air } from './air';

// A single figure on the room skeleton. Work back from the fingers to the
// shoulder, then read the actual grip back from that pose for the reins.
export function officer(f: Figure, u: Air) {
  const scale = f.height! / 1.7, width = SHOULDER.man;
  const row = new Float32Array(ROW * 4);
  jointsOf(width).forEach((v, i) => row.set(v.map(x => x * scale), 12 * i + 8));
  const bones = new T.DataTexture(row, ROW, 1, T.RGBAFormat, T.FloatType);
  const material = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide });
  material.onBeforeCompile = shader => {
    shader.uniforms.uBones = { value: bones };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aFig; attribute vec3 aSkin;\n' + BONES_GLSL + CLOTHED_GLSL + CLOTH_VERTEX.pars)
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        #include <beginnormal_vertex>
        vec4 rotation;
        vec4 own=boneAt(0,${3 * BONES});
        vec3 posed=clothed(position,0,aSkin,own.y,own,vec4(0.),rotation);
        objectNormal=qTurn(rotation,objectNormal);
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed=posed;' + CLOTH_VERTEX.main);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n\n' + clothPars(true))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + clothColor(true, 9))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + CLOTH_ROUGH)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + CLOTH_METAL)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + clothNormal(true))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + CLOTH_EDGE);
  };
  const geometry = buildFigure(f, 0, 0, null, 1812);
  const position = geometry.getAttribute('position'), color = geometry.getAttribute('color'), stuff = geometry.getAttribute('aStuff');
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    if (stuff.getX(i) !== 2 && stuff.getX(i) !== 4) continue;
    const dust = .5 + .25 * Math.sin(30 * x + 17 * y + 3 * Math.cos(51 * z)) + .25 * Math.cos(64 * x - 54 * z + 90 * y);
    const k = dust ** 3 * (y < .83 ? .32 : .095);
    color.setXYZ(i, color.getX(i) + k * .232, color.getY(i) + k * .17, color.getZ(i) + k * .094);
  }
  // Use a fitted, closed glove on the rein hand in place of the room's
  // general purpose open glove. The arm and the left hand remain rigged.
  const skin = geometry.getAttribute('aSkin');
  const indices = geometry.getIndex()!;
  const fitted: number[] = [];
  for (let i = 0; i < indices.count; i += 3) {
    if ((skin.getX(indices.getX(i)) & 15) !== BONE.handR) fitted.push(indices.getX(i), indices.getX(i + 1), indices.getX(i + 2));
  }
  geometry.setIndex(fitted);
  const mesh = new T.Mesh(geometry, material);
  const hand = glove(u);
  mesh.add(hand);
  mesh.position.set(f.at[0], 0, f.at[1]); mesh.rotation.y = T.MathUtils.degToRad(f.turn!);
  const grip = new T.Vector3();
  function pose(t: number) {
    const breath = Math.sin(t * 1.73), weight = Math.sin(.73 * t);
    const right = hang({ free: true, at: [.182, 1.15 + .015 * breath, -.39 - .016 * weight], palm: [-.92, -.38, .14], fingers: [.29, .38, -.92], curl: .9 });
    const st = upright({
      right, left: hang({ bend: .56, turn: .58 }), shift: .024 * weight, lean: .086 + .012 * breath, turn: .08, shrug: .006 * breath, stoop: .055,
      yaw: .074 + .14 * Math.sin(.57 * t), nod: -.076 - .095 * Math.sin(.85 * t), tilt: .027 * weight, drop: .019
    });
    const b = bonesOf(st, gaitAt(f, t), scale, width);
    layOut(b, row, 0);
    row[12 * BONES + 1] = scale;
    bones.needsUpdate = true;
    hand.position.set(...b.t[BONE.handR]);
    hand.quaternion.set(...b.q[BONE.handR]);
    const p = turned(b.q[BONE.handR], [-.023, -.074, 0]);
    return mesh.localToWorld(grip.set(...b.t[BONE.handR]).add(new T.Vector3(...p)));
  }
  return { mesh, pose };
}
