import { repair } from './repair';
import { places, type Job } from './places';
import type { Reactions } from './reactions';
import type { Air } from './air';
import { distant, farGroup } from './distance';
import * as T from 'three';
import type { Figure } from '../../types/sandbox';
import { Kit } from '../room/props';
import { SHAPES_FIELD1812 } from '../room/shapes/field1812';
import { Carving, LEATHER } from './carving';
import { rise } from './land';
import { person, plantBoots } from './portrait';
import type { Wardrobe } from './skins';

export function stand(turn: ReturnType<typeof person>['turn'], sd: 'L' | 'R', heavy: number) {
  const s = sd === 'L' ? 1 : -1, free = s === heavy;
  const f = free ? -.227 : .064;
  turn('thigh' + sd, f, s * .16, free ? s * .18 : -s * .06);
  turn('shin' + sd, free ? .305 : .025);
  turn('foot' + sd, -f - (free ? .305 : .025), .083 * s, free ? -s * .18 : s * .06);
}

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
      strap.painted(SHAPES_FIELD1812['field-pouch'](0).rotateX(-Math.PI / 2).rotateZ(Math.PI).translate(0, .982, -.155));
      if (carry) strap.painted(SHAPES_FIELD1812['field-musket'](1).rotateZ(1.22).rotateY(.24).translate(-.25, 1.24, -.098));
      if (carry) strap.bevel(.31, .334, .144, .018, 0x4d3929, [0, 1.23, -.211]);
      attach('chest', new T.Mesh(strap.done(), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })));
    }
    // The grip belongs to the hand. Keep the stock rigid as the wrist
    // folds the barrel back towards the shoulder, clear of the track.
    const grip = new T.Object3D();
    const musket = watch ? new T.Mesh(SHAPES_FIELD1812['field-musket'](1).translate(.057, -.022, -.017),
      new T.MeshStandardMaterial({ vertexColors: true })) : undefined;
    if (musket) {
      grip.position.set(-.214, .716, .039);
      attach('handR', grip);
      man.add(musket);
    }
    const mend = job === 'mend' ? repair(man, bones) : undefined;
    const heavy = id % 2 ? -1 : 1;
    for (const sd of ['L', 'R'] as const) {
      const s = sd === 'L' ? 1 : -1;
      if (seated) {
        turn('thigh' + sd, -1.49, s * (.16 + id * .026));
        turn('shin' + sd, 1.51 + s * .094, 0, s * .04);
        turn('foot' + sd, -.02 - s * .094);
      } else stand(turn, sd, heavy);
      for (let i = 1; i <= 5; i++)for (let j = 1; j <= 3; j++)turn('d' + i + j + sd, 0, 0, -s * (i === 1 ? .072 : (job === 'mend' ? (s < 0 ? .79 : .64) : watch ? .61 : .19) + .05 * i));
    }
    man.position.set(x, rise(x, z), z); man.rotation.y = yaw; man.scale.set(scale * width, scale, scale);
    plantBoots(man, bones);
    function animate(t: number, reactions?: Reactions) {
      const person = reactions?.people[id];
      const notice = person?.value ?? 0;
      const toward = (person?.turn ?? 0) * notice;
      const lift = job === 'stoop' ? .73 * notice : job === 'mend' ? .15 * notice : 0;
      const listen = job === 'listen' ? notice : 0;
      const breath = Math.sin((1.67 + id * .065) * t + id * 2.41), shift = Math.sin(t * .52 + id);
      turn('spine', (bend - lift) * .55, .16 * toward, seated ? 0 : (watch ? .016 : .064) * heavy);
      turn('chest', (bend - lift) * .45 + .013 * breath, .015 + id * .007 + .206 * toward, seated ? .02 : (watch ? -.004 : -.028) * heavy);
      turn('neck', (id === 1 ? .19 : .074) - .132 * notice, .147 * toward, .03 + .12 * listen);
      const turnBack = job === 'call' || watch ? .52 * Math.sin(t * .78 + id) : .13 * shift;
      turn('skull', id === 0 ? .084 + Math.sin(t * .6) * .032 : [0, -.021, -.11, .195, -.023, -.065, -.17, .01][id] + .017 * breath - notice * (watch ? .09 : job==='call' ? .045 : .164), id === 0 ? .17 : turnBack * (1 - notice) + .54 * toward, id === 0 ? .128 : shift * .065);
      const closed = id === 0 ? 1 : T.MathUtils.smoothstep(Math.sin(t * 1.27 + id * 7), .993, 1);
      for (const sd of ['L', 'R']) {
        const s = sd === 'L' ? 1 : -1;
        turn('lid' + sd, .59 * closed); turn('rim' + sd, -.18 * closed);
        let a = .1, b = -.31, spread = .025, across = .07;
        if (seated) { a = -.37; b = -1.28; spread = .055; across = .54 }
        if (job === 'warm') { a = -.47 + s * .038; b = -.92 + .14 * breath; spread = .06; across = .38 }
        if (watch && s === -1) {
          a = -.23 + .27 * notice;
          b = -.516 - .86 * notice;
          spread = .27 - .24 * notice;
          across = .14 + .3 * notice;
        }
        if (job === 'mend') {
          // Elbows clear the knees. Move the awl through the leather,
          // stopping the stroke when the mender looks up at a rider.
          const press = Math.sin(4.25 * t + .5 * shift) * (1 - notice);
          a = -.59;
          b = s < 0 ? -1.595 + .058 * press : -1.34;
          across = s < 0 ? .49 : .42;
        }
        if (job === 'call' && s === -1) { a = -1.12; b = -1.51 + shift * .12; across = .54 }
        if (carry && s === -1) { a = -.08; b = -1.76; across = .34 }
        if (job === 'stoop') { a = -1.04 + .94 * notice; b = -.56 + .105 * notice; across = .37 }
        if (job === 'mend') b += .08 * notice;
        if (job === 'warm') { a += .25 * notice; spread -= .115 * notice }
        if (job === 'call' && s === -1) { a += .42 * notice; b += .32 * notice }
        if (job === 'shoulder' && s === 1) { b -= .59 * notice; spread += .16 * notice }
        turn('upper' + sd, a + .025 * breath, s * .065, s * spread);
        turn('arm' + sd, b, -s * across); turn('hand' + sd, .11, -s * .16, -s * .12);
      }
      mend?.();
      if (musket) {
        grip.getWorldPosition(musket.position);
        man.worldToLocal(musket.position);
        musket.rotation.set(-.04 - .16 * notice, .18, 2.07 - .55 * notice, 'YXZ');
      }
    }
    animate(2);
    const pose = distant(man);
    // Boots and knees are planted throughout each gesture. Leave the
    // moving wrist, musket, shoulders, face and eyelids live.
    man.matrixAutoUpdate = false;
    for (const side of ['L', 'R']) {
      for (const part of ['thigh', 'shin', 'foot']) bones[part + side].matrixAutoUpdate = false;
    }
    pose.computeBoundingBox();
    const bounds = pose.boundingBox!.clone().expandByScalar(carry || watch ? .46 : .2);
    parts.push(pose);
    return (t: number, view: T.Frustum, warm: boolean, reactions?: Reactions) => {
      // Switch on projected stature. At a 70° riding lens the same man
      // occupies less than half his height at the 34° standing mark.
      // An upright screen spreads its lens over twice as many rows, so he
      // stands as tall in the hand as on a wide one: count the narrow side.
      const lens = camera.projectionMatrix.elements;
      const range = Math.min(6.65, 1.55 * height * Math.max(lens[5], lens[0])
        + (reactions?.people[id].value ?? 0) * 3.4);
      const reach = job === 'call' ? 5.62 : range;
      const close = warm || camera.position.distanceToSquared(man.position) < reach * reach;
      const seen = warm || camera.position.x < 160 && view.intersectsBox(bounds);
      if (close && seen) {
        if (!man.parent) scene.add(man);
        animate(t, reactions);
      } else if (man.parent) man.removeFromParent();
      crowd.show(id, warm || (seen && !close));
    };
  });
  const crowd = farGroup(scene, u, parts);
  parts.length = 0;
  return (t: number, view: T.Frustum, warm = false, reactions?: Reactions) => {
    for (const update of updates) update(t, view, warm, reactions);
    crowd.update();
  };
}
