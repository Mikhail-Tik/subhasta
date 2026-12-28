import type { Air } from './air';
import { distant, farGroup } from './distance';
import * as T from 'three';
import type { Figure } from '../../types/sandbox';
import { Kit } from '../room/props';
import { SHAPES_FIELD1812 } from '../room/shapes/field1812';
import { Carving, LEATHER } from './carving';
import { rise } from './land';
import { person, plantBoots, type Hat } from './portrait';
import type { Wardrobe } from './skins';

type Job = 'asleep' | 'warm' | 'watch' | 'mend' | 'call' | 'shoulder' | 'listen' | 'stoop';
type Place = [Job, number, number, number, number, number, Hat, number, number];
// The known direction of withdrawal doesn't identify the people, their unit
// or the layout of a camp. These are local metre marks for the reconstruction.
export const places: Place[] = [
  ['asleep', 1.98, -2.76, .76, 1.69, .99, 'cap', 0x655b50, 0x998970],
  ['warm', 3.85, -2.15, -1.39, 1.725, .93, 'bare', 0x294033, 0xb09f81],
  ['watch', 3.53, -4.63, -.35, 1.81, 1.06, 'shako', 0x63584b, 0x827665],
  ['mend', 3.95, -12.94, 2.36, 1.63, .97, 'cap', 0x594f42, 0x91816c],
  ['call', 3.08, -9.3, -1.94, 1.784, 1.03, 'bare', 0x293e34, 0xaf9e82],
  ['shoulder', 7.52, -14.81, -1.45, 1.67, 1.09, 'shako', 0x594c3e, 0x97866c],
  ['listen', 5.48, -10.58, .28, 1.742, .95, 'shako', 0x233b30, 0x998d77],
  ['stoop', -5.22, -11.84, -1.77, 1.701, 1.07, 'cap', 0x554d41, 0x9d8e72],
];

