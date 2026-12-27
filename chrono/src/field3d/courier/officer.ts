import * as T from 'three';
import type { Figure } from '../../types/sandbox';
import { glove } from './glove';
import { person, plantBoots } from './portrait';
import { Carving, LEATHER, LINEN, METAL } from './carving';
import type { Wardrobe } from './skins';

export function officer(f: Figure, assets: Wardrobe) {
  const officer = person(assets, 8, 'cap', 0x23382e, 0x343932);
  const { man: mesh, turn, attach } = officer;
  const palm = glove(officer);
  const sash = new Carving();
  // Overlapping tails, silver sash, hip straps and scabbard, following
  // the officer cut in field3d/geometry.ts in the axes of this skeleton.
  for (const sign of [-1, 1]) {
    sash.rows(24, 28, false, (j, i) => {
      const t = j / 23, a = sign * (.81 + i / 27 * 2.45);
      const r = .187 + .041 * t + .009 * Math.sin(12 * a + 5 * t) + .005 * Math.sin(5 * a);
      const y = .971 - t * (.385 - .174 * Math.cos(a));
      sash.vertex([Math.sin(a) * r, y, Math.cos(a) * r * (.74 + .24 * t) - .018 * t],
        [Math.sin(a), -.04, Math.cos(a)], i === 0 ? 0x672a23 : 0x233328, LINEN, .55 + .22 * Math.cos(a * 8 + t));
    });
  }
  sash.rows(24, 70, true, (j, i) => {
    const t = j / 23, a = i / 70 * Math.PI * 2, r = .203 - .02 * t + .0018 * Math.cos(t * 37 + 2.8 * Math.sin(3 * a));
    sash.vertex([r * Math.sin(a), .968 + .076 * t + .009 * Math.cos(3 * a), r * .76 * Math.cos(a)],
      [Math.sin(a), .22 * Math.sin(t * 37), Math.cos(a)], j % 9 === 0 ? 0x846036 : 0xaaa491, METAL, .79);
  });
  for (const h of [0, .075]) sash.line([[.17, .99, -h], [.206, .89, -h], [.204, .816, -.043 - 1.9 * h]], .012, 0x553725, LEATHER, 1, 16, [0, 0, 1]);
  sash.line([[.205, .91, .064], [.202, .735, -.131], [.211, .492, -.345], [.216, .272, -.572]], .021, 0x34251d, LEATHER, .62, 38);
  sash.line([[.216, .283, -.562], [.215, .251, -.596]], .016, 0x99734c, METAL, .71, 5);
  sash.line([[.205, .913, .061], [.19, .997, .162]], .013, 0x392817, LEATHER, 1, 12);
  sash.line([[.195, .985, .15], [.251, .936, .163], [.262, .889, .091], [.194, .91, .051]], .006, 0x996632, METAL, 1, 18);
  attach('pelvis', new T.Mesh(sash.finish(), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .8 })));
  mesh.rotation.y = Math.PI + T.MathUtils.degToRad(f.turn!);
  mesh.scale.setScalar(f.height! / 1.745);
  mesh.position.set(f.at[0], 0, f.at[1]);
  turn('thighL', -.156, .12, .062); turn('shinL', .265); turn('footL', -.109, .09, -.062);
  turn('thighR', .039, -.23, .058); turn('footR', -.039, -.07, -.058);
  plantBoots(mesh, officer.bones);
  turn('upperL', .14, .25, .13); turn('armL', -.49, .13); turn('handL', -.11);
  function pose(t: number) {
    const breath = Math.sin(1.73 * t), bias = Math.sin(.73 * t);
    turn('spine', .053, .008, -.046);
    turn('chest', .045 + .009 * breath, -.066, .027);
    turn('neck', .045, .08);
    turn('skull', -.15 - .095 * Math.sin(.85 * t), .16 + .135 * Math.sin(.57 * t), .028 * bias);
    turn('upperR', -.684 - .021 * bias, .01, -.056);
    turn('armR', -1.13 - .041 * breath, .11);
    turn('handR', .11, .067, -.014);
    return palm();
  }
  return { mesh, pose };
}