export function company(scene: T.Scene, assets: Wardrobe, figures: Partial<Record<Job, Figure>>, u: Air, camera: T.Camera) {
  const parts: T.BufferGeometry[] = [];
  const updates = places.map(([job, x, z, yaw, height, width, hat, coat, pants], id) => {
    const { man, turn, bones, attach } = person(assets, id, hat, coat, pants);
    // Keep the original identifiers and provenance on the replacement rigs.
    const figure = figures[job];
    man.name = figure?.id ?? job;
    if (figure) man.userData.figure = { ...figure, at: [x, z], height };
    const seated = job === 'asleep' || job === 'mend', watch = job === 'watch', carry = job === 'shoulder' || job === 'listen';
    const bend = [.169, .41, .037, .29, .067, .15, .071, .85][id];
    const scale = height / 1.745;
    if (seated) bones.pelvis.position.y -= .403;
    const strap = new Kit();
    if (watch || carry) {
      const buff = 0xab9875;
      for (const s of [-1, 1]) {
        const band = new Carving();
        band.line([[s * .147, .971, .074], [s * .086, 1.08, .114], [0, 1.21, .146], [-s * .087, 1.358, .131], [-s * .117, 1.414, .097], [-s * .122, 1.451, .004], [-s * .108, 1.422, -.097], [.001, 1.22, -.146], [s * .147, .989, -.071]],
          .028, buff, LEATHER, 1, 48, [1, .36 * s, 0]);
        strap.painted(band.finish().deleteAttribute('kind'));
      }
      strap.painted(SHAPES_FIELD1812['field-pouch'](0).rotateX(-1.55).translate(.09, .97, -.15));
      strap.painted(SHAPES_FIELD1812['field-musket'](1).rotateZ(watch ? 1.55 : 1.22).rotateY(.24).translate(watch ? .296 : -.25, watch ? .76 : 1.24, watch ? .17 : -.098));
      if (carry) strap.bevel(.31, .334, .144, .018, 0x4d3929, [0, 1.23, -.211]);
      attach('chest', new T.Mesh(strap.done(), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })));
    }
    if (job === 'mend') {
      const seat = new Kit();
      seat.stick([x - .28, rise(x, z) + .215, z - .22], [x + .28, rise(x, z) + .215, z + .22], .221, .228, 0x483b31, 12);
      scene.add(new T.Mesh(seat.done(), new T.MeshStandardMaterial({ vertexColors: true })));
      const belt = new Carving();
      belt.line([[-.14, .715, .406], [0, .719, .428], [.13, .705, .393], [.089, .582, .516], [.033, .602, .524], [.05, .70, .458]], .019, 0x432714, LEATHER, 1, 36, [1, 0, 0]);
      man.add(new T.Mesh(belt.finish(), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })));
    }
    const heavy = id % 2 ? -1 : 1;
    for (const sd of ['L', 'R']) {
      const s = sd === 'L' ? 1 : -1, free = s === heavy;
      if (seated) {
        turn('thigh' + sd, -1.49, s * (.16 + id * .026));
        turn('shin' + sd, 1.51 + s * .094, 0, s * .04);
        turn('foot' + sd, -.02 - s * .094);
      } else {
        const f = free ? -.227 : .064;
        turn('thigh' + sd, f, s * .16, free ? s * .18 : -s * .06);
        turn('shin' + sd, free ? .305 : .025);
        turn('foot' + sd, -f - (free ? .305 : .025), .083 * s, free ? -s * .18 : s * .06);
      }
      for (let i = 1; i <= 5; i++)for (let j = 1; j <= 3; j++)turn('d' + i + j + sd, 0, 0, -s * (i === 1 ? .072 : (watch ? .61 : .19) + .05 * i));
    }
    man.position.set(x, rise(x, z), z); man.rotation.y = yaw; man.scale.set(scale * width, scale, scale);
    plantBoots(man, bones);
    function animate(t: number) {
      const breath = Math.sin((1.67 + id * .065) * t + id * 2.41), shift = Math.sin(t * .52 + id);
      turn('spine', bend * .55, 0, seated ? 0 : .064 * heavy);
      turn('chest', bend * .45 + .013 * breath, .015 + id * .007, seated ? .02 : -.028 * heavy);
      turn('neck', id === 1 ? .19 : .074, 0, .03);
      const turnBack = job === 'call' || watch ? .52 * Math.sin(t * .78 + id) : .13 * shift;
      turn('skull', id === 0 ? .084 + Math.sin(t * .6) * .032 : [0, -.021, -.11, .195, -.22, -.065, -.17, .01][id] + .017 * breath, id === 0 ? .17 : turnBack, id === 0 ? .128 : shift * .065);
      const closed = id === 0 ? 1 : T.MathUtils.smoothstep(Math.sin(t * 1.27 + id * 7), .993, 1);
      for (const sd of ['L', 'R']) {
        const s = sd === 'L' ? 1 : -1;
        turn('lid' + sd, .59 * closed); turn('rim' + sd, -.18 * closed);
        let a = .1, b = -.31, spread = .025, across = .07;
        if (seated) { a = -.37; b = -1.28; spread = .055; across = .54 }
        if (job === 'warm') { a = -.47 + s * .038; b = -.92 + .14 * breath; spread = .06; across = .38 }
        if (watch && s === 1) { a = -.121; b = -.51; spread = .13; across = .14 }
        if (job === 'mend') { a = -.18; b = -1.12 + .18 * breath; across = .77 }
        if (job === 'call' && s === -1) { a = -1.12; b = -1.51 + shift * .12; across = .54 }
        if (carry && s === -1) { a = -.08; b = -1.76; across = .34 }
        if (job === 'stoop') { a = .63; b = -.22; across = .37 }
        turn('upper' + sd, a + .025 * breath, s * .065, s * spread);
        turn('arm' + sd, b, -s * across); turn('hand' + sd, .11, -s * .16, -s * .12);
      }
    }
    animate(2);
    const pose = distant(man);
    pose.computeBoundingBox();
    const bounds = pose.boundingBox!.clone().expandByScalar(carry || watch ? .46 : .2);
    parts.push(pose);
    return (t: number, view: T.Frustum, warm: boolean) => {
      // Switch on projected stature. At a 70° riding lens the same man
      // occupies less than half his height at the 34° standing mark.
      const range = Math.min(6.65, 1.55 * height * camera.projectionMatrix.elements[5]);
      const close = warm || camera.position.distanceToSquared(man.position) < range * range;
      const seen = warm || view.intersectsBox(bounds);
      if (close && seen) {
        if (!man.parent) scene.add(man);
        animate(t);
      } else if (man.parent) man.removeFromParent();
      crowd.show(id, warm || (seen && !close));
    };
  });
  const crowd = farGroup(scene, u, parts);
  parts.length = 0;
  return (t: number, view: T.Frustum, warm = false) => {
    for (const update of updates) update(t, view, warm);
    crowd.update();
  };
}
